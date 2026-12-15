import vm from 'node:vm';import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {Room,ROOM_TTL,SimultaneousRoom} from '../server/pour-duel/room.mjs';import {extractPhysics} from '../server/pour-duel/generate-physics.mjs';
const both=[true,true],tokens=['A','B','C'].map(c=>c.repeat(43));
function setup(){const r=new Room(undefined,1000);r.hello({action:'create',token:tokens[0]},1000);r.hello({action:'join',token:tokens[1]},1000);return r;}
const cmd=(r,seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(),...fields},both,1001);
function turn(r,ticks){const p=r.game.state.turn.player;cmd(r,p,'next');cmd(r,p,'input',{pour:true});r.tick(ticks);cmd(r,p,'confirm');}
test('generated engine matches browser',()=>assert.equal(extractPhysics(readFileSync(new URL('../public/water-pouring-game/index.html',import.meta.url),'utf8')),readFileSync(new URL('../server/pour-duel/physics.mjs',import.meta.url),'utf8')));
test('private room rejects third seat and unauthorized resume',()=>{const r=setup();assert.throws(()=>r.hello({action:'join',token:tokens[2]},1001),/full/);assert.throws(()=>r.hello({action:'resume',token:tokens[2]},1001),/expired/);assert.equal(r.hello({action:'resume',token:tokens[0]},1002),0);assert.doesNotMatch(JSON.stringify(r.snapshot(both)),new RegExp(tokens.join('|')));});
test('only active player may add or confirm, no aim or forged score',()=>{const r=setup();cmd(r,0,'next');for(const [seat,type,fields] of [[1,'input',{pour:true}],[1,'confirm',{}],[0,'input',{pour:true,aim:300}],[0,'input',{pour:1}],[0,'score',{caught:120}]])assert.throws(()=>cmd(r,seat,type,fields));assert.throws(()=>r.command(0,{type:'input',pour:true},[true,false],1002),/Both/);});
test('wire snapshot redacts exact amount, timing and first confirmed result',()=>{const r=setup();cmd(r,0,'next');cmd(r,0,'input',{pour:true});r.tick(310);let s=r.snapshot(both).game;assert.equal(s.turn.caught,0);assert.equal(s.turn.missed,0);assert.equal(s.turn.water,160);assert.equal(s.turn.t,0);cmd(r,0,'confirm');s=r.snapshot(both).game;assert.deepEqual(s.pours[0],[null,null]);assert.deepEqual(s.roundResults[0],[null,null]);assert.deepEqual(s.scores,[0,0]);cmd(r,0,'next');turn(r,250);assert.deepEqual(r.snapshot(both).game.pours[0],[124,100]);assert.deepEqual(r.game.state.wins,[0,1]);});
test('confirm is irreversible and stale commands rejected across handoff',()=>{const r=setup();cmd(r,0,'next');const ticket=r.ticket();cmd(r,0,'confirm');assert.throws(()=>r.acceptCommand(0,{type:'confirm',ticket},both,1002),/Stale/);assert.throws(()=>cmd(r,0,'input',{pour:true}),/turn/);cmd(r,0,'next');assert.throws(()=>cmd(r,0,'next'),/turn/);});
test('six-turn match and rematch preserve authoritative rules',()=>{const r=setup();for(const n of [200,250,300,250,200,250]){const p=r.game.state.turn.player;turn(r,n);cmd(r,p,'next');}assert.equal(r.game.state.finished,true);assert.deepEqual(r.game.state.wins,[0,3]);assert.throws(()=>cmd(r,1,'next'),/Host/);cmd(r,0,'next');assert.equal(r.game.state.finished,false);assert.deepEqual(r.game.state.pours,[[null,null],[null,null],[null,null]]);});
test('recovery preserves sealed amount without resuming flow',()=>{const r=setup();cmd(r,0,'next');cmd(r,0,'input',{pour:true});r.tick(200);const restored=new Room(structuredClone(r.save()),1002);assert.equal(restored.game.state.turn.pouring,false);assert.equal(restored.game.state.turn.caught,80);assert.equal(restored.snapshot(both).game.turn.caught,0);cmd(restored,0,'confirm');assert.equal(restored.game.state.pours[0][0],80);assert.equal(restored.snapshot(both).game.pours[0][0],null);});
test('old aim-mode checkpoint restarts with fresh generation',()=>{const r=setup(),save=structuredClone(r.save());delete save.game.blind;const restored=new Room(save,1002);assert.equal(restored.game.state.blind,4);assert.notEqual(restored.ticket(),r.ticket());});
test('host vessel selection remains shared; moving mode is disabled',()=>{const r=new Room(undefined,1000);r.hello({action:'create',token:tokens[0],moving:true,glassStyle:'coupe',bottleStyle:'flask'},1000);r.hello({action:'join',token:tokens[1],glassStyle:'round'},1000);assert.equal(r.game.state.glassStyle,'coupe');assert.equal(r.game.state.bottleStyle,'flask');assert.equal(r.game.state.moving,false);});

