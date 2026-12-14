import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Room,ROOM_TTL} from '../server/pour-duel/room.mjs';
import {createPhysics,STEP_SECONDS} from '../server/pour-duel/physics.mjs';
import {extractPhysics} from '../server/pour-duel/generate-physics.mjs';
const tokens=['A','B','C'].map(c=>c.repeat(43)),both=[true,true];
const hello=(r,action,i,now=1000)=>r.hello({action,token:tokens[i]},now);
function setup(){const r=new Room(undefined,1000);hello(r,'create',0);hello(r,'join',1);return r;}
test('server engine matches browser simulation byte-for-byte',()=>{
 const html=readFileSync(new URL('../public/water-pouring-game/index.html',import.meta.url),'utf8');
 const engine=readFileSync(new URL('../server/pour-duel/physics.mjs',import.meta.url),'utf8');
 assert.equal(extractPhysics(html),engine);
});
test('private room creation, join, resume and two-seat limit',()=>{
 const r=new Room(undefined,1000);
 assert.throws(()=>hello(r,'join',1),/not found/);
 assert.equal(hello(r,'create',0),0);assert.throws(()=>hello(r,'create',2),/exists/);
 assert.equal(hello(r,'join',1),1);assert.throws(()=>hello(r,'join',2),/full/);
 assert.equal(hello(r,'resume',0),0);assert.throws(()=>hello(r,'resume',2),/expired/);
 assert.throws(()=>r.hello({action:'join',token:'bad'},1000),/Invalid/);
 assert.throws(()=>hello(r,'resume',0,r.expires+1),/expired/);
 assert.doesNotMatch(JSON.stringify(r.snapshot(both)),new RegExp(tokens.join('|')));
});
test('reject missing opponent, wrong turn, malformed inputs and forged scores',()=>{
 const r=setup();assert.throws(()=>r.command(0,{type:'next'},[true,false],1001),/Both/);
 assert.throws(()=>r.command(1,{type:'next'},both,1001),/turn/);
 r.command(0,{type:'next'},both,1001);
 for(const msg of [{type:'input',aim:NaN,pour:true},{type:'input',aim:999,pour:true},{type:'input',aim:300,pour:1}])assert.throws(()=>r.command(0,msg,both,1002),/Invalid/);
 assert.throws(()=>r.command(1,{type:'input',aim:300,pour:true},both,1002),/turn/);
 assert.throws(()=>r.command(0,{type:'score',caught:160},both,1002),/Unsupported/);
 assert.throws(()=>r.command(0,{type:'next'},both,1002),/turn/);
});
test('four authoritative turns conserve water, both players receive identical paths',()=>{
 const r=setup(),rows=[];
 for(let i=0;i<4;i++){
  const t=r.game.state.turn;r.command(t.player,{type:'next'},both,1001);
  for(let j=0;j<900;j++){
   if(j%6===0&&t.phase==='playing'){
    const aim=Math.max(60,Math.min(540,240));
    r.command(t.player,{type:'input',aim,pour:true},both,1002+j);
   }
   r.tick(1);
  }
  assert.equal(t.phase,'result');assert.equal(t.water+t.caught+t.missed,160);assert.equal(t.inside.length,0);
  rows.push(t.caught);r.command(t.player,{type:'next'},both,2000+i);
 }
 assert.equal(r.game.state.finished,true);assert.equal(rows.length,4);for(let i=0;i<4;i+=2){assert.equal(rows[i],rows[i+1]);assert.ok(rows[i]>0);}assert.deepEqual(r.game.state.wins,[0,0]);
 assert.throws(()=>r.command(1,{type:'next'},both,3000),/Host/);r.command(0,{type:'next'},both,3000);assert.equal(r.game.state.finished,false);
});
test('stored session resumes with pouring off and no score duplication',()=>{
 const r=setup();r.command(0,{type:'next'},both,1001);r.command(0,{type:'input',aim:300,pour:true},both,1002);r.tick(60);
 const stored=structuredClone(r.save()),restored=new Room(stored,1003);
 assert.equal(restored.game.state.turn.pouring,false);assert.equal(restored.game.state.turn.water,r.game.state.turn.water);
 assert.equal(hello(restored,'resume',0,1004),0);assert.equal(restored.expires,1004+ROOM_TTL);
 assert.equal(restored.game.state.turn.caught,r.game.state.turn.caught);
});

