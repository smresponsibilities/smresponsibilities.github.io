import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';
import * as after from '../public/bouquet/living-creatures.js';
const out='artifacts/bouquet/creature-art-comparison';
const before=await import(pathToFileURL(resolve('.audit-baseline/public/bouquet/living-creatures.js')).href);
const kinds=[...after.woodlandSpecies,...after.gardenSpecies,...after.species,'firefly'];
const hooks=svg=>[...svg.matchAll(/data-(?:woodland-part|origin|wing|hind-wing|shell|halo|lantern|snail-foot|tentacle|pedal-wave)="[^"]*"/g)].map(m=>m[0]).sort();
test('all 27 creature SVGs changed without deleting rig hooks; real enlarged comparisons',{timeout:180000},async()=>{
 await mkdir(out,{recursive:true});assert.equal(kinds.length,27);assert.equal(new Set(kinds).size,27);
 const records=[];
 for(const kind of kinds){
  const original=before.creatureArt(kind,'same'),candidate=after.creatureArt(kind,'same');
  assert.notEqual(candidate,original,kind+' artwork unchanged');
  if(after.woodlandSpecies.includes(kind)){
   const roles=svg=>[...svg.matchAll(/data-woodland-part="([^"]+)"/g)].map(m=>m[1]);
   const beforeRoles=roles(original),afterRoles=roles(candidate);
   for(const role of new Set(beforeRoles))assert.ok(afterRoles.filter(r=>r===role).length>=beforeRoles.filter(r=>r===role).length,kind+' lost '+role);
   for(const m of candidate.matchAll(/data-origin="([^"]+)"/g)){const coords=m[1].split(' ').map(Number);assert.equal(coords.length,2);assert.ok(coords.every(v=>Number.isFinite(v)&&Math.abs(v)<=100),kind+' invalid pivot');}
   if(kind==='fawn')assert.equal(afterRoles.filter(r=>r==='feet').length,4);
  }else assert.deepEqual(hooks(candidate),hooks(original),kind+' animation hooks changed');
  assert.equal(candidate,after.creatureArt(kind,'same'));
  assert.ok(!/<(?:image|script|foreignObject)\b|NaN|Infinity|undefined|https?:/.test(candidate),kind);
  const ids=[...candidate.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,kind+' duplicate ids');
  for(const m of candidate.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(m[1])||after.creatureDefs.includes('id="'+m[1]+'"'),kind+' broken SVG reference');
  records.push({kind,beforeBytes:original.length,afterBytes:candidate.length,hookCount:hooks(candidate).length});
 }
 let browser;try{
 browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1500,height:1060},deviceScaleFactor:1});
 for(const [background,fill] of [['ivory','#f5efe1'],['forest','#243b30'],['white','#ffffff']]){
  for(let first=0;first<kinds.length;first+=9){
   const items=kinds.slice(first,first+9);
   const cell=(kind,version,i)=>{const a=version==='Before'?before:after,key=background+'-'+first+'-'+i+'-'+version;return '<figure><svg viewBox="-85 -85 170 155" xmlns="http://www.w3.org/2000/svg" data-kind="'+kind+'" data-version="'+version+'"><g class="art">'+a.creatureArt(kind,key)+'</g></svg><figcaption>'+version+'</figcaption></figure>';};
   const html='<!doctype html><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;padding:16px;background:'+fill+';font:14px system-ui;color:'+(background==='forest'?'#fff2d8':'#4d3c30')+'}main{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}section{border:1px solid #9b8b6760;padding:8px;border-radius:8px}h2{margin:0 0 5px;font:600 16px Georgia,serif}article{display:flex;gap:4px}figure{flex:1;margin:0;text-align:center}svg{display:block;width:100%;height:205px}figcaption{padding:4px}h1{margin:0 0 12px;font:600 24px Georgia,serif}</style><svg style="position:absolute;width:0;height:0" xmlns="http://www.w3.org/2000/svg"><defs>'+after.creatureDefs+'</defs></svg><h1>Creature artwork · '+background+' · '+(first+1)+'–'+(first+items.length)+'</h1><main>'+items.map((k,i)=>'<section><h2>'+k+'</h2><article>'+cell(k,'Before',i)+cell(k,'After',i)+'</article></section>').join('')+'</main>';
   await page.setContent(html);
   const bounds=await page.evaluate(()=>{const result=[];for(const section of document.querySelectorAll('main section')){const pair=[...section.querySelectorAll('svg')];for(const svg of pair){const halo=svg.querySelector('[data-halo]');if(halo)halo.setAttribute('opacity','.6');const lantern=svg.querySelector('[data-lantern]');if(lantern)lantern.setAttribute('opacity','.9');}
    const bs=pair.map(svg=>svg.querySelector('.art').getBBox());const x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y)),x2=Math.max(...bs.map(b=>b.x+b.width)),y2=Math.max(...bs.map(b=>b.y+b.height)),pad=Math.max(x2-x,y2-y)*.07;
    const view=[x-pad,y-pad,x2-x+2*pad,y2-y+2*pad].join(' ');for(const svg of pair)svg.setAttribute('viewBox',view);
    result.push({kind:pair[0].dataset.kind,before:[bs[0].x,bs[0].y,bs[0].width,bs[0].height],after:[bs[1].x,bs[1].y,bs[1].width,bs[1].height]});}return result;});
   for(const v of bounds){assert.ok(v.before[2]>0&&v.before[3]>0&&v.after[2]>0&&v.after[3]>0,v.kind);if(background==='ivory')Object.assign(records.find(r=>r.kind===v.kind),{beforeBounds:v.before,afterBounds:v.after});}
   await page.screenshot({path:out+'/'+background+'-'+(first/9+1)+'.png',fullPage:true});
  }
 }
 }finally{await browser?.close();}
 await writeFile(out+'/measurements.json',JSON.stringify(records,null,2));
});
