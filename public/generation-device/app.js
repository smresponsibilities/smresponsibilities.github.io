import {kanto} from './assets/kanto.js?v=55.0';
import {devices as classic} from './assets/classic.js?v=58.0';
import {devices as middle} from './assets/middle.js?v=58.0';
import {devices as rotom} from './assets/rotom.js?v=58.0';
import {sections,initial,reduce} from './content.js?v=89.0';
import {createDevice,exportAsset} from './renderer.js?v=64.0';
import {createEffects} from './effects.js?v=59.0';
import {profileEntry,selectionLink} from './profile-entry.js?v=2';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const catalog=[kanto,...classic,...middle,...rotom].filter(device=>device.generation!=='IV-r'||params.get('dexRemake')==='1');
const order=['I','II','III','IV','IV-r','V','VI','VII','VIII','IX'];
catalog.sort((a,b)=>order.indexOf(a.generation)-order.indexOf(b.generation));
let device=catalog.find(d=>d.id===(params.get('pokedexgen')||params.get('gen')))||(matchMedia('(max-width:700px)').matches?catalog.find(d=>d.id==='scarlet-violet'):kanto);
const entry=profileEntry(params,device,initial,reduce,sections);
let state=entry.state,progress=params.get('open')==='0'?0:1,settled=progress,renderer,frame=0,drag=null,readerWanted=params.get('dexReader')==='1'||matchMedia('(max-width:700px)').matches,lastAction=entry.label,accepted=entry.action?1:0;
let effects=null;
let rosterSnapshot='';
let slideTravel=0;
function measureSlideTravel(){const track=$('slide-track'),handle=$('slide-handle');slideTravel=Math.max(0,track.clientWidth-handle.offsetWidth-handle.offsetLeft*2);}
let dragFrame=0,dragProgress=0;
const media=matchMedia('(prefers-reduced-motion:reduce)');
$('reduce-motion').checked=media.matches;
const reduced=()=>$('reduce-motion').checked||media.matches;
const mobileFrames={
  black:{x:220,y:45,w:500,h:700},
  x:{x:210,y:80,w:520,h:600},
  'sun-moon':{x:0,y:35,w:940,h:710},
  'sword-shield':{x:245,y:36,w:450,h:700},
  'scarlet-violet':{x:245,y:36,w:450,h:700}
};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const isOpen=()=>progress===1&&!drag&&!frame;
const item=()=>sections[state.section].items[state.item];
const actionLabels={up:'Previous',down:'Next',left:'Previous page',right:'Next page',confirm:'Open',back:'Back',menu:'Menu',power:'Power'};

