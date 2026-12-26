import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
const entries = JSON.parse(readFileSync(new URL('../src/data/developer-directories.json', import.meta.url), 'utf8'));
const base = process.env.PROJECT_CARD_BASE_URL || 'http://127.0.0.1:4321';
const output = 'artifacts/developer-directories';
await mkdir(output,{recursive:true});
const browser = await chromium.launch({headless:true});
try {
  for (const [width,height] of [[320,720],[390,844],[1440,900]]) {
    const context = await browser.newContext({viewport:{width,height},javaScriptEnabled:false,reducedMotion:'reduce'});
    await context.route('**/*', route => new URL(route.request().url()).origin === new URL(base).origin ? route.continue() : route.abort());
    const page = await context.newPage();
    const res = await page.goto(base+'/projects/developer-directories/');
    assert.equal(res.status(),200);
    assert.equal(await page.locator('main h1').textContent(),'Developer directories');
    const canonical = page.locator('head link[rel="canonical"]');
    assert.equal(await canonical.count(),1);
    assert.equal(await canonical.getAttribute('href'),'https://shivammahajan.com/projects/developer-directories/');
    const description = page.locator('head meta[name="description"]');
    assert.equal(await description.count(),1);
    const searchCopy = await description.getAttribute('content');
    assert.ok(searchCopy && searchCopy.length <= 160);
    const dataLinks = page.getByRole('navigation',{name:'Directory sections'});
    const tools = dataLinks.getByRole('link',{name:'Tools and technical reference'});
    await tools.focus();
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash,'#tools-and-reference');
    assert.equal(await page.locator('#tools-and-reference .directory-item').count(),6);
    assert.equal(await page.locator('.directory-item').count(),12);
    const links = await page.locator('.directory-item h3 a').evaluateAll(els=>els.map(e=>e.href));
    assert.deepEqual(links,entries.map(e=>'https://github.com/smresponsibilities/'+e.repo));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow at '+width);
    const first = page.locator('.directory-item h3 a').first();
    await first.focus();
    assert.equal(await first.evaluate(el=>document.activeElement===el),true);
    await page.screenshot({path:output+'/'+width+'.png',fullPage:true});
    await page.goto(base+'/projects/');
    assert.equal(await page.locator('a[href="/projects/developer-directories/"]').count(),1);
    await context.close();
    console.log('Directory viewport '+width+' passed (no JavaScript)');
  }
} finally { await browser.close(); }
