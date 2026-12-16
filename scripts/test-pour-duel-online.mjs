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
const crossBrowser=remote||Boolean(process.env.POUR_DUEL_GUEST);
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
const glassPixels=page=>page.locator('#scene').evaluate(c=>{const [s,dx,dy]=(c.getAttribute('data-camera')||'1,0,0').split(',').map(Number),x=c.width/600,y=c.height/450;return Array.from(c.getContext('2d').getImageData(Math.round((240*s+dx)*x),Math.round((298*s+dy)*y),Math.round(120*s*x),Math.round(112*s*y)).data);});
const bottlePixels=page=>page.locator('#scene').evaluate(c=>{const [s,dx,dy]=(c.getAttribute('data-camera')||'1,0,0').split(',').map(Number),x=c.width/600,y=c.height/450;return Array.from(c.getContext('2d').getImageData(Math.round((55*s+dx)*x),Math.round((150*s+dy)*y),Math.round(185*s*x),Math.round(285*s*y)).data);});
// Pixel-level continuity check: airborne water must bridge every row above the rim.
// The approved watercolor body has 40% alpha (102/255); require >96 to allow
// canvas rounding without relying on intermittent, brighter edge/highlight pixels.
const streamPixels=()=>{const c=document.getElementById('scene'),[s,dx,dy]=(c.getAttribute('data-camera')||'1,0,0').split(',').map(Number),x=c.width/600,y=c.height/450,ctx=c.getContext('2d');for(let row=252;row<=285;row+=3){const d=ctx.getImageData(Math.round((250*s+dx)*x),Math.round((row*s+dy)*y),Math.round(85*s*x),1).data;let found=false;for(let i=0;i<d.length;i+=4){if(d[i+3]>96&&(document.getElementById('play').getAttribute('data-player')==='1'?d[i]-d[i+2]>24&&d[i]-d[i+1]>24:d[i+2]-d[i]>24&&d[i+1]-d[i]>12)){found=true;break;}}if(!found)return false;}return true;};
const visibleStream=page=>page.evaluate(streamPixels);
const waitStream=page=>page.waitForFunction(streamPixels,null,{timeout:5000});
const settled=page=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
let browser,guestBrowser;const errors=[],packets=[],perPeer=[[],[]],wire=[{received:0,sent:0,receivedBytes:0,sentBytes:0},{received:0,sent:0,receivedBytes:0,sentBytes:0}];const started=performance.now();let interruptedPour=null;const streamEvidence=[];
try{
 browser=await chromium.launch();
 guestBrowser=crossBrowser?await ({firefox,webkit}[guestEngine]).launch():browser;
 const contexts=[await browser.newContext({viewport:{width:1100,height:950},serviceWorkers:'block'}),await guestBrowser.newContext({viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})];
 // Preview serves the exact PR HTML and assets under the allowed origin; WSS is never mocked.
 if(remote&&!published)for(const context of contexts)await context.route('https://shivammahajan.com/**',async route=>{
  const path=new URL(route.request().url()).pathname,asset=assets.get(path);
  if(path==='/water-pouring-game/')await route.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html});
  else if(asset)await route.fulfill({status:200,contentType:asset.mime,body:asset.body});
  else await route.fulfill({status:404,body:'Not found'});
 });
 const pages=await Promise.all(contexts.map(c=>c.newPage())),[p1,p2]=pages;
 const captureStream=async(page,seat,view)=>{
  // Require both an authoritative fully-open own bottle and visible pixels.
  // The button alone is not evidence of a stream.
  const deadline=performance.now()+5000;
  while(true){
   const t=perPeer[seat].at(-1)?.game?.turn;
   if(t?.pouring&&t.tilt>=.96&&t.water>0&&await visibleStream(page))break;
   if(performance.now()>deadline)throw Error('No synchronized visible stream for '+view);
   await page.waitForTimeout(40);
  }
  const before=perPeer[seat].at(-1).game.turn;
  const raw=await page.locator('#scene').evaluate(c=>c.toDataURL('image/png'));
  await writeFile(folder+'/active-stream-'+view+'-canvas.png',Buffer.from(raw.split(',')[1],'base64'));
  await page.locator('#scene').screenshot({path:folder+'/active-stream-'+view+'.png',animations:'disabled'});
  await page.screenshot({path:folder+(seat===0?'/active-pour-host.png':'/active-pour-phone.png'),animations:'disabled'});
  const after=perPeer[seat].at(-1).game.turn;
  assert.ok(after.pouring&&after.tilt>=.96&&after.water>0,'Own stream must remain open throughout capture');
  assert.equal(await visibleStream(page),true,'Visible stream must persist after capture');
  streamEvidence.push({view,seat,before:{tilt:before.tilt,water:before.water,caught:before.caught},after:{tilt:after.tilt,water:after.water,caught:after.caught}});
 };
 const url=remote?'https://shivammahajan.com/water-pouring-game/':'http://127.0.0.1:8890/water-pouring-game/';
 for(const [peer,page] of pages.entries()){page.on('pageerror',e=>errors.push(e.message));page.on('websocket',ws=>{if(!ws.url().startsWith(socket+'/room/'))return;ws.on('framesent',f=>{wire[peer].sent++;wire[peer].sentBytes+=Buffer.byteLength(f.payload);});ws.on('framereceived',f=>{wire[peer].received++;wire[peer].receivedBytes+=Buffer.byteLength(f.payload);try{const m=JSON.parse(f.payload);if(m.type==='state'){packets.push(m);perPeer[peer].push(m);}}catch{}});});await page.goto(url);assert.equal(await page.locator('meta[name="pour-duel-socket"]').getAttribute('content'),socket);await page.waitForFunction(()=>['asset-painted-paper','asset-painted-crown'].every(id=>document.getElementById(id)?.naturalWidth>0));await page.locator('#online-lobby summary').click();}
 const capacity=rounds%4===1?2000:1000,liquidStyle=rounds%4===1?'luminous':'watercolor';await p1.locator('#liquid-style').selectOption(liquidStyle);if(!(await p1.locator('#online-lobby').evaluate(el=>el.open)))await p1.locator('#online-lobby summary').click();await p1.locator('#bottle-volume').selectOption(String(capacity));await p1.locator('#round-count').selectOption(String(rounds));await p1.locator('#glass-style').selectOption('faceted');await p1.locator('#bottle-style').selectOption('prism');
 await p1.locator('#room-create').click();await p1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 1'));
 const code=await p1.locator('#room-code').inputValue();assert.match(code,/^[A-Z2-9]{10}$/);
 await p1.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharePayload=data;}}));await p1.locator('#room-share').click();await p1.waitForFunction(()=>!!window.sharePayload);
 const invite=new URL((await p1.evaluate(()=>window.sharePayload)).url);assert.equal(invite.searchParams.get('room'),code);assert.deepEqual([...invite.searchParams.keys()],['room']);
 await p2.goto(invite.href);
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));assert.equal(await page.locator('#glass-style').inputValue(),'faceted');assert.equal(await page.locator('#round-count').inputValue(),String(rounds));assert.equal(await page.locator('#round-count').isDisabled(),true);assert.equal(await page.locator('#bottle-volume').inputValue(),String(capacity));assert.equal(await page.locator('#bottle-volume').isDisabled(),true);assert.equal(await page.locator('#liquid-style').inputValue(),liquidStyle);assert.equal(await page.locator('#liquid-style').isDisabled(),true);await page.locator('#room-ready-dialog').waitFor();}
 // A third unauthenticated seat must not gain access to the full room.
 const third=await p1.evaluate(({socket,code})=>new Promise((resolve,reject)=>{
  const ws=new WebSocket(socket+'/room/'+code),timer=setTimeout(()=>{ws.close();reject(Error('Third seat timeout'));},10000);
  ws.onopen=()=>ws.send(JSON.stringify({type:'hello',protocol:2,action:'join',token:'Z'.repeat(43)}));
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
 await p1.screenshot({path:folder+'/01-room.png',animations:'disabled'});await p2.screenshot({path:folder+'/01-room-guest.png',animations:'disabled'});
 assert.equal(await p2.locator('#room-start').isVisible(),false);assert.equal(await p1.locator('#pour').isDisabled(),true);
 await p1.locator('#room-start').click();
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');assert.equal(await page.locator('#room-ready-dialog').isVisible(),false);assert.equal(await page.locator('#pour').isDisabled(),false);}
 for(let i=0;i<rounds;i++){
  for(const [seat,page] of pages.entries()){await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');assert.equal(await page.locator('#play').getAttribute('data-own-pour'),'true');assert.equal(await page.locator('#pour').isDisabled(),false);const tap=await page.locator('#pour').boundingBox(),confirm=await page.locator('#action').boundingBox();assert.ok(tap.height>=84&&tap.width>=confirm.width-1&&tap.y+tap.height<=confirm.y+1);if(seat===1){const viewport=page.viewportSize();assert.ok(tap.y>=0&&confirm.y+confirm.height<=viewport.height,'Mobile guest controls must fit in viewport');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}assert.equal(await page.locator('#reveal').isVisible(),false);const m=perPeer[seat].at(-1);const used=m.game.pours.slice(0,i).reduce((sum,p)=>sum+p[seat],0);assert.equal(m.game.turn.water,capacity-used);assert.equal(m.game.turn.startWater,capacity-used);assert.equal(m.game.turn.caught,0);}
  await Promise.all(pages.map(settled));
  if(i===0)await p1.screenshot({path:folder+'/bottle-standing-on-table.png',animations:'disabled'});
  if(i!==1){
   const ownBefore=await glassPixels(p1),otherBefore=await glassPixels(p2),bottleBefore=await bottlePixels(p1),opponentBottle=await bottlePixels(p2);
   if(i===0)assert.equal(await visibleStream(p1),false,'No stream before tap');
   await p1.locator('#pour').click();await p1.waitForTimeout(550);
   if(i===0){await waitStream(p1);
    assert.equal(await p1.locator('#pour').textContent(),'Pause pour');assert.equal(await visibleStream(p2),false,'No opponent stream');
    await captureStream(p1,0,'desktop');
    assert.equal(await visibleStream(p1),true,'Stream still active after capture');
   }
   await p1.locator('#pour').click();await p1.waitForTimeout(750);await Promise.all(pages.map(settled));
   // A visible jet may leave damped wave packets for 1050 ms after its 155 ms tail.
   // Keep exact pixel equality after a bounded settling window; do not relax privacy checks.
   if(i===0){const stopped=perPeer[0].at(-1).game.turn;assert.equal(stopped.pouring,false);await p1.waitForTimeout(750);assert.equal(perPeer[0].at(-1).game.turn.water,stopped.water,'Settling must not consume water');}
   if(i===0){assert.equal(await visibleStream(p1),false,'Paused stream must disappear');const paused=perPeer[0].at(-1).game.turn;assert.equal(paused.pouring,false);assert.equal(paused.tilt,0);const glassStill=await glassPixels(p1),bottleStill=await bottlePixels(p1);await p1.waitForTimeout(300);assert.deepEqual(await glassPixels(p1),glassStill,'Paused glass must be stable');assert.deepEqual(await bottlePixels(p1),bottleStill,'Returned bottle must be stable');assert.equal(perPeer[0].at(-1).game.turn.water,paused.water);}
   assert.notDeepEqual(await glassPixels(p1),ownBefore,'Owner glass must fill');assert.deepEqual(await glassPixels(p2),otherBefore,'Other glass must remain unchanged');assert.notDeepEqual(await bottlePixels(p1),bottleBefore,'Bottle must visibly deplete');assert.deepEqual(await bottlePixels(p2),opponentBottle,'Other bottle must remain unchanged');
   if(i===0){await p1.screenshot({path:folder+'/bottle-returned-to-table.png',animations:'disabled'});await p1.screenshot({path:folder+'/private-pour-owner.png',animations:'disabled'});await p2.screenshot({path:folder+'/private-pour-opponent.png',animations:'disabled'});}
   // Both players pour at the same time, each on their own screen.
   await Promise.all(pages.map(page=>page.locator('#pour').click()));
   await Promise.all(pages.map(page=>page.waitForFunction(()=>document.getElementById('pour').textContent==='Pause pour')));
   await p1.waitForTimeout(350);await p1.locator('#pour').click();
   if(i===0){await p2.waitForFunction(()=>document.getElementById('pour').textContent==='Pause pour');await waitStream(p2);assert.equal(await visibleStream(p2),true,'Mobile guest must have visible stream');await captureStream(p2,1,'mobile');}
   if(i===0&&!published){
    const before=perPeer[1].at(-1);assert.ok(before.game.turn.caught>0);
    await p2.goto('about:blank');await p1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Waiting for friend'));assert.equal(await p1.locator('#action').isDisabled(),true);
    await p1.waitForTimeout(1100);await p2.goto(invite.href);
    for(const page of pages)await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));
    const restored=perPeer[1].at(-1);assert.equal(restored.game.turn.pouring,false);assert.ok(restored.game.turn.caught>=before.game.turn.caught);
    interruptedPour={before:before.game.turn.caught,restored:restored.game.turn.caught,paused:true};
    await p2.locator('#pour').click();
   }
   await p2.waitForTimeout(650);
   await p2.locator('#pour').click();
  }
  if(i===rounds-1){if(!await p1.locator('#pour').isDisabled())await p1.locator('#pour').click();await p1.waitForFunction(()=>document.getElementById('pour').textContent==='Bottle empty',{},{timeout:45000});assert.equal(await p1.locator('#pour').isDisabled(),true);assert.equal(perPeer[0].at(-1).game.turn.water,0);await p1.waitForTimeout(750);await p1.screenshot({path:folder+'/empty-bottle.png',animations:'disabled'});}
  // Round two uses two zero pours to guarantee a draw, which must advance normally.
  await p1.locator('#action').click();await p1.waitForFunction(()=>document.getElementById('action').textContent==='Waiting for friend');
  assert.equal(await p1.locator('#action').isDisabled(),true);assert.equal(await p2.locator('#action').isDisabled(),false);
  for(const page of pages)assert.equal(await page.locator('#reveal').isVisible(),false);
  assert.match(await p1.locator('#volume0').textContent(),/\d+ mL.*locked/);assert.equal(await p2.locator('#volume0').textContent(),'Hidden until reveal');
  await p2.locator('#action').click();const label=i===rounds-1?'Show match result':'Next round';
  for(const page of pages){await page.waitForFunction(label=>document.getElementById('action').textContent===label,label);assert.equal(await page.locator('#reveal').isVisible(),true);for(const seat of [0,1])assert.match(await page.locator('#reveal-amount'+seat).textContent(),/\d+ mL/);if(i===1)assert.equal(await page.locator('#reveal').getAttribute('data-effect'),'draw');}
  await p1.waitForTimeout(850);await p1.screenshot({path:folder+'/round-'+i+'.png',animations:'disabled'});await p2.screenshot({path:folder+'/phone-round-'+i+'.png',animations:'disabled'});
  await p1.locator('#action').click();await p1.waitForFunction(()=>document.getElementById('action').textContent==='Waiting for friend');
  assert.equal(await p1.locator('#action').isDisabled(),true);assert.equal(await p2.locator('#action').textContent(),label);await p2.locator('#action').click();
 }
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Play again');assert.equal(await page.locator('#reveal').getAttribute('data-final'),'true');}
 assert.ok(packets.length>0);
 const final=packets.filter(m=>m.game.finished).at(-1);assert.ok(final,'Authoritative final state missing');assert.equal(final.game.pours.length,rounds);for(const states of perPeer){const peerFinal=states.filter(m=>m.game.finished).at(-1);assert.ok(peerFinal,'Peer did not receive authoritative final state');assert.deepEqual(peerFinal.game.pours,final.game.pours);assert.deepEqual(peerFinal.game.wins,final.game.wins);assert.equal(peerFinal.game.roomStage,'finished');}assert.ok(final.game.pours.every(pair=>pair.every(Number.isInteger)));for(const page of pages){for(const i of [0,1])assert.equal(await page.locator('#score'+i).textContent(),String(final.game.wins[i]));assert.equal(await page.locator('#reveal').getAttribute('data-effect'),final.game.wins[0]===final.game.wins[1]?'draw':final.game.wins[0]>final.game.wins[1]?'blue':'coral');}
 for(const [seat,states] of perPeer.entries()){
  assert.ok(states.some(m=>m.game.turn.phase==='playing'&&m.game.turn.caught>0));
  for(const m of states){const g=m.game,t=g.turn;assert.equal(t.player,seat);assert.equal(t.water+t.caught+t.missed,t.startWater);assert.equal(t.startWater,capacity-g.pours.slice(0,t.round).reduce((sum,p)=>sum+p[seat],0));assert.equal(g.carryBottle,true);assert.equal(g.bottleCapacity,capacity);assert.equal(g.liquidStyle,liquidStyle);assert.equal(g.cupCapacity,Math.floor(capacity*.75/rounds));assert.equal('turns' in g,false);assert.equal('sealed' in g,false);if(g.roomStage==='playing'){assert.deepEqual(g.pours[g.round],[null,null]);assert.deepEqual(g.roundResults[g.round],[null,null]);if(!g.locked[seat])assert.equal(g.privatePour,null);}}
 }
 assert.deepEqual(final.game.pours[1],[0,0]);assert.ok(final.game.wins[0]+final.game.wins[1]<rounds);
 for(const page of pages)await page.waitForFunction(()=>[0,1].every(i=>Number(getComputedStyle(document.getElementById('reveal-amount'+i)).opacity)>=.98));
 await p1.screenshot({path:folder+'/final.png',fullPage:true,animations:'disabled'});for(const [i,page] of pages.entries()){await page.locator('#reveal').scrollIntoViewIfNeeded();await page.screenshot({path:folder+'/player-'+(i+1)+'-result-viewport.png',animations:'disabled'});}await p1.locator('#action').click();for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');assert.equal(await page.locator('#round-count').inputValue(),String(rounds));assert.equal(await page.locator('#liquid-style').inputValue(),liquidStyle);assert.equal(await page.locator('#room-code').inputValue(),code);}assert.deepEqual(errors,[]);
 await writeFile(folder+'/result.json',JSON.stringify({transport:remote?'public-wss':'local-ws',publishedSite:published,browsers:remote?['chromium',guestEngine]:['chromium','chromium'],packets:packets.length,rounds,liquidStyle,bottleCapacity:capacity,simultaneous:true,drawAdvances:true,readyBarrier:true,carryBottle:true,turns:2*rounds,wire,elapsedMs:Math.round(performance.now()-started),peerFinalAgreement:true,interruptedPour,publishedAssetCount:published?assets.size:0,reconnected:true,redactionChecked:true,privateGlassPixelsChecked:true,activeStreamContinuityChecked:true,streamEvidence,pauseSettledPixelsChecked:true,privateLockedAmountChecked:true,thirdSeatRejected:true,originRejected:remote,rematch:true,finalScores:final.game.wins},null,2));
}finally{if(guestBrowser&&guestBrowser!==browser)await guestBrowser.close();await browser?.close();if(server.listening)await new Promise(r=>server.close(r));}
