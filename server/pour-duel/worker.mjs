import {DurableObject} from 'cloudflare:workers';
import {Room,ROOM_TTL} from './room.mjs';
const allowed=(request,env)=>String(env.ALLOWED_ORIGINS||'https://shivammahajan.com').split(',').map(s=>s.trim()).includes(request.headers.get('Origin'));
export default {async fetch(request,env){
 const u=new URL(request.url);
 if(u.pathname==='/health')return Response.json({ok:true,protocol:1,release:env.RELEASE_ID||null},{headers:{'Cache-Control':'no-store'}});
 const match=u.pathname.match(/^\/room\/([A-Z2-9]{10})$/);
 if(!match||request.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('Not found',{status:404});
 if(!allowed(request,env))return new Response('Forbidden',{status:403});
 // Anonymous connection protection before allocation. Limits are approximate per edge location.
 const ip=request.headers.get('CF-Connecting-IP')||'local';
 if(!env.ROOM_CONNECT_LIMIT)return new Response('Room limiter unavailable',{status:503});
 const attempt=await env.ROOM_CONNECT_LIMIT.limit({key:'connection:'+ip});
 if(!attempt.success)return new Response('Too many connection attempts',{status:429,headers:{'Retry-After':'60'}});
 return env.ROOMS.get(env.ROOMS.idFromName(match[1])).fetch(request);
}};
export class PourRoom extends DurableObject {
 constructor(ctx,env){
  super(ctx,env);this.timer=null;this.lastInputAt=0;this.lastCheckpoint=0;this.last=0;this.carry=0;this.room=null;this.saveChain=Promise.resolve();
  ctx.blockConcurrencyWhile(async()=>{this.room=new Room(await ctx.storage.get('room'));if(['playing','settling'].includes(this.room.game.state.turn.phase))this.ensureTimer();});
 }
 peers(){return this.ctx.getWebSockets().filter(s=>s.readyState===1&&Number.isInteger(s.deserializeAttachment()?.seat));}
 connected(){const seats=new Set(this.peers().map(s=>s.deserializeAttachment().seat));return [seats.has(0),seats.has(1)];}
 send(ws,msg){try{ws.send(JSON.stringify(msg));}catch{try{ws.close(1011,'Send failed');}catch{}}}
 broadcast(){const connected=this.connected();for(const s of this.peers())this.send(s,this.room.snapshot(connected,s.deserializeAttachment().seat));}
 persist(){const data=structuredClone(this.room.save());this.saveChain=this.saveChain.catch(()=>{}).then(()=>this.ctx.storage.put('room',data));return this.saveChain;}
 async fetch(request){
  if(!allowed(request,this.env))return new Response('Forbidden',{status:403});
  if(Date.now()>=this.room.expires){await this.expire();return new Response('Room expired',{status:410});}
  if(this.ctx.getWebSockets().length>=6)return new Response('Too many connections',{status:429});
  const [client,server]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(server);server.serializeAttachment({seat:null,window:Date.now(),count:0,deadline:Date.now()+10000});
  // An unauthenticated socket has a bounded lifetime; normal room expiration is also alarm-driven.
  await this.schedule();
  return new Response(null,{status:101,webSocket:client});
 }
 async schedule(){
  const deadlines=this.ctx.getWebSockets().filter(s=>s.readyState===1).map(s=>s.deserializeAttachment()).filter(a=>a&&a.seat===null).map(a=>a.deadline);
  await this.ctx.storage.setAlarm(Math.min(this.room.expires,...deadlines));
 }
 async webSocketMessage(ws,raw){
  try{
   if(typeof raw!=='string'||raw.length>512){ws.close(1009,'Message too large');return;}
   const a=ws.deserializeAttachment(),now=Date.now();if(!a||now>=this.room.expires){ws.close(1008,'Room expired');return;}
   if(now-a.window>=1000){a.window=now;a.count=0;}
   if(++a.count>35){ws.close(1008,'Rate limited');return;}ws.serializeAttachment(a);
   const msg=JSON.parse(raw);
   if(a.seat===null){
    if(now>a.deadline||msg.type!=='hello'){ws.close(1008,'Authenticate first');return;}
    const seat=this.room.hello(msg,now);
    for(const other of this.peers())if(other!==ws&&other.deserializeAttachment().seat===seat){other.serializeAttachment({seat:null,deadline:now,window:now,count:0});other.close(4001,'Replaced connection');}
    ws.serializeAttachment({...a,seat});await this.persist();await this.schedule();
    this.send(ws,{type:'welcome',seat});this.broadcast();this.ensureTimer();return;
   }
   if(msg.type==='ping'&&Number.isFinite(msg.sent)){this.send(ws,{type:'pong',sent:msg.sent});return;}
   this.room.acceptCommand(a.seat,msg,this.connected(),now);
   if(msg.type==='input')this.lastInputAt=now;
   if(msg.type==='next'||msg.type==='confirm'){await this.persist();await this.schedule();this.broadcast();}
   this.ensureTimer();
  }catch(e){this.send(ws,{type:'error',message:e instanceof SyntaxError?'Invalid JSON':String(e.message||'Request rejected')});if(ws.deserializeAttachment()?.seat===null)ws.close(1008,'Join rejected');}
 }
 ensureTimer(){
  if(this.timer||!['playing','settling'].includes(this.room.game.state.turn.phase))return;
  this.last=Date.now();this.lastCheckpoint=this.last;this.carry=0;
  this.timer=setInterval(()=>{
   const now=Date.now();if(this.room.game.state.turn.pouring&&now-this.lastInputAt>900)this.room.game.setPour(false);this.carry+=Math.min(250,now-this.last)*.12;this.last=now;
   const n=Math.floor(this.carry);this.carry-=n;if(n)this.room.tick(n);
   this.broadcast();
   if(now-this.lastCheckpoint>=1000){this.lastCheckpoint=now;this.persist().catch(()=>{for(const s of this.peers())s.close(1011,'Storage error');});}
   if(!['playing','settling'].includes(this.room.game.state.turn.phase)){
    clearInterval(this.timer);this.timer=null;this.persist().catch(()=>{for(const s of this.peers())s.close(1011,'Storage error');});this.schedule().catch(()=>{});
   }
  },50);
 }
 async webSocketClose(ws){const a=ws.deserializeAttachment();try{ws.serializeAttachment({seat:null,deadline:0,window:0,count:0});ws.close();}catch{}
  if(Number.isInteger(a?.seat)&&!this.connected().every(Boolean))this.room.game.setPour(false);
  this.broadcast();await this.persist();await this.schedule();
 }
 async webSocketError(ws){await this.webSocketClose(ws);}
 async expire(){if(this.timer)clearInterval(this.timer);this.timer=null;for(const s of this.ctx.getWebSockets())try{s.close(1008,'Room expired');}catch{};await this.saveChain.catch(()=>{});await this.ctx.storage.deleteAll();await this.ctx.storage.deleteAlarm();}
 async alarm(){
  const now=Date.now();if(now>=this.room.expires){await this.expire();return;}
  for(const s of this.ctx.getWebSockets()){const a=s.deserializeAttachment();if(a?.seat===null&&now>=a.deadline)try{s.serializeAttachment({...a,deadline:this.room.expires});s.close(1008,'Authentication timeout');}catch{}}
  await this.schedule();
 }
}
