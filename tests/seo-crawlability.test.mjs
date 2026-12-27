import assert from 'node:assert/strict';
import test from 'node:test';
import { crawlableAnchors, createCrawlGraph } from '../src/utils/seo-crawlability.mjs';

const origin = 'https://shivammahajan.com';
const page = origin + '/guides/';
const read = markup => [...crawlableAnchors(markup, page)].sort();

test('canonical, scripts, comments, inert HTML, downloads and nofollow are not crawl paths', () => {
  const markup = `<!doctype html>
<link rel="canonical" href="/bad-canonical/"><link rel="stylesheet" href="/bad-css/">
<title><a href="/title/">literal HTML</a></title>
<body><!-- <a href="/comment/">comment</a> -->
  <a data-href="/data-only/" onclick="location.href='/event/'">not a link</a>
  <a href="/download/" download="">download</a>
  <a href="/not-followed/" rel="Me NOFOLLOW">not followed</a>
  <script>const s='<a href="/script/">script</a>';</script>
  <textarea><a href="/textarea/">textarea</a></textarea>
  <noscript><a href="/noscript/">not present when scripting is on</a></noscript>
  <template><a href="/template/">template</a></template>
  <svg><a href="/svg/">SVG</a></svg>
  <A TITLE="x > y" HREF="/actual/">a real link</A>
</body>`;
  assert.deepEqual(read(markup), ['/actual/']);
});

test('browser-resolved anchors handle URLs, HTML entities, case, query and fragment', () => {
  const markup = `
<a href=https://shivammahajan.com/tools/>absolute</a>
<a href="/blog/?a=2&amp;b=3#real">query and fragment</a>
<a href="./queue&#x2d;guide/">relative plus entity</a>
<a href="//shivammahajan.com/Product/../Projects/">same HTTPS host</a>
<a href="https://shivammahajan.com@other.test/fake/">other host</a>
<a href="https://author@shivammahajan.com/embedded-credentials/">reject credentials</a>
<a href="https://shivammahajan.com:8443/other-port/">other port</a>
<a href="http://shivammahajan.com/other-scheme/">other scheme</a>
<a href="javascript:alert(1)">non-HTTP</a>
<a href="/first/" href="/discarded-duplicate/">HTML keeps first attribute</a>`;
  assert.deepEqual(read(markup), ['/Projects/', '/blog/', '/first/', '/guides/queue-guide/', '/tools/']);
});

test('base href follows browser URL resolution without granting cross-origin coverage', () => {
  assert.deepEqual(read('<base href="/tutorials/"><base href="/ignored/"><a href="../actual/">x</a><a href="relative">y</a>'), ['/actual/', '/tutorials/relative']);
  assert.deepEqual(read('<base href="https://not-ours.test/"><a href="/not-ours/">x</a><a href="https://shivammahajan.com/real/">y</a>'), ['/real/']);
  assert.deepEqual(read('<base href="https://["><a href="local">x</a>'), ['/guides/local']);
});

test('only home-reachable pages count, distinct referring pages, not disconnected cycles', () => {
  const pages = new Map([
    ['/', { rel: 'index.html', html: '<link href="/fake-nav/"><a href="/guide#top">guide</a><a href="/guide?two">same guide</a>' }],
    ['/guide/', { rel: 'guide/index.html', html: '<a href="../actual/index.html">real</a><a href="https://shivammahajan.com/scope/">another</a>' }],
    ['/actual/', { rel: 'actual/index.html', html: '<a href="/scope/">second referring page</a><a href="#section">self</a>' }],
    ['/scope/', { rel: 'scope/index.html', html: '<a href="/scope/">self is not a referral</a>' }],
    ['/fake-nav/', { rel: 'fake-nav/index.html', html: '<a href="/orphan/">link from disconnected page</a>' }],
    ['/orphan/', { rel: 'orphan/index.html', html: '<a href="/fake-nav/">link from disconnected page</a>' }],
  ]);
  const result = createCrawlGraph(pages, origin);
  assert.deepEqual([...result.reachable], ['/', '/guide/', '/actual/', '/scope/']);
  assert.deepEqual([...result.inbound.get('/guide/')], ['/']);
  assert.deepEqual([...result.inbound.get('/scope/')], ['/guide/', '/actual/']);
  assert.equal(result.reachable.has('/fake-nav/'), false);
  assert.equal(result.reachable.has('/orphan/'), false);
});
