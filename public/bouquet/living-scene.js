import {insectMotion,woodlandMotion,woodlandPartTransforms} from './living-motion.js?v=32';
import {ornamentArt,ornamentNames} from './living-ornaments.js?v=33';
import {creatureArt,creatureDefs,creatureNames,species,gardenSpecies,woodlandSpecies} from './living-creatures.js?v=44';
const NS='http://www.w3.org/2000/svg',TAU=2*Math.PI;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const valid=(n,f,a,b)=>typeof n==='number'&&Number.isFinite(n)?clamp(n,a,b):f;
export const phaseAt=t=>((t%1)+1)%1;
const preset=(types,count,particles,atmosphere,light)=>Object.freeze({types:Object.freeze(types),count,particles,atmosphere,light});
export const presets=Object.freeze({
 romantic:preset(['monarch','paintedLady','cabbageWhite'],3,5,'petals','#e8b49b'),
 enchanted:preset(['firefly','firefly','luna'],6,0,'none','#c5b063'),
 spring:preset(['bumblebee','honeybee','swallowtail','cabbageWhite'],4,8,'pollen','#e6d6a1'),
 moonlit:preset(['luna','firefly'],4,0,'none','#a6bbd9'),
 autumn:preset(['monarch','paintedLady'],2,5,'leaves','#d9a16e'),
 winter:preset([],0,8,'snow','#c5d7e6'),
 vintage:preset(['cabbageWhite'],1,0,'none','#d0bd9b'),
 celestial:preset(['morpho'],1,6,'stars','#b7b3dd'),
 rain:preset([],0,13,'rain','#9abfc8'),
 morning:preset(['morpho','hummingbird','rosyMaple'],3,4,'seeds','#efcd9e'),
 woodland:preset(['bunny','squirrel','robin','hedgehog'],4,3,'seeds','#e9d5a8')
});
export const defaultConfig=Object.freeze({enabled:true,preset:'vintage',seed:43,types:presets.vintage.types,count:1,particles:0,size:1,speed:1,wingbeat:1,behavior:'mixed',flowerMotion:false,wind:0,brightness:.65,glow:.4,depth:.5,duration:8,playback:1});
export function normalizeConfig(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))input={};
 const name=Object.hasOwn(presets,input.preset)?input.preset:defaultConfig.preset,p=presets[name];
 let types=Array.isArray(input.types)?[...new Set(input.types.filter(k=>Object.hasOwn(creatureNames,k)))].slice(0,Object.keys(creatureNames).length):[...new Set(p.types)];
 const instances=Array.isArray(input.instances)?[]:null;
 if(instances){const seen=new Set();for(const item of input.instances.slice(0,12)){if(!item||!Number.isInteger(item.id)||item.id<0||item.id>11||seen.has(item.id)||!Object.hasOwn(creatureNames,item.kind))continue;seen.add(item.id);instances.push({id:item.id,kind:item.kind,size:valid(item.size,1,.5,1.8),dx:valid(item.dx,0,-180,180),dy:valid(item.dy,0,-180,180),behavior:['inherit','mixed','resting','flight'].includes(item.behavior)?item.behavior:'inherit'});}if(instances.length)types=[...new Set(instances.map(a=>a.kind))];}
 return {instances,enabled:typeof input.enabled==='boolean'?input.enabled:true,preset:name,seed:Math.floor(valid(input.seed,43,0,4294967295)),types,ornaments:Array.isArray(input.ornaments)?[...new Set(input.ornaments.filter(k=>Object.hasOwn(ornamentNames,k)))].slice(0,4):[],pin:Math.round(valid(input.pin,-1,-1,59)),
 count:instances?instances.length:Math.round(valid(input.count,p.count,0,12)),particles:Math.round(valid(input.particles,p.particles,0,24)),size:valid(input.size,1,.45,1.6),
 speed:valid(input.speed,1,.5,2),wingbeat:valid(input.wingbeat,1,0,2),
 behavior:['mixed','resting','flight'].includes(input.behavior)?input.behavior:'mixed',flowerMotion:typeof input.flowerMotion==='boolean'?input.flowerMotion:valid(input.wind,0,0,1)>0,wind:valid(input.wind,0,0,1),brightness:valid(input.brightness,.65,0,1),glow:valid(input.glow,.4,0,1),depth:valid(input.depth,.5,0,1),duration:valid(input.duration,8,4,16),playback:valid(input.playback,1,.5,2)};
}
export function creatureRoster(config){
 const c=normalizeConfig(config);
 return c.instances??Array.from({length:c.types.length?c.count:0},(_,id)=>({id,kind:c.types[id%c.types.length],size:1,dx:0,dy:0,behavior:'inherit'}));
}
function random(seed,index,channel){
 let n=(seed^Math.imul(index+1,0x9e3779b1)^Math.imul(channel+1,0x85ebca6b))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
}
const smooth=(a,b,v)=>{const q=clamp((v-a)/(b-a),0,1);return q*q*(3-2*q);};
export function evaluateScene(config,t){
 const c=normalizeConfig(config),phase=phaseAt(t),q=TAU*phase;
 const creatures=[],particles=[];
 if(!c.enabled)return {creatures,particles,phase};
 for(const instance of creatureRoster(c)){
  const {id:i,kind}=instance,r=k=>random(c.seed,i,k),a=r(0)*TAU,behavior=instance.behavior==='inherit'?c.behavior:instance.behavior;
  const speed=Math.max(1,Math.round(c.speed*(1+r(1)*.5))),f=q*speed;
  // Two unequal harmonics, independent vertical phase, slow turning. Closed by construction.
  const x=62+r(2)*356+(22+r(3)*46)*Math.sin(f+a)+13*Math.sin(2*f+a*.3);
  const y=78+r(4)*300+(17+r(5)*37)*Math.cos(f+a*.7)+11*Math.sin(3*f+a);
  const vx=(22+r(3)*46)*Math.cos(f+a)+26*Math.cos(2*f+a*.3);
  const vy=-(17+r(5)*37)*Math.sin(f+a*.7)+33*Math.cos(3*f+a);
  const woodland=woodlandSpecies.includes(kind),crawler=woodland||kind==='snail'||kind==='ladybird'||kind==='beetle';
  const motion=insectMotion(kind,phase,r(0),c.duration,c.wingbeat,behavior),{rest,open,flash}=motion;
  const wood=woodland?woodlandMotion(kind,phase,i,behavior,c.speed):null;
  const sizes={firefly:.22,bumblebee:.29,honeybee:.25,ladybird:.22,beetle:.23,dragonfly:.32,damselfly:.28,hummingbird:.45,snail:.28,bunny:.74,lopBunny:.72,squirrel:.65,hedgehog:.58,dormouse:.51,robin:.49,fawn:.86,fox:.72,frog:.45,duckling:.57};
  creatures.push({id:i,kind,phaseOffset:a,flightCycles:speed,dx:instance.dx,dy:instance.dy,crawler,woodland,motion,wood,x:clamp(x,25,455),y:clamp(y,35,480),angle:Math.atan2(vy,vx)*180/Math.PI+90,rest,open,flash,back:r(8)<c.depth,scale:(sizes[kind]||.39)*c.size*instance.size*(.7+r(9)*.5)*(r(8)<c.depth?.92:1),anchor:Math.floor(r(10)*1000),asym:.88+r(11)*.18,side:r(12)<.5?-1:1});
 }
 for(let i=0;i<c.particles;i++){
  const r=k=>random(c.seed,i+90,k),kind=presets[c.preset].atmosphere,u=phaseAt(phase*(kind==='rain'?3:1)+r(0)),angle=q+r(1)*TAU,drift=kind==='rain'?3:kind==='pollen'?8:kind==='seeds'?17:14;
  particles.push({x:20+r(2)*440+drift*Math.sin(angle)+drift*.28*Math.sin(2*angle+r(5)*TAU),y:-20+u*640,angle:kind==='rain'?12:Math.sin(angle)*43+12*Math.sin(2*angle+r(6)*TAU),opacity:Math.sin(Math.PI*u)**2*(.28+r(3)*.42),scale:.55+r(4)*.7,kind,flutter:kind==='petals'||kind==='leaves'||kind==='seeds'?.55+.45*Math.abs(Math.cos(2*angle)):1});
 }
 return {creatures,particles,phase};
}
const particleArt=Object.freeze({
 petals:'<path d="M-7 -2Q-1 -8 6 -3Q11 4 1 7Q-5 6 -7 -2Z" fill="#e8bbc1" stroke="#a66e81" stroke-width=".55"/><path d="M-5 -1Q0 4 6 1" fill="none" stroke="#f8e5d7" stroke-width=".75"/>',
 pollen:'<path d="M-2 0Q-1 -3 1 -2Q4 -1 2 2Q0 4 -2 0Z" fill="#e5ca81" stroke="#a48c58" stroke-width=".45"/><path d="M-1 0L1 -1M0 2L2 1" stroke="#f9e8b1" stroke-width=".45"/>',
 leaves:'<path d="M0 9Q-9 4 -7 -3L-4 -2L-5 -7L-1 -5L2 -10L4 -5L8 -5L6 0L8 2Q5 7 0 9Z" fill="#bd8751" stroke="#755134" stroke-width=".6"/><path d="M0 -7Q1 1 0 11M0 1L-5 -2M1 3L5 0" fill="none" stroke="#f0c380" stroke-width=".65"/>',
 snow:'<g stroke="#e7f3f6" stroke-width=".7" fill="none" stroke-linecap="round"><path d="M0 -6V6M-5 -3L5 3M-5 3L5 -3M-2 -4L0 -2L2 -4M-2 4L0 2L2 4M-4 -1L-2 -1L-2 -3M4 1L2 1L2 3M-4 1L-2 1L-2 3M4 -1L2 -1L2 -3"/></g>',
 stars:'<path d="M0 -5Q.6 -.6 4 0Q.6 .6 0 5Q-.6 .6 -4 0Q-.6 -.6 0 -5Z" fill="#e4d7b3"/><path d="M-2 -2L2 2M-2 2L2 -2" stroke="#d9d4ec" stroke-width=".45"/>',
 rain:'<path d="M0 -10Q-1 -3 -1 6Q0 10 1 6L0 -10Z" fill="#b8d6de" opacity=".55"/><path d="M0 -3V5" stroke="#e9f6f1" stroke-width=".5"/>',
 seeds:'<path d="M0 1Q-3 3 -1 6Q2 8 2 4L0 1Z" fill="#9e8764"/><g fill="none" stroke="#eee1bf" stroke-width=".55"><path d="M0 2V-8M0 1Q-5 -2 -7 -6M0 1Q5 -2 7 -6M0 1L-4 -8M0 1L4 -8M0 -1L-1 -9"/></g>',
 none:''
});
// Distinct restrained color grades preserve the chosen background as the base.
const grades={romantic:['#6a494a','#2a182c',.42],enchanted:['#414c2e','#101f19',.65],spring:['#708462','#263b31',.50],moonlit:['#3e506c','#131c36',.64],autumn:['#805c3b','#38251f',.62],winter:['#64798a','#283c50',.65],vintage:['#74664c','#302c25',.16],celestial:['#514568','#17162d',.66],rain:['#48636a','#20313b',.58],morning:['#8c7858','#34483e',.52],woodland:['#738263','#403b2b',.45]};
function mixHex(a,b,t){if(!/^#[0-9a-f]{6}$/i.test(a))return a;return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');}
const motif={
 moonlit:'<path d="M411 37A24 24 0 1 0 438 67A27 27 0 0 1 411 37Z" fill="#ced8d9" opacity=".5"/><path d="M392 75Q419 81 452 72" fill="none" stroke="#ced8d9" stroke-width=".6" opacity=".2"/>',
 celestial:'<g stroke="#d8c69b" fill="none" stroke-width=".65" opacity=".7"><path d="M24 99L52 68L86 85L106 41M371 52L407 86L452 66M52 68L46 34" stroke-dasharray="2 3"/><path d="M52 62V74M46 68H58M106 36V46M101 41H111M407 80V92M401 86H413"/></g>',
 vintage:'<g stroke="#e3d3a2" stroke-width=".45" fill="none" opacity=".45"><path d="M18 90V18H90M390 18H462V90M18 510V582H90M390 582H462V510"/><path d="M23 75V23H75M405 23H457V75M23 525V577H75M405 577H457V525"/></g>',
 winter:'<g fill="none" stroke="#d5e5e8" stroke-width=".6" opacity=".5"><path d="M0 42Q32 18 54 0M0 57Q32 49 64 0M480 48Q453 19 421 0M480 65Q445 54 407 0"/><path d="M12 40L4 25M23 33L15 15M34 21L23 6M466 40L476 27M454 27L462 12"/></g>',
 morning:'<g fill="none" stroke="#f1d7a0" stroke-width=".7" opacity=".27"><path d="M0 56L180 156M0 80L158 168M0 105L140 186M18 0L177 139"/></g>',
 rain:'<g fill="none" stroke="#b7cdd4" stroke-width=".65" opacity=".3"><path d="M16 20L6 56M48 12L36 52M450 11L438 49M472 40L462 75"/></g>'
};
function node(tag,attrs={}){
 const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n;
}
function group(root,id,before){
 let g=root.querySelector('#'+id);
 if(!g){g=node('g',{id,'aria-hidden':'true','pointer-events':'none'});root.insertBefore(g,before||null);}
 return g;
}
function init(root,c){
 const defs=root.querySelector('defs');
 if(!defs.querySelector('#living-firefly-halo'))defs.insertAdjacentHTML('beforeend',creatureDefs);
 if(!defs.querySelector('#living-background-gradient'))defs.insertAdjacentHTML('beforeend','<radialGradient id="living-background-gradient" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(240 204) scale(339.411 560.029)"><stop offset="0"/><stop offset=".79"/></radialGradient><radialGradient id="living-atmosphere-gradient"><stop offset="0" stop-opacity=".7"/><stop offset="1" stop-opacity="0"/></radialGradient>');
 if(!defs.querySelector('#living-studio-grain'))defs.insertAdjacentHTML('beforeend','<pattern id="living-studio-grain" width="34" height="31" patternUnits="userSpaceOnUse"><path d="M3 5l2 1M14 2l3 1M26 11l3 -1M7 18l3 1M20 26l2 -1M31 23l2 1" stroke="#fff3d1" stroke-opacity=".13" stroke-width=".5" fill="none"/><path d="M12 12l2 -1M29 3l2 2M4 27l3 -1" stroke="#201d19" stroke-opacity=".11" stroke-width=".5" fill="none"/></pattern><radialGradient id="living-studio-vignette" cx=".44" cy=".30" r=".78"><stop offset=".30" stop-color="#211a19" stop-opacity="0"/><stop offset="1" stop-color="#211a19" stop-opacity=".24"/></radialGradient>');
 const bg=group(root,'living-background',defs.nextSibling);
 if(!bg.firstChild)bg.append(node('rect',{width:480,height:600,fill:'url(#living-background-gradient)'}),node('ellipse',{cx:240,cy:140,rx:280,ry:300,fill:'url(#living-atmosphere-gradient)','data-light':''}),node('rect',{width:480,height:600,fill:'url(#living-studio-grain)','data-studio-grain':''}),node('rect',{width:480,height:600,fill:'url(#living-studio-vignette)','data-studio-vignette':''}));
 const atmosphere=group(root,'living-atmosphere',bg.nextSibling);
 const rear=group(root,'living-rear',root.querySelector('#stems'));
 const resting=group(root,'living-resting',root.querySelector('#blooms').nextSibling);
 const ornaments=group(root,'living-ornaments',root.querySelector('#living-front'));
 const front=group(root,'living-front',null);
 const effects=group(root,'living-effects',null);
 const key=JSON.stringify(c);
 if(root.dataset.livingBuilt!==key){
  for(const g of [rear,resting,ornaments,front,effects])g.replaceChildren();
  atmosphere.innerHTML=c.enabled?(motif[c.preset]||''):'';
  const scene=evaluateScene(c,0);
  scene.creatures.forEach((a,i)=>{const g=node('g',{'data-creature':i,'data-instance':a.id,'data-species':a.kind,'pointer-events':'visiblePainted'});g.innerHTML=creatureArt(a.kind,'scene-'+a.id);front.append(g);});
  scene.particles.forEach((a,i)=>{const g=node('g',{'data-particle':i});g.innerHTML=particleArt[a.kind];effects.append(g);});
  c.ornaments.forEach((kind,i)=>{const g=node('g',{'data-ornament':kind,'data-slot':i,'pointer-events':'visiblePainted'});g.innerHTML=ornamentArt(kind,'scene-'+i+'-'+kind);ornaments.append(g);});
  root.dataset.livingBuilt=key;
 }
 return {bg,atmosphere,rear,resting,ornaments,front,effects};
}
const fmt=n=>Number(n.toFixed(4));
export function flowerWind(config){const c=normalizeConfig(config);return c.enabled&&c.flowerMotion?c.wind:0;}
export function windPose(base,path,phase,wind,seed,index){
 if(wind===0)return {base:[...base],path:[...path],da:0};
 const [x,y,angle,scale]=base,[sx,sy,c1x,c1y,c2x,c2y,tx,ty]=path;
 const a=random(seed,index,19)*TAU,q=TAU*phaseAt(phase);
 const amount=wind*(Math.min(1,Math.hypot(sx-tx,sy-ty)/380));
 const dx=amount*(5*Math.sin(q+a*.3)+2*Math.sin(2*q+a));
 const dy=amount*(1.2*Math.sin(q+a)+.7*Math.cos(2*q+a));
 const da=amount*(2.8*Math.sin(q+a*.4)+1.1*Math.sin(3*q+a));
 const rad=da*Math.PI/180,cs=Math.cos(rad),sn=Math.sin(rad);
 const rotate=(px,py)=>[x+dx+(px-x)*cs-(py-y)*sn,y+dy+(px-x)*sn+(py-y)*cs];
 const start=rotate(sx,sy),lead=rotate(c1x,c1y);
 return {base:[x+dx,y+dy,angle+da,scale],path:[...start,...lead,c2x+dx*.16,c2y+dy*.16,tx,ty],da};
}
function applyWind(root,c,phase){
 const wind=flowerWind(c);
 const branches=new Map(Array.from(root.querySelectorAll('#stems > [data-living-stem]')).map(n=>[n.dataset.livingStem,n]));
 let i=0;
 for(const bloom of root.querySelectorAll('#blooms > [data-living-anchor]')){
  const branch=branches.get(bloom.dataset.id),stalk=branch?.querySelector('[data-living-path]');
  if(!stalk)continue;
  const base=bloom.dataset.livingAnchor.split(' ').map(Number),path=stalk.dataset.livingPath.split(' ').map(Number);
  const pose=windPose(base,path,phase,wind,c.seed,i++);
  const [x,y,a,scale]=pose.base,[sx,sy,c1x,c1y,c2x,c2y,tx,ty]=pose.path;
  bloom.setAttribute('transform','translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(a)+') scale('+scale+')');
  bloom.dataset.livingPose=pose.base.join(' ');
  for(const support of branch.querySelectorAll('[data-rear-local-support]'))support.setAttribute('transform',bloom.getAttribute('transform')+(bloom.dataset.mirror==='true'?' scale(-1 1)':''));
  stalk.setAttribute('d','M'+sx+' '+sy+'C'+c1x+' '+c1y+' '+c2x+' '+c2y+' '+tx+' '+ty);
  branch.querySelector('[data-stem-highlight]')?.setAttribute('d',stalk.getAttribute('d'));
  for(const leaf of branch.querySelectorAll('[data-living-leaf]')){
   const [t,angle,scale]=leaf.dataset.livingLeaf.split(' ').map(Number),u=1-t;
   const lx=u**3*sx+3*u*u*t*c1x+3*u*t*t*c2x+t**3*tx,ly=u**3*sy+3*u*u*t*c1y+3*u*t*t*c2y+t**3*ty;
   const flutter=wind*2*Math.sin(TAU*phase*3+i+t*8);
   leaf.setAttribute('transform','translate('+fmt(lx)+' '+fmt(ly)+') rotate('+fmt(angle+pose.da*.33+flutter)+') scale('+scale+')');
  }
 }
}
// One continuous pose calculation for preview and exports. Resting and flight share
// a local orbit about a single contact point, rather than traversing the entire canvas.
export function creaturePlacement(a,phase,anchor=null,pinned=false){
 const q=TAU*phaseAt(phase),u=q+a.phaseOffset,cycles=Math.min(2,a.flightCycles),v=q*cycles+a.phaseOffset;
 let x=a.x,y=a.y,angle=0,rest=anchor?(pinned?1:a.rest):0;
 if(a.woodland){x=a.wood.x;y=a.wood.y;angle=a.wood.tilt;rest=1;}
 else if(a.kind==='snail'){x=75+7*Math.sin(q+a.anchor);y=530;rest=1;}
 else {
  const crawler=a.crawler,hover=a.kind==='hummingbird',swift=['dragonfly','damselfly'].includes(a.kind);
  const rx=crawler?3:hover?27:swift?45:34,ry=crawler?1.5:hover?17:swift?24:25;
  const bank=(hover?8:swift?24:32)*Math.sin(v+.4)+5*Math.sin(2*v);
  // Bounded banking: no atan2 branch-cut jumps while blending with a perch.
  if(anchor){
   const [ax,ay,ar,scale]=anchor,aim=hover?ar+180:ar,rad=aim*Math.PI/180;
   const contact=hover?[-17,-68]:[0,12],distance=hover?0:3*scale,theta=ar*Math.PI/180;
   const tx=ax-(contact[0]*Math.cos(rad)-contact[1]*Math.sin(rad))*a.scale+Math.sin(theta)*distance;
   const ty=ay-(contact[0]*Math.sin(rad)+contact[1]*Math.cos(rad))*a.scale-Math.cos(theta)*distance;
   // The flight path and perch lie in the same local neighborhood. Its amplitude
   // falls to zero during contact; crawlers continue a tiny continuous crawl.
   const free=crawler?1:1-rest;
   x=tx+free*(rx*Math.sin(v)+5*(crawler?0:1)*Math.sin(2*v));
   y=ty+free*(ry*Math.cos(v)-ry*.65+3*(crawler?0:1)*Math.sin(2*v+.4));
   angle=aim+bank*(crawler?.15:free);
  }else{
   // Free flight on an unobstructed, bounded loop around a stable seed-derived center.
   x=240+65*Math.sin(a.phaseOffset)+rx*Math.sin(v)+5*Math.sin(2*v);
   y=215+85*Math.cos(a.phaseOffset)+ry*Math.cos(v)+3*Math.sin(2*v+.4);
   angle=bank;
  }
 }
 return {x:clamp(x+a.dx,10,470),y:clamp(y+a.dy,10,575),angle,rest};
}
// Ribbon motion is periodic, shares flower-wind control and does not alter the knot.
export function ribbonTailPose(phase,wind,side){const q=TAU*phaseAt(phase),w=clamp(wind,0,1),sign=side<0?-1:1;return {angle:w*(2.6*Math.sin(q+sign*.65)+1.1*Math.sin(2*q-sign*.4)),stretch:1+w*.012*Math.sin(q*2+sign*.7)};}
function applyRibbonWind(root,c,phase){
 const href=root.querySelector('#custom-bow-art')?.getAttribute('href');if(!href||!/^#[a-zA-Z0-9_-]+$/.test(href))return;
 const tails=root.querySelector(href)?.querySelector('[data-bow-tails]');if(!tails)return;
 const length=Number(tails.dataset.tailLength)||1,wind=flowerWind(c),parts=tails.querySelectorAll('[data-ribbon-tail-side]');
 if(parts.length){tails.setAttribute('transform','scale(1 '+length+')');for(const part of parts){const pose=ribbonTailPose(phase,wind,Number(part.dataset.ribbonTailSide));part.setAttribute('transform','rotate('+fmt(pose.angle)+') scale(1 '+fmt(pose.stretch)+')');}}
 else{const pose=ribbonTailPose(phase,wind,1);tails.setAttribute('transform','rotate('+fmt(pose.angle*.65)+') scale(1 '+fmt(length*pose.stretch)+')');}
}
export function renderLivingScene(root,t,input){
 const c=normalizeConfig(input),s=evaluateScene(c,t),layers=init(root,c);
 root.dataset.livingConfig=JSON.stringify(c);root.dataset.livingPhase=String(s.phase);
 const gradient=root.querySelector('#living-background-gradient');
 const [g0,g1,strength]=grades[c.preset],grade=c.enabled?strength*c.glow:0;
 gradient.children[0].setAttribute('stop-color',mixHex(root.dataset.bgStart||'#354738',g0,grade));
 gradient.children[1].setAttribute('stop-color',mixHex(root.dataset.bgEnd||'#101c25',g1,grade));
 const neutral=root.dataset.bgStart==='#ffffff'&&root.dataset.bgEnd==='#ffffff';
 layers.bg.querySelector('[data-studio-grain]')?.setAttribute('opacity',neutral?'0':'.65');layers.bg.querySelector('[data-studio-vignette]')?.setAttribute('opacity',neutral?'0':root.dataset.bgStart==='#fffaf0'?'.22':'.65');
 layers.atmosphere.setAttribute('opacity',c.enabled?String(c.glow):'0');
 root.querySelector('#living-atmosphere-gradient stop').setAttribute('stop-color',presets[c.preset].light);
 layers.bg.querySelector('[data-light]').setAttribute('opacity',c.enabled?c.glow*(c.preset==='vintage'?.12:.40):0);
 applyWind(root,c,s.phase);applyRibbonWind(root,c,s.phase);
 const anchors=Array.from(root.querySelectorAll('#blooms > [data-living-anchor]')).filter(n=>n.dataset.livingCategory==='Flowers');
 for(const g of Array.from(root.querySelectorAll('[data-creature]')).sort((a,b)=>Number(a.dataset.creature)-Number(b.dataset.creature))){
  const a=s.creatures[Number(g.dataset.creature)];if(!a)continue;
  const pinned=Number(g.dataset.creature)===0&&c.pin>=0&&a.kind!=='snail'&&!a.woodland,target=pinned?root.querySelectorAll('#blooms > [data-living-anchor]')[c.pin]:null;
  const leaves=Array.from(root.querySelectorAll('#blooms > [data-living-anchor]')).filter(n=>n.dataset.livingCategory==='Greenery');
  const perch=['dragonfly','damselfly','morpho','luna','rosyMaple','ladybird','beetle','firefly'].includes(a.kind)&&leaves.length?leaves:anchors;
  const anchor=a.kind==='snail'||a.woodland?null:target?.dataset.livingCategory==='Flowers'?target:perch[a.anchor%perch.length];
  const pose=anchor?(anchor.dataset.livingPose||anchor.dataset.livingAnchor).split(' ').map(Number):null;
  const {x,y,angle,rest}=creaturePlacement(a,s.phase,pose,!!anchor&&target===anchor);
  // Keep a stable painter order for the entire loop. A moving insect must never
  // jump behind a flower merely because its landing weight crossed a threshold.
  const parent=layers.front;
  if(g.parentNode!==parent){const after=Array.from(parent.children).find(n=>Number(n.dataset.creature)>Number(g.dataset.creature));parent.insertBefore(g,after||null);}
  g.dataset.motionStage=a.wood?a.wood.stage:a.motion.stage;
  g.setAttribute('transform','translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(angle)+') scale('+fmt(a.scale)+')'+(a.wood?' translate(0 42) scale('+fmt(a.wood.facingScale)+' '+fmt(a.wood.stretch)+') translate(0 -42)':''));
  if(a.woodland){const parts=Array.from(g.querySelectorAll('[data-woodland-part]'));const transforms=woodlandPartTransforms(a.kind,s.phase,a.id,a.wood,parts.map(p=>({role:p.dataset.woodlandPart,origin:p.dataset.origin})),a.scale);parts.forEach((part,i)=>part.setAttribute('transform',transforms[i].transform));}
  const left=g.querySelector('[data-wing="left"]'),right=g.querySelector('[data-wing="right"]');
  const lepid=species.includes(a.kind),fold=lepid?rest*(1-a.open):0;
  const near=.46*fold,far=.14*fold;
  const wingOpen=a.open;
  const lw=wingOpen*a.asym+(a.side<0?near:-far),rw=wingOpen+(a.side>0?near:-far);
  if(left)left.setAttribute('transform','scale('+fmt((a.kind==='firefly'?1:-1)*Math.max(.08,lw))+' 1) rotate('+fmt(lepid?-7*fold+a.motion.wingAngle*.3:a.motion.wingAngle)+')');
  if(right)right.setAttribute('transform','scale('+fmt(Math.max(.08,rw))+' 1) rotate('+fmt(lepid?-7*fold-a.motion.wingAngle*.3:-a.motion.wingAngle)+')');
  if(a.crawler){if(left)left.setAttribute('opacity','0');if(right)right.setAttribute('opacity','0');}
  for(const w of g.querySelectorAll('[data-hind-wing]'))w.setAttribute('transform','scale('+fmt(.55+.45*a.motion.hind*(1-a.motion.landing)+.45*a.motion.landing)+' 1) rotate('+fmt((a.motion.hind-.5)*18*(1-a.motion.landing))+')');
  for(const leg of g.querySelectorAll('[data-insect-legs]'))leg.setAttribute('transform','scale(1 '+fmt(.68+.32*a.motion.landing)+')');
  const foot=g.querySelector('[data-snail-foot]');if(foot)foot.setAttribute('transform','translate(0 15) scale('+fmt(1+.018*Math.sin(TAU*s.phase*2))+' '+1+') translate(0 -15)');
  for(const [i,w] of Array.from(g.querySelectorAll('[data-pedal-wave]')).entries())w.setAttribute('opacity',fmt(.18+.55*(.5+.5*Math.sin(TAU*s.phase*3-i*.65))));
  const tentacle=g.querySelector('[data-tentacle]');if(tentacle)tentacle.setAttribute('transform','rotate('+fmt(3*Math.sin(TAU*s.phase*2)+2*Math.sin(TAU*s.phase*3))+' 31 -14)');
  if(lepid){const turn=clamp((.62-wingOpen)/.48,0,1);for(const wing of g.querySelectorAll('[data-wing]')){const nearSide=wing.dataset.wing===(a.side<0?'left':'right');const opacity=turn*(nearSide?.94:.38);wing.querySelector('[data-ventral]').setAttribute('opacity',fmt(opacity));}}
  if(a.kind==='firefly'){
   g.querySelector('[data-halo]').setAttribute('opacity',fmt(a.flash*c.brightness*c.glow));
   g.querySelector('[data-lantern]').setAttribute('opacity',fmt(.14+.86*a.flash*c.brightness));
   for(const wing of g.querySelectorAll('[data-wing]'))wing.setAttribute('opacity',fmt(.38*(1-rest)));
  }
 }
 for(const g of layers.ornaments.children){const kind=g.dataset.ornament,i=Number(g.dataset.slot),slots=[[116,448],[364,450],[92,520],[388,520]], [x,y]=slots[i];
  const hanging=['crystal','pearls','key','charm','tag','bookmark'].includes(kind),angle=(i%2?-1:1)*7+(hanging&&c.enabled?2.2*c.wind*Math.sin(TAU*s.phase+i):0);
  const tr=kind==='frame'?'translate(240 300) scale(3.3 5.8)':kind==='nouveau'?'translate(30 42) rotate(20) scale(.72)':'translate('+x+' '+y+') rotate('+fmt(angle)+') scale(.72)';g.setAttribute('transform',tr);
 }
 for(const g of layers.effects.children){const a=s.particles[Number(g.dataset.particle)];if(!a)continue;
  g.setAttribute('transform','translate('+fmt(a.x)+' '+fmt(a.y)+') rotate('+fmt(a.angle)+') scale('+fmt(a.scale*a.flutter)+' '+fmt(a.scale)+')');g.setAttribute('opacity',fmt(a.opacity));
 }
 // Disable independent CSS clocks, including on serialized SVG clones.
 let i=0;
 for(const g of root.querySelectorAll('.material-glint,.glimmer-light')){
  g.style.animation='none';
  const rest=Number.parseFloat(g.style.getPropertyValue('--rest'))||.16;
  const a=random(c.seed,i++,12)*TAU;
  const pulse=c.enabled?Math.pow(.5+.5*Math.sin(TAU*s.phase*(1+i%3)+a),5):0;
  g.style.opacity=String(fmt(clamp(rest+pulse*(g.classList.contains('material-flare')?.48:.18)*c.glow,0,1)));
 }
 return s;
}
export {species,creatureNames,gardenSpecies,woodlandSpecies,ornamentNames};
