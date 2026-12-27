import {createModel} from '../model.mjs';

const root=document.querySelector('#study-root');
const select=document.querySelector('#study-select');
const reviewStatus=document.querySelector('#review-status');
const templates=[...document.querySelectorAll('template[data-study]')];
const studies=templates.map(template=>({id:template.dataset.study,label:template.dataset.label,template}));
const columnKeys='asdfghjkl;'.split('');
const rowKeys='qwertyuiopasdfghjkl;zxcvbnm,./'.split('');
let runtime=null;
let resizeTimer;

for(const study of studies){
  select.add(new Option(study.label,study.id));
}

document.querySelector('[data-previous]').addEventListener('click',()=>moveStudy(-1));
document.querySelector('[data-next]').addEventListener('click',()=>moveStudy(1));
select.addEventListener('change',()=>setStudy(select.value,{history:'push'}));
window.addEventListener('popstate',()=>setStudy(new URL(location.href).searchParams.get('variant')||studies[0].id,{history:'none',announce:false}));
window.addEventListener('keydown',onStudyNavigation);
window.addEventListener('blur',cancelOnWindowBlur);
window.addEventListener('resize',onViewportResize,{passive:true});

function studyById(id){return studies.find(study=>study.id===id)||studies[0]}

function setStudy(id,{history='none',announce=true}={}){
  const study=studyById(id);
  const requestedId=String(id||'');
  const changed=!runtime||runtime.study.id!==study.id;
  if(changed){
    root.replaceChildren(study.template.content.cloneNode(true));
    runtime=makeRuntime(study,root.firstElementChild);
    attachStudyHandlers(runtime);
  }
  select.value=study.id;
  document.title=`Clickless — ${study.label.replace(/^\d+ · /,'')} · Round 11 design study`;
  if(history!=='none')writeVariant(study.id,history==='replace');
  else if(requestedId&&requestedId!==study.id)writeVariant(study.id,true);
  if(announce){
    reviewStatus.textContent=`${study.label} loaded. Use the study selector or left and right arrow keys to compare.`;
  }
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}

function writeVariant(id,replace){
  const url=new URL(location.href);
  url.searchParams.set('variant',id);
  url.hash='';
  history[replace?'replaceState':'pushState']({variant:id},'',url);
}

function moveStudy(delta){
  const current=studies.findIndex(study=>study.id===runtime?.study.id);
  const next=(current+delta+studies.length)%studies.length;
  setStudy(studies[next].id,{history:'push'});
}

function makeRuntime(study,element){
  return{
    study,element,
    panel:element.querySelector('[data-practice]'),
    opener:element.querySelector('[data-open-practice]'),
    field:element.querySelector('[data-field]'),
    hints:element.querySelector('[data-hints]'),
    pointer:element.querySelector('[data-pointer]'),
    mark:element.querySelector('[data-mark]'),
    status:element.querySelector('[data-status]'),
    model:null,
    notice:'',
    lastClick:null
  };
}

function attachStudyHandlers(current){
  current.element.addEventListener('click',event=>{
    const target=event.target instanceof Element?event.target:null;
    if(!target)return;
    const open=target.closest('[data-open-practice]');
    if(open){openPractice(current,open);return}
    const practiceLink=target.closest('a[href="#practice"]');
    if(practiceLink){event.preventDefault();openPractice(current,current.opener);return}
    if(!current.panel||current.panel.hidden)return;
    const grid=target.closest('[data-grid]');
    if(grid){startGrid(current);return}
    const free=target.closest('[data-free]');
    if(free){current.model.free();current.lastClick=null;current.notice='';draw(current);current.field.focus({preventScroll:true});return}
    const center=target.closest('[data-center]');
    if(center){sendKey(current,' ',false);return}
    const exit=target.closest('[data-exit]');
    if(exit){closePractice(current);return}
    const region=target.closest('[data-region]');
    if(region){selectRegion(current);return}
    const keyButton=target.closest('[data-key]');
    if(keyButton){pressOnscreenKey(current,keyButton.dataset.keyValue);return}
  });

  current.hints.addEventListener('pointerup',event=>{
    const target=event.target instanceof Element?event.target.closest('.hint-cell'):null;
    if(target)selectHintCell(current,target);
  });
  current.field.addEventListener('keydown',event=>onFieldKeyDown(current,event));
  current.field.addEventListener('keyup',event=>onFieldKeyUp(current,event));
  current.field.addEventListener('focusout',event=>{
    const next=event.relatedTarget;
    if(next&&current.panel.contains(next))return;
    cancelModel(current,'Field focus released. No browser or operating-system action was sent.');
  });
  current.element.addEventListener('click',event=>{
    const target=event.target instanceof Element?event.target:null;
    const link=target?.closest('a[href^="#"]');
    if(!link||link.getAttribute('href')==='#practice'||link.getAttribute('href')==='#top')return;
    const id=link.getAttribute('href').slice(1);
    if(id&&current.element.querySelector(`#${CSS.escape(id)}`)){
      event.preventDefault();
      current.element.querySelector(`#${CSS.escape(id)}`).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
    }
  });
}

