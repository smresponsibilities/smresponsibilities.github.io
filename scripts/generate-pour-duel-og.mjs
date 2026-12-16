// Reproducible social preview from the frozen, real Canvas 2D game, not a mockup.
import {chromium} from 'playwright-core';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {optimizeSocialPng} from './optimize-pour-duel-og.mjs';
const root=resolve('public'),assetDir=resolve(root,'pour-duel/assets');
const entry='restoreLocal();requestAnimationFrame(frame);';
let html=await readFile(resolve(root,'water-pouring-game/index.html'),'utf8');
const capture=await readFile('scripts/capture-pour-duel.mjs','utf8');
const hook=capture.split('const instrument=source=>source.replace(entry,`')[1].split('`);')[0];
assert.ok(html.includes(entry)&&hook.includes('surfaceAdvance'));
html=html.replace(entry,hook);
for(const name of await readdir(assetDir)){if(!name.endsWith('.webp'))continue;const data=(await readFile(resolve(assetDir,name))).toString('base64');html=html.replaceAll('/pour-duel/assets/'+name,'data:image/webp;base64,'+data);}
const browser=await chromium.launch({args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
try{
 const page=await browser.newPage({viewport:{width:1200,height:950},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setContent(html,{waitUntil:'load'});await page.waitForFunction(()=>window.captureControl&&['asset-painted-paper','asset-bottle-slender','asset-glass-tapered'].every(id=>document.getElementById(id).naturalWidth>0));
 await page.evaluate(()=>{captureControl.surfaceStart('watercolor');captureControl.surfaceAdvance(270,true);});
 const active=await page.locator('#scene').screenshot({animations:'disabled'});
 await page.evaluate(()=>{captureControl.surfaceAdvance(180,false);captureControl.confirm();captureControl.next();captureControl.advance(285);captureControl.confirm();});
 const reveal=await page.locator('#scene').screenshot({animations:'disabled'});
 assert.deepEqual(errors,[]);
 await page.setViewportSize({width:1200,height:630});
 const a='data:image/png;base64,'+active.toString('base64'),b='data:image/png;base64,'+reveal.toString('base64');
 await page.setContent('<!doctype html><html><head><style>*{box-sizing:border-box}body{margin:0;background:#fcf6eb;color:#352e31;font-family:Georgia,serif}main{width:1200px;height:630px;padding:35px 40px;overflow:hidden}h1{font-size:60px;font-weight:400;margin:0;line-height:1.1}p{font:400 23px system-ui,sans-serif;margin:8px 0 21px;color:#635652}.views{display:flex;gap:20px}.view{width:550px}.view img{width:550px;height:412px;display:block;object-fit:contain;border:1px solid #d9cbbd;border-radius:10px}.label{font:600 17px system-ui,sans-serif;margin-top:9px;color:#504742}footer{position:absolute;bottom:22px;right:40px;font:500 16px system-ui,sans-serif;color:#635652}</style></head><body><main><h1>Pour Duel · Fill the Cup</h1><p>Two players. Private pours. Closest to full wins.</p><div class="views"><div class="view"><img src="'+a+'"><div class="label">Pour privately</div></div><div class="view"><img src="'+b+'"><div class="label">Reveal together</div></div></div><footer>shivammahajan.com/water-pouring-game/</footer></main></body></html>',{waitUntil:'load'});
 await page.evaluate(()=>document.fonts.ready);
 const png=await page.screenshot({animations:'disabled',type:'png'});assert.equal(png.readUInt32BE(16),1200);assert.equal(png.readUInt32BE(20),630);
 const optimized=optimizeSocialPng(png);
 await writeFile(resolve(assetDir,'pour-duel-og-1200x630.png'),optimized.png);
 console.log('Generated actual game social card, 1200x630: '+JSON.stringify(optimized.report));
}finally{await browser.close();}
