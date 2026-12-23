// Run after the Astro build: CHROMIUM_PATH=/usr/bin/chromium node scripts/test-ci-matrix-browser.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';

const root = resolve('dist'), path = '/tools/ci-matrix-planner/';
const mime = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.json':'application/json'};
const server = createServer(async (req,res) => {
  try {
    const pathname = new URL(req.url,'http://localhost').pathname;
    const file = resolve(root, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(root + sep)) throw Error();
    const data = await readFile(file);
    res.writeHead(200,{'content-type':mime[extname(file)] ?? 'application/octet-stream'}).end(data);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve,reject) => {server.on('error',reject);server.listen(0,'127.0.0.1',resolve);});
let browser;
try {
  browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {})});
  const url = 'http://127.0.0.1:'+server.address().port+path;
  const origin = new URL(url).origin;
  async function watchExternal(ctx) {
    const external = [];
    // Fail on attempts rather than sending test data or contacting analytics providers.
    await ctx.route('**/*', route => {
      const request = route.request();
      if (new URL(request.url()).origin === origin) return route.continue();
      external.push(new URL(request.url()).hostname);
      return route.abort();
    });
    return external;
  }
  for (const width of [360,390,1280]) {
    const ctx = await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const external = await watchExternal(ctx);
    const page = await ctx.newPage();
    await page.goto(url);
    // Cover the previous layout's delayed analytics at least once before interacting.
    if (width === 360) await page.waitForTimeout(2500);
    assert.deepEqual(external, [], 'no cross-origin request on initial load');
    const jobs = page.getByLabel('Jobs in queue order');
    await jobs.waitFor();
    assert.equal(await page.locator('#finish').textContent(),'18');
    assert.equal(await page.locator('#total').textContent(),'32');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://shivammahajan.com'+path);
    await jobs.focus(); await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('id'),'setup');
    await page.keyboard.press('Tab'); assert.equal(await page.locator(':focus').getAttribute('id'),'slots');
    const afterInput = [];
    page.on('request',r=>afterInput.push(r));
    await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('3');
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    await page.waitForFunction(()=>document.querySelector('#finish').textContent==='14');
    assert.equal(await page.locator('#total').textContent(),'32');
    if(width===360){
      const over='Linux: 1'.padEnd(4096,' ')+'\nWindows: 20';
      await jobs.fill(''); await jobs.focus(); await page.keyboard.insertText(over);
      await page.getByRole('button',{name:'Calculate schedule'}).click();
      assert.equal(await page.locator('#plan-output').isVisible(),false,'must not calculate a clipped list');
      assert.equal(await page.locator('#feedback').textContent(),'Use at most 4,096 characters for the job list.');
      assert.equal(await jobs.inputValue(),over,'retain the whole list for correction');
    }
    await jobs.fill('invalid');
    await page.getByRole('button',{name:'Calculate schedule'}).click();
    assert.match(await page.locator('#feedback').textContent(), /Job 1/);
    assert.equal(await page.locator('#plan-output').isVisible(),false);
    const marker='private-name-<em>literal</em>';
    await jobs.fill(marker+': 2.5'); await page.getByRole('button',{name:'Calculate schedule'}).click();
    assert.equal(await page.locator('#rows th').textContent(), marker);
    assert.equal(await page.locator('#rows em').count(),0);
    assert.equal(await page.locator('#finish').textContent(),'4.5');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),'horizontal overflow '+width);
    assert.ok(!afterInput.some(r=>r.method()!=='GET'||r.url().includes('private-name')), 'tool input transmitted');
    if (width === 360) await page.waitForTimeout(2500);
    assert.deepEqual(external, [], 'no cross-origin request after trusted keyboard and pointer input');
    await ctx.close();
  }
  const nojs = await browser.newContext({javaScriptEnabled:false});
  const nojsExternal = await watchExternal(nojs);
  const staticPage = await nojs.newPage(); await staticPage.goto(url);
  assert.equal(await staticPage.locator('#plan-output').isVisible(),true);
  assert.equal(await staticPage.locator('#matrix-form').isVisible(),false);
  assert.equal(await staticPage.locator('#rows tr').count(),3);
  assert.deepEqual(nojsExternal, [], 'no cross-origin request without JavaScript');
  await nojs.close();
  console.log('PASS: three widths (360, 390, 1280), keyboard calculation, error recovery, literal job names, canonical, overflow, no-JS example, and zero cross-origin requests.');
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}
