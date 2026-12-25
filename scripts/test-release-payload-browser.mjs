// Run after npm run build: CHROMIUM_PATH=/usr/bin/chromium npm run test:release-payload-browser
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';

const root=resolve('dist'), pathname='/tools/release-payload-check/';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const server=createServer(async(req,res)=>{
  try {
    const relative=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+relative+(relative.endsWith('/')?'index.html':''));
    if(!file.startsWith(root+sep)) throw Error();
    const body=await readFile(file);
    res.writeHead(200,{'content-type':mime[extname(file)]??'application/octet-stream'}).end(body);
  } catch {res.writeHead(404).end();}
});
await new Promise((resolve,reject)=>{server.on('error',reject);server.listen(0,'127.0.0.1',resolve);});
let browser;
try {
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const origin='http://127.0.0.1:'+server.address().port;
  const url=origin+pathname;
  async function open(context) {
    const external=[], submitted=[];
    await context.route('**/*',route=>{
      const request=route.request();
      if(request.method()!=='GET'||request.url().includes('INERT-filename'))submitted.push('unexpected submission');
      if(new URL(request.url()).origin===origin) return route.continue();
      external.push(new URL(request.url()).hostname);return route.abort();
    });
    const page=await context.newPage();
    await page.goto(url);
    return {page,external,submitted};
  }
  for (const width of [360,390,1280]){
    const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    const {page,external,submitted}=await open(ctx);
    const expected=page.getByLabel('Required files');
    await expected.waitFor();
    assert.equal(await page.locator('#agreement').textContent(),'Match (2 files)');
    assert.equal(await page.locator('#contract').textContent(),'Does not match: A and B');
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'https://shivammahajan.com'+pathname);
    await expected.focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').getAttribute('href'),'#generate');
    for(const id of ['manifest-a','manifest-b']){
      await page.keyboard.press('Tab');
      assert.equal(await page.locator(':focus').getAttribute('id'),id);
    }
    const a=page.getByLabel('Manifest A'), b=page.getByLabel('Manifest B');
    const x='a'.repeat(64),y='b'.repeat(64);
    await expected.fill('src/main.mjs');
    await a.fill(x+'  ./src/main.mjs');
    await b.fill(x.toUpperCase()+' *src/main.mjs');
    await b.focus(); await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    assert.equal(await page.locator('#contract').textContent(),'Complete in both');
    await expected.fill('src/main.mjs\n ');
    await page.getByRole('button',{name:'Compare payloads'}).click();
    assert.equal(await page.locator('#contract').textContent(),'Does not match: A and B');
    assert.equal(await page.locator('[data-difference=missingA] bdi').textContent(),'" "');
    if(width===360){
      // Real browser text insertion, not DOM assignment: maxlength silently clipped
      // a valid-looking prefix before the parser saw the pasted manifest/contract.
      for(const [field,label,prefix] of [[expected,'Required files','src/main.mjs'],[a,'Manifest A',x+'  src/main.mjs'],[b,'Manifest B',x+'  src/main.mjs']]){
        const over=prefix.padEnd(65_536,'x')+'omitted-tail';
        await field.fill(''); await field.focus(); await page.keyboard.insertText(over);
        await page.getByRole('button',{name:'Compare payloads'}).click();
        assert.equal(await page.locator('#payload-result').isVisible(),false,label+' must not approve a clipped prefix');
        assert.equal(await page.locator('#feedback').textContent(),label+': use at most 65,536 characters.');
        assert.equal(await field.inputValue(),over,label+' must retain the whole input for correction');
        await field.fill(prefix);
      }
    }
    await expected.fill('src/main.mjs');
    await a.fill('broken');
    await page.getByRole('button',{name:'Compare payloads'}).click();
    assert.match(await page.locator('#feedback').textContent(),/Manifest A, line 1/);
    assert.equal(await page.locator('#payload-result').isVisible(),false);
    const marker='INERT-filename-<em>'+('x'.repeat(145))+'</em>';
    await a.fill(y+'  src/main.mjs\n'+y+'  '+marker);
    await page.getByRole('button',{name:'Compare payloads'}).click();
    assert.equal(await page.locator('#agreement').textContent(),'Different (0 files match)');
    assert.equal(await page.locator('#contract').textContent(),'Does not match: A');
    assert.equal(await page.locator('[data-difference=onlyA] li').textContent(),JSON.stringify(marker));
    assert.equal(await page.locator('[data-difference=onlyA] em').count(),0);
    assert.equal(await page.locator('[data-difference=changed] li').textContent(),'"src/main.mjs"');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),'horizontal overflow '+width);
    if(width===360) await page.waitForTimeout(2500);
    assert.deepEqual(external,[],'no cross-origin requests on load or trusted input');
    assert.deepEqual(submitted,[],'no form data sent');
    await ctx.close();
  }
  const nojs=await browser.newContext({javaScriptEnabled:false});
  const {page,external}=await open(nojs);
  assert.equal(await page.locator('#payload-form').isVisible(),false);
  assert.equal(await page.locator('#payload-result').isVisible(),true);
  assert.ok(await page.getByRole('heading',{name:'Run three checks, not one'}).isVisible());
  assert.deepEqual(external,[],'no analytics pixel without JavaScript');
  await nojs.close();
  console.log('PASS: 360/390/1280 widths, keyboard, invalid input and recovery, exact file verdicts, literal paths, canonical, no outbound data, static example.');
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve=>server.close(resolve));
}
