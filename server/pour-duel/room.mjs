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