test('host selects match length, guests cannot override it, recovery and rematch preserve it',()=>{for(const n of [3,5,7,9]){let r=new Room(undefined,1000);r.hello({action:'create',token:tokens[0],totalRounds:n},1000);r.hello({action:'join',token:tokens[1],totalRounds:9},1000);assert.equal(r.game.state.totalRounds,n);for(let i=0;i<2*n;i++){const p=r.game.state.turn.player;turn(r,200+i%2*50);cmd(r,p,'next');if(i===0)r=new Room(structuredClone(r.save()),1002);}assert.equal(r.game.state.finished,true);assert.equal(r.game.state.roundResults.length,n);assert.equal(r.game.state.wins.reduce((a,b)=>a+b),n);cmd(r,0,'next');assert.equal(r.game.state.totalRounds,n);}});
test('invalid room round counts rejected',()=>{for(const n of [0,1,2,4,6,8,10,'5',null,2.5]){const r=new Room(undefined,1000);assert.throws(()=>r.hello({action:'create',token:tokens[0],totalRounds:n},1000),/Invalid round count/);assert.equal(r.players[0],null);}});

test('authenticated seat sees own live and sealed pour, never opponent’s exact state',()=>{const r=setup();cmd(r,0,'next');cmd(r,0,'input',{pour:true});r.tick(200);const own=r.snapshot(both,0).game,other=r.snapshot(both,1).game;assert.equal(own.turn.caught,80);assert.equal(own.turn.water,80);assert.equal(other.turn.caught,0);assert.equal(other.turn.water,160);assert.equal(other.turn.pouring,false);assert.equal(other.turn.t,0);cmd(r,0,'confirm');assert.equal(r.snapshot(both,0).game.privatePour,80);assert.equal(r.snapshot(both,1).game.privatePour,null);cmd(r,0,'next');cmd(r,1,'next');cmd(r,1,'input',{pour:true});r.tick(250);assert.equal(r.snapshot(both,0).game.turn.caught,0);assert.equal(r.snapshot(both,0).game.privatePour,80);assert.equal(r.snapshot(both,1).game.turn.caught,100);assert.equal(r.snapshot(both,1).game.privatePour,null);cmd(r,1,'confirm');for(const seat of [0,1])assert.deepEqual(r.snapshot(both,seat).game.pours[0],[80,100]);});
test('tied round repeats and invalidates old ticket; odd decisive rounds guarantee winner',()=>{const r=setup();turn(r,200);cmd(r,0,'next');turn(r,200);const old=r.ticket();cmd(r,1,'next');assert.equal(r.game.state.round,0);assert.equal(r.game.state.order,0);assert.deepEqual(r.game.state.scores,[0,0]);assert.notEqual(r.ticket(),old);assert.throws(()=>r.acceptCommand(1,{type:'next',ticket:old},both,1002),/Stale/);for(const n of [200,250,200,250,200,250]){const p=r.game.state.turn.player;turn(r,n);cmd(r,p,'next');}assert.equal(r.game.state.finished,true);assert.equal(r.game.state.wins.reduce((x,y)=>x+y),3);assert.notEqual(r.game.state.wins[0],r.game.state.wins[1]);});

