import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {decodeSocialPng} from './optimize-pour-duel-og.mjs';

const url='https://shivammahajan.com/water-pouring-game/';
const path='dist/water-pouring-game/index.html';
const html=readFileSync(path,'utf8');
test('built playable route has exactly one canonical and coherent social metadata',()=>{
  assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[url]);
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/<meta property="og:url" content="https:\/\/shivammahajan\.com\/water-pouring-game\/">/);
  assert.doesNotMatch(html,/aria-label="Breadcrumb|<meta[^>]*robots[^>]*noindex/i);
  const breadcrumb = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1])).flatMap(node => node['@graph'] ?? [node])
    .find(node => node['@type'] === 'BreadcrumbList');
  assert.deepEqual(breadcrumb?.itemListElement.map(item => item.item), [
    'https://shivammahajan.com/', 'https://shivammahajan.com/games/', url,
  ]);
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
 const socket=html.match(/<meta name="pour-duel-socket" content="([^"]*)"/i)?.[1] ?? null;
 const expectedSocket=process.env.POUR_DUEL_EXPECTED_SOCKET??'';
 if(expectedSocket) assert.match(expectedSocket,/^wss:\/\/pour-duel-rooms\.[a-z0-9-]+\.workers\.dev$/);
 assert.equal(socket,expectedSocket,'Built socket must agree with the selected capability');
 if(expectedSocket){
   assert.match(d,/on one device or in a private online room/i);
   assert.match(html,/<summary>Private online rooms/);
   assert.match(html,/<summary>Can we play from different devices\?<\/summary><p>Yes\./);
   assert.doesNotMatch(html,/Online rooms \(not configured\)|Online server not configured|Online rooms are (?:not configured|disabled)|Not available in this build/i);
 }else{
   assert.doesNotMatch(html,/private room invitation|play online|online multiplayer/i);
   assert.match(html,/Online rooms are not configured in this build/i);
   assert.match(d,/one phone or tablet/i);
 }
 const title=html.match(/<title>([^<]+)<\/title>/)[1];
 assert.match(d,/fill the cup game/i);
 assert.match(d,/private turns/i);
 assert.match(d,/3, 5, 7 or 9 rounds/);
 assert.ok(d.length>=110&&d.length<=160);
 for(const [attr,key] of [['property','og:description'],['name','twitter:description']])assert.equal(html.match(new RegExp('<meta '+attr+'="'+key+'" content="([^"]+)"'))[1],d);
 for(const [attr,key] of [['property','og:title'],['name','twitter:title']])assert.equal(html.match(new RegExp('<meta '+attr+'="'+key+'" content="([^"]+)"'))[1],title);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const page=schema['@graph'].find(n=>n['@type']==='WebPage');
 const game=schema['@graph'].find(n=>Array.isArray(n['@type'])&&n['@type'].includes('VideoGame'));
 assert.equal(page.name,title);assert.equal(page.description,d);assert.equal(game.description,d);
 assert.ok(game.featureList.includes('Private pouring'));
 assert.equal(game.featureList.includes('Private two-device online rooms with an invite code'),Boolean(expectedSocket));
 assert.ok(game.featureList.includes('Selectable 3, 5, 7 or 9 round matches'));
 assert.ok(!game.aggregateRating);
});
test('six glass sprites are included in the built playable route',()=>{for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"])assert.ok(existsSync('dist/pour-duel/assets/glass-'+n+'.webp'));});

test('six bottle sprites are present in build',()=>{for(const n of ["slender","bulb","angular","teardrop","prism","flask"])assert.ok(existsSync('dist/pour-duel/assets/bottle-'+n+'.webp'));});

test('built site includes both generated artwork assets',()=>{for(const name of ['painted-paper','painted-crown'])assert.ok(existsSync('dist/pour-duel/assets/'+name+'.webp'));});

test('actual game sharing preview and schema point to a valid 1200x630 PNG',()=>{
 const image='https://shivammahajan.com/pour-duel/assets/pour-duel-og-1200x630.png';
 for(const [attr,key] of [['property','og:image'],['name','twitter:image']])assert.ok(html.includes('<meta '+attr+'="'+key+'" content="'+image+'">'));
 assert.ok(html.includes('Pour Duel two-player watercolor bottle and glass pouring game'));
 const png=readFileSync('dist'+new URL(image).pathname);assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);assert.ok(png.length<180000);const decoded=decodeSocialPng(png);assert.deepEqual([decoded.width,decoded.height],[1200,630]);
 const game=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(x=>Array.isArray(x['@type'])&&x['@type'].includes('VideoGame'));
 assert.equal(game.image,image);assert.equal(game.screenshot,image);assert.ok(!game.aggregateRating);
 assert.match(html,/<h1>Pour Duel — Fill the Cup Game for 2 Players<\/h1>/);
 assert.ok(html.search(/<h1\b/)<html.search(/<h2\b/));
 for(const asset of ['painted-paper.webp','bottle-slender.webp','glass-tapered.webp'])assert.ok(html.includes('rel="preload" as="image" href="/pour-duel/assets/'+asset+'"'));
});

 test('search title, page image, sitemap date and descriptive anchors agree',()=>{
 const title=process.env.POUR_DUEL_EXPECTED_SOCKET
   ? 'Fill the Cup Game for 2 Players Online | Pour Duel'
   : 'Fill the Cup Game for 2 Players | Pour Duel';
 assert.ok(html.includes('<title>'+title+'</title>'));
 for(const [attr,key] of [['property','og:title'],['name','twitter:title']])assert.ok(html.includes('<meta '+attr+'="'+key+'" content="'+title+'">'));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
 const page=schema['@graph'].find(x=>x['@type']==='WebPage'),game=schema['@graph'].find(x=>Array.isArray(x['@type'])&&x['@type'].includes('VideoGame'));
 assert.equal(page.name,title);assert.equal(page.description,game.description);assert.equal(page.primaryImageOfPage.url,game.image);
 assert.deepEqual(game['@type'],['VideoGame','WebApplication','SoftwareApplication']);assert.ok(!game.aggregateRating);
 const sitemap=readFileSync('dist/sitemap-0.xml','utf8'),entry=sitemap.match(/<url>\s*<loc>https:\/\/shivammahajan\.com\/water-pouring-game\/<\/loc>[\s\S]*?<\/url>/)?.[0];
 assert.ok(entry);assert.match(entry,/<lastmod>2026-12-17(?:T[^<]+)?<\/lastmod>/);
 for(const path of ['dist/index.html','dist/projects/index.html'])assert.match(readFileSync(path,'utf8'),/href="\/water-pouring-game\/"[^>]*>Pour Duel — 2-Player Fill the Cup Game<\/a>/);
 assert.ok(html.includes('Can we play without downloading an app or creating an account?'));
});
