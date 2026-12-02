const svg = document.querySelector('#bouquet');
const controls = Object.fromEntries(
  ['arrangement', 'wrap', 'kind', 'stem', 'x', 'y', 'angle', 'scale', 'undo', 'remove', 'reset', 'status']
    .map(id => [id, document.getElementById(id)]),
);
const kinds = { lily: 'White lily', bud: 'Lily bud', breath: 'Baby’s breath', eucalyptus: 'Eucalyptus', rose: 'Red rose', aster: 'White aster',
  whiteRose: 'Ivory rose', carnation: 'Blush carnation', chrysanthemum: 'Cream chrysanthemum',
  gerbera: 'White gerbera', iris: 'Blue iris', sunflower: 'Sunflower',
  pinkLily: 'Pink lily', lisianthus: 'Lisianthus', statice: 'Purple statice', freesia: 'Red freesia',
};
const sizes = { lily: 162, bud: 78, breath: 82, eucalyptus: 76, rose: 108, aster: 54,
  whiteRose: 108, carnation: 107, chrysanthemum: 110, gerbera: 110, iris: 119, sunflower: 134,
  pinkLily: 162, lisianthus: 117, statice: 100, freesia: 115,
};
// Preserve the card engravings while recoloring their petals.
async function recolor(name, palette) {
  const response = await fetch(`/floral/${name}.svg`);
  if (!response.ok) throw Error(`Missing card SVG: ${name}`);
  const art = (await response.text()).replace(/#[\da-f]{6}/gi, color => palette[color] ?? color);
  return `data:image/svg+xml,${encodeURIComponent(art)}`;
}
const art = {};
const lilyViews = ['angle', 'face', 'side'];
const mesh = [
  ['breath', 102, 212, -22], ['breath', 133, 163, -30], ['breath', 211, 153, -10],
  ['breath', 259, 132, 15], ['breath', 305, 158, 12], ['breath', 367, 183, 20],
  ['breath', 396, 236, 22], ['breath', 111, 294, -22], ['breath', 342, 313, 18],
  ['breath', 208, 333, -10], ['breath', 267, 348, 16], ['breath', 149, 327, 7],
  ['bud', 170, 146, -39], ['bud', 317, 142, 26],
  ['lily', 124, 219, -38, 'side', .84], ['lily', 289, 186, 31, 'side', .98],
  ['lily', 210, 201, -19, 'angle', .97], ['lily', 369, 242, 26, 'angle', .87],
  ['breath', 258, 248, -11], ['lily', 112, 271, -32, 'angle', .84],
  ['lily', 192, 290, -24, 'face', .97], ['lily', 302, 286, 22, 'face', 1.03],
];
const satin = [
  ['bud', 92, 159, -25, null, .83], ['bud', 158, 123, -19, null, .9],
  ['bud', 282, 92, 8, null, 1.03], ['bud', 355, 109, 20, null, .94],
  ['lily', 135, 226, -25, 'angle', .62],
  ['lily', 239, 184, -9, 'face', .67],
  ['lily', 353, 207, 24, 'side', .72],
  ['lily', 192, 307, -9, 'side', .68],
  ['lily', 299, 291, 17, 'face', .66],
];
const presets = {
  mesh, satin,
  eucalyptus: [
    ['eucalyptus', 68, 239, -37, null, .78], ['eucalyptus', 407, 187, 30, null, .78],
    ['breath', 181, 180, -23, null, .67], ['breath', 286, 215, 14, null, .7],
    ['breath', 244, 276, 16, null, .65], ...satin,
  ],
  rose: [
    ...satin.slice(0, 4),
    ['eucalyptus', 69, 226, -28, null, .75], ['eucalyptus', 413, 185, 25, null, .75],
    ['lily', 137, 215, -18, 'angle', .61], ['lily', 346, 209, 25, 'side', .65],
    ['rose', 238, 171, 0, null, .8], ['rose', 150, 309, -15, null, .76],
    ['lily', 241, 275, 10, 'face', .63], ['rose', 342, 301, 13, null, .78],
    ['aster', 193, 235, 0, null, .69], ['aster', 296, 232, 10, null, .69],
    ['aster', 289, 327, 0, null, .69],
  ],
  round: [
    ['eucalyptus', 103, 202, -24, null, .85], ['eucalyptus', 374, 211, 28, null, .85],
    ['lily', 244, 148, -14, 'face', .78], ['bud', 182, 110, -22, null, .87],
    ['whiteRose', 151, 198, -17, null, .82], ['whiteRose', 340, 193, 14, null, .84],
    ['chrysanthemum', 126, 286, -12, null, .76], ['chrysanthemum', 346, 296, 14, null, .78],
    ['carnation', 193, 267, -11, null, .62], ['carnation', 292, 266, 24, null, .64],
    ['lily', 244, 319, -12, 'angle', .76],
  ],
  garden: [
    ['eucalyptus', 95, 262, -40, null, .83], ['eucalyptus', 391, 160, 22, null, .85],
    ['breath', 127, 216, -17, null, .72], ['breath', 316, 157, 18, null, .73],
    ['gerbera', 210, 146, -24, null, .79], ['bud', 302, 98, 19, null, .96],
    ['gerbera', 374, 226, 16, null, .8], ['whiteRose', 151, 273, -14, null, .87],
    ['lily', 300, 222, 25, 'angle', .76], ['lily', 227, 250, -19, 'face', .69],
    ['whiteRose', 348, 317, 17, null, .83], ['gerbera', 254, 335, 19, null, .75],
  ],
  fan: [
    ['iris', 93, 159, -29, null, .9], ['iris', 379, 128, 22, null, .88],
    ['iris', 226, 104, -4, null, .89], ['bud', 306, 123, 14, null, .91],
    ['carnation', 121, 249, -16, null, .67], ['chrysanthemum', 354, 261, 16, null, .79],
    ['lily', 168, 204, -25, 'side', .79], ['lily', 280, 205, 18, 'face', .73],
    ['chrysanthemum', 217, 281, -8, null, .7], ['carnation', 298, 309, 17, null, .72],
  ],
};

function element(name, attributes) {
  const el = document.createElementNS(svg.namespaceURI, name);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
}

let stems = [];
let selected;
let drag;
let nextId = 0;
const history = [];
let currentPreset = 'mesh';
let currentWrap = 'mesh';

function remember() {
  history.push({
    preset: currentPreset, wrap: currentWrap, selectedIndex: stems.indexOf(selected),
    stems: stems.map(({ kind, x, y, angle, view, scale }) => [kind, x, y, angle, view, scale]),
  });
  if (history.length > 30) history.shift();
  controls.undo.disabled = false;
}

function undo() {
  const previous = history.pop();
  if (!previous) return;
  controls.arrangement.value = currentPreset = previous.preset;
  controls.wrap.value = currentWrap = previous.wrap;
  renderArrangement(previous.stems, previous.selectedIndex);
  controls.undo.disabled = !history.length;
  controls.status.textContent = 'Last edit undone.';
}

function flowerArt(kind, view = 'face') {
  const artwork = kind === 'lily' ? `lily-${view}` : kind;
  const size = sizes[kind];
  return art[kind]
    ? element('image', { href: art[kind], x: -size / 2, y: -size / 2, width: size, height: size, 'pointer-events': 'none' })
    : element('use', { href: `#${artwork}-art`, 'pointer-events': 'none' });
}

function addStem(kind, x, y, angle, view, scale = 1) {
  const id = String(++nextId);
  const branch = element('g', {});
  const stalk = element('path', { fill: 'none', stroke: '#65784a', 'stroke-width': 3 });
  const inSatin = currentWrap === 'satin';
  const leafCount = kind === 'breath' ? 0 : inSatin ? 1 : 3;
  const leaves = Array.from({ length: leafCount }, () => element('use', { href: '#blade' }));
  branch.append(stalk, ...leaves);
  svg.querySelector('#stems').append(branch);
  const bloom = element('g', { class: 'bloom', 'data-id': id });
  const size = sizes[kind];
  const lilyView = view ?? lilyViews[stems.filter(stem => stem.kind === 'lily').length % lilyViews.length];
  bloom.append(element('circle', { r: size * .36, fill: 'transparent' }), flowerArt(kind, lilyView));
  const outline = element('circle', { r: size * .37, fill: 'none', stroke: '#fff4d7', 'stroke-dasharray': '3 5', 'pointer-events': 'none' });
  bloom.append(outline);
  svg.querySelector('#blooms').append(bloom);
  const stem = { id, kind, x, y, angle, view: lilyView, scale, inSatin, bloom, outline, branch, stalk, leaves };
  stems.push(stem);
  position(stem);
  return stem;
}

function position({ x, y, angle, scale, inSatin, bloom, stalk, leaves }) {
  bloom.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  const bendX = inSatin ? x + (246 - x) * .37 : x;
  const bendY = y + (inSatin ? (525 - y) * .43 : 65);
  stalk.setAttribute('d', `M${x} ${y}Q${bendX} ${bendY} 246 525`);
  leaves.forEach((leaf, index) => {
    const side = inSatin ? (x < 246 ? -1 : 1) : index === 1 ? 1 : -1;
    const progress = inSatin ? .16 : .12 + index * .1;
    const startWeight = (1 - progress) ** 2;
    const bendWeight = 2 * progress * (1 - progress);
    const endWeight = progress ** 2;
    const leafX = startWeight * x + bendWeight * bendX + endWeight * 246;
    const leafY = startWeight * y + bendWeight * bendY + endWeight * 525;
    const leafScale = inSatin ? scale * .69 : scale * (1.04 - index * .09);
    leaf.setAttribute('transform', `translate(${leafX} ${leafY}) rotate(${side * (57 + index * 7) + angle * .3}) scale(${leafScale})`);
  });
}

function select(stem) {
  selected = stem;
  controls.stem.value = stem?.id ?? '';
  for (const item of stems) item.outline.style.display = item === stem ? '' : 'none';
  for (const key of ['x', 'y', 'angle', 'scale']) {
    controls[key].disabled = !stem;
    if (stem) controls[key].value = stem[key];
  }
  controls.stem.disabled = !stems.length;
  controls.remove.disabled = !stem;
}

function refreshList(stem) {
  const counts = {};
  controls.stem.replaceChildren(new Option('Choose a stem', ''), ...stems.map(({ kind, id }) => {
    counts[kind] = (counts[kind] ?? 0) + 1;
    return new Option(`${kinds[kind]} ${counts[kind]}`, id);
  }));
  select(stem);
}

function renderArrangement(layout = presets[currentPreset], selectedIndex = -1) {
  drag = undefined;
  for (const stem of stems) {
    stem.branch.remove();
    stem.bloom.remove();
  }
  stems = [];
  for (const type of ['mesh', 'satin']) {
    for (const layer of ['front', 'back']) {
      document.getElementById(`${type}-${layer}`).style.display = type === currentWrap ? '' : 'none';
    }
  }
  layout.forEach(stem => addStem(...stem));
  refreshList(stems[selectedIndex]);
}

function svgPoint(event) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}

