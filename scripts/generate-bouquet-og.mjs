import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const root = resolve('public');
const output = resolve(root, 'bouquet/og-bouquet-1200x630.jpg');
const mime = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://127.0.0.1');
    const rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
    const file = resolve(root, rel.endsWith('/') ? rel + 'index.html' : rel);
    if (!file.startsWith(root + sep)) throw new Error('Outside public');
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] ?? 'application/octet-stream' });
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((listen, reject) => server.once('error', reject).listen(0, '127.0.0.1', listen));
const url = 'http://127.0.0.1:' + server.address().port + '/bouquet/';
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
  const font = (await readFile(resolve(root, 'bouquet/fonts/cormorant-garamond-latin-500-normal.woff2'))).toString('base64');
  async function render() {
    const ctx = await browser.newContext({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce', acceptDownloads: true });
    try {
      await ctx.route('**/*', route => new URL(route.request().url()).origin === new URL(url).origin ? route.continue() : route.abort());
      const editor = await ctx.newPage();
      const errors = [];
      editor.on('pageerror', error => errors.push(error.message));
      editor.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      editor.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
      await editor.goto(url);
      await editor.waitForFunction(() => document.querySelector('#kind button[data-asset-type="stem"]')).catch(error => { throw new Error('Bouquet editor did not initialize: '+errors.join('; '), { cause: error }); });
      const fields = await editor.locator('#arrangement').locator('option').evaluateAll(nodes => nodes.map(node => node.value));
      assert.ok(fields.includes('reliefRomance'), 'The social card uses the real reliefRomance editor preset');
      await editor.locator('#arrangement').selectOption('reliefRomance');
      await editor.waitForFunction(() => document.querySelector('#blooms > .bloom') && !document.querySelector('[data-export="png"]').disabled);
      // Use the app's real editor state and PNG renderer with motion disabled.
      await editor.locator('#living-enabled').evaluate(el => {
        el.checked = false;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const downloaded = editor.waitForEvent('download');
      // Export controls can be in a collapsed workspace panel. Trigger the
      // same export button without changing the intrinsic bouquet layout.
      await editor.locator('[data-export="png"]').evaluate(el => el.click());
      const art = await readFile(await (await downloaded).path());
      assert.equal(art.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
      assert.ok(art.length > 5000, 'Bouquet export should contain actual rendered art');
      const cover = await ctx.newPage();
      await cover.setViewportSize({ width: 1200, height: 630 });
      await cover.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
        @font-face{font-family:gift;src:url(data:font/woff2;base64,${font})}
        *{box-sizing:border-box}
        html,body{margin:0;width:1200px;height:630px;overflow:hidden}
        body{display:grid;grid-template-columns:610px 1fr;align-items:center;padding:38px 50px 38px 68px;background:radial-gradient(ellipse at 76% 50%,#582944 0,#372037 47%,#22192c 100%);color:#fff2e7;border:1px solid #ad8a85;font-family:gift,serif}
        .eyebrow{font:italic 27px gift,serif;color:#f4cbbb;letter-spacing:.08em}
        h1{font-size:91px;line-height:.85;font-weight:500;margin:19px 0 22px;letter-spacing:-.04em}
        p{font-size:36px;line-height:1.05;margin:0;color:#facfc5}
        img{width:100%;height:546px;object-fit:contain;border:1px solid #ae817a;border-radius:220px 220px 24px 24px;background:#321a2a}
      </style><div><div class="eyebrow">BOUQUET STUDIO · SM’S DEX</div><h1>Digital<br>Bouquet<br>Maker</h1><p>Arrange, wrap and share.</p></div><img width="470" height="546" alt="Bouquet exported from Bouquet Studio" src="data:image/png;base64,${art.toString('base64')}"></html>`);
      await cover.evaluate(() => Promise.all([document.fonts.ready, document.querySelector('img').decode()]));
      return await cover.screenshot({ type:'jpeg', quality:85, clip: { x:0,y:0,width:1200,height:630 }, animations: 'disabled' });
    } finally { await ctx.close(); }
  }
  const first = await render();
  const second = await render();
  assert.ok(first.equals(second), 'Repeated fresh-cache renders must produce identical PNG bytes');
  await writeFile(output, first);
  console.log(`Generated deterministic Bouquet Studio card (${first.length} bytes): ${output}`);
} finally {
  await browser?.close();
  await new Promise(close => server.close(close));
}
