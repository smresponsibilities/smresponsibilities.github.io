import {createPhysics,STEP_SECONDS} from './physics.mjs';
export const ROOM_TTL=30*60*1000;
export class Room {
 constructor(saved,now=Date.now()){
  this.players=saved?.players??[null,null];
  this.game=createPhysics(saved?.game);
  this.revision=saved?.revision??0;this.generation=(saved?.generation??0)+(saved?.game&&(saved.game.blind!==4||saved.game.roundResults?.length!==this.game.state.roundResults.length)?1:0);
  this.expires=saved?.expires??now+ROOM_TTL;
  // An interrupted process never continues pouring without a connected player.
  this.game.setPour(false);
 }
 save(){return {players:this.players,game:this.game.state,revision:this.revision,generation:this.generation,expires:this.expires};}
 hello(msg,now){
  if(!msg||!['create','join','resume'].includes(msg.action)||typeof msg.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(msg.token))throw Error('Invalid room credentials');
  if(now>=this.expires)throw Error('Room expired');
  let seat=this.players.indexOf(msg.token);
  if(seat!==-1){this.expires=now+ROOM_TTL;this.revision++;return seat;}
  if(msg.action==='resume')throw Error('Session expired');
  if(msg.action==='create'){if(this.players[0])throw Error('Room already exists');if(msg.moving!==undefined&&typeof msg.moving!=='boolean')throw Error('Invalid game mode');if(msg.glassStyle!==undefined&&!["cylinder","tapered","faceted","fluted","coupe","round"].includes(msg.glassStyle))throw Error('Invalid glass style');if(msg.bottleStyle!==undefined&&!["slender","bulb","angular","teardrop","prism","flask"].includes(msg.bottleStyle))throw Error('Invalid bottle style');if(msg.totalRounds!==undefined&&![3,5,7,9].includes(msg.totalRounds))throw Error('Invalid round count');this.game.fresh(msg.moving??false,msg.glassStyle??'tapered',msg.bottleStyle??'slender',msg.totalRounds??3);seat=0;}
  else{if(!this.players[0])throw Error('Room not found');if(this.players[1])throw Error('Room full');seat=1;}
  this.players[seat]=msg.token;this.expires=now+ROOM_TTL;this.revision++;return seat;
 }
 command(seat,m,connected,now){
  if(!this.players[seat]||!connected.every(Boolean))throw Error('Both players must be connected');
  const g=this.game.state,t=g.turn;
  if(!m||typeof m!=='object')throw Error('Invalid message');
  if(m.type==='next'){
   if(g.finished){if(seat!==0)throw Error('Host starts rematch');this.generation++;this.game.fresh();}
   else{if(seat!==t.player||!['ready','result'].includes(t.phase))throw Error('Not your turn');const round=g.round,order=g.order;this.game.next();if(order===1&&this.game.state.round===round&&this.game.state.order===0&&!this.game.state.finished)this.generation++;}
  }else if(m.type==='input'){
   if(seat!==t.player||t.phase!=='playing')throw Error('Not your turn');
   if(typeof m.pour!=='boolean'||Object.hasOwn(m,'aim'))throw Error('Invalid input');
   this.game.setPour(m.pour);
  }else if(m.type==='confirm'){
   if(seat!==t.player||t.phase!=='playing')throw Error('Not your turn');this.game.confirmPour();
  }else throw Error('Unsupported message');
  this.expires=now+ROOM_TTL;this.revision++;
 }
 tick(steps){
  for(let i=0;i<steps;i++)this.game.step(STEP_SECONDS);
  this.revision++;
 }
 ticket(){const g=this.game.state;return [this.generation,g.round,g.order,g.turn.player,g.finished?'finished':g.turn.phase].join(':');}
 acceptCommand(seat,m,connected,now){if(m?.ticket!==this.ticket())throw Error('Stale turn');this.command(seat,m,connected,now);}
 snapshot(connected,seat=null){return {type:'state',revision:this.revision,ticket:this.ticket(),connected,game:this.game.publicGame(seat)};}
}


