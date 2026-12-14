import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const root=new URL('../public/',import.meta.url),folder='artifacts/pour-duel/online';
await mkdir(folder,{recursive:true});
const original=await readFile(new URL('water-pouring-game/index.html',root),'utf8');
const html=original.replace('name="pour-duel-socket" content=""','name="pour-duel-socket" content="ws://127.0.0.1:8787"');
assert.notEqual(html,original);
const assets=new Map();
for(const n of ['bottle','glass','background']){
 const p='pour-duel/assets/wash-'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});
}
for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"]){const p='pour-duel/assets/glass-'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});}
for(const n of ["slender","bulb","angular","teardrop","prism","flask"]){const p='pour-duel/assets/bottle-'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});}
assets.set('/fonts/departure-mono-latin.woff2',{body:await readFile(new URL('fonts/departure-mono-latin.woff2',root)),mime:'font/woff2'});
assets.set('/pour-duel/assets/pour-duel-symbol.webp',{body:await readFile(new URL('pour-duel/assets/pour-duel-symbol.webp',root)),mime:'image/webp'});
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname,asset=assets.get(path);
 if(path==='/water-pouring-game/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);}
 else if(asset){res.writeHead(200,{'content-type':asset.mime});res.end(asset.body);}
 else{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(8890,'127.0.0.1',r));
let browser;const errors=[];
try{
 browser=await chromium.launch();const ctx1=await browser.newContext({viewport:{width:1100,height:950}}),ctx2=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
 const p1=await ctx1.newPage(),p2=await ctx2.newPage(),url='http://127.0.0.1:8890/water-pouring-game/';
 for(const page of [p1,p2]){page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.locator('#online-lobby summary').click();}
 await p1.locator('#moving-glass').check();await p1.locator('#glass-style').selectOption('faceted');await p1.locator('#bottle-style').selectOption('prism');
 await p1.locator('#room-create').click();
 await p1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 1'));
 const code=await p1.locator('#room-code').inputValue();assert.match(code,/^[A-Z2-9]{10}$/);
 await p1.screenshot({path:folder+'/01-waiting.png',fullPage:true});
 await p1.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharePayload=data;}}));
 await p1.locator('#room-share').click();
 await p1.waitForFunction(()=>!!window.sharePayload);
 const shared=await p1.evaluate(()=>window.sharePayload);const invite=new URL(shared.url);
 assert.equal(invite.searchParams.get('room'),code);assert.deepEqual([...invite.searchParams.keys()],['room']);assert.equal(invite.hash,'');
 await p2.locator('#room-code').fill(code);await p2.locator('#room-join').click();
 for(const page of [p1,p2])await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));
 assert.equal(await p2.locator('#action').isDisabled(),true);
 assert.equal(await p2.locator('#glass-style').inputValue(),'faceted');assert.equal(await p2.locator('#glass-style').isDisabled(),true);assert.equal(await p2.locator('#bottle-style').inputValue(),'prism');assert.equal(await p2.locator('#bottle-style').isDisabled(),true);
 assert.equal(await p2.locator('#moving-glass').isChecked(),true);assert.equal(await p2.locator('#moving-glass').isDisabled(),true);
 assert.match(await p2.locator('#round').textContent(),/1 \/ 2/);
 // Collapse lobby during play on smaller screens.
 await p1.locator('#online-lobby summary').click();await p2.locator('#online-lobby summary').click();
 await p1.locator('#action').click();await p1.waitForFunction(()=>!document.getElementById('pour').disabled);
 await p1.locator('#pour').click();
 await p1.waitForFunction(()=>Number(document.getElementById('remaining').textContent)<140);
 await p1.screenshot({path:folder+'/02-player1-pouring.png',fullPage:true});
 // A focus-loss release must reach the server, not merely update a client snapshot.
 await p1.evaluate(()=>window.dispatchEvent(new Event('blur')));
 await p2.waitForFunction(()=>document.getElementById('pour').getAttribute('aria-pressed')==='false',{},{timeout:3000});
 await p1.locator('#pour').click();
 await p2.screenshot({path:folder+'/03-player2-watching.png',fullPage:true});
 assert.equal(await p2.locator('#pour').isDisabled(),true);
 await p1.waitForFunction(()=>document.getElementById('action').textContent==='Next player',{},{timeout:12000});
 const a=await p1.locator('#volume0').textContent();await p2.waitForFunction(v=>document.getElementById('volume0').textContent===v,a);
 await p1.locator('#action').click();await p2.waitForFunction(()=>!document.getElementById('action').disabled&&document.getElementById('action').textContent==='Start Player 2');
 await p2.locator('#action').click();await p2.waitForFunction(()=>!document.getElementById('pour').disabled);await p2.locator('#pour').click();
 await p2.waitForFunction(()=>Number(document.getElementById('remaining').textContent)<140);
 await p2.screenshot({path:folder+'/04-player2-pouring.png',fullPage:true});
 await p2.waitForFunction(()=>document.getElementById('action').textContent==='Next round',{},{timeout:12000});
 const b=await p2.locator('#volume1').textContent();await p1.waitForFunction(v=>document.getElementById('volume1').textContent===v,b);
 const m1=Number(a.match(/(\d+) mL/)[1]),m2=Number(b.match(/(\d+) mL/)[1]);
 assert.equal(Number(await p1.locator('#score0').textContent()),Number(m1>m2));assert.equal(Number(await p2.locator('#score1').textContent()),Number(m2>m1));
 // Reload preserves the player's room credential in sessionStorage; join resumes the seat.
 await p2.goto(url+'?room='+code);await p2.locator('#room-join').click();
 await p2.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 2'));
 await p2.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));
 assert.equal(await p2.locator('#volume1').textContent(),b);
 await p2.screenshot({path:folder+'/05-reconnected.png',fullPage:true});
 // Complete the remaining round through the real server and visible controls.
 const pages=[p1,p2],roundScores=[[m1,m2]],wins=[Number(m1>m2),Number(m2>m1)];
 await p2.locator('#action').click();
 for(let round=1;round<2;round++){
  const scores=[null,null];
  for(let order=0;order<2;order++){
   const seat=order===0?round%2:1-round%2,player=pages[seat],other=pages[1-seat];
   await player.waitForFunction(({round,seat})=>document.getElementById('round').textContent==='ROUND '+(round+1)+' / 2'&&document.getElementById('action').textContent==='Start Player '+(seat+1)&&!document.getElementById('action').disabled,{round,seat});
   await other.waitForFunction(({round,seat})=>document.getElementById('round').textContent==='ROUND '+(round+1)+' / 2'&&document.getElementById('action').textContent==='Start Player '+(seat+1),{round,seat});
    assert.equal(await other.locator('#action').isDisabled(),true);
   await player.locator('#action').click();
   await player.waitForFunction(()=>!document.getElementById('pour').disabled);
   await player.locator('#pour').click();
   await player.waitForFunction(()=>Number(document.getElementById('remaining').textContent)<140);
   const label=order===0?'Next player':round===1?'Show winner':'Next round';
   await player.waitForFunction(label=>document.getElementById('action').textContent===label,label,{timeout:12000});
   const v=await player.locator('#volume'+seat).textContent();scores[seat]=Number(v.match(/(\d+) mL/)[1]);
   await other.waitForFunction(({seat,v})=>document.getElementById('volume'+seat).textContent===v,{seat,v});
   await other.waitForFunction(label=>document.getElementById('action').textContent===label,label);
    assert.equal(await other.locator('#action').isDisabled(),true);
   await player.locator('#action').click();
  }
  roundScores.push(scores);if(scores[0]!==scores[1])wins[scores[0]>scores[1]?0:1]++;
 }
 for(const page of pages){
  await page.waitForFunction(()=>document.getElementById('action').textContent==='Play again');
  assert.equal(Number(await page.locator('#score0').textContent()),wins[0]);
  assert.equal(Number(await page.locator('#score1').textContent()),wins[1]);
  for(let round=0;round<2;round++)assert.equal(await page.locator('#round-pair'+round).textContent(),roundScores[round].map(v=>v+' mL').join(' / '));
 }
 await p1.screenshot({path:folder+'/06-two-round-result.png',fullPage:true});
 await p2.screenshot({path:folder+'/07-two-round-mobile.png',fullPage:true});
 assert.equal(await p2.locator('#action').isDisabled(),true);
 await p1.locator('#action').click();
 await p1.waitForFunction(()=>document.getElementById('action').textContent==='Start Player 1');
 assert.equal(await p1.locator('#moving-glass').isChecked(),true);
 // Independent fresh browser contexts: default classic mode, separate room.
 const classic1=await browser.newContext({viewport:{width:1100,height:950}}),classic2=await browser.newContext({viewport:{width:390,height:844}});
 const c1=await classic1.newPage(),c2=await classic2.newPage();
 for(const page of [c1,c2]){page.on('pageerror',e=>errors.push(e.message));await page.goto(url);await page.locator('#online-lobby summary').click();assert.equal(await page.locator('#moving-glass').isChecked(),false);}
 await c1.locator('#room-create').click();
 await c1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 1'));
 const classicCode=await c1.locator('#room-code').inputValue();assert.notEqual(classicCode,code);
 await c2.locator('#room-code').fill(classicCode);await c2.locator('#room-join').click();
 for(const page of [c1,c2]){
  await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));
  assert.equal(await page.locator('#moving-glass').isChecked(),false);assert.equal(await page.locator('#moving-glass').isDisabled(),true);
 }
 await c1.screenshot({path:folder+'/08-classic-room.png',fullPage:true});
 await c1.locator('#online-lobby summary').click();await c1.locator('#action').click();
 await c1.waitForFunction(()=>!document.getElementById('pour').disabled);
 await c1.locator('#aim').fill('240');await c1.locator('#pour').click();
 await c1.waitForFunction(()=>Number(document.getElementById('caught').textContent)>20);
 await c1.screenshot({path:folder+'/09-classic-pour.png',fullPage:true});
 await c1.waitForFunction(()=>document.getElementById('action').textContent==='Next player',{},{timeout:12000});
 const classicVolume=await c1.locator('#volume0').textContent();
 await c2.waitForFunction(v=>document.getElementById('volume0').textContent===v,classicVolume);
 await classic1.close();await classic2.close();
 assert.deepEqual(errors,[]);
 await writeFile(folder+'/result.json',JSON.stringify({movingRoom:{roundScores,wins,reconnected:true,rematch:true},classicRoom:{separate:true,firstTurn:classicVolume,modeLocked:true}},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
