import {chromium,firefox,webkit} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const root=new URL('../public/',import.meta.url),folder='artifacts/pour-duel/online';
await mkdir(folder,{recursive:true});
const original=await readFile(new URL('water-pouring-game/index.html',root),'utf8');
const socket=process.env.POUR_DUEL_SOCKET||'ws://127.0.0.1:8787',remote=socket.startsWith('wss://'),published=process.env.POUR_DUEL_LIVE_SITE==='1';
assert.ok(socket==='ws://127.0.0.1:8787'||/^wss:\/\/pour-duel-rooms(?:-preview)?\.[a-z0-9-]+\.workers\.dev$/.test(socket),'Unexpected socket origin');
assert.ok(!published||remote,'Published site requires remote Worker');
const rounds=Number(process.env.POUR_DUEL_ROUNDS||3),guestEngine=process.env.POUR_DUEL_GUEST||'firefox';
assert.ok([3,5,7,9].includes(rounds));assert.ok(['firefox','webkit'].includes(guestEngine));
const html=original.replace(/name="pour-duel-socket" content="[^"]*"/,'name="pour-duel-socket" content="'+socket+'"');
assert.ok(html.includes('name="pour-duel-socket" content="'+socket+'"'));
const assets=new Map();
for(const n of ['bottle','glass','background']){
 const p='pour-duel/assets/wash-'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});
}
for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"]){const p='pour-duel/assets/glass-'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});}
for(const n of ["slender","bulb","angular","teardrop","prism","flask"]){const p='pour-duel/assets/bottle-'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});}
assets.set('/fonts/departure-mono-latin.woff2',{body:await readFile(new URL('fonts/departure-mono-latin.woff2',root)),mime:'font/woff2'});
assets.set('/pour-duel/assets/pour-duel-symbol.webp',{body:await readFile(new URL('pour-duel/assets/pour-duel-symbol.webp',root)),mime:'image/webp'});
for(const n of ['painted-paper','painted-crown']){const p='pour-duel/assets/'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});}
if(published)for(const [path,asset] of assets){
 const res=await fetch('https://shivammahajan.com'+path+'?release='+encodeURIComponent(process.env.GITHUB_SHA||'check'),{signal:AbortSignal.timeout(15000),cache:'no-store'});
 assert.ok(res.ok,'Published asset missing: '+path);assert.deepEqual(Buffer.from(await res.arrayBuffer()),asset.body,'Published asset differs from repository: '+path);
}
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname,asset=assets.get(path);
 if(path==='/water-pouring-game/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);}
 else if(asset){res.writeHead(200,{'content-type':asset.mime});res.end(asset.body);}
 else{res.writeHead(404);res.end();}
});
if(!remote)await new Promise(r=>server.listen(8890,'127.0.0.1',r));
// Compare actual painted glass pixels, not just UI attributes or packet fields.
const glassPixels=page=>page.locator('#scene').evaluate(c=>{const x=c.width/600,y=c.height/450;return Array.from(c.getContext('2d').getImageData(Math.round(240*x),Math.round(298*y),Math.round(120*x),Math.round(112*y)).data);});
const settled=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
let browser,guestBrowser;const errors=[],packets=[],perPeer=[[],[]],wire=[{received:0,sent:0,receivedBytes:0,sentBytes:0},{received:0,sent:0,receivedBytes:0,sentBytes:0}];const started=performance.now();let interruptedPour=null;
try{
 browser=await chromium.launch();
 guestBrowser=remote?await ({firefox,webkit}[guestEngine]).launch():browser;
 const contexts=[await browser.newContext({viewport:{width:1100,height:950},serviceWorkers:'block'}),await guestBrowser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})];
 // Preview serves the exact PR HTML and assets under the allowed origin; WSS is never mocked.
 if(remote&&!published)for(const context of contexts)await context.route('https://shivammahajan.com/**',async route=>{
  const path=new URL(route.request().url()).pathname,asset=assets.get(path);
  if(path==='/water-pouring-game/')await route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html});
  else if(asset)await route.fulfill({status:200,contentType:asset.mime,body:asset.body});
  else await route.fulfill({status:404,body:'Not found'});
 });
 const pages=await Promise.all(contexts.map(c=>c.newPage())),[p1,p2]=pages,url=remote?'https://shivammahajan.com/water-pouring-game/':'http://127.0.0.1:8890/water-pouring-game/';
 for(const [peer,page] of pages.entries()){page.on('pageerror',e=>errors.push(e.message));page.on('websocket',ws=>{if(!ws.url().startsWith(socket+'/room/'))return;ws.on('framesent',f=>{wire[peer].sent++;wire[peer].sentBytes+=Buffer.byteLength(f.payload);});ws.on('framereceived',f=>{wire[peer].received++;wire[peer].receivedBytes+=Buffer.byteLength(f.payload);try{const m=JSON.parse(f.payload);if(m.type==='state'){packets.push(m);perPeer[peer].push(m);}}catch{}});});await page.goto(url);assert.equal(await page.locator('meta[name="pour-duel-socket"]').getAttribute('content'),socket);await page.waitForFunction(()=>['asset-painted-paper','asset-painted-crown'].every(id=>document.getElementById(id)?.naturalWidth>0));await page.locator('#online-lobby summary').click();}
 await p1.locator('#round-count').selectOption(String(rounds));await p1.locator('#glass-style').selectOption('faceted');await p1.locator('#bottle-style').selectOption('prism');
 await p1.locator('#room-create').click();await p1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 1'));
 const code=await p1.locator('#room-code').inputValue();assert.match(code,/^[A-Z2-9]{10}$/);
 await p1.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharePayload=data;}}));await p1.locator('#room-share').click();await p1.waitForFunction(()=>!!window.sharePayload);
 const invite=new URL((await p1.evaluate(()=>window.sharePayload)).url);assert.equal(invite.searchParams.get('room'),code);assert.deepEqual([...invite.searchParams.keys()],['room']);
 await p2.goto(invite.href);
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));assert.equal(await page.locator('#glass-style').inputValue(),'faceted');assert.equal(await page.locator('#round-count').inputValue(),String(rounds));assert.equal(await page.locator('#round-count').isDisabled(),true);await page.locator('#online-lobby summary').click();}
 // A third unauthenticated seat must not gain access to the full room.
 const third=await p1.evaluate(({socket,code})=>new Promise((resolve,reject)=>{
  const ws=new WebSocket(socket+'/room/'+code),timer=setTimeout(()=>{ws.close();reject(Error('Third seat timeout'));},10000);
  ws.onopen=()=>ws.send(JSON.stringify({type:'hello',action:'join',token:'Z'.repeat(43)}));
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.type==='error'){clearTimeout(timer);ws.close();resolve(m.message);}else if(m.type==='welcome'||m.type==='state'){clearTimeout(timer);ws.close();resolve('UNAUTHORIZED ACCESS');}};
  ws.onerror=()=>{clearTimeout(timer);reject(Error('Unexpected socket error'));};
 }),{socket,code});assert.match(third,/room full/i);
 if(remote){
  const rejected=await browser.newContext(),page=await rejected.newPage();
  try{await page.route('https://pour-duel-origin-check.invalid/**',route=>route.fulfill({status:200,contentType:'text/html',body:'<html><body>Origin test</body></html>'}));
   await page.goto('https://pour-duel-origin-check.invalid/');
   assert.equal(await page.evaluate(({socket,code})=>new Promise(resolve=>{const ws=new WebSocket(socket+'/room/'+code),timer=setTimeout(()=>{ws.close();resolve(false);},10000);ws.onopen=()=>{clearTimeout(timer);ws.close();resolve(false);};ws.onerror=()=>{clearTimeout(timer);resolve(true);};}),{socket,code}),true,'Unexpected origin accepted');
  }finally{await rejected.close();}
 }
 await p1.screenshot({path:folder+'/01-room.png',fullPage:true});
 for(let i=0;i<2*rounds;i++){
  const seat=(Math.floor(i/2)+i%2)%2,p=pages[seat],other=pages[1-seat],label='Start Player '+(seat+1);
  for(const page of pages)await page.waitForFunction(label=>document.getElementById('action').textContent===label,label);
  assert.equal(await other.locator('#action').isDisabled(),true);
  await p.locator('#action').click();for(const page of pages)await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');
  assert.equal(await other.locator('#pour').isDisabled(),true);assert.equal(await other.locator('#action').isDisabled(),true);
  await Promise.all(pages.map(settled));const ownBefore=await glassPixels(p),otherBefore=await glassPixels(other);
  await p.locator('#pour').click();
  if(i===0&&!published){
   // Actual socket disconnect via document navigation, not a mocked WebSocket.
   await p.waitForTimeout(350);
   const before=perPeer[seat].filter(m=>m.game.turn.phase==='playing'&&m.game.turn.player===seat).at(-1);
   assert.ok(before&&before.game.turn.caught>0,'Expected an active pour before disconnect');
   await p.goto('about:blank');
   await other.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Waiting for friend'));
   assert.equal(await other.locator('#action').isDisabled(),true);
   await p.waitForTimeout(1100);
   const boundary=perPeer[seat].length;
   await p.goto(invite.href);
   for(const page of pages)await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));
   await p.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');
   assert.equal(await p.locator('#pour').textContent(),'Add water');
   const restored=perPeer[seat].slice(boundary).filter(m=>m.game.turn.phase==='playing'&&m.game.turn.player===seat).at(-1);
   assert.ok(restored,'Missing recovered active-turn state');
   assert.equal(restored.game.turn.pouring,false,'Reconnect must not resume flow');
   assert.ok(restored.game.turn.caught>=before.game.turn.caught&&restored.game.turn.caught<=120);
   const pausedAmount=restored.game.turn.caught+restored.game.turn.missed;
   await Promise.all(pages.map(settled));const pausedPixels=await glassPixels(p);
   await p.waitForTimeout(1100);await settled(p);
   assert.deepEqual(await glassPixels(p),pausedPixels,'Idle recovered glass must remain unchanged');
   interruptedPour={before:before.game.turn.caught+before.game.turn.missed,restored:pausedAmount,paused:true,opponentDisabled:true};
   await p.screenshot({path:folder+'/active-disconnect-recovered.png',animations:'disabled'});
  }else{await p.waitForTimeout(i%2===0?350:1200);await p.locator('#pour').click();}
  await p.waitForTimeout(150);await Promise.all(pages.map(settled));
  assert.notDeepEqual(await glassPixels(p),ownBefore,'Own glass pixels must change as water is added');assert.deepEqual(await glassPixels(other),otherBefore,'Opponent glass pixels must not reveal live pour');
  if(i===0){await p.screenshot({path:folder+'/private-pour-owner.png',animations:'disabled'});await other.screenshot({path:folder+'/private-pour-opponent.png',animations:'disabled'});}
  assert.equal(await p.locator('#play').getAttribute('data-own-pour'),'true');assert.equal(await other.locator('#play').getAttribute('data-own-pour'),'false');for(const page of pages){assert.equal(await page.locator('#caught').textContent(),'—');assert.equal(await page.locator('#reveal').isVisible(),false);}
  await p.locator('#action').click();const next=i%2===0?'Next player':i===2*rounds-1?'Show winner':'Next round';
  for(const page of pages){await page.waitForFunction(label=>document.getElementById('action').textContent===label,next);assert.equal(await page.locator('#reveal').isVisible(),i%2===1);}
  if(i%2===1){await p.waitForTimeout(850);await p.waitForFunction(()=>[0,1].every(i=>Number(getComputedStyle(document.getElementById('reveal-amount'+i)).opacity)>=.98));}
  await p.screenshot({path:folder+'/turn-'+i+'.png',fullPage:true,animations:'disabled'});
  if(i%2===0){const locked=await p.locator('#volume'+seat).textContent();assert.match(locked,/\d+ mL.*locked/);assert.equal(await other.locator('#volume'+seat).textContent(),'Hidden until reveal');if(i===0&&interruptedPour){assert.equal(Number(locked.match(/\d+/)[0]),interruptedPour.restored,'No water may accrue after reconnect');}}
  if(i===0){await p2.goto(url+'?room='+code);await p2.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));assert.equal(await p2.locator('#reveal').isVisible(),false);}
  await p.locator('#action').click();
 }
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Play again');assert.equal(await page.locator('#reveal').getAttribute('data-final'),'true');}
 assert.ok(packets.length>0);
 const final=packets.filter(m=>m.game.finished).at(-1);assert.ok(final,'Authoritative final state missing');assert.equal(final.game.pours.length,rounds);for(const states of perPeer){const peerFinal=states.filter(m=>m.game.finished).at(-1);assert.ok(peerFinal,'Peer did not receive authoritative final state');assert.deepEqual(peerFinal.game.pours,final.game.pours);assert.deepEqual(peerFinal.game.wins,final.game.wins);assert.equal(peerFinal.ticket,final.ticket);}assert.ok(final.game.pours.every(pair=>pair.every(Number.isInteger)));for(const page of pages){for(const i of [0,1])assert.equal(await page.locator('#score'+i).textContent(),String(final.game.wins[i]));assert.equal(await page.locator('#reveal').getAttribute('data-effect'),final.game.wins[0]===final.game.wins[1]?'draw':final.game.wins[0]>final.game.wins[1]?'blue':'coral');}
 for(const [seat,states] of perPeer.entries()){assert.ok(states.some(m=>m.game.turn.player===seat&&m.game.turn.phase==='playing'&&m.game.turn.caught>0),'Own live pour not received');for(const m of states){const g=m.game,t=g.turn;if(g.pours[t.round].some(v=>v===null)){assert.deepEqual(g.pours[t.round],[null,null]);assert.deepEqual(g.roundResults[t.round],[null,null]);if(t.player!==seat){assert.equal(t.water,160);assert.equal(t.caught,0);assert.equal(t.missed,0);assert.equal(t.t,0);assert.equal(t.pouring,false);}}}}assert.equal(final.game.wins[0]+final.game.wins[1],rounds);assert.notEqual(final.game.wins[0],final.game.wins[1]);
 for(const page of pages)await page.waitForFunction(()=>[0,1].every(i=>Number(getComputedStyle(document.getElementById('reveal-amount'+i)).opacity)>=.98));
 await p1.screenshot({path:folder+'/final.png',fullPage:true,animations:'disabled'});for(const [i,page] of pages.entries()){await page.locator('#reveal').scrollIntoViewIfNeeded();await page.screenshot({path:folder+'/player-'+(i+1)+'-result-viewport.png',animations:'disabled'});}await p1.locator('#action').click();for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Start Player 1');assert.equal(await page.locator('#round-count').inputValue(),String(rounds));assert.equal(await page.locator('#room-code').inputValue(),code);}assert.deepEqual(errors,[]);
 await writeFile(folder+'/result.json',JSON.stringify({transport:remote?'public-wss':'local-ws',publishedSite:published,browsers:remote?['chromium',guestEngine]:['chromium','chromium'],packets:packets.length,rounds,turns:2*rounds,wire,elapsedMs:Math.round(performance.now()-started),peerFinalAgreement:true,interruptedPour,publishedAssetCount:published?assets.size:0,reconnected:true,redactionChecked:true,privateGlassPixelsChecked:true,privateLockedAmountChecked:true,thirdSeatRejected:true,originRejected:remote,rematch:true,finalScores:final.game.wins},null,2));
}finally{if(guestBrowser&&guestBrowser!==browser)await guestBrowser.close();await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
