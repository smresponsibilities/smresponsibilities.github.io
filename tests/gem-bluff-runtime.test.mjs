import {Miniflare} from 'miniflare';
import assert from 'node:assert/strict';
import {applyFrame} from '../public/candy-elimination-game/transport.mjs';
const mf=new Miniflare({modules:true,modulesRoot:process.cwd(),scriptPath:'tests/gem-bluff-runtime-entry.mjs',compatibilityDate:'2026-03-17',durableObjects:{ROOMS:{className:'GemBluffRoom',useSQLite:true}},bindings:{ALLOWED_ORIGINS:'https://test.example'},cf:false});
const url='https://test.example/room/ABCDEFGH23',headers={Upgrade:'websocket',Origin:'https://test.example'};
const sockets=[];
function delay(ms){return new Promise(r=>setTimeout(r,ms))}
async function open(token,action,options){const res=await mf.dispatchFetch(url,{headers});assert.equal(res.status,101);const ws=res.webSocket;assert(ws);const inbox=[];ws.addEventListener('message',e=>inbox.push(JSON.parse(e.data)));ws.accept();sockets.push(ws);const peer={ws,inbox,state:null,send:m=>ws.send(JSON.stringify(m))};peer.send({type:'hello',protocol:1,token,action,options});return peer}
async function receive(p,predicate,ms=5000){const until=Date.now()+ms;while(Date.now()<until){while(p.inbox.length){const f=p.inbox.shift();if(f.type==='state'||f.type==='delta'){const next=applyFrame(p.state,f);assert(next,'unexpected delta gap');p.state=next}if(predicate(f,p.state))return f}await delay(10)}throw Error('timeout receiving '+predicate.toString())}
async function state(p,predicate){return receive(p,(f,s)=>s&&(f.type==='state'||f.type==='delta')&&predicate(s))}
const send=(p,type,extra={})=>p.send({type,epoch:p.state.epoch,round:p.state.game.round,seq:p.state.seq+1,...extra});
try{
 assert.equal((await mf.dispatchFetch(url,{headers:{...headers,Origin:'https://evil.example'}})).status,403);
 const a=await open('A'.repeat(43),'create',{length:10,colors:3,balanced:false,silent:true});await state(a,s=>s.seat===0);
 const b=await open('B'.repeat(43),'join');await state(b,s=>s.connected.every(Boolean));await state(a,s=>s.connected.every(Boolean));
 const c=await open('C'.repeat(43),'join');await receive(c,f=>f.type==='error');
 send(a,'ready',{row:Array(10).fill(2)});await state(a,s=>s.game.ready[0]);await state(b,s=>s.game.ready[0]);
 send(b,'ready',{row:[0,1,0,1,1,1,1,1,1,2]});await state(a,s=>s.game.phase==='playing');await state(b,s=>s.game.phase==='playing');
 assert.equal(a.state.game.opponentCount,null);assert.equal(a.state.game.reveal,null);assert.equal(b.state.game.opponentCount,null);
 const stale={type:'call',epoch:a.state.epoch,round:a.state.game.round,seq:a.state.seq+1,revision:a.state.game.revision,color:0};
 a.send(stale);const da=await state(a,s=>s.game.history.length===1);const db=await state(b,s=>s.game.history.length===1);assert.equal(da.type,'delta');assert.equal(db.type,'delta');assert.deepEqual(da.event,{seat:0,color:0,hit:null,removed:null});assert.equal(b.state.game.own.length,9);
 a.send(stale);await receive(a,f=>f.type==='error');await state(a,s=>s.game.history.length===1);assert.equal(b.inbox.length,0,'rejected duplicate must not broadcast');
 const oldSeq=b.state.seq;b.ws.close(1000,'test disconnect');await state(a,s=>!s.connected[1]);send(a,'call',{color:2,revision:a.state.game.revision});await receive(a,f=>f.type==='error');await state(a,s=>!s.connected[1]);
 const b2=await open('B'.repeat(43),'resume');await state(b2,s=>s.connected.every(Boolean));await state(a,s=>s.connected.every(Boolean));assert.equal(b2.state.seq,oldSeq);assert.deepEqual(b2.state.game.own,[1,0,1,1,1,1,1,1,2],'reconnect retains the second matching gem');
 send(b2,'call',{color:0,revision:b2.state.game.revision});await state(b2,s=>s.game.history.length===2);await state(a,s=>s.game.history.length===2);assert.equal(b2.state.game.history.at(-1).hit,null);assert.equal(a.state.game.own.length,10);
 // Explicit sync carries the full private projection; no mutation.
 const seq=a.state.seq,rev=a.state.game.revision;a.send({type:'sync'});await state(a,s=>s.seq===seq&&s.game.revision===rev);assert.equal(a.state.game.reveal,null);
 send(a,'call',{color:2,revision:a.state.game.revision});await state(a,s=>s.game.phase==='reveal');await state(b2,s=>s.game.phase==='reveal');assert.equal(a.state.game.winner,0);assert.deepEqual(a.state.game.reveal,b2.state.game.reveal);assert.equal(a.state.game.reveal[1].length,10);
 const reaction={type:'reaction',epoch:a.state.epoch,round:a.state.game.round};
 a.send({...reaction,emoji:'invalid'});
 a.send({...reaction,comment:'x'.repeat(121)});
 a.send({...reaction,emoji:'🔥',comment:'both'});
 a.send({...reaction,epoch:reaction.epoch+1,emoji:'🔥'});
 a.send({...reaction,emoji:'🎉'});
 const relay=await receive(b2,f=>f.type==='reaction');
 assert.deepEqual(relay,{...reaction,seat:0,emoji:'🎉',comment:''});
 a.send({...reaction,emoji:'🔥'});
 a.send({type:'sync'});
 await state(a,s=>s.game.phase==='reveal');
 await delay(100);
 assert.equal(b2.inbox.length,0,'invalid or cooldown reactions must not relay');
 await delay(800);
 a.send({...reaction,comment:'Good game'});
 assert.equal((await receive(b2,f=>f.type==='reaction')).comment,'Good game');
 assert.equal(a.state.seq,seq+1,'reactions must not consume game sequence');
 send(a,'next');await state(a,s=>s.readyNext[0]);await state(b2,s=>s.readyNext[0]);send(b2,'next');await state(a,s=>s.epoch===1);await state(b2,s=>s.epoch===1);assert.equal(a.state.game.phase,'setup');assert.equal(a.state.game.turn,1);assert.equal(a.state.game.reveal,null);
 console.log('PASS real workerd WebSocket: origin rejection, two seats, third-seat denial, ready barrier, private deltas, duplicate, disconnect/resume, sync, reveal and rematch');
}finally{for(const s of sockets)try{s.close(1000,'done')}catch{}await mf.dispose()}
