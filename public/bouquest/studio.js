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
const kraft = [
  ['bud', 90, 170, -20, null, 1.02], ['bud', 178, 188, -43, null, .9],
  ['bud', 278, 99, 13, null, 1.04], ['bud', 350, 69, -8, null, 1.12],
  ['bud', 362, 154, 19, null, .87], ['bud', 68, 233, -49, null, .91],
  ['lily', 365, 216, 28, 'side', .9], ['lily', 119, 320, -28, 'side', .96],
  ['lily', 233, 219, -19, 'angle', 1.06], ['lily', 173, 269, -28, 'face', .92],
  ['lily', 332, 275, 31, 'angle', 1.01], ['lily', 264, 306, 19, 'face', 1.01],
];
const presets = {
  mesh, kraft,
  eucalyptus: [['eucalyptus', 102, 183, -37], ['eucalyptus', 385, 183, 30], ...mesh],
  rose: [...kraft.slice(0, 4), ['eucalyptus', 103, 208, -28], ['eucalyptus', 385, 218, 25],
    ['lily', 172, 214, -18], ['lily', 314, 218, 25], ['rose', 240, 180, 0],
    ['rose', 144, 305, -15], ['lily', 239, 301, 10], ['rose', 352, 304, 13],
    ['aster', 182, 283, 0], ['aster', 288, 272, 10], ['aster', 300, 337, 0]],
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
  const leaves = kind === 'breath' ? [] : Array.from({ length: 3 }, () => element('use', { href: '#blade' }));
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
  const stem = { id, kind, x, y, angle, scale, bloom, outline, branch, stalk, leaves };
  stems.push(stem);
  position(stem);
  return stem;
}

function position({ x, y, angle, scale, bloom, stalk, leaves }) {
  bloom.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  stalk.setAttribute('d', `M${x} ${y}Q${x} ${y + 65} 246 525`);
  leaves.forEach((leaf, index) => {
    const side = index === 1 ? 1 : -1;
    const progress = .12 + index * .1;
    leaf.setAttribute('transform', `translate(${x + (246 - x) * progress ** 2} ${(1 - progress) ** 2 * y + 2 * progress * (1 - progress) * (y + 65) + progress ** 2 * 525}) rotate(${side * (57 + index * 7) + angle * .3}) scale(${scale * (1.04 - index * .09)})`);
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
  const wrap = preset === 'mesh' ? 'mesh' : 'kraft';
  for (const type of ['mesh', 'kraft']) {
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
    refreshList(addStem(kind, 240, 140, 0));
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
