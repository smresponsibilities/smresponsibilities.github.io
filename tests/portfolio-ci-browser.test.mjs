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

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function settleArtwork(page,route,width){
 // Full-page screenshots do not scroll the viewport or trigger IntersectionObserver.
 // Make actual viewport visits, then wait for visible artwork and background resources.
 const deadline=Date.now()+30000;
 let previous=-1,stable=0,report;
 while(Date.now()<deadline){
  const height=await page.evaluate(()=>document.documentElement.scrollHeight);
  for(let y=0;y<height;y+=Math.max(250,Math.floor(844*.65))){
   await page.evaluate(y=>scrollTo(0,y),y);
   await sleep(95);
  }
  await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));
  await sleep(250);
  report=await page.evaluate(async()=>{
   const all=[...document.images];
   const visible=all.filter(img=>{
    const s=getComputedStyle(img),r=img.getBoundingClientRect();
    return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)>0&&r.width>0&&r.height>0;
   });
   const loaded=visible.filter(img=>img.complete&&img.naturalWidth>0);
   const pending=visible.filter(img=>!img.complete).map(img=>({src:img.currentSrc||img.src,alt:img.alt,decorative:img.getAttribute('aria-hidden')==='true'||!!img.closest('[aria-hidden="true"]')||img.classList.contains('flower-tr')||img.classList.contains('flower-bl')}));
   const requiredPending=pending.filter(img=>!img.decorative);
   const broken=visible.filter(img=>img.complete&&img.naturalWidth===0&&img.currentSrc).map(img=>({src:img.currentSrc,alt:img.alt}));
   const decodeFailures=[];
   await Promise.all(loaded.map(async img=>{try{await img.decode();}catch(e){decodeFailures.push({src:img.currentSrc,error:String(e)})}}));
   const backgrounds=[...document.querySelectorAll('*')].filter(el=>{
    const r=el.getBoundingClientRect(),s=getComputedStyle(el);
    return r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.backgroundImage!=='none';
   }).length;
   return {total:all.length,visible:visible.length,loaded:loaded.length,pending,requiredPending,broken,decodeFailures,backgroundElements:backgrounds,scrollHeight:document.documentElement.scrollHeight};
  });
  const score=report.loaded+'|'+report.requiredPending.length+'|'+report.scrollHeight;
  stable=score===previous?stable+1:0;
  previous=score;
  if(report.requiredPending.length===0&&stable>=1)break;
  if(stable>=3)break;
  await sleep(400);
 }
 await page.evaluate(()=>scrollTo(0,0));
 await sleep(300);
 return {route,width,...report,settled:report.requiredPending.length===0};
}
async function evidenceScreenshot(page,path,route,width,results){
 const artwork=await settleArtwork(page,route,width);
 results.push({artwork});
 await page.screenshot({path,fullPage:true,timeout:60000,animations:'disabled'});
 assert.deepEqual(artwork.broken,[],'broken visible artwork on '+route);
 assert.deepEqual(artwork.decodeFailures,[],'undecodable visible artwork on '+route);
 assert.deepEqual(artwork.requiredPending,[],'required visible artwork still loading on '+route);
 // Report unresolved lazy images instead of incorrectly declaring all decorative
 // offscreen resources broken. The screenshots are explicitly marked unsettled.
 return artwork;
}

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
  await evidenceScreenshot(page,out+'/'+engine+'-home-'+width+'.png','/',width,results);
  const layout=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewport:innerWidth,links:document.querySelectorAll('a[href]').length,images:[...document.images].filter(x=>!x.complete).length,nav:performance.getEntriesByType('navigation').map(x=>({domContentLoaded:x.domContentLoadedEventEnd,load:x.loadEventEnd,transferSize:x.transferSize}))[0]}));
  assert.ok(layout.links>0,'homepage has no links');
  assert.ok(layout.documentWidth<=layout.viewport+2,'homepage horizontal overflow at '+width+': '+layout.documentWidth);
  results.push({engine,width,loadWallMs:Math.round(performance.now()-started),...layout});
  if([320,390,1280].includes(width)){
   await page.getByRole('link',{name:'Separately — desktop app profiles',exact:true}).focus();
   const opened=page.waitForResponse(r=>r.url()===origin+'/separately/'&&r.request().isNavigationRequest());
   await page.keyboard.press('Enter');
   assert.equal((await opened).status(),200,'Separately landing page opens from the keyboard');
   const release=page.getByRole('link',{name:'View the v0.3.0 release',exact:true});
   await release.waitFor({state:'visible'});
   assert.equal(await release.getAttribute('href'),'https://github.com/smresponsibilities/separately/releases/tag/v0.3.0');
   const sums=page.getByRole('link',{name:'Download SHA256SUMS.txt',exact:true});
   await release.focus();
   await page.keyboard.press('Tab');
   assert.equal(await sums.evaluate(e=>document.activeElement===e),true,'checksums follow release in keyboard order');
   await page.getByText(/Windows ZIP is unsigned/).waitFor({state:'visible'});
   const dimensions=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
   assert.ok(dimensions.documentWidth<=dimensions.viewport+2,'Separately has page-level overflow at '+width+': '+dimensions.documentWidth);
   results.push({engine,width,route:'/separately/',...dimensions,keyboardReleaseAndChecksums:true});
   await page.goto(origin+'/',{waitUntil:'load'});
  }
  if(width===390){
   const imageAudit=await evidenceScreenshot(page,out+'/'+engine+'-home-390-lazy-loaded.png','/lazy',width,results);
   results.push({engine,width,imageAudit});
   const perf=await page.evaluate(()=>({
    resources:performance.getEntriesByType('resource').length,
    transferredBytes:performance.getEntriesByType('resource').reduce((sum,r)=>sum+(r.transferSize||0),0),
    navigation:performance.getEntriesByType('navigation').map(n=>({
     responseEnd:n.responseEnd,domInteractive:n.domInteractive,loadEventEnd:n.loadEventEnd
    }))[0]
   }));
   results.push({engine,width,performanceEvidence:perf});

  }
  if(width===390){
   for(const url of ['/blog/timeline/','/blog/','/projects/','/games/','/tools/']){
    const response=await page.goto(origin+url,{waitUntil:'load',timeout:45000});
    assert.equal(response.status(),200,url);
    await evidenceScreenshot(page,out+'/'+engine+'-'+url.split('/').filter(Boolean).join('-')+'.png',url,width,results);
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
   await evidenceScreenshot(page,out+'/'+engine+'-timeline-after-stress.png','/blog/timeline/after-stress',width,results);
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
