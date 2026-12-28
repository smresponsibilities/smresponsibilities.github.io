import { extraIndexableDayCount, getDaySolution, getSolutionErrors, isIndexableDay } from '../src/utils/day-indexability.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { portfolioPerson, portfolioProfiles } from '../src/data/portfolio-person.mjs';
import path from 'node:path';

const distDir = path.resolve('dist');

if (!fs.existsSync(distDir)) {
  console.error('Error: dist directory does not exist. Run "npm run build" first.');
  process.exit(1);
}

function getAllFiles(dir, ext = '.html') {
  let results = [];
  const list = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of list) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results = results.concat(getAllFiles(fullPath, ext));
    } else if (entry.name.endsWith(ext)) {
      results.push(fullPath);
    }
  }
  return results;
}

const htmlFiles = getAllFiles(distDir, '.html');
console.log(`\n🔍 Auditing SEO for ${htmlFiles.length} generated HTML files...\n`);

function extractDescription(html) {
  const m = html.match(/<meta\s+name=["']description["']\s+content="([^"]+)"/i) ||
            html.match(/<meta\s+name=["']description["']\s+content='([^']+)'/i) ||
            html.match(/<meta\s+content="([^"]+)"\s+name=["']description["']/i) ||
            html.match(/<meta\s+content='([^']+)'\s+name=["']description["']/i);
  return m ? m[1] : null;
}

const linkRegex = /href=["'](\/[^"'#? ]*)["']/g;

const pagesByRoute = new Map();
const inlinks = new Map();

for (const file of htmlFiles) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  let route = '/' + rel.replace(/(?:^|\/)index\.html$/, '/').replace(/\.html$/, '');
  if (route === '//') route = '/';
  if (!route.endsWith('/') && !path.extname(route)) route += '/';

  const html = fs.readFileSync(file, 'utf8');
  pagesByRoute.set(route, { file, html, rel });
  if (!inlinks.has(route)) inlinks.set(route, new Set());
}

// 1. Audit Meta Descriptions
const shortDesc = [];
const longDesc = [];
const missingDesc = [];

for (const [route, { file, html }] of pagesByRoute.entries()) {
  // Ignore raw prototype files and redirect stubs
  if (html.includes('noindex') || route.includes('/casing-proto') || route.includes('/generation-device') || route.includes('/ticket-35-flat-threejs')) {
    continue;
  }

  const desc = extractDescription(html);
  if (!desc) {
    missingDesc.push({ route, file });
  } else {
    const len = desc.length;
    if (len < 110) {
      shortDesc.push({ route, len, desc });
    } else if (len > 160) {
      longDesc.push({ route, len, desc });
    }
  }
}

// 2. Audit Internal Inlinks (Orphan Detection)
// Build directed graph of internal links
for (const [route, { html }] of pagesByRoute.entries()) {
  let match;
  linkRegex.lastIndex = 0;
  while ((match = linkRegex.exec(html)) !== null) {
    let target = match[1];
    if (target.endsWith('.pdf') || target.endsWith('.png') || target.endsWith('.svg') || target.endsWith('.xml') || target.endsWith('.ico')) {
      continue;
    }
    if (!target.endsWith('/') && !path.extname(target)) target += '/';
    if (inlinks.has(target)) {
      inlinks.get(target).add(route);
    }
  }
}

// Crawl reachable pages from root '/'
const visited = new Set(['/']);
const queue = ['/'];

while (queue.length > 0) {
  const curr = queue.shift();
  const pageObj = pagesByRoute.get(curr);
  if (!pageObj) continue;

  let match;
  linkRegex.lastIndex = 0;
  while ((match = linkRegex.exec(pageObj.html)) !== null) {
    let target = match[1];
    if (target.endsWith('.pdf') || target.endsWith('.png') || target.endsWith('.svg') || target.endsWith('.xml') || target.endsWith('.ico')) {
      continue;
    }
    if (!target.endsWith('/') && !path.extname(target)) target += '/';
    if (pagesByRoute.has(target) && !visited.has(target)) {
      visited.add(target);
      queue.push(target);
    }
  }
}

// 3. Audit Sitemap URLs
const sitemapPath = path.join(distDir, 'sitemap-0.xml');
const sitemapOrphans = [];
const sitemapPaginated = [];

