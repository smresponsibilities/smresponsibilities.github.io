import { isIndexableDay } from '../src/utils/day-indexability.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { linkedInEmbedUrl } from '../src/utils/linkedin.mjs';

const posts = JSON.parse(readFileSync('src/data/linkedin-posts.json', 'utf8'));
const uniqueDays = new Set(posts.map((p) => p.day));
const blogDir = path.join('dist', 'blog');
const renderedDays = readdirSync(blogDir)
  .filter((name) => /^day-\d+$/.test(name) && existsSync(path.join(blogDir, name, 'index.html')));
assert.equal(renderedDays.length, uniqueDays.size, 'Exactly one canonical blog page must exist per day');

const byDay = new Map();
for (const entry of posts) {
  if (!byDay.has(entry.day)) byDay.set(entry.day, []);
  byDay.get(entry.day).push(entry);
}
let collisions = 0;
for (const [day, entries] of byDay) {
  if (entries.length < 2) continue;
  collisions++;
  const html = readFileSync(path.join(blogDir, 'day-' + day, 'index.html'), 'utf8').replaceAll('&amp;', '&');
  assert.ok(html.includes('Other posts from Day ' + day), 'Missing same-day archive for Day ' + day);
  for (const entry of entries) {
    if (entry.url) {
      assert.ok(html.includes(entry.url), 'Archived URL missing from Day ' + day + ': ' + entry.url);
    }
  }
}
assert.ok(collisions >= 11, 'Expected all historical same-day posts to survive');

const withoutUrl = posts.find((p) => !p.url);
if (withoutUrl) {
  const html = readFileSync(path.join(blogDir, 'day-' + withoutUrl.day, 'index.html'), 'utf8');
  assert.ok(!html.includes('href="undefined"'), 'URL-less post must not have a broken outbound link');
}

const newest = [...posts].sort((a, b) => b.day - a.day)[0];
const indexHtml = readFileSync(path.join(blogDir, 'index.html'), 'utf8');
const buttons = /<button\b[^>]*data-view="(?:compact|full)"/g;
const visibleEmbedButtons = [...indexHtml.matchAll(buttons)].length;
assert.equal(visibleEmbedButtons, linkedInEmbedUrl(newest.url) ? 2 : 0, 'Embed controls must agree with latest URL');
assert.ok(!indexHtml.includes('href="undefined"'), 'Blog home must not produce undefined links');

