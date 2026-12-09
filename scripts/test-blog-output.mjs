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
for (const route of ['timeline','archive',...editorial.chapters.map(c=>'archive/'+c.lo+'-'+(c.lo+99))]) {
  const rendered = readFileSync(path.join(blogDir,route,'index.html'),'utf8');
  for (const label of retiredEraLabels) assert.ok(!rendered.includes(label),route+' contains retired era label: '+label);
  for (const card of rendered.matchAll(/class="chapter-number"[^>]*>([^<]*)<\/p>/g)) {
    assert.match(card[1].trim(),/^Chapter \d+$/);
  }
}
for(const chapter of editorial.chapters) {
  const archive = path.join(blogDir,'archive',chapter.lo+'-'+(chapter.lo+99),'index.html');
  assert.ok(existsSync(archive),'Missing archive for day '+chapter.lo);
}
console.log('Blog output regression checks passed: ' + renderedDays.length + ' stable day permalinks, ' + collisions + ' same-day archives.');
