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
assets.set('/fonts/departure-mono-latin.woff2',{body:await readFile(new URL('fonts/departure-mono-latin.woff2',root)),mime:'font/woff2'});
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
 await p1.locator('#moving-glass').check();
 await p1.locator('#room-create').click();
 await p1.waitForFunction(()=>document.getElementById('room-status').textContent.includes('You are Player 1'));
 const code=await p1.locator('#room-code').inputValue();assert.match(code,/^[A-Z2-9]{10}$/);
 await p1.screenshot({path:folder+'/01-waiting.png',fullPage:true});
 await p2.locator('#room-code').fill(code);await p2.locator('#room-join').click();
 for(const page of [p1,p2])await page.waitForFunction(()=>document.getElementById('room-status').textContent.includes('Both players connected'));
 assert.equal(await p2.locator('#action').isDisabled(),true);
 assert.equal(await p2.locator('#moving-glass').isChecked(),true);assert.equal(await p2.locator('#moving-glass').isDisabled(),true);
 assert.match(await p2.locator('#round').textContent(),/1 \/ 5/);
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
 assert.deepEqual(errors,[]);
 await writeFile(folder+'/result.json',JSON.stringify({player1:m1,player2:m2,roundWinner:m1===m2?null:m1>m2?1:2,reconnected:true},null,2));
}finally{await browser?.close();await new Promise(r=>server.close(r));}
