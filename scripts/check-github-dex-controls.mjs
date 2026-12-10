import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const manifest=JSON.parse(await readFile('public/generation-device/assets/exported/manifest.json','utf8'));
const base=process.env.DEX_TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true});
let controls=0,links=0,pointer=0,touch=0,effectLinks=0;
try{
  let page=await browser.newPage({viewport:{width:1280,height:1000},reducedMotion:'reduce'});
  const failures=[];page.on('pageerror',e=>failures.push(e.message));
  await mkdir('.scratch/github-dex-proof',{recursive:true});
  const go=async(d,extra={})=>{
    const url=new URL('/generation-device/',base);
    url.search=new URLSearchParams({pokedexgen:d.id,open:'1',...(d.generation==='IV-r'?{dexRemake:'1'}:{}),...extra});
    await page.goto(url.toString());await page.locator('html.dex-ready').waitFor();
    assert.equal(await page.locator('body').getAttribute('data-generation'),d.id);
  };
  for(const d of manifest.devices){
    await go(d);
    assert.equal(await page.locator('.hardware').count(),d.controls.length);
    await page.screenshot({path:'.scratch/github-dex-proof/'+d.id+'.png'});
    for(const c of d.controls){
      await go(d);
      const button=page.locator('[data-control="'+c.id+'"]');
      await button.press('Enter');
      assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1',d.id+' '+c.id);
      controls++;
      await go(d);
      await button.click();
      assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1',d.id+' pointer '+c.id);
      pointer++;
      await go(d,{dexControl:c.id});
      assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1',d.id+' linked '+c.id);
      assert.equal(await page.locator('#stage').getAttribute('data-last-action'),c.label);
      links++;
    }
    await go(d,{dexSection:'MOVES',dexItem:'PRODUCTIVITY CALLER',dexPage:'1',dexReader:'1'});
    assert.equal(await page.locator('#reader-content h2').textContent(),'PRODUCTIVITY CALLER');
    assert.match(await page.locator('#reader-content').textContent(),/25,000/);
    const shared=new URL(await page.locator('#share-view').getAttribute('href'),base);
    assert.equal(shared.searchParams.get('dexItem'),'PRODUCTIVITY CALLER');
    assert.equal(shared.searchParams.get('dexPage'),'1');
    await page.locator('#reader-controls [data-action="left"]').click();
    assert.equal(new URL(await page.locator('#share-view').getAttribute('href'),base).searchParams.get('dexPage'),'0');
    await go(d,{dexAction:'section-1',dexReader:'1'});
    assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1');
    await page.locator('#toggle').click();
    assert.equal(await page.locator('body').getAttribute('data-open'),'false');
  }
  // A real touch-enabled context; do not synthesize DOM click events.
  await page.close();
  page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  page.on('pageerror',e=>failures.push(e.message));
  for(const d of manifest.devices){
    await go(d,{dexReader:'1'});
    assert.equal(await page.locator('body').getAttribute('data-open'),'true');
    assert.equal(await page.locator('#reader').isVisible(),true);
    await page.screenshot({path:'.scratch/github-dex-proof/'+d.id+'-mobile.png'});
    for(const c of d.controls){
      await go(d,{dexReader:'1'});
      await page.locator('[data-control="'+c.id+'"]').tap();
      assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1',d.id+' touch '+c.id);
      touch++;
    }
  }
  await page.close();
  page=await browser.newPage({viewport:{width:1280,height:1000},reducedMotion:'no-preference'});
  page.on('pageerror',e=>failures.push(e.message));
  const byId=id=>manifest.devices.find(d=>d.id===id);
  // Real screen rows on the five touchscreen/reader designs, including HGSS.
  for(const d of manifest.devices.filter(d=>!d.controls.length)){
    await go(d,{dexReader:'1'});
    await page.locator('#reader-content [data-row="1"]').click();
    assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1');
    await page.locator('#reader-content [data-row="0"]').click();
    assert.equal(await page.locator('#stage').getAttribute('data-actions'),'2');
    await page.locator('#reader-controls [data-action="back"]').click();
    assert.equal(await page.locator('#stage').getAttribute('data-actions'),'3');
  }
  // Existing native effect buttons are used by the explicit deep-link dispatcher.
  for(const id of ['sun-moon','sword-shield','scarlet-violet']){
    await go(byId(id),{dexEffect:'device-effect'});
    assert.equal(await page.locator('#stage').getAttribute('data-facing'),'rear');
    await page.locator('#device-effect').click();
    assert.equal(await page.locator('#stage').getAttribute('data-facing'),'front');
    effectLinks++;
  }
  await go(byId('x'),{dexEffect:'device-effect'});
  assert.match(await page.locator('#effect-status').textContent(),/Scan|Scanning/);effectLinks++;
  for(const [id,label] of [['rotom-react','hello'],['rotom-curious','closer'],['rotom-surprised','surprised']]){
    await go(byId('sun-moon'),{dexEffect:id});
    assert.match(await page.locator('#effect-status').textContent(),new RegExp(label,'i'));effectLinks++;
  }
  await go(byId('sun-moon'),{dexEffect:'pause-motion'});
  assert.equal(await page.locator('#pause-motion').textContent(),'Resume motion');effectLinks++;
  await page.locator('#pause-motion').click();
  assert.equal(await page.locator('#pause-motion').textContent(),'Pause motion');
  // Release outside a native target must cancel the press.
  await go(byId('red'));
  const target=page.locator('[data-control="key-2"]');
  await target.scrollIntoViewIfNeeded();
  const rect=await target.boundingBox();
  await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);
  await page.mouse.down();await page.mouse.move(1,1);await page.mouse.up();
  assert.equal(await page.locator('#stage').getAttribute('data-actions'),'0');
  assert.equal(controls,47);assert.equal(links,47);assert.equal(pointer,47);assert.equal(touch,47);assert.equal(effectLinks,8);assert.deepEqual(failures,[]);
  console.log('PASS: 47 keyboard, 47 pointer, 47 touch, 47 deep links, 8 effects, 10 desktop/mobile views, screen navigation and pointer cancellation');
}finally{await browser.close();}
