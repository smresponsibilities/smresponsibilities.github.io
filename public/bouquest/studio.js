const svg = document.querySelector('#bouquet');
const controls = Object.fromEntries(
  ['arrangement', 'kind', 'stem', 'x', 'y', 'angle', 'add', 'remove', 'reset', 'status']
    .map(id => [id, document.getElementById(id)]),
);
const kinds = { lily: 'White lily', bud: 'Lily bud', breath: 'Baby’s breath', eucalyptus: 'Eucalyptus', rose: 'Red rose', aster: 'White aster' };
const sizes = { lily: 162, bud: 78, breath: 82, eucalyptus: 76, rose: 108, aster: 54 };
// Preserve the card rose engraving while recoloring its petals.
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

function addStem(kind, x, y, angle, view, scale = 1) {
  const id = String(++nextId);
  const branch = element('g', {});
  const stalk = element('path', { fill: 'none', stroke: '#65784a', 'stroke-width': 3 });
  const inSatin = controls.arrangement.value !== 'mesh';
  const leafCount = kind === 'breath' ? 0 : inSatin ? 1 : 3;
  const leaves = Array.from({ length: leafCount }, () => element('use', { href: '#blade' }));
  branch.append(stalk, ...leaves);
  svg.querySelector('#stems').append(branch);
  const bloom = element('g', { class: 'bloom', 'data-id': id });
  const size = sizes[kind];
  const lilyView = view ?? lilyViews[stems.filter(stem => stem.kind === 'lily').length % lilyViews.length];
  const artwork = kind === 'lily' ? `lily-${lilyView}` : kind;
  bloom.append(element('circle', { r: size * .36, fill: 'transparent' }));
  bloom.append(art[kind]
    ? element('image', { href: art[kind], x: -size / 2, y: -size / 2, width: size, height: size, 'pointer-events': 'none' })
    : element('use', { href: `#${artwork}-art`, 'pointer-events': 'none' }));
  const outline = element('circle', { r: size * .37, fill: 'none', stroke: '#fff4d7', 'stroke-dasharray': '3 5', 'pointer-events': 'none' });
  bloom.append(outline);
  svg.querySelector('#blooms').append(bloom);
  const stem = { id, kind, x, y, angle, scale, inSatin, bloom, outline, branch, stalk, leaves };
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
  for (const key of ['x', 'y', 'angle']) {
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

function reset() {
  drag = undefined;
  for (const stem of stems) {
    stem.branch.remove();
    stem.bloom.remove();
  }
  stems = [];
  const preset = controls.arrangement.value;
  const wrap = preset === 'mesh' ? 'mesh' : 'satin';
  for (const type of ['mesh', 'satin']) {
    for (const layer of ['front', 'back']) {
      document.getElementById(`${type}-${layer}`).style.display = type === wrap ? '' : 'none';
    }
  }
  presets[preset].forEach(stem => addStem(...stem));
  refreshList();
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
    drag.stem[key] = Math.max(+range.min, Math.min(+range.max, Math.round(point[key] - offset)));
    if (drag.stem === selected) range.value = drag.stem[key];
  }
  position(drag.stem);
});
svg.addEventListener('lostpointercapture', event => {
  if (drag?.id === event.pointerId) drag = undefined;
});

// Two bounded grain layers drift at different speeds across the same wrap mask.
const grain = document.querySelector('#glimmer-drift');
const grainsPerLayer = 360;
for (let layer = 0; layer < 2; layer++) {
  const dust = element('g', { class: `glimmer-grain glimmer-grain-${layer}` });
  for (let index = 0; index < grainsPerLayer; index++) {
    const angle = index * 2.39996 + layer * 1.72;
    const distance = 217 * Math.sqrt((index + .5) / grainsPerLayer);
    dust.append(element('circle', {
      cx: 240 + Math.cos(angle) * distance,
      cy: 435 + Math.sin(angle) * distance,
      r: index % 9 === 0 ? 1.7 : .52 + index % 7 * .14,
      opacity: .54 + index % 8 * .06,
      fill: index % 4 ? '#fffdf8' : '#f4eaff',
    }));
  }
  grain.append(dust);
}
const stars = document.querySelector('#glimmer-stars');
const flares = [[143, 383, .74], [199, 430, 1], [269, 404, .66], [319, 429, .9], [368, 365, .8], [251, 473, .61], [107, 366, .62], [227, 391, .76], [294, 374, .71], [288, 448, .81]];
for (const [index, [x, y, scale]] of flares.entries()) {
  const flare = element('g', {
    transform: `translate(${x} ${y}) rotate(${index % 2 ? 11 : -13}) scale(${scale})`,
    class: 'glimmer-star',
    style: `animation-delay: ${-index * .93}s`,
  });
  flare.append(
    element('ellipse', { rx: 20, ry: 17, fill: 'url(#flare-halo)' }),
    element('ellipse', { rx: 25, ry: 1.12, fill: 'url(#flare-ray)' }),
    element('ellipse', { rx: 19, ry: .9, transform: 'rotate(90)', fill: 'url(#flare-ray)' }),
    element('circle', { r: 1.6, fill: '#fffdf8' }),
  );
  stars.append(flare);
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

try {
  art.rose = await recolor('rose', { '#4d5143': '#ba5153', '#293632': '#922c3a', '#152327': '#531c2b', '#cbb489': '#f0a48c', '#cdb68b': '#e49685' });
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
  for (const [kind, name] of Object.entries(kinds)) controls.kind.add(new Option(name, kind));
  controls.stem.addEventListener('change', () => select(stems.find(stem => stem.id === controls.stem.value)));
  for (const key of ['x', 'y', 'angle']) {
    controls[key].addEventListener('input', () => {
      selected[key] = Number(controls[key].value);
      position(selected);
    });
  }
  controls.arrangement.addEventListener('change', reset);
  controls.reset.addEventListener('click', () => {
    reset();
    controls.status.textContent = 'Arrangement reset.';
  });
  controls.add.addEventListener('click', () => {
    const kind = controls.kind.value;
    const inSatin = controls.arrangement.value !== 'mesh';
    refreshList(addStem(kind, inSatin ? 412 : 240, 140, 0, undefined, inSatin ? .66 : 1));
    controls.status.textContent = `${kinds[kind]} added.`;
  });
  controls.add.disabled = false;
  controls.remove.addEventListener('click', () => {
    const index = stems.indexOf(selected);
    controls.status.textContent = `${kinds[selected.kind]} removed.`;
    selected.branch.remove();
    selected.bloom.remove();
    stems.splice(index, 1);
    refreshList(stems[Math.min(index, stems.length - 1)]);
  });
  reset();
} catch (error) {
  controls.status.textContent = 'Could not load the flower artwork. Reload to try again.';
  console.error(error);
}
