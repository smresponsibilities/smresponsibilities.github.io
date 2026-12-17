import {builder,play,reveal,showRivalReaction,gameReactions} from './tower.mjs';
import {applyFrame} from './transport.mjs';
export function online({screen,options,custom,onExit,initialAction=null,initialRoom=null}){
 const configured=document.querySelector('meta[name="gem-bluff-worker"]')?.content||'';
 const endpoint=/^wss:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(configured)?configured:null;
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
 let hadBoth=false,celebratedRound=null,lastReaction=0;
 let muted=false;
 try{muted=localStorage.getItem('gem-bluff:mute-reactions')==='true'}catch{}
 const setMuted=value=>{muted=value;try{localStorage.setItem('gem-bluff:mute-reactions',String(value))}catch{}};
 let socket=null,state=null,room=null,token=null,pending=null,closing=false,retry=0,deadline=0,attempt=0,authenticated=false,originalAction='join',draft=[],undoDraft=[],identity=null,notice='',savedAt=0;
 const $=s=>screen.querySelector(s),escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const secure=()=>btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const key=()=> 'gembluff:'+room;
 function stored(){for(const area of ['localStorage','sessionStorage']){try{const s=window[area],raw=s.getItem(key());if(!raw)continue;const value=JSON.parse(raw);if(value.expires>Date.now()&&/^[A-Za-z0-9_-]{43}$/.test(value.token))return value.token;s.removeItem(key())}catch{}}return null}
 function store(force=false){const now=Date.now();if(!force&&now-savedAt<60000)return;savedAt=now;const data=JSON.stringify({token,expires:now+30*60*1000});for(const area of ['localStorage','sessionStorage'])try{window[area].setItem(key(),data)}catch{}}
 function forget(){try{localStorage.removeItem(key())}catch{}try{sessionStorage.removeItem(key())}catch{}}
 function create(){room=Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>alphabet[b%alphabet.length]).join('');token=secure();begin('create')}
 function join(code){room=code.trim().toUpperCase();if(!/^[A-Z2-9]{10}$/.test(room)){lobby('Invalid room code');return}const old=stored();token=old||secure();begin(old?'resume':'join')}
 function inviteCard(code){screen.innerHTML='<section class="handoff"><div class="eyebrow">PRIVATE INVITATION</div><h2>You’re invited.</h2><p>Room '+code+'</p><button id="join" class="primary" '+(!endpoint?'disabled':'')+'>Join duel</button><p class="muted">'+(!endpoint?'Online service is not configured in this draft.':'Your rival is waiting.')+'</p><button id="exit" class="quiet">Back</button></section>';$('#exit').onclick=leave;$('#join').onclick=()=>join(code)}
 function syncSeats() {
  let seats=$('.room-seats');
  if (!seats) {
   seats=document.createElement('div');
   seats.className='room-seats';
   seats.setAttribute('aria-live','polite');
   seats.setAttribute('aria-label','Room seats');
   $('h2').after(seats);
  }
  const next=[state.seat,1-state.seat].map((seat,index)=>{
   const connected=state.connected[seat],sealed=state.game.ready[seat];
   const status=!connected?(hadBoth?'Disconnected':'Waiting to join'):sealed?'Tower sealed':state.connected.every(Boolean)?'Building':'Connected';
   const kind=!connected?'waiting':sealed?'sealed':'connected';
   return '<div class="room-seat" data-state="'+kind+'"><strong>'+(index===0?'You':'Rival')+'</strong><span>'+status+'</span></div>';
  }).join('');
  if(seats.innerHTML!==next)seats.innerHTML=next;
 }
 function waitingRoom() {
  if (hadBoth || state.seat !== 0 || state.game.phase !== 'setup') {
   screen.innerHTML='<section class="handoff"><h2>Waiting for your rival</h2><p class="muted" role="status">Play resumes when both players are connected.</p><button id="exit" class="quiet">Leave room</button></section>';
   syncSeats();
   $('#exit').onclick=leave;
   return;
  }
  const url=location.origin+location.pathname+'#room='+room;
  screen.innerHTML='<section class="handoff room-invite"><h2>Invite a friend</h2><p class="room-code">Room code<strong>'+room+'</strong></p><button class="primary" id="invite">Share invitation</button><label for="invite-link">Invitation link<input id="invite-link" readonly></label><p role="status" class="muted" id="invite-status"></p><button class="quiet" id="exit">Leave room</button></section>';
  const field=$('#invite-link'),status=$('#invite-status');
  field.value=url;
  syncSeats();
  $('#exit').onclick=leave;
  $('#invite').onclick=async()=>{
   try {
    if (navigator.share) {
     await navigator.share({title:'Gem Bluff',text:'Play Gem Bluff with me',url});
     return;
    }
   } catch (error) {
    if (error?.name==='AbortError') return;
   }
   try {
    await navigator.clipboard.writeText(url);
    status.textContent='Link copied. Waiting for your friend to join.';
   } catch {
    if (!field.isConnected) return;
    field.focus();
    field.select();
    status.textContent='Copy the selected invitation link.';
   }
  };
 }

 function stopTimers(){clearTimeout(retry);clearTimeout(deadline)}
 function leave(){closing=true;stopTimers();socket?.close();history.replaceState(null,'',location.pathname+location.search);onExit()}
 function lobby(message=''){const invite=location.hash.match(/^#room=([A-Z2-9]{10})$/)?.[1]||'';screen.innerHTML='<section class="setup"><div class="eyebrow">PRIVATE DUEL</div><h2>Bring a rival.</h2><p class="muted">'+(endpoint?'Create a room, or enter a friend’s code.':'Online service is not configured in this draft.')+'</p><button class="primary" id="create" '+(!endpoint?'disabled':'')+'>Create room</button><label>Room code<input id="roomcode" maxlength="10" value="'+invite+'" autocomplete="off"></label><button class="primary" id="join" '+(!endpoint?'disabled':'')+'>Join room</button><button class="quiet" id="exit">Back</button><p role="status">'+escape(message)+'</p></section>';$('#exit').onclick=leave;$('#create').onclick=create;$('#join').onclick=()=>join($('#roomcode').value)}
 function begin(action){hadBoth=false;celebratedRound=null;originalAction=action;authenticated=action==='resume';attempt=0;state=null;pending=null;draft=[];undoDraft=[];identity=null;savedAt=0;notice='';connect()}
 function reconnect(){if(closing)return;stopTimers();const delay=Math.min(12000,500*2**Math.min(attempt++,5))*(.8+Math.random()*.4);retry=setTimeout(connect,delay)}
 function connect(){if(closing)return;stopTimers();const old=socket;socket=null;old?.close();state=null;pending=null;screen.innerHTML='<div class="handoff"><h2>'+(attempt?'Reconnecting…':'Connecting…')+'</h2><p class="muted">Your sealed tower is kept by the room.</p><button class="quiet" id="exit">Leave room</button></div>';$('#exit').onclick=leave;const w=new WebSocket(endpoint+'/room/'+room);socket=w;deadline=setTimeout(()=>{if(w===socket)w.close()},10000);w.onopen=()=>w.send(JSON.stringify({type:'hello',protocol:1,action:authenticated?'resume':originalAction,token,options}));w.onmessage=e=>{if(w!==socket||closing)return;let frame;try{frame=JSON.parse(e.data)}catch{return}if(frame.type==='reaction'){if(['playing','reveal'].includes(state?.game.phase)&&frame.epoch===state.epoch&&frame.round===state.game.round&&frame.seat===1-state.seat&&!muted)showRivalReaction($('.reactions'),frame);return}if(frame.type==='error'){if(state){pending=null;notice='Turn rejected — state refreshed.';/* Server sends authoritative state after rejection. */}else{if(originalAction==='resume')forget();socket=null;stopTimers();w.close();lobby(frame.message)}return}if(!['state','delta'].includes(frame.type))return;const next=applyFrame(state,frame);if(!next){w.send(JSON.stringify({type:'sync'}));return}const previous=state,first=state===null;state=next;authenticated=true;attempt=0;store(first);if(first){if(location.hash!=='#room='+room)history.replaceState(null,'',location.pathname+location.search+'#room='+room);}const wasPending=pending!==null;if(pending===null||state.seq>=pending){pending=null;clearTimeout(deadline)}const keepBuilder=!first&&!wasPending&&!notice&&custom&&previous?.game.phase==='setup'&&state.game.phase==='setup'&&previous.epoch===state.epoch&&previous.game.round===state.game.round&&previous.connected.every(Boolean)&&state.connected.every(Boolean)&&!previous.game.ready[state.seat]&&!state.game.ready[state.seat]&&Boolean($('#build-count'));if(keepBuilder)syncSeats();else render()};w.onclose=e=>{if(w!==socket||closing)return;stopTimers();if(e.code===1008||e.code===4001){if(e.code===1008&&/expired/i.test(e.reason))forget();socket=null;lobby('Room unavailable, expired or replaced.');return}reconnect()}}
 function command(type,extra={}){if(pending!==null||!state||socket?.readyState!==1||!state.connected.every(Boolean))return;pending=state.seq+1;socket.send(JSON.stringify({type,epoch:state.epoch,round:state.game.round,seq:pending,...extra}));clearTimeout(deadline);deadline=setTimeout(()=>socket?.close(),8000);render()}
 function sendReaction(payload){
  const now=Date.now();
  if(socket?.readyState!==1||now-lastReaction<3100||!['playing','reveal'].includes(state?.game.phase)||!state.connected.every(Boolean))return false;
  lastReaction=now;
  socket.send(JSON.stringify({type:'reaction',epoch:state.epoch,round:state.game.round,...payload}));
  return true;
 }
 function render(){const v=state.game,p=state.seat,id=state.epoch+':'+v.round+':'+p;if(identity!==id){identity=id;draft=[];undoDraft=[]}if(!state.connected.every(Boolean)){waitingRoom();return}
 hadBoth=true;
 if(v.phase==='setup'){if(v.ready[p])screen.innerHTML='<div class="handoff"><h2>Tower sealed.</h2><p class="muted">Waiting for your rival to finish.</p></div>';else if(custom)builder(screen,v.options,row=>command('ready',{row}),{initial:draft,initialUndo:undoDraft,onDraft:(row,undo)=>{draft=row;undoDraft=undo},pending:pending!==null});else{screen.innerHTML='<div class="handoff"><h2>Random tower</h2><button id="ready" class="primary" '+(pending!==null?'disabled':'')+'>Seal random tower</button></div>';$('#ready').onclick=()=>command('ready',{row:null})}}
 else if(v.phase==='playing'){
  play(screen,v,p,{pending:pending!==null,onCall:color=>command('call',{color,revision:v.revision})});
  gameReactions(screen,sendReaction,{muted,onMute:setMuted});
 }
 else {
  let finish=$('.finish');
  if(finish?.dataset.roundKey!==id){
   reveal(screen,v,{seat:p,celebrate:celebratedRound!==id,pending:pending!==null||state.readyNext[p],onNext:()=>command('next'),onExit:leave,onReaction:sendReaction});
   finish=$('.finish');
   finish.dataset.roundKey=id;
   celebratedRound=id;
  }
  const next=finish.querySelector('#next'),status=finish.querySelector('.next-status');
  const waiting=pending!==null||state.readyNext[p];
  next.disabled=waiting;
  const message=state.readyNext[p]?'You’re ready. Waiting for your rival.':pending!==null?'Sending…':state.readyNext[1-p]?'Your rival is ready.':'';
  if(status.textContent!==message)status.textContent=message;
 }
 if(v.phase==='setup')syncSeats();
 if(notice){$('.network-notice')?.remove();const p=document.createElement('p');p.className='network-notice';p.setAttribute('role','status');p.textContent=notice;screen.append(p);notice=''}if(!$('#exit')){const b=document.createElement('button');b.id='exit';b.className='quiet';b.textContent='Leave room';b.onclick=leave;screen.append(b)}
 }
 if(initialRoom&&initialAction==='join'&&endpoint)join(initialRoom);else if(initialRoom&&/^[A-Z2-9]{10}$/.test(initialRoom))inviteCard(initialRoom);else if(initialAction==='create'&&endpoint)create();else lobby()
}