if (fs.existsSync(sitemapPath)) {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const locRegex = /<loc>(https?:\/\/[^<]+)<\/loc>/g;
  let locMatch;
  while ((locMatch = locRegex.exec(sitemapXml)) !== null) {
    const url = new URL(locMatch[1]);
    let pathname = url.pathname;
    if (!pathname.endsWith('/') && !path.extname(pathname)) pathname += '/';

    // Must be reachable from home
    if (!visited.has(pathname)) {
      sitemapOrphans.push(pathname);
    }

    // Must not be a paginated archive subpage (/2/, /3/ etc.)
    if (/\/blog\/archive\/[^\/]+\/\d+\/?$/.test(pathname)) {
      sitemapPaginated.push(pathname);
    }
  }
}

// Report Results
let hasErrors = false;

console.log('--- 1. Meta Description Audit ---');
if (missingDesc.length > 0) {
  hasErrors = true;
  console.error(`❌ Found ${missingDesc.length} pages missing meta descriptions:`);
  missingDesc.slice(0, 10).forEach(m => console.error(`   - ${m.route}`));
}
if (shortDesc.length > 0) {
  hasErrors = true;
  console.error(`❌ Found ${shortDesc.length} pages with meta description < 110 characters:`);
  shortDesc.slice(0, 10).forEach(s => console.error(`   - [${s.len} chars] ${s.route}: "${s.desc}"`));
}
if (longDesc.length > 0) {
  hasErrors = true;
  console.error(`❌ Found ${longDesc.length} pages with meta description > 160 characters:`);
  longDesc.slice(0, 10).forEach(l => console.error(`   - [${l.len} chars] ${l.route}: "${l.desc}"`));
}
if (!missingDesc.length && !shortDesc.length && !longDesc.length) {
  console.log(`✅ All ${pagesByRoute.size} pages have compliant meta descriptions (110–160 chars).`);
}

console.log('\n--- 2. Internal Link / Orphan Audit ---');
const publicOrphans = [];
for (const [route, { html }] of pagesByRoute.entries()) {
  if (html.includes('noindex') || route.includes('/casing-proto') || route.includes('/generation-device') || route.includes('/timelines') || route.includes('/404')) {
    continue;
  }
  if (!visited.has(route)) {
    publicOrphans.push(route);
  }
}
if (publicOrphans.length > 0) {
  hasErrors = true;
  console.error(`❌ Found ${publicOrphans.length} orphan pages unreachable from homepage:`);
  publicOrphans.slice(0, 15).forEach(o => console.error(`   - ${o}`));
} else {
  console.log(`✅ All public pages are reachable from homepage (0 orphan pages).`);
}

console.log('\n--- 3. Sitemap Audit ---');
const sitemapIndex = path.join(distDir, 'sitemap-index.xml');
const sitemapFallback = path.join(distDir, 'sitemap.xml');
if (fs.existsSync(sitemapIndex)) {
  fs.copyFileSync(sitemapIndex, sitemapFallback);
  console.log('✅ Synchronized sitemap.xml with sitemap-index.xml.');
}
if (sitemapOrphans.length > 0) {
  hasErrors = true;
  console.error(`❌ Found ${sitemapOrphans.length} unreachable URLs in sitemap-0.xml:`);
  sitemapOrphans.forEach(o => console.error(`   - ${o}`));
}
if (sitemapPaginated.length > 0) {
  hasErrors = true;
  console.error(`❌ Found ${sitemapPaginated.length} paginated subpages in sitemap-0.xml:`);
  sitemapPaginated.forEach(p => console.error(`   - ${p}`));
}
if (!sitemapOrphans.length && !sitemapPaginated.length) {
  console.log(`✅ Sitemap contains only valid, reachable canonical URLs (0 errors).`);
}

