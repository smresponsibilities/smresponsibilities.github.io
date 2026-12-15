import {chromium,firefox,webkit} from 'playwright-core';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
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
const instrument=source=>source.replace(entry,`
fresh();
window.captureControl={
 surfaceStart(style){
  localLiquidStyle=style;luminousPrototype='current';fresh();resetStreamVisual();
  if(typeof surfaceVisual!=='undefined')surfaceVisual=freshSurfaceVisual();
  window.surfaceClock=10000;canvas.width=W;canvas.height=H;ctx.setTransform(1,0,0,1,0,0);paperCache=null;
  start();draw(window.surfaceClock);sync();return this.surfaceFrame();
 },
 surfaceAdvance(ticks,pour){
  if(state.turn.pouring!==pour){setPour(pour);draw(window.surfaceClock);}
  for(let i=0;i<ticks;i+=2){const n=Math.min(2,ticks-i);for(let j=0;j<n;j++)step(STEP);window.surfaceClock+=n*1000/120;
   const before=JSON.stringify(state.turn);draw(window.surfaceClock);if(before!==JSON.stringify(state.turn))throw Error('Render mutated turn');
  }
  return this.surfaceFrame();
 },
 surfaceFrame(){
  const t=state.turn,frame=this.frame(),g=glass(0),q=typeof surfaceVisual==='undefined'?null:surfaceVisual;
  const geometry=q&&t.caught>0?glassSurfaceGeometry(glassShape(g),t.caught/cupLimit(),glassPlane(g,Math.round(t.caught*VOLUME/cupLimit())),q):null;
  return {...frame,clock:window.surfaceClock,visual:q?{drive:q.drive,packets:q.packets.length,spill:q.spill,pool:q.pool,spillActive:q.spillAt!==null,side:q.side,active:surfaceAnimationActive(),points:geometry?.surfacePoints??[]}:null};
 },
 surfacePNG(){return canvas.toDataURL('image/png');},
 style(style){localLiquidStyle=style;fresh();draw();},
 player(seat){state.turn.player=seat;draw();sync();},
 active(ticks){start();setPour(true);for(let i=0;i<ticks;i++)step(STEP);draw();sync();},
 stopFrame(ms){if(state.turn.pouring)setPour(false);if(window.stopAt===null||window.stopAt===undefined)window.stopAt=performance.now();const target=Math.round(ms*120/1000);for(let i=window.stopTicks||0;i<target;i++)step(STEP);window.stopTicks=target;draw(window.stopAt+ms);sync();},
 clearStop(){window.stopAt=null;window.stopTicks=0;resetStreamVisual();},
 advance(ticks){start();setPour(true);for(let i=0;i<ticks;i++)step(STEP);setPour(false);draw();sync();},
 confirm(){confirmPour();revealStarted=performance.now()-2000;draw();sync();},
 next(){next();draw();sync();},
 motionFrames(style,seat=0){localLiquidStyle=style;fresh();state.turn.player=seat;start();setPour(true);for(let i=0;i<180;i++)step(STEP);const measuredAt=performance.now(),frames=[];for(let i=0;i<90;i++){const at=performance.now();draw(measuredAt+i*1000/60);frames.push(performance.now()-at);}setPour(false);return {style,seat:state.turn.player,drawMs:frames,water:state.turn.water,caught:state.turn.caught};},
 renderer(v){luminousPrototype=v;draw(4000);},
 pose(v,seat,ticks){luminousPrototype=v;localLiquidStyle='luminous';fresh();state.turn.player=seat;resetStreamVisual();start();setPour(true);for(let i=0;i<ticks;i++)step(STEP);draw(4000+ticks*1000/120);sync();return this.frame();},
 redraw(){draw(5500);},
 recordStart(seat=0,variant='current'){luminousPrototype=variant;localLiquidStyle='luminous';fresh();state.turn.player=seat;resetStreamVisual();canvas.width=W;canvas.height=H;ctx.setTransform(1,0,0,1,0,0);draw(4000);sync();},
 recordStep(i){if(i===1){start();setPour(true);}if(i===91){setPour(false);draw(5500);}if(i>0)for(let j=0;j<2;j++)step(STEP);draw(4000+i*1000/60);return {frame:this.frame(),png:canvas.toDataURL('image/png')};},
 frame(){const t=state.turn,shape=displayBottle(t),g=glass(0);return {player:t.player,phase:t.phase,water:t.water,caught:t.caught,missed:t.missed,pours:state.pours,wins:state.wins,finished:state.finished,tilt:t.tilt,flowRequested:t.pouring,geometry:!!streamGeometry(shape,g,t.caught,cupLimit()),tail:streamVisual.stoppedAt!==null};},
 highRes(){canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0);paperCache=null;draw();}
};
`);
const baselineRef='6d231dbe38e8e0c49da48d3e560c15f838de9953';
const baselineRoute='/water-pouring-game/baseline/';
let baseline=null;
try{baseline=execFileSync('git',['show',baselineRef+':public/water-pouring-game/index.html'],{encoding:'utf8',maxBuffer:4*1024*1024});}catch(error){
 if(process.env.GITHUB_EVENT_NAME==='pull_request')throw error;
 console.warn('Baseline commit unavailable; run git fetch to enable matched captures');
}
if(baseline)assert.ok(baseline.includes(entry),'Baseline capture hook must exist');
const files=new Map([[route,{bytes:instrument(html),type:'text/html; charset=utf-8'}]]);
if(baseline)files.set(baselineRoute,{bytes:instrument(baseline),type:'text/html; charset=utf-8'});
const perfProbe=html.slice(html.indexOf('// BEGIN POUR PERF PROBE'),html.indexOf('// END POUR PERF PROBE'));
assert.ok(perfProbe.includes('__pourPerfReport'));
const perfBefore='/water-pouring-game/perf-before/',perfAfter='/water-pouring-game/perf-after/';
files.set(perfAfter,{bytes:html,type:'text/html; charset=utf-8'});
if(baseline)files.set(perfBefore,{bytes:baseline.replace(entry,perfProbe+'\n'+entry),type:'text/html; charset=utf-8'});
for(const n of ['bottle','glass','background']){
 const p='/pour-duel/assets/wash-'+n+'.webp';
 files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});
}
for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"]){const p='/pour-duel/assets/glass-'+n+'.webp';files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});}
files.set('/fonts/departure-mono-latin.woff2',{bytes:await readFile(new URL('../public/fonts/departure-mono-latin.woff2',import.meta.url)),type:'font/woff2'});
for(const n of ["slender","bulb","angular","teardrop","prism","flask"]){const p='/pour-duel/assets/bottle-'+n+'.webp';files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});}