svg.addEventListener('pointerdown', event => {
  const bloom = event.target.closest('.bloom');
  if (!bloom || drag || event.button !== 0) return;
  select(stems.find(stem => stem.id === bloom.dataset.id));
  const point = svgPoint(event);
  drag = { id: event.pointerId, stem: selected, dx: point.x - selected.x, dy: point.y - selected.y };
  svg.setPointerCapture(event.pointerId);
});
svg.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const point = svgPoint(event);
  for (const [key, offset] of [['x', drag.dx], ['y', drag.dy]]) {
    const range = controls[key];
    const value = Math.max(+range.min, Math.min(+range.max, Math.round(point[key] - offset)));
    if (value !== drag.stem[key] && !drag.recorded) {
      remember();
      drag.recorded = true;
    }
    drag.stem[key] = value;
    if (drag.stem === selected) range.value = drag.stem[key];
  }
  position(drag.stem);
});
svg.addEventListener('lostpointercapture', event => {
  if (drag?.id === event.pointerId) drag = undefined;
});

// Place glints on fixed fiber crossings and satin fold highlights.
const glintTracks = {
  mesh: [
    'M42 315Q81 410 226 496', 'M70 369Q196 444 316 436',
    'M85 392Q204 462 273 468', 'M430 326Q355 406 209 425',
    'M436 326Q414 394 274 479',
  ],
  satin: [
    'M89 338C142 439 214 421 250 512', 'M400 331C363 381 274 412 255 491',
    'M57 319C124 373 159 358 210 371S327 387 420 317',
    'M253 521C264 553 238 573 260 595',
  ],
};
for (const [wrap, tracks] of Object.entries(glintTracks)) {
  const surface = document.getElementById(`${wrap}-glints`);
  tracks.forEach((d, track) => {
    const guide = element('path', { d, visibility: 'hidden' });
    surface.append(guide);
    const length = guide.getTotalLength();
    const count = Math.floor(length / (wrap === 'mesh' ? 3.4 : 2.9));
    for (let index = 0; index < count; index++) {
      const { x, y } = guide.getPointAtLength(length * (index + .5) / count);
      const spread = wrap === 'mesh' ? 1.9 : 12;
      const offset = Math.sin(index * 17.7 + track * 3.1) * spread;
      const bright = (index + track * 5) % 17 === 4;
      const glint = element('g', {
        class: bright ? 'material-glint material-flare' : 'material-glint',
        transform: `translate(${x + offset} ${y + offset * .72})`,
        style: `--phase:${-((x / 54 + y / 101 + track * .47) % 8)}s; --rest:${bright ? .09 : .29 + (index % 7) * .08}`,
      });
      if (bright) glint.append(
        element('circle', { r: 9, fill: 'url(#flare-halo)' }),
        element('ellipse', { rx: 12, ry: .45, fill: 'url(#flare-ray)', transform: 'rotate(-18)' }),
      );
      glint.append(element('circle', { r: bright ? 1.38 : .48 + index % 5 * .15, fill: '#fff9ed' }));
      surface.append(glint);
    }
    guide.remove();
  });
}
// The fine grain remains visible while the stronger edge flashes trade places.
const satinGrain = document.querySelector('#satin-grain');
for (let i = 0; i < 38; i++) {
  satinGrain.append(element('circle', {
    cx: (i * 29.37 + 3) % 73,
    cy: (i * 19.71 + Math.sin(i * 7.7) * 9 + 10) % 61,
    r: i % 11 === 0 ? 1.18 : .38 + i % 6 * .11,
    opacity: .38 + i % 6 * .09,
    fill: '#fffdf5',
  }));
}
for (const [wrap, points] of Object.entries({
  mesh: [[55, 337], [106, 411], [387, 379], [419, 333]],
  satin: [[68, 326], [166, 350], [318, 350], [410, 327]],
})) {
  const edge = document.getElementById(`${wrap}-edge-flares`);
  points.forEach(([x, y], i) => {
    const flare = element('g', {
      class: 'material-glint material-flare edge-flare',
      transform: `translate(${x} ${y}) rotate(${i % 2 ? 12 : -9})`,
      style: `--phase:${-i * 2}s; --rest:0`,
    });
    flare.append(
      element('circle', { r: 20, fill: 'url(#flare-halo)' }),
      element('ellipse', { rx: 37, ry: .7, fill: 'url(#flare-ray)' }),
      element('ellipse', { rx: 13, ry: .45, fill: 'url(#flare-ray)', transform: 'rotate(90)' }),
      element('circle', { r: 1.45, fill: '#fffdf5' }),
    );
    edge.append(flare);
  });
}

