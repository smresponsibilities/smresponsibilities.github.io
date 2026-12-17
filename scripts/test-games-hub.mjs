import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const read = (path) => {
  assert.ok(existsSync(path), `required build output missing: ${path}`);
  return readFileSync(path, 'utf8');
};
const socket = read('dist/water-pouring-game/index.html').match(/<meta name="pour-duel-socket" content="([^"]*)"/i)?.[1] ?? null;
// Preview builds must remain offline. The Pages workflow supplies the exact
// origin reported by its verified Worker step before configuring the HTML.
const expectedSocket = process.env.POUR_DUEL_EXPECTED_SOCKET ?? '';
if (expectedSocket) {
  assert.match(expectedSocket, /^wss:\/\/pour-duel-rooms\.[a-z0-9-]+\.workers\.dev$/,
    'Expected socket must be a Pour Duel production Worker origin');
}
assert.equal(socket, expectedSocket, expectedSocket
  ? 'Built Pour Duel socket must match the verified deployment endpoint'
  : 'Preview build must keep the Pour Duel socket unconfigured');
const hubPath = 'dist/games/index.html';
const hub = read(hubPath);
assert.match(hub, /<title>Free Two-Player Browser Games \(One Phone or Online\)<\/title>/);
assert.match(hub, /<link rel="canonical" href="https:\/\/shivammahajan\.com\/games\/">/);
assert.match(hub, /<h1[^>]*>Free Two-Player Browser Games \(One Phone or Online\)<\/h1>/);
for (const href of ['/water-pouring-game/', '/candy-elimination-game/', '/projects/']) {
  assert.ok(hub.includes('href="' + href + '"'), 'hub must link to ' + href);
}
const cards = [...hub.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)].map((match) => match[1]);
assert.equal(cards.length, 2, 'exactly two game cards are expected');
assert.equal((hub.match(/class="game-card"/g) || []).length, 2, "both game-card class markers must be present");
assert.match(cards[0], /Pour Duel/);
assert.match(cards[0], /Local pass-and-play/i);
if (expectedSocket) {
  assert.match(cards[0], /Private two-device online rooms/i);
  assert.doesNotMatch(hub, /Pour Duel is local pass-and-play only/i);
} else {
  assert.doesNotMatch(cards[0], /online|private room|different devices|multi-device/i,
    'Pour Duel card must not imply online or multi-device play while its socket is empty');
  assert.match(hub, /Pour Duel is local pass-and-play only/i);
}
assert.match(cards[1], /Gem Bluff/);
assert.match(cards[1], /private two-device online rooms/i);
const schemaMatch = hub.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(schemaMatch, 'CollectionPage JSON-LD must exist');
const schema = JSON.parse(schemaMatch[1]);
const collection = schema['@graph'].find((node) => node['@type'] === 'CollectionPage');
assert.ok(collection);
if (expectedSocket) {
  assert.match(collection.description, /Pour Duel or Gem Bluff on one shared device or in a private two-device online room/i);
  assert.match(hub, /Both games support private two-device rooms/i);
} else {
  assert.match(collection.description, /Pour Duel locally on one shared device/i);
  assert.match(collection.description, /Gem Bluff for solo, pass-and-play and private two-device online rooms/i);
}
assert.equal(collection.mainEntity.itemListElement.length, 2);
assert.deepEqual(collection.mainEntity.itemListElement.map((item) => item.name), ['Pour Duel', 'Gem Bluff']);

const sitemap = read('dist/sitemap-0.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
const counts = new Map();
for (const loc of locs) counts.set(loc, (counts.get(loc) || 0) + 1);
const duplicates = [...counts].filter(([, count]) => count > 1);
assert.equal(duplicates.length, 0, `sitemap has duplicate locs: ${duplicates.map(([url]) => url).join(', ')}`);
assert.equal(locs.filter((url) => url === 'https://shivammahajan.com/games/').length, 1,
  '/games/ must appear exactly once in sitemap');

for (const path of ['dist/index.html', 'dist/projects/index.html', 'dist/water-pouring-game/index.html', 'dist/candy-elimination-game/index.html']) {
  assert.ok(read(path).includes('href="/games/"'), `${path} must contain an inbound /games/ link`);
}
for (const path of ['dist/index.html', 'dist/games/index.html']) {
  const html = read(path);
  assert.equal((html.match(/id="site-drawer"/g) || []).length, 1, `${path} must contain exactly one site drawer`);
  const footerIndex = html.indexOf('<footer');
  const drawerIndex = html.indexOf('id="site-drawer"');
  assert.ok(footerIndex >= 0 && drawerIndex > footerIndex, `${path}: site drawer must render after footer`);
  assert.match(html, /<dialog[^>]*id="site-drawer"[^>]*data-nosnippet|<dialog[^>]*data-nosnippet[^>]*id="site-drawer"/);
  assert.ok(html.includes('href="/games/"'), `${path}: drawer must link to /games/`);
}
const gem = read('dist/candy-elimination-game/index.html');
assert.match(gem, /<meta name="gem-bluff-worker" content="wss:\/\/gem-bluff-rooms\.peetal\.workers\.dev">/);
assert.match(gem, /<link rel="preconnect" href="https:\/\/gem-bluff-rooms\.peetal\.workers\.dev">/);
console.log('Games hub, capability truth, navigation, drawer placement and sitemap checks passed.');
