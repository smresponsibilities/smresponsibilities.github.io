export const MAX_ROWS = 250;
export const MAX_INPUT = 65_536;

function lines(source, label) {
  if (typeof source !== 'string' || source.length > MAX_INPUT)
    throw new Error(label + ': use at most 65,536 characters.');
  const rows = source.split(/\r?\n/).flatMap((line, i) => line !== '' ? [{line, number:i+1}] : []);
  if (!rows.length || rows.length > MAX_ROWS)
    throw new Error(label + ': enter between 1 and 250 nonempty lines.');
  return rows;
}

function pathOf(raw, at) {
  const path = raw.startsWith('./') ? raw.slice(2) : raw;
  if (path.length > 180 || !path ||
      /[\u0000-\u001f\u007f\\]/.test(path) || /^[a-z]:/i.test(path) ||
      path.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(at + ': use a relative path with no dot segments, control characters or backslashes, up to 180 characters.');
  }
  return path;
}

// Two regular files cannot occupy both a path and one of its descendants.
function rejectFileAsDirectory(paths, label) {
  const set = new Set(paths);
  for (const path of set) {
    for (let slash = path.indexOf('/'); slash >= 0; slash = path.indexOf('/', slash + 1)) {
      if (set.has(path.slice(0, slash)))
        throw new Error(label + ': a file is also listed as a parent directory.');
    }
  }
}

function parseExpected(source) {
  const expected = new Set();
  for (const {line, number} of lines(source, 'Required files')) {
    const where = 'Required files, line ' + number;
    const path = pathOf(line, where);
    if (expected.has(path)) throw new Error(where + ': duplicate path.');
    expected.add(path);
  }
  rejectFileAsDirectory(expected, 'Required files');
  return expected;
}

function parseManifest(source, label) {
  const manifest = new Map();
  for (const {line, number} of lines(source, label)) {
    const at = label + ', line ' + number;
    const parts = /^([a-f0-9]{64}) [ *]([^\r\n]+)$/i.exec(line);
    if (!parts) throw new Error(at + ': expected a GNU sha256sum line in default unescaped text or binary format.');
    const path = pathOf(parts[2], at);
    if (manifest.has(path)) throw new Error(at + ': duplicate path.');
    manifest.set(path, parts[1].toLowerCase());
  }
  rejectFileAsDirectory(manifest.keys(), label);
  return manifest;
}

export function comparePayloads(expectedSource, manifestA, manifestB) {
  const expected = parseExpected(expectedSource);
  const a = parseManifest(manifestA, 'Manifest A'), b = parseManifest(manifestB, 'Manifest B');
  const onlyA = [...a.keys()].filter(path => !b.has(path)).sort();
  const onlyB = [...b.keys()].filter(path => !a.has(path)).sort();
  const changed = [...a.keys()].filter(path => b.has(path) && a.get(path) !== b.get(path)).sort();
  const missingA = [...expected].filter(path => !a.has(path)).sort();
  const missingB = [...expected].filter(path => !b.has(path)).sort();
  const extraA = [...a.keys()].filter(path => !expected.has(path)).sort();
  const extraB = [...b.keys()].filter(path => !expected.has(path)).sort();
  return {
    agrees: !onlyA.length && !onlyB.length && !changed.length,
    completeA: !missingA.length && !extraA.length,
    completeB: !missingB.length && !extraB.length,
    sharedMatches: a.size - onlyA.length - changed.length,
    onlyA, onlyB, changed, missingA, missingB, extraA, extraB,
  };
}

// Quoting keeps edge spaces visible. Escape Unicode line and bidi controls
// so a single filename cannot reorder or visually split the result.
export function displayPayloadPath(path) {
  return JSON.stringify(path).replace(/[\u061c\u200e\u200f\u2028-\u202e\u2066-\u2069]/g,
    char => '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'));
}
