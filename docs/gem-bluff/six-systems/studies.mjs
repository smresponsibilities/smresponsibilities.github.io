const colors = ['Red', 'Yellow', 'Green', 'Blue', 'Purple', 'Orange'];
const labels = ['Entry & invitation', 'Build & seal', 'Call & pass', 'Reveal & rematch'];
const assetPath = '../../../public/candy-elimination-game/assets/';
const gem = (color) => `<img class="gem" src="${assetPath}gem-${color.toLowerCase()}.png" alt="">`;
const pieces = (palette = colors) => palette.map(gem).join('');
const button = (label, action, css = '') => `<button class="${css}" data-action="${action}">${label}</button>`;
const picker = (mode) => `<div class="pick ${mode}" role="group" aria-label="${mode === 'add' ? 'Add a gem' : 'Choose a call'}">${colors.map(color => `<button data-action="${mode}" data-color="${color}" aria-label="${mode === 'add' ? 'Add' : 'Choose'} ${color}" ${mode === 'call' ? 'aria-pressed="false"' : ''}>${gem(color)}<span>${color}</span></button>`).join('')}</div>`;
const tray = () => `<div class="sample" role="img" aria-label="Private stack" data-stack>${pieces(['Red', 'Yellow', 'Green', 'Purple', 'Orange', 'Red', 'Green', 'Yellow'])}</div>`;
const create = () => button('Create private room', 'create', 'primary');
const seal = () => button('Seal tower', 'seal', 'primary');
const pass = () => button('Call & pass', 'pass', 'primary');
const rematch = () => button('Rematch', 'rematch', 'primary');
const readiness = () => '<p class="ready" data-ready>1 / 2 players · Waiting for friend</p>';
const ticket = () => `<div class="ticket" data-ticket hidden><strong>Room K7M4P9V2TX</strong>${readiness()}${button('Copy invite', 'copy', 'primary')}${button('Simulate arrival', 'join')}</div>`;
const result = () => `<div class="opened" role="img" aria-label="Revealed rival tower: blue, blue, orange"><span>Rival’s original tower</span>${pieces(['Blue','Blue','Orange'])}</div>`;

