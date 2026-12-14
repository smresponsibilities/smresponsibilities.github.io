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
  ['/water-pouring-game/','water-pouring-game/index.html','text/html; charset=utf-8'],
  ['/pour-duel/assets/pour-duel-symbol.webp','pour-duel/assets/pour-duel-symbol.webp','image/webp'],
  ...['bottle','glass','background'].map(n=>['/pour-duel/assets/wash-'+n+'.webp','pour-duel/assets/wash-'+n+'.webp','image/webp']),
  ...["slender","bulb","angular","teardrop","prism","flask"].map(n=>['/pour-duel/assets/bottle-'+n+'.webp','pour-duel/assets/bottle-'+n+'.webp','image/webp']),
  ...["cylinder","tapered","faceted","fluted","coupe","round"].map(n=>['/pour-duel/assets/glass-'+n+'.webp','pour-duel/assets/glass-'+n+'.webp','image/webp']),
  ['/fonts/departure-mono-latin.woff2','fonts/departure-mono-latin.woff2','font/woff2']
]) files.set(route,{bytes:await readFile(new URL('../public/'+file,import.meta.url)),mime});
const server = createServer((req,res)=>{const file=files.get(req.url);res.writeHead(file?200:404,{'Content-Type':file?.mime||'text/plain'});res.end(file?.bytes||'Not found');});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url = 'http://127.0.0.1:'+server.address().port+'/water-pouring-game/';
const folder = 'artifacts/pour-duel/'+engine;
await mkdir(folder,{recursive:true});
async function requirePigment(page,player){
 await page.waitForFunction(player=>{
   const ctx=document.getElementById('scene').getContext('2d');
   const c=ctx.canvas,sx=c.width/600,sy=c.height/450;const bytes=ctx.getImageData(0,Math.round(165*sy),c.width,Math.round(125*sy)).data;
   let count=0;
   for(let i=0;i<bytes.length;i+=4){const r=bytes[i],g=bytes[i+1],b=bytes[i+2];if(player===0?b-r>22&&g-r>12:r-g>30&&r-b>33)count++;}
   return count>12;
 },player,{timeout:2500});
}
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
    await page.waitForFunction(()=>['bottle','glass','background'].every(name=>{const img=document.getElementById('asset-'+name);return img.complete&&img.naturalWidth>0;}));
    await page.evaluate(()=>document.fonts.ready);
    await page.waitForFunction(()=>document.querySelector('.wordmark img').naturalWidth===322);
    const raster=await page.evaluate(()=>{const c=document.getElementById('scene');return {width:c.width,height:c.height,cssWidth:c.getBoundingClientRect().width,dpr:devicePixelRatio,images:['bottle','glass','background'].map(n=>{const img=document.getElementById('asset-'+n);return [img.naturalWidth,img.naturalHeight];})};});
    assert.deepEqual(raster.images,[[768,590],[692,768],[1600,900]]);
    await page.waitForFunction(()=>["cylinder","tapered","faceted","fluted","coupe","round"].every(n=>document.getElementById('asset-glass-'+n).naturalWidth>0));
    for(const n of ["cylinder","tapered","faceted","fluted","coupe","round"]){await page.locator('#glass-style').selectOption(n);assert.equal(await page.locator('#glass-style').inputValue(),n);await page.waitForTimeout(120);await page.locator('#scene').screenshot({path:folder+'/'+name+'-glass-'+n+'.png'});}
    await page.locator('#glass-style').selectOption('tapered');
    await page.locator('#glass-next').click();assert.equal(await page.locator('#glass-style').inputValue(),'faceted');
    await page.locator('#glass-prev').click();assert.equal(await page.locator('#glass-style').inputValue(),'tapered');
    await page.waitForFunction(()=>["slender","bulb","angular","teardrop","prism","flask"].every(n=>document.getElementById('asset-bottle-'+n).naturalWidth>0));
    for(const n of ["slender","bulb","angular","teardrop","prism","flask"]){await page.locator('#bottle-style').selectOption(n);assert.equal(await page.locator('#bottle-style').inputValue(),n);await page.waitForTimeout(120);await page.locator('#scene').screenshot({path:folder+'/'+name+'-bottle-'+n+'.png'});}
    await page.locator('#bottle-style').selectOption('slender');
    await page.locator('#bottle-prev').click();assert.equal(await page.locator('#bottle-style').inputValue(),'flask');
    await page.locator('#bottle-next').click();assert.equal(await page.locator('#bottle-style').inputValue(),'slender');
    assert.ok(raster.width>=600&&raster.width<=1200);
    assert.ok(Math.abs(raster.height/raster.width-.75)<.002);
    if(raster.cssWidth*raster.dpr>601)assert.ok(raster.width>600,'High-DPI canvas not allocated');
    assert.ok(await page.evaluate(async()=>{const faces=await document.fonts.load('16px "Departure Mono"');return faces.length>0&&faces.every(face=>face.status==='loaded')&&document.fonts.check('16px "Departure Mono"');}),'Declared portfolio font must decode even when the game uses other typefaces');
    assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--radius').trim()),'4px');
    assert.equal(await page.locator('#action').textContent(),'Start Player 1');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal overflow');
    assert.equal(await page.locator('h1').textContent(),'2 Player Water Pouring Game');
    assert.equal(await page.locator('nav[aria-label*=Breadcrumb], .breadcrumb-nav').count(),0);
    const startBox=await page.locator('#action').boundingBox();assert.ok(startBox.y+startBox.height<=options.viewport.height,'Play button below initial viewport');
    // Identical idle frames: seeded pigment must not shimmer or regenerate.
    await page.waitForTimeout(100);
    const idle=await page.locator('#scene').evaluate(c=>c.toDataURL());
    await page.waitForTimeout(150);
    assert.equal(await page.locator('#scene').evaluate(c=>c.toDataURL()),idle);
    await page.screenshot({path:folder+'/'+name+'-ready.png',fullPage:true});
    await page.locator('#action').click();
    assert.ok(await page.locator('#glass-next').isDisabled());
    if(name==='desktop'){
      const rect=await page.locator('#scene').boundingBox();
      await page.mouse.move(rect.x+rect.width*.55,rect.y+rect.height*.45);
      await page.mouse.down();
      await page.waitForTimeout(550);
      await requirePigment(page,0);
      await page.screenshot({path:folder+'/'+name+'-pouring.png'});
      await page.mouse.up();
      assert.equal(await page.locator('#pour').getAttribute('aria-pressed'),'false');
    }else{
      await page.locator('#pour').tap();
      await page.waitForTimeout(550);
      await requirePigment(page,0);
      await page.screenshot({path:folder+'/'+name+'-pouring.png',fullPage:true});
      await page.locator('#pour').tap();
    }
    await page.waitForFunction(()=>document.getElementById('action').textContent==='Next player',{},{timeout:12000});
    const volumes=await page.evaluate(()=>['remaining','caught','missed'].map(id=>Number(document.getElementById(id).textContent)));
    assert.equal(volumes.reduce((a,b)=>a+b,0),160);
    assert.ok(volumes[0]<160,'Pour input emitted no water');
    assert.equal(Number(await page.locator('#score0').textContent()),0);
    assert.equal(await page.locator('#volume0').textContent(),'This round: '+volumes[1]+' mL');
    await page.screenshot({path:folder+'/'+name+'-result.png',fullPage:true});
    await page.reload();await page.waitForFunction(()=>document.getElementById('action').textContent==='Next player');
    assert.equal(Number(await page.locator('#caught').textContent()),volumes[1]);
    await page.locator('#action').click();
    assert.equal(await page.locator('#action').textContent(),'Start Player 2');
    await page.screenshot({path:folder+'/'+name+'-p2-ready.png',fullPage:true});
    await page.locator('#action').click();
    await page.locator('#pour').click();
    await page.waitForTimeout(550);
    await requirePigment(page,1);
    await page.screenshot({path:folder+'/'+name+'-p2-pouring.png',fullPage:true});
    await page.locator('#pour').click();
    await page.waitForFunction(()=>document.getElementById('action').textContent==='Next round',{},{timeout:12000});
    const p2=await page.evaluate(()=>['remaining','caught','missed'].map(id=>Number(document.getElementById(id).textContent)));
    assert.equal(p2.reduce((a,b)=>a+b,0),160);assert.ok(p2[0]<160);
    assert.equal(Number(await page.locator('#score0').textContent()),Number(volumes[1]>p2[1]));
    assert.equal(Number(await page.locator('#score1').textContent()),Number(p2[1]>volumes[1]));
    assert.match(await page.locator('#round-history').textContent(),/R1:/);
    await page.screenshot({path:folder+'/'+name+'-p2-result.png',fullPage:true});
    await page.locator('#reset').click();
    await page.reload();await page.waitForFunction(()=>document.getElementById('action').textContent==='Start Player 1');
    assert.equal(await page.locator('#score0').textContent(),'0');
    assert.equal(await page.locator('#action').textContent(),'Start Player 1');
    assert.deepEqual(errors,[]);
    await context.close();
    console.log(engine+' '+name+' passed',volumes);
  }
  if(engine==='chromium'){
    const context=await browser.newContext({viewport:{width:1200,height:900},deviceScaleFactor:2});
    const page=await context.newPage();
    await page.goto(url);
    await page.waitForFunction(()=>{const img=document.getElementById('asset-bottle');return img.complete&&img.naturalWidth>0;});
    await page.evaluate(()=>document.fonts.ready);
    await page.locator('#action').click();
    await page.locator('#pour').click();
    await requirePigment(page,0);
    const screenshot=await page.locator('#scene').screenshot({animations:'disabled'});
    // This is a raster capture of the running game, not generated promotional art.
    // Preserve the scene's aspect ratio within the sharing image.
    const data=await page.evaluate(async png=>{
      const img=new Image();img.src='data:image/png;base64,'+png;await img.decode();
      const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=630;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#fcfaf6';ctx.fillRect(0,0,1200,630);
      const scale=Math.min(1200/img.width,630/img.height);
      ctx.drawImage(img,(1200-img.width*scale)/2,(630-img.height*scale)/2,img.width*scale,img.height*scale);
      return canvas.toDataURL('image/png').split(',')[1];
    },screenshot.toString('base64'));
    const {writeFile}=await import('node:fs/promises');
    await writeFile(folder+'/social-preview-candidate-1200x630.png',Buffer.from(data,'base64'));
    await context.close();
  }
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
