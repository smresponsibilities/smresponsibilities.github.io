import catalog from './fierce/collection.js';

const nav=document.querySelector('nav');
let filter='all';
function update(){
  const term=nav.querySelector('input').value.trim().toLowerCase();
  let count=0,total=0,editionCount=0,editionTotal=0;
  for(const card of document.querySelectorAll('article')){
    card.hidden=(filter!=='all'&&filter!==card.dataset.study)||!card.dataset.search.includes(term);
    if(card.closest('#edition')){editionTotal++;if(!card.hidden)editionCount++;}else{total++;if(!card.hidden)count++;}
  }
  nav.querySelector('output').textContent=`${count} / ${total} museum works · ${editionCount} / ${editionTotal} contemporary studies`;
}
nav.oninput=update;
for(const button of nav.querySelectorAll('button'))button.onclick=()=>{filter=button.dataset.filter;for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button));update()};

const editorialPosters = new Set(['bhairava', 'chamunda', 'durga']);
const tonalReliefs = new Set([...editorialPosters, 'mahakala']);
const inks=[['#311333','#89251a','#dd5018'],['#11104a','#2726ac','#555afa'],['#32102b','#7d1527','#d63714'],['#10253b','#14515a','#278688'],['#352039','#74364c','#c06344'],['#141047','#381b99','#633be7']];
const works=[
 ['Bhairava',78187,'DP307219','Kathmandu Valley, Nepal · 16th century','#ffb345'],
 ['Kali',849489,'DP-22732-001','India · c. 1880–85','#ff523c'],
 ['Narasimha',786764,'DP-16219-016','India · 1886','#ff9036'],
 ['Durga',719420,'DP-12769-001','India · 9th century','#92beff'],
 ['Chamunda',38152,'DT5234','India · 10th–11th century','#f8d59c'],
 ['Mahakala',39600,'36 DP310530R3_61D','Bihar, India · 11th–12th century','#9e92ff']
];
// Fit a single scale, retaining the exact original viewport. Merge adjacent runs per ink.
function separate(image,name,credit,color,mode,[title,number,shadow,mid,bright]){
 const W=image.naturalWidth,H=image.naturalHeight,s=Math.min(1,620/Math.max(W,H));
 const c=document.createElement('canvas'),w=c.width=Math.round(W*s),h=c.height=Math.round(H*s),ctx=c.getContext('2d');
 ctx.drawImage(image,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h).data,gray=new Uint8Array(w*h);
 for(let i=0;i<gray.length;i++)gray[i]=Math.round(.299*pixels[i*4]+.587*pixels[i*4+1]+.114*pixels[i*4+2]);
 const sorted=gray.slice().sort(),black=sorted[Math.floor(gray.length*.01)],white=sorted[Math.floor(gray.length*.995)];
 const palette=mode==='Relief'?['#100e13','#30252a','#503c37','#75584a','#99755c','#b99777','#d9ba92','#ecd8b2','#fff5df']:['#080819',shadow,mid,bright,color,'#ffd588','#fff7dc'];
 const paths=palette.map(()=>[]);
 for(let y=0;y<h;y++){
  let start=0,last=-1;
  for(let x=0;x<=w;x++){
   const i=y*w+x,edge=x>0&&x<w-1?(gray[i+1]-gray[i-1]):0;
   const value=(gray[i]-black+(mode==='Relief' ? .38*edge : 0))/Math.max(1,white-black);
   // Rotated ink screen, attenuated along high-contrast contours.
   const dot=Math.cos(1.16*x+.55*y)+Math.cos(1.16*y-.55*x);
   const grain=((Math.imul(i+1,2654435761)>>>24)/255-.5);
   const tone=mode==='Poster'?value+(dot*.053+grain*.072)/(1+Math.abs(edge)/32):value;
   const ink=x===w?-1:Math.max(0,Math.min(palette.length-1,Math.floor(tone*palette.length)));
   if(last===ink)continue;
   if(last>0)paths[last].push(`M${start} ${y}h${x-start}v1H${start}Z`);
   start=x;last=ink;
  }
 }
 const layers=paths.map((p,i)=>i?`<path id="ink-${i}" fill="${palette[i]}" d="${p.join('')}"/>`:'').join('');
 const art=`<g shape-rendering="crispEdges" transform="scale(${W/w} ${H/h})"><path fill="${palette[0]}" d="M0 0H${w}V${h}H0Z"/>${layers}</g>`;
 const poster=mode==='Poster';
 const frame=poster?`<g transform="scale(${W/1000})">
  <rect width="1000" height="178" fill="#10102c"/>
  <text x="32" y="126" fill="${color}" font-family="Kohinoor Devanagari,Noto Sans Devanagari,sans-serif" font-weight="700" font-size="108" lang="hi">${title}</text>
  <text x="966" y="70" text-anchor="end" fill="#fff7dc" font-family="monospace" font-size="27" letter-spacing="4">CLICKLESS</text>
  <text x="966" y="127" text-anchor="end" fill="${color}" font-size="35" font-family="monospace">${number} / ${catalog.length}</text>
  <path stroke="${color}" stroke-width="8" d="M0 174H1000"/>
 </g><g transform="translate(0 ${W*.178})">${art}</g>
 <g transform="translate(0 ${H+W*.178}) scale(${W/1000})">
  <rect width="1000" height="270" fill="${mid}"/>
  <text x="500" y="220" text-anchor="middle" font-family="Impact,Arial Narrow,Arial,sans-serif" font-weight="900" font-size="238" textLength="944" lengthAdjust="spacingAndGlyphs" fill="#fff7dc">${name.toUpperCase()}</text>
 </g>`:art;
 const height=poster?Math.round(H+W*.448):H;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}"><title>${name} / ${mode}</title><desc>The Met · Public domain · ${credit}</desc>${frame}</svg>`;
 return URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
}
document.querySelector("#edition-range").textContent=`Print room · 01—${catalog.length}`;
// Keep large museum variants out of the initial request queue.
const deferredMuseumLoads=new WeakMap();
const museumObserver=typeof IntersectionObserver==='function'
 ? new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting || target.hidden)continue;
   museumObserver.unobserve(target);
   const load=deferredMuseumLoads.get(target);
   deferredMuseumLoads.delete(target);
   load?.();
  }
 },{rootMargin:'150px 0px'})
 : null;

