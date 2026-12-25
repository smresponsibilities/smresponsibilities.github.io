import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright-core';
import {gunzipSync} from 'node:zlib';
function decodeGiftLink(url){const hash=new URL(url).hash;if(hash.startsWith('#bouquet-z='))return JSON.parse(gunzipSync(Buffer.from(hash.slice(11),'base64url')).toString('utf8'));if(hash.startsWith('#bouquet='))return JSON.parse(decodeURIComponent(hash.slice(9)));throw Error('Unsupported bouquet share payload');}
async function waitForGiftLink(page){await page.waitForFunction(()=>{const field=document.querySelector('#share-url');if(!field?.value)return false;try{const url=new URL(field.value);return url.searchParams.get('view')==='gift'&&/^#bouquet(?:-z)?=/.test(url.hash);}catch{return false;}},null,{timeout:15000});return page.locator('#share-url').inputValue();}

const baseline=process.env.BOUQUET_AUDIT_BASELINE==='1';
const root=resolve(process.env.BOUQUET_AUDIT_ROOT||'public');
const out='artifacts/bouquet/post-130/'+(baseline?'baseline':'candidate');
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
test('post-130 evidence: runtime inventory, browser contact sheets and scene workloads',{timeout:540000},async()=>{
 await mkdir(out,{recursive:true});
 const server=createServer(async(req,res)=>{
  try{
   const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
   const p=resolve(root,rel.endsWith('/')?rel+'index.html':rel);
   if(!p.startsWith(root+sep))throw Error('outside root');
   const bytes=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});res.end(bytes);
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1200,height:1000},acceptDownloads:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');
  await page.waitForFunction(expectedInventory=>document.querySelectorAll('#kind button').length===expectedInventory&&document.querySelectorAll('#blooms>.bloom').length>0,baseline?218:298);
  const inventory=await page.locator('#kind button').evaluateAll(nodes=>nodes.map(n=>({...n.dataset})));
  // Original saved IDs are scoped by asset type. Raw keys pearls and charm intentionally overlap.
  const identities=inventory.map(a=>a.assetType+':'+a.kind);
  await writeFile(out+'/inventory.json',JSON.stringify(inventory,null,2));
  assert.equal(new Set(identities).size,baseline?218:298);
  const duplicates=inventory.filter((a,i)=>inventory.findIndex(b=>b.kind===a.kind)!==i).map(a=>a.kind).sort();
  assert.deepEqual(duplicates,['charm','pearls']);
  if(!baseline)assert.deepEqual(inventory.map(a=>a.assetId),identities);
  const original=inventory.filter(a=>a.assetType==='stem'&&!a.category.startsWith('3D ')&&!['Makeup & beauty','Sweet & keepsake gifts'].includes(a.category));
  const dimensional=inventory.filter(a=>a.assetType==='stem'&&(a.category.startsWith('3D ')||['lychee','watermelon','watermelonHalf','watermelonQuarter','watermelonWhole'].includes(a.kind)));
  const creatures=inventory.filter(a=>a.assetType==='creature'),ornaments=inventory.filter(a=>a.assetType==='ornament');
  assert.equal(original.length,baseline?89:93);assert.equal(dimensional.length,baseline?89:93);
  assert.equal(new Set([...original,...dimensional].map(a=>a.kind)).size,baseline?177:181);
  assert.equal(creatures.length,27);assert.equal(ornaments.length,14);
  const manifest={sourceCommit:execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),prHead:process.env.BOUQUET_PR_HEAD||null,browser:browser.version(),baseline};
  await writeFile(out+'/manifest.json',JSON.stringify(manifest,null,2));
  await page.screenshot({path:out+'/desktop.png'});
  await page.locator('#catalog-category').scrollIntoViewIfNeeded();
  await page.locator('.flower-picker').screenshot({path:out+'/gallery.png'});
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>scrollTo(0,0));
  await page.screenshot({path:out+'/mobile.png'});
  await page.locator('.flower-picker').screenshot({path:out+'/mobile-gallery.png'});
  await page.setViewportSize({width:1200,height:1000});
  if(baseline){assert.deepEqual(errors,[]);return;}
  for(const [group,count] of [['2D assets',93],['3D assets',93],['Living assets',41],['Makeup & beauty',58],['Sweet & keepsake gifts',18],['All',298]]){
   await page.selectOption('#catalog-category',group);assert.equal(await page.locator('#kind button:visible').count(),count);
  }
  await page.locator('#catalog-search').fill('litchi');
  assert.equal(await page.locator('#kind button:visible').count(),1);
  assert.equal(await page.locator('#kind button:visible').getAttribute('data-kind'),'lychee');
  await page.locator('#catalog-search').fill('a-no-such-asset');
  assert.equal(await page.locator('#kind button:visible').count(),0);
  assert.match(await page.locator('#catalog-count').textContent(),/no matches/i);
  await page.locator('#catalog-search').fill('');
  // All 298 typed identities stay discoverable, including colliding raw keys.
  for(const key of ['pearls','charm'])assert.equal(await page.locator('#kind button[data-kind="'+key+'"]').count(),2);
  // Material and motion evidence: actual editor, all existing wrap and bow options.
  const beforeWrap=await page.locator('#wrap').inputValue(),beforeBow=await page.locator('#bow').inputValue();
  for(const id of ['mesh','satin','kraft','ivory','sun-kraft','pixel-pink','linen','ceramic-vase','wicker-basket']){await page.selectOption('#wrap',id);assert.equal(await page.locator('#'+id+'-front').isVisible(),true);await page.locator('#bouquet').screenshot({path:out+'/finish-wrap-'+id+'.png'});}
  await page.selectOption('#wrap',beforeWrap);
  for(const id of ['doubleLoop','organza','velvet','longTail','pomPom','twoTone','lace','frenchKnot','rosette','gingham','pearl','curled']){await page.selectOption('#bow',id);await page.locator('#bouquet').screenshot({path:out+'/finish-bow-'+id+'.png'});}
  await page.selectOption('#bow','longTail');
  const ribbon=await page.evaluate(async()=>{const svg=document.querySelector('#bouquet'),{renderLivingScene}=await import('/bouquet/living-scene.js?v=47'),base=JSON.parse(svg.dataset.livingConfig),cfg={...base,enabled:true,flowerMotion:true,wind:.85},sample=(phase)=>{renderLivingScene(svg,phase,cfg);const tails=[...svg.querySelectorAll('#bow-art-longTail [data-ribbon-tail-side]')].map(n=>n.getAttribute('transform'));const paths=[...svg.querySelectorAll('#stems > g')].map(n=>n.querySelector('[data-living-path]').getAttribute('d')===n.querySelector('[data-stem-highlight]').getAttribute('d'));return {tails,paths};};const zero=sample(0),mid=sample(.27),end=sample(1);renderLivingScene(svg,0,base);return {zero,mid,end};});
  assert.equal(ribbon.zero.tails.length,2);assert.deepEqual(ribbon.zero,ribbon.end);assert.notDeepEqual(ribbon.zero.tails,ribbon.mid.tails);assert.ok(ribbon.mid.paths.every(Boolean));await page.selectOption('#bow',beforeBow);
  // Direct duplication preserves source settings and undo; recipient link is a separate presentation.
  const countBefore=await page.locator('#blooms>.bloom').count();
  await page.locator('#kind button[data-asset-id="stem:lychee"]').click();
  const originalPose=await page.locator('#blooms>.bloom').last().getAttribute('data-living-anchor');
  await page.locator('#quick-duplicate').click();assert.equal(await page.locator('#blooms>.bloom').count(),countBefore+2);
  assert.notEqual(await page.locator('#blooms>.bloom').last().getAttribute('data-living-anchor'),originalPose);
  await page.locator('#quick-undo').click();assert.equal(await page.locator('#blooms>.bloom').count(),countBefore+1);
  await page.locator('#quick-redo').click();assert.equal(await page.locator('#blooms>.bloom').count(),countBefore+2);
  await page.locator('#gift-message').fill('A gift for you');await page.locator('#gift-message').dispatchEvent('change');
  await page.locator('#share-gift').click();const giftUrl=await waitForGiftLink(page);assert.equal(new URL(giftUrl).searchParams.get('view'),'gift');
  const recipient=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await recipient.goto(giftUrl);await recipient.locator('#gift-reveal').waitFor();assert.equal(await recipient.locator('.controls').isVisible(),false);assert.equal(await recipient.locator('#preview').isVisible(),false);
  await recipient.screenshot({path:out+'/recipient-before-open.png'});await recipient.locator('#gift-reveal').click();assert.equal(await recipient.locator('#preview').isVisible(),true);assert.equal(await recipient.locator('#gift-note').textContent(),'A gift for you');
  assert.equal(await recipient.locator('#blooms>.bloom').count(),countBefore+2);assert.equal(new URL(await recipient.locator('#gift-edit').getAttribute('href')).searchParams.has('view'),false);
  await recipient.screenshot({path:out+'/recipient-opened.png'});await recipient.close();
  await page.locator('#quick-undo').click();await page.locator('#quick-undo').click();await page.locator('#quick-undo').click();
  const presets=['lycheeHarvest','reliefRomance','reliefWoodland','reliefWedding','reliefVintage','reliefButterflies','mixedBotanical'];
  for(const preset of presets){await page.selectOption('#arrangement',preset);assert.ok(await page.locator('#blooms>.bloom').count()>=10);await page.locator('#preview').screenshot({path:out+'/composition-'+preset+'.png'});if(preset==='lycheeHarvest')assert.equal(await page.locator('#blooms use[href="#lychee-art"]').count(),26);await page.locator('#quick-undo').click();}
  // Exhaustive arrangement coverage: actual mounted artwork, excluding invisible hit targets,
  // with pairwise bounding-box candidates for visual review (not a ban on botanical layering).
  const allPresets=await page.locator('#arrangement option').evaluateAll(nodes=>nodes.filter(n=>!n.disabled&&n.value).map(n=>({id:n.value,name:n.textContent})));
  assert.equal(new Set(allPresets.map(p=>p.id)).size,allPresets.length);
  assert.ok(allPresets.length>=40,'all original, extra and curated arrangements must be captured');
  const overlapReport=[];
  for(const viewport of [{width:1200,height:1000},{width:390,height:844}]){
   await page.setViewportSize(viewport);
   for(const preset of allPresets){
    await page.selectOption('#arrangement',preset.id);
    const result=await page.evaluate(()=>{
     const art=document.querySelector('#bouquet'),r=art.getBoundingClientRect(),m=art.getScreenCTM();
     const rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height};};
     const intersect=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
     const frame=rect(art),history=rect(document.querySelector('.canvas-history')),editor=rect(document.querySelector('.canvas-editor'));
     const faces=[...art.querySelectorAll('#blooms>.bloom')].map((g,i)=>{
      const child=g.querySelector('use,image');if(!child)return null;const b=rect(child);const href=child.getAttribute('href')||'';return {index:i,asset:href.startsWith('#')?href.slice(1):'raster',x:b.x,y:b.y,w:b.w,h:b.h};
     }).filter(Boolean);
     const pairs=[];for(let i=0;i<faces.length;i++)for(let j=i+1;j<faces.length;j++){const a=faces[i],b=faces[j],area=intersect(a,b),ratio=area/Math.max(1,Math.min(a.w*a.h,b.w*b.h));if(ratio>=.35)pairs.push({back:a.index,front:b.index,backAsset:a.asset,frontAsset:b.asset,smallerBoundsOverlap:Math.round(ratio*1000)/1000});}
     return {faces:faces.length,pairs,chrome:{historyOverlap:intersect(frame,history),editorOverlap:intersect(frame,editor)},horizontalOverflow:document.documentElement.scrollWidth>innerWidth,artworkBounds:faces.map(a=>({index:a.index,asset:a.asset,outsideFrame:Math.round((1-intersect(a,frame)/Math.max(1,a.w*a.h))*1000)/1000})).filter(a=>a.outsideFrame>.01)};
    });
    assert.ok(result.faces>0,preset.id+' empty');
    assert.ok(result.chrome.historyOverlap<1,preset.id+' history covers artwork');
    assert.ok(result.chrome.editorOverlap<1,preset.id+' editor covers artwork');
    overlapReport.push({preset:preset.id,viewport:viewport.width,...result});
    await page.locator('#bouquet').screenshot({path:out+'/overlap-'+viewport.width+'-'+preset.id+'.png',animations:'disabled'});
    await page.locator('#quick-undo').click();
   }
  }
  await page.setViewportSize({width:1200,height:1000});
  await writeFile(out+'/overlap-report.json',JSON.stringify({method:'Transformed artwork bounds; candidate intersections only, not pixel occlusion or visual acceptance',presetCount:allPresets.length,records:overlapReport},null,2));
  const draft=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await draft.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');await draft.locator('#kind button').first().waitFor();
  assert.equal(await draft.locator('#draft-auto').isChecked(),false);
  await draft.locator('#draft-auto').check();await draft.locator('#gift-message').fill('Recover this draft');await draft.locator('#gift-message').dispatchEvent('change');
  await draft.waitForFunction(()=>JSON.parse(localStorage.getItem('bouquet-studio:draft:v1')||'{}').message==='Recover this draft');
  await draft.reload();await draft.waitForFunction(()=>document.querySelector('#gift-message').value==='Recover this draft');
  await draft.goto(giftUrl);await draft.locator('#gift-reveal').waitFor();assert.equal(await draft.evaluate(()=>JSON.parse(localStorage.getItem('bouquet-studio:draft:v1')).message),'Recover this draft');
  await draft.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');await draft.waitForFunction(()=>document.querySelector('#gift-message').value==='Recover this draft');await draft.locator('#draft-clear').click();assert.equal(await draft.evaluate(()=>localStorage.getItem('bouquet-studio:draft:v1')),null);await draft.close();
  // New optional schema fields round-trip without altering the legacy eight-field stem tuples.
  const extended=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await extended.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');await extended.locator('#kind button').first().waitFor();
  await extended.selectOption('#wrap','ceramic-vase');assert.equal(await extended.locator('#ceramic-vase-front').isVisible(),true);await extended.locator('#preview').screenshot({path:out+'/ceramic-vase.png'});
  await extended.selectOption('#wrap','wicker-basket');assert.equal(await extended.locator('#wicker-basket-front').isVisible(),true);await extended.locator('#preview').screenshot({path:out+'/wicker-basket.png'});
  await extended.locator('#layer-panel').evaluate(n=>n.open=true);
  const rows=extended.locator('#layer-list li');await rows.nth(0).locator('input').check();await rows.nth(1).locator('input').check();await extended.locator('#layer-group').click();assert.match(await rows.nth(0).innerText(),/Group/);
  await extended.locator('#layer-mirror').click();assert.equal(await extended.locator('#blooms>.bloom[data-mirror="true"]').count(),2);
  await rows.nth(0).locator('button').last().click();assert.equal(await extended.locator('#blooms>.bloom[data-locked="true"]').count(),1);
  await rows.nth(0).locator('button').first().click();assert.equal(await extended.locator('#remove').isDisabled(),true);
  await extended.locator('#gift-recipient').evaluate(n=>n.closest('details').open=true);await extended.locator('#gift-recipient').fill('A friend');await extended.locator('#gift-recipient').dispatchEvent('change');await extended.locator('#gift-letter').fill('A longer letter. <script>not markup</script>');await extended.locator('#gift-letter').dispatchEvent('change');
  await extended.locator('#share-gift').click();const enriched=await waitForGiftLink(extended);const data=decodeGiftLink(enriched);assert.ok(data.stems.every(t=>t.length===8));assert.equal(data.gift.recipient,'A friend');assert.equal(data.stemOptions.filter(o=>o.mirror).length,2);
  await extended.goto(enriched);await extended.locator('#gift-reveal').click();assert.equal(await extended.locator('#gift-full-letter').textContent(),'A longer letter. <script>not markup</script>');assert.equal(await extended.locator('#gift-full-letter script').count(),0);assert.equal(await extended.locator('#blooms>.bloom[data-locked="true"]').count(),1);await extended.close();
  const library=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true});
  await library.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');await library.locator('#kind button').first().waitFor();
  await library.selectOption('#asset-choice','stem:lychee');await library.locator('#asset-favorite').click();await library.selectOption('#library-mode','favorites');assert.equal(await library.locator('#kind button:visible').count(),1);
  await library.reload();await library.locator('#kind button').first().waitFor();await library.selectOption('#library-mode','favorites');assert.equal(await library.locator('#kind button:visible').count(),1);await library.selectOption('#library-mode','all');
  await library.selectOption('#asset-choice','stem:lychee');let dl=library.waitForEvent('download');await library.locator('#asset-download').click();let file=await dl;await file.saveAs(out+'/individual-lychee.svg');assert.match(await readFile(out+'/individual-lychee.svg','utf8'),/#lychee-art/);
  await library.selectOption('#library-occasion','wedding');assert.ok(await library.locator('#kind button:visible').count()>0);assert.equal(await library.locator('#kind button[data-asset-id="stem:lychee"]').isVisible(),false);
  await library.selectOption('#library-occasion','all');await library.locator('#make-qr').click();await library.locator('#gift-qr svg').waitFor();const compact=await library.locator('#share-url').inputValue();assert.ok(new URL(compact).hash.startsWith('#bouquet-z='));await library.locator('#gift-qr').screenshot({path:out+'/gift-qr.png'});
  const receiver=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await receiver.goto(compact);await receiver.locator('#gift-reveal').click();assert.equal(await receiver.locator('#preview').isVisible(),true);await receiver.close();
  await library.selectOption('#export-aspect','square');dl=library.waitForEvent('download',{timeout:30000});await library.locator('[data-export="png"]').click();file=await dl;await file.saveAs(out+'/square.png');let img=await readFile(out+'/square.png');assert.equal(img.readUInt32BE(16),960);assert.equal(img.readUInt32BE(20),960);
  await library.selectOption('#export-aspect','story');dl=library.waitForEvent('download');await library.locator('[data-export="svg"]').click();file=await dl;await file.saveAs(out+'/story.svg');assert.match(await readFile(out+'/story.svg','utf8'),/width="450" height="800"/);await library.close();
  const media=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await media.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');await media.locator('#kind button').first().waitFor();
  await media.locator('#inspiration-panel').evaluate(n=>n.open=true);await media.waitForFunction(()=>document.querySelectorAll('#inspiration-grid button').length===38);assert.equal(await media.locator('#inspiration-grid button').count(),38);await media.selectOption('#inspiration-occasion','birthday');assert.equal(await media.locator('#inspiration-grid button').count(),3);await media.selectOption('#inspiration-occasion','all');await media.locator('#inspiration-grid button[data-preset="lycheeHarvest"]').click();assert.equal(await media.locator('#blooms use[href="#lychee-art"]').count(),26);
  await media.locator('#saved-designs-panel').evaluate(n=>n.open=true);await media.locator('#saved-design-name').fill('Harvest keepsake');await media.locator('#saved-design-add').click();await media.selectOption('#arrangement','loveLetter');await media.locator('#saved-design-load').click();assert.equal(await media.locator('#blooms use[href="#lychee-art"]').count(),26);await media.locator('#saved-design-delete').click();assert.equal(await media.locator('#saved-design-choice option').count(),1);await media.selectOption('#arrangement','loveLetter');
  await media.locator('#gift-recipient').evaluate(n=>n.closest('details').open=true);await media.selectOption('#gift-music','chime');
  // Synthetic silent WAV fixture, no actual microphone or personal data.
  const wav=Buffer.alloc(44+4000,128);wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(8000,28);wav.writeUInt16LE(1,32);wav.writeUInt16LE(8,34);wav.write('data',36);wav.writeUInt32LE(4000,40);
  await media.locator('#voice-file').setInputFiles({name:'test.wav',mimeType:'audio/wav',buffer:wav});await media.locator('#voice-preview').waitFor();assert.equal(await media.locator('#voice-preview').evaluate(n=>n.paused),true);
  await media.locator('#share-gift').click();const audioLink=await waitForGiftLink(media);const audioData=decodeGiftLink(audioLink);assert.equal(audioData.gift.music,'chime');assert.equal(audioData.gift.voice.mime,'audio/wav');assert.deepEqual(Buffer.from(audioData.gift.voice.data,'base64'),wav);
  await media.goto(audioLink);await media.locator('#gift-reveal').click();assert.equal(await media.locator('#gift-meaning-card').isVisible(),true);assert.ok(await media.locator('#gift-meaning-list li').count()>=2);assert.equal(await media.locator('#gift-play-music').isVisible(),true);assert.equal(await media.locator('#gift-voice').isVisible(),true);assert.equal(await media.locator('#gift-voice').evaluate(n=>n.paused),true);await media.close();
  const personal=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  await personal.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');await personal.locator('#kind button').first().waitFor();await personal.locator('#gift-recipient').evaluate(n=>n.closest('details').open=true);
  await personal.selectOption('#gift-language','hi');await personal.selectOption('#gift-reveal-style','envelope');
  const jpeg=await personal.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=48;const ctx=c.getContext('2d');ctx.fillStyle='#aa6644';ctx.fillRect(0,0,48,48);return c.toDataURL('image/jpeg').split(',')[1];});
  await personal.locator('#photo-file').setInputFiles({name:'test.jpg',mimeType:'image/jpeg',buffer:Buffer.from(jpeg,'base64')});await personal.locator('#photo-preview').waitFor();
  await personal.locator('#ink-editor').scrollIntoViewIfNeeded();const bb=await personal.locator('#ink-editor').boundingBox();await personal.mouse.move(bb.x+30,bb.y+30);await personal.mouse.down();await personal.mouse.move(bb.x+110,bb.y+55,{steps:6});await personal.mouse.up();assert.equal(await personal.locator('#ink-editor path').count(),1);
  await personal.locator('#share-gift').click();const url=await waitForGiftLink(personal);const personalData=decodeGiftLink(url);assert.equal(personalData.gift.language,'hi');assert.equal(personalData.gift.reveal,'envelope');assert.equal(personalData.gift.photo.mime,'image/jpeg');assert.equal(personalData.gift.ink.length,1);
  await personal.goto(url);await personal.locator('#gift-reveal').waitFor();assert.equal(await personal.locator('html').getAttribute('lang'),'hi');assert.equal(await personal.locator('#gift-reveal-art').isVisible(),true);await personal.screenshot({path:out+'/gift-envelope-before.png'});await personal.locator('#gift-reveal').click();assert.equal(await personal.locator('#gift-photo').isVisible(),true);assert.equal(await personal.locator('#gift-ink path').count(),1);assert.equal(await personal.locator('#gift-reveal-art').isVisible(),false);await personal.screenshot({path:out+'/gift-personal-opened.png'});await personal.close();
  // Lazy thumbnails are intentional. Materialize only the legacy live tiles
  // needed by the evidence generator, through real scrolling, before cloning.
  await page.selectOption('#catalog-category','All');await page.locator('#catalog-search').fill('');
  const legacy=await page.evaluate(async ids=>{const {catalog}=await import('/bouquet/catalog-art.js');return ids.filter(id=>!Object.hasOwn(catalog,id));},original.map(a=>a.kind));
  for(const id of legacy){const tile=page.locator('#kind button[data-asset-type="stem"][data-kind="'+id+'"]');await tile.scrollIntoViewIfNeeded();await tile.locator('svg > use, svg > image').first().waitFor({state:'attached'});}
  // Each cell uses the actual catalog generator, or the original live tile for legacy SVGs.
  // A shared lychee is intentionally included once in each collection, not duplicated in inventory.
  for(const [collection,assets] of [['original',original],['dimensional',dimensional],['makeup',inventory.filter(a=>a.category==='Makeup & beauty')],['keepsakes',inventory.filter(a=>a.category==='Sweet & keepsake gifts')]]){
   for(const [bg,color] of [['ivory','#f8efde'],['forest','#173729'],['transparent','transparent']]){
    for(const [size,px] of [['thumbnail',72],['enlarged',190]]){
     for(let offset=0;offset<assets.length;offset+=15){
      const batch=assets.slice(offset,offset+15);
      const measured=await page.evaluate(async({batch,color,px})=>{
       const {catalog,assetMarkup}=await import('/bouquet/catalog-art.js');
       document.querySelector('#audit-sheet')?.remove();
       const sheet=document.createElement('section');sheet.id='audit-sheet';
       document.documentElement.style.background='transparent';document.body.style.background='transparent';
       for(const node of document.body.children)if(node.tagName!=='SCRIPT')node.style.opacity='0';
       sheet.style.cssText='position:fixed;top:0;left:0;z-index:999999;display:grid;grid-template-columns:repeat(5,'+(px+22)+'px);gap:8px;padding:12px;background:'+color+';color:'+(color==='#173729'?'#f8efde':'#30291e')+';font:12px Georgia;text-align:center';
       document.body.append(sheet);
       const metrics=[];
       for(const a of batch){
        const cell=document.createElement('div');
        const tile=document.querySelector('#kind button[data-asset-type="stem"][data-kind="'+a.kind+'"] svg');
        const image=tile.cloneNode(true);image.setAttribute('width',px);image.setAttribute('height',px);
        image.style.cssText='display:block;margin:auto;width:'+px+'px;height:'+px+'px';
        if(catalog[a.kind]){
         const key='audit-'+a.kind;
         image.innerHTML='<defs>'+assetMarkup(a.kind,{key})+'</defs><use href="#'+key+'-art"/>';
        }
        cell.append(image);const name=document.createElement('div');name.textContent=a.assetName;cell.append(name);sheet.append(cell);
        const content=image.querySelector(':scope > use,:scope > image');
        if(!content)throw Error('missing art '+a.kind);
        const b=content.getBBox();
        if(![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<=0||b.height<=0)throw Error('invalid bounds '+a.kind);
        if(px>100){const pad=Math.max(b.width,b.height)*.06;image.setAttribute('viewBox',[b.x-pad,b.y-pad,b.width+2*pad,b.height+2*pad].join(' '));}
        metrics.push({id:a.kind,bounds:[b.x,b.y,b.width,b.height]});
       }
       await document.fonts.ready;
       return metrics;
      },{batch,color,px});
      assert.equal(measured.length,batch.length);
      const name=[collection,bg,size,String(offset/15+1).padStart(2,'0')].join('-');
      await page.locator('#audit-sheet').screenshot({path:out+'/'+name+'.png',omitBackground:true});
      await writeFile(out+'/'+name+'.json',JSON.stringify(measured));
     }
    }
   }
  }
  await page.evaluate(()=>{document.querySelector('#audit-sheet')?.remove();for(const node of document.body.children)node.style.removeProperty('opacity');document.documentElement.style.removeProperty('background');document.body.style.removeProperty('background');});
  // Sample actual per-species poses on the same bouquet. One sheet would hide motion discontinuities.
  for(const a of creatures){
   for(const phase of [0,.125,.25,.375,.5,.625,.75,.875]){
    await page.evaluate(async({kind,phase})=>{
     const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js');
     renderLivingScene(document.querySelector('#bouquet'),phase,normalizeConfig({types:[kind],count:1,particles:0,seed:43,flowerMotion:false}));
    },{kind:a.kind,phase});
    await page.locator('#preview').screenshot({path:out+'/creature-'+a.kind+'-'+String(phase*8).padStart(2,'0')+'.png'});
   }
  }
  const download=page.waitForEvent('download');await page.locator('#save-design').click();
  const backup=await download;await backup.saveAs(out+'/initial-design.json');
  const design=JSON.parse(await readFile(out+'/initial-design.json','utf8'));
  const perf=[];
  for(const count of [10,30,60]){
   const layout={...design,stems:Array.from({length:count},(_,i)=>[['lychee','reliefRose','rose','reliefFern'][i%4],70+(i%8)*47,90+Math.floor(i/8)*40,0,null,.65,'original','open']),living:{...design.living,instances:null,types:['bunny','monarch','robin'],count:3,particles:0}};
   await page.locator('#design-file').setInputFiles({name:'workload.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(layout))});
   await page.waitForFunction(n=>document.querySelectorAll('#blooms>.bloom').length===n,count);
   const measured=await page.evaluate(async()=>{
    const {renderLivingScene,normalizeConfig}=await import('/bouquet/living-scene.js');
    const root=document.querySelector('#bouquet'),config=normalizeConfig(JSON.parse(root.dataset.livingConfig)),times=[],frameIntervals=[],heapSamples=[];let previous=null;
    for(let i=0;i<120;i++){
     const frame=await new Promise(requestAnimationFrame);if(previous!==null)frameIntervals.push(frame-previous);previous=frame;
     const t=performance.now();renderLivingScene(root,i/120,config);times.push(performance.now()-t);
     if(i%30===0)heapSamples.push(performance.memory?.usedJSHeapSize??null);
    }
    const percentile=(xs,p)=>[...xs].sort((a,b)=>a-b)[Math.floor((xs.length-1)*p)];
    return {nodes:root.querySelectorAll('*').length,defsNodes:root.querySelector('defs').querySelectorAll('*').length,updateMs:times,meanMs:times.reduce((a,b)=>a+b,0)/times.length,p95UpdateMs:percentile(times,.95),frameIntervals,p95FrameIntervalMs:percentile(frameIntervals,.95),framesOver33Ms:frameIntervals.filter(x=>x>33.4).length,heapSamples,heapBytes:performance.memory?.usedJSHeapSize??null};
   });
   perf.push({count,...measured});
   await page.locator('#preview').screenshot({path:out+'/workload-'+count+'.png'});
  }
  await writeFile(out+'/performance.json',JSON.stringify(perf,null,2));
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
