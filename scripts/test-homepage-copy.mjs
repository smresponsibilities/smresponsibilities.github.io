import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync('dist/index.html', 'utf8');
for (const href of ['/tools/', '/games/', '/projects/', '/resume/']) {
  assert.ok(html.includes('href="' + href + '"'), 'homepage must link to ' + href);
}
for (const copy of [
  'Building software, learning in public, and documenting the work.',
  'OPEN TO OPPORTUNITIES',
  'A C99 Wordle implementation with duplicate-letter handling',
  'A real-time quiz app using Socket.IO rooms',
]) {
  assert.ok(html.includes(copy), 'homepage should contain concrete copy: ' + copy);
}
for (const stale of [
  'RELEASED</strong> · Available for software engineering',
  'Zero-dependency Wordle engine with custom polynomial hashing',
  'The project catalog includes a ClickHouse CSV tool',
]) {
  assert.ok(!html.includes(stale), 'old generic homepage copy should be removed: ' + stale);
}
const source = readFileSync('src/pages/index.astro', 'utf8');
for (const stale of ['profile-faq-section', 'FAQPage', 'Industry Standard', 'engineer-quote', 'Who is Shivam Mahajan?']) {
  assert.ok(!source.includes(stale), 'retired promotional content must be absent from source: ' + stale);
  assert.ok(!html.includes(stale), 'retired promotional content must be absent from build: ' + stale);
}
const loaderScript = source.match(/<script>\s*(const loader=document\.querySelector\('#page-loader'\);[\s\S]*?)<\/script>/)?.[1];
assert.ok(loaderScript, 'loader source script missing');
assert.doesNotMatch(loaderScript, /minTimeElapsed|reduced\s*\?\s*0\s*:\s*(?:250|800)\b/);
function simulate({ready = false, reduced = false} = {}) {
  const classes = new Set();
  let removed = false;
  class HTMLElement {}
  class HTMLAnchorElement extends HTMLElement {}
  const loader = new HTMLElement();
  loader.classList = { contains: key => classes.has(key), add: key => classes.add(key) };
  loader.remove = () => { removed = true; };
  const timers = [], events = new Map();
  const document = {
    documentElement: { classList: { contains: key => key === 'dex-ready' && ready } },
    querySelector: selector => selector === '#page-loader' ? loader : null,
  };
  const window = {
    matchMedia: () => ({ matches: reduced }),
    addEventListener: (name, callback) => events.set(name, callback),
    setTimeout: (callback, delay) => { timers.push({ callback, delay }); },
  };
  runInNewContext(loaderScript, {document, window, HTMLElement, HTMLAnchorElement});
  return { classes, timers, events, removed: () => removed };
}
const pending = simulate();
assert.equal(pending.classes.has('loader-done'), false, 'loader remains until ready or fallback');
assert.deepEqual(pending.timers.map(t => t.delay), [2800], 'no artificial minimum hold before dex ready');
pending.events.get('dex:ready')();
assert.ok(pending.classes.has('loader-done'), 'dex:ready synchronously dismisses loader');
assert.deepEqual(pending.timers.map(t => t.delay), [2800, 180], 'only fallback and exit animation are scheduled');
pending.timers[1].callback();
assert.ok(pending.removed(), 'loader removed after exit animation');
pending.timers[0].callback();
assert.equal(pending.timers.length, 2, 'fallback does not dismiss twice');
const ready = simulate({ready: true, reduced: true});
assert.ok(ready.classes.has('loader-done'), 'already-ready document dismisses immediately');
assert.deepEqual(ready.timers.map(t => t.delay), [0, 2800], 'reduced motion removes immediately');
const fallback = simulate();
fallback.timers[0].callback();
assert.ok(fallback.classes.has('loader-done'), '2800ms safety fallback still dismisses');
for (const [path, phrases] of [
  ['dist/projects/chaincode/index.html', ['What the AI check can—and cannot—establish', 'not proof that a solution is original', 'not a benchmark I have independently reproduced']],
  ['dist/projects/quizdeck/index.html', ['What the load-test figures mean', 'average alone can hide slow outliers', 'Scaling boundary']],
]) {
  const page = readFileSync(path, 'utf8');
  for (const phrase of phrases) assert.ok(page.includes(phrase), path + ' should document: ' + phrase);
}
console.log('Homepage copy, discovery links and loader timing checks passed.');
