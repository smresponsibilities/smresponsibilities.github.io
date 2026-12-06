import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile, mkdir} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';
import {chromium} from 'playwright-core';
import {catalog} from '../public/bouquet/catalog-art.js';

test('all new artwork stays attached in the real browser editor through transforms and wrap changes', {timeout:180000}, async()=>{
 const root=resolve('public');
 const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   const relative=decodeURIComponent(url.pathname).replace(/^\/+/,'');
   const path=resolve(root,relative.endsWith('/')?relative+'index.html':relative);
   if(!path.startsWith(root+sep))throw Error('outside root');
   const data=await readFile(path);
   res.writeHead(200,{'Content-Type':mime[extname(path)]??'application/octet-stream'});res.end(data);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1200,height:1000},acceptDownloads:true});
  const errors=[];page.on('pageerror',error=>errors.push(String(error)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');
  await page.waitForFunction(()=>document.querySelectorAll('#kind button[data-asset-type="stem"]').length===257&&document.querySelectorAll('#blooms > .bloom').length>0);
  const checked=await page.evaluate(ids=>{
   const $=id=>document.getElementById(id);
   const change=(id,value)=>{const el=$(id);el.value=value;el.dispatchEvent(new Event('change',{bubbles:true}));};
   const slider=(id,value)=>{const el=$(id);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
   const result=[];
   function verify(id){
    const bloom=$('blooms').lastElementChild,branch=$('stems').lastElementChild;
    const use=bloom.querySelector('use'),ref=use.getAttribute('href').slice(1),def=$(ref);
    const local=def.querySelector('[data-joint="0 76"]');
    if(!local||!local.querySelector('path[d^="M0 76"]'))throw Error(id+' missing local support');
    if(getComputedStyle(branch).display==='none')throw Error(id+' hidden branch');
    const path=branch.querySelector('path'),actual=path.getPointAtLength(0);
    const expected=new DOMPoint(0,76).matrixTransform(bloom.transform.baseVal.consolidate().matrix);
    const distance=Math.hypot(actual.x-expected.x,actual.y-expected.y);
    if(distance>.015)throw Error(id+' detached by '+distance);
    if(!(use.getBBox().width>0&&use.getBBox().height>0))throw Error(id+' invisible artwork');
    return distance;
   }
   for(const id of ids){
    document.querySelector('#kind button[data-kind="'+id+'"]').click();
    const before=verify(id);
    slider('angle',31);slider('scale',.95);slider('x',204);slider('y',216);
    const after=verify(id);
    change('wrap','satin');verify(id);change('wrap','kraft');verify(id);
    if(!$('flower-stage').disabled){change('flower-stage','bud');verify(id);change('flower-stage','half');verify(id);}
    if(!$('flower-palette').disabled&&$('flower-palette').options.length>1){change('flower-palette',$('flower-palette').options[1].value);verify(id);}
    $('remove').click();result.push({id,before,after});
   }
   return result;
  },Object.keys(catalog).filter(id=>!catalog[id].source||['reliefTulip','reliefPeony','reliefHydrangea','reliefLilyValley','reliefLily','reliefCalla','reliefFern','reliefMonstera','reliefBerry','reliefPearls','reliefTeddy','reliefChocolate','reliefGiftTag'].includes(id)));
  assert.equal(checked.length,167);
  for(const id of ['watermelon','watermelonHalf','watermelonQuarter','watermelonWhole'])assert.ok(checked.some(item=>item.id===id),id+' included in transform and attachment coverage');
  for(const id of ["giftRasmalai","giftWatermelonSlushie","giftCheese","giftChilli","giftPizza","giftVeggieFingers","giftHeels","giftJeans","giftTrousers"])assert.ok(checked.some(item=>item.id===id),id+' included in attachment coverage');
  const beautyIds=Object.keys(catalog).filter(id=>catalog[id].category==='Makeup & beauty').sort();
  assert.equal(beautyIds.length,58);
  assert.deepEqual(checked.filter(item=>beautyIds.includes(item.id)).map(item=>item.id).sort(),beautyIds);
  const gifts=Object.keys(catalog).filter(id=>catalog[id].category==='Sweet & keepsake gifts').sort();assert.equal(gifts.length,18);assert.deepEqual(checked.filter(item=>gifts.includes(item.id)).map(item=>item.id).sort(),gifts);
  assert.equal(new Set(checked.map(item=>item.id)).size,164);
  assert.deepEqual(errors,[]);
  // Real DOM separation: original assets retain physical attachments, but scene faces do not paint them.
  await page.selectOption('#arrangement','beautyRose');
  const conceal=await page.evaluate(()=>{const svg=document.querySelector('#bouquet'),branches=[...svg.querySelectorAll('#stems>[data-support-policy="concealed-gift"]')];return {count:branches.length,hidden:branches.every(n=>n.getAttribute('opacity')==='0'),faces:branches.every(n=>{const bloom=svg.querySelector('#blooms>[data-id="'+n.dataset.livingStem+'"]'),ref=bloom.querySelector('use').getAttribute('href').slice(1),art=document.getElementById(ref),mounts=[...art.querySelectorAll('[data-local-support]')];return mounts.length>0&&mounts.every(m=>m.getAttribute('opacity')==='0');}),original:[...document.getElementById('makeupLipstick-art').querySelectorAll('[data-local-support]')].every(n=>!n.hasAttribute('opacity'))};});
  assert.ok(conceal.count>0);assert.equal(conceal.hidden,true);assert.equal(conceal.faces,true);assert.equal(conceal.original,true);
  for(const wrap of ['mesh','satin','kraft','ivory','sun-kraft','pixel-pink','linen','ceramic-vase','wicker-basket']){await page.selectOption('#wrap',wrap);assert.equal(await page.evaluate(w=>document.querySelector('#stem-occlusion-face').getAttribute('d')===document.getElementById(w+'-face').getAttribute('d'),wrap),true);}
  await page.selectOption('#arrangement','reliefRomance');
  const rear=await page.evaluate(()=>{const svg=document.querySelector('#bouquet'),mounts=[...svg.querySelectorAll('#stems [data-rear-local-support]')];return {count:mounts.length,aligned:mounts.every(n=>{const branch=n.parentElement,bloom=svg.querySelector('#blooms>[data-id="'+branch.dataset.livingStem+'"]');return n.getAttribute('transform')===bloom.getAttribute('transform')+(bloom.dataset.mirror==='true'?' scale(-1 1)':'');}),mask:svg.querySelector('#stems').getAttribute('mask')};});
  assert.ok(rear.count>0);assert.equal(rear.aligned,true);assert.equal(rear.mask,'url(#stem-front-occlusion)');
  await page.selectOption('#arrangement','spring');
  await page.selectOption('#wrap','pixel-pink');
  await mkdir('artifacts/bouquet',{recursive:true});
  await page.locator('#preview').screenshot({path:'artifacts/bouquet/spring-pink.png'});
  await page.selectOption('#arrangement','bridal');
  await page.locator('#preview').screenshot({path:'artifacts/bouquet/bridal-mounted-pearls.png'});
  await page.selectOption('#catalog-category','Greenery');await page.locator('#catalog-search').fill('lychee');await page.locator('#kind button[data-kind="lychee"]').click();await page.locator('#kind button[data-kind="lychee"]').click();assert.equal(await page.locator('#blooms use[href="#lychee-art"]').count(),2);const lycheePositions=await page.locator('#blooms use[href="#lychee-art"]').evaluateAll(nodes=>nodes.map(n=>n.parentElement.dataset.livingAnchor));assert.notEqual(lycheePositions[0].split(' ').slice(0,2).join(' '),lycheePositions[1].split(' ').slice(0,2).join(' '));await page.locator('#preview').screenshot({path:'artifacts/bouquet/lychee-in-bouquet.png'});await page.locator('#kind').screenshot({path:'artifacts/bouquet/lychee-picker.png'});await page.locator('#catalog-search').fill('');
  await page.locator('#catalog-search').fill('watermelon');
  assert.equal(await page.locator('#kind button:visible').count(),4);
  await page.locator('#kind button[data-asset-id="stem:watermelon"]').click();
  assert.equal(await page.locator('#blooms use[href="#scene-watermelon-art"]').count(),1);
  assert.equal(await page.locator('#stems use[href="#scene-watermelon-rear-mount-0"]').count(),1);
  await page.locator('#preview').screenshot({path:'artifacts/bouquet/watermelon-in-bouquet.png'});
  await page.locator('#kind button[data-asset-id="stem:watermelon"]').screenshot({path:'artifacts/bouquet/watermelon-picker.png'});
  for(const id of ['watermelonHalf','watermelonQuarter','watermelonWhole']){await page.locator('#kind button[data-asset-id="stem:'+id+'"]').click();assert.equal(await page.locator('#blooms use[href="#scene-'+id+'-art"]').count(),1);assert.equal(await page.locator('#stems use[href="#scene-'+id+'-rear-mount-0"]').count(),1);await page.locator('#kind button[data-asset-id="stem:'+id+'"]').screenshot({path:'artifacts/bouquet/'+id+'-picker.png'});}
  await page.locator('#catalog-search').fill('');
  await page.selectOption('#catalog-category','3D flowers');assert.equal(await page.locator('#kind button:visible').count(),60);await page.locator('#kind').screenshot({path:'artifacts/bouquet/relief-flower-picker.png'});await page.locator('#kind button[data-kind="reliefRose"]').click();await page.locator('#preview').screenshot({path:'artifacts/bouquet/relief-flower-in-bouquet.png'});
  await page.selectOption('#catalog-category','3D greenery');assert.equal(await page.locator('#kind button:visible').count(),20);await page.locator('#kind').screenshot({path:'artifacts/bouquet/relief-greenery-picker.png'});
  await page.selectOption('#catalog-category','3D accessories');assert.equal(await page.locator('#kind button:visible').count(),13);await page.locator('#kind').screenshot({path:'artifacts/bouquet/relief-accessories-picker.png'});
  await page.selectOption('#catalog-category','3D assets');assert.equal(await page.locator('#kind button:visible').count(),93);
  await page.selectOption('#catalog-category','Accessories');
  await page.locator('#kind').screenshot({path:'artifacts/bouquet/accessory-picker.png'});
  const reliefGroups=Object.entries(catalog).filter(([,a])=>a.category.startsWith('3D'));
  for(let i=0;i<reliefGroups.length;i+=15){
    const entries=reliefGroups.slice(i,i+15);await page.evaluate(async entries=>{const {assetMarkup}=await import('/bouquet/catalog-art.js');document.getElementById('relief-sheet')?.remove();const sheet=document.createElement('div');sheet.id='relief-sheet';sheet.style.cssText='position:fixed;inset:0 auto auto 0;z-index:99999;background:#f4ead5;width:900px;padding:12px;display:grid;grid-template-columns:repeat(5,1fr);gap:8px;color:#393126;font:14px Georgia';for(const [id,a] of entries){const cell=document.createElement('div');cell.style.cssText='text-align:center;background:#f8efde;padding:5px';cell.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-76 -85 152 165" width="160" height="170">'+assetMarkup(id,{key:'sheet-'+id})+'<use href="#sheet-'+id+'-art"/></svg>';const label=document.createElement('div');label.textContent=a.name;cell.append(label);sheet.append(cell);}document.body.append(sheet);},entries);await page.locator('#relief-sheet').screenshot({path:'artifacts/bouquet/relief-sheet-'+(i/15+1)+'.png'});await page.locator('#relief-sheet').evaluate(n=>n.remove());
  }
  const downloading=page.waitForEvent('download',{timeout:30000});
  await page.click('[data-export="png"]');
  const download=await downloading;
  assert.match(download.suggestedFilename(),/\.png$/);
  await download.saveAs('artifacts/bouquet/export.png');
  const png=await readFile('artifacts/bouquet/export.png');
  assert.equal(png.subarray(1,4).toString(),'PNG');
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