function openPractice(current,opener){
  if(current!==runtime||!current.panel)return;
  current.opener=opener||current.opener;
  current.panel.hidden=false;
  current.opener?.setAttribute('aria-expanded','true');
  const behavior=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
  current.panel.scrollIntoView({behavior,block:'start'});
  requestAnimationFrame(()=>{
    if(current!==runtime||current.panel.hidden)return;
    createModelForField(current);
    current.model.start();
    current.notice='';
    draw(current);
    current.field.focus({preventScroll:true});
  });
}

function closePractice(current){
  current.model?.reset();
  current.panel.hidden=true;
  current.opener?.setAttribute('aria-expanded','false');
  current.notice='Practice closed. The local grid and its labels have been removed.';
  draw(current);
  current.opener?.focus({preventScroll:true});
}

function createModelForField(current){
  current.model=createModel(current.field.clientWidth,current.field.clientHeight);
}

function startGrid(current){
  if(!current.model)createModelForField(current);
  current.model.start();
  current.lastClick=null;
  current.notice='';
  draw(current);
  current.field.focus({preventScroll:true});
}

function onFieldKeyDown(current,event){
  if(event.key==='Tab'){
    cancelModel(current,'Tab released field capture. Activate the grid again when ready.');
    return;
  }
  if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  const key=normalizeKey(event.key);
  if(key===null)return;
  event.preventDefault();
  sendKey(current,key,event.repeat);
}

function onFieldKeyUp(current,event){
  if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
  const key=normalizeKey(event.key);
  if(key===null||!current.model)return;
  const action=current.model.up(key);
  if(action)applyAction(current,action);
  else current.notice='';
  draw(current);
}

function normalizeKey(key){
  if(key===' ')return' ';
  if(key==='Backspace')return'backspace';
  if(key==='Escape')return'escape';
  if(key==='CapsLock')return'capslock';
  if(key.startsWith('Arrow'))return key.toLowerCase();
  if(key.length===1)return key.toLowerCase();
  return null;
}

function sendKey(current,key,repeat=false){
  if(!current.model)return;
  const action=current.model.down(key,repeat);
  if(action)applyAction(current,action);
  else if(!repeat&&key!==' '){current.notice=`${displayKey(key)} is not available in this state.`}
  else current.notice='';
  draw(current);
}

function pressOnscreenKey(current,key){
  if(!key||!current.model)return;
  sendKey(current,key,false);
  const action=current.model.up(key);
  if(action)applyAction(current,action);
  draw(current);
}

function applyAction(current,action){
  if(action.type==='click'){
    current.lastClick={x:action.x,y:action.y,button:action.button};
    current.notice=`Browser-only preview: ${action.button} click requested at ${Math.round(action.x)}, ${Math.round(action.y)}. No native input was sent.`;
  }else if(action.type==='scroll'){
    current.lastClick=null;
    current.notice=`Browser-only preview: ${action.delta<0?'up':'down'} scroll requested. The page was not scrolled.`;
  }else if(action.type==='cancel'){
    current.lastClick=null;
    current.notice='Cancelled. No browser or operating-system action was sent.';
  }else{
    current.lastClick=null;
    current.notice='';
  }
}

function cancelModel(current,message){
  if(!current.model)return;
  current.model.reset();
  current.lastClick=null;
  current.notice=message;
  draw(current);
}

function statusFor(current,cells){
  if(current.notice)return current.notice;
  if(!current.model)return'Practice is closed. Open it to begin a local browser simulation.';
  const model=current.model;
  if(model.mode==='outer'){
    return model.prefix<0
      ?`${cells.length} screen regions. Type a column key, then a row key.`
      :`Column ${columnKeys[model.prefix]?.toUpperCase()||''} selected. Type a row key; ${cells.length} regions remain.`;
  }
  if(model.mode==='inner')return`${cells.length} refinement cells inside the selected region. Type a refinement key or press Space for its center.`;
  if(model.mode==='nudge')return`Refinement key held. Use H/J/K/L or arrow keys to nudge one pixel; release the held key to preview a click.`;
  if(model.mode==='free')return'Free pointer preview. H/J/K/L move; F/D preview left/right click; W/S preview scroll; U/O change speed.';
  return'Grid idle. Activate the grid or press Space to begin. No desktop input is captured.';
}

