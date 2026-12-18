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
  res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.webp')?'image/webp':path.endsWith('.png')?'image/png':path.endsWith('.woff2')?'font/woff2':'text/html');res.end(body);
 }catch{res.statusCode=404;res.end()}
});
await new Promise(r=>http.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+http.address().port;
const mf=new Miniflare({modules:true,modulesRoot:process.cwd(),scriptPath:'tests/gem-bluff-runtime-entry.mjs',compatibilityDate:'2026-03-17',durableObjects:{ROOMS:{className:'GemBluffRoom',useSQLite:true}},bindings:{ALLOWED_ORIGINS:origin},cf:false});
let browser;
try{
 const runtime=await mf.ready;const wsOrigin=runtime.origin.replace(/^http/,'ws');
 browser=await ({chromium,webkit})[engine].launch(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 const make=async(path='',storageState=undefined,reducedMotion='reduce')=>{const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion,storageState});await context.addInitScript(({wsOrigin})=>{const Native=window.WebSocket;window.WebSocket=new Proxy(Native,{construct(target,args){const [url,...rest]=args;if(!/^wss:\/\/test\.example\/room\/[A-Z2-9]{10}$/.test(String(url)))throw Error('Unexpected external WebSocket blocked');const socket=new target(String(url).replace('wss://test.example',wsOrigin),...rest);socket.addEventListener('message',e=>{if(typeof e.data==='string')window.captureGemFrame(e.data)});return socket}})}, {wsOrigin});const page=await context.newPage();const errors=[],frames=[];page.on('pageerror',e=>errors.push(e.message));await page.exposeFunction('captureGemFrame',raw=>{try{frames.push(JSON.parse(raw))}catch{}});await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort('blockedbyclient'));await page.goto(origin+path);assert.equal(await page.locator('meta[name="gem-bluff-worker"]').getAttribute('content'),'wss://test.example');return {context,page,errors,frames}};
 const a=await make('',undefined,'no-preference');let b;
 await a.page.setViewportSize({width:320,height:568});
 const startBox=await a.page.locator('#start').boundingBox();
 const joinBox=await a.page.locator('.join-home summary').boundingBox();
 assert(startBox.y+startBox.height<568&&joinBox.y+joinBox.height<568);
 await a.page.setViewportSize({width:390,height:844});
 const open=async(p)=>{assert.equal(await p.locator('[data-mode=online]').getAttribute('aria-pressed'),'true');await p.locator('.advanced summary').click();await p.locator('#length').selectOption('10');await p.locator('#start').click()};
 await open(a.page);await a.page.locator('#invite').waitFor();const code=new URL(a.page.url()).hash.slice(6);assert.match(code,/^[A-Z2-9]{10}$/);
 const invite=await a.page.locator('#invite-link').inputValue();
 assert.equal(invite,origin+'/#room='+code);
 await a.page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async url=>{window.__invite=url}}})});
 await a.page.locator('#invite').click();
 await a.page.waitForFunction(()=>Boolean(window.__invite));
 assert.equal(await a.page.evaluate(()=>window.__invite),invite);
 assert.match(await a.page.locator('.room-seats').innerText(),/Waiting to join/);
 await a.page.screenshot({path:out+'/00-share-room.png',fullPage:true});
 b=await make('/#room='+code);await b.page.getByRole('heading',{name:'You’re invited.'}).waitFor();await b.page.locator('#join').click();
 await Promise.all([a.page.locator('[data-add="0"]').waitFor(),b.page.locator('[data-add="0"]').waitFor()]);
 // Disconnect before sealing, then verify both the in-progress row and Undo survive.
 await a.page.locator('[data-add="0"]').click();
 await a.page.locator('[data-add="1"]').click();
 const reconnectState=await b.context.storageState();
 await b.context.close();
 await a.page.getByRole('heading',{name:'Waiting for your rival'}).waitFor();
 b=await make('/#room='+code,reconnectState);
 await b.page.locator('#join').click();
 await a.page.locator('#build-count').waitFor();
 assert.equal(await a.page.locator('#build-count').textContent(),'2 / 10');
 await a.page.locator('#undo').click();
 assert.equal(await a.page.locator('#build-count').textContent(),'1 / 10');
 await a.page.locator('#undo').click();
 assert.equal(await a.page.locator('#build-count').textContent(),'0 / 10');
 for(const [peer,color] of [[a,0],[b,3]]){for(let i=0;i<10;i++)await peer.page.locator('[data-add="'+(peer===b?(i===0?1:i===9||i===7?2:3):color)+'"]').click();assert.equal(await peer.page.locator('.slot:not(.empty)').count(),10)}
 await a.page.screenshot({path:out+'/01-private-builder.png',fullPage:true});await a.page.locator('#lock').click();await a.page.getByText('Tower sealed.',{exact:true}).waitFor();await b.page.locator('.room-seat[data-state=sealed]').waitFor();await b.page.locator('#lock').click();
 const turn=async(peer)=>{await peer.page.waitForFunction(()=>document.querySelectorAll('[data-call]:enabled').length===6);assert.equal(await peer.page.locator('[data-call]').count(),6);assert.equal(await peer.page.locator('#opponent .bead').count(),0)};
 const call=async(peer,color)=>{await turn(peer);await peer.page.locator('[data-call="'+color+'"]').click();assert.match(await peer.page.locator('#confirm').textContent(),/^Call .+ & pass$/);await peer.page.locator('#confirm').click()};
 await turn(a);
 // Reactions must relay during live play, without spending a turn or exposing a tower.
 assert.equal(await a.page.locator('.reaction-toggle').getAttribute('aria-expanded'),'false');
 assert.equal(await a.page.locator('#game-emoji-picker').isHidden(),true);
 await a.page.locator('.reaction-toggle').click();
 assert.equal(await a.page.locator('#game-emoji-picker').isVisible(),true);
 await a.page.keyboard.press('Escape');
 assert.equal(await a.page.locator('#game-emoji-picker').isHidden(),true);
 await a.page.locator('.reaction-toggle').click();
 await a.page.locator('.callheading h2').click();
 assert.equal(await a.page.locator('#game-emoji-picker').isHidden(),true);
 await a.page.locator('.reaction-toggle').click();
 assert.equal(await a.page.locator('#game-emoji-picker [data-reaction]').count(),10);
 assert.equal(await a.page.locator('.reaction-quick [data-reaction]').count(),4);
 assert.equal(await b.page.locator('#game-emoji-picker [data-reaction]').count(),10);
 const beforeReactionTurn=a.frames.filter(f=>f.type==='delta').length;
 await a.page.locator('.reaction-quick [data-reaction="0"]').click();
 assert.equal(await a.page.locator('#game-emoji-picker').isHidden(),true);
 assert.deepEqual(await a.page.evaluate(()=>JSON.parse(localStorage.getItem('gem-bluff:quick-reactions'))),[0,2,3,4]);
 await a.page.waitForFunction(()=>document.body.querySelector('.game-reaction-overlay span')?.textContent==='🎉');
 assert.equal(await a.page.locator('.reactions-in-game .game-reaction-overlay').count(),0,'Emoji animation must not be confined to the reaction card');
 assert.equal(await a.page.locator('body > .game-reaction-overlay').count(),1,'Emoji must float above the entire board');
 await b.page.waitForFunction(()=>document.querySelector('.reactions-in-game .reaction-message')?.textContent.includes('Rival · 🎉'));
 await b.page.waitForFunction(()=>document.body.querySelector('.game-reaction-overlay span')?.textContent==='🎉');
 assert.equal(await b.page.locator('body > .game-reaction-overlay').count(),1,'Opponent sees a viewport-wide emoji');
 assert.ok(b.frames.some(f=>f.type==='reaction'&&f.emoji==='🎉'&&f.seat===0));
 assert.equal(a.frames.filter(f=>f.type==='delta').length,beforeReactionTurn,'Emoji must not advance a turn');
 assert.equal(await b.page.locator('#opponent .bead').count(),0);
 await b.page.locator('.reaction-mute').click();
 assert.equal(await b.page.locator('.reaction-mute').getAttribute('aria-pressed'),'true');
 await b.page.locator('.reaction-mute').click();
 assert.equal(await b.page.locator('.reaction-mute').getAttribute('aria-pressed'),'false');
 await a.page.setViewportSize({width:320,height:568});
 assert.equal(await a.page.evaluate(()=>document.documentElement.scrollWidth),320,'The private tower must fit beside a narrow viewport’s play controls');
 await a.page.setViewportSize({width:390,height:844});
 const cover=a.page.locator('#opponent .privacy-cover img');await cover.evaluate(img=>img.decode());assert.equal(await cover.getAttribute('aria-hidden'),'true');assert.equal(await a.page.locator('#opponent .privacy-cover strong').textContent(),'Tower hidden');await a.page.screenshot({path:out+'/02-player-one-turn.png',fullPage:true});
 // Repeated absent guesses, both sides. All six stay available.
 for(let i=0;i<3;i++){await call(a,5);await call(b,5)}
 await turn(a);await a.page.screenshot({path:out+'/03-all-six-after-repeated-misses.png',fullPage:true});
 // Reload and reauthenticate the same seat using its stored credential.
 const saved=await b.context.storageState();assert(saved.origins.some(o=>o.localStorage.some(x=>x.name==='gembluff:'+code)));await b.context.close();b=await make('/#room='+code,saved);await b.page.locator('#join').click();await turn(a);
 assert.equal(await a.page.locator('#own .bead').count(),10);await b.page.locator('#own .bead').first().waitFor();
 await turn(a);await a.page.locator('[data-call="3"]').dblclick();await turn(b);assert.equal(await b.page.locator('#own .bead').count(),8);assert.equal(await b.page.locator('#own .bead[aria-label=Blue]').count(),6);await b.page.screenshot({path:out+'/04-player-two-private-turn.png',fullPage:true});await call(b,5);
 await call(a,1);
 await Promise.all([a.page.locator('.finish h2').waitFor(),b.page.locator('.finish h2').waitFor()]);
 assert.equal(await a.page.locator('.finish h2').textContent(),'You won!');
 assert.equal(await a.page.locator('.result-call').innerText(),'Yellow cleared the last gem.');
 assert.equal(await b.page.locator('.finish h2').textContent(),'Your rival won.');
 assert.equal(await a.page.locator('.gem-burst > span').count(),24);
 assert.ok((await a.page.locator('.bead').allTextContents()).every(text=>text===''));
 assert.equal(await a.page.locator('.revealpair .bead').first().getAttribute('aria-label'),'Red');
 assert.equal(await b.page.locator('.gem-burst').count(),0);
 await a.page.waitForFunction(()=>document.querySelector('.gem-burst > span')?.getAnimations()[0]?.currentTime>180);
 await a.page.locator('.finish').screenshot({path:out+'/05-winner-gem-burst.png'});
 await a.page.locator('.gem-burst').waitFor({state:'detached'});
 await a.page.getByRole('button',{name:'Throw party popper'}).click();
 assert.match(await a.page.locator('.reaction-message').textContent(),/That’s a wrap/);
 await b.page.waitForFunction(()=>document.querySelector('.reaction-message')?.textContent.includes('Rival · 🎉'));
 assert.ok(b.frames.some(f=>f.type==='reaction'&&f.emoji==='🎉'&&f.seat===0));
 await a.page.evaluate(()=>{const input=document.querySelector('#round-comment');input.value='Keep this draft';input.form.requestSubmit()});
 assert.equal(await a.page.locator('#round-comment').inputValue(),'Keep this draft');
 assert.match(await a.page.locator('.reaction-message').textContent(),/Wait a moment/);
 await a.page.waitForTimeout(950);
 await a.page.getByLabel('Add a comment').fill('Good game! <b>Rematch?</b>');
 await a.page.getByRole('button',{name:'Post',exact:true}).click();
 assert.equal(await a.page.locator('.reaction-message').textContent(),'Good game! <b>Rematch?</b>');
 assert.equal(await a.page.locator('.reaction-message b').count(),0);
 await b.page.waitForFunction(()=>document.querySelector('.reaction-message')?.textContent==='Rival · Good game! <b>Rematch?</b>');
 assert.equal(await b.page.locator('.reaction-message b').count(),0);
 await b.page.getByRole('button',{name:'Throw fire'}).click();
 await a.page.waitForFunction(()=>document.querySelector('.reaction-message')?.textContent.includes('Rival · 🔥'));
 assert.ok(a.frames.some(f=>f.type==='reaction'&&f.emoji==='🔥'&&f.seat===1));

 for(const peer of [a,b]){assert.ok(peer.frames.some(f=>f.type==='delta'),'wire capture must include ordinary deltas');assert.equal(await peer.page.locator('.revealpair .bead').count(),20);assert.deepEqual(peer.errors,[]);const states=peer.frames.filter(f=>f.type==='state'&&f.game?.phase!=='reveal');for(const f of states){assert.equal(f.game.reveal,null);assert.equal(f.game.opponentCount,null);assert.equal('rows' in f.game,false);assert.equal('original' in f.game,false)}for(const f of peer.frames.filter(f=>f.type==='delta')){assert.equal(f.opponentCount,null);assert.equal('rows' in f,false);if(f.event.seat===f.seat){assert.equal(f.event.hit,null);assert.equal(f.event.removed,null)}assert.deepEqual(f.misses,[])}}
 await a.page.screenshot({path:out+'/05-final-reveal.png',fullPage:true});await a.page.locator('#replay-step').evaluate(e=>{e.value=e.max;e.dispatchEvent(new Event('input'))});assert.equal(await a.page.locator('#replay-board .bead').count(),10);await a.page.screenshot({path:out+'/06-replay-end.png',fullPage:true});
 await a.page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__resultText=t}}})});await a.page.locator('#share-result').click();await a.page.waitForFunction(()=>Boolean(window.__resultText));const shared=await a.page.evaluate(()=>window.__resultText);assert.match(shared,/Gem Bluff · Won in 9 total calls \(Free Bluff\)/);assert.ok(shared.endsWith('https://shivammahajan.com/candy-elimination-game/'));assert.ok(!shared.includes(code)&&!shared.includes('#room='));
 // First seat's readiness must not rebuild the other seat's result.
 await b.page.locator('.finish .calls summary').click();
 await b.page.locator('#replay-step').evaluate(e=>{
  e.value='2';
  e.dispatchEvent(new Event('input'));
 });
 await b.page.locator('#round-comment').fill('I still have a draft');
 await b.page.locator('#round-comment').focus();
 await a.page.locator('#next').click();
 await b.page.waitForFunction(()=>document.querySelector('.next-status')?.textContent==='Your rival is ready.');
 assert.equal(await b.page.locator('#round-comment').inputValue(),'I still have a draft');
 assert.equal(await b.page.evaluate(()=>document.activeElement.id),'round-comment');
 assert.equal(await b.page.locator('.finish .calls').evaluate(el=>el.open),true);
 assert.equal(await b.page.locator('#replay-step').inputValue(),'2');
 assert.match(await b.page.locator('.reaction-live').textContent(),/throw|Good game|Fire/i);
 assert.equal(await a.page.locator('#next').isDisabled(),true);
 await b.page.locator('#next').click();
 await Promise.all([a.page.locator('[data-add="0"]').waitFor(),b.page.locator('[data-add="0"]').waitFor()]);
 await a.page.screenshot({path:out+'/07-rematch.png',fullPage:true});
 const report={status:'PASS',engine,checks:['two isolated browser contexts','real local Workerd WebSockets','all six colors after repeated misses','new browser context reconnect with stored seat','first matching gem leaves deeper matches intact','shareable host invitation','direct invite card','double-tap call and turn pass','winner-only gem burst','bidirectional reaction relay','escaped remote comments','replay scrubber','own-row updates','private wire projections','final reveal','spoiler-free result share','builder draft and Undo survive reconnect','rematch readiness preserves the rival’s focused composer, replay and open history','both seats return to private builders after rematch'],frames:[a.frames.length,b.frames.length],limitations:['local ws endpoint test routing','edge limiter stubbed','not deployed']};
 await writeFile(out+'/report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser?.close();await mf.dispose();http.close()}
