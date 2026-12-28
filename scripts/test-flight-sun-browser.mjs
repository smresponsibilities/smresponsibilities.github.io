import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium, firefox, webkit } from 'playwright-core';
import { assertSocialJpeg } from './check-social-jpeg.mjs';

const root=resolve('dist'), capture=process.argv.includes('--write-card');
const engine=process.argv.find(x=>['chromium','firefox','webkit'].includes(x)) ?? 'chromium';
const engines={chromium,firefox,webkit};
const mime={'.html':'text/html','.css':'text/css','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.ico':'image/x-icon'};
const server=createServer(async(req,res)=>{
 try{
  const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const file=resolve(root,'.'+(p.endsWith('/')?p+'index.html':p));
  if(!file.startsWith(root+sep))throw Error('outside dist');
  res.setHeader('Content-Type',mime[extname(file)]??'application/octet-stream');
  res.end(await readFile(file));
 }catch {res.writeHead(404).end('Not found');}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try {
 browser=await engines[engine].launch(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
 for(const [width,height,timezoneId] of [[1280,900,'America/Los_Angeles'],[320,740,'Asia/Kolkata'],[390,844,'Europe/London']]){
  const ctx=await browser.newContext({viewport:{width,height},timezoneId,reducedMotion:'reduce'});
  try {
   const page=await openApp(ctx);
   await expectPreset(page);
   await page.locator('#from').focus();
   await page.keyboard.press('Tab');
   assert.equal(await page.evaluate(()=>document.activeElement.id),'to');
   await page.getByLabel('More sun').check();
   await page.getByRole('button',{name:'Calculate seat side'}).click();
   assert.equal(await page.locator('#recommendation').textContent(),'Right side for sun');
   await page.locator('#to').selectOption('JFK');
   await page.getByRole('button',{name:'Calculate seat side'}).click();
   assert.match(await page.locator('#input-error').textContent(),/two different airports/);
   assert.equal(await page.locator('#results').isVisible(),false);
   await page.locator('#from').selectOption('LAX');await page.locator('#to').selectOption('NRT');
   await page.locator('#departure').fill('2024-03-15T18:00');
   await page.locator('#minutes').fill('650');
   await page.getByRole('button',{name:'Calculate seat side'}).click();
   assert.equal(await page.locator('#arrival-time').textContent(),'2024-03-16 04:50 UTC');
   assert.equal(await page.locator('#route-name').textContent(),'LAX → NRT');
   assert.ok(await page.locator('#route-traces polyline').count());
   await page.getByRole('button',{name:'Load JFK → LHR example'}).click();
   await expectPreset(page);
   assert.ok(await page.evaluate(()=> document.documentElement.scrollWidth<=innerWidth),'horizontal overflow at '+width);
   await page.assertClean();
  }finally{await ctx.close();}
 }
 const caseCtx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Asia/Kolkata',reducedMotion:'reduce'});
 try{
  // The case study uses the site's analytics shell; never contact third parties during this local flow.
  await caseCtx.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
  const page=await caseCtx.newPage();
  await page.goto(origin+'/projects/flight-sun-tracker/');
  await page.getByRole('heading',{name:'One route, two different recommendations'}).waitFor();
  const link=page.getByRole('link',{name:'Run both departures in the seat-side calculator'});
  await link.focus(); await page.keyboard.press('Enter');
  await page.waitForURL(origin+'/flight-sun-tracker/');
  await expectPreset(page);
  for(const [utc,outcome] of [['2024-06-21T08:00','Left side for shade'],['2024-06-21T17:00','Right side for shade']]){
   await page.locator('#departure').fill(utc);
   await page.getByRole('button',{name:'Calculate seat side'}).click();
   assert.equal(await page.locator('#recommendation').textContent(),outcome);
  }
 }finally{await caseCtx.close();}
 const noJs=await browser.newContext({javaScriptEnabled:false});
 try{
  const page=await openApp(noJs);
  assert.ok(await page.getByRole('heading',{name:'How to choose a window seat'}).isVisible());
  assert.match(await page.locator('noscript').textContent(),/The calculator needs JavaScript/);
  assert.equal(await page.getByRole('button',{name:'Calculate seat side'}).isEnabled(),false);
  assert.equal(await page.locator('#results').isVisible(),false);
  await page.assertClean();
 }finally{await noJs.close();}
 console.log(engine+': preview UI, sample, sun/shade, invalid route, UTC midnight, keyboard, three viewports, no-JS guide, case-study keyboard handoff, both published UTC examples and network isolation passed.');
 if(capture){
   assert.equal(engine,'chromium','Capture the reproducible asset in Chromium');
   const first=await makeCard(),second=await makeCard();
   assert.deepEqual(first,second,'Social preview must repeat byte-for-byte in clean contexts');
   assertSocialJpeg(first,'Flight Sun Tracker');
   await writeFile('public/flight-sun-tracker/og-flight-sun-tracker-1200x630.jpg',first);
   console.log('Flight Sun Tracker original UI card: 1200×630, '+first.length+' bytes, reproduced in two clean contexts.');
 }
}finally{
 await browser?.close();
 await new Promise(done=>server.close(done));
}

async function openApp(ctx){
 const denied=[],failed=[],errors=[];
 await ctx.route('**/*',route=>{
  const url=route.request().url();
  if(url.startsWith(origin+'/'))return route.continue();
  denied.push(url);return route.abort();
 });
 const page=await ctx.newPage();
 page.on('pageerror',error=>errors.push(error.message));
 page.on('requestfailed',req=>failed.push(req.url()));
 page.on('response',response=>{if(response.status()>=400)failed.push(response.url()+' '+response.status());});
 page.assertClean=async()=>{await page.waitForLoadState('networkidle');assert.deepEqual({denied,failed,errors},{denied:[],failed:[],errors:[]});};
 await page.goto(origin+'/flight-sun-tracker/');
 return page;
}
async function expectPreset(page){
 await page.locator('#results').waitFor();
 assert.equal(await page.locator('#route-name').textContent(),'JFK → LHR');
 assert.equal(await page.locator('#recommendation').textContent(),'Left side for shade');
 assert.equal(await page.locator('#right-time').textContent(),'4h 57m');
 assert.equal(await page.locator('#departure-time').textContent(),'2024-03-15 08:00 UTC');
 assert.equal(await page.locator('#arrival-time').textContent(),'2024-03-15 15:00 UTC');
 assert.match(await page.locator('#events').textContent(),/Sunrise around 10:03 UTC/);
 assert.equal(await page.locator('#route-pins circle').count(),2);
}
async function makeCard(){
 const ctx=await browser.newContext({viewport:{width:1200,height:630},deviceScaleFactor:1,reducedMotion:'reduce',timezoneId:'UTC',locale:'en-US'});
 try{
  const page=await openApp(ctx);await expectPreset(page);
  await page.assertClean();
  const art=await page.locator('#results').screenshot({animations:'disabled'});
  const card=await ctx.newPage();
  await card.setContent(`<!doctype html><style>
    *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;display:grid;grid-template-columns:385px 1fr;align-items:center;gap:34px;padding:40px 46px 40px 62px;font-family:system-ui;color:#f6f3e8;background:radial-gradient(ellipse at 85% 56%,#34484b,#162128 68%)}
    strong{font-size:15px;color:#f8cb76;letter-spacing:.16em}h1{font-size:76px;line-height:.98;letter-spacing:-.055em;margin:23px 0 18px}
    p{font-size:24px;line-height:1.35;color:#ccd9d3;max-width:13em}
    figure{display:grid;place-items:center;margin:0}img{display:block;max-width:100%;max-height:548px;object-fit:contain;border-radius:13px;box-shadow:0 10px 36px #102029}
  </style><div><strong>WINDOW SEAT PLANNER</strong><h1>Flight Sun Tracker</h1><p>See which side gets sun or shade along your route.</p></div><figure><img alt="" src="data:image/png;base64,${art.toString('base64')}"></figure>`);
  await card.locator('img').evaluate(img=>img.decode());
  return await card.screenshot({type:'jpeg',quality:85,animations:'disabled'});
 }finally{await ctx.close();}
}
