import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeConfig,evaluateScene,windPose,flowerWind,creaturePlacement,presets,species,gardenSpecies,woodlandSpecies,ornamentNames} from '../public/bouquet/living-scene.js';
import {creatureArt,creatureDefs} from '../public/bouquet/living-creatures.js';
test('eight species use individually authored fore/hind geometries with distinct pigmentation',()=>{
 assert.equal(species.length,8);
 const outlines=species.map(k=>creatureArt(k).match(/<path d="([^"]+)"/)[1]);
 assert.equal(new Set(outlines).size,8);
 for(const k of [...species,'firefly']){
  const svg=creatureArt(k);assert.ok(svg.length>1300,k);
  assert.equal((svg.match(/data-wing=/g)||[]).length,2);
  assert.ok(!/NaN|Infinity|undefined|<image|<script|https?:/.test(svg));
 }
 assert.ok(creatureDefs.includes('living-firefly-halo'));
});
test('all presets deterministically close their loop at phase 1 and remain finite',()=>{
 for(const preset of Object.keys(presets)){
  const c=normalizeConfig({preset,wind:1});
  assert.deepEqual(evaluateScene(c,0),evaluateScene(c,1));
  assert.deepEqual(evaluateScene(c,.25),evaluateScene(c,1.25));
  for(let i=0;i<120;i++){
   const s=evaluateScene(c,i/120);
   assert.deepEqual(s,evaluateScene(c,i/120));
   for(const a of s.creatures){assert.ok(Number.isFinite(a.x+a.y+a.angle+a.open));assert.ok(a.open>0&&a.open<=1);}
  }
 }
});
test('configuration fails safely for malformed shared state and bounds resource counts',()=>{
 const c=normalizeConfig({preset:'__proto__',types:['firefly','firefly','<svg>',null],count:100000,particles:100000,wind:NaN,duration:-1});
 assert.equal(c.preset,'vintage');assert.deepEqual(c.types,['firefly']);assert.equal(c.count,12);assert.equal(c.particles,24);assert.equal(c.wind,0);assert.equal(c.duration,4);
 assert.deepEqual(evaluateScene({...c,enabled:false},.5).creatures,[]);
 assert.equal(normalizeConfig(null).preset,'vintage');
});
test('wind keeps tie fixed and maintains exact bloom-to-stalk joint',()=>{
 const base=[130,220,30,.8],theta=base[2]*Math.PI/180;
 const joint=[130-.8*76*Math.sin(theta),220+.8*76*Math.cos(theta)];
 const path=[...joint,120,300,230,440,238,492];
 for(let i=0;i<=100;i++){
  const v=windPose(base,path,i/100,1,43,1),[x,y,a,s]=v.base,rad=a*Math.PI/180;
  assert.ok(Math.hypot(v.path[0]-(x-s*76*Math.sin(rad)),v.path[1]-(y+s*76*Math.cos(rad)))<1e-9);
  assert.deepEqual(v.path.slice(-2),path.slice(-2));
 }
 assert.deepEqual(windPose(base,path,.4,0,43,1).path,path);
});
test('export uses shared SVG renderer and retains global adaptive palette',()=>{
 const source=readFileSync(new URL('../public/bouquet/export.js',import.meta.url),'utf8');
 assert.ok(source.includes('renderLivingScene(source.clone,phase,source.config)'));
 assert.ok(source.includes('gifPalette(samples)'));
 assert.ok(!source.includes('Export-only ambient motion'));
});

import {ornamentArt} from '../public/bouquet/living-ornaments.js';
test('garden anatomy and fourteen decorative studies are distinct and bounded',()=>{assert.equal(gardenSpecies.length,8);assert.equal(Object.keys(ornamentNames).length,14);const kinds=[...gardenSpecies,...species,'firefly'];assert.equal(normalizeConfig({types:kinds}).types.length,17);assert.equal(normalizeConfig({ornaments:Object.keys(ornamentNames)}).ornaments.length,4);for(const k of gardenSpecies){const art=creatureArt(k);assert.ok(art.length>1000);assert.ok(!/NaN|undefined|<image|<script/.test(art));}for(const k of Object.keys(ornamentNames))assert.ok(ornamentArt(k).length>500,k);});

