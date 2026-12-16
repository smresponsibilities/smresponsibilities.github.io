import {chromium} from 'playwright-core';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const m=JSON.parse(await readFile('public/generation-device/assets/exported/manifest.json','utf8'));
const base=process.env.DEX_TEST_URL||'http://127.0.0.1:4173';
const out='.scratch/github-dex-proof/touch-sliders';
await mkdir(out,{recursive:true});
const browser=await chromium.launch();
const results=[];
for(const reducedMotion of ['reduce','no-preference']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion});
  const page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const stage=page.locator('#stage'),handle=page.locator('#slide-handle');
  async function settle(open){
    await page.waitForFunction(v=>document.body.dataset.open===String(v)&&Number(document.querySelector('#stage').dataset.progress)===(v?1:0),open,{timeout:10000});
    assert.equal(await handle.getAttribute('aria-expanded'),String(open));
    assert.equal(await page.locator('#power').isDisabled(),!open);
  }
  async function drag(open,kind='full'){
    await handle.scrollIntoViewIfNeeded();
    const b=await handle.boundingBox(),t=await page.locator('#slide-track').boundingBox();
    assert.ok(b&&t);
    const x=b.x+b.width/2,y=b.y+b.height/2;
    const end=kind==='full'?(open?t.x+t.width-b.width/2-5:t.x+b.width/2+5):x+(open?1:-1)*(kind==='short'?8:Math.min(65,t.width*.2));
    const touch=(type,px)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:typeof px==='number'?[{x:px,y,id:1}]:[]});
    await touch('touchStart',x);
    for(let i=1;i<=8;i++){await touch('touchMove',x+(end-x)*i/8);await page.waitForTimeout(25);}
    await touch(kind==='cancel'?'touchCancel':'touchEnd');
    await settle(kind==='full'?open:!open);
    // Separate gestures from subsequent taps; Chromium can suppress a tap
    // immediately after a canceled gesture while touch scrolling settles.
    await page.waitForTimeout(350);
  }
  try{
    for(const d of m.devices){
      const u=new URL('/generation-device/',base);
      u.search=new URLSearchParams({pokedexgen:d.id,open:'0',dexReader:'1',...(d.generation==='IV-r'?{dexRemake:'1'}:{})});
      await page.goto(u.href);await page.locator('html.dex-ready').waitFor();await settle(false);
      assert.equal(await page.locator('#reader').isVisible(),false);
      assert.equal(await page.locator('.hardware:not(:disabled)').count(),0);
      await drag(true,'short');await drag(true,'cancel');await drag(true);
      await page.locator('#reader-content .screen-heading').getByText('MAIN MENU',{exact:true}).waitFor();
      const moves=page.locator('#reader-content .screen-row').filter({hasText:'MOVES'});
      await moves.scrollIntoViewIfNeeded();await moves.tap();
      const project=page.locator('#reader-content .screen-row').filter({hasText:'PRODUCTIVITY CALLER'});
      await project.waitFor({timeout:5000});
      await project.scrollIntoViewIfNeeded();await project.tap();
      await page.locator('#reader-content h2').filter({hasText:'PRODUCTIVITY CALLER'}).waitFor({timeout:5000});
      const before=await page.locator('#reader-content').textContent();
      assert.match(before,/PRODUCTIVITY CALLER/);
      await drag(false);
      assert.equal(await page.locator('#reader').isVisible(),false);
      await drag(true);
      assert.equal(await page.locator('#reader-content').textContent(),before,'selection not restored '+d.id);
      const power=page.locator('#power');
      await power.scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>{const b=document.querySelector('#power');const r=b.getBoundingClientRect();return !b.disabled&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#power')===b;});
      await power.tap();
      await page.locator('#reader-content h2').getByText('Power off',{exact:true}).waitFor({timeout:5000});
      assert.equal(await power.textContent(),'Power on');
      assert.match(await page.locator('#reader-content').textContent(),/Power off/);
      assert.equal(await page.locator('.hardware:not(:disabled)').count(),d.controls.filter(c=>c.action==='power').length);
      await power.tap();
      await page.locator('#reader-content h2').filter({hasText:'PRODUCTIVITY CALLER'}).waitFor({timeout:5000});
      assert.equal(await power.textContent(),'Power off');
      assert.equal(await page.locator('#reader-content').textContent(),before);
      await page.locator('#toggle').tap();await settle(false);
      await page.locator('#toggle').tap();await settle(true);
      await page.screenshot({path:out+'/'+d.id+'-'+reducedMotion+'.png'});
      results.push({id:d.id,reducedMotion,shortDrag:true,touchCancel:true,openCloseReopen:true,selectionPreserved:true,powerRoundTrip:true,touchToggle:true});
      await writeFile(out+'/results.json',JSON.stringify(results,null,2));
    }
    assert.deepEqual(errors,[]);
  }catch(e){await page.screenshot({path:out+'/failure-'+reducedMotion+'.png',fullPage:true}).catch(()=>{});throw e;}finally{await ctx.close();}
}
await browser.close();
assert.equal(results.length,20);
console.log('PASS: 20 device/motion combinations with real touch slider, cancellation, reopening, selection preservation and power');