const light = document.querySelector('#glimmer-light');
const canTrack = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
svg.addEventListener('pointermove', event => {
  if (!canTrack.matches || drag) return;
  const { x, y } = svgPoint(event);
  light.setAttribute('transform', `translate(${(x - 240) * .21} ${(y - 365) * .22})`);
});
svg.addEventListener('pointerleave', () => light.removeAttribute('transform'));
canTrack.addEventListener('change', () => light.removeAttribute('transform'));

// These glows sit outside the wrap mask, behind the editable bouquet.
const fireflies = document.querySelector('#fireflies');
for (const [index, [x, y, dx, dy]] of [[81, 108, 23, 30], [145, 71, -32, 17], [223, 50, 39, 12], [345, 82, 28, 32], [417, 140, -26, 26], [458, 217, -15, 39], [38, 343, 15, -31], [449, 413, -20, 14], [88, 459, -25, 38], [390, 506, 25, -18]].entries()) {
  const path = element('g', { transform: `translate(${x} ${y})` });
  const glow = element('g', {
    class: 'firefly',
    style: `--dx:${dx}px; --dy:${dy}px; --delay:${-index * 1.27}s; --duration:${9 + index % 4 * 1.2}s`,
  });
  glow.append(
    element('circle', { r: 13, fill: 'url(#firefly-halo)' }),
    element('circle', { r: 1.9, fill: '#fff4af' }),
  );
  path.append(glow);
  fireflies.append(path);
}