for(const [index,[slug,name,title,id,origin,group,ink,crop,study,story]] of catalog.entries()){
 const color=works[ink][4],number=String(index+1).padStart(2,'0');
 const card=document.createElement('article'),credit=`https://www.metmuseum.org/art/collection/search/${id}`;
 card.innerHTML=`<small>0${index+1} / ${origin}</small><h2 style="position:absolute;clip-path:inset(100%);width:1px;height:1px;overflow:hidden">${name}</h2><img style="margin-top:14px" alt="${name}"><div class="controls"></div><a href="${credit}">${name} · The Met · ${id} ↗</a><p role="status">Loading original…</p>`;
 document.querySelector('main').append(card);
 const preview=card.querySelector('img'),controls=card.querySelector('.controls'),status=card.querySelector('p');
 card.dataset.group=group;card.dataset.study=study;card.dataset.search=`${name} ${title} ${origin} ${id} ${study} ${story ?? ''}`.toLowerCase();
 card.querySelector('small').textContent=`${number} / ${title} · ${origin}`;
 const source=new Image();
 const sourcePath=`./fierce/source/${slug}.jpg`;
 const save=document.createElement('a');save.className='save';let current;
 const editorial=`./fierce/editorial/${slug}`;
 const editions={
  Poster:editorialPosters.has(slug)?`${editorial}-poster.svg`:`./fierce/${slug}-poster.svg`,
  Relief:tonalReliefs.has(slug)?`${editorial}-relief.webp`:`./fierce/${slug}-relief.svg`,
 };
 async function show(mode){
  for(const b of controls.querySelectorAll('button'))b.disabled=true;
  let next;
  try{
   next=mode==='Original'?source.src:editions[mode];
   const test=new Image();test.src=next;
   try{await test.decode()}catch{
    const [x,y,w,h]=crop||[0,0,1,1];
    const cut=document.createElement('canvas');cut.width=Math.round(source.naturalWidth*w);cut.height=Math.round(source.naturalHeight*h);
    cut.getContext('2d').drawImage(source,-x*source.naturalWidth,-y*source.naturalHeight);
    const photo=new Image();photo.src=cut.toDataURL();await photo.decode();
    next=separate(photo,name,credit,color,mode,[title,number,...inks[ink]]);
    test.src=next;await test.decode();
   }
   preview.src=next;
   if(current?.startsWith('blob:'))URL.revokeObjectURL(current);current=next;
   if(mode==='Original')save.remove();else{
    const tonal=mode==='Relief'&&tonalReliefs.has(slug)&&next===editions.Relief;
    save.href=tonal?`${editorial}-relief.png`:next;
    save.download=`${slug}-${mode.toLowerCase()}.${tonal?'png':'svg'}`;
    save.textContent=tonal?'Save PNG':'Save SVG';
    controls.append(save);
   }
   for(const b of controls.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.textContent===mode));
   status.textContent='';
  }catch{if(next?.startsWith('blob:'))URL.revokeObjectURL(next);status.textContent='SVG unavailable. Original available from The Met.'}
  finally{for(const b of controls.querySelectorAll('button'))b.disabled=false}
 }
 function loadMuseum(){
  source.src=sourcePath;
  source.decode().then(()=>{
  preview.src=source.src;
  for(const mode of ['Original','Poster','Relief']){const button=document.createElement('button');button.textContent=mode;button.onclick=()=>show(mode);controls.append(button)}
  const studyLink=document.createElement('a');
  studyLink.href=`../round-11.html?variant=${study.toLowerCase()}`;
  studyLink.textContent=`${study} study →`;
  controls.before(studyLink);
  const rationale=document.createElement('p');
  rationale.textContent={ASTRA:'Focus · One dominant figure draws the eye, just as a typed column key isolates 30 addresses.',VAYU:'Motion · Follow the direction of flight or a leap. In free mode, H, J, K and L move the pointer.',TRIVIKRAMA:'Scale · Read the silhouette, then the pose, then a detail. Clickless narrows from screen to region to point.',SANJAYA:'Observation · The image tells a story. The grid reports a position without interpreting what it contains.',MANTHAN:'Movement around a center · The surrounding forms change, like refinement labels inside a fixed region.',VISHVAKARMA:'Construction · Look at the spacing of carved details. In practice, hold a refinement key and nudge one pixel.'}[study];
  if(story){
   const storyNote=document.createElement('p');
   storyNote.className='story-note';
   storyNote.textContent=story;
   studyLink.before(storyNote);
  }
  studyLink.before(rationale);
  card.style.setProperty('--ink',color);
  const compare=document.createElement('button');
  compare.textContent='Compare';
  compare.onclick=()=>{
   const dialog=document.querySelector('dialog');
   const [original,print]=dialog.querySelectorAll('img');
   original.src=source.src;print.src=current;
   dialog.querySelector('strong').textContent=name+' / '+save.download.split('-').pop().split('.')[0];
   dialog.showModal();
  };
  controls.append(compare);
  new MutationObserver(()=>{compare.hidden=!save.isConnected}).observe(controls,{childList:true});
  compare.hidden=true;
  show('Poster');
 }).catch(()=>{status.textContent='Image unavailable. Open the museum record above.'});
 }
 if(museumObserver){deferredMuseumLoads.set(card,loadMuseum);museumObserver.observe(card)}
 else loadMuseum();
}
update();

