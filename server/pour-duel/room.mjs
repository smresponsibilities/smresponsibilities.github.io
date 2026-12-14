import {createPhysics,STEP_SECONDS} from './physics.mjs';
export const ROOM_TTL=30*60*1000;
export class Room {
 constructor(saved,now=Date.now()){
  this.players=saved?.players??[null,null];
  this.game=createPhysics(saved?.game);
  this.revision=saved?.revision??0;
  this.expires=saved?.expires??now+ROOM_TTL;
  // An interrupted process never continues pouring without a connected player.
  this.game.setPour(false);
 }
 save(){return {players:this.players,game:this.game.state,revision:this.revision,expires:this.expires};}
 hello(msg,now){
  if(!msg||!['create','join','resume'].includes(msg.action)||typeof msg.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(msg.token))throw Error('Invalid room credentials');
  if(now>=this.expires)throw Error('Room expired');
  let seat=this.players.indexOf(msg.token);
  if(seat!==-1){this.expires=now+ROOM_TTL;this.revision++;return seat;}
  if(msg.action==='resume')throw Error('Session expired');
  if(msg.action==='create'){if(this.players[0])throw Error('Room already exists');seat=0;}
  else{if(!this.players[0])throw Error('Room not found');if(this.players[1])throw Error('Room full');seat=1;}
  this.players[seat]=msg.token;this.expires=now+ROOM_TTL;this.revision++;return seat;
 }
 command(seat,m,connected,now){
  if(!this.players[seat]||!connected.every(Boolean))throw Error('Both players must be connected');
  const g=this.game.state,t=g.turn;
  if(!m||typeof m!=='object')throw Error('Invalid message');
  if(m.type==='next'){
   if(g.finished){if(seat!==0)throw Error('Host starts rematch');this.game.fresh();}
   else{if(seat!==t.player||!['ready','result'].includes(t.phase))throw Error('Not your turn');this.game.next();}
  }else if(m.type==='input'){
   if(seat!==t.player||t.phase!=='playing')throw Error('Not your turn');
   if(!Number.isFinite(m.aim)||m.aim<60||m.aim>540||typeof m.pour!=='boolean')throw Error('Invalid input');
   this.game.setAim(m.aim);this.game.setPour(m.pour);
  }else throw Error('Unsupported message');
  this.expires=now+ROOM_TTL;this.revision++;
 }
 tick(steps){
  for(let i=0;i<steps;i++)this.game.step(STEP_SECONDS);
  this.revision++;
 }
 snapshot(connected){return {type:'state',revision:this.revision,connected,game:this.game.state};}
}
