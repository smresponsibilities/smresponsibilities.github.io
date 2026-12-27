import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium,firefox,webkit} from 'playwright-core';

const rootPath=fileURLToPath(new URL('../public/',import.meta.url));
const mime={html:'text/html',css:'text/css',mjs:'text/javascript',js:'text/javascript',svg:'image/svg+xml'};
const engine=process.env.BROWSER||'chromium';
const evidence=process.env.CLICKLESS_EVIDENCE_DIR;
const ids=['astra','vayu','trivikrama','sanjaya','manthan','vishvakarma'];

test('Round 11 studies stay distinct and the local practice model is explicit',async()=>{
  const server=createServer(async(req,res)=>{
    try{
      let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/, '');
      if(!path||path.endsWith('/'))path+='index.html';
      const file=resolve(rootPath,path);
      if(!file.startsWith(resolve(rootPath)+sep))throw Error('bad path');
      const bytes=await readFile(file);
      res.writeHead(200,{'Content-Type':mime[extname(file).slice(1)]||'application/octet-stream'});
      res.end(bytes);
    }catch{
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser=await({chromium,firefox,webkit})[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']}:{headless:true});
    if(evidence)await mkdir(evidence,{recursive:true});
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{
      if(response.url().startsWith('http://127.0.0.1:')&&response.status()>=400)errors.push(`HTTP ${response.status()} ${response.url()}`);
    });
    const url=`http://127.0.0.1:${server.address().port}/clickless/round-11.html?variant=astra`;
    await page.goto(url);
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'),'noindex, nofollow');
    assert.equal(await page.locator('#study-select option').count(),6);
    const anatomy={astra:'.astra-poster .astra-plate',vayu:'.vayu-score',trivikrama:'.tri-chapters article',sanjaya:'.sanjaya-document .sanjaya-margin',manthan:'.manthan-cover',vishvakarma:'.vish-board .vish-notes'};
    assert.equal(await page.locator('#study-root .hint-cell').count(),0,'labels must not be rendered before practice opens');
    assert.equal(await page.locator('#study-root [data-hints]').count(),1,'the selected study holds its hidden practice markup');

    for(const id of ids){
      await page.locator('#study-select').selectOption(id);
      assert.ok(new URL(page.url()).searchParams.get('variant')===id,`variant URL should be ${id}`);
      assert.equal(await page.locator(`#study-root .study--${id}`).count(),1);
      assert.ok(await page.locator(`#study-root ${anatomy[id]}`).count()>0,`${id} must retain its own page anatomy`);
      assert.equal(await page.locator('#study-root .hint-cell').count(),0,`${id} must start without labels`);
      const image=page.locator('#study-root main img').first();
      await image.evaluate(img=>img.decode());
      assert.equal(await image.evaluate(img=>img.naturalWidth>0),true,`${id} artwork should load`);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${id} has horizontal overflow at 390px`);
      if(evidence)await page.screenshot({path:`${evidence}/${engine}-${id}-390-closed.png`});
    }

    const desktop=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
    const desktopErrors=[];
    desktop.on('pageerror',error=>desktopErrors.push(error.message));
    for(const id of ids){
      await desktop.goto(`${url.split('?')[0]}?variant=${id}`);
      await desktop.locator('main img').first().evaluate(img=>img.decode());
      if(evidence)await desktop.screenshot({path:`${evidence}/${engine}-${id}-1440-closed.png`});
      if(id==='astra'){
        await desktop.locator('[data-open-practice]').click();
        await desktop.waitForFunction(()=>document.querySelectorAll('.hint-cell').length===300);
        if(evidence)await desktop.screenshot({path:`${evidence}/${engine}-astra-1440-outer.png`});
        await desktop.locator('[data-field]').focus();
        await desktop.keyboard.press('a');
        if(evidence)await desktop.screenshot({path:`${evidence}/${engine}-astra-1440-prefix.png`});
        await desktop.keyboard.press('q');
        if(evidence)await desktop.screenshot({path:`${evidence}/${engine}-astra-1440-refinement.png`});
      }
    }
    await desktop.close();
    assert.deepEqual(desktopErrors,[]);

    await page.locator('#study-select').selectOption('astra');
    await page.evaluate(()=>document.activeElement.blur());
    await page.keyboard.press('ArrowRight');
    assert.equal(new URL(page.url()).searchParams.get('variant'),'vayu','left/right switches studies when focus is outside controls');
    await page.goBack();
    await page.waitForFunction(()=>new URL(location.href).searchParams.get('variant')==='astra');

    await page.locator('[data-open-practice]').click();
    const panel=page.locator('[data-practice]');
    const field=page.locator('[data-field]');
    assert.equal(await panel.isVisible(),true);
    assert.equal(await page.locator('[data-open-practice]').getAttribute('aria-expanded'),'true');
    await page.waitForFunction(()=>document.querySelectorAll('.hint-cell').length===300);
    assert.equal(await page.locator('.hint-cell').count(),300,'opening practice reveals the 300 outer labels');
    await field.focus();
    await page.keyboard.press('a');
    assert.equal(await page.locator('.hint-cell').count(),30,'first address key narrows to 30 labels');
    await page.keyboard.press('q');
    assert.ok(await page.locator('.hint-cell').count()>0&&await page.locator('.hint-cell').count()<30,'second address key enters adaptive refinement');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.hint-cell').count(),0,'Escape removes labels and cancels the local preview');

    await page.locator('[data-grid]').click();
    assert.equal(await page.locator('.hint-cell').count(),300);
    await field.focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.hint-cell').count(),0,'Tab releases field capture');

    await page.locator('.on-screen-keys summary').click();
    await page.locator('[data-key="space"]').click();
    assert.equal(await page.locator('.hint-cell').count(),300,'on-screen Space starts the grid');
    await page.locator('[data-key="a"]').click();
    assert.equal(await page.locator('.hint-cell').count(),30,'on-screen keys narrow the same model');
    await page.locator('[data-key="q"]').click();
    assert.ok(await page.locator('.hint-cell').count()>0&&await page.locator('.hint-cell').count()<30);
    await field.focus();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.hint-cell').count(),0);

    await page.locator('[data-grid]').click();
    await page.locator('.assisted-picker summary').click();
    await page.locator('[data-column]').selectOption('a');
    await page.locator('[data-row]').selectOption('q');
    await page.locator('[data-region]').click();
    assert.ok(await page.locator('.hint-cell').count()>0&&await page.locator('.hint-cell').count()<30,'region picker follows the real model into refinement');

    const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:engine!=='firefox',hasTouch:true});
    const mobileErrors=[];
    mobile.on('pageerror',error=>mobileErrors.push(error.message));
    await mobile.goto(url);
    await mobile.locator('[data-open-practice]').tap();
    await mobile.waitForFunction(()=>document.querySelectorAll('.hint-cell').length===300);
    assert.equal(await mobile.locator('.hint-cell').count(),300);
    await mobile.locator('.hint-cell').first().tap();
    assert.ok(await mobile.locator('.hint-cell').count()>0&&await mobile.locator('.hint-cell').count()<300,'touching a displayed address chooses that same region');
    await mobile.locator('.hint-cell').first().tap();
    assert.equal(await mobile.locator('.hint-cell').count(),0,'touch refinement commits only a local click preview');
    assert.match(await mobile.locator('[data-status]').textContent(),/Browser-only preview/);
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await mobile.close();

    await page.emulateMedia({reducedMotion:'reduce'});
    assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true);
    const transition=parseFloat(await page.locator('[data-open-practice]').evaluate(element=>getComputedStyle(element).transitionDuration));
    assert.ok(transition<=.001,`reduced-motion transition should be negligible, got ${transition}s`);

    for(const width of [320,390,430,768,1440]){
      await page.setViewportSize({width,height:900});
      for(const id of ids){
        await page.locator('#study-select').selectOption(id);
        const dimensions=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
        assert.ok(dimensions.scrollWidth<=dimensions.width+1,`${id} overflows at ${width}px: ${JSON.stringify(dimensions)}`);
      }
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(mobileErrors,[]);
    await page.close();
  }finally{
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
});