const systems = [
  {
    key: 'box', name: 'Pocket Game Box', idea: 'A folding carton. The lid lifts at entry, a partition hides the rival, and the spare pieces sit in the same molded insert.',
    views: [
      () => `<div class="lid"><h3>GEM<br>BLUFF</h3><div class="lid-piece" aria-hidden="true">${gem('Red')}${gem('Yellow')}</div><small>Two players · Secret towers</small></div><div class="insert">${create()}${ticket()}</div>`,
      () => `<div class="box-edge">GEM BLUFF <span>Friend joined</span></div><div class="insert"><h3>Pack your tower.</h3><p>Private · <span data-count>8 / 10</span></p>${tray()}${picker('add')}${seal()}</div>`,
      () => `<div class="box-edge">GEM BLUFF <span>Your turn</span></div><div class="insert"><div class="divider">Rival tower sealed</div><h3>Call a color.</h3>${picker('call')}${pass()}</div>`,
      () => `<div class="lid winner"><h3>You<br>won!</h3><div class="burst" aria-hidden="true">${pieces()}</div></div><div class="insert"><p>Blue cleared the last gem.</p>${result()}${rematch()}</div>`
    ],
  },
  {
    key: 'machine', name: 'Mechanical Guessing Machine', idea: 'A readout reports the state. A dedicated keybank selects the color, and a separate lever submits the call.',
    views: [
      () => `<div class="faceplate"><h3>Gem Bluff</h3><output data-room-display>ROOM OFFLINE</output><div class="socket" aria-hidden="true"></div>${create()}${ticket()}</div>`,
      () => `<div class="faceplate"><output>LOAD / <span data-count>8 / 10</span></output><h3>Fill your chamber</h3><div class="chamber">${tray()}</div>${picker('add')}${seal()}</div>`,
      () => `<div class="faceplate"><output>INPUT ENABLED · YOUR TURN</output><div class="shutter">Rival chamber closed</div><h3>Select a color</h3><div class="console">${picker('call')}${pass()}</div></div>`,
      () => `<div class="faceplate"><output>ROUND COMPLETE · WIN</output><div class="chamber"><h3>You won</h3><p>Final input: Blue</p>${result()}</div>${rematch()}</div>`
    ],
  },
  {
    key: 'stage', name: 'The Color Call', idea: 'An invitation opens the show. One spotlight holds the current action. The large result lettering and gem burst arrive at the finish.',
    views: [
      () => `<div class="marquee"><small>A two-player guessing game</small><h3>GEM<br>BLUFF!</h3></div><div class="stage-floor">${create()}${ticket()}</div>`,
      () => `<div class="cue">Friend joined · Backstage</div><div class="wing"><h3>Build in secret</h3><p><span data-count>8 / 10</span> gems</p>${tray()}</div><div class="footlights">${picker('add')}${seal()}</div>`,
      () => `<div class="cue">You’re up · Rival tower hidden</div><div class="spot"><h3>Name<br>a color.</h3><div data-spot aria-hidden="true"></div></div><div class="footlights">${picker('call')}${pass()}</div>`,
      () => `<div class="applause"><div class="burst" aria-hidden="true">${pieces()}</div><h3>YOU<br>WIN!</h3></div><div class="stage-floor"><p>Blue cleared the last gem.</p>${result()}${rematch()}</div>`
    ],
  },
  {
    key: 'print', name: 'Two-Ink Play Sheet', idea: 'Box-face typography and overprinted shapes turn the private area into a paper fold. Calls read like a printed specimen index.',
    views: [
      () => `<div class="print-cover"><h3>Gem<br>Bluff</h3><span aria-hidden="true">${gem('Blue')}</span></div><div class="colophon"><p>A duel of hidden colors</p>${create()}${ticket()}</div>`,
      () => `<div class="proof"><h3>Your secret<br>sequence</h3><p data-count>8 / 10</p>${tray()}</div>${picker('add')}<div class="colophon">${seal()}</div>`,
      () => `<div class="fold"><span>Your turn</span><h3>Call a color.</h3><small>Rival tower under fold</small></div>${picker('call')}<div class="colophon">${pass()}</div>`,
      () => `<div class="print-cover winner"><h3>Round<br>won</h3><span aria-hidden="true">${gem('Blue')}</span></div><div class="colophon"><p>Blue cleared the last gem.</p>${result()}${rematch()}</div>`
    ],
  },
  {
    key: 'table', name: 'On the Table', idea: 'Use the surface as a map. Two players take opposite seats, and the handoff crosses the shared center line.',
    views: [
      () => `<div class="tabletop"><div class="place guest">Friend’s seat</div><h3>Gem Bluff</h3><div class="middle" aria-hidden="true">${pieces(['Red','Blue','Yellow'])}</div><div class="place">Your seat</div></div>${create()}${ticket()}`,
      () => `<div class="tabletop"><div class="place guest">Friend joined</div><div class="middle">${picker('add')}</div><div class="your-end"><h3>Your private tower</h3>${tray()}<p data-count>8 / 10</p>${seal()}</div></div>`,
      () => `<div class="tabletop"><div class="place guest">Rival tower · Sealed</div><div class="middle">${picker('call')}</div><div class="your-end"><h3>Your turn</h3>${pass()}</div></div>`,
      () => `<div class="tabletop"><div class="place guest">${result()}</div><div class="middle"><h3>You won.</h3></div><div class="your-end"><p>Blue cleared the last gem.</p>${rematch()}</div></div>`
    ],
  },
  {
    key: 'editorial', name: 'The Rivalry', idea: 'One headline per move. A visible call register turns public information into readable history, with a separate private proof for your tower.',
    views: [
      () => `<div class="masthead">The Rivalry <small>Gem Bluff</small></div><h3>Two players.<br>One secret each.</h3><p>Build a tower. Guess your rival’s colors.</p>${create()}${ticket()}`,
      () => `<div class="masthead">The Build <small>Private proof</small></div><h3>Make them<br>guess.</h3><div class="proofline"><strong data-count>8 / 10</strong>${tray()}</div>${picker('add')}${seal()}`,
      () => `<div class="masthead">The Call <small>Your turn</small></div><h3>What’s in<br>their tower?</h3><dl class="register"><dt>Rival’s last call</dt><dd>Orange</dd><dt>Rival’s tower</dt><dd>Hidden</dd></dl>${picker('call')}${pass()}`,
      () => `<div class="masthead">The Result <small>Round complete</small></div><h3>You won.</h3><p class="standfirst">Blue cleared the last gem.</p>${result()}${rematch()}`
    ],
  },
];
document.querySelector('#studies').innerHTML = systems.map(system => `<section class="study" id="${system.key}">
  <header><h2>${system.name}</h2><p>${system.idea}</p></header>
  <div class="sequence">${system.views.map((view, i) => `<article><h3 class="phase">${labels[i]}</h3><div class="prototype ${system.key}" data-phase="${i}">${view()}<p class="feedback" role="status"></p></div></article>`).join('')}</div>
</section>`).join('');
document.querySelector('#gray').addEventListener('change', event => {
  document.querySelector('#studies').classList.toggle('grayscale', event.target.checked);
});
document.querySelectorAll('[data-action=seal], [data-action=pass]').forEach(control => { control.disabled = true; });

