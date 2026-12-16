import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const hubPath = 'dist/tools/index.html';
assert.ok(existsSync(hubPath), 'tools hub must be generated');
const hub = readFileSync(hubPath, 'utf8');
assert.match(hub, /<title>Free Browser Tools and Interactive Demos \| SM’S DEX<\/title>/);
assert.match(hub, /<link rel="canonical" href="https:\/\/shivammahajan\.com\/tools\/">/);
assert.match(hub, /<h1[^>]*>Small tools\. Real tasks\.<\/h1>/);
const targets = [
  ['/bouquet/', 'Digital Bouquet Maker'],
  ['/linkedin-business-card-animation/', 'LinkedIn Business Card Animator'],
  ['/wordle-simulator/', 'Terminal Wordle Simulator'],
  ['/clickless/', 'Clickless'],
];
for (const [href, name] of targets) {
  assert.ok(hub.includes('href="' + href + '"'), 'tools hub must link to ' + href);
  assert.ok(hub.includes(name), 'tools hub must describe ' + name);
}
const schema = JSON.parse(hub.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const collection = schema['@graph'].find(node => node['@type'] === 'CollectionPage');
assert.equal(collection.mainEntity.itemListElement.length, targets.length);
assert.deepEqual(collection.mainEntity.itemListElement.map(item => item.name), targets.map(([, name]) => name));

const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(new Set(locs).size, locs.length, 'zero duplicate sitemap loc entries');
for (const route of ['/tools/', '/games/']) {
  assert.equal(locs.filter(url => url === 'https://shivammahajan.com' + route).length, 1, route + ' must appear once in sitemap');
}
for (const path of ['src/components/SiteHeader.astro', 'src/components/SiteDrawer.astro', 'src/pages/index.astro']) {
  const source = readFileSync(path, 'utf8');
  const surface = path.endsWith('SiteHeader.astro') ? source.match(/<nav\b[^>]*aria-label="Site navigation"[^>]*>[\s\S]*?<\/nav>/)?.[0] : source.match(/<dialog\b[^>]*id="site-drawer"[^>]*>[\s\S]*?<\/dialog>/)?.[0];
  assert.ok(surface, path + ' navigation surface missing');
  for (const route of ['/games/', '/tools/']) assert.ok(surface.includes('href="' + route + '"'), path + ' missing ' + route);
}
for (const path of ['dist/index.html', 'dist/games/index.html', 'dist/tools/index.html']) {
  const html = readFileSync(path, 'utf8');
  const drawers = [...html.matchAll(/<dialog\b[^>]*id="site-drawer"[^>]*>[\s\S]*?<\/dialog>/g)];
  assert.equal(drawers.length, 1, path + ' must have exactly one drawer');
  assert.ok(html.indexOf('</footer>') >= 0 && drawers[0].index > html.indexOf('</footer>'), path + ' drawer must follow footer');
  assert.match(drawers[0][0].match(/^<dialog[^>]*>/)[0], /\bdata-nosnippet\b/);
  for (const route of ['/games/', '/tools/']) assert.ok(drawers[0][0].includes('href="' + route + '"'), path + ' drawer missing ' + route);
  if (path !== 'dist/index.html') {
    const nav = html.match(/<nav\b[^>]*aria-label="Site navigation"[^>]*>[\s\S]*?<\/nav>/)?.[0];
    assert.ok(nav, path + ' desktop navigation missing');
    for (const route of ['/games/', '/tools/']) assert.ok(nav.includes('href="' + route + '"'), path + ' desktop nav missing ' + route);
  }
}
assert.ok(!readFileSync('astro.config.mjs', 'utf8').match(/customPages:\s*\[[^\]]*https:\/\/shivammahajan\.com\/tools\//), 'tools is generated automatically; no custom sitemap entry');
for (const path of ['dist/bouquet/index.html', 'dist/linkedin-business-card-animation/index.html', 'dist/wordle-simulator/index.html', 'dist/clickless/index.html']) {
  assert.ok(existsSync(path), 'linked tool must exist in the production build: ' + path);
}
console.log('Tools hub routes, schema, sitemap and build-output checks passed.');
