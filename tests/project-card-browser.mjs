import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { projectCapture, freshCaptures } from '../src/data/projectCaptureEvidence.mjs';

const base = process.env.PROJECT_CARD_BASE_URL || 'http://127.0.0.1:4321';
const output = 'artifacts/project-cards';
await mkdir(output, {recursive:true});
await mkdir(output+'/high-resolution', {recursive:true});
const browser = await chromium.launch({headless:true});
try {
  for (const width of [390,1440]) {
    const page = await browser.newPage({viewport:{width,height:900},deviceScaleFactor:2,reducedMotion:'reduce'});
    for (const route of ['/projects/','/']) {
      await page.goto(base+route,{waitUntil:'domcontentloaded'});
      if(route==='/projects/'){const og=await page.request.get(base+'/candy-elimination-game/assets/og-gem-bluff.png');assert.equal(og.status(),200);assert.match(og.headers()['content-type'],/image\/png/);const bytes=await og.body();assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630)}
      const cards = page.locator('.printed-project[data-project-name]');
      const count = await cards.count();
      if (route === '/projects/') assert.equal(count,16);
      else assert.ok(count>0,'Homepage cards missing');
      assert.equal(await cards.filter({has:page.locator('h3',{hasText:'Gem Bluff'})}).count(),1,'Gem Bluff card missing');
      await page.waitForFunction(() => Array.from(document.querySelectorAll('.printed-project')).every(el=>el.dataset.cardReady==='true' && el.dataset.flippable==='true' && el.dataset.cardMode==='holo'));
      assert.equal(await cards.locator('.site-card-front').count(),count,'Card fronts');
      assert.equal(await cards.locator('.site-card-back').count(),count,'Card backs');
      assert.equal(await cards.locator('.site-card-foil').count(),count,'Holographic foil');
      assert.equal(await cards.locator('.site-card-glare').count(),count,'Glare effects');
      const catImages = await cards.filter({has:page.locator('h3',{hasText:'Productivity Caller'})}).locator('.native-pair img').evaluateAll(els=>els.map(el=>el.getAttribute('src')));
      assert.deepEqual(catImages,['/projects/card-visuals/v1.png','/projects/card-visuals/catcaller-home-original.png']);
      const freshExpected = {
        'ClickHouse Data Ingestion Tool':'006-clickhouse-import.png',
        'JobScraper Hourly':'008-jobscraper-catalogue.png',
        'Postie':'010-postie-response.png',
        'Python Game Arcade':'012-gamehub-hangman.png',
        'Terminal Wordle':'014-wordle-wasm.png',
      };
      for(const [canonical,file] of Object.entries(freshExpected)){
        const aliases = canonical==='Terminal Wordle' ? ['Terminal Wordle','Terminal Wordle in C'] : canonical==='ClickHouse Data Ingestion Tool' ? [canonical,'ClickHouse Ingestion Tool'] : canonical==='Postie' ? [canonical,'Postie API Client'] : [canonical];
        const target=cards.filter({has:page.locator('h3').filter({hasText:new RegExp('^(?:'+aliases.join('|')+')$')})});
        if(route==='/projects/') assert.equal(await target.count(),1,canonical);
        if(await target.count()) {
          const image=target.locator('.project-image-original > img');
          assert.equal(await image.count(),1,canonical+' approved capture count');
          await image.scrollIntoViewIfNeeded();
          const size=await image.evaluate(async img=>{await img.decode();return [img.naturalWidth,img.naturalHeight,img.getAttribute('src'),img.parentElement.getAttribute('href')];});
          assert.deepEqual(size,[2560,1700,'/projects/card-visuals/'+file,'/projects/card-visuals/'+file],canonical+' approved capture');
        }
      }
      const names = await cards.evaluateAll(els=>els.map(el=>el.getAttribute('data-project-name')));
      assert.equal(new Set(names).size,count);
      const canonicalOrder = ["Productivity Caller","SM'S DEX","Chaincode","QuizDeck","Shopify Insights","ClickHouse Data Ingestion Tool","Fertilizer Recommendation API","JobScraper Hourly","Flight Sun Tracker","Postie","TaskFlow & Daily Quotes","Python Game Arcade","Clickless","Terminal Wordle","2002 Days of Code Challenge","Gem Bluff"];
      const aliases = {"Terminal Wordle in C":"Terminal Wordle","ClickHouse Ingestion Tool":"ClickHouse Data Ingestion Tool"};
      for (const card of await cards.all()) {
        const name = await card.getAttribute('data-project-name');
        assert.equal(await card.locator('.printed-number strong').textContent(), String(canonicalOrder.indexOf(aliases[name] ?? name)+1).padStart(3,'0'), name+' approved number');
        assert.equal(await card.evaluate(el=>getComputedStyle(el).transitionDuration.split(',').every(s=>parseFloat(s)===0)),true,'Reduced motion transition still enabled');
      }
      if(route === '/projects/') {
        const items = await page.locator('script[type="application/ld+json"]').evaluateAll(scripts=>scripts.flatMap(s=>{try {return JSON.parse(s.textContent)['@graph'] || [];} catch {return [];}}).find(n=>n['@type']==='CollectionPage')?.mainEntity?.itemListElement);
        const extras = await page.locator('[data-catalog-extra]').evaluateAll(entries=>entries.map(entry=>{
          const link = entry.querySelector('a');
          return {name:entry.dataset.catalogExtra, label:link?.textContent.trim(), route:link?.getAttribute('href')};
        }));
        assert.deepEqual(extras.map(({name,route})=>[name,route]), [
          ['Pour Duel','/water-pouring-game/'],
          ['Digital Bouquet Maker','/bouquet/'],
        ], 'Catalog extras must have visible launch links');
        for (const {name,label} of extras) assert.ok(label?.startsWith(name),name+' visible link label');
        const catalogNames = [...names,...extras.map(({name})=>name)];
        assert.deepEqual(items?.map(i=>i.name),catalogNames,'Structured data matches approved cards and extra work samples');
        assert.deepEqual(items?.map(i=>i.position),catalogNames.map((_,i)=>i+1),'Structured data positions');
        assert.deepEqual(items.slice(names.length).map(i=>new URL(i.url).pathname),extras.map(({route})=>route),'Extra catalog links match schema targets');
      }
      const expectedLogos = {
        'Productivity Caller':'/projects/card-logos/catcaller.png',
        "SM'S DEX":'/favicon-sm-complete.svg',
        Chaincode:'/projects/card-logos/chaincode.svg',
        'Flight Sun Tracker':'/projects/card-logos/flight-sun.svg',
        'JobScraper Hourly':'/projects/card-logos/jobscraper.png',
        Postie:'/projects/card-logos/postie.png',
        'TaskFlow & Daily Quotes':'/projects/card-logos/taskflow.jpg',
        Clickless:'/projects/card-logos/clickless.svg',
      };
      assert.ok(names.includes("SM'S DEX"),'Canonical DEX title missing');
      if(route === '/projects/') {
        assert.ok(names.includes('TaskFlow & Daily Quotes'),'Canonical TaskFlow title missing');
        assert.equal(await cards.locator('.project-identity').count(),8,'Verified logo coverage');
      }
      for (const card of await cards.all()) {
        await card.scrollIntoViewIfNeeded();
        const name = await card.getAttribute('data-project-name');
        const identity = card.locator('.project-identity');
        if(expectedLogos[name]) {
          assert.equal(await identity.count(),1,name+' logo missing');
          assert.equal(await identity.getAttribute('src'),expectedLogos[name]);
        } else {
          assert.equal(await identity.count(),0,name+' unexpected logo');
        }
        assert.equal(await card.locator('.dex-preview').count(),1,await card.getAttribute('data-project-name'));
        const images = await card.locator('img').evaluateAll(async els=>Promise.all(els.map(async img=>{
          img.loading='eager';
          try { await img.decode(); return {src:img.getAttribute('src'),ok:img.naturalWidth>0}; }
          catch { return {src:img.getAttribute('src'),ok:false}; }
        })));
        assert.ok(images.every(i=>i.ok),JSON.stringify(images.filter(i=>!i.ok)));
        // Image decoding alone cannot detect a fixed-height parent cutting off content.
        const clipping = await card.evaluate(el => {
          const art = el.querySelector('.printed-art');
          const figure = art?.querySelector('.dex-preview');
          if (!art || !figure) return ['missing artwork'];
          const bounds = art.getBoundingClientRect();
          const nodes = [figure, ...figure.querySelectorAll('img, figcaption, .quiz-sample, .task-canvas, input, textarea, button:not([hidden])')];
          return nodes.filter(node => {
            const r = node.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && (r.top < bounds.top - 2 || r.bottom > bounds.bottom + 2 || r.left < bounds.left - 2 || r.right > bounds.right + 2);
          }).map(node => node.tagName + '.' + node.className);
        });
        assert.deepEqual(clipping, [], name + ' artwork clipped at ' + width + 'px');
        const sourceImages = await card.locator('.project-image-original > img').evaluateAll(nodes => nodes.map(img => ({
          source: img.getAttribute('src'), original: img.parentElement.getAttribute('href'),
          intrinsicWidth: img.naturalWidth, intrinsicHeight: img.naturalHeight,
          renderedWidth: img.getBoundingClientRect().width,
          renderedHeight: img.getBoundingClientRect().height
        })));
        for (const img of sourceImages) {
          assert.equal(img.source,img.original,name+' original-image link');
          assert.ok(img.intrinsicWidth>0 && img.intrinsicHeight>0,name+' source dimensions');
          assert.ok(Math.abs(img.renderedWidth/img.renderedHeight-img.intrinsicWidth/img.intrinsicHeight)<0.08,name+' image aspect ratio');
        }
        const cardBounds = await card.boundingBox();
        assert.ok(cardBounds && cardBounds.x>=-1 && cardBounds.x+cardBounds.width<=width+1,'Card outside viewport');
        assert.ok(!(await card.locator('.project-link').allTextContents()).some(t=>/[↗→]/.test(t)));
      }
      const quiz=page.locator('.quiz-sample');
      assert.equal(await quiz.count(),1,'QuizDeck interactive preview missing');
      if(await quiz.count()){
        assert.equal(await quiz.locator('button[data-answer][aria-pressed="false"]').count(),4);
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
      if(route === '/projects/') assert.equal(await form.count(),1,'TaskFlow interactive preview missing');
      if(await form.count()){
        await form.getByRole('button',{name:'Add Task',exact:true}).click();
        assert.equal(await form.evaluate(el=>el.checkValidity()),false);
        assert.equal(await form.locator('.task-status').textContent(),'');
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
      await page.screenshot({path:output+'/'+(route==='/'?'home':'projects')+'-'+width+'.png',fullPage:true,scale:'css'});
      if (route === '/projects/') {
        for (const card of await cards.all()) {
          const number = await card.locator('.printed-number strong').textContent();
          await card.screenshot({path:output+'/high-resolution/'+number+'-'+width+'-2x.png',scale:'device',animations:'disabled'});
        }
      }
    }
    for (const {slug} of Object.values(freshCaptures)) {
      const capture=projectCapture(slug);
      await page.goto(base+'/projects/'+slug+'/',{waitUntil:'domcontentloaded'});
      const figure=page.locator('[data-project-capture="'+slug+'"]');
      assert.equal(await figure.count(),1,slug+' case-study evidence');
      const image=figure.locator('img');
      await image.scrollIntoViewIfNeeded();
      const info=await image.evaluate(async img=>{await img.decode();const rect=img.getBoundingClientRect();return {width:img.naturalWidth,height:img.naturalHeight,src:img.getAttribute('src'),alt:img.alt,href:img.parentElement.getAttribute('href'),left:rect.left,right:rect.right,ratio:rect.width/rect.height};});
      assert.deepEqual([info.width,info.height,info.src,info.href,info.alt],[capture.width,capture.height,capture.src,capture.src,capture.alt],slug);
      assert.ok(info.left>=-1 && info.right<=width+1 && Math.abs(info.ratio-capture.width/capture.height)<.02,slug+' image bounds');
      assert.ok((await figure.locator('figcaption').textContent()).includes(capture.caption),slug+' provenance caption');
      const absolute='https://shivammahajan.com'+capture.src;
      assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),absolute,slug+' OG');
      assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'),absolute,slug+' Twitter');
      const graph=await page.locator('script[type="application/ld+json"]').evaluateAll(nodes=>nodes.flatMap(n=>JSON.parse(n.textContent)['@graph']||[]));
      assert.ok(graph.some(n=>n['@type']==='TechArticle'&&n.image===absolute),slug+' structured data');
      await figure.screenshot({path:output+'/high-resolution/case-'+slug+'-'+width+'-2x.png',scale:'device',animations:'disabled'});
    }
    await page.goto(base+'/wordle-simulator/',{waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('meta[property="og:image"]').getAttribute('content'),'https://shivammahajan.com'+projectCapture('wordle').src);
    assert.equal(await page.locator('meta[name="twitter:image"]').getAttribute('content'),'https://shivammahajan.com'+projectCapture('wordle').src);
    // Actual evidence follows the simulator, not the other way around.
    const simulatorPages = [
      {route:'/wordle-simulator/',anchor:'#grid-container',images:[['014-wordle-wasm.png',2560,1700]]},
      {route:'/productivity-caller-simulator/',anchor:'#simulator',images:[['v1.png',1080,2340],['catcaller-home-original.png',1080,2340]]},
      {route:'/clickless/',anchor:'#lab',images:[['clickless-native-settings.png',960,788]]}
    ];
    for(const entry of simulatorPages){
      await page.goto(base+entry.route,{waitUntil:'domcontentloaded'});
      const section=page.locator('#actual-application');
      assert.equal(await section.count(),1,entry.route);
      assert.ok(await page.locator(entry.anchor).evaluate(el=>Boolean(el.compareDocumentPosition(document.getElementById('actual-application'))&Node.DOCUMENT_POSITION_FOLLOWING)),entry.route+' simulator first');
      const images=section.locator('img');
      assert.equal(await images.count(),entry.images.length,entry.route);
      for(let i=0;i<entry.images.length;i++){
        const [file,w,h]=entry.images[i];const img=images.nth(i);
        await img.scrollIntoViewIfNeeded();
        const info=await img.evaluate(async el=>{await el.decode();const r=el.getBoundingClientRect();return [el.naturalWidth,el.naturalHeight,el.getAttribute('src'),el.parentElement.getAttribute('href'),r.left,r.right];});
        const src='/projects/card-visuals/'+file;
        assert.deepEqual(info.slice(0,4),[w,h,src,src],entry.route+' '+file);
        assert.ok(info[4]>=-1&&info[5]<=width+1,entry.route+' image bounds');
      }
      await section.screenshot({path:output+'/high-resolution/simulator-'+entry.route.split('/')[1]+'-'+width+'-2x.png',scale:'device',animations:'disabled'});
    }
    await page.close();
  }
  const effects = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'no-preference'});
  await effects.goto(base+'/projects/',{waitUntil:'domcontentloaded'});
  const effectCards=effects.locator('.printed-project[data-project-name]');
  for (const card of await effectCards.all()) {
    await effects.mouse.move(0,0);
    await card.scrollIntoViewIfNeeded();
    const initial=await card.evaluate(el=>getComputedStyle(el).borderTopColor);
    // Idle holo cards intentionally disable transitions while transforms update every frame.
    // Validate the observable hover result instead of requiring a nonzero idle duration.
    await card.hover();
    await effects.waitForFunction(el=>getComputedStyle(el).borderTopColor==='rgb(214, 178, 153)',await card.elementHandle());
    assert.notEqual(initial,'rgb(214, 178, 153)','Hover did not change border');
  }
  await effects.mouse.move(0,0);
  const keyboardQuiz=effects.locator('.quiz-sample');
  await keyboardQuiz.getByRole('button',{name:'HTTP',exact:true}).focus();
  await effects.keyboard.press('Tab');
  const answer=keyboardQuiz.getByRole('button',{name:'WebSocket',exact:true});
  assert.equal(await answer.evaluate(el=>el===document.activeElement),true,'Quiz keyboard navigation');
  assert.equal(await answer.evaluate(el=>el.matches(':focus-visible')),true,'Keyboard focus indicator');
  assert.equal(await keyboardQuiz.evaluate(el=>getComputedStyle(el.closest('.printed-project')).outlineStyle),'solid');
  await effects.keyboard.press('Space');
  assert.equal(await keyboardQuiz.locator('.quiz-score').textContent(),'1','Keyboard answer activation');
  assert.equal(await keyboardQuiz.locator('.quiz-reset').evaluate(el=>el===document.activeElement),true,'Reset focus');
  await effects.keyboard.press('Enter');
  assert.equal(await keyboardQuiz.locator('.quiz-score').textContent(),'0','Keyboard reset');
  await effects.close();
} finally { await browser.close(); }
console.log('Project card browser acceptance passed');