try {
  const ivoryPetals = { '#4d5143': '#fff8dd', '#293632': '#eae0b9', '#152327': '#aa956a', '#cbb489': '#fff0cc', '#cdb68b': '#a69574' };
  const flowers = [
    ['rose', 'rose', { '#4d5143': '#ba5153', '#293632': '#922c3a', '#152327': '#531c2b', '#cbb489': '#f0a48c', '#cdb68b': '#e49685' }],
    ['whiteRose', 'rose', ivoryPetals],
    ['carnation', 'carnation', { '#4d5143': '#f5c0ca', '#293632': '#d8809a', '#152327': '#a14e73', '#cbb489': '#ffd3d9', '#cdb68b': '#b96685' }],
    ['chrysanthemum', 'chrysanthemum', { '#44504a': '#fcf4d1', '#283431': '#e4cd89', '#121e20': '#a48248', '#bca578': '#fff4d6', '#ceb98c': '#b89d62', '#1b2927': '#b59852' }],
    ['gerbera', 'gerbera', { ...ivoryPetals, '#202c29': '#8f673f', '#d4ba82': '#d39f63' }],
    ['iris', 'iris', { '#4d5143': '#b5aaf6', '#293632': '#7778c5', '#152327': '#49478c', '#cbb489': '#ded1ff', '#cdb68b': '#8a79bc' }],
    ['pinkLily', 'lily', { '#4d5143': '#ffd2dc', '#293632': '#e588a9', '#152327': '#aa4e78', '#cbb489': '#ffe0e8', '#cdb68b': '#ad5277' }],
    ['sunflower', 'sunflower', { '#4d5143': '#ffe066', '#293632': '#eaaa37', '#152327': '#9a531c', '#cbb489': '#ffdc77', '#cdb68b': '#b87622', '#202c29': '#553324', '#ad9267': '#9f6734' }],
  ];
  await Promise.all(flowers.map(async ([kind, asset, palette]) => {
    art[kind] = await recolor(asset, palette);
  }));
  const breath = document.querySelector('#breath-art');
  for (const [x, y] of [[-29, -13], [-22, -28], [-8, -16], [-3, -39], [11, -29], [21, -37], [22, -12], [35, -21]]) {
    breath.append(element('path', { d: `M0 28Q${x * .31} 3 ${x} ${y}`, fill: 'none', stroke: '#819163', 'stroke-width': .8 }));
    for (const [dx, dy, r] of [[-3, 2, 1.9], [0, -2, 2.5], [3, 1, 1.7], [1, 4, 1.6]]) {
      breath.append(element('circle', { cx: x + dx, cy: y + dy, r, fill: dy < 0 ? '#fff8e5' : '#dedcc0' }));
    }
  }
  // Aster heads use their own white ray florets and yellow disc.
  const aster = element('g', { id: 'aster-art', fill: '#fff9e9', stroke: '#d8ceb0', 'stroke-width': .7 });
  for (let angle = 0; angle < 360; angle += 24) {
    aster.append(element('ellipse', { cy: -12, rx: 3, ry: 10, transform: `rotate(${angle})` }));
  }
  aster.append(element('circle', { r: 7, fill: '#cead59' }));
  svg.querySelector('defs').append(aster);
  const statice = document.querySelector('#statice-art');
  for (const [x, y] of [[-30, -18], [-22, -31], [-4, -45], [14, -35], [25, -27], [36, -20], [4, -19]]) {
    statice.append(element('path', { d: `M0 34Q${x * .35} -6 ${x} ${y}`, fill: 'none', stroke: '#849368', 'stroke-width': 1.1 }));
    for (const [dx, dy] of [[-4, 1], [1, -3], [5, 2], [0, 5]]) {
      statice.append(element('circle', { cx: x + dx, cy: y + dy, r: 2.7, fill: dx < 0 ? '#b193eb' : '#8564c5' }));
      statice.append(element('circle', { cx: x + dx, cy: y + dy - .6, r: .7, fill: '#ede0ff' }));
    }
  }
  for (const [kind, name] of Object.entries(kinds)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'flower-tile';
    button.dataset.kind = kind;
    button.setAttribute('aria-label', `Add ${name}`);
    const edge = sizes[kind] / 2;
    const preview = element('svg', { viewBox: `${-edge} ${-edge} ${edge * 2} ${edge * 2}`, 'aria-hidden': 'true' });
    preview.append(flowerArt(kind));
    const label = document.createElement('span');
    label.textContent = name;
    button.append(preview, label);
    button.addEventListener('click', () => {
      remember();
      const inSatin = currentWrap === 'satin';
      const slots = [[412, 140], [65, 149], [210, 104], [371, 278], [126, 311], [261, 238]];
      const clearance = ([x, y]) => Math.min(...stems.map(stem => Math.hypot(stem.x - x, stem.y - y)));
      const [x, y] = slots.reduce((best, slot) => clearance(slot) > clearance(best) ? slot : best);
      refreshList(addStem(kind, x, y, 0, undefined, inSatin ? .66 : .76));
      controls.status.textContent = `${name} added.`;
    });
    controls.kind.append(button);
  }
  controls.stem.addEventListener('change', () => select(stems.find(stem => stem.id === controls.stem.value)));
  for (const key of ['x', 'y', 'angle', 'scale']) {
    let recorded = false;
    controls[key].addEventListener('input', () => {
      if (!recorded) remember();
      recorded = true;
      selected[key] = Number(controls[key].value);
      position(selected);
    });
    controls[key].addEventListener('change', () => { recorded = false; });
  }
  controls.arrangement.addEventListener('change', () => {
    remember();
    currentPreset = controls.arrangement.value;
    controls.wrap.value = currentWrap = ['mesh', 'garden'].includes(currentPreset) ? 'mesh' : 'satin';
    renderArrangement();
  });
  controls.wrap.addEventListener('change', () => {
    remember();
    currentWrap = controls.wrap.value;
    const previous = history.at(-1);
    renderArrangement(previous.stems, previous.selectedIndex);
  });
  controls.reset.addEventListener('click', () => {
    remember();
    renderArrangement();
    controls.status.textContent = 'Arrangement reset.';
  });
  controls.undo.addEventListener('click', undo);
  document.addEventListener('keydown', event => {
    if (!(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== 'z' || !history.length) return;
    event.preventDefault();
    undo();
  });
  controls.remove.addEventListener('click', () => {
    remember();
    const index = stems.indexOf(selected);
    controls.status.textContent = `${kinds[selected.kind]} removed.`;
    selected.branch.remove();
    selected.bloom.remove();
    stems.splice(index, 1);
    refreshList(stems[Math.min(index, stems.length - 1)]);
  });
  renderArrangement();
} catch (error) {
  controls.status.textContent = 'Could not load the flower artwork. Reload to try again.';
  console.error(error);
}
