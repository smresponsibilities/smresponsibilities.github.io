import {isolateGemBluffHtml} from '../scripts/gem-bluff-test-html.mjs';
import { Miniflare } from 'miniflare';
import { chromium, webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const engine=process.env.GEM_BLUFF_BROWSER||'chromium';assert.ok(['chromium','webkit'].includes(engine));const root=resolve('public/candy-elimination-game'), out='gem-bluff-online-evidence/'+engine;
await mkdir(out,{recursive:true});
const http=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(!/^(?:assets\/)?[a-z0-9.-]+$/.test(path))throw Error('invalid path');
  let body=await readFile(resolve(root,path));
  if(path==='index.html')body=isolateGemBluffHtml(body.toString(),'wss://test.example');
  res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.webp')?'image/webp':path.endsWith('.png')?'image/png':path.endsWith('.ttf')?'font/ttf':'text/html');res.end(body);
 }catch{res.statusCode=404;res.end()}
});
await new Promise(r=>http.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+http.address().port;
const mf=new Miniflare({modules:true,modulesRoot:process.cwd(),scriptPath:'tests/gem-bluff-runtime-entry.mjs',compatibilityDate:'2026-03-17',durableObjects:{ROOMS:{className:'GemBluffRoom',useSQLite:true}},bindings:{ALLOWED_ORIGINS:origin},cf:false});
let browser;const recordings=[];
try{
 const runtime=await mf.ready;const wsOrigin=runtime.origin.replace(/^http/,'ws');
 browser=await ({chromium,webkit})[engine].launch();
 const make=async(path='',storageState=undefined,label='player-one')=>{const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',storageState,...(engine==='chromium'?{recordVideo:{dir:out+'/videos',size:{width:390,height:844}}}:{})});await context.addInitScript(({wsOrigin})=>{const Native=window.WebSocket;window.WebSocket=new Proxy(Native,{construct(target,args){const [url,...rest]=args;if(!/^wss:\/\/test\.example\/room\/[A-Z2-9]{10}$/.test(String(url)))throw Error('Unexpected external WebSocket blocked');const socket=new target(String(url).replace('wss://test.example',wsOrigin),...rest);socket.addEventListener('message',e=>{if(typeof e.data==='string')window.captureGemFrame(e.data)});return socket}})}, {wsOrigin});const page=await context.newPage();if(page.video())recordings.push({video:page.video(),label});const errors=[],frames=[];page.on('pageerror',e=>errors.push(e.message));await page.exposeFunction('captureGemFrame',raw=>{try{frames.push(JSON.parse(raw))}catch{}});await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort('blockedbyclient'));await page.goto(origin+path);assert.equal(await page.locator('meta[name="gem-bluff-worker"]').getAttribute('content'),'wss://test.example');return {context,page,errors,frames}};
 const a=await make();let b;
 const shot=(peer,name)=>peer.page.screenshot({path:out+'/'+name+'.png',fullPage:true});
 const open=async(p)=>{await p.locator('#begin').click();await p.locator('[data-mode=online]').click();await p.locator('.advanced summary').click();await p.locator('#length').selectOption('15');await p.locator('.advanced summary').click();await p.screenshot({path:out+'/00-online-setup.png',fullPage:true});await p.locator('#start').click()};
 await shot(a,'00-title');
 await open(a.page);await a.page.locator('#invite').waitFor();const code=new URL(a.page.url()).hash.slice(6);assert.match(code,/^[A-Z2-9]{10}$/);await shot(a,'00-host-invite');await a.page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.__inviteData=d}})});await a.page.locator('#invite').click();await a.page.waitForFunction(()=>Boolean(window.__inviteData));assert.equal(await a.page.evaluate(()=>window.__inviteData.url),origin+'/#room='+code);
 b=await make('/#room='+code,undefined,'player-two');await b.page.getByRole('heading',{name:'You’re invited.'}).waitFor();await shot(b,'00-guest-invite');await b.page.locator('#join').click();
 await Promise.all([a.page.locator('[data-add="0"]').waitFor(),b.page.locator('[data-add="0"]').waitFor()]);
 await Promise.all([shot(a,'01-player1-empty'),shot(b,'01-player2-empty')]);const playerOne=[0,1,2,3,4,0,1,2,3,4,0,1,2,3,4],playerTwo=[0,1,2,0,1,2,...Array(9).fill(3)];for(const [peer,row] of [[a,playerOne],[b,playerTwo]]){for(const color of row)await peer.page.locator('[data-add="'+color+'"]').click();assert.equal(await peer.page.locator('.slot:not(.empty)').count(),15);assert.deepEqual(await peer.page.locator('.slab-cells').evaluateAll(es=>es.map(e=>e.children.length)),[5,5,5])}await shot(b,'01-player2-filled');
 await a.page.screenshot({path:out+'/01-private-builder.png',fullPage:true});await a.page.locator('#lock').click();await a.page.getByText('Row sealed.').waitFor();await shot(a,'01-host-sealed');await b.page.locator('#lock').click();
 const turn=async(peer)=>{await peer.page.waitForFunction(()=>document.querySelectorAll('[data-call]:enabled').length===6);assert.equal(await peer.page.locator('[data-call]').count(),6);assert.equal(await peer.page.locator('#opponent .bead').count(),0)};
 const call=async(peer,color)=>{await turn(peer);await peer.page.locator('[data-call="'+color+'"]').click();await peer.page.locator('#confirm').click()};
 await turn(a);await a.page.screenshot({path:out+'/02-player-one-turn.png',fullPage:true});await b.page.locator('.callheading h2').waitFor();await shot(b,'02-player-two-waiting');
 // Repeated absent guesses, both sides. All six stay available.
 for(let i=0;i<3;i++){await call(a,5);await call(b,5)}
 await turn(a);await a.page.screenshot({path:out+'/03-all-six-after-repeated-misses.png',fullPage:true});
 // Reload and reauthenticate the same seat using its stored credential.
 const saved=await b.context.storageState();assert(saved.origins.some(o=>o.localStorage.some(x=>x.name==='gembluff:'+code)));await b.context.close();b=await make('/#room='+code,saved,'player-two-resumed');await b.page.locator('#join').click();await turn(a);
 assert.equal(await a.page.locator('#own .bead').count(),15);await b.page.locator('#own .bead').first().waitFor();
 await turn(a);await a.page.locator('[data-call="3"]').dblclick();await turn(b);assert.equal(await b.page.locator('#own .bead').count(),8);await a.page.waitForFunction(()=>document.querySelector('.callheading h2')?.textContent==='Rival’s turn');await shot(a,'04-player-one-waiting');await b.page.screenshot({path:out+'/04-player-two-private-turn.png',fullPage:true});await call(b,5);
 for(let i=1;i<9;i++){await call(a,3);if(i<8)await call(b,5)}
 await Promise.all([a.page.locator('.finish h2').waitFor(),b.page.locator('.finish h2').waitFor()]);
 for(const peer of [a,b]){assert.ok(peer.frames.some(f=>f.type==='delta'),'wire capture must include ordinary deltas');assert.match(await peer.page.locator('.finish h2').textContent(),/Player 1 wins/);assert.equal(await peer.page.locator('.revealpair .bead').count(),30);assert.deepEqual(peer.errors,[]);const states=peer.frames.filter(f=>f.type==='state'&&f.game?.phase!=='reveal');for(const f of states){assert.equal(f.game.reveal,null);assert.equal(f.game.opponentCount,null);assert.equal('rows' in f.game,false);assert.equal('original' in f.game,false)}for(const f of peer.frames.filter(f=>f.type==='delta')){assert.equal(f.opponentCount,null);assert.equal('rows' in f,false);if(f.event.seat===f.seat){assert.equal(f.event.hit,null);assert.equal(f.event.removed,null)}assert.deepEqual(f.misses,[])}}
 await a.page.screenshot({path:out+'/05-final-reveal.png',fullPage:true});await shot(b,'05-player-two-reveal');await a.page.locator('#replay-step').evaluate(e=>{e.value=e.max;e.dispatchEvent(new Event('input'))});assert.equal(await a.page.locator('#replay-board .bead').count(),15);await a.page.screenshot({path:out+'/06-replay-end.png',fullPage:true});
 await a.page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__resultText=t}}})});await a.page.locator('#share-result').click();await a.page.waitForFunction(()=>Boolean(window.__resultText));const shared=await a.page.evaluate(()=>window.__resultText);assert.match(shared,/Gem Bluff · Won in 23 total calls \(Free Bluff\)/);assert.ok(shared.endsWith('https://shivammahajan.com/candy-elimination-game/'));assert.ok(!shared.includes(code)&&!shared.includes('#room='));
 await shot(a,'07-shared-result');const counts=[a.frames.length,b.frames.length];await a.page.locator('#next').click();await b.page.locator('#next').click();await Promise.all([a.page.locator('[data-add="0"]').waitFor(),b.page.locator('[data-add="0"]').waitFor()]);await Promise.all([shot(a,'08-rematch-builder-host'),shot(b,'08-rematch-builder-guest')]);for(const peer of [a,b]){await peer.page.locator('#shuffle').click();await peer.page.locator('#lock').click()}await turn(b);await a.page.waitForFunction(()=>document.querySelector('.callheading h2')?.textContent==='Rival’s turn');assert.equal(await a.page.locator('[data-call]:enabled').count(),0);await Promise.all([shot(a,'09-rematch-host-waits'),shot(b,'09-rematch-guest-starts')]);
 const report={status:'PASS',engine,checks:['two isolated browser contexts','real local Workerd WebSockets','all six colors after repeated misses','new browser context reconnect with stored seat','direct invite card','double-tap call','replay scrubber','own-row updates','private wire projections','final reveal','spoiler-free result share','15 gems in three slabs on both devices','invite link via mocked share API','both player perspectives','cross-slab first occurrence removes seven gems','rematch starter alternates'],frames:counts,limitations:['local ws endpoint test routing','edge limiter stubbed','not deployed']};
 await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{try{for(const context of browser?.contexts()||[])await context.close();for(const {video,label} of recordings)await video.saveAs(out+'/'+label+'.webm')}finally{await browser?.close();await mf.dispose();http.close()}}
