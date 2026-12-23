export const MAX_ROWS = 250;
export const MAX_INPUT = 65_536;

function lines(source, label) {
  if (typeof source !== 'string' || source.length > MAX_INPUT)
    throw new Error(label + ': use at most 65,536 characters.');
  const rows = source.split(/\r?\n/).flatMap((line, i) => line.trim() ? [{line, number:i+1}] : []);
  if (!rows.length || rows.length > MAX_ROWS)
    throw new Error(label + ': enter between 1 and 250 nonblank lines.');
  return rows;
}

function pathOf(raw, at) {
  const path = raw.startsWith('./') ? raw.slice(2) : raw;
  if (path.length > 180 || !path || path !== path.trim() ||
      /[\u0000-\u001f\u007f\\]/.test(path) || /^[a-z]:/i.test(path) ||
      path.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(at + ': use a relative path with no dot segments or backslashes, up to 180 characters.');
  }
  return path;
}

function parseExpected(source) {
  const expected = new Set();
  for (const {line, number} of lines(source, 'Required files')) {
    const where = 'Required files, line ' + number;
    const path = pathOf(line, where);
    if (expected.has(path)) throw new Error(where + ': duplicate path.');
    expected.add(path);
  }
  return expected;
}

function parseManifest(source, label) {
  const manifest = new Map();
  for (const {line, number} of lines(source, label)) {
    const at = label + ', line ' + number;
    const parts = /^([a-f0-9]{64}) [ *](.+)$/i.exec(line);
    if (!parts) throw new Error(at + ': expected a GNU sha256sum line.');
    const path = pathOf(parts[2], at);
    if (manifest.has(path)) throw new Error(at + ': duplicate path.');
    manifest.set(path, parts[1].toLowerCase());
  }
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
