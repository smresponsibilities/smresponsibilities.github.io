import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chromium,firefox,webkit} from 'playwright-core';
const engine=process.env.CLICKLESS_BROWSER||'chromium';
const browserType={chromium,firefox,webkit}[engine];
const root=new URL('../public/clickless/',import.meta.url);
const mime={html:'text/html',css:'text/css',mjs:'text/javascript',svg:'image/svg+xml'};
test('desktop keyboard challenge, focus release and mobile touch',async()=>{
 const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';if(!/^[a-z]+\.(html|css|mjs|svg)$/.test(path))throw Error('bad path');const bytes=await readFile(new URL(path,root));res.writeHead(200,{'Content-Type':mime[path.split('.').pop()]});res.end(bytes)}catch{res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try {
  assert.ok(browserType,'Unknown browser engine');
  browser=await browserType.launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']}:{headless:true});
  const page=await browser.newPage({viewport:{width:1365,height:920}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port;
  await page.goto(url);assert.equal(await page.locator('#completion-cta').isVisible(),false);
  await page.locator('#hero-start').click();assert.match(await page.locator('#lesson-hint').textContent(),/Target: Run command/);
  assert.equal(await page.locator('.guide-target').count(),1);
  await page.evaluate(()=>{window.firstCell=document.querySelector('.cell')});await page.keyboard.press('z');assert.equal(await page.evaluate(()=>window.firstCell===document.querySelector('.cell')),true);
  await page.keyboard.press('Escape');await page.locator('#reset').click();assert.equal(await page.locator('.guide-target').count(),0);
  await page.locator('#grid').click();
  assert.equal(await page.locator('.cell').count(),300);
  await page.keyboard.press('a');assert.equal(await page.locator('.cell').count(),30);
  await page.keyboard.press('Backspace');assert.equal(await page.locator('.cell').count(),300);
  await page.keyboard.press('Escape');assert.equal(await page.locator('.cell').count(),0);
  for(const task of ['terminal','files','settings']){
   await page.locator('#grid').click();
   const box=await page.locator('[data-task="'+task+'"]').boundingBox(),stage=await page.locator('#desktop').boundingBox();
   assert.ok(box&&stage);
   const x=box.x+box.width/2-stage.x,y=box.y+box.height/2-stage.y;
   const cols='asdfghjkl;',rows='qwertyuiopasdfghjkl;zxcvbnm,./';
   const col=Math.min(9,Math.floor(x/Math.floor(stage.width/10))),row=Math.min(29,Math.floor(y/Math.floor(stage.height/30)));
   await page.keyboard.press(cols[col]);await page.keyboard.press(rows[row]);await page.keyboard.press('Space');
   assert.equal(await page.locator('[data-check="'+task+'"]').evaluate(el=>el.classList.contains('done')),true);
  }
  assert.equal(await page.locator('#count').textContent(),'3/3');assert.match(await page.locator('#best').textContent(),/Keyboard best: [0-9.]+s/);assert.equal(await page.locator('#misses').textContent(),'0');assert.equal(await page.locator('#completion-cta').isVisible(),true);assert.equal(await page.locator('#completion-cta').getAttribute('href'),'/clickless/install/');
  await page.locator('#grid').click();await page.keyboard.press('Tab');assert.equal(await page.locator('.cell').count(),0);
  await page.locator('#reset').click();assert.equal(await page.locator('#count').textContent(),'0/3');assert.equal(await page.locator('#completion-cta').isVisible(),false);
  await page.locator('.region-picker summary').click();await page.locator('#pick-column').selectOption('a');await page.locator('#pick-row').selectOption('q');await page.locator('#pick-region').click();assert.ok(await page.locator('.cell.inner').count()>0);await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
  if(engine==='firefox')return; // Firefox does not support Playwright isMobile emulation.
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await mobile.goto(url);await mobile.locator('#grid').tap();assert.equal(await mobile.locator('.cell').count(),300);
  await mobile.locator('.cell').first().tap();assert.ok(await mobile.locator('.cell.inner').count()>0);assert.equal(await mobile.locator('#center-click').isEnabled(),true);await mobile.locator('#center-click').tap();assert.equal(await mobile.locator('.cell').count(),0);
  await mobile.locator('#exit').tap();assert.equal(await mobile.locator('.cell').count(),0);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
});