// Version 2 uses independent private simulations and a shared round barrier.
// Preserve already-created rooms; new matches share a finite bottle budget across all rounds.
export class SimultaneousRoom {
 constructor(saved,now=Date.now()){
  this.protocol=2;this.carryBottle=saved?saved.carryBottle===true:true;this.liquidStyle=saved?.liquidStyle==='luminous'?'luminous':'watercolor';this.players=saved?.players??[null,null];this.revision=saved?.revision??0;this.generation=saved?.generation??0;this.expires=saved?.expires??now+ROOM_TTL;
  this.totalRounds=saved?.totalRounds??3;this.bottleCapacity=saved?.bottleCapacity??1000;this.cupCapacity=saved?(saved.cupCapacity??120):250;this.flowRate=saved?(saved.flowRate??48):125;this.glassStyle=saved?.glassStyle??'tapered';this.bottleStyle=saved?.bottleStyle??'slender';
  this.resetMatch();if(saved){for(const k of ['stage','round','pours','wins','turns','sealed','ready'])this[k]=structuredClone(saved[k]);for(const t of this.turns)if(!Number.isInteger(t.startWater))t.startWater=this.bottleCapacity;this.pauseAll();}
 }
 newTurn(seat,phase,water=this.bottleCapacity){return {...createPhysics().state.turn,round:this.round,player:seat,phase,water,startWater:water};}
 resetMatch(){this.stage='lobby';this.round=0;this.wins=[0,0];this.pours=Array.from({length:this.totalRounds},()=>[null,null]);this.sealed=[null,null];this.ready=[false,false];this.turns=[this.newTurn(0,'ready'),this.newTurn(1,'ready')];}
 beginRound(){const water=this.carryBottle?this.turns.map(t=>t.water):[this.bottleCapacity,this.bottleCapacity];this.stage='playing';this.sealed=[null,null];this.ready=[false,false];this.turns=water.map((n,i)=>this.newTurn(i,'playing',n));}
 save(){return {protocol:2,carryBottle:this.carryBottle,liquidStyle:this.liquidStyle,players:this.players,revision:this.revision,generation:this.generation,expires:this.expires,totalRounds:this.totalRounds,bottleCapacity:this.bottleCapacity,cupCapacity:this.cupCapacity,flowRate:this.flowRate,glassStyle:this.glassStyle,bottleStyle:this.bottleStyle,stage:this.stage,round:this.round,pours:this.pours,wins:this.wins,turns:this.turns,sealed:this.sealed,ready:this.ready};}
 hello(msg,now){
  if(msg?.protocol!==2||!['create','join','resume'].includes(msg.action)||typeof msg.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(msg.token))throw Error('Invalid room credentials or protocol');
  if(now>=this.expires)throw Error('Room expired');
  let seat=this.players.indexOf(msg.token);
  if(seat===-1){
   if(msg.action==='resume')throw Error('Session expired');
   if(msg.action==='create'){
    if(this.players[0])throw Error('Room already exists');
    if(msg.liquidStyle!==undefined&&!['watercolor','luminous'].includes(msg.liquidStyle))throw Error('Invalid liquid style');
    if(![3,5,7,9].includes(msg.totalRounds??3)||![1000,2000].includes(msg.bottleCapacity??1000))throw Error('Invalid round count or bottle capacity');
    if(msg.glassStyle!==undefined&&!['cylinder','tapered','faceted','fluted','coupe','round'].includes(msg.glassStyle))throw Error('Invalid glass style');
    if(msg.bottleStyle!==undefined&&!['slender','bulb','angular','teardrop','prism','flask'].includes(msg.bottleStyle))throw Error('Invalid bottle style');
    this.liquidStyle=msg.liquidStyle??'watercolor';this.totalRounds=msg.totalRounds??3;this.bottleCapacity=msg.bottleCapacity??1000;this.carryBottle=true;this.cupCapacity=Math.floor(this.bottleCapacity*.75/this.totalRounds);this.flowRate=this.cupCapacity/2;this.glassStyle=msg.glassStyle??'tapered';this.bottleStyle=msg.bottleStyle??'slender';this.resetMatch();seat=0;
   }else{if(!this.players[0])throw Error('Room not found');if(this.players[1])throw Error('Room full');seat=1;}
   this.players[seat]=msg.token;
  }
  this.expires=now+ROOM_TTL;this.revision++;return seat;
 }
 ticket(seat){return [2,this.generation,this.round,this.stage,seat,this.sealed[seat]!==null?1:0,this.ready[seat]?1:0].join(':');}
 acceptCommand(seat,m,connected,now){
  if(![0,1].includes(seat)||!this.players[seat]||!connected.every(Boolean))throw Error('Both players must be connected');
  if(m?.ticket!==this.ticket(seat))throw Error('Stale turn');
  const t=this.turns[seat];
  if(m.type==='next'){
   if(this.stage==='lobby'||this.stage==='finished'){
    if(seat!==0)throw Error('Host starts match');
    if(this.stage==='finished'){this.generation++;this.resetMatch();}
    this.beginRound();
   }else if(this.stage==='reveal'){
    if(this.ready[seat])throw Error('Already ready');
    this.ready[seat]=true;
    if(this.ready.every(Boolean)){
     if(this.round+1===this.totalRounds)this.stage='finished';
     else{this.generation++;this.round++;this.beginRound();}
    }
   }else throw Error('Both players must confirm first');
  }else if(m.type==='input'){
   if(this.stage!=='playing'||this.sealed[seat]!==null||typeof m.pour!=='boolean'||Object.hasOwn(m,'aim'))throw Error('Invalid private pour');
   const on=m.pour&&t.water>0;if(on&&!t.pouring)t.burst++;t.pouring=on;
  }else if(m.type==='confirm'){
   if(this.stage!=='playing'||this.sealed[seat]!==null)throw Error('Already confirmed or not playing');
   t.pouring=false;t.tilt=0;t.phase='result';this.sealed[seat]=t.startWater-t.water;
   if(this.sealed.every(Number.isInteger)){
    const p=this.sealed.slice();this.pours[this.round]=p;
    const valid=p.map(n=>n<=this.cupCapacity);const winner=valid[0]!==valid[1]?(valid[0]?0:1):!valid[0]||p[0]===p[1]?null:p[0]>p[1]?0:1;
    if(winner!==null)this.wins[winner]++;this.stage='reveal';
   }
  }else throw Error('Unsupported message');
  this.expires=now+ROOM_TTL;this.revision++;
 }
 activeSeats(){return this.stage==='playing'?[0,1].filter(i=>this.sealed[i]===null&&(this.turns[i].pouring||this.turns[i].tilt>.002)):[];}
 pauseAll(){let changed=false;for(const t of this.turns){if(t.pouring||t.tilt){changed=true;t.pouring=false;t.tilt=0;}}if(changed)this.revision++;}
 tick(steps){
  const active=this.activeSeats();
  for(const i of active){const t=this.turns[i];for(let k=0;k<steps;k++){
   t.t+=STEP_SECONDS;t.tilt+=((t.pouring?1:0)-t.tilt)*Math.min(1,STEP_SECONDS*12);
   if(t.pouring&&t.water>0){const opening=this.carryBottle?Math.max(0,Math.min(1,(t.tilt-.80)/.16)):1;const head=this.carryBottle?.70+.30*Math.sqrt(t.water/this.bottleCapacity):1;t.credit+=this.flowRate*opening*head*STEP_SECONDS;while(t.credit>=1-1e-9&&t.water>0){t.credit=Math.max(0,t.credit-1);t.water--;if(t.caught<this.cupCapacity)t.caught++;else t.missed++;}if(t.water===0)t.pouring=false;}
  }if(!t.pouring&&t.tilt<=.002)t.tilt=0;}
  if(active.length&&steps)this.revision++;
 }
 snapshot(connected,seat=null){
  const t=[0,1].includes(seat)?structuredClone(this.turns[seat]):this.newTurn(0,'ready');
  const pairs=this.pours.map(p=>p.slice()),results=pairs.map(p=>p.map(n=>n===null?null:n>this.cupCapacity?0:n));
  const scores=[0,0];for(const p of results)for(let i=0;i<2;i++)scores[i]+=p[i]??0;
  const game={protocol:2,carryBottle:this.carryBottle,liquidStyle:this.liquidStyle,roomStage:this.stage,bottleCapacity:this.bottleCapacity,cupCapacity:this.cupCapacity,totalRounds:this.totalRounds,glassStyle:this.glassStyle,bottleStyle:this.bottleStyle,moving:false,round:this.round,order:['reveal','finished'].includes(this.stage)?1:0,finished:this.stage==='finished',pours:pairs,roundResults:results,scores,wins:this.wins.slice(),turn:t,locked:this.sealed.map(Number.isInteger),ready:this.ready.slice(),privatePour:[0,1].includes(seat)?this.sealed[seat]:null};
  return {type:'state',revision:this.revision,ticket:this.ticket(seat),connected,game};
 }
}
