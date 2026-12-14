import test from 'node:test';
import assert from 'node:assert/strict';
import {Room} from '../server/pour-duel/room.mjs';
test('40 seeded matches: water conservation, stale commands and checkpoint recovery',()=>{
 let seed=0x812161;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 let turns=0,checks=0,stale=0,maxDrops=0,maxSnapshot=0;
 const both=[true,true];
 for(let i=0;i<40;i++){
  let r=new Room(undefined,1000);
  r.hello({action:'create',token:'A'.repeat(43),moving:i%2===1},1000);
  r.hello({action:'join',token:'B'.repeat(43)},1000);
  for(let k=0;k<10;k++){
   let g=r.game.state;const seat=g.turn.player,ticket=r.ticket();
   r.acceptCommand(seat,{type:'next',ticket},both,1001);
   assert.throws(()=>r.acceptCommand(seat,{type:'next',ticket},both,1002),/Stale turn/);stale++;
   for(let j=0;j<900;j++){
    g=r.game.state;
    if(g.turn.phase==='playing'&&j%6===0)r.acceptCommand(seat,{type:'input',ticket:r.ticket(),aim:60+rand()*480,pour:rand()>.35},both,1003+j);
    r.tick(1);g=r.game.state;const t=g.turn;
    assert.equal(t.water+t.caught+t.missed+t.drops.length,160);checks++;
    maxDrops=Math.max(maxDrops,t.drops.length);
    if(j%120===0)maxSnapshot=Math.max(maxSnapshot,JSON.stringify(r.snapshot(both)).length);
    if(j===180&&i%3===0){r=new Room(structuredClone(r.save()),1200);assert.equal(r.game.state.turn.pouring,false);}
   }
   assert.equal(g.turn.phase,'result');turns++;r.acceptCommand(seat,{type:'next',ticket:r.ticket()},both,2100);
  }
  assert.equal(r.game.state.finished,true);
 }
 assert.equal(turns,400);assert.equal(checks,360000);assert.equal(stale,400);
 assert.ok(maxDrops<=160);assert.ok(maxSnapshot<32768);
 console.log(JSON.stringify({matches:40,turns,checks,stale,maxDrops,maxSnapshotCharacters:maxSnapshot,scope:'sequential room engine; not concurrent WebSocket load'}));
});
