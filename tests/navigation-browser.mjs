import { chromium, firefox, webkit } from 'playwright-core';
import { mkdir, readdir, writeFile, readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const engine = process.env.BROWSER || 'chromium';
const baseline = process.env.BASELINE === '1';
const root = process.env.SITE_URL || 'http://127.0.0.1:4321';
const out = 'artifacts/navigation/' + (baseline ? 'before' : 'after') + '/' + engine;
await mkdir(out, {recursive:true});
if (!baseline) execFileSync(process.execPath, ['scripts/test-flight-sun-browser.mjs', engine], {stdio:'inherit'});
const browser = await { chromium, firefox, webkit }[engine].launch(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});
const results = [];
const posts = JSON.parse(await readFile('src/data/linkedin-posts.json','utf8'));
const editorial = baseline ? null : JSON.parse(await readFile('src/data/timeline-editorial.json','utf8'));
const widths = [320,375,390,430,768,1024,1440,1920];
const routes = ['/', '/projects/', '/blog/', '/blog/timeline/', '/blog/milestones/', '/blog/day-1200/', '/blog/day-1241/', '/blog/day-632/', '/blog/archive/', '/timelines/', '/resume/', '/wordle-simulator/', '/productivity-caller-simulator/', '/clickless/', '/linkedin-business-card-animation/', '/Postie/', '/FEETODOWEBSITE/', '/Gamehub/', '/Wordle/', '/bouquet/', '/flight-sun-tracker/'];
for (const prefix of ['projects','blog/archive','blog/month']) {
  for (const dir of await readdir('dist/'+prefix,{withFileTypes:true})) {
    if (dir.isDirectory() && await stat('dist/'+prefix+'/'+dir.name+'/index.html').then(x=>x.isFile(),()=>false)) routes.push('/'+prefix+'/'+dir.name+'/');
  }
}
const canonicalOrigin = 'https://shivammahajan.com';
const previousOrigin = 'https://smresponsibilities.github.io';
const legacyTargets = {
  '/Postie/': '/postie/',
  '/FEETODOWEBSITE/': '/projects/taskflow/',
  '/Gamehub/': '/projects/python-game-arcade/',
  '/Wordle/': '/wordle-simulator/',
};
const cases = widths.flatMap(width=>[1,2].map(dpr=>({route:'/projects/postie/',width,height:width<768?844:900,dpr,capture:true})));
cases.push({route:'/projects/postie/',width:844,height:390,dpr:2,capture:true},{route:'/projects/postie/',width:320,height:844,dpr:2,enlarge:true,capture:true});
if (!baseline) for (const route of new Set(routes)) for (const width of [390,1440]) cases.push({route,width,height:900,dpr:1,capture:['/flight-sun-tracker/','/blog/timeline/','/blog/milestones/','/blog/archive/','/blog/archive/1101-1200/'].includes(route)});
if (baseline) for (const route of Object.keys(legacyTargets)) cases.push({route,width:390,height:900,dpr:1,capture:false});
if (!baseline) for (const width of [320,375,430,768,1024,1920]) cases.push({route:'/blog/timeline/',width,height:900,dpr:2,capture:true});
try {
  for (const c of cases) {
    const page = await browser.newPage({viewport:{width:c.width,height:c.height},deviceScaleFactor:c.dpr, reducedMotion:'reduce'});
    const row = {...c,issues:[]};
    try {
      // Inspect built redirects before a browser can leave the preview origin.
      if (Object.hasOwn(legacyTargets, c.route)) {
        const html = await readFile('dist' + c.route + 'index.html', 'utf8');
        const target = legacyTargets[c.route];
        const canonical = canonicalOrigin + target;
        const candidates = c.route === '/Postie/' ? [[target, canonical, target]] : [[canonical, canonical, canonical]];
        if (baseline && c.route !== '/Postie/') {
          const old = previousOrigin + c.route;
          candidates.push([old, old, old]);
        }
        const matching = candidates.find(([refresh, canonicalUrl, fallback]) =>
          html.includes('http-equiv="refresh" content="0; url=' + refresh + '"') &&
          html.includes('rel="canonical" href="' + canonicalUrl + '"') &&
          html.includes('<a href="' + fallback + '"'));
        assert.ok(matching, 'Legacy redirect must use one consistent expected destination: ' + c.route);
        row.redirectTarget = matching[1];
        results.push(row); await page.close(); continue;
      }
      const response=await page.goto(root+c.route,{waitUntil:'domcontentloaded',timeout:20000});
      if (!response?.ok()) throw Error('HTTP '+response?.status());
      if(c.enlarge) await page.addStyleTag({content:'html { font-size: 200% !important; }'});
      await page.evaluate(()=>document.fonts.ready);
      const header=page.locator('.portfolio-header').first();
      const toggle=page.locator('#menu-toggle');
      if (await header.count() && await toggle.count()) {
        const layout=await header.evaluate(el=>{
          const nav=el.querySelector('nav');
          const controls=[...nav.querySelectorAll('a,button')].filter(x=>x.getClientRects().length).map(x=>({text:x.textContent.trim(),rect:x.getBoundingClientRect().toJSON()}));
          return {height:el.getBoundingClientRect().height,width:el.getBoundingClientRect().width,controls,subpage:el.classList.contains('is-subpage')};
        });
        row.layout=layout;
        if(layout.subpage && !c.enlarge && layout.controls.some(x=>Math.abs(x.rect.top-layout.controls[0].rect.top)>3))row.issues.push('navigation wraps');
        if(layout.controls.some(x=>x.rect.left< -1||x.rect.right>c.width+1))row.issues.push('control outside viewport');
        const name=c.route.replaceAll('/','_')+'-'+c.width+'-'+c.height+'-dpr'+c.dpr+(c.enlarge?'-large':'');
        if(c.capture) await page.screenshot({path:out+'/'+name+'-closed.png'});
        await toggle.click({timeout:5000});
        const drawer=page.locator('#site-drawer');
        if(!await drawer.isVisible())row.issues.push('drawer not visible');
        if(c.capture) await page.screenshot({path:out+'/'+name+'-open.png'});
        if(!baseline){
          if(await toggle.getAttribute('aria-expanded')!=='true')row.issues.push('expanded state incorrect');
          if(!await drawer.evaluate(el=>el.matches(':modal')))row.issues.push('not native modal');
          for(let i=0;i<25;i++){await page.keyboard.press('Tab');if(!await drawer.evaluate(el=>el.contains(document.activeElement)||document.activeElement===document.body)){row.issues.push('focus escaped drawer');break}}
        }
        await page.keyboard.press('Escape');
        await drawer.waitFor({state:'hidden',timeout:4000});
        if(!baseline && !await toggle.evaluate(el=>el===document.activeElement))row.issues.push('focus not restored');
      } else row.independentNavigation=true;
      if (!baseline && editorial && (c.route === '/blog/timeline/' || c.route === '/blog/archive/' || /^\/blog\/archive\/\d+-\d+\/$/.test(c.route))) {
        const cards = page.locator('.chapter-card');
        const match = c.route.match(/archive\/(\d+)-/);
        const expected = match ? editorial.chapters.filter(x=>x.lo===Number(match[1])) : editorial.chapters;
        assert.equal(await cards.count(),expected.length,'Chapter card count');
        for (const chapter of expected) {
          const card = cards.filter({has:page.locator('.chapter-title').filter({hasText:chapter.title})});
          assert.equal(await card.count(),1,'Reviewed chapter title '+chapter.lo);
          assert.equal((await card.locator('.chapter-description').textContent()).trim(),chapter.recap);
          assert.ok(await card.evaluate(el=>{const box=el.getBoundingClientRect();const copy=el.querySelector('.chapter-copy').getBoundingClientRect();return copy.top>=box.top-2&&copy.bottom<=box.bottom+2&&copy.left>=box.left-2&&copy.right<=box.right+2;}),'Chapter copy clipped '+chapter.lo);
        }
        if(c.capture) await page.screenshot({path:out+'/chapters-'+c.route.replaceAll('/','_')+'-'+c.width+'.png'});
      }
      if (!baseline && c.route === '/blog/timeline/') {
        await page.locator('#btn-view-centuries').focus();
        await page.keyboard.press('ArrowRight');
        await page.locator('#view-panel-daily').waitFor({state:'visible'});
        assert.equal(await page.locator('.timeline-item').count(),posts.length,'All journal records hydrated');
        const ids = await page.locator('.timeline-item').evaluateAll(els=>els.map(x=>x.id));
        assert.equal(new Set(ids).size,ids.length,'Daily feed duplicate DOM IDs');
        const search=page.locator('#timeline-search');
        await search.fill('day 632');
        assert.equal(await page.locator('.timeline-item:visible').count(),2,'Same-day posts retained');
        await search.fill('day 1200');
        assert.equal(await page.locator('.timeline-item:visible').count(),1,'Exact day filtering');
        assert.ok(await page.locator('#day-1200').isVisible());
        assert.ok((await page.locator('#day-1200').textContent()).includes('Editorial summary'));
        await search.fill('day 345');
        assert.equal(await page.locator('.timeline-item:visible').count(),0,'Missing day must not invent a post');
        await search.fill('spice things up');
        assert.ok(await page.locator('#day-100').isVisible(),'Search must match original text beyond the preview');
        if(c.capture) await page.screenshot({path:out+'/timeline-search-'+c.width+'.png'});
      }
      row.pageOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    } catch(e){row.issues.push(String(e));}
    results.push(row); await page.close();
  }
} finally {await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
const failures=results.filter(x=>x.issues.length);
console.log(JSON.stringify({engine,baseline,cases:results.length,failures},null,2));
if(!baseline)assert.equal(failures.length,0,'Navigation failures; inspect artifact results.json');
