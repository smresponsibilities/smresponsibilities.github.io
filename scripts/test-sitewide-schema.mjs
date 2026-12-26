import { extraIndexableDayCount } from '../src/utils/day-indexability.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { imageDimensions } from '../src/utils/seo-head.mjs';

const origin = 'https://shivammahajan.com';
const author = origin + '/#shivam-mahajan';
const website = origin + '/#website';
const articleTypes = new Set(['Article', 'BlogPosting', 'TechArticle']);
const appTypes = new Set(['VideoGame', 'WebApplication', 'SoftwareApplication']);
const forbiddenTypes = new Set(['FAQPage', 'HowTo', 'AggregateRating']);
const read = path => readFileSync(path, 'utf8');
const xml = read('dist/sitemap-0.xml');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const urlSet = new Set(urls);
assert.equal(urls.length,105 + extraIndexableDayCount());
assert.equal(urlSet.size,105 + extraIndexableDayCount(),'no duplicate canonicals');
assert.ok(existsSync('dist/rss.xml'),'site RSS feed exists');
assert.match(read('dist/rss.xml'),/<rss\b/);
const metaTags = html => [...html.matchAll(/<(?:meta|link)\b[^>]*>/gi)].map(([tag]) => Object.fromEntries(
  [...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1],m[2]??m[3]])));