function screenHTML(side=false,reader=false){
  if(!state.power)return '<h2>Power off</h2><p>Use the power button to resume.</p>';
  const current=item(),section=sections[state.section],title=state.mode==='menu'?'MAIN MENU':section.name;
  if(side)return `<div class="screen-heading"><span>SM'S DEX</span><span>001 / OWNER</span></div><div class="screen-content"><h2>${esc(state.mode==='menu'?'SHIVAM MAHAJAN':current.name)}</h2><p class="tag">${esc(state.mode==='menu'?'SOFTWARE DEVELOPER':current.tag)}</p><p class="screen-hint">${state.mode==='detail'?'B BACK / LEFT-RIGHT PAGE':'A OPEN / B BACK'}</p></div>`;
  let body='';
  if(state.mode==='detail'){
    body=`<h2>${esc(current.name)}</h2><p class="tag">${esc(current.tag)}</p>`;
    body+=state.page===0?`<p>${esc(current.copy)}</p>`:`<ul class="facts">${current.facts.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`;
    if(current.links&&reader)body+=`<p>${current.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noreferrer">${label} ↗</a>`).join(' · ')}</p>`;
  }else{
    const rows=state.mode==='menu'?sections.map(s=>s.name):section.items.map(i=>i.name),selected=state.mode==='menu'?state.section:state.item;
    body=`<div class="screen-rows">${rows.map((r,i)=>`<button class="screen-row" data-row="${i}" aria-current="${i===selected}" data-tooltip="Open ${esc(r)}" data-tooltip-detail="View its description, results, and recorded dex facts."><span>${i===selected?'›':' '} ${esc(r)}</span><span>${String(i+1).padStart(2,'0')}</span></button>`).join('')}</div>`;
  }
  return `<div class="screen-heading"><span>${title}</span><span>${state.mode==='detail'?`${state.page+1}/2`:esc(device.region.toUpperCase())}</span></div><div class="screen-content">${body}</div>${reader?'':`<nav class="screen-nav" aria-label="Screen navigation"><button data-action="back" data-tooltip="Return to the previous screen">B Back</button><button data-action="${state.mode==='detail'?'right':'menu'}" data-tooltip="${state.mode==='detail'?'Show the next detail page':'Open the main menu'}">${state.mode==='detail'?'LEFT/RIGHT PAGE':'Menu'}</button></nav>`}`;
}
function handleContent(e){
  const row=e.target.closest('[data-row]');
  if(row&&isOpen()&&state.power&&effects.facingFront()){const n=Number(row.dataset.row);if(state.mode==='menu'){state={...state,section:n,item:0,mode:'list'};}else state={...state,item:n,mode:'detail',page:0};accepted++;lastAction='Entry selected';renderContent();if(device.id==='sun-moon')effects.react();return;}
  const button=e.target.closest('[data-action]');if(button)dispatch(button.dataset.action,button.textContent);
}
function dispatch(action,label=action){
  if(!isOpen()||!effects.facingFront()||(action!=='power'&&!state.power))return;
  state=reduce(state,action);accepted++;lastAction=label;renderContent();
  if(device.id==='sun-moon'&&action!=='power')effects.react();
}
function renderContent(sync=true){
  const active=document.activeElement,owner=active.closest('.glass,#reader-content');
  const previous=owner?{owner,action:active.dataset.action,row:active.dataset.row}:null;
  for(const glass of renderer.glasses){glass.innerHTML=screenHTML(glass.dataset.screen==='side');}
  if((state.mode==='menu'?state.section:state.item)>0)requestAnimationFrame(()=>{for(const glass of renderer.glasses){const row=glass.querySelector('.screen-row[aria-current=true]');if(row)glass.querySelector('.screen-content').scrollTop=Math.max(0,row.offsetTop-90);}});
  for(const label of $('rig').querySelectorAll('[data-readout=section]'))label.textContent=sections[state.section].name;
  for(const label of $('rig').querySelectorAll('[data-readout]'))label.style.visibility=state.power?'visible':'hidden';
  $('reader-content').innerHTML=screenHTML(false,true);
  if(previous){const target=previous.action?owner.querySelector(`[data-action="${previous.action}"]`):owner.querySelector('[aria-current="true"]')||owner.querySelector('h2');if(target){if(target.tagName==='H2')target.tabIndex=-1;target.focus({preventScroll:true});}}
  $('power').textContent=state.power?'Power off':'Power on';
  if(sync){syncAvailability();status();}
}
function status(){
  $('status').textContent=drag?`Opening · ${Math.round(progress*100)}%`:progress===0?(stationary()?'Screen locked. Slide to unlock.':'Device closed. Slide to open.'):progress===1?(state.power?`${sections[state.section].name} · ${state.mode==='detail'?item().name:'Select an entry'}`:'Power off. Selection saved.'):'Opening device…';
  document.body.dataset.open=String(isOpen());document.body.dataset.generation=device.id;
  $('stage').dataset.progress=String(progress);$('stage').dataset.actions=String(accepted);$('stage').dataset.lastAction=lastAction;
  $('stage').dataset.facing=effects?.isBack()?'rear':'front';
  const share=$('share-view');if(share)share.href=selectionLink(device,state,sections,readerWanted);
  if(device.rear&&effects?.isBack()&&progress===1)$('status').textContent='Rear view. Flip to return to the portfolio screen.';
}
function stationary(){return !device.layers.some(l=>l.motion);}
function syncAvailability(){
  const open=isOpen(),frontOpen=open&&(!effects||effects.facingFront());renderer.available(frontOpen,state.power);
  effects?.setState({open,power:state.power,reduced:reduced()});
  $('reader').hidden=!frontOpen||!readerWanted;
  $('reader-toggle').setAttribute('aria-expanded',String(frontOpen&&readerWanted));
  for(const b of $('reader-controls').querySelectorAll('button'))b.disabled=!frontOpen||(!state.power&&b.dataset.action!=='power');
  $('power').hidden=false;$('power').disabled=!frontOpen;
  $('reader-toggle').disabled=!frontOpen;
  $('cover-drag').hidden=open;
  const text=open?(stationary()?'Lock screen':'Close device'):(stationary()?'Unlock screen':'Open device');
  for(const b of [$('toggle'),$('slide-handle')]){b.setAttribute('aria-expanded',String(open));b.setAttribute('aria-label',text);}
  $('toggle').textContent=text;
  $('slide-label').textContent=settled===1?(stationary()?'Slide left to lock':'Slide left to close'):(stationary()?'Slide right to unlock':'Slide right to open');
  $('slide-handle').firstElementChild.textContent=settled===1?'←':'→';
  document.body.classList.toggle('reduced',reduced());
}
function position(value){
  progress=Math.max(0,Math.min(1,value));
  // With reduced motion, drag still moves the thumb but the device changes at release.
  renderer.pose(reduced()&&drag?settled:progress);
  effects?.pose(reduced()&&drag?settled:progress);
  const handle=$('slide-handle');
  handle.style.transform=`translateX(${progress*slideTravel}px) rotate(${progress*720}deg)`;
  syncAvailability();status();
}
function settle(target,animate=true){
  cancelAnimationFrame(frame);frame=0;renderer.cancel();
  if(reduced()||!animate||Math.abs(target-progress)<.001){settled=target;position(target);return;}
  const start=performance.now(),from=progress;
  const rotomTurn=device.id==='sun-moon';
  function tick(now){const t=Math.min(1,(now-start)/(rotomTurn?1050:320)),eased=rotomTurn?t*t*(3-2*t):1-(1-t)**3;position(from+(target-from)*eased);if(t<1)frame=requestAnimationFrame(tick);else{frame=0;settled=target;position(target);}}
  frame=requestAnimationFrame(tick);syncAvailability();
}
function cancelDrag(){cancelAnimationFrame(dragFrame);dragFrame=0;if(!drag)return;const start=drag.start;drag=null;document.body.classList.remove('dragging');settle(start);}
function beginDrag(e){
  if(e.button!==0||drag)return;
  cancelAnimationFrame(frame);frame=0;renderer.cancel();
  drag={id:e.pointerId,x:e.clientX,start:settled,progress,travel:Math.max(140,$('slide-track').clientWidth-56),element:e.currentTarget,moved:false};
  e.currentTarget.setPointerCapture(e.pointerId);document.body.classList.add('dragging');syncAvailability();
}
for(const el of [$('slide-handle'),$('cover-drag')]){
  el.addEventListener('pointerdown',beginDrag);
  el.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const delta=e.clientX-drag.x;drag.moved ||= Math.abs(delta)>4;dragProgress=drag.progress+delta/drag.travel;if(!dragFrame)dragFrame=requestAnimationFrame(()=>{dragFrame=0;if(drag)position(dragProgress);});});
  el.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;cancelAnimationFrame(dragFrame);dragFrame=0;const delta=e.clientX-drag.x,moved=drag.moved||Math.abs(delta)>4,start=drag.start,end=drag.progress+delta/drag.travel;drag=null;document.body.classList.remove('dragging');settle(moved?(end>=.55?1:0):start);});
  el.addEventListener('pointercancel',cancelDrag);el.addEventListener('lostpointercapture',cancelDrag);
}
$('slide-handle').addEventListener('click',e=>{if(e.detail===0)settle(settled?0:1);});
$('slide-handle').addEventListener('keydown',e=>{if(e.repeat)return;if(['ArrowRight','End','ArrowLeft','Home'].includes(e.key)){e.preventDefault();settle(['ArrowRight','End'].includes(e.key)?1:0);}});
$('toggle').addEventListener('click',()=>{cancelDrag();settle(settled?0:1);});
$('power').addEventListener('click',()=>dispatch('power'));
$('reader-toggle').addEventListener('click',()=>{readerWanted=!readerWanted;syncAvailability();status();});
$('reader-content').addEventListener('click',handleContent);
$('reader-controls').innerHTML=Object.entries(actionLabels).map(([action,label])=>`<button data-action="${action}" data-tooltip="${label} portfolio selection">${label}</button>`).join('');
$('reader-controls').addEventListener('click',handleContent);
$('assets-toggle').addEventListener('click',()=>{const show=$('asset-panel').hidden;if(show)mountAssets();$('asset-panel').hidden=!show;$('assets-toggle').setAttribute('aria-expanded',String(show));if(show)$('asset-panel').scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});});
$('reduce-motion').addEventListener('change',()=>{cancelDrag();settle(settled,false);});
media.addEventListener('change',()=>{cancelDrag();settle(settled,false);});
window.addEventListener('blur',()=>{cancelDrag();renderer.cancel();});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&drag){e.preventDefault();cancelDrag();return;}
  if(e.repeat||!e.target.closest('#stage,#reader')||e.target.matches('input,textarea,select'))return;
  const action={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'confirm',b:'back',Escape:'back'}[e.key];
  if(action){e.preventDefault();dispatch(action);}
});
let resizeFrame=0,lastStageWidth=0;
function resize(entries){
  cancelAnimationFrame(resizeFrame);
  resizeFrame=requestAnimationFrame(()=>{
    resizeFrame=0;
    const width=entries?.[0]?.contentRect?.width ?? $('stage').clientWidth;
    if(width===lastStageWidth)return;
    lastStageWidth=width;
    measureSlideTravel();
    const mobile=matchMedia('(max-width:700px)').matches,mobileFrame=mobile?mobileFrames[device.id]:null;
    const scale=width/(mobileFrame?.w||device.width);
    const offsetX=mobileFrame?-mobileFrame.x*scale:0,offsetY=mobileFrame?-mobileFrame.y*scale:0;
    $('stage').style.height=mobileFrame?`${mobileFrame.h*scale}px`:'';
    $('stage').style.aspectRatio=mobileFrame?'auto':`${device.width}/${device.height}`;
    $('rig').style.transform=`translate(${offsetX}px,${offsetY}px) scale(${scale})`;
    $('rig').style.setProperty('--press-travel',`${4/scale}px`);
    position(progress);
  });
}
async function refreshRoster(){
  if(document.hidden)return;
  try{
    const response=await fetch(`/generation-device/roster.json?v=${Date.now()}`,{cache:'no-store'});
    if(!response.ok)throw new Error(`Roster request failed: ${response.status}`);
    const items=await response.json(),nextSnapshot=JSON.stringify(items);
    if(!Array.isArray(items)||!items.length||nextSnapshot===rosterSnapshot)return;
    rosterSnapshot=nextSnapshot;
    const dex=sections.find(section=>section.name==='DEX');
    if(!dex)return;
    dex.items.splice(0,dex.items.length,...items);
    if(sections[state.section]===dex)state.item=Math.min(state.item,dex.items.length-1);
    renderContent();
  }catch{}
}
new ResizeObserver(resize).observe($('stage'));
function select(next){
  measureSlideTravel();
  const changing=device.id!==next.id;
  cancelAnimationFrame(dragFrame);dragFrame=0;
  cancelAnimationFrame(frame);frame=0;drag=null;document.body.classList.remove('dragging');
  effects?.dispose();
  // A newly selected rear-first device starts with its casing, ready to slide open.
  if(changing&&next.rear&&matchMedia('(max-width:700px)').matches){settled=1;progress=1;}
  device=next;document.documentElement.style.setProperty('--accent',device.accent);
  $('stage').style.aspectRatio=`${device.width}/${device.height}`;
  renderer=createDevice(device,$('rig'),dispatch);
  effects=createEffects(device,$('rig'),$('effect-controls'),()=>{syncAvailability();status();});
  for(const glass of renderer.glasses)glass.addEventListener('click',handleContent);
  $('region').textContent=device.region;$('games').textContent=device.games;$('edition').textContent=`GEN ${device.generation}`;
  const activeIndex = catalog.findIndex(d => d.id === device.id);
  const genNav = $('generations');
  if (genNav) {
    genNav.setAttribute('role', 'radiogroup');
    genNav.style.setProperty('--seg-count', String(catalog.length));
    genNav.style.setProperty('--active-index', String(activeIndex >= 0 ? activeIndex : 0));
    const existingButtons = genNav.querySelectorAll('button[data-gen]');
    if (existingButtons.length === catalog.length) {
      existingButtons.forEach(b => {
        const isCurrent = b.dataset.gen === device.id;
        b.setAttribute('aria-checked', String(isCurrent));
        b.tabIndex = isCurrent ? 0 : -1;
        b.classList.toggle('is-active', isCurrent);
      });
    } else {
      genNav.innerHTML = `<div class="segmented-thumb" id="segmented-thumb" aria-hidden="true"></div>` + catalog.map(d => {
        const isCurrent = d.id === device.id;
        return `<button data-gen="${d.id}" role="radio" aria-checked="${isCurrent}" tabindex="${isCurrent ? 0 : -1}" class="segmented-item ${isCurrent ? 'is-active' : ''}" aria-label="${esc(d.region)} · ${esc(d.games)}" data-tooltip="Show Generation ${d.generation}: ${esc(d.region)} device"><span class="segmented-label">${d.generation}</span></button>`;
      }).join('');
    }
  }
  $('asset-grid').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gen===device.id)));
  const url=new URL(location.href);url.searchParams.set('pokedexgen',device.id);url.searchParams.delete('gen');if(changing){url.searchParams.delete('dexControl');url.searchParams.delete('dexAction');url.searchParams.delete('dexEffect');url.searchParams.delete('dexSection');url.searchParams.delete('dexItem');url.searchParams.delete('dexPage');}history.replaceState(null,'',url);
  lastStageWidth=0;renderContent(false);position(settled);resize();
}
$('generations').addEventListener('click',e=>{const id=e.target.closest('[data-gen]')?.dataset.gen;if(id){hideTooltip();select(catalog.find(d=>d.id===id));}});
$('generations').addEventListener('keydown', e => {
  const buttons = Array.from($('generations').querySelectorAll('button[data-gen]'));
  const currentIdx = buttons.findIndex(b => b === document.activeElement);
  if (currentIdx === -1) return;
  let targetIdx = -1;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    targetIdx = (currentIdx + 1) % buttons.length;
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    targetIdx = (currentIdx - 1 + buttons.length) % buttons.length;
  } else if (e.key === 'Home') {
    e.preventDefault();
    targetIdx = 0;
  } else if (e.key === 'End') {
    e.preventDefault();
    targetIdx = buttons.length - 1;
  }
  if (targetIdx !== -1 && buttons[targetIdx]) {
    buttons[targetIdx].focus();
    buttons[targetIdx].click();
  }
});
function mountAssets(){
  if($('asset-grid').childElementCount)return;
  $('asset-grid').innerHTML=catalog.map(d=>`<button class="asset-card" data-gen="${d.id}" aria-pressed="${d.id===device.id}">${exportAsset(d).replace('<svg ','<svg aria-hidden="true" ')}<strong>${d.generation} · ${esc(d.region)}</strong><small>${esc(d.games)}</small></button>`).join('');
}
$('asset-grid').addEventListener('click',e=>{const id=e.target.closest('[data-gen]')?.dataset.gen;if(id){hideTooltip();select(catalog.find(d=>d.id===id));$('stage').scrollIntoView({behavior:'instant',block:'center'});}});
$('download').addEventListener('click',()=>{const blob=new Blob([exportAsset(device)],{type:'image/svg+xml'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`${device.id}-open.svg`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
select(device);
// Effect links are allowlisted and respect the renderer's disabled/reduced-motion state.
const profileEffect=params.get('dexEffect');
const allowedEffects=['device-effect','rotom-react','rotom-curious','rotom-surprised','pause-motion'];
if(params.get('open')!=='0'&&allowedEffects.includes(profileEffect)){
  const button=$('effect-controls').querySelector('#'+profileEffect);
  if(button&&!button.disabled)button.click();
}
document.documentElement.classList.add('dex-ready');
window.dispatchEvent(new CustomEvent('dex:ready'));
refreshRoster();
setInterval(refreshRoster,60000);
addEventListener('focus',refreshRoster);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshRoster();});

// --- Interior.dev Tooltip Group for SM'S DEX hints on / ---
const tooltip=document.createElement('div');tooltip.id='button-tooltip';tooltip.className='button-tooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;document.body.append(tooltip);
const callout=document.createElementNS('http://www.w3.org/2000/svg','svg');callout.classList.add('callout-line');callout.setAttribute('aria-hidden','true');callout.innerHTML='<polyline></polyline>';callout.hidden=true;document.body.append(callout);
const calloutPoly=callout.querySelector('polyline');

const tooltipSwitch=$('tooltip-switch');
let tooltipsEnabled=true;
try{tooltipsEnabled=localStorage.getItem('sm-dex-tooltips')!=='off';}catch{}
function syncTooltipSwitch(){tooltipSwitch?.setAttribute('aria-checked',String(tooltipsEnabled));}
syncTooltipSwitch();

let tooltipOwner=null;
let blockedTarget=null;
let activeTarget=null;
let isWarm=false;
let lastX=null;
let openTimer=null;
let closeTimer=null;
let coolTimer=null;
let currentPlacement=null;
let rafId=null;

const OPEN_DELAY=180;
const CLOSE_DELAY=100;
const SKIP_DELAY=400;
const GLIDE_DURATION=180;

const stopTimer=t=>{if(t!==null)clearTimeout(t);return null;};

function cool(){
  coolTimer=stopTimer(coolTimer);
  if(SKIP_DELAY<=0){isWarm=false;return;}
  coolTimer=setTimeout(()=>{coolTimer=null;isWarm=false;lastX=null;},SKIP_DELAY);
}

function getPlacement(button){
  const rect=button.getBoundingClientRect();
  const above=rect.top>190;
  const tipW=tooltip.offsetWidth||230;
  const tipH=tooltip.offsetHeight||60;
  let top=above?rect.top-tipH-92:rect.bottom+92;
  top=Math.max(16,Math.min(window.innerHeight-tipH-16,top));
  let left=rect.left+rect.width/2-tipW/2+(rect.left<window.innerWidth/2?150:-150);
  left=Math.max(16,Math.min(window.innerWidth-tipW-16,left));
  const tx=rect.left+rect.width/2;
  const ty=above?rect.top:rect.bottom;
  const lx=left+tipW/2;
  const ly=above?top+tipH:top;
  const elbowY=above?ly+28:ly-28;
  return {left,top,tx,ty,lx,ly,elbowY};
}

function animateCalloutLine(from,to,duration=GLIDE_DURATION){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced||!from){
    calloutPoly?.setAttribute('points',`${to.lx},${to.ly} ${to.lx},${to.elbowY} ${to.tx},${to.ty}`);
    return;
  }
  if(rafId)cancelAnimationFrame(rafId);
  const start=performance.now();
  function frame(now){
    const elapsed=now-start;
    const p=Math.min(1,elapsed/duration);
    const ease=1-Math.pow(1-p,3);
    const clx=from.lx+(to.lx-from.lx)*ease;
    const cly=from.ly+(to.ly-from.ly)*ease;
    const celb=from.elbowY+(to.elbowY-from.elbowY)*ease;
    const ctx=from.tx+(to.tx-from.tx)*ease;
    const cty=from.ty+(to.ty-from.ty)*ease;
    calloutPoly?.setAttribute('points',`${clx},${cly} ${clx},${celb} ${ctx},${cty}`);
    if(p<1){rafId=requestAnimationFrame(frame);}else{rafId=null;}
  }
  rafId=requestAnimationFrame(frame);
}

function renderTooltip(button,travel,warm){
  const text=button?.dataset.tooltip;
  if(!text)return;
  const content=document.createElement('div');
  content.className='button-tooltip-content';
  if(travel>0){content.classList.add('swap-right');}
  else if(travel<0){content.classList.add('swap-left');}
  else{content.classList.add('swap-up');}
  const title=document.createElement('strong');
  title.textContent=text;
  content.append(title);
  if(button.dataset.tooltipDetail){
    const detail=document.createElement('span');
    detail.textContent=button.dataset.tooltipDetail;
    content.append(detail);
  }
  tooltip.replaceChildren(content);
  const placement=getPlacement(button);
  if(warm&&currentPlacement){
    tooltip.classList.add('is-gliding');
    animateCalloutLine(currentPlacement,placement,GLIDE_DURATION);
  }else{
    tooltip.classList.remove('is-gliding');
    calloutPoly?.setAttribute('points',`${placement.lx},${placement.ly} ${placement.lx},${placement.elbowY} ${placement.tx},${placement.ty}`);
  }
  tooltip.style.left=`${placement.left}px`;
  tooltip.style.top=`${placement.top}px`;
  currentPlacement=placement;
  tooltip.hidden=false;
  callout.hidden=false;
  tooltip.classList.add('is-visible');
  callout.classList.add('is-visible');
  tooltipOwner=button;
  activeTarget=button;
  button.setAttribute('aria-describedby','button-tooltip');
}

function showTooltip(target,immediate=false,clientX){
  const button=target?.closest?.('[data-tooltip]');
  if(!tooltipsEnabled||!button||button===tooltipSwitch||button===blockedTarget)return;
  closeTimer=stopTimer(closeTimer);
  coolTimer=stopTimer(coolTimer);
  if(activeTarget===button){
    openTimer=stopTimer(openTimer);
    return;
  }
  const rect=button.getBoundingClientRect();
  const currentX=clientX!==undefined?clientX:rect.left+rect.width/2;
  const travel=lastX!==null?Math.sign(currentX-lastX):0;
  lastX=currentX;
  const arrive=()=>{
    isWarm=true;
    renderTooltip(button,travel,isWarm);
  };
  if(immediate||isWarm){
    openTimer=stopTimer(openTimer);
    arrive();
    return;
  }
  openTimer=stopTimer(openTimer);
  openTimer=setTimeout(()=>{
    openTimer=null;
    arrive();
  },OPEN_DELAY);
}

function hideTooltip(immediate=false){
  openTimer=stopTimer(openTimer);
  if(activeTarget===null&&tooltip.hidden)return;
  const finish=()=>{
    closeTimer=null;
    tooltipOwner?.removeAttribute('aria-describedby');
    tooltipOwner=null;
    activeTarget=null;
    tooltip.classList.remove('is-visible','is-gliding');
    callout.classList.remove('is-visible');
    tooltip.hidden=true;
    callout.hidden=true;
    currentPlacement=null;
    if(rafId){cancelAnimationFrame(rafId);rafId=null;}
    calloutPoly?.removeAttribute('points');
    cool();
  };
  if(immediate||CLOSE_DELAY<=0){
    closeTimer=stopTimer(closeTimer);
    finish();
  }else{
    closeTimer=stopTimer(closeTimer);
    closeTimer=setTimeout(finish,CLOSE_DELAY);
  }
}

function dismissTooltip(){
  if(activeTarget){blockedTarget=activeTarget;}
  openTimer=stopTimer(openTimer);
  closeTimer=stopTimer(closeTimer);
  coolTimer=stopTimer(coolTimer);
  isWarm=false;
  lastX=null;
  hideTooltip(true);
}

tooltipSwitch?.addEventListener('click',()=>{
  tooltipsEnabled=!tooltipsEnabled;
  try{localStorage.setItem('sm-dex-tooltips',tooltipsEnabled?'on':'off');}catch{}
  dismissTooltip();
  syncTooltipSwitch();
});

document.addEventListener('pointerover',e=>{
  const button=e.target.closest?.('[data-tooltip]');
  if(button&&!button.contains(e.relatedTarget)){
    showTooltip(button,false,e.clientX);
  }
});

document.addEventListener('pointerout',e=>{
  const button=e.target.closest?.('[data-tooltip]');
  if(button&&!button.contains(e.relatedTarget)){
    if(button===blockedTarget)blockedTarget=null;
    hideTooltip(false);
  }
});

document.addEventListener('pointerdown',e=>{
  const button=e.target.closest?.('[data-tooltip]');
  if(button){blockedTarget=button;}
  dismissTooltip();
});

document.addEventListener('focusin',e=>{
  const button=e.target.closest?.('[data-tooltip]');
  if(button){showTooltip(button,true);}
});

document.addEventListener('focusout',e=>{
  const button=e.target.closest?.('[data-tooltip]');
  if(button){
    if(button===blockedTarget)blockedTarget=null;
    hideTooltip(true);
  }
});

addEventListener('scroll',()=>hideTooltip(true),{passive:true,capture:true});
addEventListener('resize',()=>hideTooltip(true),{passive:true});
addEventListener('blur',()=>dismissTooltip());
document.addEventListener('visibilitychange',()=>{if(document.hidden)dismissTooltip();});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismissTooltip();});