test('Worker pauses its timer and never broadcasts private tick cadence to the opponent',async()=>{
 let now=1000,nextTimer=0,ready,stored;const timers=new Map(),writes=[];
 class Clock extends Date{static now(){return now;}}
 const peers=[0,1].map(seat=>({readyState:1,a:{seat,window:now,count:0},messages:[],deserializeAttachment(){return this.a;},serializeAttachment(a){this.a=a;},send(raw){this.messages.push(JSON.parse(raw));},close(){this.readyState=3;}}));
 const ctx={getWebSockets:()=>peers,blockConcurrencyWhile(fn){ready=fn();},storage:{async get(){return stored;},async put(key,data){stored=structuredClone(data);writes.push(stored);},async setAlarm(){}}};
 const source=readFileSync(new URL('../server/pour-duel/worker.mjs',import.meta.url),'utf8');
 const Worker=vm.runInNewContext('class PourRoom'+source.split('export class PourRoom')[1]+'\nPourRoom',{DurableObject:class{constructor(ctx,env){this.ctx=ctx;this.env=env;}},Room,Date:Clock,structuredClone,setInterval(fn){const id=++nextTimer;timers.set(id,fn);return id;},clearInterval(id){timers.delete(id);}});
 let worker=new Worker(ctx,{});await ready;worker.room.hello({action:'create',token:tokens[0]},now);worker.room.hello({action:'join',token:tokens[1]},now);
 const command=async(seat,type,fields={})=>worker.webSocketMessage(peers[seat],JSON.stringify({type,ticket:worker.room.ticket(),...fields}));
 const advance=async(count)=>{for(let i=0;i<count;i++){now+=50;for(const fn of [...timers.values()])fn();await Promise.resolve();}await worker.saveChain;};
 await command(0,'next');assert.equal(timers.size,0,'ready to pour is idle');
 const before=peers[1].messages.length;
 await command(0,'input',{pour:true});assert.equal(timers.size,1);await advance(6);
 assert.ok(worker.room.game.state.turn.caught>0);assert.equal(peers[1].messages.length,before,'opponent receives no private tick or input events');
 await command(0,'input',{pour:false});const amount=worker.room.game.state.turn.caught;await advance(20);
 assert.equal(timers.size,0);assert.equal(worker.room.game.state.turn.tilt,0);assert.equal(worker.room.game.state.turn.caught,amount);assert.equal(stored.game.turn.caught,amount);assert.equal(peers[1].messages.length,before);
 const sent=peers[0].messages.length,writeCount=writes.length;await advance(200);assert.equal(peers[0].messages.length,sent);assert.equal(writes.length,writeCount);
 worker=new Worker(ctx,{});await ready;assert.equal(timers.size,0);assert.equal(worker.room.game.state.turn.caught,amount);
 await command(0,'input',{pour:true});await advance(4);assert.ok(worker.room.game.state.turn.caught>amount);
 await advance(40);assert.equal(timers.size,0,'lost heartbeat expires flow and settles tilt');
 const after=worker.room.game.state.turn.caught;await command(0,'confirm');assert.equal(worker.room.game.state.pours[0][0],after);assert.ok(peers[1].messages.length>before);
});


