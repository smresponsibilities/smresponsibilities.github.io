import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const outputDir = process.env.CARD_ARTIFACTS_DIR;
const mimeTypes = { '.html': 'text/html', '.css': 'text/css', '.mjs': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.ttf':'font/ttf' };

async function startServer() {
  const publicDir = resolve('public');
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    const filename = resolve(publicDir, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    if (!filename.startsWith(publicDir + sep)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const content = await readFile(filename);
      response.writeHead(200, { 'Content-Type': mimeTypes[extname(filename)] ?? 'application/octet-stream' }).end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  return server;
}

async function fixture(page, { dark, surround = true, lowContrast = false }) {
  const mimeType = dark ? 'image/jpeg' : 'image/png';
  const data = await page.evaluate(({ mimeType, dark, surround, lowContrast }) => {
    const c = document.createElement('canvas');
    c.width = surround ? 730 : 620;
    c.height = surround ? 960 : 380;
    const g = c.getContext('2d');
    g.fillStyle = dark ? '#14151b' : '#eeeeea';
    g.fillRect(0, 0, c.width, c.height);
    if (surround) {
      g.fillStyle = dark ? '#c7c7ca' : '#575969';
      g.fillRect(80, 43, 290, 10);
      g.fillRect(24, 905, 55, 22);
    }
    const [x, y] = surround ? [48, 230] : [0, 0];
    g.fillStyle = lowContrast ? '#1d1e24' : dark ? '#224864' : '#eaccae';
    g.beginPath();
    g.roundRect(x, y, 620, 380, surround ? 26 : 0);
    g.fill();
    g.fillStyle = dark ? '#fff' : '#1c2228';
    g.font = 'bold 46px sans-serif';
    g.fillText(dark ? 'Back / Studio Notes' : 'Front / Avery Park', x + 35, y + 197);
    g.fillStyle = dark ? '#92d8bb' : '#30303d';
    g.fillRect(x + 40, y + 231, 185, 9);
    return c.toDataURL(mimeType, .95).split(',')[1];
  }, { mimeType, dark, surround, lowContrast });
  return { name: dark ? 'back.jpg' : 'front.png', mimeType, buffer: Buffer.from(data, 'base64') };
}

test('card animator uploads, crops, previews and exports GIF and available video', { timeout: 120_000 }, async () => {
  const server = process.env.CARD_TEST_URL ? null : await startServer();
  const base = process.env.CARD_TEST_URL ?? `http://127.0.0.1:${server.address().port}/linkedin-business-card-animation/`;
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 920 }, reducedMotion: 'reduce', acceptDownloads: true, serviceWorkers: 'block' });
  const errors = [];
  const requests = [];
  const sockets = [];
  page.on('pageerror', error => errors.push(error.message));
  page.context().on('request', request => requests.push(request));
  page.on('websocket', socket => sockets.push(socket));
  const shot = async (name, current = page) => {
    if (outputDir) await current.screenshot({ path: resolve(outputDir, name + '.png'), fullPage: true });
  };
  try {
    if (outputDir) await mkdir(outputDir, { recursive: true });
    assert.equal((await page.goto(base)).status(), 200);
    const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
    assert.equal(new Set(ids).size, ids.length, 'duplicate IDs break control and label bindings');
    assert.equal(await page.getByRole('heading', { level: 1 }).textContent(), 'LinkedIn Business Card Animator');
    await page.getByRole('button', { name: 'Play', exact: true }).waitFor();
    assert.ok(await page.locator('#gif-export').isDisabled());
    assert.equal(await page.locator('.studio').evaluate(el => getComputedStyle(el).display), 'block');
    assert.ok(await page.locator('.preview-panel').evaluate(el=>el.getBoundingClientRect().width>700));
    assert.ok(await page.locator('.stage canvas').isVisible());
    await page.waitForFunction(() => document.querySelector('#sample-credit').textContent === 'Original card by Shivam Mahajan');
    const demoDimensions = await page.evaluate(async () => Promise.all(['front','back'].map(async side => { const image = new Image(); image.src = './demo-'+side+'.png'; await image.decode(); return [image.naturalWidth,image.naturalHeight]; })));
    assert.deepEqual(demoDimensions, [[1100,688],[1100,688]], 'full-resolution original PNG faces');
    assert.equal(await page.locator('.brand span').textContent(),'LinkedIn Business Card Animator');
    assert.equal(await page.locator('#preview').evaluate(c=>getComputedStyle(c).objectFit),'contain');
    assert.ok(await page.locator('#preview').evaluate(c=>c.width/c.height>1.4 && c.width/c.height<1.5),'tight preview maintains the card aspect plus safety margin');
    await page.locator('#share-tool').click();
    assert.equal(await page.locator('#share-url').inputValue(),'https://shivammahajan.com/linkedin-business-card-animation/');
    await page.locator('#close-share').click();
    await page.locator('[data-preset="portrait"]').click();
    assert.equal(await page.locator('#layout').inputValue(),'portrait');
    await page.locator('#share-settings').click();
    const presetLink=await page.locator('#share-url').inputValue();
    assert.ok(presetLink.includes('#settings=')&&presetLink.includes('layout=portrait'));
    assert.ok(!presetLink.includes('data:')&&!presetLink.includes('blob:'));
    await page.locator('#close-share').click();
    const presetPage=await browser.newPage({reducedMotion:'reduce'});
    await presetPage.goto(base+new URL(presetLink).hash);
    assert.equal(await presetPage.locator('#layout').inputValue(),'portrait');
    assert.equal(await presetPage.locator('[data-preset="portrait"]').getAttribute('aria-pressed'),'true');
    await presetPage.close();
    await page.locator('[data-preset="card"]').click();
    await shot('desktop');
    await page.locator('#show-back').click();
    await shot('owner-demo-back');
    await page.locator('#show-front').click();
    await page.locator('#file0').setInputFiles({ name: 'invalid.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image') });
    await page.waitForFunction(() => /could not (?:open|be opened)/i.test(document.querySelector('#status').textContent));
    await shot('invalid-file');
    await page.locator('#file0').setInputFiles({ name: 'large.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(21 * 1024 * 1024) });
    await page.waitForFunction(() => /under 20 MB/i.test(document.querySelector('#status').textContent));
    const firstFileRequest = requests.length;
    await page.locator('#file0').setInputFiles(await fixture(page, { dark: false }));
    await page.locator('#file1').setInputFiles(await fixture(page, { dark: true, lowContrast: true }));
    await page.waitForFunction(() => !document.querySelector('#gif-export').disabled);
    for (const id of ['crop0', 'crop1']) {
      await page.locator('#' + id).click();
      assert.ok(+await page.locator('#left').inputValue() > 0, 'auto-crop applied before review');
      await page.getByRole('button', {name:'Try suggested crop'}).click();
      assert.ok(+await page.locator('#top').inputValue() > 15);
      if (id === 'crop1') await shot('crop-dark-screenshot');
      await page.getByRole('button', {name:'Apply crop'}).click();
    }
    await shot('uploaded');
    await page.getByRole('button', { name: 'Front', exact: true }).click();
    assert.equal(await page.locator('#face').textContent(), 'Front');
    await shot('front');
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    assert.equal(await page.locator('#face').textContent(), 'Back');
    await shot('back');
    await page.locator('#scrub').evaluate(input => {
      input.value = 390;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await shot('mid-turn');
    await page.getByRole('button', { name: 'Swap sides' }).click();
    assert.equal(await page.locator('#name0').textContent(), 'back.jpg');
    await page.getByRole('button', { name: 'Swap sides' }).click();
    await page.locator('#gif-export').click();
    await page.locator('#progress-row').waitFor({state:'visible'});
    await shot('export-progress');
    await page.locator('#cancel').click();
    await page.waitForFunction(() => /cancelled/i.test(document.querySelector('#status').textContent));
    assert.ok(await page.locator('#output').isHidden());
    for (const kind of ['gif','video']) {
      if (await page.locator(`#${kind}-export`).isHidden()) continue;
      const start = Date.now();
      await page.locator(`#${kind}-export`).click();
      await page.locator('#output').waitFor({ timeout: 35_000 });
      assert.ok(await page.locator(kind==='gif'?'#result-image':'#result-video').isVisible());
      assert.ok((await page.locator('#result-info').textContent()).includes('MB'));
      const downloadEvent = page.waitForEvent('download');
      await page.locator('#save').click();
      const download = await downloadEvent;
      const filename = download.suggestedFilename();
      const output = await readFile(await download.path());
      const extension = filename.split('.').at(-1);
      if (kind === 'gif') {assert.equal(output.subarray(0, 6).toString(), 'GIF89a');assert.ok(output.readUInt16LE(6)>output.readUInt16LE(8),'tight landscape GIF');assert.ok(output.includes(Buffer.from([0x21,0xf9,4,9])),'transparent disposal GCE');}
      if (extension === 'mp4') assert.equal(output.subarray(4, 8).toString(), 'ftyp');
      if (extension === 'webm') assert.equal(output.subarray(0, 4).toString('hex'), '1a45dfa3');
      if (kind === 'gif') {
        await page.evaluate(async url => { const image = new Image(); image.src = url; await image.decode();const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const g=c.getContext('2d');g.drawImage(image,0,0);if(g.getImageData(0,0,1,1).data[3]!==0)throw Error('GIF corner not transparent'); }, await page.locator('#save').getAttribute('href'));
      } else {
        await page.evaluate(async url => {
          const video = document.createElement('video');
          video.src = url;
          await new Promise((resolve, reject) => {
            video.onloadeddata = resolve;
            video.onerror = reject;
          });
        }, await page.locator('#save').getAttribute('href'));
      }
      if (outputDir) await download.saveAs(resolve(outputDir, 'synthetic-fixture.' + extension));
      console.log(`${extension}: ${output.length} bytes, ${Date.now() - start}ms including browser decode`);
    }
    const coverEvent=page.waitForEvent('download');
    await page.locator('#cover-download').click();
    const cover=await coverEvent;assert.equal(cover.suggestedFilename(),'business-card-cover.png');
    assert.equal((await readFile(await cover.path())).subarray(1,4).toString(),'PNG');
    const gifModule = new URL('./gif.mjs', base).href;
    const unexpectedRequests = requests.slice(firstFileRequest)
      .filter(request => /^https?:/.test(request.url()))
      .filter(request => !(
        request.url() === gifModule &&
        request.method() === 'GET' &&
        request.resourceType() === 'script' &&
        request.postDataBuffer() === null
      ));
    assert.deepEqual(
      unexpectedRequests.map(request => [request.method(), request.resourceType()]),
      [],
      'the file workflow must only fetch the static GIF encoder',
    );
    assert.equal(sockets.length, 0, 'the file workflow must not open a WebSocket');
    await shot('export-ready');
    await page.locator('#motion').selectOption('spin');
    assert.ok(await page.locator('#output').isHidden());
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    assert.ok(await page.locator('#gif-export').isDisabled());
    await page.locator('#file0').setInputFiles(await fixture(page, { dark: false, surround: false }));
    await page.getByRole('button', { name: 'Crop front' }).click();
    assert.ok(await page.getByRole('button', { name: 'Try suggested crop' }).isDisabled());
    await page.keyboard.press('Escape');
    assert.deepEqual(errors, []);
    assert.equal(requests.filter(request => request.method() !== 'GET').length, 0);
    assert.equal(requests.filter(request => !request.url().startsWith(new URL(base).origin) && !request.url().startsWith('blob:')).length, 0);
    const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await mobile.goto(base);
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    const front = await mobile.locator('#file0').boundingBox();
    assert.ok(front && front.y < 844);
    await shot('mobile', mobile);
  } finally {
    await browser.close();
    server?.close();
  }
});
