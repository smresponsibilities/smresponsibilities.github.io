const svg = document.querySelector('#bouquet');
const controls = Object.fromEntries(
  ['arrangement', 'kind', 'stem', 'x', 'y', 'angle', 'add', 'remove', 'reset', 'status']
    .map(id => [id, document.getElementById(id)]),
);
const kinds = { lily: 'White lily', bud: 'Lily bud', breath: 'Baby’s breath', eucalyptus: 'Eucalyptus', rose: 'Red rose', aster: 'White aster' };
const sizes = { lily: 162, bud: 78, breath: 82, eucalyptus: 76, rose: 108, aster: 54 };
// Reuse the card illustrations, including their engraved lines, with florist colors.
async function recolor(name, palette) {
  const response = await fetch(`/floral/${name}.svg`);
  if (!response.ok) throw Error(`Missing card SVG: ${name}`);
  const art = (await response.text()).replace(/#[\da-f]{6}/gi, color => palette[color] ?? color);
  return `data:image/svg+xml,${encodeURIComponent(art)}`;
}
const art = {};
const mesh = [
  ['breath', 99, 226, -20], ['breath', 170, 148, -10], ['breath', 300, 145, 14],
  ['breath', 395, 244, 15], ['breath', 151, 329, -14], ['breath', 341, 329, 15],
  ['bud', 185, 115, -26], ['bud', 318, 116, 22],
  ['lily', 143, 192, -28], ['lily', 258, 175, 11], ['lily', 359, 211, 24],
  ['lily', 107, 276, -22], ['lily', 207, 285, -14], ['lily', 316, 284, 18],
  ['breath', 247, 230, 3], ['breath', 258, 350, 15],
];
const kraft = [
  ['bud', 117, 134, -16], ['bud', 191, 178, -36], ['bud', 280, 105, 11],
  ['bud', 350, 78, -8], ['bud', 367, 160, 24], ['bud', 98, 210, -45],
  ['lily', 313, 209, 17], ['lily', 178, 233, -28], ['lily', 248, 256, 8],
  ['lily', 129, 320, -36], ['lily', 352, 284, 27], ['lily', 223, 328, -14],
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

function addStem(kind, x, y, angle) {
  const id = String(++nextId);
  const branch = element('g', {});
  const stalk = element('path', { fill: 'none', stroke: '#65784a', 'stroke-width': 3 });
  const leaves = [-48, 54].map(() => element('use', { href: '#blade' }));
  branch.append(stalk, ...leaves);
  svg.querySelector('#stems').append(branch);
  const bloom = element('g', { class: 'bloom', 'data-id': id });
  const size = sizes[kind];
  bloom.append(element('circle', { r: size * .36, fill: 'transparent' }));
  bloom.append(art[kind]
    ? element('image', { href: art[kind], x: -size / 2, y: -size / 2, width: size, height: size, 'pointer-events': 'none' })
    : element('use', { href: `#${kind}-art`, 'pointer-events': 'none' }));
  const outline = element('circle', { r: size * .37, fill: 'none', stroke: '#fff4d7', 'stroke-dasharray': '3 5', 'pointer-events': 'none' });
  bloom.append(outline);
  svg.querySelector('#blooms').append(bloom);
  const stem = { id, kind, x, y, angle, bloom, outline, branch, stalk, leaves };
  stems.push(stem);
  position(stem);
  return stem;
}

function position({ x, y, angle, bloom, stalk, leaves }) {
  bloom.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`);
  stalk.setAttribute('d', `M${x} ${y}Q${x} ${y + 65} 246 525`);
  leaves.forEach((leaf, index) => {
    const side = index === 0 ? -1 : 1;
    leaf.setAttribute('transform', `translate(${x + (246 - x) * .07} ${y + 43 + index * 12}) rotate(${side * 53 + angle * .2})`);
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
  [art.lily, art.rose] = await Promise.all([
    recolor('lily', { '#4d5143': '#fffef5', '#293632': '#e9edda', '#152327': '#a5b17f', '#cbb489': '#f7f2db', '#cdb68b': '#8c9875', '#202c29': '#a7b378', '#d8bd88': '#849d4a' }),
    recolor('rose', { '#4d5143': '#ba5153', '#293632': '#922c3a', '#152327': '#531c2b', '#cbb489': '#f0a48c', '#cdb68b': '#e49685' }),
  ]);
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