// Decorative branding must not become eligible snippet text.
const catalog = pagesByRoute.get('/projects/')?.html;
if (!catalog) {
  hasErrors = true;
  console.error('Missing project catalog');
} else {
  const branding = [...catalog.matchAll(/<span\b([^>]*)>\s*(?:DESIGNED & (?:amp;)?BUILT BY SHIVAM MAHAJAN|SHIVAM MAHAJAN)\s*<\/span>/gi)];
  for (const [, attrs] of branding) {
    if (!/\bdata-nosnippet\b/.test(attrs) || !/\baria-hidden=["']true["']/.test(attrs)) {
      hasErrors = true;
      console.error('Project catalog contains unprotected decorative branding');
    }
  }
}

const home = pagesByRoute.get('/')?.html ?? '';
const drawer = home.match(/<dialog\b[^>]*id=["']site-drawer["'][^>]*>[\s\S]*?<\/dialog>/i);
if (!drawer || drawer.index < home.indexOf('</footer>') || !/<div\b[^>]*class=["']drawer-body["'][^>]*data-nosnippet/.test(drawer[0])) {
  hasErrors = true;
  console.error('Homepage drawer must follow the footer and protect navigation copy from snippets');
}
if (!/<div\b[^>]*data-nosnippet[^>]*class=["']submission-snippet-content["']/.test(home)) {
  hasErrors = true;
  console.error('Roster submission snippet protection missing');
}

// Verify Clickless landing pages using distinct referring pages, not self-links.
const clicklessRoutes = ['/clickless/', '/clickless/install/', '/clickless/warpd-alternative-for-windows/', '/clickless/mouseless-alternative/', '/clickless/how-to-control-mouse-with-keyboard-on-windows/'];
for (const route of clicklessRoutes) {
  const html = pagesByRoute.get(route)?.html ?? '';
  const canonical = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i)?.[1];
  const sources = [...pagesByRoute].filter(([source, page]) => source !== route && [...page.html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)].some(([, href]) => href.split(/[?#]/)[0] === route));
  if (canonical !== 'https://shivammahajan.com' + route || /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html) || sources.length < 2 || !fs.existsSync(sitemapPath) || !fs.readFileSync(sitemapPath, 'utf8').includes('<loc>https://shivammahajan.com' + route + '</loc>')) {
    hasErrors = true;
    console.error('Clickless canonical, indexability, sitemap or inbound-link check failed:', route, sources.length);
  }
}


// 4. All-page drawer order, snippet boundaries and main-content cleanliness.
function plainText(html) {
  return html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;|&#39;|&apos;/gi, '"').replace(/\s+/g, ' ').trim();
}
function canonicalOf(html) {
  return html.match(/<link\b(?=[^>]*\brel=["']canonical["'])(?=[^>]*\bhref=["']([^"']+)["'])[^>]*>/i)?.[1] ?? null;
}
function metaContent(html, name) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const tag = tags.find(value => value.match(/\bname=["']([^"']+)["']/i)?.[1] === name);
  return tag?.match(/\bcontent=["']([^"']*)["']/i)?.[1] ?? '';
}
const layoutAuditRoutes = [...pagesByRoute].filter(([route]) => route === '/' || /^\/(?:projects|blog)\/.*$/.test(route));
for (const [route, { html }] of layoutAuditRoutes) {
  const mainAt = html.indexOf('<main');
  const drawerAt = html.indexOf('id="site-drawer"');
  const drawerTag = html.match(/<dialog\b[^>]*id=["']site-drawer["'][^>]*>/i)?.[0] ?? '';
  if (route.startsWith('/blog/')) {
    const footerAt = html.lastIndexOf('</footer>');
    const protectedBanner = id => (html.match(new RegExp(`<div\\b(?=[^>]*\\bid=["']${id}["'])(?=[^>]*\\sdata-nosnippet(?:[\\s=>]|$))[^>]*>`, 'i')) ?? []).length > 0;
    if (footerAt < mainAt || footerAt > drawerAt || !/<div\b(?=[^>]*\bclass=["']drawer-body["'])(?=[^>]*\sdata-nosnippet(?:[\s=>]|$))[^>]*>/i.test(html) ||
        !protectedBanner('banner-resume') || !protectedBanner('banner-pokemon')) {
      hasErrors = true;
      console.error('Blog drawer and protected banner copy must follow the footer:', route);
    }
  }
  if (mainAt < 0 || drawerAt < 0 || mainAt > drawerAt || !/\bdata-nosnippet\b/.test(drawerTag)) {
    hasErrors = true;
    console.error('Drawer must follow main content and be snippet-protected:', route);
  }
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
  const firstHundred = plainText(main).split(/\s+/).slice(0, 100).join(' ');
  if (/Portfolio & Knowledge Index|Core Pages|Quick Actions/i.test(firstHundred)) {
    hasErrors = true;
    console.error('Navigation drawer boilerplate leaked into first 100 main-content words:', route);
  }
}

// 5. Project-card text after snippet-only and decorative content is removed.
const catalogHtml = pagesByRoute.get('/projects/')?.html ?? '';
const visibleCatalog = catalogHtml.replace(/<([a-z][\w:-]*)\b(?=[^>]*(?:data-nosnippet|aria-hidden=["']true["']))[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const printedMeta = [...catalogHtml.matchAll(/<p\b[^>]*class=["'][^"']*\bprinted-meta\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/gi)]
  .map(([, inner]) => inner.replace(/<([a-z][\w:-]*)\b(?=[^>]*(?:data-nosnippet|aria-hidden=["']true["']))[^>]*>[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' '));
if (!catalogHtml || /DESIGNED\s*&\s*BUILT BY/i.test(visibleCatalog) ||
    printedMeta.some(value => /SHIVAM MAHAJAN/i.test(value)) ||
    /[a-z](SHIVAM MAHAJAN)/i.test(visibleCatalog)) {
  hasErrors = true;
  console.error('Project catalog decorative branding or concatenated author text remains visible to snippets.');
}

// Check built HTML, not only the project grid. Google supports data-nosnippet on
// div/span/section; aria-hidden alone does not remove a string from snippets.
const decoration = /DESIGNED\s*&\s*BUILT BY|SHIVAM\s+MAHAJAN\s*INDEPENDENT\s+DEVELOPER/i;
const voidElements = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
function snippetText(html) {
  const stack = [];
  let nonSnippet = 0;
  const text = [];
  const tokens = /<!--[\s\S]*?-->|<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>|<\/?([a-z][\w:-]*)(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/gi;
  for (const [token, excluded, tagName] of html.matchAll(tokens)) {
    if (excluded || token.startsWith('<!--')) continue;
    if (!tagName) {
      if (nonSnippet === 0) text.push(token);
      continue;
    }
    const tag = tagName.toLowerCase();
    if (token.startsWith('</')) {
      const index = stack.findLastIndex(entry => entry.tag === tag);
      if (index !== -1) {
        for (const entry of stack.splice(index)) nonSnippet -= Number(entry.protectedCopy);
      }
    } else if (!voidElements.has(tag) && !token.endsWith('/>')) {
      const attrs = token.replace(/"[^"]*"|'[^']*'/g, '');
      const protectedCopy = /^(div|span|section)$/.test(tag) && /\sdata-nosnippet(?:[\s=>]|$)/i.test(attrs);
      stack.push({ tag, protectedCopy });
      nonSnippet += Number(protectedCopy);
    }
  }
  return text.join(' ').replace(/&(?:amp|#38);/gi, '&').replace(/&(?:nbsp|#160);/gi, ' ');
}
for (const [route, { html }] of pagesByRoute) {
  if (decoration.test(snippetText(html))) {
    hasErrors = true;
    console.error('Unprotected decorative branding in built HTML:', route);
  }
}

// 6. Productivity Caller title/H1 intent separation across all three routes.
const productivityRoutes = ['/projects/productivity-caller/', '/productivity-caller-simulator/', '/projects/productivity-caller-vs-alternatives/'];
const intentDocs = productivityRoutes.map(route => {
  const html = pagesByRoute.get(route)?.html ?? '';
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '';
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '';
  return { route, html, title: plainText(title).toLowerCase(), h1: plainText(h1).toLowerCase() };
});
const words = value => new Set(value.split(/[^a-z0-9]+/).filter(Boolean));
const jaccard = (a, b) => {
  const A = words(a), B = words(b), union = new Set([...A, ...B]);
  return union.size ? [...A].filter(word => B.has(word)).length / union.size : 1;
};
for (const doc of intentDocs) {
  if (!doc.html || !doc.title || !doc.h1 || (doc.route === productivityRoutes[0] && /ai task/i.test(doc.title + ' ' + doc.h1))) {
    hasErrors = true;
    console.error('Productivity Caller route missing title/H1 or contains retired AI Task positioning:', doc.route);
  }
}
for (let i = 0; i < intentDocs.length; i++) for (let j = i + 1; j < intentDocs.length; j++) {
  const overlap = jaccard(intentDocs[i].title + ' ' + intentDocs[i].h1, intentDocs[j].title + ' ' + intentDocs[j].h1);
  if (overlap >= 0.5) {
    hasErrors = true;
    console.error('Productivity Caller route intent overlap must be < 0.5:', intentDocs[i].route, intentDocs[j].route, overlap.toFixed(3));
  }
}

// 7. Sitemap uniqueness and canonical completeness.
const sitemapXmlAudit = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
const sitemapLocsAudit = [...sitemapXmlAudit.matchAll(/<loc>(https?:\/\/[^<]+)<\/loc>/g)].map(([, loc]) => loc.trim());
const duplicateLocs = sitemapLocsAudit.filter((loc, index) => sitemapLocsAudit.indexOf(loc) !== index);
if (duplicateLocs.length) {
  hasErrors = true;
  console.error('Duplicate sitemap <loc> entries:', [...new Set(duplicateLocs)]);
}
const sitemapSetAudit = new Set(sitemapLocsAudit);
if (sitemapLocsAudit.length === 0 || sitemapLocsAudit.length >= 200) {
  hasErrors = true;
  console.error('Expected a focused sitemap of 1–199 URLs:', sitemapLocsAudit.length);
}
for (const loc of sitemapSetAudit) {
  const entry = pagesByRoute.get(new URL(loc).pathname);
  if (entry && /\bnoindex\b/i.test(metaContent(entry.html, 'robots') ?? '')) {
    hasErrors = true;
    console.error('Noindexed route in sitemap:', loc);
  }
}

for (const [route, { html }] of pagesByRoute) {
  if (/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) continue;
  const canonical = canonicalOf(html);
  if (!canonical) continue;
  try {
    const url = new URL(canonical);
    if (url.origin === 'https://shivammahajan.com' && !sitemapSetAudit.has(url.href)) {
      hasErrors = true;
      console.error('Indexable internal canonical is missing from sitemap:', route, url.href);
    }
  } catch {}
}

// 8. Clickless live generated HTML, canonical, indexability and inbound links.
for (const route of clicklessRoutes) {
  const html = pagesByRoute.get(route)?.html ?? '';
  const canonical = canonicalOf(html), robots = metaContent(html, 'robots');
  const referringPages = inlinks.get(route) ?? new Set();
  const count = sitemapLocsAudit.filter(loc => loc === 'https://shivammahajan.com' + route).length;
  if (!html || canonical !== 'https://shivammahajan.com' + route ||
      !/index\s*,\s*follow/i.test(robots) || count !== 1 || referringPages.size < 2) {
    hasErrors = true;
    console.error('Clickless generated-page acceptance failed:', route, { canonical, robots, sitemapCount: count, referringPages: referringPages.size });
  }
}

// 9. Pour Duel truthfulness against the configured socket endpoint.
const pourDuelHtml = pagesByRoute.get('/water-pouring-game/')?.html ?? '';
const pourSocket = pourDuelHtml.match(/<meta\b[^>]*name=["']pour-duel-socket["'][^>]*content=["']([^"']*)["'][^>]*>/i)?.[1]?.trim() ?? '';
const pourDescription = extractDescription(pourDuelHtml) ?? '';
if (!pourDuelHtml || /Hold the painting/i.test(pourDuelHtml) || (!pourSocket && /online/i.test(pourDescription))) {
  hasErrors = true;
  console.error('Pour Duel metadata/copy contradicts its configured socket endpoint.');
}

// 10. Keep the portfolio copy and structured data aligned with verified behavior.
function hasFaqPage(value) {
  if (Array.isArray(value)) return value.some(hasFaqPage);
  if (!value || typeof value !== 'object') return false;
  const types = Array.isArray(value['@type']) ? value['@type'] : [value['@type']];
  return types.some(type => typeof type === 'string' && /(?:^|[/#])FAQPage$/.test(type)) ||
    Object.values(value).some(hasFaqPage);
}
const staleCopy = /Comparison Matrix\s*\/\s*AEO|according to the project resume|Postie GitHub|I['’]d check first launch|Zero-JS default|lexical tokenizer|multi-gigabyte Electron|continuously hosted on GitHub Pages/i;
for (const [route,{ html }] of pagesByRoute) {
  const match = plainText(html).match(staleCopy);
  if (match) {
    hasErrors = true;
    console.error('Unverified portfolio copy in generated HTML:', route, match[0]);
  }
  for (const [, body] of html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    let containsFaq = false;
    try {
      containsFaq = hasFaqPage(JSON.parse(body));
    } catch {
      // A malformed JSON-LD block must not hide stale FAQ markup either.
      containsFaq = /"@type"\s*:\s*(?:"(?:https?:\/\/schema\.org\/)?FAQPage"|\[[^\]]*"FAQPage")/.test(body);
    }
    if (containsFaq) {
      hasErrors = true;
      console.error('Retired FAQPage JSON-LD in generated HTML:', route);
    }
  }
}
for (const route of ['/projects/productivity-caller/', '/projects/productivity-caller-vs-alternatives/', '/productivity-caller-simulator/']) {
  if (/\b(?:80\s*\+\s*(?:regex|forms|formats|temporal)|55\s+compiled\s+regex)\b/i.test(pagesByRoute.get(route)?.html ?? '')) {
    hasErrors = true;
    console.error('Unverified parser count in generated HTML:', route);
  }
}
const requiredLinks = {
  '/404/': ['/games/', '/tools/'],
  '/projects/postie/': ['/postie/'],
  '/projects/productivity-caller/': ['/productivity-caller-simulator/'],
  '/projects/productivity-caller-vs-alternatives/': ['/productivity-caller-simulator/'],
  '/projects/clickless/': clicklessRoutes,
};
for (const [route, links] of Object.entries(requiredLinks)) {
  const html = pagesByRoute.get(route)?.html ?? '';
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? '';
  for (const href of links) {
    if (!main.includes('href="' + href + '"')) {
      hasErrors = true;
      console.error('Missing page-content link:', route, href);
    }
  }
}
const dexCase = pagesByRoute.get('/projects/sm-dex/')?.html ?? '';
const projectCatalog = pagesByRoute.get('/projects/')?.html ?? '';
const configuredPour = /^wss:\/\/pour-duel-rooms\.[a-z0-9-]+\.workers\.dev$/.test(pourSocket);
if (!dexCase || /425\s*\+/.test(dexCase) ||
    projectCatalog.includes('Play on one shared device or in a private two-device room.') !== configuredPour ||
    (!configuredPour && !projectCatalog.includes('Play on one shared device.'))) {
  hasErrors = true;
  console.error('SM’S DEX test-claim or project catalog Pour Duel capability regression.');
}

// 11. SEO-06B: compare generated behavior, not just source literals.
function checkFinalPolish(condition, message) {
  if (!condition) {
    hasErrors = true;
    console.error('SEO-06B:', message);
  }
}
function generated(route) { return pagesByRoute.get(route)?.html ?? ''; }
function nodesOfType(html, type) {
  const found = [];
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if ([node['@type']].flat().includes(type)) found.push(node);
    Object.values(node).forEach(walk);
  }
  for (const [, body] of html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { walk(JSON.parse(body)); }
    catch { checkFinalPolish(false, `Unparseable JSON-LD while checking ${type}`); }
  }
  return found;
}
const siteOrigin = 'https://shivammahajan.com';
const monthlyRoutes = [...pagesByRoute.keys()].filter(route => /^\/blog\/month\/[^/]+\/$/.test(route));
checkFinalPolish(sitemapSetAudit.size === 104 + extraIndexableDayCount() && sitemapSetAudit.has(siteOrigin + '/blog/flight-departure-local-time-to-utc/'), 'expected legacy URLs, the flight UTC article, and valid non-milestone solutions');
checkFinalPolish(monthlyRoutes.length === 44 && monthlyRoutes.every(route => {
  const html = generated(route);
  return /\bnoindex\s*,\s*follow\b/i.test(metaContent(html, 'robots')) &&
    !sitemapSetAudit.has(siteOrigin + route);
}), 'all 44 month archives must remain live, noindex/follow and absent from sitemap');
const sitemapPaths = [...sitemapSetAudit].map(url => new URL(url).pathname);
checkFinalPolish(sitemapPaths.filter(route => /^\/blog\/day-\d+\/$/.test(route)).length === 36 + extraIndexableDayCount() &&
  sitemapPaths.filter(route => /^\/blog\/archive\/\d+-\d+\/$/.test(route)).length === 13 &&
  ['/blog/milestones/', '/blog/timeline/'].every(route => sitemapPaths.includes(route)) &&
  sitemapPaths.every(route => !route.startsWith('/blog/month/')),
'milestones, chapters and timeline must stay in the sitemap; monthly browse routes must stay out');


const sitemapDates = new Map([...sitemapXmlAudit.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, record]) => {
  return [record.match(/<loc>([^<]+)<\/loc>/)?.[1], record.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1]?.slice(0, 10)];
}));
for (const issue of getSolutionErrors()) checkFinalPolish(false, 'Day solution: ' + issue);
for (const [route, {html}] of pagesByRoute) {
  const match = /^\/blog\/day-(\d+)\/$/.exec(route);
  if (!match) continue;
  const day = Number(match[1]), url = siteOrigin + route, solution = getDaySolution(day);
  checkFinalPolish(sitemapSetAudit.has(url) === isIndexableDay(day), 'Day sitemap mismatch: ' + route);
  checkFinalPolish(/\bnoindex\b/i.test(metaContent(html, 'robots')) === !isIndexableDay(day), 'Day robots mismatch: ' + route);
  const nodes = nodesOfType(html, 'SoftwareSourceCode');
  if (!solution) {
    checkFinalPolish(nodes.length === 0 && !/<code\b[^>]*\bdata-solution-code(?:\s|=|>)/.test(html), 'Unreviewed solution leaked: ' + route);
    continue;
  }
  const titleText = plainText(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
  const description = plainText(extractDescription(html) ?? '');
  checkFinalPolish(titleText.length > 0 && titleText.length <= 60 && description.length > 0 && description.length <= 155,
    'Solution title or description out of bounds: ' + route);
  checkFinalPolish(sitemapDates.get(url) === solution.updatedAt, 'Solution lastmod mismatch: ' + route);
  checkFinalPolish(nodes.length === 1 && nodes[0].programmingLanguage === 'Python' &&
    nodes[0].dateModified === solution.updatedAt, 'Missing or invalid solution code schema: ' + route);
  for (const heading of ['Problem in Plain English', 'Approach', 'Complexity & Gotcha', 'Worked Example', 'Python Solution']) {
    checkFinalPolish([...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].some(([, body]) =>
      plainText(body).replace(/&amp;/g, '&') === heading), 'Missing solution heading ' + heading + ': ' + route);
  }
  checkFinalPolish(/<code\b[^>]*\bdata-solution-code(?:\s|=|>)/.test(html) &&
    /<button\b[^>]*\bdata-nosnippet(?=\s|=|>)[^>]*>Copy Python code/.test(html),
  'Missing visible code or copy-button snippet exclusion: ' + route);
}

const projectItems = nodesOfType(projectCatalog, 'ItemList').flatMap(node => node.itemListElement ?? []);
const itemTargets = new Set(projectItems.map(item => item.url));
checkFinalPolish(projectItems.length === 18 && itemTargets.size === 18 &&
  projectItems.every((item, idx) => item.position === idx + 1 && sitemapSetAudit.has(item.url) &&
    canonicalOf(generated(new URL(item.url).pathname)) === item.url) &&
  ['/water-pouring-game/', '/bouquet/', '/postie/', '/flight-sun-tracker/', '/wordle-simulator/'].every(route => itemTargets.has(siteOrigin + route)),
'project catalog must have 18 ordered, unique, canonical on-domain targets');
checkFinalPolish(!/href=["'](?:https:\/\/smresponsibilities\.github\.io)?\/(?:FEETODOWEBSITE|Gamehub|Wordle)\//i.test(projectCatalog) &&
  ['/projects/taskflow/', '/projects/python-game-arcade/', '/wordle-simulator/'].every(route => projectCatalog.includes('href="' + route + '"')),
'project catalog must link directly to legacy project destinations');
const milestone = generated('/blog/day-1200/');
checkFinalPolish(/Day 1200[^<]*1,970 LeetCode Questions/i.test(milestone.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0] ?? '') &&
  !/\bLeetCode 1200\b/i.test(milestone), 'Day 1200 must use its milestone title; editorial text is not a problem');
const clicklessLanding = generated('/clickless/');
const clicklessH1 = clicklessLanding.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? '';
checkFinalPolish(clicklessH1.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() === 'Control your mouse with your keyboard.' &&
  /<[^>]*\bclass=["'][^"']*\bworkspace\b[^"']*["'][^>]*\bdata-nosnippet(?:\s|=|>)/i.test(clicklessLanding),
'Clickless textual H1 or workspace snippet guard regressed');
checkFinalPolish(/<[^>]*\bid=["']inspect-modal["'][^>]*\bdata-nosnippet(?:\s|=|>)/i.test(generated('/wordle-simulator/')) &&
  !generated('/projects/wordle/').includes('$O(1)$') &&
  /<code\b[^>]*>O\(1\)<\/code>/.test(generated('/projects/wordle/')),
'Wordle inspector snippet guard or complexity markup regressed');

const probability = generated('/blog/candy-elimination-probability/');
const probabilitySocial = siteOrigin + '/candy-elimination-game/assets/og-gem-bluff.png';
const probabilityNode = nodesOfType(probability, 'BlogPosting').find(node =>
  node.datePublished === '2026-12-17' &&
  JSON.stringify(node.image ?? null).includes(probabilitySocial));
checkFinalPolish(probability.includes(`property="og:image" content="${probabilitySocial}"`) &&
  metaContent(probability, 'twitter:image') === probabilitySocial && probabilityNode,
'probability article needs verified publication date and its own game image');

const llmsRoutes = ['/games/', '/tools/', '/candy-elimination-game/', '/water-pouring-game/', '/bouquet/', '/postie/',
  '/flight-sun-tracker/', '/clickless/', '/wordle-simulator/', '/productivity-caller-simulator/',
  '/linkedin-business-card-animation/', '/blog/candy-elimination-probability/'];
for (const filename of ['llms.txt', 'llms-full.txt']) {
  const txt = fs.readFileSync(path.join(distDir, filename), 'utf8');
  checkFinalPolish(llmsRoutes.every(route => txt.includes(siteOrigin + route + ')')) &&
    !/\b(?:425|2,600|1,250)\+|https?:\/\/smresponsibilities\.github\.io(?:\/|\b)|\.vercel\.app\b/.test(txt),
  `${filename} must link to current tools and games without retired claims`);
}
for (const route of ['/', '/resume/', '/blog/', '/blog/best-way-to-validate-data-pipeline/', '/blog/shivam-mahajan-software-developer/']) {
  checkFinalPolish(!/href=["'](?:https:\/\/shivammahajan\.com)?\/blog\/best-backend-and-data-engineer-in-bengaluru\//i.test(generated(route)),
  `${route} still points to the excluded hiring hub`);
}

// Canonical identity checks: inspect every JSON-LD script and nested node.
for (const route of ['/', '/resume/', '/blog/shivam-mahajan/', '/projects/quizdeck/']) {
  const html = generated(route);
  const persons = nodesOfType(html, 'Person');
  checkFinalPolish(persons.length === 1, route + ': exactly one Person across all JSON-LD scripts');
  if (persons.length === 1) {
    try { assert.deepStrictEqual(persons[0], portfolioPerson); }
    catch { checkFinalPolish(false, route + ': Person differs from canonical identity'); }
  }
  const ldScripts = [...html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  checkFinalPolish(ldScripts.length > 0 && ldScripts.every(([, json]) =>
    !/User:Shivammahajan0|wikimedia|worksFor/.test(json)), route + ': stale identity claim');
  checkFinalPolish(canonicalOf(html) === siteOrigin + route, route + ': self canonical');
  if (route !== '/projects/quizdeck/') {
    const profiles = nodesOfType(html, 'ProfilePage');
    checkFinalPolish(profiles.length === 1 && profiles[0].mainEntity?.['@id'] === portfolioPerson['@id'],
      route + ': ProfilePage mainEntity');
  }
  if (route === '/blog/shivam-mahajan/') {
    const section = html.match(/<section\b[^>]*aria-labelledby=["']public-profiles["'][^>]*>([\s\S]*?)<\/section>/i)?.[1] ?? '';
    checkFinalPolish(portfolioProfiles.every(({ url }) => section.includes('href="' + url + '"')),
      'public profile links must match canonical sameAs');
  }
}

if (!hasErrors) console.log('SEO: baseline plus validated solutions; 44 browsable noindex months; canonical catalog, milestone, snippets, editorial image, and AI-reference links verified.');

if (hasErrors) {
  console.error('\n🚨 SEO audit failed! Fix errors above.\n');
  process.exit(1);
} else {
  console.log('\n🎉 SEO audit passed successfully!\n');
}
