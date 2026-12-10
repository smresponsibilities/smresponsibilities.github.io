import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,firefox,webkit} from 'playwright-core';
const root=new URL('../public/',import.meta.url);
const mime={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',svg:'image/svg+xml',png:'image/png',webp:'image/webp',jpg:'image/jpeg',woff2:'font/woff2'};
const rootPath=fileURLToPath(root);
const evidence=process.env.CLICKLESS_EVIDENCE_DIR;
const engine=process.env.BROWSER || 'chromium';
test('desktop keyboard challenge, focus release and mobile touch',async()=>{
 const server=createServer(async(req,res)=>{try{let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '');if(!path||path.endsWith('/'))path+='index.html';const file=resolve(rootPath,path);if(!file.startsWith(resolve(rootPath)+sep))throw Error('bad path');const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file).slice(1)]||'application/octet-stream'});res.end(bytes)}catch{res.writeHead(404);res.end()}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try {
  browser=await ({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']}:{headless:true});
  if(evidence)await mkdir(evidence,{recursive:true});
  const page=await browser.newPage({viewport:{width:1365,height:920}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port+'/clickless/';
  await page.goto(url);
  assert.equal(await page.locator('.hero a[href="#download"]').count(),1);
  assert.equal(await page.locator('.hero a[href="#lab"]').count(),1);
  const downloads=await page.locator('#download a').evaluateAll(links=>links.map(a=>a.getAttribute('href')));
  for(const name of ['Clickless-windows-x64.zip','Clickless-macos.zip','Clickless-linux-x64.tar.gz','clickless_0.1.3-1_amd64.deb','SHA256SUMS.txt']){
   assert.ok(downloads.includes('https://github.com/smresponsibilities/clickless/releases/download/v0.1.3/'+name),name);
  }
  assert.equal(await page.locator('#actual-application').count(),1);
  assert.equal(await page.locator('#completion-cta').isVisible(),false);
  await page.locator('#hero-start').click();
  assert.match(await page.locator('#lesson-hint').textContent(),/Target: Run command/);
  assert.equal(await page.locator('.guide-target').count(),1);
  await page.evaluate(()=>{window.firstCell=document.querySelector('.cell')});
  await page.keyboard.press('z');
  assert.equal(await page.evaluate(()=>window.firstCell===document.querySelector('.cell')),true);
  await page.keyboard.press('Escape');
  await page.locator('#reset').click();
  assert.equal(await page.locator('.guide-target').count(),0);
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
  assert.equal(await page.locator('#count').textContent(),'3/3');assert.match(await page.locator('#best').textContent(),/Keyboard best: [0-9.]+s/);assert.equal(await page.locator('#misses').textContent(),'0');assert.equal(await page.locator('#completion-cta').isVisible(),true);assert.equal(await page.locator('#completion-cta').getAttribute('href'),'#download');
  await page.locator('#grid').click();await page.keyboard.press('Tab');assert.equal(await page.locator('.cell').count(),0);
  await page.locator('#reset').click();assert.equal(await page.locator('#count').textContent(),'0/3');
  assert.equal(await page.locator('#completion-cta').isVisible(),false);await page.locator('.region-picker summary').click();await page.locator('#pick-column').selectOption('a');await page.locator('#pick-row').selectOption('q');await page.locator('#pick-region').click();assert.ok(await page.locator('.cell.inner').count()>0);await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
  const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:engine!=='firefox',hasTouch:true});
  await mobile.goto(url);
  await mobile.locator('.hero a[href="#download"]').tap();
  assert.equal(new URL(mobile.url()).hash,'#download');
  assert.ok(await mobile.locator('#download a.primary').isVisible());
  await mobile.locator('.hero a[href="#lab"]').tap();
  await mobile.locator('#grid').tap();assert.equal(await mobile.locator('.cell').count(),300);
  await mobile.locator('.cell').first().tap();assert.ok(await mobile.locator('.cell.inner').count()>0);assert.equal(await mobile.locator('#center-click').isEnabled(),true);await mobile.locator('#center-click').tap();await mobile.waitForFunction(()=>document.querySelectorAll('.cell').length===0);assert.equal(await mobile.locator('.cell').count(),0);
  await mobile.locator('#exit').tap();assert.equal(await mobile.locator('.cell').count(),0);
  assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.close();
  for(const [width,height] of [[320,720],[390,844],[430,932],[768,1024],[1440,900],[1920,1080]]){
   const view=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}), faults=[];
   try{
    view.on('pageerror',e=>faults.push(e.message));
    await view.goto(url);
    const overflow=await view.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&b.right>innerWidth+1&&getComputedStyle(e).position!=='absolute'}).slice(0,12).map(e=>[e.tagName,e.className,Math.round(e.getBoundingClientRect().right)])}));
    if(evidence)await view.screenshot({path:evidence+'/'+engine+'-'+width+'-hero.png'});
    assert.ok(overflow.scroll<=overflow.width+1,'overflow at '+width+': '+JSON.stringify(overflow));
    assert.equal(await view.locator('link[rel=canonical]').getAttribute('href'),'https://shivammahajan.com/clickless/');
    await view.locator('.hero a[href="#download"]').click();
    assert.equal(new URL(view.url()).hash,'#download');
    assert.ok(await view.locator('#download a.primary').isVisible());
    if(evidence)await view.screenshot({path:evidence+'/'+engine+'-'+width+'-download.png'});
    assert.deepEqual(faults,[]);
   }finally{await view.close()}
  }
  const noJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
  try{
   await noJS.goto(url);await noJS.locator('.hero a[href="#download"]').click();
   assert.ok(await noJS.locator('#download a.primary').isVisible());
   await noJS.goto(url+'how-to-control-mouse-with-keyboard-on-windows/');
   assert.ok(await noJS.locator('h1').isVisible());
  }finally{await noJS.close()}
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve))}
});
