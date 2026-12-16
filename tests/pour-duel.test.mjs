import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import {extractPhysics} from '../server/pour-duel/generate-physics.mjs';

const html = readFileSync(new URL('../public/water-pouring-game/index.html', import.meta.url), 'utf8');
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
function harness() {
  const elements = new Map();
  const node = () => ({ textContent:'', value:'', disabled:false, classList:{toggle(){}}, setAttribute(){}, addEventListener(){}, getContext(){return {};} });
  const document = { getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id);}, addEventListener(){}, hidden:false };
  const context = vm.createContext({document,window:{addEventListener(){}},matchMedia:()=>({matches:false}),requestAnimationFrame(){}});
  vm.runInContext(script,context);
  return code => vm.runInContext(code,context);
}

const runTurn=(run,ticks)=>run('start();setPour(true);for(let i=0;i<'+ticks+';i++)step(STEP);setPour(false);confirmPour()');
test('only confirmed pours book a result; no auto-confirm',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<900;i++)step(STEP)');
 assert.equal(run('state.turn.phase'),'playing');assert.equal(run('state.pours[0][0]'),null);assert.equal(run('state.turn.water'),0);
 run('confirmPour()');assert.equal(run('state.pours[0][0]'),160);assert.equal(run('state.roundResults[0][0]'),0);
});
test('pause preserves quantity; restart pouring can only increase it',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<100;i++)step(STEP);setPour(false)');
 const before=run('VOLUME-state.turn.water');assert.equal(before,40);
 run('for(let i=0;i<1000;i++)step(STEP)');assert.equal(run('VOLUME-state.turn.water'),before);
 run('setPour(true);for(let i=0;i<25;i++)step(STEP)');assert.equal(run('VOLUME-state.turn.water'),50);
});
test('exact capacity wins against an overflow, and zero is a valid pour',()=>{
 const run=harness();assert.equal(run('blindWinner([120,121])'),0);assert.equal(run('blindWinner([121,0])'),1);
 assert.equal(run('blindWinner([160,121])'),null);assert.equal(run('blindWinner([80,80])'),null);assert.equal(run('blindWinner([80,81])'),1);
});
test('hidden state contains no actual amounts, timer or overflow, even after first confirmation',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<300;i++)step(STEP);sync()');
 assert.equal(run("$('caught').textContent"),'—');assert.equal(run("$('clock').textContent"),'');
 assert.equal(run('publicGame(state).turn.water'),160);assert.equal(run('publicGame(state).turn.t'),0);
 run('confirmPour()');assert.equal(run('publicGame(state).pours[0][0]'),null);assert.equal(run('publicGame(state).scores[0]'),0);
 assert.equal(run("$('reveal').hidden"),true);assert.equal(run("$('volume0').textContent"),'Hidden until reveal');
 run('next()');assert.equal(run("$('volume0').textContent"),'Hidden until reveal');
});
test('both results reveal together, and a confirmed result cannot be changed',()=>{
 const run=harness();runTurn(run,200);run('setPour(true);for(let i=0;i<300;i++)step(STEP);confirmPour()');
 assert.equal(run('state.pours[0][0]'),80);run('next()');runTurn(run,250);
 assert.equal(run("$('reveal').hidden"),false);assert.equal(run("$('reveal-amount0').textContent"),'80 mL');assert.equal(run("$('reveal-amount1').textContent"),'100 mL');
 assert.equal(run('state.wins[1]'),1);
});
test('six turns alternate starting player and decide an odd match by round wins',()=>{
 const run=harness();const order=[];for(const ticks of [200,250,275,300,200,250]){order.push(run('state.turn.player'));runTurn(run,ticks);run('next()');}
 assert.deepEqual(order,[0,1,1,0,0,1]);assert.equal(run('state.finished'),true);assert.equal(run('winner(state.wins)'),1);
 assert.equal(run("$('handoff-title').textContent"),'Red wins the match');
});
test('drawn round replays without awarding points and a local handoff hides the first pour',()=>{
 const run=harness();runTurn(run,200);run('next()');runTurn(run,200);assert.equal(run("$('action').textContent"),'Replay round');run('next()');assert.equal(run('state.round'),0);assert.equal(run('state.order'),0);assert.equal(run('JSON.stringify(state.pours[0])'),'[null,null]');assert.equal(run('JSON.stringify(state.scores)'),'[0,0]');
 run('start();setPour(true);for(let i=0;i<100;i++)step(STEP);sync()');assert.equal(run('canSeeOwnPour()'),true);assert.equal(run('publicGame(state,0).turn.caught'),40);assert.equal(run('publicGame(state,1).turn.caught'),0);assert.equal(run('publicGame(state,1).turn.pouring'),false);run('confirmPour()');assert.equal(run('canSeeOwnPour()'),false);assert.equal(run("$(\'volume0\').textContent"),'Hidden until reveal');
});
test('checkpoint validates sealed prior result, rejects malformed amount and restores finished match',()=>{
 const run=harness();runTurn(run,200);assert.ok(run('decodeCheckpoint(makeCheckpoint(state))!==null'));
 assert.equal(run('(()=>{const c=makeCheckpoint(state);c.pours[0][1]=77;return decodeCheckpoint(c)})()'),null);
 assert.equal(run('(()=>{const c=makeCheckpoint(state);c.pours[0][0]=161;return decodeCheckpoint(c)})()'),null);
 run('next()');runTurn(run,250);run('next()');runTurn(run,250);run('next()');runTurn(run,200);run('next()');runTurn(run,200);run('next()');runTurn(run,250);run('next()');
 assert.ok(run('decodeCheckpoint(makeCheckpoint(state)).finished'));
});
test('glass mode is fixed and all 36 vessel combinations preserve blind scores',()=>{
 const run=harness();const n=run('Object.keys(GLASS_PROFILES).length*Object.keys(BOTTLE_PROFILES).length');assert.equal(n,36);
 for(const g of ['cylinder','tapered','faceted','fluted','coupe','round'])for(const b of ['slender','bulb','angular','teardrop','prism','flask']){
  run('fresh(true,'+JSON.stringify(g)+','+JSON.stringify(b)+')');assert.equal(run('state.moving'),false);runTurn(run,250);assert.equal(run('state.pours[0][0]'),100);
  assert.equal(run('state.turn.water+state.turn.caught+state.turn.missed'),160);
 }
});
test('all approved sprites are real WebPs',()=>{
 for(const path of ['pour-duel-symbol',...['slender','bulb','angular','teardrop','prism','flask'].map(n=>'bottle-'+n),...['cylinder','tapered','faceted','fluted','coupe','round'].map(n=>'glass-'+n)]){
 const bytes=readFileSync(new URL('../public/pour-duel/assets/'+path+'.webp',import.meta.url));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
 }
});
test('blind controls, result effects and reduced motion are present',()=>{
 assert.match(html,/Confirm pour/);assert.match(html,/data-result="win"/);assert.match(html,/data-result="lose"/);assert.match(html,/final-bloom/);assert.match(html,/prefers-reduced-motion:reduce/);
 assert.match(html,/\.motion-switch,\.aim,\.stats/);assert.match(html,/function publicGame/);
});
test('share uses public code; canonical game URL retained',()=>{
 assert.match(html,/searchParams.set\('room',code\)/);assert.match(html,/navigator.share\(/);assert.match(html,/rel="canonical" href="https:\/\/shivammahajan\.com\/water-pouring-game\/"/);
});

test('selectable match length, checkpoint and final effects use match winner',()=>{const run=harness();run('fresh(false,"tapered","slender",3)');for(const ticks of [250,200,200,250,200,250]){runTurn(run,ticks);run('next()');}assert.equal(run('state.finished'),true);assert.equal(run('state.totalRounds'),3);assert.equal(run('winner(state.wins)'),0);assert.equal(run('decodeCheckpoint(makeCheckpoint(state)).totalRounds'),3);assert.equal(run("$('reveal-amount0').textContent"),'2 rounds won');assert.equal(run("$('reveal-amount1').textContent"),'1 round won');});

test('P0 sharing and replay are gated on completed matches',()=>{const run=harness();assert.equal(run("$('match-share').hidden"),true);for(const ticks of [200,250,250,200,200,250]){runTurn(run,ticks);run('next()');}assert.equal(run("$('match-share').hidden"),false);run('next()');assert.equal(run("$('match-share').hidden"),true);assert.match(html,/aspect-ratio:9\/16/);assert.match(html,/function resultCanvas/);});

test('real painted raster assets replace generated SVG and procedural backgrounds',()=>{assert.doesNotMatch(html,/content:"♛/);assert.doesNotMatch(html,/data:image\/svg\+xml/);for(const name of ['painted-paper','painted-crown']){assert.ok(html.includes('/pour-duel/assets/'+name+'.webp'));const bytes=readFileSync(new URL('../public/pour-duel/assets/'+name+'.webp',import.meta.url));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');}});


test('all six bottles stand upright on the glass table, lift without crossing the surface, and pour over the rim',()=>{
 const run=harness();
 for(const glass of ['cylinder','tapered','faceted','fluted','coupe','round'])for(const bottle of ['slender','bulb','angular','teardrop','prism','flask']){
  run('fresh(false,'+JSON.stringify(glass)+','+JSON.stringify(bottle)+')');
  const shapes=JSON.parse(run('JSON.stringify([0,.1,.25,.5,.75,1,0].map(tilt=>displayBottle({tilt})))'));
  const [rest,,,,,pour,returned]=shapes;
  const bottom=s=>Math.max(...s.poly.map(v=>v.y));
  assert.ok(Math.abs(bottom(rest)-rest.tableY)<1e-6,glass+'/'+bottle+' must touch table');
  assert.ok(rest.m.y<rest.tableY-100,'Mouth must be above the base at rest');
  assert.ok(Math.max(...rest.poly.map(v=>v.x))<245,'Bottle must stand left of glass');
  for(const s of shapes){assert.ok(bottom(s)<=s.tableY+1e-6,'Bottle crosses table');assert.ok(s.poly.every(v=>v.x>=0&&v.x<=600&&v.y>=0&&v.y<=450),'Bottle clipped');}
  assert.ok(pour.m.x===284&&pour.m.y<298,'Pour mouth must be over glass');
  assert.ok(pour.angle>rest.angle&&bottom(pour)<pour.tableY-30,'Bottle must lift and rotate');
  assert.deepEqual(returned,rest);
 }
});

test('stream enters the center of every glass opening from the actual lifted bottle mouth',()=>{
 const run=harness();
 for(const glass of ['cylinder','tapered','faceted','fluted','coupe','round'])for(const bottle of ['slender','bulb','angular','teardrop','prism','flask']){
  run('fresh(false,'+JSON.stringify(glass)+','+JSON.stringify(bottle)+')');
  assert.equal(run('streamGeometry(displayBottle({tilt:0}),glass(0),0,120)'),null);
  for(const tilt of [.8,.9,1])for(const amount of [0,60,120]){
   const x=JSON.parse(run('JSON.stringify(streamGeometry(displayBottle({tilt:'+tilt+'}),glass(0),'+amount+',120))'));
   assert.ok(x,'lifted bottle must reach opening: '+glass+'/'+bottle);
   assert.ok(x.start.y<298&&x.start.x>=246&&x.start.x<=347);
   assert.ok(x.rim.x>=246&&x.rim.x<=300);assert.equal(x.rim.y,300);assert.equal(x.end.x,300);assert.ok(x.end.y>=x.rim.y&&x.end.y<=433);
   assert.ok(x.acc>0&&x.rimT>0&&x.rimT<1);const at=JSON.parse(run('JSON.stringify(jetPoint('+JSON.stringify(x)+','+x.rimT+'))'));assert.ok(Math.abs(at.y-x.rim.y)<1e-6&&Math.abs(at.x-x.rim.x)<1e-6);
  }
  assert.equal(run('WATER_MATERIAL.base'),'#77b5cc');
 }
});

test('liquid preference persists in local checkpoints and rematches without affecting scores',()=>{const run=harness();assert.equal(run('selectedLiquidStyle()'),'watercolor');run('localLiquidStyle="luminous";sync()');assert.equal(run('selectedLiquidStyle()'),'luminous');assert.equal(run('liquidMaterial().edge'),'#91e2ff');assert.equal(run('decodeCheckpoint(makeCheckpoint(state)).liquidStyle'),'luminous');assert.equal(run('decodeCheckpoint({...makeCheckpoint(state),liquidStyle:"invalid"})'),null);run('fresh()');assert.equal(run('selectedLiquidStyle()'),'luminous');runTurn(run,200);assert.equal(run('state.pours[0][0]'),80);run('localLiquidStyle="watercolor";fresh()');runTurn(run,200);assert.equal(run('state.pours[0][0]'),80);});

test('gravity-advected cutoff clears every airborne node without touching authoritative water',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<180;i++)step(STEP)');
 const sample=now=>run(`updateStreamVisual(${now},displayBottle(state.turn),glass(0),state.turn,true,false)`);
 const mass=run('JSON.stringify(state.turn)');sample(1000);assert.ok(run('streamVisual.count')>1);assert.equal(run('JSON.stringify(state.turn)'),mass);
 run('setPour(false)');sample(1008);const before=JSON.parse(run('JSON.stringify(jetNodes.filter(n=>n.active).map(n=>({serial:n.serial,y:n.y,vy:n.vy})))'));
 sample(1040);const after=JSON.parse(run('JSON.stringify(jetNodes.filter(n=>n.active).map(n=>({serial:n.serial,y:n.y,vy:n.vy})))'));
 for(const n of after){const old=before.find(v=>v.serial===n.serial);assert.ok(old&&n.y>old.y&&n.vy>old.vy);}
 for(let now=1056;now<=1504;now+=16)sample(now);
 assert.equal(run('streamVisual.count'),0);assert.equal(run('jetDrops.some(d=>d.active)'),false);assert.equal(run('streamVisual.last'),null);assert.equal(run('state.turn.water'),88);
 run('setPour(true);confirmPour()');assert.equal(run('updateStreamVisual(1520,displayBottle(state.turn),glass(0),state.turn,false,false)'),null);
 assert.equal(run('jetNodes.some(n=>n.active)'),false);
});
test('sprite lip and fixed jet pool stay bounded across all bottle shapes',()=>{
 const run=harness();for(const bottle of ['slender','bulb','angular','teardrop','prism','flask']){
  run('fresh(false,"tapered",'+JSON.stringify(bottle)+');resetStreamVisual();start();setPour(true);for(let i=0;i<180;i++)step(STEP)');
  const e=JSON.parse(run('JSON.stringify(mouthEmitter(displayBottle(state.turn),glass(0),state.turn))'));
  assert.ok(e.strength>.9&&e.y<298&&Math.abs(e.x-300)<53);
  run('updateStreamVisual(1000,displayBottle(state.turn),glass(0),state.turn,true,false)');
  assert.ok(run('streamVisual.count')<=36&&run('streamVisual.count')>1);
  assert.ok(run('jetNodes.filter(n=>n.active).every(n=>jetRadius(n)>=1.35&&jetRadius(n)<=4.8&&Number.isFinite(n.x)&&Number.isFinite(n.y))'));
 }
});
test('art-directed sloshing preserves the exact rendered area and stops in the resting pose',()=>{const run=harness();for(const bottle of ['slender','bulb','angular','teardrop','prism','flask']){run('fresh(false,"tapered",'+JSON.stringify(bottle)+')');for(const k of [0,.25,.8,1])for(const ratio of [.05,.25,.5,.75,.94])for(const slope of [-.06,0,.06]){const error=run('(()=>{const p=displayBottle({tilt:'+k+',water:100}).poly,q=liquidSurfaceGeometry(p,'+ratio+','+slope+');return Math.abs(area(q.wet)/area(p)-'+ratio+')})()');assert.ok(error<.00002,'rendered area changed');}}run('start();setPour(true);for(let i=0;i<180;i++)step(STEP);setPour(false);for(let i=0;i<120;i++)step(STEP)');assert.equal(run('liquidMotion(state.turn,2000,"bottle",true).slope'),0);assert.equal(run('liquidMotion(state.turn,2000,"glass",false).motion'),0);assert.equal(run('state.turn.water'),88);});

test('fixed scene camera fits all vessel sprites without clipping and aligns revealed glasses',()=>{const run=harness();for(const glass of ['cylinder','tapered','faceted','fluted','coupe','round'])for(const bottle of ['slender','bulb','angular','teardrop','prism','flask']){run('fresh(false,'+JSON.stringify(glass)+','+JSON.stringify(bottle)+')');const result=JSON.parse(run('JSON.stringify((()=>{const camera=sceneCamera(false),inside=(x,y)=>x*camera.scale+camera.x>=0&&x*camera.scale+camera.x<=W&&y*camera.scale+camera.y>=0&&y*camera.scale+camera.y<=H;let n=0;for(const water of [0,160])for(let j=0;j<=100;j++){const s=displayBottle({tilt:j/100,water}),p=s.p;for(const x of [0,p.w])for(const y of [0,p.h]){const a=x-p.anchor[0]*p.w,b=y-p.anchor[1]*p.h;if(!inside(s.m.x+a*Math.cos(s.angle)-b*Math.sin(s.angle),s.m.y+a*Math.sin(s.angle)+b*Math.cos(s.angle)))return {ok:false,water,j};n++;}}const g=glass(0),p=profileFor(g);for(const x of [g.x-g.width*p.scale/2,g.x+g.width*p.scale/2])for(const y of [RIM-p.h*p.top,RIM+p.h*(1-p.top)])if(!inside(x,y))return {ok:false,glass:true};const v=sceneCamera(true),aligned=[-150,150].map(d=>(300+d/v.scale)*v.scale+v.x);return {ok:true,n,aligned}})())'));assert.ok(result.ok,glass+'/'+bottle+' '+JSON.stringify(result));assert.equal(result.n,808);assert.ok(Math.abs(result.aligned[0]-150)<1e-9&&Math.abs(result.aligned[1]-450)<1e-9);}});

test('both liquid styles distinguish blue and red for both player contexts',()=>{const run=harness();for(const style of ['watercolor','luminous']){run('localLiquidStyle='+JSON.stringify(style)+';fresh()');const a=run('liquidMaterial(state,0).base'),b=run('liquidMaterial(state,1).base');assert.notEqual(a,b);assert.ok(parseInt(a.slice(5,7),16)>parseInt(a.slice(1,3),16));assert.ok(parseInt(b.slice(1,3),16)>parseInt(b.slice(5,7),16));run('state.turn.player=1');assert.equal(run('liquidMaterial().base'),b);}});

// Prototype selection is presentation-only: same rules, saved state and scoring.
test('experimental luminous materials leave local transfer and checkpoint invariant',()=>{const run=harness();let baseline;for(const v of ['baseline','A','B','C']){run('luminousPrototype='+JSON.stringify(v)+';localLiquidStyle="luminous";fresh()');assert.equal(run('experimentalLuminous()'),v!=='baseline');runTurn(run,200);const result=run('JSON.stringify(makeCheckpoint(state))');if(baseline)assert.equal(result,baseline);else baseline=result;assert.equal(run('emissionPalette(0).light'),'#20caff');assert.equal(run('emissionPalette(1).light'),'#ff4961');}run('localLiquidStyle="watercolor";fresh()');assert.equal(run('experimentalLuminous()'),false);});

// Owner-requested restoration: default classic halo material, never experimental night stage.
test('approved current glow is the default and does not enable the rejected night stage',()=>{const run=harness();assert.equal(run('luminousPrototype'),'current');run('localLiquidStyle="luminous";fresh()');assert.equal(run('experimentalLuminous()'),false);runTurn(run,200);assert.equal(run('state.pours[0][0]'),80);});

 test('flow light is bounded, fades with age, and activates with agitation',()=>{const run=harness();assert.ok(run('flowLight(0,1,.3)')>run('flowLight(.5,1,.3)'));assert.equal(run('flowLight(0,0,.3)'),.065);for(const motion of [0,.5,1])for(let i=0;i<120;i++){const p=JSON.parse(run('JSON.stringify(flowParticle('+i+',5,'+motion+',1))'));assert.ok(p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1&&p.alpha>=0&&p.alpha<=1&&p.size>0);}run('luminousPrototype="flow";localLiquidStyle="luminous";fresh()');assert.equal(run('flowLuminous()'),true);runTurn(run,200);assert.equal(run('state.pours[0][0]'),80);assert.equal(run('experimentalLuminous()'),false);});

 test('coherent current traces are bounded and deterministic; renderer keeps scoring and privacy',()=>{const run=harness();assert.equal(run('luminousPrototype'),'current');for(const impact of [0,.5,1])for(let i=0;i<40;i++){const expr='JSON.stringify(currentTrace('+((i+.5)/40)+','+((i*17%40+.5)/40)+',3.5,'+impact+'))',a=run(expr);assert.equal(a,run(expr));for(const p of JSON.parse(a))assert.ok(p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1);}run('luminousPrototype="current";localLiquidStyle="luminous";fresh()');assert.equal(run('currentLuminous()'),true);assert.equal(run('experimentalLuminous()'),false);runTurn(run,200);assert.equal(run('state.pours[0][0]'),80);assert.equal(run('publicGame(state).pours[0][0]'),null);});

test('curved glass surface stays finite and bounded across all profiles and fill levels',()=>{
 const run=harness();
 const cases=JSON.parse(run(`JSON.stringify(Object.keys(GLASS_PROFILES).flatMap(style=>[.005,.05,.5,.98,1].map(r=>{
  const poly=glassShape({x:300,width:110,style}),geo=glassSurfaceGeometry(poly,r,fillPlane(poly,r),null);
  return {style,r,top:Math.min(...poly.map(p=>p.y)),bottom:Math.max(...poly.map(p=>p.y)),target:area(poly)*r,area:area(geo.wet),points:geo.surfacePoints,outline:geo.wet.length};
 })))`));
 for(const c of cases){
  assert.equal(c.points.length,25);assert.ok(c.outline>=25);
  assert.ok(c.points.every(p=>Number.isFinite(p.x)&&p.y>=c.top&&p.y<=c.bottom));
  assert.ok(c.points[0].y<=c.points[12].y&&c.points.at(-1).y<=c.points[12].y);
  assert.ok(c.area>0&&Math.abs(c.area-c.target)<Math.max(120,c.target*.035));
 }
});
test('visual jet depression, wave packets, overflow and settling never mutate authoritative state',()=>{
 const run=harness();
 run('start();setPour(true);for(let i=0;i<250;i++)step(STEP)');
 const sample=now=>JSON.parse(run(`JSON.stringify(updateSurfaceVisual(${now},state.turn,glass(0),updateStreamVisual(${now},displayBottle(state.turn),glass(0),state.turn,true,false),true,false))`));
 const before=run('JSON.stringify(state.turn)');sample(1000);let q=sample(1100);
 assert.ok(q.drive>.7&&q.packets.length>0);assert.equal(q.spillAt,null);
 assert.equal(run('JSON.stringify(state.turn)'),before);
 const points=JSON.parse(run('JSON.stringify(glassSurfaceGeometry(glassShape(glass(0)),.6,fillPlane(glassShape(glass(0)),.6),surfaceVisual).surfacePoints)'));
 assert.ok(points[12].y>points[3].y);
 run('for(let i=0;i<50;i++)step(STEP)');q=sample(1116);assert.equal(run('state.turn.caught'),120);assert.equal(q.spillAt,null);
 run('for(let i=0;i<4;i++)step(STEP)');q=sample(1132);assert.ok(q.spillAt!==null&&q.spill>0);
 run('setPour(false)');const paused=run('JSON.stringify(state.turn)');sample(1148);q=sample(1300);assert.ok(q.spill>0);
 q=sample(2500);assert.equal(q.spill,0);assert.equal(q.packets.length,0);assert.equal(run('surfaceAnimationActive()'),false);
 assert.equal(run('JSON.stringify(state.turn)'),paused);
 assert.equal(run('updateSurfaceVisual(2516,state.turn,glass(0),null,false,false)'),null);assert.equal(run('surfaceVisual.spillAt'),null);
});
test('reduced motion removes animated waves; visual state resets between private turns',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<310;i++)step(STEP);reduced.matches=true');
 run('updateSurfaceVisual(1000,state.turn,glass(0),{start:{x:284,y:230},end:{x:300,y:300},progress:0},true,false)');
 assert.equal(run('surfaceVisual.packets.length'),0);assert.equal(run('surfaceVisual.drive'),0);
 const old=run('JSON.stringify(state.turn)');run('updateSurfaceVisual(1100,state.turn,glass(0),null,false,false)');assert.equal(run('JSON.stringify(state.turn)'),old);
 assert.equal(run('surfaceVisual.key'),'');assert.equal(run('surfaceVisual.spillAt'),null);
});

