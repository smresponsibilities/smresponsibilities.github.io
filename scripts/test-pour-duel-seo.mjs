import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const url='https://shivammahajan.com/water-pouring-game/';
const path='dist/water-pouring-game/index.html';
const html=readFileSync(path,'utf8');
test('built playable route has exactly one canonical and coherent social metadata',()=>{
  assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url]);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/<meta property="og:url" content="https:\/\/shivammahajan\.com\/water-pouring-game\/">/);
  assert.doesNotMatch(html,/BreadcrumbList|aria-label="Breadcrumb|<meta[^>]*robots[^>]*noindex/i);
  for(const key of ['og:image','og:title','og:description']) assert.ok(html.includes('property="'+key+'"'));
  const image=html.match(/<meta property="og:image" content="([^"]+)"/)[1];
  assert.ok(existsSync('dist'+new URL(image).pathname));
  for(const n of ['bottle','glass','background'])assert.ok(existsSync('dist/pour-duel/assets/wash-'+n+'.webp'));
});
test('built sitemap includes exactly one canonical game entry and no old draft path',()=>{
  const sitemap=readFileSync('dist/sitemap-0.xml','utf8');
  const locs=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.equal(locs.filter(x=>x===url).length,1);
  assert.ok(!locs.includes('https://shivammahajan.com/pour-duel/'));
  assert.ok(!existsSync('dist/pour-duel/index.html'));
  assert.match(readFileSync('dist/robots.txt','utf8'),/Sitemap:\s*https:\/\/shivammahajan\.com\/sitemap-index\.xml/);
});
test('built home and portfolio discoverability is via real HTML anchors',()=>{
  for(const path of ['dist/index.html','dist/projects/index.html']){
    assert.match(readFileSync(path,'utf8'),/href="\/water-pouring-game\/"/);
  }
});

test('search metadata accurately describes the selectable blind game',()=>{
 const d=html.match(/<meta name="description" content="([^"]+)"/)[1];
 assert.match(d,/fill the cup game/);assert.match(d,/3, 5, 7 or 9 rounds/);
 assert.match(d,/keep your pour private/);
 assert.equal(html.match(/<meta property="og:description" content="([^"]+)"/)[1],d);
 assert.equal(html.match(/<meta name="twitter:description" content="([^"]+)"/)[1],d);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const game=schema['@graph'].find(n=>Array.isArray(n['@type'])&&n['@type'].includes('VideoGame'));
 assert.equal(game.description,d);
 assert.ok(game.featureList.includes('Private pouring'));
 assert.ok(game.featureList.includes('Selectable 3, 5, 7 or 9 round matches'));
 assert.ok(!game.aggregateRating);
});

test('six glass sprites are included in the built playable route',()=>{for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"])assert.ok(existsSync('dist/pour-duel/assets/glass-'+n+'.webp'));});

test('six bottle sprites are present in build',()=>{for(const n of ["slender","bulb","angular","teardrop","prism","flask"])assert.ok(existsSync('dist/pour-duel/assets/bottle-'+n+'.webp'));});

test('built site includes both generated artwork assets',()=>{for(const name of ['painted-paper','painted-crown'])assert.ok(existsSync('dist/pour-duel/assets/'+name+'.webp'));});
