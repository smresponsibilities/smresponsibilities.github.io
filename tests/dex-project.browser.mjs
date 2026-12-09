import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';

test('approved DEX screenshot is local, branded and exclusive to the DEX card', async () => {
  const root = path.resolve('dist');
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    let file = path.resolve(root, '.' + pathname);
    if (pathname.endsWith('/')) file = path.join(file, 'index.html');
    if (!file.startsWith(root + path.sep) || !existsSync(file)) {
      res.writeHead(404).end(); return;
    }
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2' }[path.extname(file)] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type }).end(readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true });
    mkdirSync('.scratch/dex-project', { recursive: true });
    for (const route of ['/', '/projects/']) {
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce' });
        await page.route('**/*', r => new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort());
        const response = await page.goto('http://127.0.0.1:' + server.address().port + route, { waitUntil: 'domcontentloaded' });
        assert.equal(response?.status(), 200, route);
        if (route === '/') await page.locator('#page-loader').waitFor({ state: 'detached' });
        const card = page.locator('.printed-project').filter({ has: page.locator('.dex-preview') });
        assert.equal(await card.count(), 1, route);
        assert.equal(await card.getAttribute('data-project-name'), "SM'S DEX");
        assert.equal(await page.locator('.printed-project .dex-preview').count(), 1);
        const image = card.locator('.dex-preview > img');
        await card.scrollIntoViewIfNeeded();
        await image.evaluate(img => img.decode());
        const details = await image.evaluate(img => ({ width: img.naturalWidth, height: img.naturalHeight, src: img.currentSrc, alt: img.alt, box: img.getBoundingClientRect().width }));
        assert.ok(details.width > 0 && details.height > 0);
        assert.ok(details.src.includes('/_astro/') && details.src.includes('.webp'));
        assert.match(details.alt, /Pokédex/);
        const raw = readFileSync(path.join(root, route === '/' ? 'index.html' : 'projects/index.html'), 'utf8');
        const originalImage = raw.match(/<img\b[^>]*\balt="[^"]*Kanto Pokédex[^"]*"[^>]*>/)?.[0];
        assert.ok(originalImage && /\bloading="lazy"/.test(originalImage), 'SSR screenshot must start lazy');
        const mode = await image.getAttribute('loading');
        assert.ok(mode === 'lazy' || (mode === 'eager' && ['loading', 'ready'].includes(await card.getAttribute('data-card-assets'))), 'unexpected runtime loading mode: ' + mode);
        assert.ok(Number(await image.getAttribute('width')) > 0);
        assert.ok(Number(await image.getAttribute('height')) > 0);
        assert.ok((await image.getAttribute('srcset')).split(',').length >= 3);
        assert.equal(await image.evaluate(img => img.closest('[aria-hidden="true"]') === null), true);
        const bytes = readFileSync(path.join(root, new URL(details.src).pathname)).length;
        assert.ok(bytes <= 60_000, 'DEX screenshot exceeds transfer budget: ' + bytes);
        assert.ok(await image.isVisible());
        assert.ok(details.box > 100 && details.box <= width);
        const logo = card.locator('.dex-preview figcaption img');
        await logo.evaluate(img => img.decode());
        assert.equal(await logo.getAttribute('src'), '/favicon-sm-complete.svg');
        const allCards = page.locator('.printed-project');
        assert.equal(await allCards.count(), route === '/' ? 7 : 15, route);
        const badLabels = await allCards.locator('.printed-details a, .printed-details button').evaluateAll(links => links.map(a => a.textContent || '').filter(label => /[↗→←↑↓↘➜➔➡]/u.test(label)));
        assert.deepEqual(badLabels, [], 'project actions must not contain arrow glyphs');
        if (width === 390) {
          const columns = await allCards.locator('.printed-body').evaluateAll(bodies => bodies.map(e => getComputedStyle(e).gridTemplateColumns.split(' ').length));
          assert.ok(columns.every(n => n === 1), 'all mobile project cards must stack');
        }
        await card.screenshot({ path: '.scratch/dex-project/' + (route === '/' ? 'home' : 'projects') + '-' + width + '.png' });
        await page.close();
      }
    }
  } finally {
    await browser?.close();
    await new Promise(resolve => server.close(resolve));
  }
});