test('sprite-calibrated film deposit actual excess at the base and clear after settling',()=>{
 const run=harness();
 const cases=JSON.parse(run(`JSON.stringify(Object.keys(GLASS_PROFILES).flatMap(style=>[-1,1].map(side=>{
  const g={x:300,width:110,style},c=glassCalibration(g);
  return {style,side,c,points:Array.from({length:25},(_,i)=>filmPoint(g,side>0?1:15,i/24)),radius:exteriorRadius(g,c.rimCy)};
 })))`));
 for(const v of cases){assert.ok(v.c.rimRy>0&&v.c.baseRy>0&&v.c.baseCy>v.c.rimCy);
  assert.ok(Math.abs(v.points[0].x-300)<=v.radius+1);
  assert.ok(Math.abs(v.points.at(-1).y-v.c.baseCy)<v.c.baseRy+1);
  assert.ok(v.points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));
 }
 run('start();setPour(true);for(let i=0;i<300;i++)step(STEP)');
 const sample=now=>JSON.parse(run(`JSON.stringify(updateSurfaceVisual(${now},state.turn,glass(0),{start:{x:284,y:230},end:{x:300,y:300},progress:0},true,false))`));
 assert.equal(sample(1000).pool,0);let q;
 for(let i=1;i<=45;i++){run('step(STEP);step(STEP)');q=sample(1000+i*1000/60);if(q.pool>0)assert.ok(q.film.arrived);else assert.ok(q.pending>=0);}
 assert.ok(q.pool>0&&q.pool<=q.missed);
 run('setPour(false)');const mass=run('JSON.stringify(state.turn)');
 for(let i=1;i<=120;i++)run(`updateSurfaceVisual(${1750+i*1000/60},state.turn,glass(0),null,true,false)`);
 assert.equal(run('surfaceVisual.pool'),run('state.turn.missed'));
 assert.equal(run('surfaceVisual.spillAt'),null);assert.equal(run('surfaceAnimationActive()'),false);
 assert.equal(run('JSON.stringify(state.turn)'),mass);
 run('updateSurfaceVisual(3800,state.turn,glass(0),null,false,false)');assert.equal(run('surfaceVisual.pool'),0);
});

