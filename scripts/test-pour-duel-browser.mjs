import { chromium, firefox, webkit } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const engine = process.argv[2] || 'chromium';
const engines = { chromium, firefox, webkit };
assert.ok(engines[engine], 'Unknown browser');
const files = new Map();
for(const [route,file,mime] of [
  ['/water-pouring-game/','water-pouring-game/index.html','text/html; charset=utf-8'],
  ['/pour-duel/assets/painted-paper.webp','pour-duel/assets/painted-paper.webp','image/webp'],
  ['/pour-duel/assets/painted-crown.webp','pour-duel/assets/painted-crown.webp','image/webp'],
  ['/pour-duel/assets/pour-duel-symbol.webp','pour-duel/assets/pour-duel-symbol.webp','image/webp'],
  ...['bottle','glass','background'].map(n=>['/pour-duel/assets/wash-'+n+'.webp','pour-duel/assets/wash-'+n+'.webp','image/webp']),
  ...["slender","bulb","angular","teardrop","prism","flask"].map(n=>['/pour-duel/assets/bottle-'+n+'.webp','pour-duel/assets/bottle-'+n+'.webp','image/webp']),
  ...["cylinder","tapered","faceted","fluted","coupe","round"].map(n=>['/pour-duel/assets/glass-'+n+'.webp','pour-duel/assets/glass-'+n+'.webp','image/webp']),
  ['/fonts/departure-mono-latin.woff2','fonts/departure-mono-latin.woff2','font/woff2']
]) files.set(route,{bytes:await readFile(new URL('../public/'+file,import.meta.url)),mime});
const server = createServer((req,res)=>{const file=files.get(req.url);res.writeHead(file?200:404,{'Content-Type':file?.mime||'text/plain'});res.end(file?.bytes||'Not found');});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:'+server.address().port+'/water-pouring-game/';
const folder = 'artifacts/pour-duel/'+engine;
await mkdir(folder,{recursive:true});
let browser;const frameEvidence=[];
try{
 browser=await engines[engine].launch(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 // Real rAF callback counts, not only draw counts: a stationary private turn must sleep.
 const idleContext=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true});
 try{
  const page=await idleContext.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{window.idleRafCount=0;const original=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>original(t=>{window.idleRafCount++;fn(t);});});
  await page.goto(url);
  await page.waitForFunction(()=>['slender','bulb','angular','teardrop','prism','flask'].every(n=>document.getElementById('asset-bottle-'+n).naturalWidth>0)&&['cylinder','tapered','faceted','fluted','coupe','round'].every(n=>document.getElementById('asset-glass-'+n).naturalWidth>0));
  const counts={};const measure=async(name,ms=500)=>{const a=await page.evaluate(()=>window.idleRafCount);await page.waitForTimeout(ms);return counts[name]=(await page.evaluate(()=>window.idleRafCount))-a;};
  await page.waitForTimeout(400);assert.ok(await measure('ready')<=2);
  await page.locator('#action').tap();await page.waitForTimeout(250);assert.ok(await measure('beforePour')<=2);
  await page.locator('#pour').tap();assert.ok(await measure('active',400)>2);
  await page.locator('#pour').tap();await page.waitForTimeout(2400);assert.ok(await measure('paused')<=2);
  await page.locator('#pour').tap();assert.ok(await measure('resumed',300)>2);
  await page.locator('#pour').tap();await page.locator('#action').tap();await page.waitForTimeout(300);assert.ok(await measure('locked')<=2);
  assert.deepEqual(errors,[]);await writeFile(folder+'/idle-raf.json',JSON.stringify({engine,counts},null,2));
 }finally{await idleContext.close();}
 // Real DOM layout checks at all requested widths; no instrumented game state.
 const widths=[320,360,375,390,402,430,768,1024,1440,1920];
 for(const width of widths){const context=await browser.newContext({viewport:{width,height:844},deviceScaleFactor:1,hasTouch:width<=430,reducedMotion:'reduce'});try{const page=await context.newPage();await page.goto(url);await page.locator('#action').waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>document.getElementById('asset-painted-paper').naturalWidth>0);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`Horizontal overflow at ${width}px`);const box=await page.locator('#action').boundingBox();assert.ok(box&&box.height>=44,`Undersized primary action at ${width}px`);if(width<=760){const bar=await page.locator('.actions').boundingBox();assert.ok(box.width>=bar.width-2,`Single primary action is not full width at ${width}px`);}if(engine==='chromium')await page.screenshot({path:folder+'/ready-'+width+'.png',animations:'disabled'});}finally{await context.close();}}

 // Compact phones: check controls before scrolling or interacting, then exercise real touch.
 const mobileLayout=[];
 for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[402,874],[430,932]]){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,reducedMotion:'reduce'});
  try{
   const page=await context.newPage();await page.goto(url);await page.locator('#action').waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>document.getElementById('asset-painted-paper').naturalWidth>0);
   const inspect=()=>page.evaluate(()=>{const box=id=>{const r=document.getElementById(id).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}};return {viewport:[innerWidth,innerHeight],scrollY,overflow:document.documentElement.scrollWidth>innerWidth,settings:box('match-settings'),action:box('action'),pour:box('pour'),scene:box('scene')}});
   const ready=await inspect();assert.equal(ready.overflow,false);assert.ok(ready.action.bottom<=height, 'Start below fold '+width+'x'+height+' '+JSON.stringify(ready));
   const fields=await page.evaluate(()=>['liquid-style','round-count'].map(id=>{const r=document.getElementById(id).getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
   assert.ok(fields.every(f=>f[3]>=44&&Math.abs(f[1]-fields[0][1])<1),'Setup fields must align and remain touch-sized');
   assert.equal(await page.locator('#bottle-volume').isVisible(),false,'Online supply should not appear in local setup');
   if(engine==='chromium')await page.screenshot({path:folder+'/phone-'+width+'x'+height+'-ready.png',animations:'disabled'});
   await page.locator('#action').tap();await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');
   if(width===390){await page.locator('#reset').click();assert.equal(await page.locator('#reset').textContent(),'Confirm restart');assert.equal(await page.locator('#action').textContent(),'Confirm pour');await page.locator('#reset').click();assert.equal(await page.locator('#action').textContent(),'Start Player 1');await page.locator('#action').focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'pour');await page.keyboard.press('Space');assert.equal(await page.locator('#action').textContent(),'Confirm pour');await page.keyboard.press('Space');}
   const active=await inspect();assert.equal(active.overflow,false);assert.equal(active.settings.height,0);assert.ok(active.pour.height>=84&&active.action.height>=52&&active.pour.bottom<=active.action.y+1);assert.ok(active.action.bottom<=height&&active.pour.y>=0,'Gameplay controls below fold '+width+'x'+height+' '+JSON.stringify(active));
   if(engine==='chromium')await page.screenshot({path:folder+'/phone-'+width+'x'+height+'-playing.png',animations:'disabled'});
   await page.locator('#pour').tap();await page.waitForTimeout(350);await page.locator('#pour').tap();await page.locator('#action').tap();await page.waitForFunction(()=>document.getElementById('action').textContent==='Next player');
   const locked=await inspect();assert.equal(locked.overflow,false);assert.equal(locked.settings.height,0);assert.ok(locked.action.bottom<=height,'Next player below fold '+width+'x'+height);
   mobileLayout.push({width,height,ready,active,locked});
  }finally{await context.close();}
 }
 await writeFile(folder+'/mobile-layout.json',JSON.stringify(mobileLayout,null,2));
 for(const [name,options] of [['desktop',{viewport:{width:1440,height:900}}],['mobile',{viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce'}]]){
  const context=await browser.newContext(options),page=await context.newPage(),errors=[];const press=async id=>{const el=page.locator(id);if(name==='mobile')await el.tap();else await el.click();};page.on('pageerror',x=>errors.push(x.message));
  await page.goto(url);await page.locator('#action').waitFor();await page.waitForFunction(()=>document.querySelector('.wordmark img').naturalWidth>0);
  await page.evaluate(()=>document.fonts.ready);await page.waitForFunction(()=>['asset-painted-paper','asset-painted-crown'].every(id=>document.getElementById(id).naturalWidth>0));
  for(const [kind,names] of [['glass',['cylinder','tapered','faceted','fluted','coupe','round']],['bottle',['slender','bulb','angular','teardrop','prism','flask']]]){
   for(const n of names){await page.waitForFunction(({kind,n})=>document.getElementById('asset-'+kind+'-'+n).naturalWidth>0,{kind,n});await page.locator('#'+kind+'-style').selectOption(n);assert.equal(await page.locator('#'+kind+'-style').inputValue(),n);}
   await page.locator('#'+kind+'-style').selectOption(kind==='glass'?'tapered':'slender');
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await page.locator('#aim').isVisible(),false);assert.equal(await page.locator('#moving-glass').isVisible(),false);assert.equal(await page.locator('#time-track').isVisible(),false);
  await page.screenshot({path:folder+'/'+name+'-ready.png',fullPage:true});
  const rounds=name==='mobile'?3:5;await page.locator('#round-count').selectOption(String(rounds));
  for(let i=0;i<2*rounds;i++){
   await press('#action');await page.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');
   assert.equal(await page.locator('#glass-next').isDisabled(),true);
   await press('#pour');
   if(i===1){const intervals=await page.evaluate(()=>new Promise(resolve=>{const samples=[];let start,last;function sample(now){if(start===undefined)start=now;if(last!==undefined)samples.push(now-last);last=now;if(now-start>=1200)resolve(samples);else requestAnimationFrame(sample);}requestAnimationFrame(sample);}));assert.ok(intervals.length>=2&&intervals.every(n=>Number.isFinite(n)&&n>0),'Missing frame timing samples');const sorted=intervals.slice().sort((a,b)=>a-b);frameEvidence.push({view:name,engine,intervalsMs:intervals,samples:intervals.length,medianMs:sorted[Math.floor(sorted.length/2)],p95Ms:sorted[Math.min(sorted.length-1,Math.ceil(sorted.length*.95)-1)],over25ms:intervals.filter(n=>n>25).length});}
   else await page.waitForTimeout(i%2===0?350:1200);await press('#pour');
   assert.equal(await page.locator('#play').getAttribute('data-own-pour'),'true');assert.equal(await page.locator('#caught').textContent(),'—');assert.equal(await page.locator('#clock').textContent(),'');assert.equal(await page.locator('#reveal').isVisible(),false);
   await page.screenshot({path:folder+'/'+name+'-blind-'+i+'.png',animations:'disabled'});
   await press('#action');await page.waitForFunction(label=>document.getElementById('action').textContent===label,i%2===0?'Next player':i===2*rounds-1?'Show winner':'Next round');
   if(i%2===0){assert.equal(await page.locator('#play').getAttribute('data-own-pour'),'false');assert.equal(await page.locator('#reveal').isVisible(),false);assert.equal(await page.locator('#volume0').textContent(),'Hidden until reveal');
    await page.reload();await page.waitForFunction(()=>document.getElementById('action').textContent==='Next player');assert.equal(await page.locator('#reveal').isVisible(),false);
   }else{await page.locator('#reveal').waitFor();for(const p of [0,1])assert.match(await page.locator('#reveal-amount'+p).textContent(),/\d+ mL/);await page.waitForTimeout(850);await page.waitForFunction(()=>[0,1].every(i=>Number(getComputedStyle(document.getElementById('reveal-amount'+i)).opacity)>=.98));await page.screenshot({path:folder+'/'+name+'-reveal-'+i+'.png',animations:'disabled'});}
   await press('#action');
  }
  await page.waitForFunction(()=>document.getElementById('action').textContent==='Play again');assert.equal(await page.locator('#reveal').getAttribute('data-final'),'true');assert.equal(await page.locator('#play').getAttribute('data-finished'),'true');assert.equal(await page.locator('#match-settings').isVisible(),false);assert.equal(await page.locator('.atelier').isVisible(),false);const revealBox=await page.locator('#reveal').boundingBox(),actionBox=await page.locator('#action').boundingBox();assert.ok(revealBox.y+revealBox.height<=actionBox.y+1,'Results must precede rematch action');if(name==='mobile'){assert.equal(await page.locator('.hint').isVisible(),false);const canvas=await page.locator('#scene').boundingBox();assert.ok(canvas.height<=844*.34+1,'Final stage exceeds mobile height budget');}
  await page.waitForFunction(()=>[0,1].every(i=>Number(getComputedStyle(document.getElementById('reveal-amount'+i)).opacity)>=.98));await page.screenshot({path:folder+'/'+name+'-final.png',animations:'disabled'});await page.locator('#reveal').scrollIntoViewIfNeeded();await page.screenshot({path:folder+'/'+name+'-result-viewport.png',animations:'disabled'});await press('#open-replay');assert.equal(await page.locator('#replay-dialog').isVisible(),true);const size=await page.locator('#replay-sheet').boundingBox();assert.ok(Math.abs(size.width/size.height-9/16)<.02);await press('#replay-close');await page.evaluate(()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});Object.defineProperty(navigator,'share',{configurable:true,value:async ({files,text,url})=>{window.sharedResult={name:files[0].name,size:files[0].size,type:files[0].type,text,url};}});});await press('#share-result');await page.waitForFunction(()=>window.sharedResult?.size>1000);assert.equal(await page.evaluate(()=>window.sharedResult.type),'image/png');assert.equal(await page.evaluate(()=>window.sharedResult.url),'https://shivammahajan.com/water-pouring-game/');assert.match(await page.evaluate(()=>window.sharedResult.text),/Blue \d+ – \d+ Red in Pour Duel/);
  await page.reload();await page.waitForFunction(()=>document.getElementById('action').textContent==='Play again');
  await press('#action');assert.equal(await page.locator('#score0').textContent(),'0');assert.equal(await page.locator('#reveal').isVisible(),false);assert.equal(await page.locator('#match-settings').isVisible(),true);assert.deepEqual(errors,[]);
  await context.close();console.log(engine+' '+name+' blind match passed');
 }
}finally{await writeFile(folder+'/frame-timing.json',JSON.stringify({method:'requestAnimationFrame intervals during an active private pour; headless CI, not physical-device FPS',views:frameEvidence},null,2));await browser?.close();await new Promise(r=>server.close(r));}
