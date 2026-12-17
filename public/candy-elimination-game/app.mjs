import {online} from './online.mjs';
import {newMatch,randomRow,setRow,call,view,choose,nextRound,seriesComplete} from './engine.mjs';
import {builder,play,reveal,tower} from './tower.mjs';
const screen=document.querySelector('#screen'),$=s=>screen.querySelector(s);
const setupTemplate=document.createElement('template');setupTemplate.innerHTML=screen.innerHTML;
let match=null,mode='local',custom=true,difficulty='medium',timer=0;
function settings() {
  clearTimeout(timer);
  match = null;
  if (!$('#mode')) screen.replaceChildren(setupTemplate.content.cloneNode(true));

  const modeField = $('#mode');
  const onlineConfigured = /^wss:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(document.querySelector('meta[name="gem-bluff-worker"]')?.content ?? '');
  if (!onlineConfigured) {
    $('[data-mode="online"]').hidden = true;
    modeField.value = 'local';
  }
  const ruleField = $('#balanced');
  const lengthField = $('#length');
  const colorsField = $('#colors');
  const roomCode = $('#roomcode');
  const joinNote = $('#join-note');
  const modeButtons = screen.querySelectorAll('[data-mode]');
  const ruleButtons = screen.querySelectorAll('[data-rule]');
  const start = $('#start');

  function syncRules() {
    const balanced = ruleField.value === 'true';
    ruleButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rule === ruleField.value)));
    $('#rule-note').textContent = balanced ? 'Every color has a fixed quota.' : 'Any arrangement, including a single-color row.';
  }

  function syncMode() {
    const solo = modeField.value === 'solo';
    const isOnline = modeField.value === 'online';
    ruleField.value = String(solo);
    syncRules();
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === modeField.value)));
    $('#difficulty-label').hidden = !solo;
    $('#join-home').hidden = !isOnline;
    start.textContent = isOnline ? 'Start online duel' : 'Start duel';
  }

  function syncSettingsSummary() {
    $('#settings-summary').textContent = lengthField.value + ' gems · ' + colorsField.value + ' colors';
  }

  for (const button of ruleButtons) {
    button.onclick = () => {
      ruleField.value = button.dataset.rule;
      syncRules();
    };
  }
  for (const button of modeButtons) {
    button.onclick = () => {
      if (modeField.value === button.dataset.mode) return;
      modeField.value = button.dataset.mode;
      syncMode();
    };
  }
  modeField.onchange = syncMode;
  lengthField.onchange = syncSettingsSummary;
  colorsField.onchange = syncSettingsSummary;
  roomCode.oninput = () => { joinNote.textContent = ''; };
  $('.join-form').onsubmit = event => {
    event.preventDefault();
    const code = roomCode.value.trim().toUpperCase();
    if (!/^[A-Z2-9]{10}$/.test(code)) {
      joinNote.textContent = 'Enter a valid ten-character room code.';
      roomCode.focus();
      return;
    }
    online({screen, custom: true, onExit: settings, initialAction: 'join', initialRoom: code});
  };
  start.onclick = () => {
    mode = modeField.value;
    custom = $('#custom').value === 'true';
    difficulty = $('#difficulty').value;
    const info = $('#visible').value;
    match = newMatch({
      length: Number(lengthField.value),
      colors: Number(colorsField.value),
      bestOf: Number($('#bestOf').value),
      balanced: ruleField.value === 'true',
      visible: info === 'true',
      silent: info === 'silent',
    });
    if (mode === 'online') {
      online({screen, options: match.options, custom, onExit: settings, initialAction: 'create'});
      return;
    }
    startRound();
  };
  const demo = $('.table-demo');
  const tryCall = $('#try-call');
  tryCall.hidden = false;
  tryCall.onclick = () => {
    const called = demo.classList.toggle('demo-called');
    $('#demo-caption').textContent = called ? 'The lower blue gem stays in the tower.' : 'Call blue. The upper blue gem and the red gem above it come off.';
    tryCall.textContent = called ? 'Reset example' : 'Try calling blue';
    $('#demo-status').textContent = called ? 'The top red and blue gems are gone. The four gems below them, including the second blue, stay.' : 'Example tower reset.';
  };
  syncMode();
}

function privateStep(p,action,label='Take the device'){screen.innerHTML='<div class="handoff"><div class="eyebrow">PLAYER '+(p+1)+'</div><h2>'+label+'</h2><p class="muted">Make sure your rival is looking away.</p><button class="primary" id="continue">Ready</button></div>';$('#continue').onclick=action;$('#continue').focus()}
function startRound(){if(!custom){setRow(match,0,randomRow(match.options));setRow(match,1,randomRow(match.options));render();return}const edit=p=>builder(screen,match.options,row=>{setRow(match,p,row);if(p===0){if(mode==='solo'){setRow(match,1,randomRow(match.options));render()}else privateStep(1,()=>edit(1),'Build your tower')}else render()});if(mode==='local')privateStep(0,()=>edit(0),'Build your tower');else edit(0)}
function render(){clearTimeout(timer);if(match.phase==='reveal'){reveal(screen,view(match,0),{seat:mode==='solo'?0:null,onExit:settings,onNext:()=>{if(seriesComplete(match))match=newMatch(match.options,1-(((match.starter??0)+match.round)%2));else nextRound(match);startRound()}});return}const seat=mode==='local'?match.turn:0,v=view(match,seat);
 play(screen,v,seat,{local:mode==='local',onCall:color=>{call(match,seat,color,v.revision);render()},onPeek:()=>privateStep(seat,()=>{screen.innerHTML='<section class="handoff"><h2>Your private tower</h2><div class="private-tower">'+tower(view(match,seat).own,match.options.length)+'</div><button class="primary" id="hide">Hide and return</button></section>';$('#hide').onclick=render;$('#hide').focus()})});
 if(mode==='solo'&&match.turn===1)timer=setTimeout(()=>{if(match.phase==='playing'&&match.turn===1){call(match,1,choose(view(match,1),difficulty));render()}},350)}
const guide=document.querySelector('#game-rules');
document.querySelector('a[href="#guide"]').addEventListener('click',()=>{guide.open=true});
if(location.hash==='#guide')guide.open=true;
settings();if(/^#room=[A-Z2-9]{10}$/.test(location.hash)){online({screen,custom:true,onExit:settings,initialRoom:location.hash.slice(6)})}
