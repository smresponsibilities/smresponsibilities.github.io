import { extraIndexableDayCount } from '../src/utils/day-indexability.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { assertSocialJpeg } from './check-social-jpeg.mjs';

const base = 'https://shivammahajan.com';
const readHtml = route => readFileSync('dist' + route + 'index.html', 'utf8');
const htmlTags = html => [...html.matchAll(/<[a-z][^>]*>/gi)].map(m => m[0]);
const apps = [
  ['flight-sun-tracker', ['class="workspace"'], true],
  ['postie', ['class="url-input-group"', 'class="request-panel opaque-bg"', 'class="response"'], true],
  ['productivity-caller-simulator', ['class="simulator-col"'], true],
  ['wordle-simulator', ['class="terminal-casing"', 'class="simulator-evidence"'], false],
  ['linkedin-business-card-animation', ['class="studio"', 'id="crop-dialog"', 'id="share-dialog"'], false],
  ['bouquet', ['class="controls"', 'id="gift-view"'], true],
];
const sitemap = [...readFileSync('dist/sitemap-0.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(x=>x[1]);
assert.equal(sitemap.length,104 + extraIndexableDayCount());
assert.ok(sitemap.some(url=>String(url).includes('/blog/flight-departure-local-time-to-utc/')));
assert.equal(new Set(sitemap).size,sitemap.length);
for (const [slug, selectors, compressed] of apps) {
  const path = '/' + slug + '/';
  const url = base + path;
  const html = readHtml(path);
  const tags = htmlTags(html);
  assert.ok(tags.some(t=>t.startsWith('<a ') && t.includes('href="/tools/"')), path + ' link to tools');
  assert.ok(tags.some(t=>t.startsWith('<link ') && t.includes('rel="canonical"') && t.includes('href="' + url + '"')), path + ' canonical');
  assert.equal(sitemap.filter(x=>x===url).length,1,path);
  assert.doesNotMatch(html, /"FAQPage"/);
  for (const selector of selectors) {
    assert.ok(tags.some(t=>t.includes(selector) && /\bdata-nosnippet\b/.test(t)), path + ' snippet protection on ' + selector);
  }
  const raw = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(x=>JSON.parse(x[1]));
  const nodes = raw.flatMap(x=>x['@graph'] ?? [x]);
  const app = nodes.find(x=>[x['@type']].flat().includes('WebApplication'));
  assert.ok(app,path + ' WebApplication');
  assert.equal(app.url,url);
  assert.equal(app.isAccessibleForFree,true);
  assert.equal(Number(app.offers.price),0);
  assert.equal(app.offers.priceCurrency,'USD');
  if (slug !== 'linkedin-business-card-animation') {
    assert.ok(nodes.some(x=>x['@type']==='BreadcrumbList' && x.itemListElement.some(item=>item.item===base+'/tools/')),path);
  }
  if (slug === 'wordle-simulator') {
    assert.deepEqual(new Set(app['@type']),new Set(['SoftwareApplication','WebApplication','VideoGame']));
    assert.match(html,/<h1>Pure Terminal Wordle Engine/);
    assert.match(html,/An interactive behavioral replica/);
  }
  const photo = tags.find(t=>t.includes('property="og:image"'))?.match(/content="([^"]+)"/)?.[1];
  assert.ok(photo?.startsWith(base+'/'),path + ' local image');
  assert.ok(existsSync('dist'+new URL(photo).pathname),photo);
  assert.ok(tags.some(t=>t.includes('name="twitter:card"') && t.includes('content="summary_large_image"')),path);
  if (compressed) {
    assert.equal(app.image,photo);
    for (const [property,value] of [['og:image:width','1200'],['og:image:height','630'],['twitter:image',photo]]) {
      assert.ok(tags.some(t=>t.includes('="'+property+'"') && t.includes('content="'+value+'"')),path + ' ' + property);
    }
    for (const key of ['og:image:alt','twitter:image:alt']) {
      assert.ok(tags.some(t=>t.includes('="'+key+'"') && /content="[^"]+"/.test(t)),path + ' ' + key);
    }
    assertSocialJpeg(readFileSync('dist'+new URL(photo).pathname),slug);
  }
}
for (const route of ['/','/projects/']) {
  assert.ok(htmlTags(readHtml(route)).some(t=>t.startsWith('<a ') && t.includes('href="/tools/"')),route + ' link to tools');
}
const postie = readHtml('/postie/');
assert.match(postie, /<title>Free Online REST API Tester \(No Login\) \| Postie<\/title>/);
assert.match(postie, /name="robots" content="index, follow, max-image-preview:large"/);
assert.match(postie, /<section class="opaque-bg postie-guide"[^>]*>[\s\S]*?<h2[^>]*>Test an API in three steps<\/h2>/);
assert.match(postie,/Postie cannot bypass those checks and has no server proxy/);
assert.match(readFileSync('dist/postie/history.html','utf8'),/name="robots" content="noindex, follow"/);
assert.ok(!sitemap.some(url=>url.endsWith('/postie/history.html')));
const games = readHtml('/games/');
assert.match(games,/iPhone or Android browser/);
assert.match(games,/voice or video call/);
assert.match(games,/No download or sign-up/);
console.log(`Tools: 6 free app schemas, 4 compressed previews, reciprocal links, snippet boundaries and ${sitemap.length} unique URLs.`);
