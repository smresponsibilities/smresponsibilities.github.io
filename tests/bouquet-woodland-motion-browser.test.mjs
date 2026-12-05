import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {woodlandArt,woodlandSpecies} from '../public/bouquet/living-woodland-art.js';
import {woodlandMotion,woodlandPartAngles} from '../public/bouquet/living-motion.js';
const out='artifacts/bouquet/woodland-benchmark';
const N=12;
test('render 120 woodland animation samples at common scale, validate actual SVG limb transforms',{timeout:120000},async()=>{
 await mkdir(out,{recursive:true});const rows=woodlandSpecies.map(kind=>{
 const rest=woodlandMotion(kind,0,0,'resting');
 const frames=Array.from({length:N},(_,i)=>{const phase=i/N,pose=woodlandMotion(kind,phase,0),art=woodlandArt(kind,kind+'-'+i);
 const roles=[...art.matchAll(/data-woodland-part="([^"]+)"/g)].map(m=>m[1]);
 const angles=woodlandPartAngles(kind,phase,0,pose,roles);
 return {phase,art,roles,angles,pose,rest};});
 return {kind,frames};});
 const browser=await chromium.launch({headless:true});try{
 const page=await browser.newPage({viewport:{width:1900,height:1620},deviceScaleFactor:1});
 const measurements=await page.evaluate(rows=>{
 document.body.innerHTML='<style>*{box-sizing:border-box}body{margin:0;padding:14px;background:#f5efe1;color:#3e342b;font:13px system-ui}h1{font:600 24px Georgia;margin:0 0 10px}section{display:grid;grid-template-columns:94px repeat(12,minmax(0,1fr));gap:3px;border-top:1px solid #c6bcaa;align-items:center}h2{font:600 15px Georgia}figure{margin:0;text-align:center}svg{display:block;width:100%;height:120px}figcaption{font-size:10px}</style><h1>Woodland animation · 12 equal phases · common coordinates</h1>';
 const report=[];
 for(const row of rows){const section=document.createElement('section');const h=document.createElement('h2');h.textContent=row.kind;section.append(h);document.body.append(section);
  for(const frame of row.frames){const figure=document.createElement('figure');figure.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-110 -110 220 175"><path d="M-110 42H110" stroke="#ad9e88" stroke-dasharray="2 3" stroke-width=".6"/><g class="animal">'+frame.art+'</g></svg><figcaption>'+frame.phase.toFixed(2)+' · '+frame.pose.stage+'</figcaption>';section.append(figure);const art=figure.querySelector('.animal'),p=frame.pose;
   art.setAttribute('transform','translate('+(p.x-frame.rest.x)+' '+(p.y-frame.rest.y)+') rotate('+p.tilt+') translate(0 42) scale('+p.facingScale+' '+p.stretch+') translate(0 -42)');
   const parts=[...art.querySelectorAll('[data-woodland-part]')];if(parts.length!==frame.roles.length)throw Error('lost rig');
   parts.forEach((part,i)=>part.setAttribute('transform','rotate('+frame.angles[i]+' '+part.dataset.origin+')'));
   const boxes=parts.map(part=>{const b=part.getBBox();return [b.x,b.y,b.width,b.height];});
   if(boxes.some(b=>!b.every(Number.isFinite)||b[2]<=0||b[3]<=0))throw Error('empty rig '+row.kind);
   report.push({kind:row.kind,phase:frame.phase,stage:p.stage,angles:frame.angles,roles:frame.roles,boxes});
  }
 }
 return report;},rows);
 assert.equal(measurements.length,120);
 for(const kind of woodlandSpecies){const v=measurements.filter(x=>x.kind===kind);assert.ok(new Set(v.map(x=>JSON.stringify(x.angles))).size>1,kind+' static rig');}
 await page.screenshot({path:out+'/motion-phases.png',fullPage:true});
 await writeFile(out+'/motion-measurements.json',JSON.stringify(measurements,null,2));
 }finally{await browser.close();}
});