test('pour button updates immediately without full UI synchronization',()=>{
 const run=harness();run('start();globalThis.fullSyncs=0;const originalSync=syncVessels;syncVessels=()=>{globalThis.fullSyncs++;originalSync();}');
 run('controlPour(true)');assert.equal(run("$('pour').textContent"),'Pause pour');
 run('controlPour(false)');assert.equal(run("$('pour').textContent"),'Tap to pour');
 assert.equal(run('globalThis.fullSyncs'),0);
 run('controlPour(true);for(let i=0;i<500;i++)step(STEP);syncPourButton()');
 assert.equal(run("$('pour').textContent"),'Bottle empty');assert.equal(run("$('pour').disabled"),true);
 assert.equal(run('state.turn.water'),0);assert.equal(run('state.turn.caught+state.turn.missed'),160);
});
test('online UI key ignores continuous private quantities but retains visible transitions',()=>{
 const run=harness();
 run('start();online.active=true;online.seat=0;online.connected=[true,true];online.socket={readyState:1};');
 const key=run('onlineSnapshotKey()');run('state.turn.caught=40;state.turn.water=120;state.turn.t=1;state.turn.tilt=.9;');
 assert.equal(run('onlineSnapshotKey()'),key);
 for(const change of ['online.pour=true','online.rtt=80','state.turn.water=0','state.turn.phase="result"','online.connected=[true,false]','state.pours[0]=[40,50]']){
  const before=run('onlineSnapshotKey()');run(change);assert.notEqual(run('onlineSnapshotKey()'),before);
 }
});

