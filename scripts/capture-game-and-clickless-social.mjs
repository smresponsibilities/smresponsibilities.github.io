import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { isolateGemBluffHtml } from './gem-bluff-test-html.mjs';
import { assertSocialJpeg } from './check-social-jpeg.mjs';
import { imageDimensions } from '../src/utils/seo-head.mjs';

const root = resolve('public');
const mime = { '.html':'text/html', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.woff2':'font/woff2', '.mjs':'text/javascript', '.svg':'image/svg+xml' };
const server = createServer(async (req,res) => {
  try {
    const pathname = new URL(req.url,'http://127.0.0.1').pathname;
    const path = resolve(root,'.'+(pathname.endsWith('/') ? pathname+'index.html' : pathname));
    if(!path.startsWith(root+sep)) throw Error('outside public');
    let bytes=await readFile(path);
    if(pathname==='/candy-elimination-game/') bytes=isolateGemBluffHtml(bytes.toString());
    res.setHeader('Content-Type',mime[extname(path)] ?? 'application/octet-stream');
    res.end(bytes);
  } catch { res.writeHead(404).end('Not found'); }
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
let browser;
try {
  browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || undefined });
  for(const kind of (process.argv.includes('--gem-only') ? ['gem'] : ['clickless','gem'])) {
    const first = await makeCard(kind);
    const second = await makeCard(kind);
    assert.deepEqual(first,second,kind+' card must be repeatable in fresh Chromium contexts');
    const file=kind==='gem' ? 'candy-elimination-game/assets/og-gem-bluff.png' : 'clickless/og-keyboard-grid-1200x630.jpg';
    if(kind==='gem'){
      assert.deepEqual(imageDimensions(first),[1200,630]);
      assert.equal(first.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      assert.ok(first.length<250000,'Gem social PNG must stay under 250 KB');
    }else assertSocialJpeg(first,'Clickless');
    await writeFile(resolve(root,file),first);
    console.log(file+' — '+first.length+' B, 1200×630, deterministic browser capture');
  }
} finally {
  await browser?.close();
  await new Promise(done=>server.close(done));
}

async function makeCard(kind) {
  const ctx=await browser.newContext({viewport:{width:1200,height:630},deviceScaleFactor:1,reducedMotion:'reduce',locale:'en-US'});
  try {
    await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/') ? r.continue() : r.abort());
    const app=await ctx.newPage();
    const errors=[];
    app.on('pageerror',e=>errors.push(e.message));
    let ui;
    if(kind==='clickless'){
      await app.goto(origin+'/clickless/');
      await app.locator('#grid').click();
      assert.equal(await app.locator('#overlay .cell').count(),300);
      ui=app.locator('#desktop');
    }else{
      await app.goto(origin+'/candy-elimination-game/');
      assert.equal(await app.locator('meta[name=gem-bluff-worker]').getAttribute('content'),'');
      await app.locator('.demo-slot .bead').first().waitFor();
      assert.equal(await app.locator('.demo-match').count(),2);
      // Capture the genuine default practice board without a production request.
      ui=app.locator('.table-demo');
    }
    await app.evaluate(()=>document.fonts.ready);
    await ui.scrollIntoViewIfNeeded();
    const capture=await ui.screenshot({animations:'disabled'});
    assert.deepEqual(errors,[]);
    const card=await ctx.newPage();
    const isGem=kind==='gem';
    const model=isGem ? {
      title:'Gem Bluff',tag:'COLOR DIVIDER CHALLENGE',detail:'Call a color. Clear the first match from the top and everything above it.',accent:'#e9cb90',bg:'#161c1d',panel:'#283a39',
    } : {
      title:'Clickless',tag:'KEYBOARD POINTER NAVIGATION',detail:'Try a letter-key target grid in the Browser Lab.',accent:'#cbf273',bg:'#10191d',panel:'#244036',
    };
    await card.setContent(`<!doctype html><style>
      *{box-sizing:border-box}body{margin:0;width:1200px;height:630px;padding:42px 44px 42px 54px;display:grid;grid-template-columns:${isGem? '410px 1fr':'350px 1fr'};gap:28px;align-items:center;
      background:${isGem?model.bg:`radial-gradient(ellipse at 78% 50%,${model.panel},${model.bg} 68%)`};color:#eef2e5;font-family:system-ui,sans-serif}
      h1{font-size:76px;line-height:1;margin:22px 0 18px;letter-spacing:-.055em}
      p{font-size:25px;line-height:1.36;max-width:14em;margin:0;color:#c8d3c8}
      strong{color:${model.accent};font-size:15px;letter-spacing:.12em}
      figure{margin:0;display:grid;place-items:center}img{display:block;max-width:100%;max-height:${isGem? "330px":"523px"};object-fit:contain;border:1px solid #64726a;border-radius:14px}
    </style><div><strong>${model.tag}</strong><h1>${model.title}</h1><p>${model.detail}</p></div><figure><img alt="" src="data:image/png;base64,${capture.toString('base64')}"></figure>`);
    await card.locator('img').evaluate(img=>img.decode());
    return await card.screenshot({type:isGem?'png':'jpeg',...(isGem?{}:{quality:85}),animations:'disabled'});
  } finally { await ctx.close(); }
}
