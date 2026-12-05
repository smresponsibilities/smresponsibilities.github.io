import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {chromium} from 'playwright-core';
import {woodlandArt,woodlandSpecies} from '../public/bouquet/living-woodland-art.js';
const prev=await import(pathToFileURL(resolve('.benchmark-prior/public/bouquet/living-woodland-art.js')).href);
const out='artifacts/bouquet/woodland-benchmark',fixture='tests/fixtures/bouquet-vector-benchmark';
const map={bunny:'rabbit',lopBunny:'rabbit',squirrel:'chipmunk',hedgehog:'hedgehog',dormouse:'mouse',robin:'bird',fawn:'deer',fox:'fox',frog:'frog',duckling:'duck'};
const commons=(name)=>{const filename=name.replaceAll(' ','_'),hash=createHash('md5').update(filename).digest('hex');return 'https://upload.wikimedia.org/wikipedia/commons/'+hash[0]+'/'+hash.slice(0,2)+'/'+encodeURIComponent(filename);};
const scientific={
 bunny:{url:'https://upload.wikimedia.org/wikipedia/commons/0/01/Rabbit_%28NIH_BioArt_755_-_792068%29.svg',sha1:'5163a16174f5fa2b8e5c3a8478c98de4f7da0182',credit:'Ryan Kissinger / NIAID BioArt 755 (public domain)'},
 squirrel:{url:'https://upload.wikimedia.org/wikipedia/commons/f/f6/Squirrel_%28NIH_BioArt_500%29.svg',sha1:'b9208ab73b279783fb9224020142f9dd62fe8e87',credit:'Ryan Kissinger / NIAID BioArt 500 (public domain)'}
};
Object.assign(scientific,{dormouse:{url:commons('Lab Mouse (NIH BioArt 279 - 631466).svg'),credit:'Ryan Kissinger / NIAID lab mouse (analogue, public domain)'},fawn:{url:commons('White Tailed Deer (NIH BioArt 547 - 637054).svg'),credit:'Ryan Kissinger / NIAID adult deer (public domain)'},fox:{url:commons('Fox Silhouette (NIH BioArt 164 - 629964).svg'),credit:'Ryan Kissinger / NIAID fox silhouette (public domain)'},duckling:{url:commons('Duck Silhouette (NIH BioArt 135 - 629482).svg'),credit:'Ryan Kissinger / NIAID adult duck silhouette (public domain)'}});
const wrap=markup=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -102 200 165" width="400" height="330">'+markup+'</svg>';
function shuffle(items,seed){for(let i=items.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[items[i],items[j]]=[items[j],items[i]];}return items;}
test('randomized unlabeled benchmark against actual external 2D SVG vectors at equal visible size',{timeout:120000},async()=>{
 await mkdir(out,{recursive:true});
 const unavailable=[],refs={};
 for(const [k,v] of Object.entries(scientific)){try{const res=await fetch(v.url,{headers:{'User-Agent':'BouquetStudioBenchmark/1.0 (public-domain vector review)'},signal:AbortSignal.timeout(8000)});if(!res.ok)throw Error('HTTP '+res.status);const bytes=Buffer.from(await res.arrayBuffer());const sha1=createHash('sha1').update(bytes).digest('hex'),svg=bytes.toString('utf8');if(bytes.length>250000||!/<svg\b/.test(svg)||(v.sha1&&sha1!==v.sha1)||/<script\b|<foreignObject\b|<image\b/i.test(svg))throw Error('invalid vector or source checksum mismatch');refs[k]={svg,credit:v.credit,sha1};}catch(e){unavailable.push({kind:k,reason:e.message});}}
 const key={},rows=[];
 for(const [i,kind] of woodlandSpecies.entries()){
  const external=await readFile(fixture+'/'+map[kind]+'.svg','utf8');
  const noto=await readFile(fixture+'/noto/'+map[kind]+'.svg','utf8');
  const entries=[{source:'prior',svg:wrap(prev.woodlandArt(kind,'prior-'+kind))},{source:'candidate',svg:wrap(woodlandArt(kind,'candidate-'+kind))},{source:'Microsoft Fluent flat / '+map[kind],svg:external},{source:'Google Noto 2D / '+map[kind],svg:noto}];
  if(refs[kind])entries.push({source:refs[kind].credit,svg:refs[kind].svg});
  shuffle(entries,0x78da92c1+i*112349);key[kind]=Object.fromEntries(entries.map((v,j)=>[String.fromCharCode(65+j),v.source]));
  rows.push({kind,entries:entries.map((v,j)=>({label:String.fromCharCode(65+j),uri:'data:image/svg+xml;base64,'+Buffer.from(v.svg).toString('base64')}))});
 }
 const browser=await chromium.launch({headless:true});try{
  const page=await browser.newPage({viewport:{width:1840,height:1340},deviceScaleFactor:1});
  await page.evaluate(async rows=>{
   document.body.innerHTML='<style>*{box-sizing:border-box}body{margin:0;background:#f7f0e4;color:#332c27;font:16px Georgia,serif;padding:18px}h1{font:600 26px Georgia;margin:0 0 14px}main{display:grid;grid-template-columns:1fr 1fr;gap:12px}section{border:1px solid #c9bcaa;padding:10px;min-width:0}h2{font-size:18px;margin:0 0 8px}.samples{display:flex;align-items:center;gap:5px}figure{flex:1;min-width:0;text-align:center;margin:0}canvas{display:block;margin:auto;width:160px;max-width:100%;height:auto}figcaption{margin-top:2px}</style><h1>Woodland SVG visual benchmark · source-hidden A/B/C/D/E</h1><main></main>';
   for(const row of rows){const sec=document.createElement('section');const h=document.createElement('h2');h.textContent=row.kind;sec.append(h);const samples=document.createElement('div');samples.className='samples';sec.append(samples);document.querySelector('main').append(sec);
    for(const entry of row.entries){const img=new Image();img.src=entry.uri;await img.decode();const work=document.createElement('canvas');work.width=work.height=512;const wc=work.getContext('2d');const ratio=Math.min(512/img.naturalWidth,512/img.naturalHeight),w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;wc.drawImage(img,(512-w)/2,(512-h)/2,w,h);
     const pixels=wc.getImageData(0,0,512,512).data;let minX=512,minY=512,maxX=-1,maxY=-1;for(let y=0;y<512;y++)for(let x=0;x<512;x++)if(pixels[(y*512+x)*4+3]>=30){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
     if(maxX<minX||maxY<minY)throw Error('Empty vector '+row.kind+' '+entry.label);
     const sw=maxX-minX+1,sh=maxY-minY+1,scale=Math.min(144/sw,144/sh),fig=document.createElement('figure'),canvas=document.createElement('canvas');canvas.width=canvas.height=160;const ctx=canvas.getContext('2d');ctx.drawImage(work,minX,minY,sw,sh,(160-sw*scale)/2,(160-sh*scale)/2,sw*scale,sh*scale);fig.append(canvas);const cap=document.createElement('figcaption');cap.textContent=entry.label;fig.append(cap);samples.append(fig);}
   }
  },rows);
  const large=await page.screenshot({path:out+'/review-160.png',fullPage:true});
  const actual=await page.evaluate(()=>{document.body.style.background='#273c32';document.body.style.color='#f6e8cf';for(const canvas of document.querySelectorAll('canvas')){canvas.style.width='64px';canvas.style.height='64px';canvas.style.maxWidth='64px';}for(const f of document.querySelectorAll('figure'))f.style.flex='0 0 70px';for(const s of document.querySelectorAll('.samples'))s.style.justifyContent='center';for(const sec of document.querySelectorAll('section'))sec.style.borderColor='#617566';return {background:getComputedStyle(document.body).backgroundColor,width:document.querySelector('canvas').getBoundingClientRect().width};});
  assert.equal(actual.background,'rgb(39, 60, 50)');assert.equal(actual.width,64);
  const small=await page.screenshot({path:out+'/review-64-forest.png',fullPage:true});assert.notDeepEqual(small,large,'small forest screenshot equals large ivory screenshot');
  await page.evaluate(()=>{document.body.style.background='#f7f0e4';document.body.style.color='#332c27';for(const sec of document.querySelectorAll('section'))sec.style.borderColor='#c9bcaa';for(const canvas of document.querySelectorAll('canvas')){canvas.style.width='110px';canvas.style.height='110px';canvas.style.maxWidth='110px';const ctx=canvas.getContext('2d'),data=ctx.getImageData(0,0,160,160);for(let i=0;i<data.data.length;i+=4){data.data[i]=data.data[i+1]=data.data[i+2]=34;}ctx.putImageData(data,0,0);}for(const f of document.querySelectorAll('figure'))f.style.flex='0 0 116px';document.querySelector('h1').textContent='Woodland SVG silhouette benchmark · source-hidden';});await page.screenshot({path:out+'/review-silhouette.png',fullPage:true});
 }finally{await browser.close();}
 await writeFile(out+'/key.json',JSON.stringify({mapping:key,scientificReferencesUnavailable:unavailable,referenceDigests:Object.fromEntries(Object.entries(refs).map(([k,v])=>[k,v.sha1])),limitations:'Source-hidden self-review, not independent; some flat references are analogous species or different pose. Scientific reference is optional and checksummed.'},null,2));
});
