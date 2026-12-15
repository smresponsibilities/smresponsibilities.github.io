import test from 'node:test';import assert from 'node:assert/strict';import {Room} from '../server/pour-duel/room.mjs';
test('100 seeded blind matches: conservation, redaction, overflow, confirmation, recovery',()=>{
 let seed=0x812161,checks=0,turns=0,spills=0,stale=0;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<100;i++){
  let r=new Room(undefined,1000);const both=[true,true];r.hello({action:'create',token:'A'.repeat(43)},1000);r.hello({action:'join',token:'B'.repeat(43)},1000);
  const cmd=(seat,type,fields={})=>r.acceptCommand(seat,{type,ticket:r.ticket(),...fields},both,1001);
  for(let n=0;!r.game.state.finished;n++){assert.ok(n<100,'match failed to finish');
   const p=r.game.state.turn.player;cmd(p,'next');let prev=0;
   for(let k=0;k<480;k++){if(k%30===0)cmd(p,'input',{pour:rand()>.25});r.tick(1);const t=r.game.state.turn;
    assert.equal(t.water+t.caught+t.missed,160);assert.ok(160-t.water>=prev);prev=160-t.water;checks++;
    if(k%60===0){const s=r.snapshot(both).game;assert.equal(s.turn.caught,0);assert.equal(s.turn.water,160);assert.deepEqual(s.pours[t.round],[null,null]);}
    if(k===180&&i%3===0)r=new Room(structuredClone(r.save()),1002);
   }
   const ticket=r.ticket();cmd(p,'confirm');if(r.game.state.turn.missed)spills++;assert.throws(()=>r.acceptCommand(p,{type:'confirm',ticket},both,1002),/Stale/);stale++;turns++;cmd(p,'next');
  }
  assert.equal(r.game.state.finished,true);assert.equal(r.game.state.wins[0]+r.game.state.wins[1],3);assert.notEqual(r.game.state.wins[0],r.game.state.wins[1]);
 }
 assert.ok(turns>=600);assert.equal(checks,turns*480);assert.equal(stale,turns);assert.ok(spills>0);console.log(JSON.stringify({matches:100,turns,checks,spills,stale}));
});