function draw(current){
  if(!current.panel||current.panel.hidden)return;
  if(!current.model)createModelForField(current);
  const cells=current.model.cells();
  const parent=current.model.parent;
  current.hints.replaceChildren();
  if(parent){
    const outline=document.createElement('span');
    outline.className='parent-outline';
    Object.assign(outline.style,{left:`${parent.x}px`,top:`${parent.y}px`,width:`${parent.w}px`,height:`${parent.h}px`});
    current.hints.append(outline);
  }
  for(const cell of cells){
    const label=document.createElement('span');
    label.className='hint-cell';
    label.textContent=cell.label;
    label.dataset.keys=cell.keys.join(',');
    label.setAttribute('aria-hidden','true');
    label.title=`Address ${cell.label.toUpperCase()}`;
    Object.assign(label.style,{left:`${cell.x}px`,top:`${cell.y}px`,width:`${cell.w}px`,height:`${cell.h}px`});
    current.hints.append(label);
  }
  const point=current.model.point;
  current.pointer.style.left=`${point.x}px`;
  current.pointer.style.top=`${point.y}px`;
  current.pointer.classList.toggle('is-visible',current.model.mode==='free'||current.model.mode==='nudge');
  current.mark.classList.toggle('is-visible',!!current.lastClick);
  if(current.lastClick){
    current.mark.style.left=`${current.lastClick.x}px`;
    current.mark.style.top=`${current.lastClick.y}px`;
  }
  current.status.textContent=statusFor(current,cells);
  current.panel.dataset.mode=current.model.mode;
  current.panel.dataset.hintCount=String(cells.length);
  for(const button of current.panel.querySelectorAll('[data-grid]'))button.setAttribute('aria-pressed',String(current.model.mode==='outer'||current.model.mode==='inner'||current.model.mode==='nudge'));
  for(const button of current.panel.querySelectorAll('[data-free]'))button.setAttribute('aria-pressed',String(current.model.mode==='free'));
  for(const button of current.panel.querySelectorAll('[data-center]'))button.disabled=!(current.model.mode==='inner'||current.model.mode==='nudge');
  updatePicker(current,cells);
  updateKeypad(current,cells);
}

function updatePicker(current,cells){
  const column=current.panel.querySelector('[data-column]');
  const row=current.panel.querySelector('[data-row]');
  const button=current.panel.querySelector('[data-region]');
  if(!column||!row||!button)return;
  const inner=current.model.mode==='inner'||current.model.mode==='nudge';
  const savedColumn=column.value;
  const savedRow=row.value;
  fillSelect(column,columnKeys,letter=>letter.toUpperCase());
  column.disabled=inner;
  if(current.model.prefix>=0&&!inner)column.value=columnKeys[current.model.prefix];
  else if(columnKeys.includes(savedColumn))column.value=savedColumn;
  const available=inner?[...new Set(cells.map(cell=>cell.keys[0]))]:rowKeys;
  fillSelect(row,available,letter=>letter.toUpperCase());
  if(available.includes(savedRow))row.value=savedRow;
  const columnLabel=column.closest('label');
  const rowLabel=row.closest('label');
  if(columnLabel?.firstChild)columnLabel.firstChild.textContent=inner?'Column (fixed)':'Column';
  if(rowLabel?.firstChild)rowLabel.firstChild.textContent=inner?'Refinement key':'Row';
  button.textContent=inner?'Select refinement':'Select region';
}

function fillSelect(select,values,label){
  const selected=select.value;
  select.replaceChildren(...values.map(value=>new Option(label(value),value)));
  if(values.includes(selected))select.value=selected;
}

function selectRegion(current){
  if(!current.model)return;
  const column=current.panel.querySelector('[data-column]').value||columnKeys[0];
  const row=current.panel.querySelector('[data-row]').value||rowKeys[0];
  if(current.model.mode==='inner'||current.model.mode==='nudge'){
    if(current.model.mode==='nudge')current.model.down('backspace');
    const action=current.model.down(row);
    if(action)applyAction(current,action);
    const released=current.model.up(row);
    if(released)applyAction(current,released);
  }else{
    current.model.reset();
    current.model.start();
    current.model.down(column);
    const action=current.model.down(row);
    if(action)applyAction(current,action);
  }
  if(!(current.model.mode==='idle'&&current.lastClick))current.notice=`Selected ${column.toUpperCase()}${row.toUpperCase()} using the accessible region picker.`;
  draw(current);
  current.field.focus({preventScroll:true});
}

