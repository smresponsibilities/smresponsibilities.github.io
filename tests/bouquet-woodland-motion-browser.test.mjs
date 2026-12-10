import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {woodlandArt,woodlandSpecies} from '../public/bouquet/living-woodland-art.js';
import {woodlandMotion,woodlandPartAngles,woodlandPartTransforms} from '../public/bouquet/living-motion.js';
const out='artifacts/bouquet/woodland-benchmark';
const N=12;
test('render 120 woodland animation samples at common scale, validate actual SVG limb transforms',{timeout:120000},async()=>{
 await mkdir(out,{recursive:true});const rows=woodlandSpecies.map(kind=>{
 const rest=woodlandMotion(kind,0,0,'resting');
 const frames=Array.from({length:N},(_,i)=>{const phase=i/N,pose=woodlandMotion(kind,phase,0),art=woodlandArt(kind,kind+'-'+i);
 const roles=[...art.matchAll(/data-woodland-part="([^"]+)"/g)].map(m=>m[1]);
 const angles=woodlandPartAngles(kind,phase,0,pose,roles);
 const parts=[...art.matchAll(/data-woodland-part="([^"]+)" data-origin="([^"]+)"/g)].map(m=>({role:m[1],origin:m[2]}));const transforms=woodlandPartTransforms(kind,phase,0,pose,parts,1);return {phase,art,roles,angles,pose,rest,transforms};});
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
   parts.forEach((part,i)=>part.setAttribute('transform',frame.transforms[i].transform));
   const boxes=parts.map(part=>{const b=part.getBBox();return [b.x,b.y,b.width,b.height];});
   if(boxes.some(b=>!b.every(Number.isFinite)||b[2]<=0||b[3]<=0))throw Error('empty rig '+row.kind);
   const footAxes=[...art.querySelectorAll('[data-foot-axis="forward"]')].map(path=>{
    const inv=art.getCTM().inverse(),matrix=inv.multiply(path.getCTM()),start=path.getPointAtLength(0).matrixTransform(matrix),end=path.getPointAtLength(path.getTotalLength()).matrixTransform(matrix);
    return end.x-start.x;
   });
   if(footAxes.some(dx=>!Number.isFinite(dx)||dx>=0))throw Error('reversed foot after rig transform: '+row.kind+' phase '+frame.phase+' '+footAxes.join(','));
   const contacts=frame.transforms.flatMap((v,i)=>{if(!v.contact)return [];const q=v.contact,pt=new DOMPoint(...q.contact).matrixTransform(art.getCTM().inverse().multiply(parts[i].getCTM()));return [{limited:q.limited,swing:q.swing,x:pt.x,y:pt.y}];});report.push({kind:row.kind,phase:frame.phase,stage:p.stage,angles:frame.angles,roles:frame.roles,boxes,footAxes,contacts});
  }
 }
 return report;},rows);
 assert.equal(measurements.length,120);
 const axisCounts={hedgehog:6,dormouse:12,frog:18,fawn:4,duckling:6};for(const v of measurements)assert.equal(v.footAxes.length,axisCounts[v.kind]||0,v.kind);
 for(const kind of woodlandSpecies){const v=measurements.filter(x=>x.kind===kind);assert.ok(new Set(v.map(x=>JSON.stringify(x.angles))).size>1,kind+' static rig');}
 await page.screenshot({path:out+'/motion-phases.png',fullPage:true});
 await page.evaluate(()=>{const focus=new Set(['hedgehog','dormouse','frog','fox','fawn','duckling']);for(const section of document.querySelectorAll('section')){if(!focus.has(section.querySelector('h2').textContent)){section.remove();continue;}for(const [i,figure] of [...section.querySelectorAll('figure')].entries())if(![0,3,6,9].includes(i))figure.remove();section.style.gridTemplateColumns='120px repeat(4,minmax(0,1fr))';for(const svg of section.querySelectorAll('svg'))svg.style.height='240px';}document.querySelector('h1').textContent='Corrected limb silhouettes · four phases per animal';});
 await page.screenshot({path:out+'/foot-direction-enlarged.png',fullPage:true});
 await writeFile(out+'/motion-measurements.json',JSON.stringify(measurements,null,2));
 }finally{await browser.close();}
});
