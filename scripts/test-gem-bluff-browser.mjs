import {isolateGemBluffHtml} from './gem-bluff-test-html.mjs';
import {chromium,firefox,webkit} from 'playwright-core';
import {createServer} from 'node:http';import {readFile,mkdir} from 'node:fs/promises';import {resolve} from 'node:path';import assert from 'node:assert/strict';
const root=resolve('public/candy-elimination-game');const source=await readFile(resolve(root,'index.html'),'utf8');assert.equal((source.match(/<span data-nosnippet aria-hidden="true"><select id="(?:mode|balanced)" hidden/g)||[]).length,2,'hidden state mirrors must be excluded from snippets');assert.match(source,/<select id="mode" hidden[^>]*>[\s\S]*?<\/select><\/span>/);assert.match(source,/<select id="balanced" hidden[^>]*>[\s\S]*?<\/select><\/span>/);const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';if(path==='fonts/departure-mono-latin.woff2'){res.setHeader('Content-Type','font/woff2');res.end(await readFile(resolve('public',path)));return}if(!/^(?:assets\/)?[a-z0-9.-]+$/.test(path))throw Error();const data=await readFile(resolve(root,path));res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.webp')?'image/webp':path.endsWith('.png')?'image/png':path.endsWith('.woff2')?'font/woff2':'text/html');res.end(path==='index.html'?isolateGemBluffHtml(data.toString()):data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;await mkdir('gem-bluff-evidence',{recursive:true});
async function checkRoundGeometry(page, selector, name) {
 for(const [width,height] of [[320,568],[390,844],[768,1024],[1280,900]]){
  await page.setViewportSize({width,height});
  const errors=await page.locator(selector).evaluate(root=>{
   const problems=[];
   for(const first of root.querySelectorAll('.slot > .bead')){
    const gem=first.getBoundingClientRect(),slot=first.parentElement.getBoundingClientRect();
    if(gem.left<slot.left-1||gem.top<slot.top-1||gem.right>slot.right+1||gem.bottom>slot.bottom+1)problems.push('gem exceeds its slot');
   }
   for(const control of root.querySelectorAll('[data-add],[data-call],#confirm,#lock,.actions button')){
    const box=control.getBoundingClientRect();
    if(box.height<44||box.left<0||box.right>innerWidth)problems.push((control.dataset.add??control.dataset.call??control.id)+' control is clipped or below 44px');
   }
   const selected=root.querySelector('[data-call][aria-pressed="true"]');
   if(selected){
    const preview=root.querySelector('.call-preview').getBoundingClientRect();
    const confirm=root.querySelector('#confirm').getBoundingClientRect();
    if(confirm.top-preview.bottom<6)problems.push('preview and confirm are crowded');
   }
   return problems;
  });
  assert.deepEqual(errors,[],name+' '+selector+' at width '+width);
 }
}

async function checkResultLayout(page, name) {
 const finish=page.locator('.finish');
 assert.equal(await page.evaluate(()=>document.activeElement.matches('.finish h2')),true,name+' result heading receives focus on entry');
 const live=finish.locator('.reaction-live');
 assert.equal(await live.getAttribute('role'),'status');
 assert.equal(await live.textContent(),'');
 assert.notEqual(await live.evaluate(e=>getComputedStyle(e).display),'none');
 const readingOrder=await finish.evaluate(el=>Array.from(el.children).map(child=>child.className));
 assert.deepEqual(readingOrder,['result-banner','reveal-stage','reactions','result-actions'],name+' result reading order');
 assert.equal(await finish.locator('.gem-rain').count(),0,name+' reduced motion must omit gem rain');
 for(const [width,height] of [[320,568],[390,844],[480,800],[760,900],[761,900],[1280,900]]){
  await page.setViewportSize({width,height});
  const boxes=await finish.evaluate(el=>{
   const box=s=>el.querySelector(s).getBoundingClientRect().toJSON();
   return {
    banner:box('.result-banner'), reveal:box('.reveal-stage'), reactions:box('.reactions'),
    actions:box('.result-actions'), buttons:Array.from(el.querySelectorAll('[data-reaction],#next,#replay,.reaction-compose button'),b=>b.getBoundingClientRect().toJSON()),
    contentWidth:document.documentElement.scrollWidth, commentFont:parseFloat(getComputedStyle(el.querySelector('#round-comment')).fontSize)
   };
  });
  assert(boxes.contentWidth<=width,name+' result overflow at '+width);
  assert.equal(boxes.buttons.length,13);
  for(const btn of boxes.buttons){
   assert(btn.width>=44&&btn.height>=44,name+' target below 44px at '+width);
   assert(btn.left>=0&&btn.right<=width,name+' result control outside viewport at '+width);
  }
  assert(boxes.commentFont>=16,name+' comment input should not trigger iOS text zoom');
  if(width<=760) assert(boxes.banner.bottom<boxes.reveal.top,name+' reveal should follow result on mobile');
  else assert(boxes.banner.right<boxes.reveal.left,name+' reveal should use the desktop side column');
  assert(Math.max(boxes.banner.bottom,boxes.reveal.bottom)<boxes.reactions.top,name+' reactions should follow result and reveal');
  assert(boxes.reactions.bottom<boxes.actions.top,name+' share actions should follow reactions');
 }
 await page.setViewportSize({width:320,height:568});
 if(name==='chromium'){
  await page.locator('#next').focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'replay','keyboard reaches replay before reactions');
 }
 await page.getByRole('button',{name:'Throw party popper'}).click();
 assert.match(await page.locator('.reaction-message').innerText(),/That’s a wrap/);
 assert.match(await live.textContent(),/That’s a wrap/);
 assert.equal(await page.locator('.reaction-stage span').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.locator('#round-comment').fill('<b>Good game</b>');
 await page.locator('.reaction-compose button').click();
 assert.equal(await page.locator('.reaction-message').innerText(),'<b>Good game</b>');
 assert.equal(await page.locator('.reaction-message b').count(),0);
 assert.equal(await page.locator('#round-comment').inputValue(),'');
 await page.screenshot({path:'gem-bluff-evidence/'+name+'-reveal-320.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});
}

const browsers={chromium,firefox,webkit};
const selected=process.env.GEM_BLUFF_BROWSER;
assert.ok(!selected||Object.hasOwn(browsers,selected),'Unknown Gem Bluff browser');
try{for(const [name,kind] of Object.entries(browsers).filter(([name])=>!selected||name===selected)){const browser=await kind.launch(name==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{});try{const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));const staticPage=await browser.newPage({javaScriptEnabled:false});await staticPage.goto(url);assert.match(await staticPage.locator('.demo-heading h2').textContent(),/Clear their tower/);await staticPage.close();await page.goto(url);const activeMode=page.locator('[data-mode][aria-pressed=true]');await page.locator('[data-rule="true"]').click();await activeMode.click();assert.equal(await page.locator('#balanced').inputValue(),'true','reselecting the active mode preserves the chosen rules');await page.locator('[data-rule="false"]').click();await page.evaluate(async()=>{for(const [file,w,h] of [
  ...['blue','green','orange','purple','red','yellow'].map(color=>['gem-'+color+'.webp',160,136]),
  ['sealed-cover.webp',112,162],['og-gem-bluff.png',1200,630]
]){const img=new Image();img.src='/assets/'+file;await img.decode();if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('bad '+file)}});await page.evaluate(async()=>{for(const name of ['Manrope','Instrument Serif']){const faces=await document.fonts.load((name==='Instrument Serif'?'400':'700')+' 16px "'+name+'"');if(!faces.length||faces.some(face=>face.status!=='loaded'))throw new Error('Missing font '+name)}});await page.screenshot({path:'gem-bluff-evidence/'+name+'-setup.png',fullPage:true});const piece=await page.locator('.demo-slot .bead').first().evaluate(el=>({image:getComputedStyle(el).backgroundImage,facet:getComputedStyle(el,'::before').clipPath,text:el.textContent}));assert.match(piece.image,/gem-red\.webp/);assert.equal(piece.facet,'none');assert.equal(piece.text,'');assert.equal(await page.locator('.brand-mark[aria-hidden="true"]').count(),1);assert.match(await page.locator('.tabletop-divider').evaluate(el=>getComputedStyle(el).backgroundImage),/tabletop-divider\.webp/);await page.evaluate(async()=>{for(const asset of ['divider','lid','paper','socket','tray','turn','victory']){const image=new Image();image.src='/assets/tabletop-'+asset+'.webp';await image.decode();if(!image.naturalWidth)throw Error('Unreadable tabletop '+asset)}});for(const width of [320,360,390,430]){
 await page.setViewportSize({width,height:844});
 const rects=await page.locator('.demo-slot .bead').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {top:r.top,bottom:r.bottom}}));
 assert.equal(rects.length,6);
 assert(rects.slice(1).every((r,i)=>r.top>=rects[i].bottom),name+' home gems intersect at '+width);
}
await page.setViewportSize({width:390,height:844});await page.locator('#try-call').click();assert.match(await page.locator('#demo-status').textContent(),/second blue, stay/);assert.equal(await page.locator('.demo-selected').count(),2,'call highlights exactly the two gems that will clear');await page.locator('#try-call').click();assert.equal(await page.locator('.demo-removed').count(),2,'clear step removes exactly the two selected gems');await page.locator('#try-call').click();assert.equal(await page.locator('.demo-removed').count(),0,'restart restores the complete demo tower');await page.locator('.advanced summary').click();assert.equal(await page.locator('#colors').inputValue(),'6');await page.locator('#length').selectOption('10');await page.locator('#start').click();await page.locator('#continue').click();await page.locator('[data-add="0"]').evaluate(e=>e.dataset.identity='persistent');for(let i=0;i<10;i++)await page.locator('[data-add="'+(i%6)+'"]').click();assert.equal(await page.locator('[data-add="0"]').getAttribute('data-identity'),'persistent');await page.locator('#undo').click();await page.locator('[data-add="1"]').click();await page.locator('[data-slot]:enabled').first().click();assert.equal(await page.locator('.slot:not(.empty)').count(),9);await page.locator('#fill').click();assert.equal(await page.locator('.slot:not(.empty)').count(),10);await page.screenshot({path:'gem-bluff-evidence/'+name+'-builder.png',fullPage:true});await page.locator('#lock').click();assert.equal(await page.locator('.bead').count(),0);await page.locator('#continue').click();for(let i=0;i<10;i++)await page.locator('[data-add="'+(i%6)+'"]').click();await page.locator('#lock').click();assert.equal(await page.locator('#opponent .bead,#own .bead').count(),0);await page.screenshot({path:'gem-bluff-evidence/'+name+'-duel.png',fullPage:true});
for(const [width,height] of [[320,568],[360,640],[375,667],[390,844],[402,874],[430,932],[768,1024],[1024,768],[844,390],[1440,900]]){await page.setViewportSize({width,height});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+name+' '+width)}
await page.locator('[data-call="5"]').click();assert.equal(await page.locator('.preview-label').textContent(),'Orange selected');await checkRoundGeometry(page,'.duel',name);for(let n=0;await page.locator('#confirm').count();n++){assert(n<121);assert.equal(await page.locator('[data-call]:enabled').count(),6);await page.locator('[data-call="'+(Math.floor(n/2)%6)+'"]').click();await page.locator('#confirm').click();if(await page.locator('#confirm').count())assert(!/removed|· Miss|· Hit/.test(await page.locator('.callarea .callfeedback').textContent()))}await page.setViewportSize({width:390,height:844});await page.screenshot({path:'gem-bluff-evidence/'+name+'-reveal.png',fullPage:true});assert.equal(await page.locator('.revealpair .bead').count(),20);await checkResultLayout(page,name);await page.locator('#replay-step').evaluate(e=>{e.value=e.max;e.dispatchEvent(new Event('input'))});assert.match(await page.locator('#replay-status').textContent(),/removed/);assert(await page.locator('#replay-board .bead').count()<20);await page.locator('#replay-step').evaluate(e=>{e.value='0';e.dispatchEvent(new Event('input'))});assert.equal(await page.locator('#replay-board .bead').count(),20);await page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:async d=>{window.__shareData=d}})});await page.locator('#share-result').click();await page.waitForFunction(()=>Boolean(window.__shareData));assert.match(await page.evaluate(()=>window.__shareData.text),/Gem Bluff · (Player [12] won in|Drew after) (?:1 total call|\d+ total calls) \(/);assert.ok(!(await page.evaluate(()=>window.__shareData.text)).includes('#room='));await page.evaluate(()=>{Object.defineProperty(navigator,'share',{configurable:true,value:undefined});Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('unavailable')}}})});await page.locator('#share-result').click();await page.locator('#share-copy').waitFor();assert.match(await page.locator('#share-copy').inputValue(),/Challenge a friend:/);await page.locator('#exit').click();await page.locator('[data-mode=solo]').click();assert.equal(await page.locator('#balanced').inputValue(),'true');await page.locator('.advanced summary').click();await page.locator('#custom').selectOption('false');await page.locator('#start').click();assert(await page.locator('#own .bead').count());await page.screenshot({path:'gem-bluff-evidence/'+name+'-private-view.png',fullPage:true});await page.evaluate(async()=>{const {newMatch,setRow,call,view,nextRound}=await import('/engine.mjs');const {reveal}=await import('/tower.mjs');const host=document.createElement('div');host.id='series-test';document.body.append(host);const s=newMatch({length:10,colors:3,balanced:false,silent:true,bestOf:3});for(const [i,w] of [0,null,1].entries()){setRow(s,0,Array(10).fill(0));setRow(s,1,Array(10).fill(1));while(s.phase==='playing')call(s,s.turn,s.turn===w?1-s.turn:2,s.revision);if(i<2)nextRound(s)}reveal(host,view(s,0),{seat:0,onNext(){},onExit(){}});});assert.equal(await page.locator('#series-test h2').textContent(),'Series tied.');assert.equal(await page.locator('#series-test #result-detail').textContent(),'Final round: Player 2 wins · Series score 1 – 1');await page.evaluate(()=>{document.querySelector('#series-test').remove()});await page.reload();await page.locator('.advanced summary').click();await page.locator('#length').selectOption('30');await page.locator('#colors').selectOption('6');await page.locator('#start').click();await page.locator('#continue').click();await page.locator('#shuffle').click();await page.setViewportSize({width:320,height:568});assert.equal(await page.locator('.slot:not(.empty)').count(),30);assert.equal(await page.locator('.build .gem-slab').count(),6);assert.deepEqual(await page.locator('.build .slab-index').allTextContents(),['I','II','III','IV','V','VI']);assert(await page.locator('.build .gem-slab').evaluateAll(trays=>trays.every(tray=>{const to=tray.querySelector('.slab-cells').getBoundingClientRect(),label=tray.querySelector('.slab-index').getBoundingClientRect();const slots=[...tray.querySelectorAll('.slot')].map(s=>s.getBoundingClientRect());return label.top>=to.bottom&&slots.slice(1).every((s,i)=>Math.abs(s.left-slots[i].left)<1&&s.top>=slots[i].bottom)})),'vertical trays or Roman caption out of order');assert.deepEqual(await page.locator('.build .gem-slab').evaluateAll(trays=>trays.map(tray=>[...tray.querySelectorAll('[data-slot]')].map(slot=>Number(slot.dataset.slot)))),Array.from({length:6},(_,tray)=>Array.from({length:5},(_,i)=>tray*5+i)));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'30-gem builder overflow');await checkRoundGeometry(page,'.build',name);await page.setViewportSize({width:320,height:568});await page.screenshot({path:'gem-bluff-evidence/'+name+'-30-gem-builder.png',fullPage:true});assert.equal(errors.length,0,errors.join(';'));console.log(name+' PASS: builder, privacy, continuous duel, reveal, 10 duel widths and 6 result widths')}finally{await browser.close()}}}finally{server.close()}
