import {chromium,firefox,webkit} from 'playwright-core';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
const engine=process.argv[2]||'chromium',engines={chromium,firefox,webkit};
assert.ok(engines[engine]);
const out='artifacts/pour-duel/'+engine+'/watercolor-detail';
await mkdir(out,{recursive:true});
const route='/water-pouring-game/';
const html=await readFile(new URL('../public/water-pouring-game/index.html',import.meta.url),'utf8');
const entry='restoreLocal();requestAnimationFrame(frame);';
assert.ok(html.includes(entry));
// Instrument only the CI-served HTML. Production code has no debug hook.
const instrumented=html.replace(entry,`
fresh();
window.captureControl={
 reset(player,miss=false){fresh(true);state.turn=newTurn(0,player);state.turn.aim=state.turn.x=miss?60:clamp(glass(.62).x-60,60,540);draw();},
 start(){start();setPour(true);},
 advance(n,miss=false){for(let i=0;i<n;i++){state.turn.aim=miss?60:clamp(glass(state.turn.t+.62).x-60,60,540);step(STEP);}draw();sync();},
 release(){setPour(false);draw();},
 frame(){const t=state.turn,g=glass(t.t+t.settle);return {player:t.player,phase:t.phase,time:t.t,bottle:t.water,caught:t.caught,missed:t.missed,air:t.drops.length,inside:t.inside.length,surface:glassPlane(g,t.caught),mouth:mouth(t),glass:g,pouring:t.pouring};},
 highRes(){canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0);paperCache=null;draw();}
};
`);
const files=new Map([[route,{bytes:instrumented,type:'text/html; charset=utf-8'}]]);
for(const n of ['bottle','glass','background']){
 const p='/pour-duel/assets/wash-'+n+'.webp';
 files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});
}
for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"]){const p='/pour-duel/assets/glass-'+n+'.webp';files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});}
files.set('/fonts/departure-mono-latin.woff2',{bytes:await readFile(new URL('../public/fonts/departure-mono-latin.woff2',import.meta.url)),type:'font/woff2'});
for(const n of ["slender","bulb","angular","teardrop","prism","flask"]){const p='/pour-duel/assets/bottle-'+n+'.webp';files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});}

files.set('/pour-duel/assets/pour-duel-symbol.webp',{bytes:await readFile(new URL('../public/pour-duel/assets/pour-duel-symbol.webp',import.meta.url)),type:'image/webp'});
const server=createServer((req,res)=>{const f=files.get(req.url);res.writeHead(f?200:404,{'Content-Type':f?.type||'text/plain'});res.end(f?.bytes||'Not found');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;const manifest=[];
try{
 browser=await engines[engine].launch();
 for(const [view,viewport] of [['desktop',{width:1200,height:950}],['mobile',{width:390,height:844}]]){
  const context=await browser.newContext({viewport,deviceScaleFactor:2,hasTouch:view==='mobile'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+route);
  await page.waitForFunction(()=>window.captureControl&&["bottle","glass","background","glass-cylinder","glass-tapered","glass-faceted","glass-fluted","glass-coupe","glass-round","bottle-slender","bottle-bulb","bottle-angular","bottle-teardrop","bottle-prism","bottle-flask"].every(n=>{const i=document.getElementById('asset-'+n);return i.complete&&i.naturalWidth>0;}));
  await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>captureControl.highRes());
  async function snap(player,stage){
   const m=await page.evaluate(()=>captureControl.frame());
   assert.equal(m.player,player);assert.equal(m.bottle+m.caught+m.missed+m.air,160,'volume conservation');assert.ok(m.inside<=m.caught);
   const filename=view+'-p'+(player+1)+'-'+stage+'.png';
   const bytes=await page.locator('#scene').evaluate(c=>c.toDataURL('image/png').split(',')[1]);
   await writeFile(out+'/'+filename,Buffer.from(bytes,'base64'));
   manifest.push({view,stage,file:filename,...m});return m;
  }
  for(const player of [0,1]){
   await page.evaluate(p=>captureControl.reset(p),player);await snap(player,'01-ready');
   await page.evaluate(()=>{captureControl.start();captureControl.advance(42);});await snap(player,'02-stream-start');
   await page.evaluate(()=>captureControl.advance(126));const mid=await snap(player,'03-catching');
   assert.ok(mid.caught>0&&mid.air>0,'successful stream has captured and in-flight water');
   await page.evaluate(()=>captureControl.advance(180));await snap(player,'04-near-full');
   await page.evaluate(()=>captureControl.advance(400));const end=await snap(player,'05-settled');
   assert.equal(end.phase,'result');assert.equal(end.air,0);assert.equal(end.inside,0);assert.ok(end.caught>0);
   await page.evaluate(p=>{captureControl.reset(p,true);captureControl.start();captureControl.advance(180,true);},player);
   const miss=await snap(player,'06-intentional-miss');assert.ok(miss.missed>0);assert.equal(miss.caught,0);
   await page.evaluate(()=>{captureControl.release();captureControl.advance(90,true);});await snap(player,'07-release');
  }
  assert.deepEqual(errors,[]);
  await page.screenshot({path:out+'/'+view+'-full-page.png',fullPage:true});
  await context.close();
 }
 assert.equal(manifest.length,28);
 for(const view of ['desktop','mobile']){
  const one=manifest.find(m=>m.view===view&&m.player===0&&m.stage==='05-settled');
  const two=manifest.find(m=>m.view===view&&m.player===1&&m.stage==='05-settled');
  assert.equal(one.caught,two.caught);assert.equal(one.missed,two.missed);
 }
 console.log(engine+' captured '+manifest.length+' detailed frames');
}finally{
 await writeFile(out+'/manifest.json',JSON.stringify({engine,frames:manifest},null,2));
 await browser?.close();await new Promise(r=>server.close(r));
}