const ld = html => [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
function* descendants(value) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { for (const child of value) yield* descendants(child); return; }
  yield value;
  for (const child of Object.values(value)) yield* descendants(child);
}
const primaryNodes = doc => ld(doc).flatMap(node => node['@graph'] ?? [node]);
const types = node => [node['@type']].flat();
const hasType = (node, set) => types(node).some(t => set.has(t));
const singleton = (values, key, route) => {
  assert.equal(values.length,1,route + ' must have exactly one ' + key);
  assert.ok(values[0]?.trim(),route + ' missing ' + key);
  return values[0];
};
let breadcrumbs = 0;
let articles = 0;
let apps = 0;
let callerReleaseExceptions = 0;
for (const url of urls) {
  const route = new URL(url).pathname;
  const html = read('dist' + route + 'index.html');
  const tags = metaTags(html);
  const meta = key => singleton(tags.filter(tag=>tag.name===key || tag.property===key).map(tag=>tag.content),key,route);
  assert.equal(singleton(tags.filter(tag=>tag.rel==='canonical').map(tag=>tag.href),'canonical',route),url);
  assert.equal(meta('robots'),'index, follow, max-image-preview:large',route);
  assert.equal(meta('og:url'),url,route);
  for (const key of ['og:type','og:site_name','og:title','og:description','og:locale','og:image:alt','twitter:card','twitter:image:alt']) meta(key);
  assert.equal(meta('og:image:alt'),meta('twitter:image:alt'));
  assert.equal(meta('og:locale'),'en_IN');
  const image = new URL(meta('og:image'));
  assert.equal(image.origin,origin,route);
  assert.equal(image.href,meta('twitter:image'),route);
  assert.deepEqual([Number(meta('og:image:width')),Number(meta('og:image:height'))],
    imageDimensions(readFileSync('dist' + decodeURIComponent(image.pathname))),route + ' real image dimensions');
  assert.equal(tags.filter(tag=>tag.rel==='alternate' && tag.type==='application/rss+xml' && tag.href==='/rss.xml' && tag.title==="SM'S DEX RSS").length,1,route + ' standard RSS discovery');
  assert.ok(!tags.some(tag=>tag.name==='keywords'||tag.hreflang),route + ' no keyword or hreflang metadata');
  const allNodes = [...descendants(ld(html))];
  assert.ok(!allNodes.some(node=>hasType(node,forbiddenTypes)||'aggregateRating' in node),route + ' disallowed schema');
  const nodes = primaryNodes(html);
  if (route !== '/') {
    const lists = nodes.filter(node=>types(node).includes('BreadcrumbList'));
    assert.equal(lists.length,1,route + ' one breadcrumb');
    const trail = lists[0].itemListElement;
    assert.ok(trail.length>=2,route);
    for (const [index,item] of trail.entries()) {
      assert.equal(item['@type'],'ListItem',route);
      assert.equal(item.position,index+1,route);
      assert.ok(item.name.trim(),route);
      assert.ok(urlSet.has(item.item),route + ' breadcrumb URL must be canonical: ' + item.item);
    }
    assert.equal(new Set(trail.map(row=>row.item)).size,trail.length,route);
    assert.equal(trail.at(-1).item,url,route);
    breadcrumbs++;
    if (route.startsWith('/clickless/') && route !== '/clickless/') {
      assert.deepEqual(trail.map(row=>row.item),[origin+'/',origin+'/tools/',origin+'/clickless/',url]);
    }
  }
  for (const node of nodes) {
    const isArticle = hasType(node,articleTypes);
    const isApp = hasType(node,appTypes);
    if (!isArticle && !isApp) continue;
    assert.equal(node.inLanguage,'en',route);
    assert.equal(node.author['@id'],author,route);
    if (isArticle) {
      articles++;
      assert.equal(node.isAccessibleForFree,true,route);
      assert.ok(node.mainEntityOfPage && node.image,route + ' Article context');
      for (const key of ['datePublished','dateModified']) {
        if (node[key]) assert.ok(Number.isFinite(Date.parse(node[key])),route + ' supported date format');
      }
    }
    if (isApp) {
      apps++;
      // Native release pricing is not a fact about the free browser simulator.
      if (node.name==='Productivity Caller') {
        assert.match(route,/^\/projects\/productivity-caller/);
        assert.ok(!('offers' in node)&&!('isAccessibleForFree' in node),route);
        callerReleaseExceptions++;
      } else {
        assert.equal(node.isAccessibleForFree,true,route);
        assert.equal(Number(node.offers.price),0,route);
        assert.equal(node.offers.priceCurrency,'USD',route);
      }
      if (!route.startsWith('/projects/')) {
        assert.equal(node.publisher['@id'],author,route + ' standalone publisher');
        assert.equal(node.isPartOf['@id'],website,route + ' standalone site');
      }
    }
  }
}
assert.equal(breadcrumbs, urls.length - 1);
assert.equal(callerReleaseExceptions,1);
assert.ok(articles>=60 && apps>=12);
const comparison = read('dist/projects/productivity-caller-vs-alternatives/index.html');
assert.ok([...descendants(ld(comparison))].some(node => node['@id'] === origin+'/projects/productivity-caller/#software'), 'comparison must refer to the canonical native app entity');
const clickless = primaryNodes(read('dist/clickless/index.html')).find(node=>types(node).includes('SoftwareApplication'));
assert.equal(clickless.softwareVersion,'0.1.3');
assert.equal(clickless.image,origin+'/clickless/og-keyboard-grid-1200x630.jpg');
assert.ok(clickless.description?.trim());
assert.deepEqual(clickless.license,[
  'https://github.com/smresponsibilities/clickless/blob/v0.1.3/LICENSE-MIT',
  'https://github.com/smresponsibilities/clickless/blob/v0.1.3/LICENSE-APACHE',
]);
const separately = read('dist/separately/index.html');
const separatelyTags = metaTags(separately);
const separatelySummary = separatelyTags.find(tag=>tag.name==='description').content;
const separatelyApp = primaryNodes(separately).find(node=>types(node).includes('SoftwareApplication'));
assert.equal(separatelyTags.find(tag=>tag.property==='og:description').content,separatelySummary);
assert.equal(separatelyTags.find(tag=>tag.name==='twitter:description').content,separatelySummary);
assert.equal(separatelyApp.description,separatelySummary);
assert.match(separatelySummary,/recipe-based profile launcher.*check app support/);
assert.doesNotMatch(separatelySummary,/separate logins|taskbar icons|on Windows, Linux and macOS/i);
assert.equal(separatelyApp.url,origin+'/separately/');
assert.equal(separatelyApp.softwareVersion,'0.3.0');
assert.equal(separatelyApp.operatingSystem,'Windows x64, Linux x64, macOS (Apple silicon and Intel)');
assert.match(separately,/href="https:\/\/github\.com\/smresponsibilities\/separately\/releases\/tag\/v0\.3\.0"[^>]*>View the v0\.3\.0 release<\/a>/);
assert.match(separately,/href="https:\/\/github\.com\/smresponsibilities\/separately\/releases\/download\/v0\.3\.0\/SHA256SUMS\.txt"/);
assert.match(separately,/Windows ZIP is unsigned.*SmartScreen/);
assert.match(separately,/physical taskbar pinning is not verified/);
assert.match(separately,/windows shared a taskbar class/);
assert.match(separately,/Dock grouping was not measured/);
assert.match(separately,/A successful preview is not proof/);
assert.match(
  separately,
  /<pre\b[^>]*\bclass="launch-commands"[^>]*><code\b[^>]*>separately list\nseparately add vscode example-work\nseparately run vscode example-work --dry-run<\/code><\/pre>/,
  'Separately keeps three copyable command lines in a scoped preformatted code block',
);
assert.match(separately,/href="https:\/\/github\.com\/smresponsibilities\/separately\/blob\/main\/docs\/testing\.md"/);
assert.match(separately,/href="https:\/\/github\.com\/smresponsibilities\/separately\/blob\/main\/docs\/verification\/vscode\.md"/);
assert.match(separately,/Microsoft Teams is marked unsupported/);
assert.doesNotMatch(separately,/v0\.0\.1 source in development|No supported installer/i);
assert.match(read('dist/index.html'),/<a\b[^>]*href="\/separately\/"[^>]*>Separately — desktop app profiles<\/a>/);
const separatelyMap = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]).find(row=>row.includes('<loc>'+origin+'/separately/</loc>'));
assert.match(separatelyMap,/<lastmod>2026-12-26(?:T[^<]*)?<\/lastmod>/);
const gem = read('dist/candy-elimination-game/index.html');
assert.match(gem,/<meta name="gem-bluff-worker" content="wss:\/\/gem-bluff-rooms\.peetal\.workers\.dev">/);
assert.match(gem,/<link rel="preconnect" href="https:\/\/gem-bluff-rooms\.peetal\.workers\.dev"/);
assert.deepEqual(primaryNodes(gem).find(node=>types(node).includes('VideoGame')).alternateName,
  ['Candy Elimination Game','Color Divider Challenge']);
for (const route of ['/tools/','/games/','/postie/','/candy-elimination-game/','/water-pouring-game/','/clickless/install/']) {
  const entry = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m=>m[1]).find(row=>row.includes('<loc>'+origin+route+'</loc>'));
  assert.match(entry,/<lastmod>2026-12-17(?:T[^<]*)?<\/lastmod>/,route + ' curated material update date');
}
for (const file of ['dist/blog/day-2/index.html','dist/Wordle/index.html','dist/postie/history.html']) {
  assert.match(read(file),/<meta[^>]*name="robots"[^>]*content="noindex, follow"/,file);
}
console.log(`SEO-04B: ${urls.length} unique indexable routes; ${breadcrumbs} valid breadcrumb chains; ${articles} free article and ${apps} app nodes; Unverified Android offer omitted and comparison links to the same entity.`);
