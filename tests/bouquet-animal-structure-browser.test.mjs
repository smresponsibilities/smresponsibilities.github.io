import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import {woodlandArt,woodlandSpecies} from '../public/bouquet/living-woodland-art.js';
const prior=await import(pathToFileURL(resolve('.animal-before/public/bouquet/living-woodland-art.js')).href);
const out='artifacts/bouquet/woodland-structure';
test('geometry-only silhouettes differ from immediate previous candidate, not just pigment',{timeout:120000},async()=>{
 await mkdir(out,{recursive:true});const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1500,height:1260}});
 const data=woodlandSpecies.map(kind=>({kind,before:prior.woodlandArt(kind,'before-'+kind),after:woodlandArt(kind,'after-'+kind)}));
 const records=[];
 for(const a of data){const contours=svg=>[...svg.matchAll(/<clipPath[^>]+><path d="([^"]+)"/g)].map(m=>m[1]);const old=contours(a.before),fresh=contours(a.after),changed=fresh.filter(d=>!old.includes(d)).length;assert.ok(changed/fresh.length>=.8,a.kind+' did not redraw anatomical outlines');records.push({kind:a.kind,previousContours:old.length,newContours:fresh.length,newGeometry:changed});}
 const metrics=await page.evaluate(async data=>{
  const ns='http://www.w3.org/2000/svg',width=380,height=320;
  async function mask(markup){
   const svg=document.createElementNS(ns,'svg');svg.setAttribute('xmlns',ns);svg.setAttribute('viewBox','-95 -100 190 160');svg.setAttribute('width',width);svg.setAttribute('height',height);svg.innerHTML=markup;
   // Remove clipped pigment strokes, not the original material contour. Remove
   // all color, opacity and gradient effects; preserve visible geometric lines.
   for(const g of svg.querySelectorAll('g[clip-path]'))g.remove();
   for(const node of svg.querySelectorAll('g, path, ellipse, circle')){if(node.closest('defs'))continue;node.removeAttribute('opacity');node.removeAttribute('fill-opacity');node.removeAttribute('stroke-opacity');if(node.hasAttribute('fill')&&node.getAttribute('fill')!=='none')node.setAttribute('fill','#222222');if(node.hasAttribute('stroke')&&node.getAttribute('stroke')!=='none')node.setAttribute('stroke','#222222');}
   const xml=new XMLSerializer().serializeToString(svg),url=URL.createObjectURL(new Blob([xml],{type:'image/svg+xml'}));try{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=width;c.height=height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,width,height);return {pixels:ctx.getImageData(0,0,width,height).data,url:c.toDataURL()};}finally{URL.revokeObjectURL(url);}
  }
  document.body.innerHTML='<style>body{margin:0;padding:12px;background:#f5efe1;color:#292720;font:15px system-ui}main{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}section{border:1px solid #c6bcaa;padding:6px}h2{margin:0 0 3px;font:600 16px Georgia}figure{margin:0;text-align:center}img,svg{display:block;width:100%;height:125px}figcaption{font-size:12px}</style><h1>Woodland structural redraw — previous vs current, all pigments removed</h1><main></main>';
  const result=[];
  for(const a of data){const b=await mask(a.before),n=await mask(a.after);let union=0,diff=0,oldArea=0,newArea=0;for(let i=3;i<b.pixels.length;i+=4){const x=b.pixels[i]>=128,y=n.pixels[i]>=128;if(x||y)union++;if(x!==y)diff++;oldArea+=Number(x);newArea+=Number(y);}
   const sec=document.createElement('section');sec.innerHTML='<h2>'+a.kind+'</h2><figure><img src="'+b.url+'"><figcaption>Previous</figcaption></figure><figure><img src="'+n.url+'"><figcaption>New</figcaption></figure><p>Changed footprint: '+(100*diff/union).toFixed(1)+'%</p>';document.querySelector('main').append(sec);result.push({kind:a.kind,oldArea,newArea,union,difference:diff/union});
  }return result;
 },data);
 for(const m of metrics){assert.ok(m.oldArea>500&&m.newArea>500,m.kind+' empty silhouette');assert.ok(m.difference>.06,m.kind+' insufficient silhouette change');Object.assign(records.find(x=>x.kind===m.kind),m);}
 await page.screenshot({path:out+'/geometry-only.png',fullPage:true});
 const colored=data.map(a=>'<section><h2>'+a.kind+'</h2><figure><svg viewBox="-95 -100 190 160">'+a.before+'</svg><figcaption>Previous</figcaption></figure><figure><svg viewBox="-95 -100 190 160">'+a.after+'</svg><figcaption>New</figcaption></figure></section>').join('');
 await page.evaluate(colored=>{document.querySelector('h1').textContent='Woodland structural redraw — actual SVG artwork';document.querySelector('main').innerHTML=colored;},colored);
 await page.screenshot({path:out+'/colored-before-after.png',fullPage:true});await writeFile(out+'/geometry-measurements.json',JSON.stringify(records,null,2));
 }finally{await browser.close();}
});