function selectHintCell(current,element){
  if(!current.model)return;
  const keys=(element.dataset.keys||'').split(',').filter(Boolean);
  if(keys.length===2){
    current.model.reset();
    current.model.start();
    current.model.down(keys[0]);
    current.model.down(keys[1]);
    current.notice=`Touch selected region ${keys.join('').toUpperCase()}; choose its refinement.`;
  }else if(keys.length===1&&(current.model.mode==='inner'||current.model.mode==='nudge')){
    if(current.model.mode==='nudge')current.model.down('backspace');
    const action=current.model.down(keys[0]);
    if(action)applyAction(current,action);
    const released=current.model.up(keys[0]);
    if(released)applyAction(current,released);
  }else{
    return;
  }
  draw(current);
  current.field.focus({preventScroll:true});
}

function updateKeypad(current,cells){
  const keypad=current.panel.querySelector('[data-keypad]');
  if(!keypad)return;
  const model=current.model;
  let keys=[];
  let note='';
  if(model.mode==='idle'){
    keys=[' '];
    note='Start the grid with Space.';
  }else if(model.mode==='outer'){
    keys=model.prefix<0?[...new Set([...columnKeys,...rowKeys])]:rowKeys;
    note=model.prefix<0?'Choose a column, then a row.':'Choose a row in the selected column.';
  }else if(model.mode==='inner'){
    keys=[...new Set(cells.map(cell=>cell.keys[0]))];
    keys.push(' ');
    note='A refinement key previews a click when released; Space chooses the region center.';
  }else if(model.mode==='nudge'){
    keys=['h','j','k','l','arrowleft','arrowdown','arrowup','arrowright',' '];
    note='Use a direction to nudge. The original refinement key release previews the click.';
  }else if(model.mode==='free'){
    keys=['h','j','k','l','f','d','w','s','u','o',' '];
    note='Movement, click, scroll and speed keys are local previews only.';
  }
  keypad.replaceChildren();
  for(const key of keys){
    const button=document.createElement('button');
    button.type='button';
    button.dataset.key=key===' '?'space':key;
    button.dataset.keyValue=key;
    button.textContent=displayKey(key);
    button.setAttribute('aria-label',key===' '?'Space':`${displayKey(key)} key`);
    keypad.append(button);
  }
  let noteElement=current.panel.querySelector('.keypad-note');
  if(!noteElement){noteElement=document.createElement('p');noteElement.className='keypad-note';keypad.after(noteElement)}
  noteElement.textContent=note;
}

function displayKey(key){
  if(key===' ')return'Space';
  if(key==='backspace')return'Back';
  if(key==='escape')return'Escape';
  const arrows={arrowleft:'←',arrowdown:'↓',arrowup:'↑',arrowright:'→'};
  if(arrows[key])return arrows[key];
  return key.toUpperCase();
}

function onStudyNavigation(event){
  if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  const target=event.target instanceof Element?event.target:null;
  if(target?.closest('[data-field],button,a,select,input,textarea,summary,[contenteditable="true"]'))return;
  event.preventDefault();
  moveStudy(event.key==='ArrowRight'?1:-1);
}

function cancelOnWindowBlur(){
  if(!runtime||!runtime.panel||runtime.panel.hidden||!runtime.model||runtime.model.mode==='idle')return;
  cancelModel(runtime,'Window focus changed. The local grid was cancelled without sending input.');
}

function onViewportResize(){
  clearTimeout(resizeTimer);
  resizeTimer=setTimeout(()=>{
    if(!runtime||!runtime.panel||runtime.panel.hidden||!runtime.model)return;
    const mode=runtime.model.mode;
    createModelForField(runtime);
    if(mode==='free')runtime.model.free();
    else if(mode!=='idle')runtime.model.start();
    runtime.lastClick=null;
    runtime.notice=mode==='idle'?'':`Field size changed; the local preview reset to avoid stale coordinates.`;
    draw(runtime);
  },140);
}

setStudy(new URL(location.href).searchParams.get('variant')||studies[0].id,{history:'none',announce:false});