const edition=document.querySelector('#edition');
try {
 const reply=await fetch(new URL('./fierce/edition/edition.json',import.meta.url));
 if(!reply.ok)throw new Error('manifest unavailable');
 const data=await reply.json();
 if(data.works.length!==6)throw new Error('incomplete edition');
 const base=new URL('./fierce/edition/',import.meta.url);
 const group=document.createDocumentFragment();
 for(const work of data.works){
  const card=document.createElement('article');
  const image=document.createElement('img'), title=document.createElement('h3'), label=document.createElement('small'), save=document.createElement('a');
  const [small,large]=work.variants.map(v=>new URL(v.file,base).href);
  card.dataset.study=work.study;
  card.dataset.search=`${work.study} ${work.title} ${work.alt}`.toLowerCase();
  image.alt=work.alt;image.src=large;image.srcset=`${small} 256w, ${large} 512w`;
  image.sizes='(max-width: 535px) 92vw, (max-width: 900px) 46vw, 300px';
  image.width=512;image.height=512;image.loading='lazy';image.decoding='async';
  title.textContent=work.title; label.textContent=work.study+' / Contemporary print';
  save.href=large;save.download=work.variants[1].file;save.className='save';save.textContent='Download WebP';
  card.append(image,title,label,save);group.append(card);
 }
 edition.append(group);
} catch {
 edition.textContent='The contemporary edition isn’t available. The museum collection is unchanged.';
}
update();
