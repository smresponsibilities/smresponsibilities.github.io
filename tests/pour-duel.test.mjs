import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../public/pour-duel/index.html', import.meta.url), 'utf8');
const script = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
function harness() {
  const elements = new Map();
  const node = () => ({ textContent:'', value:'', disabled:false, classList:{toggle(){}}, setAttribute(){}, addEventListener(){}, getContext(){return {};} });
  const document = { getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id);}, addEventListener(){}, hidden:false };
  const context = vm.createContext({document,window:{addEventListener(){}},matchMedia:()=>({matches:false}),requestAnimationFrame(){}});
  vm.runInContext(script,context);
  return code => vm.runInContext(code,context);
}
function play(run, track=true) {
  return run(`start(); setPour(true); for(let i=0;i<900;i++){ if(${track}) state.turn.aim=clamp(glass(state.turn.t+.27).x-35,60,540);step(STEP); } JSON.stringify(state.turn)`);
}
test('both players get identical trajectories and results for equal inputs',()=>{
  const run=harness();
  const a=JSON.parse(play(run)); run('next()'); const b=JSON.parse(play(run));
  assert.equal(a.caught,b.caught);assert.equal(a.missed,b.missed);assert.equal(a.phase,'result');
  assert.ok(a.caught>0);assert.equal(a.water+a.caught+a.missed,160);
});
test('no pouring yields zero score; all six turns alternate first player',()=>{
  const run=harness(), order=[];
  for(let i=0;i<6;i++){
    order.push(run('state.turn.player'));run('start();for(let i=0;i<600;i++)step(STEP)');
    assert.equal(run('state.turn.phase'),'result');assert.equal(run('state.turn.caught'),0);run('next()');
  }
  assert.deepEqual(order,[0,1,1,0,0,1]);assert.equal(run('state.finished'),true);
  assert.equal(run('JSON.stringify(state.scores)'),'[0,0]');
  run('next()');assert.equal(run('state.finished'),false);
});
test('scoring cannot double count and no water is created',()=>{
  const run=harness();const a=JSON.parse(play(run,false));assert.equal(a.water+a.caught+a.missed,160);
  const score=run('state.scores[0]');run('complete();for(let i=0;i<600;i++)step(STEP)');
  assert.equal(run('state.scores[0]'),score);
});

test('all rounds conserve volume and matching inputs tie',()=>{
  const run=harness();
  for(let round=0;round<3;round++){
    const a=JSON.parse(play(run));run('next()');const b=JSON.parse(play(run));
    assert.equal(a.caught,b.caught);assert.equal(a.missed,b.missed);
    for(const t of [a,b]){assert.equal(t.water+t.caught+t.missed,160);assert.equal(t.drops.length,0);}
    run('next()');
  }
  assert.equal(run('state.finished'),true);
  assert.equal(run('state.scores[0]'),run('state.scores[1]'));
});
test('reset during active pour removes in-flight liquid and resets scores',()=>{
  const run=harness();run('start();setPour(true);for(let i=0;i<30;i++)step(STEP)');
  assert.ok(run('state.turn.drops.length')>0);
  run('fresh()');
  assert.equal(run('state.turn.drops.length'),0);
  assert.equal(run('state.turn.water'),160);
  assert.equal(run('state.turn.phase'),'ready');
  assert.equal(run('JSON.stringify(state.scores)'),'[0,0]');
});
test('pouring outside the playing phase cannot drain the bottle',()=>{
  const run=harness();run('setPour(true);for(let i=0;i<100;i++)step(STEP)');
  assert.equal(run('state.turn.water'),160);
  run('start();for(let i=0;i<600;i++)step(STEP);setPour(true);for(let i=0;i<100;i++)step(STEP)');
  assert.equal(run('state.turn.water'),160);
});
test('in-flight drops are resolved before score is booked',()=>{
  const run=harness();run('start();for(let i=0;i<460;i++)step(STEP);setPour(true);for(let i=0;i<21;i++)step(STEP)');
  assert.equal(run('state.turn.phase'),'settling');
  assert.equal(run('state.scores[0]'),0);
  assert.ok(run('state.turn.drops.length')>0);
  run('for(let i=0;i<300;i++)step(STEP)');
  assert.equal(run('state.turn.phase'),'result');assert.equal(run('state.turn.drops.length'),0);
  assert.equal(run('state.scores[0]'),run('state.turn.caught'));
});

test('standalone game retains the portfolio design tokens and font',()=>{
  const tokens=readFileSync(new URL('../src/styles/tokens.css',import.meta.url),'utf8');
  for(const key of ['bg','panel','border','ink','dim','screen','radius','border-w','gap','tap','t-water','t-fire','fs-label','fs-body','fs-head','fs-name','fs-mega','dur-fast']){
    const source=tokens.match(new RegExp('--'+key+':\\s*([^;]+);'))[1].trim();
    const game=html.match(new RegExp('--'+key+':\\s*([^;}]+)'))[1].trim();
    assert.equal(game,source,'Token drift: '+key);
  }
  assert.ok(html.includes('/fonts/departure-mono-latin.woff2'));
});
test('all original vector assets exist and the game uses its three gameplay sprites',()=>{
  for(const name of ['bottle','glass','arena','icon','cover']){
    const svg=readFileSync(new URL('../public/pour-duel/assets/'+name+'.svg',import.meta.url),'utf8');
    assert.match(svg,/<svg\b/);assert.match(svg,/<title>/);
    assert.ok(html.includes('/pour-duel/assets/'+name+'.svg'));
    assert.doesNotMatch(svg,/<script\b|<image\b/);
  }
});
