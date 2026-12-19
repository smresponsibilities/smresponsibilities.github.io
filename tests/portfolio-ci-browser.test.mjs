import test from 'node:test';
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { performance } from 'node:perf_hooks';

const root=resolve('dist'),out=resolve('artifacts/portfolio-ci');
const engine=process.env.PORTFOLIO_ENGINE||'chromium';
const browsers={chromium,firefox,webkit};
const widths=engine==='chromium'?[320,375,390,430,768,1280]:[390,1280];
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.json':'application/json'};
const server=createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost');let path=decodeURIComponent(url.pathname);if(path.endsWith('/'))path+='index.html';const file=resolve(root,'.'+path);if(file!==root&&!file.startsWith(root+sep))throw Error('traversal');const data=await readFile(file);res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(data)}catch{res.writeHead(404);res.end('not found')}});
test('portfolio browser audit: screenshots, overflow, navigation, timings and repeated-use stress',{timeout:540000},async()=>{
 await mkdir(out,{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 let browser;const results=[],errors=[];
 try{
 browser=await browsers[engine].launch({headless:true});
 for(const width of widths){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
  // Cloudflare RUM belongs to the deployed domain, not the local static-server origin.
  // Stub only its external beacon; keep all first-party requests real and audited.
  await context.route(url=>['cloudflareinsights.com','clarity.ms','mc.yandex.com'].some(domain=>url.hostname===domain||url.hostname.endsWith('.'+domain)),route=>route.fulfill({status:204,body:''}));
  const page=await context.newPage();
  const failedAssets=[];
  page.on('response',response=>{if(response.url().startsWith(origin)&&response.status()>=400)failedAssets.push({url:response.url(),status:response.status()});});
  page.on('requestfailed',request=>{if(request.url().startsWith(origin)&&!['net::ERR_ABORTED','NS_BINDING_ABORTED','cancelled'].includes(request.failure()?.errorText))failedAssets.push({url:request.url(),failure:request.failure()?.errorText});});
  page.on('pageerror',e=>errors.push({engine,width,error:String(e)}));
  const started=performance.now();const response=await page.goto(origin+'/',{waitUntil:'load',timeout:45000});
  assert.equal(response.status(),200);
  await page.screenshot({path:out+'/'+engine+'-home-'+width+'.png',fullPage:true,timeout:45000});
  const layout=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,links:document.querySelectorAll('a[href]').length,images:[...document.images].filter(x=>!x.complete).length,nav:performance.getEntriesByType('navigation').map(x=>({domContentLoaded:x.domContentLoadedEventEnd,load:x.loadEventEnd,transferSize:x.transferSize}))[0]}));
  assert.ok(layout.links>0,'homepage has no links');
  assert.ok(layout.documentWidth<=layout.viewport+2,'homepage horizontal overflow at '+width+': '+layout.documentWidth);
  results.push({engine,width,loadWallMs:Math.round(performance.now()-started),...layout});
  if(width===390){
   // Scroll to exercise lazy images before classifying their state. Record failures separately
   // from intentionally deferred/offscreen images; don't mistake incomplete for broken.
   // Allow real intersection-observer lazy loaders time to react at every viewport.
   const imageAudit=await page.evaluate(async()=>{
    const sleep=ms=>new Promise(r=>setTimeout(r,ms));
    const originalY=scrollY;
    const step=Math.max(300,Math.floor(innerHeight*0.7));
    for(let y=0;y<document.documentElement.scrollHeight;y+=step){
     scrollTo(0,y);
     await sleep(130);
    }
    scrollTo(0,document.documentElement.scrollHeight);
    await sleep(400);
    // Await each image's actual load/error event; a full-page screenshot alone
    // does not guarantee that native lazy images have been fetched.
    const all=[...document.images];
    await Promise.all(all.map(img=>img.complete?Promise.resolve():Promise.race([
     new Promise(r=>{img.addEventListener('load',r,{once:true});img.addEventListener('error',r,{once:true});}),
     sleep(8000)
    ])));
    // Decode every successfully fetched image; loading success alone is not proof
    // that the browser can render the resource.
    const decodeFailures=[];
    await Promise.all(all.filter(img=>img.complete&&img.naturalWidth>0).map(async img=>{
     try{await img.decode();}catch(e){decodeFailures.push({src:img.currentSrc,error:String(e)});}
    }));
    const broken=all.filter(img=>img.complete&&img.naturalWidth===0&&img.currentSrc)
     .map(img=>({src:img.currentSrc,alt:img.alt}));
    const pending=all.filter(img=>!img.complete).map(img=>({src:img.currentSrc||img.src,loading:img.loading}));
    scrollTo(0,originalY);
    return {total:all.length,loaded:all.filter(img=>img.complete&&img.naturalWidth>0).length,broken,pending,decodeFailures};
   });
   results.push({engine,width,imageAudit});
   assert.deepEqual(imageAudit.broken,[],'broken homepage images');
   assert.deepEqual(imageAudit.decodeFailures,[],'undecodable homepage images');
   // Pending lazy images are evidence, not an automatic failure: browser engines may
   // defer offscreen images even after scrolling. Record a bounded warning count.
   assert.ok(imageAudit.loaded>0,'no homepage images loaded');
   const perf=await page.evaluate(()=>({
    resources:performance.getEntriesByType('resource').length,
    transferredBytes:performance.getEntriesByType('resource').reduce((sum,r)=>sum+(r.transferSize||0),0),
    navigation:performance.getEntriesByType('navigation').map(n=>({
     responseEnd:n.responseEnd,domInteractive:n.domInteractive,loadEventEnd:n.loadEventEnd
    }))[0]
   }));
   results.push({engine,width,performanceEvidence:perf});
   await page.screenshot({path:out+'/'+engine+'-home-390-lazy-loaded.png',fullPage:true,timeout:45000});
  }
  if(width===390){
   for(const url of ['/blog/timeline/','/blog/','/projects/','/games/','/tools/']){
    const response=await page.goto(origin+url,{waitUntil:'load',timeout:45000});
    assert.equal(response.status(),200,url);
    await page.screenshot({path:out+'/'+engine+'-'+url.split('/').filter(Boolean).join('-')+'.png',fullPage:true,timeout:45000});
   }
   await page.goto(origin+'/blog/timeline/',{waitUntil:'load'});
   const cards=page.locator('.chapter-card');
   const count=await cards.count();
   assert.ok(count>=2,'chapter cards missing');
   const dimensions=await cards.evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {width:r.width,height:r.height,scrollWidth:n.scrollWidth,clientWidth:n.clientWidth}}));
   const heights=dimensions.map(x=>Math.round(x.height));
   assert.ok(Math.max(...heights)-Math.min(...heights)<=2,'chapter card heights differ: '+JSON.stringify(heights));
   assert.ok(dimensions.every(x=>x.scrollWidth<=x.clientWidth+2),'chapter content overflows horizontally');
   const next=page.locator('[data-step="1"]');
   const previous=page.locator('[data-step="-1"]');
   if(await next.count()){
    for(let i=0;i<10;i++){await next.click();await previous.click();}
   }
   results.push({engine,route:'timeline',chapters:count,dimensions});
   await page.screenshot({path:out+'/'+engine+'-timeline-after-stress.png',fullPage:true});
   // Repeated navigation tests lifecycle errors and retained listeners, without artificial network load.
   for(let i=0;i<8;i++){await page.goto(origin+'/',{waitUntil:'load'});await page.waitForLoadState('networkidle');await page.goto(origin+'/blog/timeline/',{waitUntil:'load'});await page.waitForLoadState('networkidle');}
  }
  assert.deepEqual(failedAssets,[],'first-party HTTP errors');
  await context.close();
 }
 assert.deepEqual(errors,[],'uncaught browser errors');
 }finally{
  await writeFile(out+'/'+engine+'-report.json',JSON.stringify({engine,results,errors,generatedAt:new Date().toISOString()},null,2));
  await browser?.close();await new Promise(r=>server.close(r));
 }
});
