import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {chromium} from 'playwright-core';
test('living scene: actual Chromium renders, deterministic layers, animated export and reduced motion',{timeout:360000},async()=>{
 const root=resolve('public'),out='artifacts/bouquet/living';
 const server=createServer(async(req,res)=>{
  try{const url=new URL(req.url,'http://localhost'),rel=decodeURIComponent(url.pathname).replace(/^\/+/,''),file=resolve(root,rel.endsWith('/')?rel+'index.html':rel);if(!file.startsWith(root+sep))throw Error('outside root');res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'}[extname(file)]??'application/octet-stream'});res.end(await readFile(file));}catch{res.statusCode=404;res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  await mkdir(out,{recursive:true});
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1200,height:1000},acceptDownloads:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');
  await page.waitForFunction(()=>document.querySelectorAll('#kind button[data-asset-type="stem"]').length===257&&document.querySelectorAll('#blooms > .bloom').length>0);
  await page.waitForFunction(()=>document.querySelectorAll('#quick-creature-kind option').length===27&&document.querySelector('[data-species="bunny"]'));
  assert.equal(await page.locator('[data-creature]').count(),4);
  const bunny=await page.locator('[data-species="bunny"]').boundingBox();assert.ok(bunny&&bunny.width>12&&bunny.height>12);
  await page.locator('.creature-quick-panel').screenshot({path:out+'/animal-picker.png'});
  await page.locator('#quick-creature-kind').selectOption('fox');await page.locator('#quick-add-creature').click();assert.equal(await page.locator('[data-species="fox"]').count(),1);
  await page.locator('#quick-undo').click();assert.equal(await page.locator('[data-species="fox"]').count(),0);
  await page.locator('#quick-woodland').click();assert.equal(await page.locator('[data-species="hedgehog"]').count(),1);
  await page.locator('#quick-butterflies').click();assert.equal(await page.locator('[data-creature]').count(),3);
  await page.locator('#quick-woodland').click();await page.locator('#preview').screenshot({path:out+'/visible-woodland.png'});
  await page.locator('#browse-dynamic-assets').click();assert.equal(await page.locator('#kind button:visible').count(),27);
  await page.locator('#catalog-search').fill('fox');assert.equal(await page.locator('#kind button:visible').count(),1);
  await page.locator('#kind button[data-kind="fox"][data-asset-type="creature"]').click();assert.equal(await page.locator('[data-species="fox"]').count(),1);
  await page.locator('#quick-undo').click();assert.equal(await page.locator('[data-species="fox"]').count(),0);
  await page.locator('#catalog-search').fill('');await page.locator('#catalog-category').selectOption('Woodland animals');assert.equal(await page.locator('#kind button:visible').count(),10);
  await page.locator('#kind').screenshot({path:out+'/woodland-assets.png'});
  await page.locator('#catalog-category').selectOption('Butterflies & moths');assert.equal(await page.locator('#kind button:visible').count(),8);
  await page.locator('#kind').screenshot({path:out+'/butterfly-assets.png'});
  await page.locator('#catalog-category').selectOption('Botanical ornaments');assert.equal(await page.locator('#kind button:visible').count(),14);
  await page.locator('#catalog-category').selectOption('All');assert.equal(await page.locator('#kind button:visible').count(),298);
  await page.addStyleTag({content:'.canvas-history,.canvas-editor{visibility:hidden}'});
  const checks=await page.evaluate(async()=>{
   const {renderLivingScene,normalizeConfig,presets,species,gardenSpecies,woodlandSpecies,ornamentNames}=await import('/bouquet/living-scene.js');
   const {ornamentArt}=await import('/bouquet/living-ornaments.js');
   const {creatureArt,creatureDefs}=await import('/bouquet/living-creatures.js');
   const svg=document.querySelector('#bouquet'),c=normalizeConfig({preset:'romantic',count:9,types:[...species,'firefly'],wind:1,particles:8,depth:.5});
   const capture=()=>Array.from(svg.querySelectorAll('[data-creature]')).map(n=>[n.dataset.creature,n.parentElement.id,n.getAttribute('transform'),n.querySelector('[data-wing="left"]').getAttribute('transform')]).sort();
   renderLivingScene(svg,.25,c);const first=capture();renderLivingScene(svg,.75,c);renderLivingScene(svg,.25,c);const second=capture();
   const allKinds=[...species,...gardenSpecies,'firefly',...woodlandSpecies];let worst=0;
   for(const kind of allKinds){const cfg=normalizeConfig({types:[kind],count:1,speed:2,duration:4});let last;
    for(let i=0;i<=120;i++){renderLivingScene(svg,i/120,cfg);const g=svg.querySelector('[data-creature]'),m=g.transform.baseVal.consolidate().matrix;
     if(g.parentElement.id!=='living-front')throw Error(kind+' changed layer');
     if(last){const d=Math.hypot(m.e-last[0],m.f-last[1]);worst=Math.max(worst,d);if(d>16)throw Error(kind+' jumped '+d);}
     last=[m.e,m.f];}
   }renderLivingScene(svg,.25,c);
   const ids=Array.from(svg.querySelectorAll('[id]'),n=>n.id);
   const stem=svg.querySelector('#blooms > [data-living-anchor]'),branch=svg.querySelector('#stems > [data-living-stem]'),path=branch.querySelector('path');
   // Verify the wind-updated stalk and bloom on every catalog stem with a known joint.
   const jointErrors=Array.from(svg.querySelectorAll('#blooms > .bloom')).map((n,i)=>{
    const p=svg.querySelectorAll('#stems > g')[i].querySelector('path'),base=n.dataset.livingAnchor.split(' ').map(Number),pose=n.dataset.livingPose.split(' ').map(Number),raw=p.dataset.livingPath.split(' ').map(Number),rad=(pose[2]-base[2])*Math.PI/180,dx=raw[0]-base[0],dy=raw[1]-base[1],point=p.getPointAtLength(0);
    return Math.hypot(point.x-(pose[0]+dx*Math.cos(rad)-dy*Math.sin(rad)),point.y-(pose[1]+dx*Math.sin(rad)+dy*Math.cos(rad)));
   });
   const sheet=document.createElement('div');sheet.id='creature-review';sheet.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px;background:#fff;font:14px Georgia;color:#41372f';
   for(const kind of [...species,'firefly',...gardenSpecies,...woodlandSpecies])for(const opening of (gardenSpecies.includes(kind)||woodlandSpecies.includes(kind))?[1]:[1,.5,.12]){
    const cell=document.createElement('div');cell.style.cssText='padding:7px;text-align:center;background:#f5efdf';cell.textContent=kind+' · '+opening;
    const art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 160 150" width="220" height="150"><defs>'+creatureDefs.replace('living-firefly-halo','review-firefly-halo-'+kind+'-'+opening)+'</defs><g>'+creatureArt(kind,'review-'+kind+'-'+opening).replaceAll('living-firefly-halo','review-firefly-halo-'+kind+'-'+opening)+'</g></svg>';
    cell.insertAdjacentHTML('beforeend',art);cell.querySelector('[data-wing="left"]')?.setAttribute('transform','scale('+(kind==='firefly'?opening:-opening)+' 1)');cell.querySelector('[data-wing="right"]')?.setAttribute('transform','scale('+(opening<.5?opening+.42:opening)+' 1)');cell.querySelector('[data-halo]')?.setAttribute('opacity','.65');if(opening<1)for(const face of cell.querySelectorAll('[data-ventral]'))face.setAttribute('opacity',String(opening<.2?.95:.5));sheet.append(cell);
   }
   document.body.append(sheet);
   const ornaments=sheet.cloneNode(false);ornaments.id='ornament-review';ornaments.style.gridTemplateColumns='repeat(4,1fr)';for(const [kind,name] of Object.entries(ornamentNames)){const cell=document.createElement('div');cell.style.cssText='background:#d7c7a7;padding:10px;text-align:center';cell.textContent=name;cell.insertAdjacentHTML('beforeend','<svg xmlns="http://www.w3.org/2000/svg" viewBox="-78 -74 156 148" width="180" height="145">'+ornamentArt(kind)+'</svg>');ornaments.append(cell);}document.body.append(ornaments);
   const all=normalizeConfig({types:gardenSpecies,count:8,ornaments:['frame','letter','key','pearls']});renderLivingScene(svg,.3,all);if(svg.querySelectorAll('[data-creature]').length!==8||svg.querySelectorAll('[data-ornament]').length!==4)throw Error('garden/ornaments render missing');
   const woodland=normalizeConfig({preset:'woodland',types:woodlandSpecies,count:10});renderLivingScene(svg,.2,woodland);const animals=()=>Array.from(svg.querySelectorAll('[data-creature]'));if(animals().length!==10||animals().some(g=>g.parentElement.id!=='living-front'||!g.querySelector('[data-woodland-part][transform]')))throw Error('Woodland placement or articulation missing');const woodIds=Array.from(svg.querySelectorAll('[id]'),n=>n.id);if(woodIds.length!==new Set(woodIds).size)throw Error('Duplicate woodland SVG IDs');renderLivingScene(svg,.3,all);
   return {first,second,duplicateIds:ids.length-new Set(ids).size,jointErrors,maxNodes:svg.querySelectorAll('*').length,presets:Object.keys(presets)};
  });
  assert.deepEqual(checks.first,checks.second);assert.equal(checks.duplicateIds,0);assert.ok(Math.max(...checks.jointErrors)<.015);
  await page.locator('#creature-review').screenshot({path:out+'/creatures-light.png'});
  await page.locator('#ornament-review').screenshot({path:out+'/ornaments.png'});await page.locator('#preview').screenshot({path:out+'/garden-ornaments.png'});
  await page.evaluate(()=>document.querySelector('#ornament-review').remove());
  await page.evaluate(()=>{for(const n of document.querySelector('#creature-review').children)n.style.cssText+=';background:#202e2c;color:#e9e0ce';});
  await page.locator('#creature-review').screenshot({path:out+'/creatures-dark.png'});
  await page.evaluate(()=>document.querySelector('#creature-review').remove());
  for(const preset of checks.presets){
   await page.evaluate(async preset=>{const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js');renderLivingScene(document.querySelector('#bouquet'),.27,normalizeConfig({preset,wind:.4}));},preset);
   await page.locator('#preview').screenshot({path:out+'/'+preset+'.png'});
  }
  for(let i=0;i<12;i++){
   await page.evaluate(async i=>{const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js');renderLivingScene(document.querySelector('#bouquet'),i/12,normalizeConfig({preset:'romantic',wind:.7}));},i);
   await page.locator('#preview').screenshot({path:out+'/romantic-frame-'+String(i).padStart(2,'0')+'.png'});
  }
  for(let i=0;i<12;i++){await page.evaluate(async i=>{const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js');renderLivingScene(document.querySelector('#bouquet'),i/12,normalizeConfig({preset:'woodland',types:['bunny','squirrel','robin','frog'],count:4,wind:.5}));},i);await page.locator('#preview').screenshot({path:out+'/woodland-frame-'+String(i).padStart(2,'0')+'.png'});}
  const sway=await page.evaluate(async()=>{const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js'),svg=document.querySelector('#bouquet');
   const c=normalizeConfig({preset:'romantic',wind:.8,flowerMotion:true});
   const geometry=()=>Array.from(svg.querySelectorAll('#blooms > [data-living-anchor],#stems [data-living-path],#stems [data-living-leaf]')).map(n=>[n.getAttribute('transform'),n.getAttribute('d')]);
   const insects=()=>Array.from(svg.querySelectorAll('[data-creature]')).map(n=>[n.dataset.instance,n.getAttribute('transform')]).sort();
   renderLivingScene(svg,.15,{...c,flowerMotion:false});const stableA=geometry(),insectA=insects();
   renderLivingScene(svg,.65,{...c,flowerMotion:false});const stableB=geometry(),insectB=insects();
   renderLivingScene(svg,.15,c);const movingA=geometry();renderLivingScene(svg,.65,c);const movingB=geometry();
   renderLivingScene(svg,.65,{...c,flowerMotion:false});return {stableA,stableB,insectA,insectB,movingA,movingB,restored:geometry()};
  });
  assert.deepEqual(sway.stableA,sway.stableB);assert.deepEqual(sway.restored,sway.stableA);
  assert.notDeepEqual(sway.insectA,sway.insectB);assert.notDeepEqual(sway.movingA,sway.movingB);
  for(const enabled of [false,true]){await page.evaluate(async enabled=>{const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js');renderLivingScene(document.querySelector('#bouquet'),.25,normalizeConfig({preset:'romantic',flowerMotion:enabled,wind:.8}));},enabled);await page.locator('#preview').screenshot({path:out+'/flower-sway-'+(enabled?'on':'off')+'.png'});}
  const timing=await page.evaluate(async()=>{const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js'),svg=document.querySelector('#bouquet'),c=normalizeConfig({preset:'enchanted',wind:.6});let t=performance.now();for(let i=0;i<60;i++)renderLivingScene(svg,i/60,c);return {updates:60,totalMs:performance.now()-t,nodes:svg.querySelectorAll('*').length};});
  await page.evaluate(()=>{document.getElementById('living-panel').open=true;const preset=document.getElementById('living-preset');preset.value='romantic';preset.dispatchEvent(new Event('change'));const duration=document.getElementById('living-duration');duration.value='4';duration.dispatchEvent(new Event('change'));});
  const swayToggle=page.locator('#living-flower-motion'),windSlider=page.locator('#living-wind');
  assert.equal(await swayToggle.isChecked(),false);assert.equal(await windSlider.isDisabled(),true);
  await swayToggle.check();assert.equal(await windSlider.isDisabled(),false);
  assert.equal(await windSlider.inputValue(),'0.35');await swayToggle.uncheck();assert.equal(await windSlider.isDisabled(),true);
  await page.evaluate(()=>document.getElementById('undo').click());assert.equal(await swayToggle.isChecked(),true);
  await page.evaluate(()=>document.getElementById('redo').click());assert.equal(await swayToggle.isChecked(),false);
  const phase=await page.locator('#bouquet').getAttribute('data-living-phase');await page.waitForTimeout(200);assert.equal(await page.locator('#bouquet').getAttribute('data-living-phase'),phase);
  await page.evaluate(()=>{const stem=document.querySelector('#stem'),option=Array.from(stem.options).find(o=>o.value&&document.querySelector('#blooms > [data-id="'+o.value+'"]')?.dataset.livingCategory==='Flowers');if(!option)throw Error('No flower');stem.value=option.value;stem.dispatchEvent(new Event('change'));document.getElementById('living-pin').click();const config=()=>JSON.parse(document.querySelector('#bouquet').dataset.livingConfig);if(config().pin<0)throw Error('Pin not saved');document.getElementById('undo').click();if(config().pin!==-1)throw Error('Pin undo');document.getElementById('redo').click();if(config().pin<0)throw Error('Pin redo');document.getElementById('living-unpin').click();});
  await page.addStyleTag({content:'.canvas-history,.canvas-editor{visibility:visible}'});
  const config=()=>page.evaluate(()=>JSON.parse(document.querySelector('#bouquet').dataset.livingConfig));
  const initial=await config();await page.locator('#quick-target').selectOption('c:1');
  await page.locator('#quick-larger').click();assert.equal((await config()).instances.find(x=>x.id===1).size,1.08);
  await page.locator('#quick-right').click();assert.equal((await config()).instances.find(x=>x.id===1).dx,8);
  await page.locator('#quick-motion').click();assert.equal((await config()).instances.find(x=>x.id===1).behavior,'resting');
  await page.locator('#quick-delete').click();assert.equal((await config()).count,initial.count-1);assert.equal(await page.locator('[data-instance="1"]').count(),0);
  await page.locator('#quick-undo').click();assert.equal((await config()).count,initial.count);assert.equal(await page.locator('[data-instance="1"]').count(),1);
  await page.locator('#quick-redo').click();assert.equal(await page.locator('[data-instance="1"]').count(),0);
  await page.locator('#quick-undo').click();await page.locator('#quick-target').selectOption('c:1');
  await page.locator('#preview').screenshot({path:out+'/quick-edit-desktop.png'});
  await page.setViewportSize({width:390,height:844});await page.locator('#quick-target').selectOption('c:1');await page.locator('#preview').screenshot({path:out+'/quick-edit-mobile.png'});
  await page.locator('#quick-close').click();await page.locator('#living-panel').screenshot({path:out+'/mobile-settings.png'});
  await page.setViewportSize({width:1200,height:1000});
  await page.evaluate(()=>{const p=document.getElementById('living-preset');p.value='romantic';p.dispatchEvent(new Event('change'));});
  await page.locator('#share-bouquet').click();await page.waitForFunction(()=>/#bouquet(?:-z)?=/.test(document.querySelector('#share-url').value),null,{timeout:15000});const shareURL=await page.locator('#share-url').inputValue();assert.match(shareURL,/#bouquet(?:-z)?=/,'share URL must contain a supported bouquet payload');
  const original=await config(),shared=await browser.newPage({reducedMotion:'reduce'});
  await shared.goto(shareURL);await shared.waitForFunction(()=>document.querySelector('#status').textContent==='Shared bouquet loaded.');
  assert.deepEqual(await shared.evaluate(()=>JSON.parse(document.querySelector('#bouquet').dataset.livingConfig)),original);await shared.close();
  await page.locator('.share-panel').screenshot({path:out+'/share-panel.png'});
  let backup=page.waitForEvent('download');await page.locator('#save-design').click();let backupFile=await backup;await backupFile.saveAs(out+'/bouquet-design.json');
  const design=JSON.parse(await readFile(out+'/bouquet-design.json','utf8'));assert.equal(design.v,1);assert.deepEqual(design.living,original);
  await page.locator('#living-panel').evaluate(n=>n.open=true);await page.locator('#living-flower-motion').check();assert.equal(await page.locator('#share-url').inputValue(),'');
  await page.locator('#design-file').setInputFiles(out+'/bouquet-design.json');await page.waitForFunction(()=>document.querySelector('#share-status').textContent.startsWith('Design imported.'));
  assert.deepEqual(await config(),original);
  let vector=page.waitForEvent('download');await page.locator('[data-export="svg"]').click();let vectorFile=await vector;await vectorFile.saveAs(out+'/living.svg');
  const vectorText=await readFile(out+'/living.svg','utf8');assert.ok(vectorText.includes('xmlns="http://www.w3.org/2000/svg"'));assert.ok(!vectorText.includes('id="quick-target"'));assert.ok(await page.locator('#prepared-asset').isVisible());
  assert.match(await page.locator('#prepared-download').getAttribute('href'),/^blob:/);await page.locator('#prepared-clear').click();assert.ok(await page.locator('#prepared-asset').isHidden());
  let download=page.waitForEvent('download',{timeout:180000});let start=Date.now();await page.click('[data-export="gif"]');let file=await download;await file.saveAs(out+'/living.gif');let gifMs=Date.now()-start;
  const bytes=await readFile(out+'/living.gif');assert.equal(bytes.subarray(0,6).toString(),'GIF89a');
  const gif=await page.evaluate(async data=>{const decoder=new ImageDecoder({data:new Uint8Array(data),type:'image/gif'});await decoder.tracks.ready;const frames=decoder.tracks.selectedTrack.frameCount;const a=await decoder.decode({frameIndex:0}),b=await decoder.decode({frameIndex:Math.floor(frames/2)});const c=document.createElement('canvas');c.width=480;c.height=600;const ctx=c.getContext('2d');ctx.drawImage(a.image,0,0);const p=ctx.getImageData(0,0,480,600).data;ctx.drawImage(b.image,0,0);const q=ctx.getImageData(0,0,480,600).data;let diff=0;for(let i=0;i<p.length;i+=4)if(p[i]!==q[i]||p[i+1]!==q[i+1]||p[i+2]!==q[i+2])diff++;const result={frames,diff,duration:a.image.duration,background:Array.from(p.slice(0,3))};a.image.close();b.image.close();decoder.close();return result;},Array.from(bytes));
  assert.equal(gif.frames,50);assert.ok(gif.diff>50);assert.equal(gif.duration,80000);
  download=page.waitForEvent('download',{timeout:30000});await page.click('[data-export="png"]');file=await download;await file.saveAs(out+'/living.png');
  const png=await readFile(out+'/living.png');assert.equal(png.subarray(1,4).toString(),'PNG');
  download=page.waitForEvent('download',{timeout:30000});await page.click('[data-export="png-transparent"]');file=await download;await file.saveAs(out+'/living-transparent.png');
  const transparent=await readFile(out+'/living-transparent.png');assert.equal(transparent[25],6,'PNG RGBA');
  const alpha=await page.evaluate(async data=>{const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');ctx.drawImage(im,0,0);return [ctx.getImageData(0,0,1,1).data[3],ctx.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>0)];},transparent.toString('base64'));assert.deepEqual(alpha,[0,true]);
  let mp4={supported:await page.locator('[data-export="mp4"]').isEnabled()};
  if(mp4.supported){download=page.waitForEvent('download',{timeout:45000});await page.click('[data-export="mp4"]');file=await download;await file.saveAs(out+'/living.mp4');const video=await readFile(out+'/living.mp4');assert.equal(video.subarray(4,8).toString(),'ftyp');mp4.bytes=video.length;mp4.mode=await page.locator('#export-status').getAttribute('data-video-mode');assert.ok(['24fps','real-time'].includes(mp4.mode));}
  assert.deepEqual(errors,[]);
  await writeFile(out+'/measurements.json',JSON.stringify({timing,checks:{nodes:checks.maxNodes,maxJointError:Math.max(...checks.jointErrors)},gif:{...gif,bytes:bytes.length,ms:gifMs},pngBytes:png.length,mp4},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