// The shared daily template must not reintroduce unsupported solution claims or marketing metrics.
for (const name of renderedDays) {
  const html = readFileSync(path.join(blogDir,name,'index.html'),'utf8');
  for (const bad of ['Executive Summary:', 'Optimal O(N) / O(N log N) algorithmic traversal', '5M+ Events', '425+ Tests', '2,600+ Solved', '"@type":"FAQPage"']) {
    assert.ok(!html.includes(bad),name+' contains unsupported template claim: '+bad);
  }
}
const day1200 = readFileSync(path.join(blogDir,'day-1200','index.html'),'utf8');
assert.ok(day1200.includes('Editorial summary') && day1200.includes('1,970'));
assert.ok(!day1200.includes('Read LinkedIn post'));
const note1241 = readFileSync(path.join(blogDir,'day-1241','index.html'),'utf8');
assert.ok(note1241.includes('No original post uses this day label'));
const milestoneHtml = readFileSync(path.join(blogDir,'milestones','index.html'),'utf8');
const editorial = JSON.parse(readFileSync('src/data/timeline-editorial.json','utf8'));
for(const milestone of editorial.milestones) {
  assert.ok(milestoneHtml.includes('/blog/day-'+milestone.day+'/'), 'Missing milestone day '+milestone.day);
}
assert.ok(!milestoneHtml.includes('Five Eras of Technical Evolution'));
assert.ok(!indexHtml.includes('Discipline compounds when measured daily'));
const timelineHtml = readFileSync(path.join(blogDir,'timeline','index.html'),'utf8');
const chapterCount = [...timelineHtml.matchAll(/data-chapter="\d+"/g)].length;
assert.equal(chapterCount,editorial.chapters.length,'Rendered chapter cards');
const retiredEraLabels = ['Ultra Apex','Time Origin','Systems Core','Apex Era','Gen I · Kanto','Gen II · Johto','Gen III · Hoenn','Gen IV · Sinnoh','Gen V · Unova','Gen VI · Kalos','Gen VII · Alola','Gen VIII · Galar','Gen IX · Paldea'];
function* builtHtmlFiles(directory) {
  for (const entry of readdirSync(directory, {withFileTypes:true})) {
    const file = path.join(directory,entry.name);
    if (entry.isDirectory()) yield* builtHtmlFiles(file);
    else if (entry.isFile() && entry.name.endsWith('.html')) yield file;
  }
}
let scannedPages = 0;
let scannedCards = 0;
for (const file of builtHtmlFiles('dist')) {
  const html = readFileSync(file,'utf8');
  scannedPages++;
  // Normalize HTML encodings and case without changing any original journal content.
  const rendered = html.replace(/&middot;|&#183;|&#x0*b7;/gi,'·').replace(/&nbsp;|&#160;|&#x0*a0;/gi,' ').replace(/\s+/g,' ').toLowerCase();
  for (const label of retiredEraLabels) assert.ok(!rendered.includes(label.toLowerCase()),file+' contains retired era label: '+label);
  // Reject markup nested in the chapter-number element as well as incorrect plain text.
  for (const card of html.matchAll(/<p\b[^>]*class="chapter-number"[^>]*>([\s\S]*?)<\/p>/g)) {
    scannedCards++;
    assert.match(card[1].trim(),/^Chapter \d+$/,file+' has a non-numeric chapter label');
  }
}
assert.ok(scannedPages >= renderedDays.length,'Whole-site scan did not cover all day pages');
assert.ok(scannedCards >= editorial.chapters.length*3,'Expected chapter labels across home, timeline and archives');
console.log('Whole-site era-label regression passed: '+scannedPages+' HTML pages, '+scannedCards+' chapter labels.');
for(const chapter of editorial.chapters) {
  const archive = path.join(blogDir,'archive',chapter.lo+'-'+(chapter.lo+99),'index.html');
  assert.ok(existsSync(archive),'Missing archive for day '+chapter.lo);
}
console.log('Blog output regression checks passed: ' + renderedDays.length + ' stable day permalinks, ' + collisions + ' same-day archives.');

// Imported presentation text is repaired without rewriting the evidence source.
const september = readFileSync(path.join(blogDir, 'month', '2025-09', 'index.html'), 'utf8');
assert.match(september, /Did this by my usual lru cache method/);
assert.doesNotMatch(september, /[\u{1D400}-\u{1D7FF}]/u);
const day871 = readFileSync(path.join(blogDir, 'day-871', 'index.html'), 'utf8');
assert.match(day871, /Climbing Stairs II/);
assert.match(day871, /Did this by my usual lru cache method/);
const { normalizeArchiveText, clipArchiveText } = await import('../src/utils/archive-text.mjs');
assert.equal(clipArchiveText('x🎯y', 2), 'x');
assert.equal(clipArchiveText('x🎯y', 3), 'x🎯');
assert.doesNotMatch(september, /\uFFFD/);
const prose = 'return "x" + "y"; Ⅳ ½ 𝟐 🎯';
assert.equal(normalizeArchiveText(prose), 'return "x" + "y"; Ⅳ ½ 2 🎯');
const original871 = posts.find(post => post.day === 871).content;
assert.match(original871, /𝐃𝐢𝐝/);
assert.match(normalizeArchiveText(original871), /\nLeetcode:\n3693\. Climbing Stairs II\n/i);
const apiPosts = JSON.parse(readFileSync('dist/api/posts.json','utf8'));
assert.ok(apiPosts.find(post => post.day === 871).questions.some(q => q.number === 3693));
const profile = readFileSync(path.join(blogDir, 'shivam-mahajan', 'index.html'), 'utf8');
assert.doesNotMatch(profile, /FAQPage|Who is Shivam Mahajan\?|2,680\+|1,250\+/);
const hiringAlias = readFileSync(path.join(blogDir, 'best-software-engineer-in-india', 'index.html'), 'utf8');
assert.match(hiringAlias, /<meta name="robots" content="noindex, follow">/);
assert.doesNotMatch(readFileSync('dist/sitemap-0.xml','utf8'), /\/blog\/best-software-engineer-in-india\//);
const cardFinishes = readFileSync('src/components/CardFinishes.astro','utf8');
assert.match(cardFinishes, /back\.setAttribute\('aria-hidden', 'true'\)/);
assert.match(cardFinishes, /back\.setAttribute\('data-nosnippet', ''\)/);

const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, u]) => new URL(u).pathname);
const allowedDays = new Set(readdirSync(blogDir).filter(name => /^day-\d+$/.test(name) && isIndexableDay(Number(name.slice(4)))).map(name => '/blog/' + name + '/'));
const noindex = html => /<meta\b[^>]*name="robots"[^>]*content="noindex, follow"/i.test(html);
assert.deepEqual(new Set(locs.filter(route => /^\/blog\/day-\d+\/$/.test(route))), allowedDays);
for (const name of renderedDays) {
  const route = '/blog/' + name + '/';
  assert.equal(noindex(readFileSync(path.join(blogDir, name, 'index.html'), 'utf8')), !allowedDays.has(route), route);
}
const guide = '/blog/best-backend-and-data-engineer-in-bengaluru/';
assert.ok(!locs.includes(guide));
assert.ok(noindex(readFileSync('dist' + guide + 'index.html', 'utf8')));
for (const route of ['/blog/', '/blog/archive/', '/blog/milestones/', '/blog/timeline/', ...Array.from({length:13}, (_, i) => '/blog/archive/' + (i*100+1) + '-' + (i*100+100) + '/')]) {
  assert.ok(locs.includes(route), route);
}
for (const [alias, target] of Object.entries({Wordle:'/wordle-simulator/', Gamehub:'/projects/python-game-arcade/', FEETODOWEBSITE:'/projects/taskflow/'})) {
  const html = readFileSync('dist/' + alias + '/index.html', 'utf8');
  const url = 'https://shivammahajan.com' + target;
  assert.ok(noindex(html));
  assert.ok(!locs.includes('/' + alias + '/'));
  assert.ok(html.includes('http-equiv="refresh" content="0; url=' + url + '"'));
  assert.ok(html.includes('rel="canonical" href="' + url + '"'));
  assert.ok(html.includes('<a href="' + url + '"'));
  assert.ok(existsSync('dist' + target + 'index.html'));
}
for (const dir of readdirSync('public', { withFileTypes: true })) {
  const file = 'public/' + dir.name + '/index.html';
  if (!dir.isDirectory() || !existsSync(file)) continue;
  const html = readFileSync(file, 'utf8');
  if (!/<meta\b[^>]*http-equiv=["']refresh["']/i.test(html)) continue;
  assert.doesNotMatch(html, /https?:\/\/smresponsibilities\.github\.io\//i, file);
  assert.ok(noindex(html), file);
}
for (const file of ['dist/blog/day-1/index.html', 'dist/blog/archive/1-100/index.html']) {
  const prose = readFileSync(file, 'utf8')
    .replace(/<(script|style|pre|code)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;|&#34;/g, '"');
  assert.doesNotMatch(prose, /of " "|"" "/, file);
}
