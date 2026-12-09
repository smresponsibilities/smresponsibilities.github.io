import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = process.env.PROJECT_CARD_BASE_URL || 'http://127.0.0.1:4321';
const output = 'artifacts/project-cards';
await mkdir(output, {recursive:true});
const browser = await chromium.launch({headless:true});
try {
  for (const width of [390,1440]) {
    const page = await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
    for (const route of ['/projects/','/']) {
      await page.goto(base+route,{waitUntil:'domcontentloaded'});
      const cards = page.locator('.printed-project[data-project-name]');
      const count = await cards.count();
      if (route === '/projects/') assert.equal(count,15);
      else assert.ok(count>0,'Homepage cards missing');
      const names = await cards.evaluateAll(els=>els.map(el=>el.getAttribute('data-project-name')));
      assert.equal(new Set(names).size,count);
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        assert.equal(await card.locator('.dex-preview').count(),1,await card.getAttribute('data-project-name'));
        const images = await card.locator('img').evaluateAll(async els=>Promise.all(els.map(async img=>{
          img.loading='eager';
          try { await img.decode(); return {src:img.getAttribute('src'),ok:img.naturalWidth>0}; }
          catch { return {src:img.getAttribute('src'),ok:false}; }
        })));
        assert.ok(images.every(i=>i.ok),JSON.stringify(images.filter(i=>!i.ok)));
        const cardBounds = await card.boundingBox();
        assert.ok(cardBounds && cardBounds.x>=-1 && cardBounds.x+cardBounds.width<=width+1,'Card outside viewport');
        assert.ok(!(await card.locator('.project-link').allTextContents()).some(t=>/[↗→]/.test(t)));
      }
      const quiz=page.locator('.quiz-sample');
      if(await quiz.count()){
        await quiz.locator('button[data-answer="false"]').first().click();
        assert.equal(await quiz.locator('.quiz-score').textContent(),'0');
        await quiz.locator('.quiz-reset').click();
        await quiz.getByRole('button',{name:'WebSocket',exact:true}).click();
        assert.equal(await quiz.locator('.quiz-score').textContent(),'1');
        assert.match(await quiz.locator('.quiz-result').textContent(),/Correct/);
        await quiz.locator('.quiz-reset').click();
        assert.equal(await quiz.locator('.quiz-score').textContent(),'0');
      }
      const form=page.locator('.task-form');
      if(await form.count()){
        await form.getByRole('textbox',{name:'Task Name',exact:true}).fill('Preview task');
        await form.getByRole('textbox',{name:'Task Description',exact:true}).fill('Browser acceptance');
        await form.locator('input[type=date]').fill('2026-12-10');
        await form.locator('input[type=time]').fill('09:30');
        const swatches=form.locator('.swatches button');
        await swatches.nth(0).click(); await swatches.nth(1).click();
        assert.equal(await form.locator('.swatches button[aria-pressed=true]').count(),1);
        const url=page.url();
        await form.getByRole('button',{name:'Add Task',exact:true}).click();
        assert.match(await form.locator('.task-status').textContent(),/no task saved/);
        assert.equal(page.url(),url);
        await form.getByRole('button',{name:'Cancel',exact:true}).click();
        assert.equal(await form.getByRole('textbox',{name:'Task Name',exact:true}).inputValue(),'');
        assert.equal(await form.locator('.swatches button[aria-pressed=true]').count(),0);
      }
      await page.screenshot({path:output+'/'+(route==='/'?'home':'projects')+'-'+width+'.png',fullPage:true});
    }
    await page.close();
  }
} finally { await browser.close(); }
console.log('Project card browser acceptance passed');
