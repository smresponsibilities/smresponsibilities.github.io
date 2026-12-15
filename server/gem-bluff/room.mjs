import {newMatch,randomRow,setRow,call,view,nextRound,rules,seriesComplete} from '../../public/candy-elimination-game/engine.mjs';
export const TTL=30*60*1000;
export class GemRoom {
 constructor(saved=null,now=Date.now()){this.data=saved?structuredClone(saved):{players:[null,null],match:null,epoch:0,readyNext:[false,false],seq:[0,0],expires:now+TTL}}
 hello(m,now=Date.now()){
  const d=this.data;if(now>=d.expires||m?.type!=='hello'||m.protocol!==1||!['create','join','resume'].includes(m.action)||typeof m.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(m.token))throw Error('Invalid credentials');
  let seat=d.players.indexOf(m.token);
  if(seat===-1){if(m.action==='create'&&!d.players[0]){d.match=newMatch(rules(m.options));seat=0}else if(m.action==='join'&&d.players[0]&&!d.players[1])seat=1;else throw Error('Room unavailable');d.players[seat]=m.token;d.expires=now+TTL}
  return seat
 }
 command(seat,m,connected,now=Date.now()){
  const d=this.data,s=d.match;if(![0,1].includes(seat)||!d.players[seat]||!connected.every(Boolean)||now>=d.expires||!s)throw Error('Room not ready');
  if(!m||m.epoch!==d.epoch||m.round!==s.round||!Number.isSafeInteger(m.seq)||m.seq!==d.seq[seat]+1)throw Error('Stale command');
  if(m.type==='ready'){if(m.row===null)setRow(s,seat,randomRow(s.options));else setRow(s,seat,m.row)}
  else if(m.type==='call'){if(!Number.isInteger(m.revision)||m.revision!==s.revision)throw Error('Stale turn');call(s,seat,m.color,m.revision)}
  else if(m.type==='next'){if(s.phase!=='reveal'||d.readyNext[seat])throw Error('Not ready for next');d.readyNext[seat]=true;if(d.readyNext.every(Boolean)){if(seriesComplete(s)){d.match=newMatch(s.options,1-(((s.starter??0)+s.round)%2));d.epoch++}else nextRound(s);d.readyNext=[false,false]}}
  else throw Error('Invalid command');
  d.seq[seat]=m.seq;d.expires=now+TTL;
 }
 snapshot(seat,connected){const d=this.data;if(![0,1].includes(seat)||!d.players[seat])throw Error('Unauthorized');return {type:'state',seat,connected:connected.slice(),epoch:d.epoch,seq:d.seq[seat],readyNext:d.readyNext.slice(),game:view(d.match,seat)}}
}
