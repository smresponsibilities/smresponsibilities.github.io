import { chromium, firefox, webkit } from 'playwright-core';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const engine = process.argv[2] || 'chromium';
const engines = { chromium, firefox, webkit };
assert.ok(engines[engine], 'Unknown browser');
const html = await readFile(new URL('../public/pour-duel/index.html', import.meta.url));
const server = createServer((req,res)=>{res.writeHead(req.url==='/pour-duel/'?200:404,{'Content-Type':'text/html; charset=utf-8'});res.end(req.url==='/pour-duel/'?html:'Not found');});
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
    await context.close();
    console.log(engine+' '+name+' passed',volumes);
  }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
