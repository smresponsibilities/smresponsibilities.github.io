import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { imageDimensions } from '../src/utils/seo-head.mjs';
import { assertSocialJpeg } from './check-social-jpeg.mjs';
import { decodeSocialPng } from './optimize-pour-duel-og.mjs';

const origin='https://shivammahajan.com';
const read=path=>readFileSync(path,'utf8');
const gemDir='dist/candy-elimination-game';
const gem=read(gemDir+'/index.html');
const pour=read('dist/water-pouring-game/index.html');
const story=read('dist/blog/candy-elimination-probability/index.html');
const title='Candy Elimination Strategy &amp; Math: How Many Gems One Call Clears';
assert.ok(story.includes('<title>'+title+'</title>'));
assert.match(story,/<h1[^>]*>Candy Elimination Strategy &amp; Math: How Many Gems One Call Clears<\/h1>/);
assert.match(story,/<a href="\/games\/">/);
assert.match(story,/12\.00/);
assert.match(story,/11\.14/);

function tagFor(html,selector){
 const hits=[...html.matchAll(/<[a-z][^>]*>/gi)].map(m=>m[0]).filter(tag=>tag.includes(selector));
 assert.equal(hits.length,1,'Expected one tag for '+selector);
 return hits[0];
}
const shield=(html,selector)=>assert.match(tagFor(html,selector),/\bdata-nosnippet\b/);
const visible=(html,selector)=>assert.doesNotMatch(tagFor(html,selector),/\bdata-nosnippet\b/);
shield(gem,'class="setup-controls"');
visible(gem,'id="rules-heading"');
visible(gem,'aria-labelledby="rules-heading"');
assert.match(gem,/<summary>Do I need to download Gem Bluff\?<\/summary>\s*<p>No\. Open the Color Divider Challenge/);
assert.match(gem,/name="description" content="[^"]*color divider challenge with no download/i);
assert.match(gem,/name="gem-bluff-worker" content="wss:\/\/gem-bluff-rooms\.peetal\.workers\.dev"/);
assert.match(gem,/rel="preconnect" href="https:\/\/gem-bluff-rooms\.peetal\.workers\.dev"/);

for(const id of ['online-lobby','match-settings','vessel-settings','play']) shield(pour,'id="'+id+'"');
for(const id of ['how-to-play','questions']) visible(pour,'id="'+id+'"');
assert.doesNotMatch(pour,/Local drawn rounds are replayed; local games replay drawn rounds/);
const configured=Boolean(process.env.POUR_DUEL_EXPECTED_SOCKET);
const pourTitle='Fill the Cup Game for 2 Players'+(configured?' Online':'')+' | Pour Duel';
for(const key of ['og:title','twitter:title']) assert.ok(tagFor(pour,'="'+key+'"').includes('content="'+pourTitle+'"'));
assert.ok(pour.includes('<title>'+pourTitle+'</title>'));
assert.match(pour,configured ? /Pass one device or invite a friend to a private online room on a second device/ : /for free local pass-and-play/);
if (!configured) assert.doesNotMatch(pour,/Online draws count as completed rounds|online, choose 1,000/i);

const gemSource=readdirSync(gemDir).filter(name=>/\.(?:html|css|mjs)$/.test(name)).map(name=>read(gemDir+'/'+name)).join('\n');
const actual=new Set(readdirSync(gemDir+'/assets'));
const runtimeFiles=new Set([...gemSource.matchAll(/assets\/([a-z0-9.-]+\.(?:png|webp|woff2))/gi)].map(m=>m[1]));
for(const file of actual){
 assert.ok(!/\.ttf$/i.test(file),'No shipping TTF: '+file);
 assert.ok(!/\.png$/i.test(file)||file==='og-gem-bluff.png','PNG only for the social preview: '+file);
 if (/-OFL\.txt$/.test(file)) assert.ok(actual.has(file.replace('-OFL.txt','.woff2')),'Font license retained: '+file);
 else assert.ok(runtimeFiles.has(file),'Unused Gem Bluff runtime asset: '+file);
}
for(const file of runtimeFiles) assert.ok(actual.has(file),'Missing referenced Gem Bluff asset: '+file);
for(const file of ['manrope','instrument-serif','atkinson-hyperlegible-next','bricolage-grotesque']) {
 const bytes=readFileSync(gemDir+'/assets/'+file+'.woff2');
 assert.equal(bytes.toString('ascii',0,4),'wOF2');
 assert.ok(existsSync(gemDir+'/assets/'+file+'-OFL.txt'));
}
for(const file of ['gem-blue','gem-green','gem-orange','gem-purple','gem-red','gem-yellow','sealed-cover']){
 const bytes=readFileSync(gemDir+'/assets/'+file+'.webp');
 assert.deepEqual(imageDimensions(bytes),file==='sealed-cover'?[112,162]:[160,136]);
}
assert.ok(readFileSync(gemDir+'/assets/sealed-cover.webp').length<32000,'UI cover budget');

for(const [html,path] of [[gem,gemDir+'/assets/og-gem-bluff.png'],[pour,'dist/pour-duel/assets/pour-duel-og-1200x630.png']]){
 assert.ok(tagFor(html,'property="og:image"').includes(origin+path.slice(4)));
 const bytes=readFileSync(path);
 assert.ok(bytes.length<250000,path+' OG budget');
 const {width,height}=decodeSocialPng(bytes);
 assert.deepEqual([width,height],[1200,630]);
}

const clicklessPath='/clickless/og-keyboard-grid-1200x630.jpg';
assertSocialJpeg(readFileSync('dist'+clicklessPath),'Clickless grid sharing card');
for(const path of ['', 'install/', 'how-to-control-mouse-with-keyboard-on-windows/','mouseless-alternative/','warpd-alternative-for-windows/']){
 const html=read('dist/clickless/'+path+'index.html');
 for(const key of ['og:image','twitter:image']) assert.ok(tagFor(html,'="'+key+'"').includes(origin+clicklessPath));
 assert.ok(tagFor(html,'name="twitter:card"').includes('content="summary_large_image"'));
 assert.ok(tagFor(html,'property="og:image:width"').includes('content="1200"'));
 assert.ok(tagFor(html,'property="og:image:height"').includes('content="630"'));
 assert.ok(tagFor(html,'property="og:image:alt"').includes('letter-key grid over a simulated desktop'));
 if(path.startsWith('how-to-control')){
  const nodes=[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  const article=nodes.find(n=>n['@type']==='Article');
  assert.equal(article.image,origin+clicklessPath);
  assert.equal(article.mainEntityOfPage['@id'],origin+'/clickless/'+path);
  assert.ok(nodes.some(n=>n['@type']==='BreadcrumbList'));
 }
}
console.log('SEO-05: verified indexable game guides, qualified Pour Duel titles, no unused Gem assets, and real social previews under 250 KB.');
