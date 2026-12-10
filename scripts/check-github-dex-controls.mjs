import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright-core';
const manifest=JSON.parse(await readFile('public/generation-device/assets/exported/manifest.json','utf8'));
const base=process.env.DEX_TEST_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({headless:true});
let controls=0,links=0;
try{
  const page=await browser.newPage({viewport:{width:1280,height:1000},reducedMotion:'reduce'});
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
      await go(d,{dexControl:c.id});
      assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1',d.id+' linked '+c.id);
      assert.equal(await page.locator('#stage').getAttribute('data-last-action'),c.label);
      links++;
    }
    await go(d,{dexAction:'section-1',dexReader:'1'});
    assert.equal(await page.locator('#stage').getAttribute('data-actions'),'1');
    await page.locator('#toggle').click();
    assert.equal(await page.locator('body').getAttribute('data-open'),'false');
  }
  await page.setViewportSize({width:390,height:844});
  for(const d of manifest.devices){
    await go(d,{dexReader:'1'});
    assert.equal(await page.locator('body').getAttribute('data-open'),'true');
    assert.equal(await page.locator('#reader').isVisible(),true);
    await page.screenshot({path:'.scratch/github-dex-proof/'+d.id+'-mobile.png'});
  }
  assert.equal(controls,47);assert.equal(links,47);assert.deepEqual(failures,[]);
  console.log('PASS: 47 physical keyboard actions, 47 deep links, 10 generation views and mobile reader checks');
}finally{await browser.close();}