document.querySelector('#studies').addEventListener('click', async (event) => {
  const control = event.target.closest('button[data-action]');
  if (!control) return;
  const panel = control.closest('.prototype');
  const status = panel.querySelector('.feedback');
  const {action, color} = control.dataset;
  switch (action) {
    case 'create':
      control.hidden = true;
      panel.querySelector('[data-ticket]').hidden = false;
      if (panel.querySelector('[data-room-display]')) panel.querySelector('[data-room-display]').textContent = 'ROOM OPEN · 1 / 2';
      panel.querySelector('[data-action=copy]').focus();
      break;
    case 'copy':
      try {
        await navigator.clipboard.writeText('K7M4P9V2TX');
        status.textContent = 'Sample room code copied.';
      } catch {
        status.textContent = 'Sample room code is K7M4P9V2TX.';
      }
      break;
    case 'join':
      panel.querySelector('[data-ready]').textContent = '2 / 2 players · Friend joined';
      if (panel.querySelector('[data-room-display]')) panel.querySelector('[data-room-display]').textContent = 'ROOM READY · 2 / 2';
      control.disabled = true;
      break;
    case 'add': {
      const stack = panel.querySelector('[data-stack]');
      stack.insertAdjacentHTML('beforeend', gem(color));
      const count = stack.children.length;
      panel.querySelector('[data-count]').textContent = `${count} / 10`;
      stack.setAttribute('aria-label', Array.from(stack.children, image => image.currentSrc.split('gem-').at(-1).split('.')[0]).join(', '));
      status.textContent = `${color} placed.`;
      if (count === 10) {
        panel.querySelector('[data-action=seal]').disabled = false;
        panel.querySelector('[data-action=seal]').focus();
        panel.querySelectorAll('[data-action=add]').forEach(key => { key.disabled = true; });
      }
      break;
    }
    case 'seal':
      panel.querySelector('[data-stack]').replaceChildren('Private tower sealed');
      panel.querySelector('[data-stack]').removeAttribute('aria-label');
      panel.querySelector('[data-stack]').removeAttribute('role');
      panel.classList.add('sealed');
      status.textContent = 'Tower sealed. Waiting for your rival.';
      control.disabled = true;
      break;
    case 'call':
      panel.querySelectorAll('[data-action=call]').forEach(key => key.setAttribute('aria-pressed', String(key === control)));
      panel.querySelector('[data-action=pass]').textContent = `Call ${color} & pass`;
      panel.querySelector('[data-action=pass]').disabled = false;
      if (panel.querySelector('[data-spot]')) panel.querySelector('[data-spot]').innerHTML = gem(color);
      status.textContent = `${color} selected.`;
      break;
    case 'pass':
      if (panel.classList.contains('machine')) panel.querySelector('output').textContent = 'CALL SENT · RIVAL’S TURN';
      status.textContent = `${panel.querySelector('[aria-pressed=true]').dataset.color} called. Rival’s turn.`;
      panel.classList.add('passed');
      panel.querySelectorAll('button').forEach(key => { key.disabled = true; });
      break;
    case 'rematch':
      status.textContent = 'Rematch requested. Waiting for your rival.';
      control.disabled = true;
      break;
  }
});