test('simultaneous private rooms enforce lobby start, capacity, sealed reveals, ready barrier and rematch',()=>{
 for(const capacity of [1000,2000])for(const n of [3,5,7,9]){
  let r=new SimultaneousRoom(undefined,1000);
  r.hello({protocol:2,action:'create',token:tokens[0],totalRounds:n,bottleCapacity:capacity},1000);
  r.hello({protocol:2,action:'join',token:tokens[1],totalRounds:9,bottleCapacity:capacity===1000?2000:1000},1000);
  const cmd=(seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(seat),...fields},both,1001);
  assert.equal(r.bottleCapacity,capacity);assert.equal(r.cupCapacity,Math.floor(capacity*.75/n));assert.equal(r.flowRate,r.cupCapacity/2);assert.equal(r.carryBottle,true);assert.equal(r.totalRounds,n);
  assert.throws(()=>cmd(1,'next'),/Host/);assert.throws(()=>cmd(0,'input',{pour:true}),/Invalid/);
  assert.throws(()=>r.acceptCommand(0,{type:'next',ticket:r.ticket(0)},[true,false],1001),/Both/);
  cmd(0,'next');assert.equal(r.stage,'playing');
  for(let round=0;round<n;round++){
   for(const seat of [0,1]){const used=r.pours.slice(0,round).reduce((sum,p)=>sum+p[seat],0);assert.equal(r.turns[seat].water,capacity-used);assert.equal(r.turns[seat].startWater,capacity-used);assert.equal(r.turns[seat].caught,0);}
   const old=r.ticket(0);
   cmd(0,'input',{pour:true});cmd(1,'input',{pour:true});r.tick(100);
   assert.ok(r.turns[0].caught>0&&r.turns[0].caught<r.cupCapacity);assert.ok(r.turns[1].caught>0&&r.turns[1].caught<r.cupCapacity);
   if(round%3===0){cmd(0,'input',{pour:false});r.tick(100);}
   else if(round%3===1){cmd(1,'input',{pour:false});r.tick(100);}
   const amount=r.turns.map(x=>x.startWater-x.water);
   cmd(0,'confirm');assert.equal(r.stage,'playing');
   assert.deepEqual(r.snapshot(both,1).game.pours[round],[null,null]);assert.equal(r.snapshot(both,1).game.privatePour,null);
   assert.equal(r.snapshot(both,0).game.privatePour,amount[0]);assert.equal(r.snapshot(both,1).game.turn.player,1);
   assert.throws(()=>r.acceptCommand(0,{type:'confirm',ticket:old},both,1002),/Stale/);
   r=new SimultaneousRoom(structuredClone(r.save()),1002);assert.equal(r.turns[1].pouring,false);
   cmd(1,'confirm');assert.equal(r.stage,'reveal');
   for(const seat of [0,1])assert.deepEqual(r.snapshot(both,seat).game.pours[round],amount);
   cmd(0,'next');assert.equal(r.stage,'reveal');assert.equal(r.round,round);
   assert.throws(()=>cmd(0,'next'),/Already ready/);cmd(1,'next');
   assert.equal(r.stage,round===n-1?'finished':'playing');
  }
  assert.equal(r.wins[0],Math.floor((n+1)/3));assert.equal(r.wins[1],Math.floor((n+2)/3));
  const stale=r.ticket(0);cmd(0,'next');assert.equal(r.stage,'playing');assert.equal(r.turns[0].water,capacity);assert.deepEqual(r.wins,[0,0]);assert.notEqual(r.ticket(0),stale);
 }
});
test('simultaneous bottle limits, own volume conservation, and overflow draws',()=>{
 for(const bad of [0,160,999,1001,2001,'1000',false]){const r=new SimultaneousRoom(undefined,1000);assert.throws(()=>r.hello({protocol:2,action:'create',token:tokens[0],bottleCapacity:bad},1000),/Invalid/);}
 const r=new SimultaneousRoom(undefined,1000);r.hello({protocol:2,action:'create',token:tokens[0],bottleCapacity:1000},1000);r.hello({protocol:2,action:'join',token:tokens[1]},1000);
 const cmd=(seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(seat),...fields},both,1001);
 cmd(0,'next');for(const seat of [0,1])cmd(seat,'input',{pour:true});r.tick(6000);
 for(const seat of [0,1]){const x=r.turns[seat];assert.equal(x.water,0);assert.equal(x.caught,250);assert.equal(x.missed,750);assert.equal(x.water+x.caught+x.missed,1000);assert.equal(x.pouring,false);cmd(seat,'confirm');}
 assert.deepEqual(r.pours[0],[1000,1000]);assert.deepEqual(r.wins,[0,0]);
});

