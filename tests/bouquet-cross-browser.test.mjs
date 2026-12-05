import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {firefox,webkit} from 'playwright-core';
const engine=process.env.BOUQUET_ENGINE||'firefox',launcher={firefox,webkit}[engine];
const root=resolve('public'),out='artifacts/bouquet/cross-browser/'+engine,mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'};
test(engine+' mobile and desktop gifting and export smoke',{timeout:300000},async()=>{
 assert.ok(launcher);await mkdir(out,{recursive:true});const server=createServer(async(req,res)=>{try{const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,'');const file=resolve(root,rel.endsWith('/')?rel+'index.html':rel);if(!file.startsWith(root+sep))throw Error('outside');const bytes=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{browser=await launcher.launch({headless:true});const page=await browser.newPage({viewport:{width:1200,height:900},reducedMotion:'reduce',acceptDownloads:true});const errors=[];page.on('pageerror',e=>errors.push(String(e)));const url='http://127.0.0.1:'+server.address().port+'/bouquet/';await page.goto(url);await page.waitForFunction(()=>document.querySelectorAll('#kind button').length===218&&document.querySelectorAll('#blooms>.bloom').length>0);
 await page.selectOption('#catalog-category','3D assets');assert.equal(await page.locator('#kind button:visible').count(),89);await page.locator('#catalog-search').fill('litchi');assert.equal(await page.locator('#kind button:visible').count(),1);await page.locator('#catalog-search').fill('');await page.selectOption('#catalog-category','All');
 await page.selectOption('#arrangement','lycheeHarvest');assert.equal(await page.locator('#blooms use[href="#lychee-art"]').count(),26);await page.screenshot({path:out+'/desktop.png'});await page.setViewportSize({width:390,height:844});await page.screenshot({path:out+'/mobile.png'});
 await page.locator('#gift-message').fill('Across browsers');await page.locator('#gift-message').dispatchEvent('change');await page.locator('#share-gift').click();const gift=await page.locator('#share-url').inputValue();assert.ok(gift.includes('#bouquet='));
 const receiver=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});receiver.on('pageerror',e=>errors.push(String(e)));await receiver.goto(gift);await receiver.locator('#gift-reveal').click();assert.equal(await receiver.locator('.controls').isVisible(),false);assert.equal(await receiver.locator('#gift-note').textContent(),'Across browsers');await receiver.screenshot({path:out+'/recipient.png'});await receiver.close();
 await page.selectOption('#export-aspect','square');const download=page.waitForEvent('download',{timeout:45000});await page.locator('[data-export="png"]').click();const file=await download;await file.saveAs(out+'/square.png');const png=await readFile(out+'/square.png');assert.equal(png.readUInt32BE(16),960);assert.equal(png.readUInt32BE(20),960);
 await page.selectOption('#arrangement','loveLetter');await page.locator('#living-duration').evaluate(n=>{n.value=4;n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));});
 const gifDownload=page.waitForEvent('download',{timeout:100000});await page.locator('[data-export="gif"]').click();const gifFile=await gifDownload;await gifFile.saveAs(out+'/square.gif');const gif=await readFile(out+'/square.gif');assert.equal(gif.subarray(0,6).toString(),'GIF89a');assert.equal(gif.readUInt16LE(6),480);assert.equal(gif.readUInt16LE(8),480);assert.equal(gif.at(-1),0x3b);
 const mp4Button=page.locator('[data-export="mp4"]');let video='unsupported';
 if(await mp4Button.isEnabled()){const videoDownload=page.waitForEvent('download',{timeout:100000});await mp4Button.click();const file=await videoDownload;await file.saveAs(out+'/square.mp4');const bytes=await readFile(out+'/square.mp4');assert.equal(bytes.subarray(4,8).toString(),'ftyp');video=await page.locator('#export-status').getAttribute('data-video-mode');assert.ok(['24fps','real-time'].includes(video),video);}
 else assert.equal(await page.locator('#mp4-note').isVisible(),true,'unsupported MP4 must be clearly disclosed');
 assert.deepEqual(errors,[]);await writeFile(out+'/result.json',JSON.stringify({engine,version:browser.version(),inventory:218,gift:true,squarePng:true,squareGif:true,video},null,2));
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