files.set('/pour-duel/assets/pour-duel-symbol.webp',{bytes:await readFile(new URL('../public/pour-duel/assets/pour-duel-symbol.webp',import.meta.url)),type:'image/webp'});
for(const n of ['painted-paper','painted-crown']){const p='/pour-duel/assets/'+n+'.webp';files.set(p,{bytes:await readFile(new URL('../public'+p,import.meta.url)),type:'image/webp'});}
const server=createServer((req,res)=>{const f=files.get(new URL(req.url,'http://localhost').pathname);res.writeHead(f?200:404,{'Content-Type':f?.type||'text/plain'});res.end(f?.bytes||'Not found');});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;const manifest=[];
try{
 browser=await engines[engine].launch();
 const perfResults=[];
 // Actual rAF and touch/click benchmark on matched source revisions. The
 // event and render measurements are separate; CPU throttling is a proxy.
 for(const mode of [{view:'desktop',viewport:{width:1200,height:950},rate:1},{view:'mobile',viewport:{width:390,height:844},rate:1},...(engine==='chromium'?[{view:'mobile-4x',viewport:{width:390,height:844},rate:4}]:[])]){
  for(const [version,path] of (baseline?[['before',perfBefore],['after',perfAfter]]:[['after',perfAfter]])){
   for(const style of ['watercolor','luminous']){
    const pc=await browser.newContext({viewport:mode.viewport,deviceScaleFactor:mode.view==='desktop'?1:2,hasTouch:mode.view!=='desktop'});
    try{const p=await pc.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
     if(mode.rate>1){const cdp=await pc.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:mode.rate});}
     await p.goto('http://127.0.0.1:'+server.address().port+path+'?perf=1');
     await p.waitForFunction(()=>typeof window.__pourPerfReport==='function'&&['asset-glass-tapered','asset-bottle-slender','asset-painted-paper'].every(id=>document.getElementById(id).naturalWidth>0));
     await p.locator('#liquid-style').selectOption(style);
     const press=id=>mode.view==='desktop'?p.locator(id).click():p.locator(id).tap();
     await press('#action');await p.waitForFunction(()=>document.getElementById('action').textContent==='Confirm pour');
     for(let i=0;i<3;i++){await press('#pour');await p.waitForTimeout(300);await press('#pour');await p.waitForTimeout(140);}
     await press('#pour');await p.waitForTimeout(2100);
     if(!(await p.locator('#pour').isDisabled()))await press('#pour');
     await p.waitForTimeout(1100);
     const report=await p.evaluate(()=>window.__pourPerfReport());
     assert.ok(report.samples>10&&report.drawCount>0);assert.deepEqual(errors,[]);
     perfResults.push({engine,version,style,mode,...report});await writeFile(out+'/rewrite-perf.json',JSON.stringify({baselineRef,method:'matched live browser interaction; CPU submission, scheduling and event timings; no physical-device claim',results:perfResults},null,2));
    }finally{await pc.close();}
   }
  }
 }
 for(const [view,viewport] of [['desktop',{width:1200,height:950}],['mobile',{width:390,height:844}]]){
  const context=await browser.newContext({viewport,deviceScaleFactor:1,hasTouch:view==='mobile'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+route);
  await page.waitForFunction(()=>window.captureControl&&['asset-bottle-slender','asset-glass-tapered','asset-painted-paper','asset-painted-crown'].every(n=>document.getElementById(n).naturalWidth>0));
  // Matched baseline and candidate captures on the actual served game canvas.
  const evidence=out+'/'+view+'-surface-overflow';await mkdir(evidence,{recursive:true});
  const evidenceManifest=[];
  for(const [version,url] of (baseline?[['before',baselineRoute],['after',route]]:[['after',route]])){
   await page.goto('http://127.0.0.1:'+server.address().port+url);
   await page.waitForFunction(()=>window.captureControl&&['asset-bottle-slender','asset-glass-tapered','asset-painted-paper','asset-painted-crown'].every(n=>document.getElementById(n).naturalWidth>0));
   for(const style of ['watercolor','luminous']){
    const dir=evidence+'/'+version+'-'+style;await mkdir(dir,{recursive:true});
    const rows=[],advance=(ticks,pour)=>page.evaluate(([n,p])=>captureControl.surfaceAdvance(n,p),[ticks,pour]);
    const start=()=>page.evaluate(style=>captureControl.surfaceStart(style),style);
    const capture=async(name,frame)=>{assert.equal(frame.water+frame.caught+frame.missed,160);rows.push({name,...frame});await page.locator('#scene').screenshot({path:dir+'/'+name+'.png',animations:'disabled'});};
    await start();await advance(90,true);
    let frame=await advance(168,false);await capture('01-calm-surface',frame);
    if(frame.visual){assert.ok(!frame.visual.active);assert.ok(frame.visual.points.length>0);}
    await start();frame=await advance(20,true);assert.equal(frame.geometry,true);await capture('02-first-impact',frame);
    frame=await advance(100,true);await capture('03-active-pouring',frame);
    frame=await advance(174,true);assert.ok(frame.caught>=116&&frame.caught<120);assert.equal(frame.missed,0);await capture('04-near-full',frame);
    if(frame.visual)assert.equal(frame.visual.spillActive,false);
    // 30 Hz deterministic real canvas frames spanning rim approach, overflow,
    // release and settling; no generated or interpolated screenshots.
    const sequence=engine==='chromium'&&view==='mobile',motionDir=dir+'/motion';if(sequence)await mkdir(motionDir,{recursive:true});
    let tick=294,idx=0;const frames=[];
    const movie=async(frame)=>{if(!sequence)return;const data=await page.evaluate(()=>captureControl.surfacePNG());await writeFile(motionDir+'/'+String(idx).padStart(3,'0')+'.png',Buffer.from(data.split(',')[1],'base64'));frames.push({index:idx++,tick,...frame});};
    await movie(frame);
    let began=false;
    while(tick<380){
     const n=tick===294?2:4;frame=await advance(n,true);tick+=n;await movie(frame);
     if(!began&&frame.missed>0){began=true;assert.equal(frame.caught,120);if(frame.visual){assert.ok(frame.visual.spillActive);assert.equal(frame.visual.pool,0);}await capture('05-overflow-start',frame);}
    }
    assert.ok(began);assert.ok(frame.missed>0);await capture('06-active-overflow',frame);
    if(frame.visual){assert.ok(frame.visual.spill>0);assert.ok(frame.visual.pool>0);}
    const mass=[frame.water,frame.caught,frame.missed];
    for(let n=4;n<=180;n+=4){frame=await advance(4,false);tick+=4;await movie(frame);assert.deepEqual([frame.water,frame.caught,frame.missed],mass);
     if(n===12){if(frame.visual)assert.ok(frame.visual.spillActive);await capture('07-overflow-stop',frame);}
    }
    if(frame.visual){assert.equal(frame.visual.spillActive,false);assert.equal(frame.visual.packets,0);assert.equal(frame.visual.pool,frame.missed);assert.ok(!frame.visual.active);}
    await capture('08-settling-surface',frame);
    if(sequence)await writeFile(motionDir+'/manifest.json',JSON.stringify({engine,view,style,version,method:'30 Hz deterministic scene renders, not device FPS',frames},null,2));
    // Partial and rapid pause/resume; stop cannot advance mass, even during tail.
    await start();let previous=await advance(48,true);
    for(let j=0;j<5;j++){const paused=await advance(6,false);assert.deepEqual([paused.water,paused.caught,paused.missed],[previous.water,previous.caught,previous.missed]);previous=await advance(12,true);}
    assert.equal(previous.missed,0);if(previous.visual)assert.equal(previous.visual.spillActive,false);
    const final=await advance(192,false);if(final.visual)assert.ok(!final.visual.active);
    evidenceManifest.push({version,style,rows,rapidPause:{before:previous,after:final}});
   }
  }
  for(const style of ['watercolor','luminous']){
   const a=evidenceManifest.find(x=>x.version==='after'&&x.style===style),b=evidenceManifest.find(x=>x.version==='before'&&x.style===style);
   if(b)assert.deepEqual(a.rows.map(x=>[x.name,x.water,x.caught,x.missed]),b.rows.map(x=>[x.name,x.water,x.caught,x.missed]),'Baseline/candidate mass parity');
  }
  await writeFile(evidence+'/manifest.json',JSON.stringify({engine,view,baselineRef:baseline?baselineRef:null,scenarios:evidenceManifest},null,2));
  await page.evaluate(()=>captureControl.highRes());
  const samples=[],motion=[];
  await page.evaluate(()=>captureControl.renderer('current'));
  for(const style of ['watercolor','luminous']){
   motion.push(await page.evaluate(style=>captureControl.motionFrames(style),style));
   await page.evaluate(style=>captureControl.style(style),style);
   await page.evaluate(()=>captureControl.active(180));
   const m=await page.evaluate(()=>captureControl.frame());samples.push([m.water,m.caught,m.missed]);
   assert.equal(await page.locator('#liquid-style').inputValue(),style);
   await page.locator('#scene').screenshot({path:out+'/'+view+'-'+style+'-active.png',animations:'disabled'});await page.screenshot({path:out+'/'+view+'-'+style+'-active-full.png',animations:'disabled'});
   await page.evaluate(()=>{captureControl.clearStop();captureControl.active(0);captureControl.stopFrame(0);});
   await page.evaluate(()=>captureControl.stopFrame(80));await page.locator('#scene').screenshot({path:out+'/'+view+'-'+style+'-tail.png',animations:'disabled'});
   await page.evaluate(()=>captureControl.stopFrame(750));await page.locator('#scene').screenshot({path:out+'/'+view+'-'+style+'-settled.png',animations:'disabled'});
   const stopped=await page.evaluate(()=>captureControl.frame());assert.deepEqual([stopped.water,stopped.caught,stopped.missed],samples.at(-1),'Visual tail must not add water');
   await page.evaluate(style=>{captureControl.style(style);captureControl.player(1);captureControl.active(180);},style);await page.locator('#scene').screenshot({path:out+'/'+view+'-'+style+'-red-active.png',animations:'disabled'});await page.screenshot({path:out+'/'+view+'-'+style+'-red-full.png',animations:'disabled'});
   await page.evaluate(style=>{captureControl.style(style);captureControl.advance(180);captureControl.confirm();captureControl.next();captureControl.advance(220);captureControl.confirm();},style);await page.locator('#scene').screenshot({path:out+'/'+view+'-'+style+'-blue-red-reveal.png',animations:'disabled'});
  }
  assert.deepEqual(samples[0],samples[1],'Liquid style must not change physics');assert.ok(motion.every(m=>m.drawMs.length===90&&m.water===88&&m.caught===72));await writeFile(out+'/'+view+'-material-render-timing.json',JSON.stringify(motion,null,2));
  // Identical quantities, vessels, camera and deterministic draw clock across all four materials.
  const prototypes=[],phases=[];
  const capture=async(name)=>{await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.locator('#scene').screenshot({path:out+'/'+view+'-'+name+'.png',animations:'disabled'});};
  for(const seat of [0,1]){
   let reference;
   for(const variant of ['classic','flow','current']){
    const frame=await page.evaluate(([variant,seat])=>captureControl.pose(variant,seat,180),[variant,seat]);
    const mass=[frame.water,frame.caught,frame.missed];if(reference)assert.deepEqual(mass,reference);else reference=mass;
    assert.equal(frame.player,seat);assert.equal(frame.geometry,true);
    await capture('prototype-'+variant+'-p'+(seat+1)+'-active');
    const timing=await page.evaluate(seat=>captureControl.motionFrames('luminous',seat),seat);assert.equal(timing.seat,seat);assert.deepEqual([timing.water,timing.caught],mass.slice(0,2));
    prototypes.push({variant,seat,frame,timing});
    await page.evaluate(([variant,seat])=>{captureControl.pose(variant,seat,180);captureControl.clearStop();captureControl.active(0);captureControl.stopFrame(0);captureControl.stopFrame(750);},[variant,seat]);
    await capture('prototype-'+variant+'-p'+(seat+1)+'-settled');
    const stopped=await page.evaluate(()=>captureControl.frame());assert.deepEqual([stopped.water,stopped.caught,stopped.missed],mass);
   }
  }
  for(const ticks of [0,2,5,9,14,20,30,45,60,120,180]){
   const frame=await page.evaluate(ticks=>captureControl.pose('current',0,ticks),ticks);
   phases.push({sequence:'lift-flow',ms:ticks*1000/120,...frame});await capture('motion-'+String(ticks).padStart(3,'0'));
  }
  await page.evaluate(()=>{captureControl.pose('current',0,180);captureControl.clearStop();captureControl.active(0);captureControl.stopFrame(0);});
  for(const ms of [0,25,50,80,120,155,220,350,500,750]){
   await page.evaluate(ms=>captureControl.stopFrame(ms),ms);
   phases.push({sequence:'pause-return',ms,...await page.evaluate(()=>captureControl.frame())});await capture('motion-stop-'+String(ms).padStart(3,'0'));
  }
  await writeFile(out+'/'+view+'-prototype-evidence.json',JSON.stringify({method:'deterministic ticks; draw timing is CPU submission time, not GPU or physical-device FPS',prototypes,phases},null,2));
  // One actual rendered canvas sequence at each deterministic 60 Hz sample,
  // no interpolated/invented images. Only Chromium mobile to bound archive size.
  if(engine==='chromium'&&view==='mobile'){
   for(const seat of [0,1]){
   const sequence=out+'/current-motion-p'+(seat+1);await mkdir(sequence,{recursive:true});const frames=[];
   await page.evaluate(seat=>captureControl.recordStart(seat),seat);
   for(let i=0;i<=135;i++){
    const item=await page.evaluate(i=>captureControl.recordStep(i),i);
    await writeFile(sequence+'/'+String(i).padStart(3,'0')+'.png',Buffer.from(item.png.split(',')[1],'base64'));
    frames.push({index:i,ms:i*1000/60,...item.frame});
    assert.equal(item.frame.water+item.frame.caught+item.frame.missed,160);
    if(i>90)assert.equal(item.frame.caught,frames[90].caught,'Pause effects cannot add water');
   }
   await writeFile(sequence+'/manifest.json',JSON.stringify({engine,view,method:'60 deterministic canvas renders per second of simulation, not real-time device FPS',frames},null,2));
   }
   await page.evaluate(()=>captureControl.highRes());
  }
  await page.evaluate(()=>{captureControl.renderer('current');captureControl.style('watercolor');});
  for(const [i,ticks] of [200,250,310,260,220,270].entries()){
   await page.evaluate(n=>captureControl.advance(n),ticks);
   assert.equal(await page.locator('#reveal').isVisible(),false);
   await page.screenshot({path:out+'/'+view+'-turn-'+i+'-blind.png',animations:'disabled'});
   await page.evaluate(()=>captureControl.confirm());
   const m=await page.evaluate(()=>captureControl.frame());assert.equal(m.water+m.caught+m.missed,160);
   assert.equal(await page.locator('#reveal').isVisible(),i%2===1);
   await page.screenshot({path:out+'/'+view+'-turn-'+i+'-locked.png',animations:'disabled'});manifest.push({view,turn:i,...m});
   await page.evaluate(()=>captureControl.next());
  }
  assert.equal(await page.locator('#reveal').getAttribute('data-final'),'true');await page.screenshot({path:out+'/'+view+'-final.png',animations:'disabled'});assert.deepEqual(errors,[]);await context.close();
 }
 assert.equal(manifest.length,12);
}finally{await writeFile(out+'/manifest.json',JSON.stringify({engine,frames:manifest},null,2));await browser?.close();await new Promise(r=>server.close(r));}