test('ten woodland studies have unique SVG, bounded configuration and deterministic motion',()=>{assert.equal(woodlandSpecies.length,10);const kinds=[...species,...gardenSpecies,'firefly',...woodlandSpecies];assert.equal(normalizeConfig({types:kinds}).types.length,27);for(const k of woodlandSpecies){const art=creatureArt(k,'test-'+k);assert.ok(art.length>1500,k);assert.ok(art.includes('data-woodland-part'),k);assert.ok(!/NaN|undefined|<image|<script/.test(art),k);}const c=normalizeConfig({types:woodlandSpecies,count:10,preset:'woodland'});assert.deepEqual(evaluateScene(c,0),evaluateScene(c,1));assert.ok(evaluateScene(c,.3).creatures.every(a=>a.woodland&&a.crawler));});

test('woodland pigment layers are local, deterministic and bounded',()=>{for(const k of woodlandSpecies){const a=creatureArt(k,'first'),b=creatureArt(k,'second');assert.equal(a,creatureArt(k,'first'));assert.ok(a.length>1500&&a.length<300000,k);const ids=[...a.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,k);assert.ok(ids.every(id=>!b.includes('id="'+id+'"')),k);for(const ref of a.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(ref[1]),k);const gradients=[...a.matchAll(/<(linearGradient|radialGradient) id="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)];assert.ok(gradients.length>0,k+' missing pigment');for(const [,type,id,stops] of gradients){assert.ok(a.includes('fill="url(#'+id+')"'),k+' unused pigment '+id);assert.equal((stops.match(/<stop\b/g)||[]).length,3,k+' pigment stops '+id);if(id.endsWith('-p-g'))assert.equal(type,'linearGradient',k+' matte coat '+id);if(id.endsWith('-study-g'))assert.equal(type,'radialGradient',k+' anatomical study '+id);}}});

test('all butterfly views include species-specific ventral pigment and local references',()=>{const a=species.map(k=>creatureArt(k,k));for(const svg of a){assert.equal((svg.match(/data-ventral=/g)||[]).length,2);const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);for(const ref of svg.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(ref[1]),ref[1]);}assert.equal(new Set(a.map(svg=>svg.split('data-ventral=')[1])).size,8);});

import {insectMotion,woodlandMotion,partPose} from '../public/bouquet/living-motion.js';
test('motion profiles close exactly, remain bounded and expose distinct phases',()=>{for(const k of [...species,...gardenSpecies,'firefly']){const states=new Set();for(let i=0;i<120;i++){const a=insectMotion(k,i/120,.23,8,1,'mixed');assert.ok(a.open>0&&a.open<=1&&a.landing>=0&&a.landing<=1,k);states.add(a.stage);}assert.deepEqual(insectMotion(k,0,.23,8,1,'mixed'),insectMotion(k,1,.23,8,1,'mixed'));if(!['ladybird','beetle','snail'].includes(k))assert.ok(states.size>=3,k);}for(const k of woodlandSpecies){const a=woodlandMotion(k,0,0),b=woodlandMotion(k,1,0);assert.deepEqual(a,b);for(let i=0;i<120;i++){const pose=woodlandMotion(k,i/120,1);assert.ok(Number.isFinite(pose.x+pose.y+pose.stretch+partPose(k,'feet',i/120,1,pose)));}}});

test('motion bounds and stationary phases remain coherent',()=>{for(const k of [...species,...gardenSpecies,'firefly'])for(const offset of [0,.23,.99])for(const wingbeat of [0,1,2])for(let i=0;i<=240;i++){const a=insectMotion(k,i/240,offset,8,wingbeat,'mixed');assert.ok(a.rest>=0&&a.rest<=1&&a.landing>=0&&a.landing<=1,k);if(!wingbeat)assert.equal(a.wingAngle,0,k);}for(const k of ['bunny','lopBunny','frog','robin']){for(let i=0;i<239;i++){const a=woodlandMotion(k,i/240,0),b=woodlandMotion(k,(i+1)/240,0);if(a.air===0&&b.air===0)assert.ok(Math.abs(a.x-b.x)<1e-8,k);}assert.deepEqual(woodlandMotion(k,0,0),woodlandMotion(k,1,0));}for(const k of woodlandSpecies){const a=woodlandMotion(k,.1,0,'resting'),b=woodlandMotion(k,.5,0,'resting');assert.equal(a.x,b.x,k);assert.equal(a.y,b.y,k);}});

import {creatureRoster} from '../public/bouquet/living-scene.js';
test('individual creature edits preserve stable identities, poses and old preset compatibility',()=>{
 const c=normalizeConfig({preset:'woodland'}),a=creatureRoster(c);assert.equal(a.length,4);
 const before=evaluateScene(c,.35).creatures;
 const next=normalizeConfig({...c,instances:a.filter(x=>x.id!==1)});
 assert.equal(next.count,3);assert.deepEqual(evaluateScene(next,.35).creatures,before.filter(x=>x.id!==1));
 const edited=normalizeConfig({...next,instances:next.instances.map(x=>x.id===2?{...x,dx:1e6,dy:-1e6,size:9,behavior:'resting'}:x)});
 assert.equal(edited.instances[1].dx,180);assert.equal(edited.instances[1].dy,-180);assert.equal(edited.instances[1].size,1.8);
 assert.deepEqual(normalizeConfig(edited),edited);assert.equal(normalizeConfig({...c,instances:[]}).count,0);
 assert.equal(normalizeConfig({...c,instances:[a[0],a[0],{id:5,kind:'<script>'}]}).count,1);
});

test('flower sway is independent, optional, backward compatible and loops exactly',()=>{
 const base=[130,220,30,.8],path=[110,260,120,300,230,440,238,492];
 const stable=normalizeConfig({wind:.8,flowerMotion:false}),moving=normalizeConfig({...stable,flowerMotion:true});
 assert.equal(normalizeConfig().flowerMotion,false);assert.equal(flowerWind({wind:.8}),.8);
 assert.equal(flowerWind(stable),0);assert.equal(flowerWind({...moving,enabled:false}),0);
 assert.equal(flowerWind(moving),.8);assert.deepEqual(normalizeConfig(moving),moving);
 assert.deepEqual(windPose(base,path,.25,flowerWind(stable),43,1),{base,path,da:0});
 assert.deepEqual(windPose(base,path,.75,flowerWind(stable),43,1),{base,path,da:0});
 assert.deepEqual(windPose(base,path,0,flowerWind(moving),43,1),windPose(base,path,1,flowerWind(moving),43,1));
 assert.ok(JSON.stringify(windPose(base,path,.25,flowerWind(moving),43,1))!==JSON.stringify(windPose(base,path,.75,flowerWind(moving),43,1)));
 assert.deepEqual(evaluateScene(stable,.3),evaluateScene(moving,.3));
});

test('woodland welcome pose is not edge-on or collapsed',()=>{const p=woodlandMotion('bunny',0,0,'mixed');assert.ok(Math.abs(p.facingScale)>.5);});

test('every creature has a continuous rendered position and rotation across the loop and landing transitions',()=>{
 let count=0;for(const kind of [...species,...gardenSpecies,'firefly',...woodlandSpecies])for(const behavior of ['mixed','resting','flight'])for(const seed of [1,43,12345])for(const anchor of [null,[210,170,179,.8],[395,280,-179,1.1]]){
  const c=normalizeConfig({types:[kind],count:1,seed,behavior,speed:2,duration:4});let previous;
  for(let i=0;i<=240;i++){const a=evaluateScene(c,i/240).creatures[0],p=creaturePlacement(a,i/240,anchor);assert.ok(Number.isFinite(p.x+p.y+p.angle),kind);if(previous){assert.ok(Math.hypot(p.x-previous.x,p.y-previous.y)<8,kind+' position');assert.ok(Math.abs(p.angle-previous.angle)<10,kind+' angle');}if(a.wood)assert.ok(Math.abs(a.wood.facingScale)>.8,kind);previous=p;count++;}
  assert.deepEqual(creaturePlacement(evaluateScene(c,0).creatures[0],0,anchor),creaturePlacement(evaluateScene(c,1).creatures[0],1,anchor));
 }assert.equal(count,175689);
});

test('all 14 ornament material definitions are isolated by gallery/scene instance',()=>{for(const kind of Object.keys(ornamentNames)){const a=ornamentArt(kind,'gallery-'+kind),b=ornamentArt(kind,'scene-'+kind);const ids=[...a.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.ok(ids.length>0,kind);assert.equal(new Set(ids).size,ids.length);assert.ok(ids.every(id=>!b.includes('id="'+id+'"')));for(const ref of a.matchAll(/url\(#([^)]*)\)/g))assert.ok(ids.includes(ref[1]),kind);assert.ok(!/<image|<script|NaN|undefined/.test(a));}});

import {ribbonTailPose} from '../public/bouquet/living-scene.js';
test('independent ribbon tail sway closes exactly and has a stationary disabled state',()=>{for(const side of [-1,1]){assert.deepEqual(ribbonTailPose(0,1,side),ribbonTailPose(1,1,side));for(let i=0;i<240;i++){const p=ribbonTailPose(i/240,1,side);assert.ok(Math.abs(p.angle)<=3.7&&p.stretch>=.988&&p.stretch<=1.012);const off=ribbonTailPose(i/240,0,side);assert.equal(Math.abs(off.angle),0);assert.equal(off.stretch,1);}}assert.notDeepEqual(ribbonTailPose(.3,1,-1),ribbonTailPose(.3,1,1));});

test('woodland anatomy uses distinct silhouettes and anatomically articulated limbs',()=>{
 const a=kind=>creatureArt(kind,'structure');
 assert.equal((a('fawn').match(/data-woodland-part="feet"/g)||[]).length,4);
 assert.equal((a('hedgehog').match(/data-woodland-part="feet"/g)||[]).length,2);
 for(const k of woodlandSpecies){const svg=a(k);assert.ok(svg.includes('data-origin='));const outline=svg.match(/<clipPath[^>]+><path d="([^"]+)"/g)||[];assert.equal(outline.length,({"bunny":13,"lopBunny":11,"squirrel":11,"hedgehog":5,"dormouse":9,"robin":7,"fawn":12,"fox":7,"frog":7,"duckling":4})[k],k);assert.ok(svg.length<300000,k);}
});

test('illustrated woodland coats do not regress to per-part glossy radial shadows',()=>{for(const kind of woodlandSpecies){const art=creatureArt(kind,'matte');assert.ok(art.length<100000,kind);assert.ok(!art.includes('stop offset=".38"'),kind);}});

import {woodlandPartAngles} from '../public/bouquet/living-motion.js';
test('woodland role-indexed limbs alternate independently and deer diagonals pair',()=>{
 const p={...woodlandMotion('fawn',.3,0),walk:.8};
 const mixed=['feet','tail','feet','head','ear','feet','feet'];
 const feet=woodlandPartAngles('fawn',.3,0,p,mixed).filter((_,i)=>mixed[i]==='feet');
 assert.deepEqual(feet,woodlandPartAngles('fawn',.3,0,p,['feet','feet','feet','feet']));
 assert.equal(feet[0],feet[3]);assert.equal(feet[1],feet[2]);assert.equal(feet[0],-feet[1]);
 const duck=woodlandPartAngles('duckling',.3,0,p,['feet','head','feet']);
 assert.equal(duck[0],-duck[2]);
 for(const kind of ['robin','duckling','hedgehog'])assert.equal((creatureArt(kind,'limbs').match(/data-woodland-part="feet"/g)||[]).length,2,kind);
 for(const k of woodlandSpecies){const roles=[...creatureArt(k,'loop').matchAll(/data-woodland-part="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(woodlandPartAngles(k,0,0,woodlandMotion(k,0,0),roles),woodlandPartAngles(k,1,0,woodlandMotion(k,1,0),roles));}
});

test('focused wildlife studies have authored species-defining anatomical features',()=>{
 const a=k=>creatureArt(k,'wildlife-detail');
 assert.ok(a('hedgehog').includes('data-anatomy="banded-spines"'));
 assert.ok(a('fox').includes('data-anatomy="cream-tail-tip"')&&a('fox').includes('data-anatomy="closed-eyelids"'));
 assert.ok(a('dormouse').includes('data-anatomy="large-dark-eye"'));
 const frog=a('frog');for(const detail of ['flank-stripe','horizontal-pupil','five-hind-toes','four-front-fingers'])assert.ok(frog.includes('data-anatomy="'+detail+'"'),detail);
 assert.ok(!frog.includes('wood-wildlife-detail-head-p-g'), 'new frog must not use the old procedural coat');
});

test('forward-facing foot seams and digits have actual forward SVG geometry',()=>{
 const counts={hedgehog:6,dormouse:12,frog:18,fawn:4,duckling:6};
 for(const [kind,count] of Object.entries(counts)){
  const svg=creatureArt(kind,'feet-direction');
  const axes=[...svg.matchAll(/data-foot-axis="forward" d="M(-?[\d.]+) (-?[\d.]+)L(-?[\d.]+) (-?[\d.]+)"/g)].map(m=>m.slice(1).map(Number));
  assert.equal(axes.length,count,kind);
  for(const [sx,sy,tx,ty] of axes)assert.ok(tx<sx,kind+' reversed digit '+[sx,sy,tx,ty]);
 }
});

import {woodlandFootPose,woodlandPartTransforms} from '../public/bouquet/living-motion.js';
test('walking support toes hold world coordinates through each stance and hip transforms remain bounded',()=>{
 const origins={hedgehog:[[-28,26],[37,27]],fawn:[[-19,-17],[34,-20],[-31,-23],[37,-24]],duckling:[[-6,23],[16,24]]};
 for(const [kind,points] of Object.entries(origins))for(const scale of [.35,.7,1.3])for(const [i,origin] of points.entries()){
  let prev=null,stance=0,swing=0;
  for(let j=0;j<=960;j++){
   const p=woodlandMotion(kind,j/960,0),q=woodlandFootPose(kind,i,p,origin,scale);
   assert.ok(q&&q.scale>=.78&&q.scale<=1.22&&Math.abs(q.angle)<=25,kind);
   const a=q.angle*Math.PI/180,dx=q.contact[0]-origin[0],dy=q.contact[1]-origin[1],fx=origin[0]+q.scale*(dx*Math.cos(a)-dy*Math.sin(a)),fy=origin[1]+q.scale*(dx*Math.sin(a)+dy*Math.cos(a)),v=42+(fy-42)*p.stretch,z=p.tilt*Math.PI/180;
   const error=Math.hypot(fx*Math.cos(z)-v*Math.sin(z)-q.worldTarget[0],fx*Math.sin(z)+v*Math.cos(z)-q.worldTarget[1]);
   if(!q.limited)assert.ok(error<1e-7,kind+' solved contact mismatch');else assert.ok(Number.isFinite(error),kind);
   const x=p.x+q.worldTarget[0]*scale;
   if(prev&&!prev.swing&&!q.swing)assert.ok(Math.abs(x-prev.x)<1e-7,kind+' stance target slipped');
   if(q.swing)swing++;else stance++;
   prev={x,swing:q.swing};
  }
  assert.ok(stance>0&&swing>0);
  assert.equal(woodlandFootPose(kind,i,woodlandMotion(kind,0,0,'resting'),origin,scale),null);
 }
});
