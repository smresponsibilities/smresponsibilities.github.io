import { chromium, firefox, webkit } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const engine = process.argv[2] || 'chromium';
const engines = { chromium, firefox, webkit };
assert.ok(engines[engine], 'Unknown browser');
const files = new Map();
for(const [route,file,mime] of [
  ['/pour-duel/','pour-duel/index.html','text/html; charset=utf-8'],
  ...['bottle','glass','arena','icon','cover'].map(name=>['/pour-duel/assets/'+name+'.svg','pour-duel/assets/'+name+'.svg','image/svg+xml']),
  ['/fonts/departure-mono-latin.woff2','fonts/departure-mono-latin.woff2','font/woff2']
]) files.set(route,{bytes:await readFile(new URL('../public/'+file,import.meta.url)),mime});
const server = createServer((req,res)=>{const file=files.get(req.url);res.writeHead(file?200:404,{'Content-Type':file?.mime||'text/plain'});res.end(file?.bytes||'Not found');});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:'+server.address().port+'/pour-duel/';
const folder = 'artifacts/pour-duel/'+engine;
await mkdir(folder,{recursive:true});
let browser;
try {
  browser = await engines[engine].launch();
  for (const [name, options] of [
    ['desktop',{viewport:{width:1440,height:900}}],
    ['mobile',{viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'}]
  ]) {
    const context=await browser.newContext(options);
    const page=await context.newPage();
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(url);
    await page.locator('#action').waitFor();
    await page.waitForFunction(()=>['bottle','glass','arena'].every(name=>{const img=document.getElementById('asset-'+name);return img.complete&&img.naturalWidth>0;}));
    await page.evaluate(()=>document.fonts.ready);
    assert.ok(await page.evaluate(()=>document.fonts.check('16px "Departure Mono"')));
    assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--radius').trim()),'4px');
    assert.equal(await page.locator('#action').textContent(),'Start Player 1');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
    await page.screenshot({path:folder+'/'+name+'-ready.png',fullPage:true});
    await page.locator('#action').click();
    if(name==='desktop'){
      const rect=await page.locator('#scene').boundingBox();
      await page.mouse.move(rect.x+rect.width*.55,rect.y+rect.height*.45);
      await page.mouse.down();
      await page.waitForTimeout(550);
      await page.screenshot({path:folder+'/'+name+'-pouring.png'});
      await page.mouse.up();
      assert.equal(await page.locator('#pour').getAttribute('aria-pressed'),'false');
    }else{
      await page.locator('#pour').tap();
      await page.waitForTimeout(550);
      await page.screenshot({path:folder+'/'+name+'-pouring.png',fullPage:true});
      await page.locator('#pour').tap();
    }
    await page.waitForFunction(()=>document.getElementById('action').textContent==='Next player',{},{timeout:12000});
    const volumes=await page.evaluate(()=>['remaining','caught','missed'].map(id=>Number(document.getElementById(id).textContent)));
    assert.equal(volumes.reduce((a,b)=>a+b,0),160);
    assert.ok(volumes[0]<160,'Pour input emitted no water');
    assert.equal(Number(await page.locator('#score0').textContent()),volumes[1]);
    await page.screenshot({path:folder+'/'+name+'-result.png',fullPage:true});
    await page.locator('#action').click();
    assert.equal(await page.locator('#action').textContent(),'Start Player 2');
    await page.locator('#reset').click();
    assert.equal(await page.locator('#score0').textContent(),'0');
    assert.equal(await page.locator('#action').textContent(),'Start Player 1');
    assert.deepEqual(errors,[]);
    await page.goto(url+'assets/cover.svg');
    await page.locator('svg').waitFor();
    await page.locator('svg').screenshot({path:folder+'/'+name+'-cover.png'});
    await context.close();
    console.log(engine+' '+name+' passed',volumes);
  }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
