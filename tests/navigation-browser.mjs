import { chromium, firefox, webkit } from 'playwright-core';
import { mkdir, readdir, writeFile, readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
const engine = process.env.BROWSER || 'chromium';
const baseline = process.env.BASELINE === '1';
const root = process.env.SITE_URL || 'http://127.0.0.1:4321';
const out = 'artifacts/navigation/' + (baseline ? 'before' : 'after') + '/' + engine;
await mkdir(out, {recursive:true});
const browser = await { chromium, firefox, webkit }[engine].launch();
const results = [];
const widths = [320,375,390,430,768,1024,1440,1920];
const routes = ['/', '/projects/', '/blog/', '/blog/timeline/', '/blog/milestones/', '/blog/archive/', '/timelines/', '/resume/', '/wordle-simulator/', '/productivity-caller-simulator/', '/clickless/', '/linkedin-business-card-animation/', '/Postie/', '/FEETODOWEBSITE/', '/Gamehub/', '/Wordle/', '/bouquet/'];
for (const prefix of ['projects','blog/archive','blog/month']) {
  for (const dir of await readdir('dist/'+prefix,{withFileTypes:true})) {
    if (dir.isDirectory() && await stat('dist/'+prefix+'/'+dir.name+'/index.html').then(x=>x.isFile(),()=>false)) routes.push('/'+prefix+'/'+dir.name+'/');
  }
}
const cases = widths.flatMap(width=>[1,2].map(dpr=>({route:'/projects/postie/',width,height:width<768?844:900,dpr,capture:true})));
cases.push({route:'/projects/postie/',width:844,height:390,dpr:2,capture:true},{route:'/projects/postie/',width:320,height:844,dpr:2,enlarge:true,capture:true});
if (!baseline) for (const route of new Set(routes)) for (const width of [390,1440]) cases.push({route,width,height:900,dpr:1});
try {
  for (const c of cases) {
    const page = await browser.newPage({viewport:{width:c.width,height:c.height},deviceScaleFactor:c.dpr, reducedMotion:'reduce'});
    const row = {...c,issues:[]};
    try {
      // Legacy routes are intentional external meta-refresh redirects, not app pages.
      // Verify the actual built HTML before a browser can leave our origin.
      if (['/Postie/','/FEETODOWEBSITE/','/Gamehub/','/Wordle/'].includes(c.route)) {
        const html=await readFile('dist'+c.route+'index.html','utf8');
        const expected='https://smresponsibilities.github.io'+c.route;
        assert.ok(html.includes('content="0; url='+expected+'"'),'meta refresh destination');
        assert.ok(html.includes('rel="canonical" href="'+expected+'"'),'canonical destination');
        assert.ok(html.includes('href="'+expected+'"'),'fallback link');
        row.redirectTarget=expected;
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
      row.pageOverflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    } catch(e){row.issues.push(String(e));}
    results.push(row); await page.close();
  }
} finally {await browser.close();await writeFile(out+'/results.json',JSON.stringify(results,null,2));}
const failures=results.filter(x=>x.issues.length);
console.log(JSON.stringify({engine,baseline,cases:results.length,failures},null,2));
if(!baseline)assert.equal(failures.length,0,'Navigation failures; inspect artifact results.json');
