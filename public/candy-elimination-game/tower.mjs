import {distribution,randomRow,validRow,seriesComplete,fillRow,replayRows} from './engine.mjs';
export const names=['Red','Yellow','Green','Blue','Purple','Orange'];
export const gem=(c,decorative=false)=>'<span class="bead c'+c+'" '+(decorative?'aria-hidden="true"':'role="img" aria-label="'+names[c]+'"')+'></span>';
export const tower=(row,length=row.length)=>'<div class="tower" style="--rows:'+Math.min(10,Math.max(1,length))+'" aria-label="Gem tower, top removed first">'+Array.from({length:Math.max(0,length-row.length)},()=>'<div class="slot empty" aria-hidden="true"></div>').join('')+row.map(c=>'<div class="slot">'+gem(c)+'</div>').join('')+'</div>';
export function builder(root,o,onSeal,{pending=false,initial=[],onDraft=()=>{},label='Build your tower'}={}){
 let row=initial.slice(),undo=[];const quota=distribution(o),q=s=>root.querySelector(s);
 root.innerHTML='<section class="build"><div class="eyebrow">SECRET PREPARATION</div><h2>'+label+'</h2><p class="muted">New gems go on top. Tap a placed gem to remove it.</p><div class="buildspace"><div class="picklist" role="group" aria-label="Add a gem">'+names.slice(0,o.colors).map((n,c)=>'<button data-add="'+c+'">'+gem(c,true)+'<span></span></button>').join('')+'</div><div class="stack"><div class="small">TOP / FIRST</div><div class="tower" style="--rows:'+Math.min(10,o.length)+'" aria-label="Gem tower, top removed first">'+Array.from({length:o.length},(_,i)=>'<button type="button" class="slot empty" data-slot="'+i+'" disabled></button>').join('')+'</div><progress aria-label="Gems placed" max="'+o.length+'" value="0"></progress><div class="small" id="build-count" role="status"></div></div></div><button class="primary" id="lock">Seal tower</button><div class="actions"><button id="shuffle">Randomize</button><button id="fill">Fill rest</button><button id="undo">Undo</button><button id="clear">Clear</button></div></section>';
 const slots=[...root.querySelectorAll('[data-slot]')],adds=[...root.querySelectorAll('[data-add]')];
 function update(){const offset=o.length-row.length,counts=names.map((_,c)=>row.filter(x=>x===c).length);slots.forEach((slot,i)=>{const c=row[i-offset];const next=c===undefined?'':String(c);if(slot.dataset.color!==next){slot.dataset.color=next;slot.innerHTML=c===undefined?'':gem(c)}slot.classList.toggle('empty',c===undefined);slot.disabled=pending||c===undefined;slot.setAttribute('aria-label',c===undefined?'Empty slot':'Remove '+names[c]+' gem')});adds.forEach((btn,c)=>{btn.disabled=pending||row.length===o.length||(o.balanced&&counts[c]>=quota[c]);btn.lastElementChild.textContent=names[c]+(o.balanced?' · '+(quota[c]-counts[c])+' left':'')});q('progress').value=row.length;q('#build-count').textContent=row.length+' / '+o.length;q('#undo').disabled=pending||!undo.length;q('#clear').disabled=pending||!row.length;q('#shuffle').disabled=pending;q('#fill').disabled=pending||row.length===o.length;q('#lock').disabled=pending||!validRow(row,o)}
 function change(f){if(pending)return;undo.push(row.slice());if(undo.length>64)undo.shift();f();onDraft(row.slice());update()}
 adds.forEach((btn,c)=>btn.onclick=()=>change(()=>row.unshift(c)));slots.forEach((slot,i)=>slot.onclick=()=>{const index=i-(o.length-row.length);if(index>=0&&index<row.length)change(()=>row.splice(index,1))});
 q('#shuffle').onclick=()=>change(()=>row=randomRow(o));q('#fill').onclick=()=>change(()=>row=fillRow(row,o));q('#clear').onclick=()=>change(()=>row=[]);q('#undo').onclick=()=>{if(!pending&&undo.length){row=undo.pop();onDraft(row.slice());update()}};q('#lock').onclick=()=>{if(!pending&&validRow(row,o))onSeal(row.slice())};update();
}
export function play(root,v,seat,{local=false,pending=false,onCall,onPeek}={}){
 const can=v.turn===seat&&!pending,own=local?null:v.own,hidden=v.opponentCount===null;let selected=null,selectedAt=0;
 const history=local&&v.options.silent?v.history.map(h=>({...h,hit:null,removed:null})):v.history,last=history.at(-1);
 const format=h=>'Player '+(h.seat+1)+' called '+names[h.color]+(h.hit===null?'':h.hit?(h.removed===null?' · Hit':' · '+h.removed+' removed'):' · Miss');
 const feedback=last?format(last):can?'':'Waiting for the first call.';
 const title=pending?'Sending call…':can?(local?'Player '+(seat+1)+'’s turn':'Your turn'):'Rival’s turn';
 const callLabel=pending?'Sending…':can?'Call &amp; pass':'Waiting for rival';
 const covered=(label,kind)=>'<div class="privacy-cover '+kind+'"><img src="./assets/sealed-cover.png" alt="" aria-hidden="true"><strong>'+label+'</strong></div>';
 root.innerHTML='<section class="duel'+(can?' is-your-turn':'')+'"><div class="turnline"><span>DUEL '+(v.round+1)+'</span><span>'+(!local&&v.turn!==seat?'WAITING':'CALL '+(v.history.length+1))+'</span></div><div class="call-workspace"><div class="palette" role="group" aria-label="Call colors">'+names.slice(0,v.options.colors).map((n,c)=>'<button data-call="'+c+'" aria-pressed="false" '+(!can||v.misses.includes(c)?'disabled':'')+'>'+gem(c,true)+'<span>'+n+'</span></button>').join('')+'</div><div class="callarea"><div class="callheading"><h2>'+title+'</h2>'+(last?'<div class="lastgem" aria-label="Last color called: '+names[last.color]+'">'+gem(last.color)+'</div>':'')+'</div><p class="muted callfeedback" role="status">'+feedback+'</p><section class="opponent"><div class="seatlabel">'+(local?'Player '+(2-seat):'Rival’s tower')+'</div><div id="opponent" class="track">'+(hidden?covered('Tower hidden','far'):'<div class="covered" aria-label="'+v.opponentCount+' gems left"><span>'+v.opponentCount+' left</span></div>')+'</div></section><div class="call-preview"><div class="preview-piece" aria-hidden="true"></div><p role="status" class="preview-label">'+(can?'Select a swatch':'No call available')+'</p></div><button id="confirm" class="primary" disabled>'+callLabel+'</button>'+(v.options.silent?'<p class="silent-note">Every color stays available. Your rival’s progress stays hidden until the reveal.</p>':'')+(local?'<button id="peek" class="quiet">Privately inspect my tower</button>':'')+'</div></div><section class="own"><div class="seatlabel">'+(local?'Player '+(seat+1):'Your tower')+' <span>'+(own?own.length+' left · Private view':'Private')+'</span></div><div id="own" class="track">'+(own?tower(own,v.options.length):covered('Tower hidden','near'))+'</div></section><details class="calls"><summary>Called colors · '+history.length+'</summary><ol>'+history.slice().reverse().map(h=>'<li>'+format(h)+'</li>').join('')+'</ol></details></section>';
 root.querySelectorAll('[data-call]').forEach(b=>b.onclick=()=>{const c=+b.dataset.call,now=performance.now();if(selected===c&&now-selectedAt<=400){root.querySelector('#confirm').click();return}selected=c;selectedAt=now;root.querySelectorAll('[data-call]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));root.querySelector('.preview-piece').innerHTML=gem(c,true);root.querySelector('.preview-label').textContent=names[c]+' selected';const confirm=root.querySelector('#confirm');confirm.disabled=false;confirm.textContent='Call '+names[selected]+' & pass'});
 root.querySelector('#confirm').onclick=()=>{if(!can||selected===null)return;const color=selected;selected=null;root.querySelectorAll('[data-call],#confirm').forEach(b=>b.disabled=true);onCall(color)};
 if(local)root.querySelector('#peek').onclick=onPeek;
}
export function revealOutcome(v){
 const series=v.options.bestOf>1&&seriesComplete(v),winner=series?(v.wins[0]===v.wins[1]?null:v.wins[0]>v.wins[1]?0:1):v.winner;
 return {series,winner,headline:series?(winner===null?'Series tied.':'Player '+(winner+1)+' wins the series.'):(winner===null?'It’s a draw.':'Player '+(winner+1)+' wins.'),detail:series?'Final round: '+(v.winner===null?'Draw':'Player '+(v.winner+1)+' wins')+' · Series score '+v.wins.join(' – '):'Score '+v.wins.join(' – ')};
}
export function resultText(v,seat=null){
 const {series,winner}=revealOutcome(v);
 const result=winner===null?(series?'Series tied':'Drew after'):seat===null?'Player '+(winner+1)+' won'+(series?' the series':' in'):winner===seat?(series?'Won the series':'Won in'):(series?'Lost the series':'Lost in');
 return 'Gem Bluff · '+result+(series?' · Series score '+v.wins.join(' – '):' '+v.history.length+' total call'+(v.history.length===1?'':'s'))+' ('+(v.options.balanced?'Balanced Duel':'Free Bluff')+')\nChallenge a friend: https://shivammahajan.com/candy-elimination-game/';
}
function rainGems(root) {
 if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const rain=document.createElement('div');
 rain.className='gem-burst gem-rain';
 rain.setAttribute('aria-hidden','true');
 for (let i=0;i<24;i++) {
  const particle=document.createElement('span');
  particle.style.setProperty('--lane', (4+i*37%92)+'%');
  particle.style.setProperty('--drift', (i%2===0?1:-1)*(12+i%5*7)+'px');
  particle.style.setProperty('--spin', (i%2===0?1:-1)*(85+i%5*38)+'deg');
  particle.style.setProperty('--delay', i%8*64+'ms');
  particle.style.setProperty('--fall-time', 1000+i%6*85+'ms');
  particle.innerHTML=gem(i%names.length,true);
  rain.append(particle);
 }
 root.append(rain);
 setTimeout(()=>rain.remove(),2000);
}

const reactions=[
 ['🎉','Party popper','That’s a wrap!'],
 ['😮','Surprised face','I didn’t see that coming.'],
 ['👏','Applause','Well played!'],
 ['🔥','Fire','That call was on fire.'],
 ['😂','Laughing face','What a duel!'],
 ['😭','Crying face','My poor tower!'],
 ['😏','Smirk','Nice bluff.'],
 ['💎','Gem','One more round?'],
 ['👀','Eyes','I see what you did.'],
 ['💀','Skull','Absolutely demolished.'],
];

export function showRivalReaction(panel,frame) {
 if(!panel)return;
 const message=panel.querySelector('.reaction-message');
 const emoji=reactions.find(r=>r[0]===frame.emoji);
 if(emoji)message.textContent='Rival · '+emoji[0]+' '+emoji[2];
 else if(typeof frame.comment==='string'&&frame.comment.trim())message.textContent='Rival · '+frame.comment.slice(0,120);
 if(emoji){const stage=panel.querySelector('.reaction-stage'),sticker=document.createElement('span');sticker.textContent=emoji[0];stage.replaceChildren(sticker);setTimeout(()=>sticker.remove(),1200);}
}
function wireReactions(panel,onReaction) {
 const message=panel.querySelector('.reaction-message');
 const stage=panel.querySelector('.reaction-stage');
 panel.querySelectorAll('[data-reaction]').forEach(button=>{
  button.onclick=()=>{
   const [emoji,label,comment]=reactions[Number(button.dataset.reaction)];
   if(onReaction?.({emoji})===false){message.textContent='Wait a moment before sending another reaction.';return;}
   message.textContent=label+' · '+comment;
   stage.replaceChildren();
   const sticker=document.createElement('span');
   sticker.textContent=emoji;
   stage.append(sticker);
   setTimeout(()=>sticker.remove(),1200);
   if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    sticker.addEventListener('animationend',()=>sticker.remove(),{once:true});
   }
  };
 });
 panel.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const input=event.currentTarget.elements.comment;
  const comment=input.value.trim().slice(0,120);
  if(!comment)return;
  if(onReaction?.({comment})===false){message.textContent='Wait a moment before posting again.';return;}
  message.textContent=comment;
  input.value='';
  input.focus();
 };
}

export function reveal(root,v,{onNext,onExit,pending=false,seat=null,celebrate=true,onReaction=null}={}){
 const complete=seriesComplete(v),outcome=revealOutcome(v),pair=rows=>rows.map((r,i)=>'<div><div class="seatlabel">Player '+(i+1)+' <span>'+r.length+' gems</span></div>'+tower(r,v.options.length)+'</div>').join('');
 const last=v.history.at(-1);
 const closingCall=v.winner!==null&&last?.removed>0?'<p class="result-call">'+names[last.color]+' cleared the last gem.</p>':'';
 const won=outcome.winner!==null&&(seat===null||outcome.winner===seat);
 const reactionPanel='<section class="reactions" aria-labelledby="reactions-heading"><h3 id="reactions-heading">React to the result</h3><p class="muted">'+(onReaction?'Send reactions and comments to your rival while both players are connected.':'Reactions and comments appear on this screen.')+'</p><div class="reaction-picks">'+reactions.map(([emoji,label],i)=>'<button type="button" data-reaction="'+i+'" aria-label="Throw '+label.toLowerCase()+'">'+emoji+'</button>').join('')+'</div><div class="reaction-stage" aria-hidden="true"></div><form class="reaction-form"><label for="round-comment">Add a comment</label><div class="reaction-compose"><input id="round-comment" name="comment" maxlength="120" autocomplete="off" required placeholder="Good game!"><button type="submit">Post</button></div></form><p class="reaction-message" role="status"></p></section>';
 const headline=seat===null||outcome.winner===null?outcome.headline:won?(outcome.series?'You won the series!':'You won!'):(outcome.series?'Your rival won the series.':'Your rival won.');
 root.innerHTML='<section class="finish'+(won?' win':'')+'"><div class="result-banner"><div class="eyebrow">'+(outcome.series?'SERIES COMPLETE':complete?'DUEL COMPLETE':'ROUND REVEAL')+'</div><h2>'+headline+'</h2><p id="result-detail" class="muted">'+outcome.detail+'</p>'+closingCall+'<button id="next" class="primary" '+(pending?'disabled':'')+'>'+(complete?'Rematch':'Next duel')+'</button></div>'+reactionPanel+'<div class="reveal-stage"><h3 class="reveal-heading">Behind the divider</h3><div class="revealpair" id="replay-board">'+pair(v.reveal)+'</div><div class="replay-controls"><button id="replay" type="button">Replay duel</button><label for="replay-step">Call by call <input id="replay-step" type="range" min="0" max="'+v.history.length+'" value="0"></label><p id="replay-status" class="muted">Original towers · 0 / '+v.history.length+'</p></div><details class="calls"><summary>Full call history</summary><ol>'+v.history.map(h=>'<li>Player '+(h.seat+1)+' · '+names[h.color]+' · '+h.removed+' removed</li>').join('')+'</ol></details></div><div class="result-actions"><button id="share-result" class="quiet" type="button">Share result</button><p id="share-status" role="status" class="muted"></p><textarea id="share-copy" aria-label="Result to copy" rows="3" readonly hidden></textarea><button id="exit" class="quiet">Leave match</button></div></section>';
 wireReactions(root.querySelector('.reactions'),onReaction);
 if(won&&celebrate)rainGems(root.querySelector('.finish'));
 const q=s=>root.querySelector(s),slider=q('#replay-step'),button=q('#replay');let timer=0,step=0;
 function stop(){clearInterval(timer);timer=0;button.textContent='Replay duel'}
 function draw(n){step=n;slider.value=String(n);q('#replay-board').innerHTML=pair(replayRows(v.reveal,v.history,n));const h=v.history[n-1];q('#replay-status').textContent=n?(n+' / '+v.history.length+' · Player '+(h.seat+1)+' called '+names[h.color]+' · '+h.removed+' removed'):('Original towers · 0 / '+v.history.length)}
 slider.oninput=()=>{stop();draw(Number(slider.value))};
 button.onclick=()=>{if(timer){stop();return}if(step>=v.history.length)draw(0);if(!v.history.length)return;button.textContent='Pause replay';timer=setInterval(()=>{if(!root.contains(slider)){stop();return}draw(step+1);if(step>=v.history.length)stop()},400)};
 q('#share-result').onclick=async()=>{const message=resultText(v,seat),status=q('#share-status'),field=q('#share-copy');try{if(navigator.share){await navigator.share({title:'Gem Bluff',text:message});status.textContent='Result shared.';return}}catch(e){if(e?.name==='AbortError')return}try{await navigator.clipboard.writeText(message);status.textContent='Result copied.'}catch{field.value=message;field.hidden=false;field.focus();field.select();status.textContent='Select and copy your result.'}};
 q('#next').onclick=()=>{stop();onNext()};q('#exit').onclick=()=>{stop();onExit()};
}