test('film grid conserves excess, responds to flow and never invents water',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<300;i++)step(STEP);updateSurfaceVisual(1000,state.turn,glass(0),null,true,false)');
 assert.equal(run('surfaceVisual.film.body.length'),768);
 assert.equal(run('surfaceVisual.pool'),0);
 for(let i=1;i<=90;i++){
  run('step(STEP);updateSurfaceVisual('+ (1000+i*1000/120)+',state.turn,glass(0),null,true,false)');
  assert.ok(run('Math.abs(surfaceVisual.pending+surfaceVisual.pool-state.turn.missed)<1e-8'));
  assert.ok(run('surfaceVisual.film.body.every(v=>v>=0&&Number.isFinite(v))'));
 }
 assert.ok(run('surfaceVisual.film.weights.filter(v=>v>0).length')>3);
 assert.ok(run('surfaceVisual.film.arrived'));
 run('setPour(false)');for(let i=91;i<=330;i++)run('updateSurfaceVisual('+(1000+i*1000/120)+',state.turn,glass(0),null,true,false)');
 assert.equal(run('surfaceVisual.pending'),0);assert.equal(run('surfaceVisual.pool'),run('state.turn.missed'));
 assert.equal(run('surfaceAnimationActive()'),false);
});

test('hybrid transport conserves authoritative volume and lands before puddle deposition across 36 vessel pairs',()=>{
 const run=harness();
 const cases=JSON.parse(run(`JSON.stringify((()=>{
  const results=[];
  for(const style of Object.keys(GLASS_PROFILES))for(const bottle of Object.keys(BOTTLE_PROFILES)){
   fresh(false,style,bottle);resetStreamVisual();surfaceVisual=freshSurfaceVisual();start();
   let now=10000,peak=0,arrival=-1,firstPool=-1,ok=true;
   for(let i=0;i<572;i++){
    if(i===0)setPour(true);if(i===380)setPour(false);
    step(STEP);now+=1000/120;
    const g=glass(0),t=state.turn,jet=updateStreamVisual(now,displayBottle(t),g,t,true,false),q=updateSurfaceVisual(now,t,g,jet,true,false);
    peak=Math.max(peak,streamVisual.count);
    if(q.film.arrived&&arrival<0)arrival=i;
    if(q.pool>0&&firstPool<0)firstPool=i;
    ok=ok&&t.water+t.caught+t.missed===160&&Number.isFinite(q.pool)&&q.pool>=0&&q.pool<=t.missed+.001&&Math.abs(q.pool+q.pending-t.missed)<1e-8;
   }
   results.push({style,bottle,peak,arrival,firstPool,ok,settled:!streamVisual.count&&!streamVisual.last&&!surfaceAnimationActive(),pool:surfaceVisual.pool,missed:state.turn.missed});
  }return results;
 })())`));
 assert.equal(cases.length,36);
 for(const c of cases){assert.ok(c.ok,c.style+'/'+c.bottle);assert.ok(c.peak>0&&c.peak<=36);assert.ok(c.arrival>=0&&c.firstPool>=c.arrival);assert.ok(c.settled);assert.equal(c.pool,c.missed);}
});

