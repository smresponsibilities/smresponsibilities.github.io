import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {execFileSync} from 'node:child_process';
import {chromium} from 'playwright-core';

const root=resolve('public');
const sheets='artifacts/bouquet-blind/sheets';
const keys='artifacts/bouquet-blind/key';
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.gif':'image/gif'};
const expected=285;

// This evidence job is intentionally independent of the release regression job.
// The PNGs expose only random opaque numbers. The inventory and mapping are
// uploaded separately. Assess every image before opening the mapping artifact.
test('all 285 runtime catalog identities in anonymous six-condition browser sheets',{timeout:540000},async()=>{
 await mkdir(sheets,{recursive:true});await mkdir(keys,{recursive:true});
 const server=createServer(async(req,res)=>{
  try{
   const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');
   const path=resolve(root,rel.endsWith('/')?rel+'index.html':rel);
   if(!path.startsWith(root+sep))throw Error('outside root');
   res.writeHead(200,{'Content-Type':mime[extname(path)]||'application/octet-stream'});
   res.end(await readFile(path));
  }catch{if(!res.headersSent)res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:1440,height:1050},deviceScaleFactor:1,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/bouquet/');
  await page.waitForFunction(n=>document.querySelectorAll('#kind button[data-asset-id]').length===n,expected);
  await page.selectOption('#catalog-category','All');await page.locator('#catalog-search').fill('');
  const inventory=await page.locator('#kind button[data-asset-id]').evaluateAll(nodes=>nodes.map(n=>({...n.dataset})));
  assert.equal(inventory.length,expected);
  assert.equal(new Set(inventory.map(a=>a.assetId)).size,expected);
  assert.deepEqual(inventory.map(a=>a.assetId),inventory.map(a=>a.assetType+':'+a.kind));
  assert.equal(inventory.filter(a=>a.assetType==='stem').length,244);
  assert.equal(inventory.filter(a=>a.assetType==='creature').length,27);
  assert.equal(inventory.filter(a=>a.assetType==='ornament').length,14);
  const checkout=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const prHead=process.env.BOUQUET_PR_HEAD||checkout;
  const rank=id=>createHash('sha256').update(prHead+'|blind-v1|'+id).digest('hex');
  const shuffled=[...inventory].sort((a,b)=>rank(a.assetId).localeCompare(rank(b.assetId))).map((a,i)=>({...a,blindId:'A'+String(i+1).padStart(3,'0')}));
  await writeFile(keys+'/mapping.json',JSON.stringify(shuffled,null,2));
  await writeFile(keys+'/manifest.json',JSON.stringify({checkout,prHead,browser:browser.version(),count:expected,conditions:['ivory','forest','transparent'].flatMap(background=>['thumbnail','enlarged'].map(size=>({background,size})))},null,2));
  // Materialize the real production thumbnails; never substitute generated
  // approximations or skip tiles that have not yet been mounted.
  for(const a of inventory){
   const tile=page.locator('#kind button[data-asset-id="'+a.assetId+'"]');
   const art=tile.locator('svg');
   if(!await art.evaluate(s=>!!s.querySelector(':scope > :not(defs)'))){
    await tile.scrollIntoViewIfNeeded();
    await page.waitForFunction(id=>[...document.querySelectorAll('#kind button[data-asset-id]')].find(n=>n.dataset.assetId===id)?.querySelector('svg > :not(defs)'),a.assetId);
   }
  }
  const metrics=[];
  const batchSize=24;
  for(const [background,color] of [['ivory','#f8efde'],['forest','#173729'],['transparent','transparent']]){
   for(const [size,px] of [['thumbnail',72],['enlarged',190]]){
    for(let offset=0;offset<shuffled.length;offset+=batchSize){
     const batch=shuffled.slice(offset,offset+batchSize).map(({assetId,blindId})=>({assetId,blindId}));
     const bounds=await page.evaluate(async({batch,color,px})=>{
      document.querySelector('#blind-sheet')?.remove();
      document.documentElement.style.background='transparent';document.body.style.background='transparent';
      for(const node of document.body.children)if(node.tagName!=='SCRIPT')node.style.opacity='0';
      const sheet=document.createElement('section');sheet.id='blind-sheet';
      sheet.style.cssText='position:fixed;top:0;left:0;z-index:2147483647;display:grid;grid-template-columns:repeat(6,'+(px+18)+'px);gap:8px;padding:12px;background:'+color+';color:'+(color==='#173729'?'#f8efde':'#30291e')+';font:14px Georgia;text-align:center;opacity:1;pointer-events:none';
      document.body.append(sheet);
      const tiles=new Map([...document.querySelectorAll('#kind button[data-asset-id]')].map(n=>[n.dataset.assetId,n]));
      const records=[];
      for(const a of batch){
       const original=tiles.get(a.assetId).querySelector('svg');
       const image=original.cloneNode(true);
       // Isolate definitions contained inside this tile. References to
       // shared production SVG definitions remain intact.
       const ids=new Map([...image.querySelectorAll('[id]')].map(n=>[n.id,'blind-'+a.blindId+'-'+n.id]));
       for(const node of [image,...image.querySelectorAll('*')]){
        for(const attr of [...node.attributes]){
         let value=attr.value;
         if(attr.name==='id'&&ids.has(value))value=ids.get(value);
         else{
          if((attr.localName==='href')&&value.startsWith('#')&&ids.has(value.slice(1)))value='#'+ids.get(value.slice(1));
          value=value.replace(/url\(#([^)]*)\)/g,(match,id)=>ids.has(id)?'url(#'+ids.get(id)+')':match);
         }
         if(value!==attr.value)node.setAttributeNS(attr.namespaceURI,attr.name,value);
        }
       }
       image.setAttribute('width',String(px));image.setAttribute('height',String(px));image.style.cssText='display:block;margin:auto;width:'+px+'px;height:'+px+'px;overflow:visible';
       const cell=document.createElement('div');cell.append(image);
       const label=document.createElement('div');label.textContent=a.blindId;cell.append(label);sheet.append(cell);
       const b=image.getBBox();
       if(![b.x,b.y,b.width,b.height].every(Number.isFinite)||b.width<=0||b.height<=0)throw Error('Invalid artwork bounds '+a.blindId);
       if(px>100){const pad=Math.max(b.width,b.height)*.08;image.setAttribute('viewBox',[b.x-pad,b.y-pad,b.width+2*pad,b.height+2*pad].join(' '));}
       records.push({blindId:a.blindId,bounds:[b.x,b.y,b.width,b.height]});
      }
      await document.fonts.ready;
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return records;
     },{batch,color,px});
     assert.equal(bounds.length,batch.length);
     const name=background+'-'+size+'-'+String(offset/batchSize+1).padStart(2,'0');
     await page.locator('#blind-sheet').screenshot({path:sheets+'/'+name+'.png',omitBackground:true});
     metrics.push({name,bounds});
    }
   }
  }
  assert.equal(metrics.length,Math.ceil(expected/batchSize)*6);
  assert.equal(metrics.flatMap(s=>s.bounds).length,expected*6);
  await writeFile(keys+'/coverage.json',JSON.stringify(metrics,null,2));
  assert.deepEqual(errors,[]);
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
