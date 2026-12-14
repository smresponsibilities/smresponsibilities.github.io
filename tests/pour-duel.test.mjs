import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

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
function play(run, track=true) {
  return run(`start(); setPour(true); for(let i=0;i<900;i++){ if(${track}) state.turn.aim=clamp(glass(state.turn.t+.62).x-60,60,540);step(STEP); } JSON.stringify(state.turn)`);
}
test('both players get identical trajectories and results for equal inputs',()=>{
  const run=harness();
  const a=JSON.parse(play(run)); run('next()'); const b=JSON.parse(play(run));
  assert.equal(a.caught,b.caught);assert.equal(a.missed,b.missed);assert.equal(a.phase,'result');
  assert.ok(a.caught>0);assert.equal(a.water+a.caught+a.missed,160);
});
test('no pouring yields zero score; all four turns alternate first player',()=>{
  const run=harness(), order=[];
  for(let i=0;i<4;i++){
    order.push(run('state.turn.player'));run('start();for(let i=0;i<600;i++)step(STEP)');
    assert.equal(run('state.turn.phase'),'result');assert.equal(run('state.turn.caught'),0);run('next()');
  }
  assert.deepEqual(order,[0,1,1,0]);assert.equal(run('state.finished'),true);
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
  for(let round=0;round<2;round++){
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
test('approved watercolor raster is used and rejected table is excluded',()=>{
 const b=readFileSync(new URL('../public/pour-duel/assets/wash-bottle.webp',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.match(html,/src="\/pour-duel\/assets\/wash-bottle\.webp"/);
 assert.doesNotMatch(html,/src="[^"]*(?:table|arena\.svg|glass\.svg|bottle\.svg)/);
});
test('player pigments differ without changing simulation',()=>{
 const run=harness();assert.notEqual(run('pigments[0].base'),run('pigments[1].base'));
 const a=JSON.parse(play(run));run('next()');const b=JSON.parse(play(run));assert.equal(a.caught,b.caught);
});
test('water surface remains world horizontal and its clipped area tracks fill',()=>{
 const run=harness();
 for(const tilt of [0,.25,.5,1]) for(const ratio of [.1,.25,.5,.75,.9]){
  const actual=run(`state.turn.tilt=${tilt}; {const p=bottleShape(state.turn).poly;area(clipBelow(p,fillPlane(p,${ratio})))/area(p)}`);
  assert.ok(Math.abs(actual-ratio)<.0001);
 }
});
test('visual splash history is bounded and does not add volume',()=>{
 const run=harness();run("for(let i=0;i<100;i++)splash(state.turn,300,224,'catch')");
 assert.equal(run('state.turn.splashes.length'),36);assert.equal(run('state.turn.caught'),0);assert.equal(run('state.turn.water'),160);
});
test('canonical page name is descriptive and accurately distinguishes the trend',()=>{
 assert.match(html,/<title>2 Player Water Pouring Game/);
 assert.match(html,/rel="canonical" href="https:\/\/shivammahajan\.com\/water-pouring-game\//);
 assert.match(html,/higher amount wins, regardless of the previous rounds/);
});

test('captured water travels inside the glass before the turn completes',()=>{
 const run=harness();
 run('start();state.turn.drops.push({x:glass(0).x,y:RIM-.1,vx:0,vy:100});state.turn.water--;state.turn.phase="settling";step(STEP)');
 assert.equal(run('state.turn.caught'),1);
 assert.equal(run('state.turn.inside.length'),1);
 assert.equal(run('state.turn.phase'),'settling');
 run('for(let i=0;i<200;i++)step(STEP)');
 assert.equal(run('state.turn.inside.length'),0);
 assert.equal(run('state.turn.phase'),'result');
 assert.equal(run('state.scores[0]'),1);
});

test('round wins decide match without cumulative volume tiebreak',()=>{
 const run=harness();
 // Each wins one round; larger cumulative volume must not break the tie.
 const pairs=[[2,1],[0,160]];
 for(let r=0;r<2;r++)for(let k=0;k<2;k++){
  run('start();state.turn.caught='+pairs[r][run('state.turn.player')]+';state.turn.phase="settling";complete()');
  run('next()');
 }
 assert.equal(run('state.finished'),true);
 assert.equal(run('JSON.stringify(state.wins)'),'[1,1]');
 assert.equal(run('JSON.stringify(state.scores)'),'[2,161]');
 assert.equal(run('winner(state.wins)'),null);
 assert.match(run("$('message').textContent"),/Match drawn/);
});
test('equal per-round water gives neither player a win, no double booking',()=>{
 const run=harness();
 for(let i=0;i<4;i++){run('start();state.turn.caught=40;state.turn.phase="settling";complete();complete();next()');}
 assert.equal(run('JSON.stringify(state.wins)'),'[0,0]');
 assert.equal(run('JSON.stringify(state.roundResults)'),'[[40,40],[40,40]]');
 assert.match(run("$('message').textContent"),/Match drawn/);
 run('next()');assert.equal(run('JSON.stringify(state.roundResults)'),'[[null,null],[null,null]]');
});
test('page is game-first, indexable, canonical and has truthful structured data, no breadcrumbs',()=>{
 const metadata=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const game=metadata['@graph'].find(n=>n['@type']?.includes('VideoGame'));
 assert.equal(game.offers.price,0);assert.equal(game.numberOfPlayers.minValue,2);
 assert.equal(game.numberOfPlayers.maxValue,2);assert.equal(game.url,'https://shivammahajan.com/water-pouring-game/');
 assert.equal(game.aggregateRating,undefined);assert.equal(game.review,undefined);
 assert.doesNotMatch(html,/BreadcrumbList|aria-label="Breadcrumb/i);
 assert.equal((html.match(/<h1>/g)||[]).length,1);
 assert.match(html,/<h1>2 Player Water Pouring Game<\/h1>\s*<p class="intro">Water pouring game/);
 assert.ok(html.indexOf('id="action"')<html.indexOf('id="how-to-play"'));
 assert.match(html,/<meta name="robots" content="index, follow, max-image-preview:large">/);
 assert.match(html,/<meta name="description" content=".{110,160}">/);
 assert.match(readFileSync(new URL('../astro.config.mjs',import.meta.url),'utf8'),/https:\/\/shivammahajan\.com\/water-pouring-game\//);
 for(const file of ['../src/pages/index.astro','../src/pages/projects/index.astro'])assert.match(readFileSync(new URL(file,import.meta.url),'utf8'),/href="\/water-pouring-game\/"/);
});

test('multiscale pigment is deterministic, periodic and nonuniform',()=>{
 const run=harness();
 const data=JSON.parse(run('JSON.stringify(Array.from({length:64},(_,i)=>pigmentDensity(i/64,.31)))'));
 assert.ok(data.every(x=>x>=0&&x<=1));
 assert.ok(Math.max(...data)-Math.min(...data)>.12);
 assert.ok(run('Math.abs(pigmentDensity(.32,.17)-pigmentDensity(1.32,.17))')<1e-10);
 assert.ok(run('Math.abs(pigmentDensity(.32,.17)-pigmentDensity(.32,1.17))')<1e-10);
 assert.equal(run('JSON.stringify(washPixel(.2,.3,pigments[0]))'),run('JSON.stringify(washPixel(.2,.3,pigments[0]))'));
 assert.notEqual(run('JSON.stringify(washPixel(.2,.3,pigments[0]))'),run('JSON.stringify(washPixel(.2,.3,pigments[1]))'));
});
test('ribbon never bridges separate pours or missing captured particles',()=>{
 const run=harness();
 assert.equal(run('streamGroups([{id:1,burst:1,x:0,y:0},{id:2,burst:1,x:0,y:4},{id:3,burst:2,x:0,y:8},{id:5,burst:2,x:0,y:12}]).length'),3);
});
test('cached glass surface equals direct area inversion at every round and fill',()=>{
 const run=harness();
 assert.ok(run('(()=>{for(const width of [110,96,82])for(let caught=0;caught<=160;caught++){const g={x:327,width};if(Math.abs(glassPlane(g,caught)-fillPlane(glassShape(g),caught/160))>1e-7)return false;}return glassPlanes.size===483;})()'));
});

test('three approved static rasters and no baked liquid sprites',()=>{
 for(const name of ['bottle','glass','background']){
  const b=readFileSync(new URL('../public/pour-duel/assets/wash-'+name+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.ok(html.includes('/pour-duel/assets/wash-'+name+'.webp'));
 }
 assert.doesNotMatch(html,/<img[^>]*src="[^"]*(?:stream|watercolor_arc|coral_watercolor)/i);
});
test('mouth anchor and sprite geometry share the same world coordinate',()=>{
 const run=harness();
 for(const tilt of [0,.2,.5,1]){
  run('state.turn.tilt='+tilt);
  assert.equal(run('bottleShape(state.turn).m.x'),run('mouth(state.turn).x'));
  assert.equal(run('bottleShape(state.turn).m.y'),run('mouth(state.turn).y'));
 }
});

test('continuous captured stream crosses the rim but never joins a missed particle',()=>{
 const run=harness();
 const g='{x:300,width:110}';
 assert.equal(run(`streamGroups([{id:1,burst:1,inside:true,x:300,y:RIM+8},{id:2,burst:1,x:301,y:RIM-8}],${g}).length`),1);
 assert.equal(run(`streamGroups([{id:1,burst:1,inside:true,x:300,y:RIM+18},{id:2,burst:1,x:301,y:RIM+4}],${g}).length`),2);
 assert.equal(run(`streamGroups([{id:1,burst:1,inside:true,x:350,y:RIM+6},{id:2,burst:1,x:355,y:RIM-4}],${g}).length`),2);
 assert.equal(run(`streamGroups([{id:1,burst:1,inside:true,x:300,y:RIM+8},{id:3,burst:1,x:301,y:RIM-8}],${g}).length`),2);
});

test('display interpolation preserves authoritative scores and never joins unrelated turns',()=>{
 const run=harness();
 assert.equal(run("(()=>{const a=newTurn(0,0),b=newTurn(0,0);a.x=100;b.x=200;b.caught=22;return blendTurn(a,b,.5).x})()"),150);
 assert.equal(run("(()=>{const a=newTurn(0,0),b=newTurn(0,0);b.caught=22;return blendTurn(a,b,.5).caught})()"),22);
 assert.equal(run("(()=>{const a=newTurn(0,0),b=newTurn(0,1);b.x=400;return blendTurn(a,b,.5).x})()"),400);
});
test('input lease is renewed and blur releases network pouring',()=>{
 assert.match(html,/now-online.lastSent<250/);
 assert.match(html,/function clearInput\(\)\{keys.clear\(\);dragging=null;controlPour\(false\)/);
});
test('feedback remains opt-in and uses no external media',()=>{
 assert.match(html,/soundOn=false,hapticOn=false/);
 assert.match(html,/audio.resume\(\)/);
 assert.match(html,/id="sound-toggle"/);
});

test('UX shows active player, phase, countdown and separates secondary controls',()=>{
 const run=harness();
 assert.equal(run("$('turn-name').textContent"),'Blue · Ready');
 assert.equal(run("$('turn-tag0').hidden"),false);
 assert.equal(run("$('turn-tag1').hidden"),true);
 run('start();for(let i=0;i<120;i++)step(STEP);sync()');
 assert.equal(run("$('turn-name').textContent"),'Blue · Aiming');
 assert.equal(run("$('action').textContent"),'Turn in progress');
 run('setPour(true);sync()');
 assert.equal(run("$('turn-name').textContent"),'Blue · Pouring');
 assert.ok(Math.abs(run("$('time-track').value")-3)<.0001);
 assert.ok(html.indexOf('class="utility-bar"')>html.indexOf('id="scene"'));
 assert.match(html,/aria-label="Seconds remaining"/);
});
test('online status is computed before live-region update',()=>{
 assert.match(html,/msg=syncOnlineControls\(msg\);\s*if\(\$\('message'\).textContent!==msg\)/);
 assert.match(html,/online.active\?'Next player is up.':'Pass the device.'/);
});

test('handoff target respects maximum water and match ties',()=>{
 const run=harness();
 assert.equal(run('handoffInfo(state)'),null);
 run("state.turn=newTurn(0,1);state.roundResults[0]=[160,null];sync()");
 assert.match(run("$('handoff-detail').textContent"),/160 mL to tie/);
 run("state.roundResults[0]=[39,null];sync()");
 assert.match(run("$('handoff-detail').textContent"),/40 mL to win/);
 run("state.roundResults[0]=[39,39];state.turn.phase='result';sync()");
 assert.equal(run("$('round-outcome0').textContent"),'Tie');
 assert.equal(run("$('handoff-title').textContent"),'Round tied');
});
test('room field accepts a code or invitation link and rejects invalid input',()=>{
 const run=harness();
 assert.equal(run("normalizeRoomCode(' abcdef2345 ')"),'ABCDEF2345');
 assert.equal(run("normalizeRoomCode('https://shivammahajan.com/water-pouring-game/?room=abcdef2345')"),'ABCDEF2345');
 assert.equal(run("normalizeRoomCode('https://example.com/?room=bad')"),'');
 assert.equal(run("normalizeRoomCode('ABCDEF23456')"),'');
 assert.equal(run("$('room-create').disabled"),true);
});

test('live target handles a perfect opponent, tie and already-beaten score',()=>{
 const run=harness();run("state.turn=newTurn(0,1);state.roundResults[0]=[39,null];sync()");
 assert.equal(run("$('target-text').textContent"),'Target: 40 mL to win');
 run('state.turn.caught=39;sync()');assert.equal(run("$('target-gap').textContent"),'1 mL to go');
 run('state.turn.caught=40;sync()');assert.equal(run("$('target-gap').textContent"),'Target reached');
 run('state.roundResults[0]=[160,null];state.turn.caught=159;sync()');
 assert.equal(run("$('target-gap').textContent"),'1 mL to tie');
});
test('in-flight water is displayed without counting accepted drops twice',()=>{
 const run=harness();run('start();setPour(true);for(let i=0;i<20;i++)step(STEP);sync()');
 assert.equal(run("$('flight-count').textContent"),run('state.turn.drops.length'));
 assert.equal(run("$('flight-note').hidden"),false);
});
test('pointer aims the bottle opening and clamps to legal bounds',()=>{
 const run=harness();assert.equal(run('pointerAim(300)+mouth({x:0,tilt:1}).x'),300);
 assert.equal(run('pointerAim(0)'),60);assert.equal(run('pointerAim(600)'),540);
});

test('art-first layout places play before explanatory copy and keeps one contextual action',()=>{
 assert.ok(html.indexOf('id="scene"')<html.indexOf('id="action"'));
 assert.ok(html.indexOf('id="action"')<html.indexOf('<h1>'));
 assert.match(html,/class="wordmark"><img src="\/pour-duel\/assets\/pour-duel-symbol\.webp"/);
 assert.match(html,/data-phase="playing"\] #action/);
 assert.match(html,/id="play" data-phase="ready"/);
});

test('classic glass is stationary across both rounds; moving challenge is optional',()=>{
 const run=harness();assert.equal(run('state.moving'),false);
 assert.equal(run("JSON.stringify([glass(0),glass(1),glass(4)])"),'[{"x":300,"width":110,"style":"tapered"},{"x":300,"width":110,"style":"tapered"},{"x":300,"width":110,"style":"tapered"}]');
 run('fresh(true)');assert.equal(run('state.moving'),true);assert.notEqual(run('glass(0).x'),run('glass(1).x'));
 run('start();sync()');assert.equal(run("$('moving-glass').disabled"),true);
 run('fresh()');assert.equal(run('state.moving'),true);assert.equal(run('state.roundResults.length'),2);
});

test('paper rendering preserves aspect ratio and caches a single wash',()=>{
 assert.match(html,/periodicNoise\(x,y,7,6,81\)/);
 assert.match(html,/paperCache=layer;paperCacheKey=key/);
 assert.match(html,/configureCanvas\(\);/);
 assert.match(html,/ctx.setTransform\(w\/W,0,0,h\/H,0,0\)/);
 assert.match(html,/glassContactWash\(g\)/);
});

test('six selectable glass profiles have monotonic fill planes and matched openings',()=>{
 const run=harness();assert.equal(run('Object.keys(GLASS_PROFILES).length'),6);
 for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"]){
  run("fresh(false,"+JSON.stringify(n)+")");
  assert.equal(run('glass(0).style'),n);
  assert.equal(run('glass(0).width'),110);
  assert.ok(run('(()=>{const g=glass(0);let prev=Infinity;for(let m=0;m<=160;m++){const y=glassPlane(g,m);if(!Number.isFinite(y)||y>prev+1e-7)return false;prev=y;}return true;})()'));
  assert.ok(html.includes('/pour-duel/assets/glass-'+n+'.webp'));
  run('start();sync()');assert.equal(run("$('glass-style').disabled"),true);
 }
});
test('bioluminescence is display-only, clipped, seeded and reduced-motion aware',()=>{
 assert.match(html,/function luminousPaint\(/);
 assert.match(html,/ctx\.clip\(path\)/);
 assert.match(html,/hash01\(ix,iy,177\)/);
 assert.match(html,/luminousPaint\(path,p,top,bottom,anchor,opacity\)/);
 assert.doesNotMatch(html,/<img[^>]*src="[^"]*bioluminescent/i);
});

test('six selectable bottles have their own mouth anchors and liquid silhouettes',()=>{
 const run=harness();
 for(const n of ["slender","bulb","angular","teardrop","prism","flask"]){
  run("fresh(false,'tapered',"+JSON.stringify(n)+")");
  assert.equal(run('state.bottleStyle'),n);
  assert.ok(run('bottleShape(state.turn).poly.length>=8'));
  assert.ok(run('(()=>{const s=bottleShape(state.turn);return s.m.x===mouth(state.turn).x&&s.m.y===mouth(state.turn).y&&area(s.poly)>1000})()'));
  const b=readFileSync(new URL('../public/pour-duel/assets/bottle-'+n+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
  run('start();sync()');assert.equal(run("$('bottle-style').disabled"),true);
 }
 run("fresh(false,'tapered','__proto__')");assert.equal(run('state.bottleStyle'),'slender');
});

test('illustrated vessel controls cycle and lock during play',()=>{const run=harness();run("cycleVessel('glass',1)");assert.equal(run('state.glassStyle'),'faceted');run("cycleVessel('glass',-1);cycleVessel('bottle',-1)");assert.equal(run('state.bottleStyle'),'flask');run("start();cycleVessel('bottle',1)");assert.equal(run('state.bottleStyle'),'flask');});

test('local checkpoint stores only safe boundaries and derives scores',()=>{
 const run=harness();assert.ok(run('decodeCheckpoint(makeCheckpoint(state))!==null'));
 run('start()');assert.equal(run('makeCheckpoint(state)'),null);
 run('setPour(true);for(let i=0;i<900;i++)step(STEP)');
 assert.ok(run('(()=>{const c=makeCheckpoint(state),s=decodeCheckpoint(c);return s.turn.caught===state.turn.caught&&s.turn.phase==="result"&&s.scores[0]===state.scores[0]})()'));
 assert.equal(run('(()=>{const c=makeCheckpoint(state);c.results[1][1]=50;return decodeCheckpoint(c)})()'),null);
 assert.equal(run('(()=>{const c=makeCheckpoint(state);c.water++;return decodeCheckpoint(c)})()'),null);
 assert.equal(run('(()=>{const c=makeCheckpoint(state);c.bottleStyle="__proto__";return decodeCheckpoint(c)})()'),null);
});
test('completed match checkpoint preserves two-round result',()=>{
 const run=harness();for(let i=0;i<4;i++)run('start();for(let i=0;i<600;i++)step(STEP);next()');
 assert.ok(run('(()=>{const s=decodeCheckpoint(makeCheckpoint(state));return s.finished&&s.round===2&&s.wins[0]===0&&s.wins[1]===0})()'));
});
test('approved logo is a real WebP and invites expose only the public room code',()=>{
 assert.match(html,/searchParams.set\('room',code\)/);assert.match(html,/navigator.share\(/);
 const bytes=readFileSync(new URL('../public/pour-duel/assets/pour-duel-symbol.webp',import.meta.url));
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
});

test('storage reload restores completed result and restarts unfinished turn',()=>{
 const entries=new Map(),storage={getItem:key=>entries.get(key)??null,setItem:(key,value)=>entries.set(key,value)};
 const node=()=>({textContent:'',value:'',disabled:false,classList:{toggle(){}},setAttribute(){},addEventListener(){},getContext(){return {}}});
 function boot(){const elements=new Map(),document={getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id);},addEventListener(){},hidden:false};const context=vm.createContext({document,window:{addEventListener(){}},matchMedia:()=>({matches:false}),requestAnimationFrame(){},localStorage:storage});vm.runInContext(script,context);return code=>vm.runInContext(code,context);}
 let run=boot();run("fresh(false,'coupe','flask');start();setPour(true);for(let i=0;i<100;i++)step(STEP)");
 run=boot();assert.equal(run('state.turn.phase'),'ready');assert.equal(run('state.turn.water'),160);assert.equal(run('state.glassStyle'),'coupe');assert.equal(run('state.bottleStyle'),'flask');
 run('start();setPour(true);for(let i=0;i<900;i++)step(STEP)');const caught=run('state.turn.caught');
 run=boot();assert.equal(run('state.turn.phase'),'result');assert.equal(run('state.turn.caught'),caught);run('next()');
 run=boot();assert.equal(run('state.turn.player'),1);assert.equal(run('state.turn.phase'),'ready');assert.equal(run('state.scores[0]'),caught);
});

test('header uses the symbol only and has its own favicon',()=>{assert.match(html,/<span class="wordmark"><img src="\/pour-duel\/assets\/pour-duel-symbol\.webp" width="322" height="384" alt="Pour Duel"><\/span>/);assert.match(html,/<link rel="icon" type="image\/webp" href="\/pour-duel\/assets\/pour-duel-symbol\.webp">/);assert.doesNotMatch(html,/<header>[^\n]*A game for two/);});