test('calibrated surface projection and adaptive quality stay bounded and do not alter physics',()=>{
 const run=harness();
 for(const style of ['cylinder','tapered','faceted','fluted','coupe','round']){
  run('fresh(false,'+JSON.stringify(style)+')');
  for(const amount of [1,30,60,119,120]){
   const x=JSON.parse(run(`JSON.stringify((()=>{const g=glass(0),poly=glassShape(g),geo=glassSurfaceGeometry(poly,${amount}/120,glassPlane(g,Math.round(${amount}/120*160)),null),p=projectGlassVolume(g,geo);return {ry:p.ellipseRy,points:p.frontPoints,original:p.surfacePoints,bottom:Math.max(...poly.map(v=>v.y))};})())`));
   assert.ok(x.ry>0&&Number.isFinite(x.ry));
   assert.equal(x.points.length,25);
   assert.ok(x.points.every((p,i)=>Number.isFinite(p.y)&&p.y>=x.original[i].y-1e-6&&p.y<=x.bottom));
  }
 }
 const before=run('JSON.stringify(state.turn)');
 run('for(let i=0;i<60;i++)noteRenderCost(12)');
 assert.equal(run('lowRenderQuality'),true);
 assert.equal(run('qualityResizePending'),true);
 assert.equal(run('JSON.stringify(state.turn)'),before);
});

