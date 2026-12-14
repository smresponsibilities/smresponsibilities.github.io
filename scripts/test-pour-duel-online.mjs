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
for(const n of ['painted-paper','painted-crown']){const p='pour-duel/assets/'+n+'.webp';assets.set('/'+p,{body:await readFile(new URL(p,root)),mime:'image/webp'});}
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname,asset=assets.get(path);
 if(path==='/water-pouring-game/'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(html);}
 else if(asset){res.writeHead(200,{'content-type':asset.mime});res.end(asset.body);}
 else{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(8890,'127.0.0.1',r));
let browser;const errors=[],packets=[];
try{
 browser=await chromium.launch();
 const contexts=[await browser.newContext({viewport:{width:1100,height:950}}),await browser.newContext({viewport:{width:390,height:844},hasTouch:true})],pages=await Promise.all(contexts.map(c=>c.newPage())),[p1,p2]=pages,url='http://127.0.0.1:8890/water-pouring-game/';
 for(const page of pages){page.on('pageerror',e=>errors.push(e.message));page.on('websocket',ws=>ws.on('framereceived',f=>{try{const m=JSON.parse(f.payload);if(m.type==='state')packets.push(m);}catch{}}));await page.goto(url);await page.locator('#online-lobby summary').click();}
 await p1.locator('#round-count').selectOption('3');await p1.locator('#glass-style').selectOption('faceted');await p1.locator('#bottle-style').selectOption('prism');
 await p1.locator('#room-create').click();await p1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 1'));
 const code=await p1.locator('#room-code').inputValue();assert.match(code,/^[A-Z2-9]{10}$/);
 await p1.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.sharePayload=data;}}));await p1.locator('#room-share').click();await p1.waitForFunction(()=>!!window.sharePayload);
 const invite=new URL((await p1.evaluate(()=>window.sharePayload)).url);assert.equal(invite.searchParams.get('room'),code);assert.deepEqual([...invite.searchParams.keys()],['room']);
 await p2.goto(invite.href);
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));assert.equal(await page.locator('#glass-style').inputValue(),'faceted');assert.equal(await page.locator('#round-count').inputValue(),'3');assert.equal(await page.locator('#round-count').isDisabled(),true);await page.locator('#online-lobby summary').click();}
 await p1.screenshot({path:folder+'/01-room.png',fullPage:true});
 for(let i=0;i<6;i++){
  const seat=[0,1,1,0,0,1][i],p=pages[seat],other=pages[1-seat],label='Start Player '+(seat+1);
  for(const page of pages)await page.waitForFunction(label=>document.getElementById('action').textContent===label,label);
  assert.equal(await other.locator('#action').isDisabled(),true);
  await p.locator('#action').click();for(const page of pages)await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');
  assert.equal(await other.locator('#pour').isDisabled(),true);assert.equal(await other.locator('#action').isDisabled(),true);
  await p.locator('#pour').click();await p.waitForTimeout(700+i*120);await p.locator('#pour').click();
  for(const page of pages){assert.equal(await page.locator('#caught').textContent(),'—');assert.equal(await page.locator('#reveal').isVisible(),false);}
  await p.locator('#action').click();const next=i%2===0?'Next player':i===5?'Show winner':'Next round';
  for(const page of pages){await page.waitForFunction(label=>document.getElementById('action').textContent===label,next);assert.equal(await page.locator('#reveal').isVisible(),i%2===1);}
  await p.screenshot({path:folder+'/turn-'+i+'.png',fullPage:true});
  if(i===0){await p2.goto(url+'?room='+code);await p2.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));assert.equal(await p2.locator('#reveal').isVisible(),false);}
  await p.locator('#action').click();
 }
 for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Play again');assert.equal(await page.locator('#reveal').getAttribute('data-final'),'true');}
 assert.ok(packets.length>0);
 for(const m of packets){const g=m.game,t=g.turn;if(g.pours[t.round].some(v=>v===null)){assert.deepEqual(g.pours[t.round],[null,null]);assert.deepEqual(g.roundResults[t.round],[null,null]);assert.equal(t.water,160);assert.equal(t.caught,0);assert.equal(t.missed,0);assert.equal(t.t,0);}}
 await p1.screenshot({path:folder+'/final.png',fullPage:true});await p1.locator('#action').click();for(const page of pages){await page.waitForFunction(()=>document.getElementById('action').textContent==='Start Player 1');assert.equal(await page.locator('#round-count').inputValue(),'3');assert.equal(await page.locator('#room-code').inputValue(),code);}assert.deepEqual(errors,[]);
 await writeFile(folder+'/result.json',JSON.stringify({packets:packets.length,rounds:3,turns:6,reconnected:true,redactionChecked:true},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