test('stale and duplicate network actions cannot cross phase or rematch boundaries',()=>{
 const r=setup();const ready=r.ticket();
 r.acceptCommand(0,{type:'next',ticket:ready},both,1001);
 assert.throws(()=>r.acceptCommand(0,{type:'next',ticket:ready},both,1002),/Stale/);
 const play=r.ticket();
 r.acceptCommand(0,{type:'input',ticket:play,aim:300,pour:true},both,1003);
 r.tick(900);assert.notEqual(r.ticket(),play);
 assert.throws(()=>r.acceptCommand(0,{type:'input',ticket:play,aim:300,pour:true},both,1004),/Stale/);
 for(let i=0;i<4;i++){const g=r.game.state;if(g.finished)break;if(g.turn.phase==='result')r.command(g.turn.player,{type:'next'},both,2000);if(g.turn.phase==='ready'){r.command(g.turn.player,{type:'next'},both,2001);r.tick(900);}}
 if(!r.game.state.finished)r.command(r.game.state.turn.player,{type:'next'},both,2002);
 assert.equal(r.game.state.finished,true);
 r.acceptCommand(0,{type:'next',ticket:r.ticket()},both,2003);
 assert.notEqual(r.ticket(),ready);
 assert.throws(()=>r.acceptCommand(0,{type:'next',ticket:ready},both,2004),/Stale/);
 const saved=new Room(structuredClone(r.save()),2005);assert.equal(saved.ticket(),r.ticket());
});

test('host chooses moving mode, joiner cannot change it, rematch retains it',()=>{
 const r=new Room(undefined,1000);
 r.hello({action:'create',token:tokens[0],moving:true},1000);
 r.hello({action:'join',token:tokens[1],moving:false},1001);
 assert.equal(r.snapshot(both).game.moving,true);
 assert.throws(()=>r.command(1,{type:'mode',moving:false},both,1002),/Unsupported/);
 for(let i=0;i<4;i++){const t=r.game.state.turn;r.command(t.player,{type:'next'},both,1003);r.tick(900);r.command(t.player,{type:'next'},both,1004);}
 assert.equal(r.game.state.finished,true);r.command(0,{type:'next'},both,1005);assert.equal(r.game.state.moving,true);
 assert.equal(new Room(structuredClone(r.save()),1006).game.state.moving,true);
 const other=new Room(undefined,1000);assert.throws(()=>other.hello({action:'create',token:tokens[0],moving:'yes'},1000),/Invalid game mode/);
});

test('host-selected glass profile is shared and locked across room recovery',()=>{
 const r=new Room(undefined,1000);
 r.hello({action:'create',token:tokens[0],glassStyle:'coupe'},1000);
 r.hello({action:'join',token:tokens[1],glassStyle:'round'},1001);
 assert.equal(r.snapshot(both).game.glassStyle,'coupe');
 assert.equal(new Room(structuredClone(r.save()),1002).game.state.glassStyle,'coupe');
 assert.throws(()=>r.command(1,{type:'glassStyle',glassStyle:'round'},both,1003),/Unsupported/);
 const other=new Room(undefined,1000);
 assert.throws(()=>other.hello({action:'create',token:tokens[0],glassStyle:'__proto__'},1000),/Invalid glass style/);
});

test('host bottle selection is authoritative, valid and retained on reconnect',()=>{
 const r=new Room(undefined,1000);r.hello({action:'create',token:tokens[0],bottleStyle:'prism'},1000);r.hello({action:'join',token:tokens[1],bottleStyle:'flask'},1001);
 assert.equal(r.snapshot(both).game.bottleStyle,'prism');assert.equal(new Room(structuredClone(r.save()),1002).game.state.bottleStyle,'prism');
 assert.throws(()=>r.command(1,{type:'bottleStyle',bottleStyle:'flask'},both,1003),/Unsupported/);
 const other=new Room(undefined,1000);assert.throws(()=>other.hello({action:'create',token:tokens[0],bottleStyle:'__proto__'},1000),/Invalid bottle style/);
});

test('legacy five-round room restarts as a two-round match with a new ticket',()=>{const old=setup(),saved=structuredClone(old.save());saved.game.roundResults=Array.from({length:5},()=>[null,null]);const restored=new Room(saved,1001);assert.equal(restored.game.state.roundResults.length,2);assert.notEqual(restored.ticket(),old.ticket());assert.equal(restored.game.state.turn.phase,'ready');});
