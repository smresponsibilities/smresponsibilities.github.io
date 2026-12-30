/** Browser smoke test; add --write-cards to capture app states for social previews. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { assertSocialJpeg } from './check-social-jpeg.mjs';

const root = resolve(process.argv.some(arg => arg === '--write-cards' || arg === '--source') ? 'public' : 'dist');
const makeCards = process.argv.includes('--write-cards');
const mime = {'.json':'application/json','.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mjs':'application/javascript'};
let gets = 0, sampleGets = 0;
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://127.0.0.1').pathname;
  if (path === '/fixture/status') {
    assert.equal(req.method,'GET');
    gets++;
    res.setHeader('Content-Type','application/json');
    return res.end(JSON.stringify({ service: 'Weather fixture', location: 'Bengaluru', temperatureC: 24, available: true }));
  }
  if (path === '/postie/examples/tea.json') sampleGets++;
  const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
  try {
    if (!file.startsWith(root + sep)) throw new Error('Outside root');
    res.setHeader('Content-Type',mime[extname(file)] ?? 'application/octet-stream');
    res.end(await readFile(file));
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const context = await browser.newContext({viewport:{width:1200,height:630},deviceScaleFactor:1,reducedMotion:'reduce'});
  await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror',error=>pageErrors.push(error.message));
  const backgroundImage = page.waitForResponse(response =>
    response.url() === origin + '/postie/assets/images/backgroundgrid.jpg' && response.ok()
  );
  await page.goto(origin+'/postie/');
  await backgroundImage;
  async function verifyGlass({ history = false } = {}) {
    const style = await page.evaluate(({ history }) => {
      const backdrop = getComputedStyle(document.body, '::before');
      const panel = getComputedStyle(document.querySelector(history ? '#list > .result' : '.editor'));
      return { backdrop: backdrop.backgroundImage, backdropPosition: backdrop.position,
        blur: panel.backdropFilter || panel.webkitBackdropFilter, panel: panel.backgroundColor,
        overflow: document.documentElement.scrollWidth > innerWidth };
    }, { history });
    assert.ok(style.backdrop.includes('/postie/assets/images/backgroundgrid.jpg'));
    assert.equal(style.backdropPosition, 'fixed');
    assert.equal(style.blur, 'blur(10px)');
    assert.equal(style.panel, 'rgba(30, 30, 30, 0.6)');
    assert.equal(style.overflow, false);
  }
  await verifyGlass();
  const evidenceDir = process.env.CI && !makeCards ? resolve('artifacts/project-cards') : null;
  if (evidenceDir) {
    await mkdir(evidenceDir, { recursive: true });
    await page.screenshot({ path: resolve(evidenceDir, 'postie-glass-desktop.png'), animations: 'disabled' });
  }
  await page.locator('#loadSample').press('Enter');
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Sample loaded, not sent'));
  assert.equal(sampleGets,0);
  assert.equal(await page.locator('#url').inputValue(),origin+'/postie/examples/tea.json');
  await page.getByRole('button',{name:'Send request'}).click();
  await page.waitForFunction(()=>document.querySelector('#response').textContent.includes('mint-oolong-local-demo'));
  assert.match(await page.locator('#status').textContent(),/200/);
  assert.equal(sampleGets,1);
  await page.locator('#url').fill(origin + '/fixture/status');
  await page.getByRole('button',{name:'Send request'}).click();
  await page.waitForFunction(()=>document.querySelector('#response').textContent.includes('"temperatureC": 24'));
  assert.equal(gets,1);
  const entry = await page.evaluate(()=>JSON.parse(localStorage.getItem('requestHistory'))[0]);
  assert.equal(entry.method,'GET');
  assert.equal(entry.url,origin);
  assert.equal(entry.responseBody,undefined);
  for (const width of [390, 320]) {
    await page.setViewportSize({width,height:800});
    await verifyGlass();
    if (evidenceDir && width === 390) {
      await page.screenshot({ path: resolve(evidenceDir, 'postie-glass-mobile.png'), animations: 'disabled' });
    }
  }
  await page.setViewportSize({width:1200,height:630});
  if (makeCards) {
    // Hide the random fixture port and elapsed time from an otherwise unmodified UI capture.
    await page.locator('#url').fill('https://example.test/weather');
    await page.locator('#responseContext').evaluate(node=>node.textContent='GET · https://example.test');
    await page.locator('#stats').evaluate(node=>node.textContent='Local fixture');
    const crop = await page.addStyleTag({content:'header,aside,.editor > :not(.result),.workspace-footer{display:none} main{display:block;padding:100px 120px} .result{margin:0}'});
    await capture(page,'postie');
    await crop.evaluate(node=>node.remove());
  }
  await page.getByRole('link',{name:/^History/}).click();
  await page.waitForURL('**/postie/history.html');
  await page.getByText('GET · '+origin).first().waitFor();
  await verifyGlass({ history: true });
  assert.equal(await page.getByText(/temperatureC/).count(),0);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex, follow');
  assert.deepEqual(pageErrors,[]);
  console.log('Postie: safe sample, GET response and origin-only History verified at the deployed subpath.');
  if (makeCards) {
    await page.goto(origin+'/productivity-caller-simulator/');
    await page.getByRole('button',{name:'Fire reminder'}).click();
    await page.locator('#callScreen.show').waitFor();
    const phone = await page.locator('#phone').screenshot({animations:'disabled'});
    const cover = await context.newPage();
    await cover.setContent(`<!doctype html><style>
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;display:flex;align-items:center;justify-content:space-between;padding:48px 96px;background:radial-gradient(ellipse at 78% 50%,#214650,#14252f 50%,#0e1820);color:#f1fbef;font-family:system-ui}
      h1{font-size:69px;line-height:1.04;max-width:660px;margin:20px 0}p{font-size:25px;color:#c2d6d7}strong{font-size:17px;letter-spacing:.14em;color:#9fe4b4}img{max-height:545px;max-width:420px;object-fit:contain}
    </style><div><strong>PRODUCTIVITY CALLER · INTERACTIVE DEMO</strong><h1>Phone Call Reminder Simulator</h1><p>Try an incoming reminder call in your browser.</p></div><img alt="Actual simulated call screen" src="data:image/png;base64,${phone.toString('base64')}">`);
    await cover.locator('img').evaluate(img=>img.decode());
    await capture(cover,'productivity-caller-simulator');
    await cover.close();
  }
} finally {
  await browser?.close();
  await new Promise(done=>server.close(done));
}
async function capture(page, slug) {
  const bytes=await page.screenshot({type:'jpeg',quality:84,animations:'disabled',clip:{x:0,y:0,width:1200,height:630}});
  assertSocialJpeg(bytes,slug);
  await writeFile(resolve(root,slug,'og-'+slug+'-1200x630.jpg'),bytes);
  console.log(slug + ': ' + bytes.length + ' bytes');
}
