import {DurableObject} from 'cloudflare:workers';
import {GemRoom} from './room.mjs';
import {callFrame} from '../../public/candy-elimination-game/transport.mjs';
const allowed=(r,e)=>String(e.ALLOWED_ORIGINS||'https://shivammahajan.com').split(',').map(s=>s.trim()).includes(r.headers.get('Origin'));
export default {async fetch(r,e){const u=new URL(r.url);if(u.pathname==='/health')return Response.json({ok:true,protocol:1},{headers:{'Cache-Control':'no-store'}});const m=u.pathname.match(/^\/room\/([A-Z2-9]{10})$/);if(!m||r.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('Not found',{status:404});if(!allowed(r,e))return new Response('Forbidden',{status:403});if(!e.ROOM_CONNECT_LIMIT)return new Response('Limiter unavailable',{status:503});if(!(await e.ROOM_CONNECT_LIMIT.limit({key:r.headers.get('CF-Connecting-IP')||'unknown'})).success)return new Response('Too many requests',{status:429});return e.ROOMS.get(e.ROOMS.idFromName(m[1])).fetch(r)}};
export class GemBluffRoom extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.queue=Promise.resolve();ctx.blockConcurrencyWhile(async()=>{this.room=new GemRoom(await ctx.storage.get('room'))})}
 peers(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&Number.isInteger(w.deserializeAttachment()?.seat))}
 connected(){const p=this.peers().map(w=>w.deserializeAttachment().seat);return [p.includes(0),p.includes(1)]}
 send(w,m){try{w.send(JSON.stringify(m))}catch{try{w.close(1011,'Send failed')}catch{}}}
 broadcast(base=null){const c=this.connected();for(const w of this.peers()){const seat=w.deserializeAttachment().seat;this.send(w,base===null?this.room.snapshot(seat,c):callFrame(this.room,seat,c,base))}}
 enqueue(fn){const p=this.queue.then(fn);this.queue=p.catch(()=>{});return p}
 async commit(next){await this.ctx.storage.put('room',next.data);this.room=next}
 // Earlier alarm remains valid when activity extends TTL; no alarm write per call.
 async schedule(){const deadlines=this.ctx.getWebSockets().filter(w=>w.readyState===1).map(w=>w.deserializeAttachment()).filter(a=>a&&a.seat===null).map(a=>a.deadline);const due=Math.min(this.room.data.expires,...deadlines),old=await this.ctx.storage.getAlarm();if(old===null||due<old)await this.ctx.storage.setAlarm(due)}
 async fetch(r){return this.enqueue(async()=>{if(!allowed(r,this.env))return new Response('Forbidden',{status:403});if(Date.now()>=this.room.data.expires)return new Response('Room expired',{status:410});if(this.ctx.getWebSockets().length>=6)return new Response('Too many sockets',{status:429});const [client,server]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(server);server.serializeAttachment({seat:null,deadline:Date.now()+10000,window:Date.now(),count:0});await this.schedule();return new Response(null,{status:101,webSocket:client})})}
 async webSocketMessage(w,raw){return this.enqueue(async()=>{
  const a=w.deserializeAttachment(),now=Date.now();if(!a||typeof raw!=='string'||raw.length>4096){w.close(1009,'Invalid frame');return}
  if(now>=this.room.data.expires){w.close(1008,'Expired');return}
  if(now-a.window>=1000){a.window=now;a.count=0}if(++a.count>15){w.close(1008,'Rate limited');return}w.serializeAttachment(a);
  let m;try{m=JSON.parse(raw);if(!m||typeof m!=='object'||Array.isArray(m))throw Error('Invalid command')}catch{this.send(w,{type:'error',message:'Invalid JSON'});if(a.seat===null)w.close(1008,'Authentication rejected');else this.send(w,this.room.snapshot(a.seat,this.connected()));return}
  try{
   if(a.seat===null){if(now>a.deadline)throw Error('Authentication timeout');const next=new GemRoom(this.room.data),seat=next.hello(m,now);
    if(next.data.players[seat]!==this.room.data.players[seat])await this.commit(next);
    for(const p of this.peers())if(p!==w&&p.deserializeAttachment().seat===seat){p.serializeAttachment({seat:null,deadline:now,window:now,count:0});p.close(4001,'Replaced')}
    a.seat=seat;w.serializeAttachment(a);this.broadcast();return
   }
   if(m.type==='sync'){this.send(w,this.room.snapshot(a.seat,this.connected()));return}
   if(m.type==='reaction'){
    const d=this.room.data;
    if(!d.match||!['playing','reveal'].includes(d.match.phase)||m.epoch!==d.epoch||m.round!==d.match.round||!this.connected().every(Boolean))return;
    if(now-(a.lastReaction??0)<3000)return;
    const emoji=typeof m.emoji==='string'&&['🎉','😮','👏','🔥','😂','😭','😏','💎','👀','💀'].includes(m.emoji)?m.emoji:null;
    const comment=typeof m.comment==='string'&&m.comment.length<=120?m.comment.trim():'';
    if((m.emoji!==undefined&&!emoji)||(m.comment!==undefined&&!comment))return;
    if(Boolean(emoji)===Boolean(comment))return;
    a.lastReaction=now;w.serializeAttachment(a);
    for(const peer of this.peers())if(peer!==w)this.send(peer,{type:'reaction',epoch:d.epoch,round:d.match.round,seat:a.seat,emoji,comment});
    return;
   }
   const base=this.room.data.match.revision,next=new GemRoom(this.room.data);next.command(a.seat,m,this.connected(),now);
   await this.commit(next);this.broadcast(m.type==='call'?base:null)
  }catch(e){this.send(w,{type:'error',seq:Number.isSafeInteger(m.seq)?m.seq:null,message:'Command rejected'});if(a.seat===null)w.close(1008,'Authentication rejected');else this.send(w,this.room.snapshot(a.seat,this.connected()))}
 })}
 async webSocketClose(w){return this.enqueue(async()=>{try{w.serializeAttachment({seat:null,deadline:0,window:0,count:0});w.close()}catch{}this.broadcast();await this.schedule()})}
 async webSocketError(w){return this.webSocketClose(w)}
 async alarm(){return this.enqueue(async()=>{const now=Date.now();if(now>=this.room.data.expires){for(const w of this.ctx.getWebSockets())try{w.close(1008,'Room expired')}catch{}await this.ctx.storage.deleteAll();await this.ctx.storage.deleteAlarm();this.room=new GemRoom(null,now);return}for(const w of this.ctx.getWebSockets()){const a=w.deserializeAttachment();if(a?.seat===null&&now>=a.deadline)try{w.serializeAttachment({...a,deadline:this.room.data.expires});w.close(1008,'Authentication timeout')}catch{}}await this.schedule()})}
}