test('finite supply survives every round and empty bottles can finish without refilling',()=>{for(const capacity of [1000,2000])for(const n of [3,5,7,9]){let r=new SimultaneousRoom(undefined,1000);r.hello({protocol:2,action:'create',token:tokens[0],bottleCapacity:capacity,totalRounds:n},1000);r.hello({protocol:2,action:'join',token:tokens[1]},1000);const cmd=(seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(seat),...fields},both,1001);cmd(0,'next');cmd(0,'input',{pour:true});r.tick(10);assert.equal(r.turns[0].water,capacity,'upright bottle cannot flow');r.tick(18000);assert.equal(r.turns[0].water,0);assert.equal(r.turns[1].water,capacity);assert.equal(r.turns[0].caught,r.cupCapacity);assert.equal(r.turns[0].missed,capacity-r.cupCapacity);assert.equal(r.turns[0].pouring,false);cmd(0,'confirm');cmd(1,'confirm');assert.deepEqual(r.pours[0],[capacity,0]);for(let i=1;i<n;i++){cmd(0,'next');cmd(1,'next');assert.equal(r.turns[0].water,0);assert.equal(r.turns[1].water,capacity);r=new SimultaneousRoom(structuredClone(r.save()),1002);cmd(0,'input',{pour:true});r.tick(200);assert.equal(r.turns[0].water,0);cmd(0,'confirm');cmd(1,'confirm');assert.deepEqual(r.pours[i],[0,0]);}cmd(0,'next');cmd(1,'next');assert.equal(r.stage,'finished');cmd(0,'next');assert.equal(r.turns[0].water,capacity);assert.equal(r.turns[1].water,capacity);}});

test('host liquid style is validated, shared, immutable to guests and survives save, resume and rematch',()=>{for(const style of ['watercolor','luminous']){let r=new SimultaneousRoom(undefined,1000);r.hello({protocol:2,action:'create',token:tokens[0],liquidStyle:style},1000);r.hello({protocol:2,action:'join',token:tokens[1],liquidStyle:style==='luminous'?'watercolor':'luminous'},1000);for(const seat of [0,1])assert.equal(r.snapshot(both,seat).game.liquidStyle,style);r=new SimultaneousRoom(structuredClone(r.save()),1001);const cmd=(seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(seat),...fields},both,1002);cmd(0,'next');for(let i=0;i<3;i++){cmd(0,'input',{pour:true});r.tick(120);assert.ok(r.turns[0].caught>0&&r.turns[0].caught<r.cupCapacity);cmd(0,'confirm');cmd(1,'confirm');cmd(0,'next');cmd(1,'next');}cmd(0,'next');assert.equal(r.snapshot(both,1).game.liquidStyle,style);}for(const bad of [null,0,'neon','<script>']){const r=new SimultaneousRoom(undefined,1000);assert.throws(()=>r.hello({protocol:2,action:'create',token:tokens[0],liquidStyle:bad},1000),/Invalid liquid style/);}});

test('old persisted protocol 2 rooms keep their original refill and cup rules',()=>{let r=new SimultaneousRoom(undefined,1000);r.hello({protocol:2,action:'create',token:tokens[0]},1000);r.hello({protocol:2,action:'join',token:tokens[1]},1000);const save=structuredClone(r.save());delete save.carryBottle;save.cupCapacity=750;save.flowRate=200;for(const t of save.turns)delete t.startWater;r=new SimultaneousRoom(save,1001);const cmd=(seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(seat),...fields},both,1002);assert.equal(r.carryBottle,false);cmd(0,'next');cmd(0,'input',{pour:true});r.tick(300);assert.equal(r.turns[0].water,500);cmd(0,'confirm');cmd(1,'confirm');cmd(0,'next');cmd(1,'next');assert.equal(r.turns[0].water,1000);assert.equal(r.cupCapacity,750);});