test('canonical browser physics regenerates the checked-in server module byte-for-byte',()=>{
 const generated=extractPhysics(html);
 const checkedIn=readFileSync(new URL('../server/pour-duel/physics.mjs',import.meta.url),'utf8');
 assert.equal(generated,checkedIn,'Renderer changes must not drift canonical server physics');
});

test('watercolor cached gradients never append duplicate stops across repeated frames',()=>{
 const run=harness();
 const result=JSON.parse(run(`JSON.stringify((()=>{
  state.liquidStyle='watercolor';volumeGradientCache.clear();
  let created=0,stops=0;
  ctx.createLinearGradient=()=>{created++;return {addColorStop(){stops++;}};};
  ctx.save=ctx.restore=ctx.fill=()=>{};
  polygon=()=>({});washPattern=()=>({});
  const poly=[{x:0,y:0},{x:20,y:0},{x:20,y:20},{x:0,y:20}];
  const fx={glass:true,geo:{y:10,wet:poly}};
  for(let i=0;i<1000;i++)paintWaterVolume(poly,.5,10,fx,0);
  return {created,stops,cache:volumeGradientCache.size};
 })())`));
 assert.deepEqual(result,{created:1,stops:3,cache:1});
});

test('hidden surface reset retains all film arrays and clears private residuals in place',()=>{
 const run=harness();
 assert.equal(run(`(()=>{
  start();setPour(true);for(let i=0;i<330;i++)step(STEP);
  updateSurfaceVisual(1000,state.turn,glass(0),null,true,false);
  updateSurfaceVisual(1050,state.turn,glass(0),null,true,false);
  const original=surfaceVisual,film=original.film,arrays=[film.rim,film.body,film.wet,film.weights,film.land];
  for(let i=0;i<100;i++)updateSurfaceVisual(1100+i,state.turn,glass(0),null,false,false);
  return surfaceVisual===original&&surfaceVisual.film===film&&arrays.every((a,i)=>a===[film.rim,film.body,film.wet,film.weights,film.land][i]&&a.every(v=>v===0))&&surfaceVisual.key===''&&surfaceVisual.pool===0&&surfaceVisual.pending===0;
 })()`),true);
});

 test('idle scheduler stops settled frames but keeps active pours, pending network stops and interpolation alive',()=>{
 const run=harness();
 assert.equal(run('needsFrame(1000)'),false);run('start()');assert.equal(run('needsFrame(1000)'),false);
 run('setPour(true)');assert.equal(run('needsFrame(1000)'),true);
 run('step(STEP);setPour(false)');assert.equal(run('needsFrame(1000)'),true);
 run('for(let i=0;i<150;i++)step(STEP)');assert.equal(run('needsFrame(1000)'),false);
 run('online.active=true;online.seat=state.turn.player;online.connected=[true,true];online.socket={readyState:1};online.pour=false;online.lastInput=""');assert.equal(run('needsFrame(1000)'),true);
 run('online.lastInput=JSON.stringify({type:"input",pour:false})');assert.equal(run('needsFrame(1000)'),false);
 run('online.pour=true');assert.equal(run('needsFrame(1000)'),true);
 run('document.hidden=true');assert.equal(run('needsFrame(1000)'),false);
});

// Exercise the actual browser predicate, not a second implementation of it.
test('stream continuity detects the approved translucent body and rejects gaps, faint pixels and wrong player hue',()=>{
 const source=readFileSync(new URL('../scripts/test-pour-duel-online.mjs',import.meta.url),'utf8');
 const predicate=source.match(/^const streamPixels=(.*);$/m)[1];
 const check=(seat,rgba,gap=-1)=>{let row=0;const canvas={width:600,height:450,getAttribute:()=> '1,0,0',getContext:()=>({getImageData:()=>({data:new Uint8ClampedArray(row++===gap?[0,0,0,0]:rgba)})})};
  return vm.runInNewContext('('+predicate+')()', {document:{getElementById:id=>id==='scene'?canvas:{getAttribute:()=>String(seat)}}});};
 for(const [seat,rgb] of [[0,[54,125,175]],[1,[215,105,112]]]){
  assert.equal(check(seat,[...rgb,102]),true);
  assert.equal(check(seat,[...rgb,96]),false);
  assert.equal(check(seat,[...rgb,102],5),false);
  assert.equal(check(1-seat,[...rgb,102]),false);
  assert.equal(check(seat,[0,0,0,0]),false);
 }
});
