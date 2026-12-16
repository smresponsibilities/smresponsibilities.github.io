import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const origin = 'https://shivammahajan.com';
const url = origin + '/bouquet/';
const image = url + 'og-bouquet-1200x630.png';
const title = 'Free Digital Bouquet Maker — Custom Virtual Flowers Online';
const read = file => readFileSync('dist/' + file, 'utf8');
const html = read('bouquet/index.html');
const tags = [...html.matchAll(/<meta\b[^>]*>/gi)].map(([tag]) => tag);
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([,key,value]) => [key,value]));
function meta(name) {
  const matches = tags.map(attributes).filter(tag => tag.name === name || tag.property === name);
  assert.equal(matches.length, 1, name + ' must be present once');
  return matches[0].content;
}
assert.ok(html.includes('<title>' + title + '</title>'));
assert.match(html, /<h1>Free Digital Bouquet Maker<\/h1>/);
assert.ok(html.includes('<link rel="canonical" href="' + url + '">'));
const description = meta('description');
assert.match(description, /flowers.*wraps.*ribbons/);
assert.match(description, /text, handwriting or voice/);
assert.match(description, /without an account.*PNG, GIF, MP4 or SVG/);
for (const prefix of ['og:', 'twitter:']) {
  assert.equal(meta(prefix + 'title'), title);
  assert.equal(meta(prefix + 'description'), description);
  assert.equal(meta(prefix + 'image'), image);
  assert.ok(meta(prefix + 'image:alt').length > 25);
}
assert.equal(meta('og:image:width'), '1200');
assert.equal(meta('og:image:height'), '630');
assert.equal(meta('twitter:card'), 'summary_large_image');
assert.equal(meta('robots'), 'index, follow, max-image-preview:large');
const png = readFileSync('dist/bouquet/og-bouquet-1200x630.png');
assert.ok(png.length > 20_000);
assert.equal(png.subarray(0,8).toString('hex'), '89504e470d0a1a0a');
assert.equal(png.subarray(12,16).toString(), 'IHDR');
assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1200,630]);

const jsonld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
assert.equal(jsonld.length, 1);
const schema = JSON.parse(jsonld[0][1]);
assert.equal(schema['@context'], 'https://schema.org');
assert.deepEqual(schema['@graph'].map(node => node['@type']), ['WebApplication', 'BreadcrumbList']);
const [app, breadcrumbs] = schema['@graph'];
assert.equal(app.applicationCategory, 'DesignApplication');
assert.equal(app.url, url);
assert.equal(app.image, image);
assert.equal(app.author['@id'], origin + '/#shivam-mahajan');
assert.equal(app.offers.price, '0');
assert.deepEqual(breadcrumbs.itemListElement.map(node => node.item), [origin+'/',origin+'/tools/',url]);
assert.ok(!html.includes('"FAQPage"'));

const shielded = ['canvas-history', 'canvas-editor', 'controls', 'hosted-gate', 'protected-view', 'gift-view', 'gift-preview-dialog'];
const found = new Set();
const stack = [];
const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
let guideExposed = false;
const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
for (const [, close, name, rest] of markup.matchAll(/<(\/?)([a-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)) {
  if (close) {
    const at = stack.findLastIndex(item => item.name === name);
    if (at !== -1) stack.length = at;
    continue;
  }
  const attrs = attributes(rest);
  const protectedTag = /(?:^|\s)data-nosnippet(?:\s|$|=)/.test(rest);
  for (const id of shielded) {
    if (attrs.id === id || attrs.class?.split(/\s+/).includes(id)) {
      assert.ok(protectedTag, id + ' must carry data-nosnippet');
      found.add(id);
    }
  }
  const protectedAncestor = protectedTag || stack.at(-1)?.protectedAncestor;
  if (name === 'option') assert.ok(protectedAncestor, 'raw editor option text escaped snippet protection');
  if (attrs.id === 'bouquet-guide') guideExposed = !protectedAncestor;
  if (!voidTags.has(name) && !rest.endsWith('/')) stack.push({name,protectedAncestor});
}
assert.deepEqual(found, new Set(shielded));
assert.ok(guideExposed);
const guide = html.match(/<section[^>]*id="bouquet-guide"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? '';
assert.equal([...guide.matchAll(/<li>/g)].length, 3);
for (const text of ['birthday', 'anniversary', 'thank-you', 'far away', '9:16', 'anyone with the link']) assert.ok(guide.includes(text), text);
for (const route of ['/', '/games/', '/tools/']) assert.ok(guide.includes('href="' + route + '"'));

const florist = new Set(['onlyfreshpetals.in','windflowerflorist.com','www.fmflorist.com','www.lannabloom.shop','denisesfloristloughborough.co.uk','rowlandbrothers.com','www.flowersbyflourish.com','www.centralsquareflorist.com','www.fnp.com','adore-flowers.com']);
let qualified = 0;
for (const [anchor] of html.matchAll(/<a\b[^>]*href="https:\/\/[^>]+>/gi)) {
  const { href, rel } = attributes(anchor);
  if (!florist.has(new URL(href).hostname)) continue;
  assert.deepEqual(new Set(rel.split(/\s+/)), new Set(['nofollow', 'noopener', 'noreferrer']));
  qualified++;
}
assert.equal(qualified, florist.size);
for (const route of ['index.html','tools/index.html','projects/index.html']) {
  const page = read(route);
  assert.ok(page.includes('href="/bouquet/"'), 'Missing inbound Bouquet link: ' + route);
  const drawers = [...page.matchAll(/<dialog\b[^>]*id="site-drawer"[^>]*>[\s\S]*?<\/dialog>/g)];
  assert.equal(drawers.length, 1);
  assert.ok(drawers[0].index > page.indexOf('</footer>'));
  assert.ok(drawers[0][0].includes('href="/bouquet/"'));
}
const sitemap = read('sitemap-0.xml');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,loc]) => loc);
assert.equal(locs.length, new Set(locs).size);
assert.equal(locs.filter(loc => loc === url).length, 1);
assert.match(sitemap, /<loc>https:\/\/shivammahajan\.com\/bouquet\/<\/loc><lastmod>2026-12-17(?:T[^<]*)?<\/lastmod>/);
console.log('Bouquet metadata, PNG, snippet boundaries, guide, florist links, drawer links and sitemap verified.');
