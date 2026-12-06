import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {catalog,assetMarkup,paletteOptions,stageable,jointFor,reliefFor} from '../public/bouquet/catalog-art.js';
import {bowNames,bowMarkup} from '../public/bouquet/bow-art.js';
import {presetNames,extraPresets} from '../public/bouquet/presets-extra.js';

const original=['lily','bud','breath','eucalyptus','rose','aster','whiteRose','carnation','chrysanthemum','gerbera','iris','sunflower','lilySpray','foliageArc','pinkLily','lisianthus','statice','freesia'];
const clean=markup=>{
 assert.ok(!/NaN|Infinity|undefined|<script|https?:\/\//.test(markup));
 const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const ref of markup.matchAll(/(?:url\(#([^)]+)\)|href="#([^"]+)")/g))assert.ok(ids.includes(ref[1]??ref[2]),'missing '+(ref[1]??ref[2]));
};
test('all 239 catalog assets and supported palette and growth variants produce self-contained vector artwork',()=>{
 assert.equal(Object.keys(catalog).length,239);
 assert.equal(Object.values(catalog).filter(a=>a.category==='Flowers').length,44);
 assert.equal(Object.values(catalog).filter(a=>a.category==='Greenery').length,18);
 assert.equal(Object.values(catalog).filter(a=>a.category==='Accessories').length,13);
 for(const [id,a] of Object.entries(catalog)){
  assert.ok(a.size>0);
  const markup=assetMarkup(id);
  clean(markup);
  assert.ok(markup.includes('id="'+id+'-art"'));
  assert.ok(markup.length>500,id);
  for(const colors of Object.values(paletteOptions(id))){
   const variant=assetMarkup(id,{key:'variant-'+id,colors});
   clean(variant);assert.notEqual(markup,variant);
  }
  if(stageable(id)){
   const bud=assetMarkup(id,{stage:'bud'}),half=assetMarkup(id,{stage:'half'});
   clean(bud);clean(half);assert.notEqual(bud,markup);assert.notEqual(half,markup);
  }
  assert.deepEqual(jointFor(id),[0,76,0,1]);
  assert.ok(markup.includes('data-joint="0 76"'),id);
 }
});
test('twelve bows use unique IDs and valid local gradients',()=>{
 assert.equal(Object.keys(bowNames).length,12);
 for(const id of Object.keys(bowNames)){
  const markup=bowMarkup(id);clean(markup);
  assert.ok(markup.includes('id="bow-art-'+id+'"'));assert.ok(markup.length>500);
 }
});
test('all twelve new presets reference real assets and use valid coordinates',()=>{
 assert.equal(Object.keys(extraPresets).length,12);
 assert.deepEqual(Object.keys(extraPresets),Object.keys(presetNames));
 for(const layout of Object.values(extraPresets)){
  assert.ok(layout.length>=3&&layout.length<=60);
  for(const [id,x,y,angle,view,scale] of layout){
   assert.ok(original.includes(id)||Object.hasOwn(catalog,id));
   assert.ok(x>=36&&x<=444&&y>=56&&y<=430);
   assert.ok(Number.isFinite(angle)&&scale>=.35&&scale<=1.5);
   assert.equal(view,null);
  }
 }
});
test('expanded editor preserves per-stem variants in undo and share state',()=>{
 const studio=readFileSync(new URL('../public/bouquet/studio.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../public/bouquet/index.html',import.meta.url),'utf8');
 for(const id of ['flower-palette','flower-stage','bow-size','bow-offset','background','catalog-search','catalog-category','forward','backward','gift-message','share-bouquet','density-add','density-remove','shuffle'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(studio.includes('palette, stage'));
 assert.ok(studio.includes('restoreState(previous)'));
 assert.ok(studio.includes('removeVariant(stem)'));
 assert.ok(studio.includes('IntersectionObserver'));
 assert.ok(studio.includes('Object.hasOwn(kinds,v[0])'));
});

test('engraved morphology profiles retain substantial detail and distinct silhouettes',()=>{
 const count=(markup,pattern)=>(markup.match(pattern)||[]).length;
 const geometry=markup=>markup.replace(/#[0-9a-f]{6}/gi,'#COLOR').replace(/\b(?:floral|ink)-[a-zA-Z0-9-]+/g,'asset');
 for(const id of ['peony','ranunculus','dahlia','marigold','camellia','pomDahlia','gardenia','strawflower']){
  const markup=assetMarkup(id);
  assert.ok(count(markup,/<path\b/g)>=150,id+' petal detail');
  assert.ok(count(markup,/[MCQ][-\d.]/g)>=1000,id+' directional strokes');
 }
 for(const [a,b] of [['peony','marigold'],['ranunculus','gardenia'],['dahlia','pomDahlia'],['orchid','sweetPea'],['lilyValley','snowdrop'],['hydrangea','queenAnne'],['fern','dustyMiller'],['ruscus','olive'],['bunnyTail','pampas']]){
  assert.notEqual(geometry(assetMarkup(a)),geometry(assetMarkup(b)),a+' / '+b);
 }
 assert.ok(assetMarkup('queenAnne').length<150000,'reuse detail in compound umbels');
 for(const id of Object.keys(catalog)){
  assert.ok(assetMarkup(id).length<350000,id+' geometry budget');
 }
 for(const id of Object.keys(bowNames).filter(id=>!['frenchKnot','curled'].includes(id))){
  const markup=bowMarkup(id);assert.ok(markup.includes('clip-path="url(#ribbon-loop-clip-'+id+')'));
 }
 for(const id of Object.keys(bowNames))assert.ok(bowMarkup(id).length<180000,id+' ribbon budget');
});

test('every new asset has visible geometry at its shared editor joint, including variants',()=>{
 for(const [id,a] of Object.entries(catalog)){
  for(const options of [{},...Object.values(paletteOptions(id)).map(colors=>({key:'variant-'+id,colors})),...(stageable(id)?['bud','half'].map(stage=>({stage})):[])]){
   const markup=assetMarkup(id,options);
   assert.ok(markup.includes('data-attachment="'+(['Accessories','Makeup & beauty','Sweet & keepsake gifts'].includes(a.category)?'mounted':'botanical')+'"'),id);
   assert.ok(/<path d="M0 76(?:Q|L)/.test(markup),id+' actual support path');
   assert.deepEqual(jointFor(id),[0,76,0,1]);
   clean(markup);
  }
 }
 for(const id of original)assert.equal(jointFor(id),null);
 const studio=readFileSync(new URL('../public/bouquet/studio.js',import.meta.url),'utf8');
 assert.ok(!studio.includes("if(isAccessory)branch.setAttribute('display','none')"));
 assert.ok(studio.includes('catalog[kind]?.category === \'Accessories\' ? 2.3'));
 assert.ok(studio.includes('const bottom=catalog[kind]?Math.max(edge,81):edge;'));
});

test('remaining flower sheets use connected species-specific structures',()=>{
 const spikes=['snapdragon','delphinium','gladiolus','foxglove','stock','yellowFreesia','driedLavender'];
 for(const id of spikes){
  const markup=assetMarkup(id);
  assert.ok(markup.includes('id="spike-floret-'+id+'"'),id);
  assert.ok(markup.includes('href="#spike-floret-'+id+'"'),id);
  assert.ok(/<path d="M0 60L/.test(markup),id+' common rachis');
  assert.ok(markup.includes('d="M0 76Q'),id+' editor support');
  clean(markup);
 }
 for(const id of ['goldenrod','queenAnne','cherryBlossom','forgetMeNot','sweetPea','lilyValley','snowdrop','chamomile','waxflower','calla','anthurium','birdParadise','protea','magnolia','hibiscus']){
  const markup=assetMarkup(id);clean(markup);
  assert.ok(markup.includes('data-joint="0 76"'),id);
  assert.ok(markup.includes('d="M0 76Q'),id);
 }
 assert.ok(assetMarkup('goldenrod').length<150000,'reused floret geometry');
 assert.ok(assetMarkup('sweetPea').includes('M0 58L0 33'),'connected peduncle');
});

test('new leaf anatomy uses curved blades, differentiated forms and real transparent fenestrations',()=>{
 const forms={fern:'fern',dustyMiller:'lobed',olive:'lance',silverEucalyptus:'round',ivy:'palmate',monstera:'fenestrated',trailingVine:'ovate',tulip:'strap',camellia:'serrate',gardenia:'ovate',bunnyTail:'strap',pampas:'strap',wheat:'strap'};
 for(const [id,form] of Object.entries(forms)){
  const markup=assetMarkup(id);clean(markup);
  assert.ok(markup.includes('data-leaf-form="'+form+'"'),id);
  assert.ok(markup.includes('data-joint="0 76"'),id);
 }
 assert.ok(assetMarkup('monstera').includes('fill-rule="evenodd"'));
 assert.ok(!assetMarkup('monstera').includes('fill="#143527"'));
 for(const id of ['fern','olive','dustyMiller','silverEucalyptus','ivy','trailingVine'])assert.ok(assetMarkup(id).includes('M0 76L'));
});

test('single lychee has detailed rind and a valid florist support',()=>{const a=assetMarkup('lychee');clean(a);assert.ok(a.includes('d="M0 76Q'));assert.equal((a.match(/data-lychee-fruit="single"/g)||[]).length,1);assert.equal((a.match(/<clipPath/g)||[]).length,1);assert.ok(a.length>30000&&a.length<350000);assert.equal(a,assetMarkup('lychee'));assert.equal(catalog.lychee.size,58);});

test('lychee crown has only red rind and the support ends inside the fruit',()=>{const a=assetMarkup('lychee'),fruit=a.split('data-lychee-fruit="single"')[1];assert.ok(fruit);assert.ok(!/#837454|#5c543c|#584c32|#968363|#c5ae80/.test(fruit));assert.ok(a.includes('M0 76Q-2 60 -1 49Q-3 39 0 25Q1 10 0 0'));assert.ok(a.includes('data-bark="jagged"'));assert.ok(fruit.includes('data-rind-relief="projected"'));assert.equal((a.match(/data-lychee-support="hidden"/g)||[]).length,1);});

test('three relief flowers are distinct projected petal studies and lychee has a thin bark support',()=>{const entries=Object.entries(catalog).filter(([id,a])=>a.category==='3D flowers'&&!a.source);assert.equal(entries.length,3);for(const [id] of entries){const a=assetMarkup(id);clean(a);assert.ok(a.includes('data-relief-flower="'+id+'"'));assert.ok(a.length>100000&&a.length<350000);assert.equal(a,assetMarkup(id));}assert.ok(assetMarkup('lychee').includes('data-bark="jagged" transform="scale(.58 1)"'));});

test('every original static asset has a separate dimensional counterpart or a shared fruit relief',()=>{
 const sources=[...Object.keys(catalog).filter(id=>!catalog[id].category.startsWith('3D')&&!['Makeup & beauty','Sweet & keepsake gifts'].includes(catalog[id].category)), ...original];
 assert.equal(sources.length,93);assert.equal(Object.keys(reliefFor).length,93);
 for(const id of sources){const target=reliefFor[id];assert.ok(target&&catalog[target],id);if(!['lychee','watermelon','watermelonHalf','watermelonQuarter','watermelonWhole'].includes(id))assert.notEqual(target,id);else assert.equal(target,id);const a=assetMarkup(target);clean(a);assert.ok(a.includes('data-joint="0 76"'),id);if(catalog[target].source)assert.ok(a.includes('data-relief-source="'+id+'"'),id);assert.ok(a.length<350000,id);}
 for(const [group,count] of [['3D flowers',60],['3D greenery',15],['3D accessories',13]])assert.equal(Object.values(catalog).filter(a=>a.category===group).length,count);
 assert.equal(new Set(Object.values(reliefFor)).size,93);
});

import {matchesAsset} from '../public/bouquet/gallery-search.js';
test('gallery supports shared lychee identity, top-level groups and common aliases',()=>{
 for(const [a,c,q,expected] of [
  [
    {
      "kind": "lychee",
      "assetType": "stem",
      "assetName": "Lychee",
      "category": "Greenery"
    },
    "2D assets",
    "litchi",
    true
  ],
  [
    {
      "kind": "lychee",
      "assetType": "stem",
      "assetName": "Lychee",
      "category": "Greenery"
    },
    "3D assets",
    "fruit",
    true
  ],
  [
    {
      "kind": "lychee",
      "assetType": "stem",
      "assetName": "Lychee",
      "category": "Greenery"
    },
    "3D greenery",
    "",
    true
  ],
  [
    {
      "kind": "lychee",
      "assetType": "stem",
      "assetName": "Lychee",
      "category": "Greenery"
    },
    "Living assets",
    "",
    false
  ],
  [
    {
      "kind": "lopBunny",
      "assetType": "creature",
      "assetName": "Lop bunny",
      "category": "Woodland animals"
    },
    "Living assets",
    "rabbit",
    true
  ],
  [
    {
      "kind": "lopBunny",
      "assetType": "creature",
      "assetName": "Lop bunny",
      "category": "Woodland animals"
    },
    "2D assets",
    "rabbit",
    false
  ],
  [
    {
      "kind": "reliefRose",
      "assetType": "stem",
      "assetName": "3D rose",
      "category": "3D flowers"
    },
    "3D assets",
    "rose 3d",
    true
  ],
  [
    {
      "kind": "reliefRose",
      "assetType": "stem",
      "assetName": "3D rose",
      "category": "3D flowers"
    },
    "2D assets",
    "rose",
    false
  ],
  [
    {
      "kind": "reliefRose",
      "assetType": "stem",
      "assetName": "3D rose",
      "category": "3D flowers"
    },
    "All",
    "nonexistent",
    false
  ],
  [
    {
      "kind": "breath",
      "assetType": "stem",
      "assetName": "Baby’s breath",
      "category": "Flowers"
    },
    "All",
    "baby's breath",
    true
  ],
  [
    {
      "kind": "breath",
      "assetType": "stem",
      "assetName": "Baby’s breath",
      "category": "Flowers"
    },
    "All",
    "gypsophila",
    true
  ],
  [
    {
      "kind": "key",
      "assetType": "ornament",
      "assetName": "Antique key",
      "category": "Botanical ornaments"
    },
    "Living assets",
    "key",
    true
  ],
  [
    {
      "kind": "key",
      "assetType": "ornament",
      "assetName": "Antique key",
      "category": "Botanical ornaments"
    },
    "Living creatures",
    "key",
    false
  ]
])assert.equal(matchesAsset(a,c,q),expected,[a.kind,c,q].join('/'));
});

import {reliefAxis} from '../public/bouquet/relief-library.js';
test('dimensional spray pedicels have a continuous rachis and curved leaf bases follow the same quadratic',()=>{
 for(const id of ['reliefCherryBlossom','reliefForgetMeNot','reliefJasmine','reliefWaxflower','reliefBreath','reliefStatice','reliefSnowdrop','reliefLilySpray','reliefLavender','reliefHydrangea','reliefQueenAnne']){
  const a=assetMarkup(id),tip=id==='reliefHydrangea'?15:id==='reliefQueenAnne'?27:id==='reliefLilySpray'?-28:-65;
  if(id==='reliefSnowdrop'){
   // A solitary nodding snowdrop must not be forced into the old multi-head rack.
   const stem=a.match(/<g data-rachis=""><path d="([^"]+)"/)?.[1];
   assert.equal(stem,'M0 76Q-15 18 -6 -32Q0 -50 13 -38Q20 -31 18 -20');
   assert.ok(a.includes('translate(18 -20) rotate(9)'),id+' flower at stem end');
   assert.ok(a.includes('data-anatomy="snowdrop-solitary-three-tepals"'));
   continue;
  }
  if(['reliefCherryBlossom','reliefForgetMeNot','reliefStatice'].includes(id)){
   const stem=a.match(/<g data-rachis=""><path d="([^"]+)"/)?.[1];
   assert.ok(stem?.startsWith('M0 76L'),id+' continuous rachis');
   const nodes=new Set([...stem.matchAll(/L(-?[\d.]+) (-?[\d.]+)/g)].map(m=>m[1]+' '+m[2]));
   const branches=[...a.matchAll(/<g data-pedicel=""><path d="M(-?[\d.]+) (-?[\d.]+)Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)"/g)];
   assert.equal(branches.length,4,id+' primary pedicels');
   const ends=new Set(branches.map(m=>m[5]+' '+m[6]));
   for(const b of branches)assert.ok(nodes.has(b[1]+' '+b[2]),id+' disconnected primary');
   const florets=[...a.matchAll(/<g data-floret-pedicel=""><path d="M(-?[\d.]+) (-?[\d.]+)Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)"/g)];
   const count={reliefCherryBlossom:12,reliefForgetMeNot:36,reliefStatice:24}[id];
   assert.equal(florets.length,count,id+' secondary pedicels');
   for(const b of florets)assert.ok(ends.has(b[1]+' '+b[2]),id+' disconnected secondary');
   const heads=[...a.matchAll(/<g transform="translate\((-?[\d.]+) (-?[\d.]+)\) rotate\([^"]+"><use href="#[^"]+head"/g)];
   assert.equal(heads.length,count,id+' visible heads');
   const headPoints=heads.map(m=>m[1]+' '+m[2]).sort();
   assert.deepEqual(headPoints,florets.map(m=>m[5]+' '+m[6]).sort(),id+' detached floret');
   continue;
  }
  assert.ok(a.includes('M0 76Q0 '+(76+tip)/2+' 0 '+tip),id+' rachis');
  const branches=[...a.matchAll(/<path d="M0 (-?[\d.]+)Q(-?[\d.]+) (-?[\d.]+) (-?[\d.]+) (-?[\d.]+)" fill="none" stroke="#3b4830" stroke-width="1.35"/g)];
  assert.ok(branches.length>0,id+' pedicels');
  for(const b of branches)assert.ok(Number(b[1])>=tip&&Number(b[1])<=76,id+' disconnected pedicel');
 }
 for(const [id,curved,count] of [['reliefTrailingVine',true,7],['reliefIvy',true,7],['reliefFoliageArc',true,8],['reliefFern',false,10],['reliefOlive',false,7]]){
  const a=assetMarkup(id);for(let i=0;i<count;i++){
   const [x,y]=reliefAxis(.20+.77*i/(count-1),curved),round=v=>Math.round(v*100)/100;
   assert.ok(a.includes('M'+round(x)+' '+round(y)+'l'),id+' petiole '+i);
  }
 }
 assert.ok(assetMarkup('reliefGiftTag').includes('stroke="#69543e"'));
});

test('faceted full dimensional flowers use unique local continuous shading gradients',()=>{
 for(const id of ['reliefPeony','reliefRanunculus','reliefGardenia','reliefCamellia','reliefMagnolia','reliefLisianthus','reliefCarnation']){const a=assetMarkup(id);clean(a);assert.ok(a.includes('-outer-0-long'));assert.ok(a.includes('-outer-0-side'));assert.ok(a.includes('gradientUnits="userSpaceOnUse"'));assert.equal(a,assetMarkup(id));}
 assert.notEqual(assetMarkup('reliefGardenia').replace(/#[0-9a-f]{6}/gi,'#color'),assetMarkup('reliefCamellia').replace(/#[0-9a-f]{6}/gi,'#color'));
});

import {curatedPresets} from '../public/bouquet/curated-presets.js';
test('38 curated botanical, beauty and keepsake compositions use known assets and bounded authored layouts',()=>{assert.equal(Object.keys(curatedPresets).length,38);for(const [id,p] of Object.entries(curatedPresets)){assert.ok(p.layout.length>=10&&p.layout.length<=60,id);for(const [kind,x,y,angle,view,scale] of p.layout){assert.ok(Object.hasOwn(catalog,kind)||original.includes(kind),kind);assert.ok(x>=36&&x<=444&&y>=56&&y<=430&&Number.isFinite(angle)&&scale>=.25&&scale<=1.5);assert.equal(view,null);}}assert.equal(curatedPresets.lycheeHarvest.layout.filter(s=>s[0]==='lychee').length,26);assert.equal(new Set(curatedPresets.lycheeHarvest.layout.filter(s=>s[0]==='lychee').map(s=>s.slice(1,3).join(','))).size,26);});

test('botanical foliage profiles are species-specific and continuous shaded flowers retain local identifiers',()=>{
 for(const [id,profile] of [['reliefFern','pinna'],['reliefSilverEucalyptus','coin'],['reliefEucalyptus','sickle'],['reliefDustyMiller','lobed'],['reliefIvy','ivy'],['reliefOlive','lance']]){const a=assetMarkup(id);clean(a);assert.ok(a.includes('data-leaf-profile="'+profile+'"'),id);}
 for(const id of ['reliefOrchid','reliefTulip','reliefHydrangea','reliefLavender','reliefLily']){const a=assetMarkup(id);clean(a);assert.ok(a.includes('gradientUnits="userSpaceOnUse"'),id);assert.ok(a.length<350000,id);}
});

test('tiny dimensional filler flower heads contain multiple connected florets',()=>{for(const id of ['reliefBreath','reliefQueenAnne','reliefForgetMeNot','reliefStatice','reliefWaxflower']){const a=assetMarkup(id);clean(a);assert.equal((a.match(/<use href="#[^"]+head"/g)||[]).length,({reliefBreath:36,reliefQueenAnne:64,reliefForgetMeNot:36,reliefStatice:24,reliefWaxflower:36})[id],id);assert.ok(a.length<350000,id);}});

import {makeupItems,giftItems,makeupPaletteOptions} from '../public/bouquet/makeup-art.js';
test('58 distinct mounted beauty products, 18 color-customizable products and 11 beauty templates',()=>{const ids=Object.keys(makeupItems);assert.equal(ids.length,58);assert.equal(Object.values(catalog).filter(a=>a.category==='Makeup & beauty').length,58);assert.equal(ids.filter(k=>Object.keys(makeupPaletteOptions(k)).length).length,18);const shapes=new Set();for(const id of ids){const x=assetMarkup(id,{key:'beauty-test'});clean(x);assert.ok(x.includes('data-makeup-item="'+id+'"'));assert.ok(x.includes('data-attachment="mounted" data-joint="0 76"'));assert.equal(x,assetMarkup(id,{key:'beauty-test'}));assert.doesNotMatch(x,/<image|<script/);shapes.add(x.replace(/#[a-f0-9]{3,8}\b/gi,'#COLOR').replaceAll(id,'PRODUCT'));}assert.equal(shapes.size,58);assert.equal((assetMarkup('makeupEyeshadow').match(/data-makeup-pan=/g)||[]).length,9);const designs=Object.values(curatedPresets).filter(p=>p.occasion==='beauty');assert.equal(designs.length,11);assert.deepEqual(new Set(designs.flatMap(p=>p.layout.map(s=>s[0]).filter(id=>ids.includes(id)))),new Set(ids));});

test('complexion products expose five natural skin-tone shades rather than lip pigments',()=>{for(const id of ['makeupFoundation','makeupConcealer'])assert.deepEqual(Object.keys(paletteOptions(id)),['fair','light','medium','tan','deep']);assert.deepEqual(Object.keys(paletteOptions('makeupLipstick')),['rose','berry','coral','nude','plum']);});

test('eighteen distinct sweet and keepsake products have real mounts; original nine retain authored arrangements',()=>{const ids=Object.keys(giftItems);assert.equal(ids.length,18);assert.equal(Object.values(catalog).filter(a=>a.category==='Sweet & keepsake gifts').length,18);const shapes=new Set();for(const id of ids){const x=assetMarkup(id,{key:'gift-test'});clean(x);assert.ok(x.includes('data-gift-item="'+id+'"'));assert.ok(x.includes('data-joint="0 76"'));assert.ok(x.includes('d="M0 76'));shapes.add(x.replaceAll(id,'GIFT').replace(/#[a-f0-9]{3,8}\b/gi,'#COLOR'));}assert.equal(shapes.size,18);assert.deepEqual(new Set([curatedPresets.giftSweetBouquet,curatedPresets.giftJewels,curatedPresets.giftChocolateHeart].flatMap(p=>p.layout.map(s=>s[0]).filter(id=>ids.includes(id)))),new Set(['giftChocolateStrawberry','giftTruffleBox','giftFoilPraline','giftMacarons','giftWaferBar','giftNecklace','giftEarrings','giftBracelet','giftRingBox']));});

test('refined botanical signatures preserve unique morphology and deterministic mount',()=>{for(const [id,tag] of [['anemone','anemone-sepals-stamens'],['forgetMeNot','myosotis-scorpioid'],['waxflower','waxflower-woody-spray']]){const art=assetMarkup(id);clean(art);assert.ok(art.includes('data-anatomy="'+tag+'"'));assert.ok(art.includes('data-joint="0 76"'));assert.equal(art,assetMarkup(id));}});

test('all gift arrangements use authored depth and the basket contents sit within its cavity',()=>{const gifts=Object.entries(curatedPresets).filter(([id])=>id.startsWith('beauty')||id.startsWith('gift'));assert.equal(gifts.length,14);for(const [id,p] of gifts){assert.equal(p.authoredDepth,true,id);const products=p.layout.filter(row=>row[0].startsWith('makeup')||row[0].startsWith('gift'));assert.ok(products.length>=5,id);assert.ok(p.layout.length-products.length>=10,id);if(id==='beautyBasket')assert.ok(products.every(([,x,y])=>x>=110&&x<=370&&y>=280&&y<=405));else assert.ok(products.every(([,x,y])=>x>=110&&x<=365&&y>=140&&y<=350));}});

test('gift silhouette families have distinct authored botanical geometry',()=>{const gifts=Object.values(curatedPresets).filter(p=>p.authoredDepth);assert.equal(gifts.length,14);assert.equal(new Set(gifts.map(p=>p.compositionFamily)).size,8);for(const p of gifts)assert.ok(p.layout.length<=60);const families=new Map();for(const p of gifts){const shapes=p.layout.filter(r=>!r[0].startsWith('makeup')&&!r[0].startsWith('gift')).map(r=>r.slice(1,4));families.set(p.compositionFamily,JSON.stringify(shapes));}assert.equal(new Set(families.values()).size,8);});

 test('watermelon slice has real rind, cut flesh, seeds and a shared mounted identity',()=>{const a=assetMarkup('watermelon'),b=assetMarkup('watermelon',{key:'second-watermelon'});clean(a);clean(b);assert.equal(a,assetMarkup('watermelon'));assert.ok(a.includes('data-watermelon-fruit="slice"'));assert.ok(a.includes('data-watermelon-flesh=""'));assert.equal((a.match(/data-watermelon-seed=/g)||[]).length,14);assert.ok(a.includes('data-local-support=""'));assert.ok(a.includes('d="M0 76Q'));assert.deepEqual(jointFor('watermelon'),[0,76,0,1]);assert.equal(reliefFor.watermelon,'watermelon');assert.ok(a.length<100000);for(const id of [...a.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]))assert.ok(!b.includes('id="'+id+'"'));const item={kind:'watermelon',assetType:'stem',assetName:'Watermelon slice',category:'Greenery'};for(const category of ['All','Greenery','2D assets','3D assets','3D greenery'])assert.ok(matchesAsset(item,category,'fruit'));assert.ok(matchesAsset(item,'All','tarbooz'));assert.ok(!matchesAsset(item,'Living assets',''));});

 test('nine edible and fashion gifts are individually searchable, deterministic and mounted with isolated vector definitions',()=>{const gifts=["giftRasmalai","giftWatermelonSlushie","giftCheese","giftChilli","giftPizza","giftVeggieFingers","giftHeels","giftJeans","giftTrousers"];for(const id of gifts){const a=assetMarkup(id,{key:'gift-new-a'}),b=assetMarkup(id,{key:'gift-new-b'});clean(a);clean(b);assert.equal(a,assetMarkup(id,{key:'gift-new-a'}));assert.ok(a.includes((['giftHeels','giftJeans','giftTrousers'].includes(id)?'data-fashion-item':'data-edible-item')+'="'+id+'"'));assert.ok(a.includes('data-local-support=""'));assert.ok(a.includes('d="M0 76Q'));assert.ok(a.length<100000);assert.deepEqual(jointFor(id),[0,76,0,1]);for(const ref of a.matchAll(/\bid="([^"]+)"/g))assert.ok(!b.includes('id="'+ref[1]+'"'));const item={kind:id,assetType:'stem',assetName:catalog[id].name,category:catalog[id].category};assert.ok(matchesAsset(item,'Sweet & keepsake gifts',catalog[id].name));assert.ok(!matchesAsset(item,'3D assets',''));}assert.equal((assetMarkup('giftVeggieFingers').match(/data-veggie-finger=/g)||[]).length,5);});

test('whole watermelon and both additional cut forms are distinct self-contained mounted assets',()=>{const ids=['watermelon','watermelonHalf','watermelonQuarter','watermelonWhole'];const shapes=new Set();for(const id of ids){const a=assetMarkup(id,{key:'melon-one'}),b=assetMarkup(id,{key:'melon-two'});clean(a);clean(b);assert.equal(a,assetMarkup(id,{key:'melon-one'}));assert.equal(reliefFor[id],id);assert.deepEqual(jointFor(id),[0,76,0,1]);assert.ok(a.includes('data-local-support=""'));assert.ok(a.includes('data-watermelon-fruit="'+(id==='watermelonWhole'?'whole':'slice')+'"'));assert.equal((a.match(/data-watermelon-seed=/g)||[]).length,id==='watermelonWhole'?0:14);for(const m of a.matchAll(/\bid="([^"]+)"/g))assert.ok(!b.includes('id="'+m[1]+'"'));for(const category of ['All','Greenery','2D assets','3D assets','3D greenery'])assert.ok(matchesAsset({kind:id,assetType:'stem',assetName:catalog[id].name,category:'Greenery'},category,'tarbooz'));shapes.add(a);}assert.equal(shapes.size,4);});

// Hashes from the user-approved visual review files, not freshly generated expectations.
test('all thirteen user-approved SVG artworks remain byte-identical to the reviewed source',()=>{
 const hashes={
  "giftCheese": "cb864dbc35a778b204fef6af1800313c8df1a5d36d38e09a48a62ed8ce5c3c0c",
  "giftChilli": "1daaff0e6ce57ab195f504ea192e83021bcc817131388eda0c66a9445c73c661",
  "giftHeels": "28f281edc03e45903d741b3997e0ddeba12f18d62147b018127a2744ba997144",
  "giftJeans": "5fd6ecb044341c9b6ad9f9c729f6a9c9a675ec54666622a0e342729fee8e2c6f",
  "giftPizza": "a1c207867509b42c034ace081f009f2e4a7e21fb1ad2cfa0a1e63d9dc01458ba",
  "giftRasmalai": "bc353c39eedaa0f2a2e16bda886f11ad6cffb74eb9dbe6a44bdc5dfc9927fdb4",
  "giftTrousers": "e84c4904b8e3cff2a5bdf16ef8e8382756b795c73d767473a170510173620fc5",
  "giftVeggieFingers": "124e732c826746a97bb04d85419bee6e8f67b521e1fe52023bc9064f14da9231",
  "giftWatermelonSlushie": "6820e938948048d8b4fc5de92a6a1ea9408ac3150851d468d1b81c993426c254",
  "watermelon": "2a7dc4e4f9d2211a40de6edf97896a628a3d00343832c1b8620d64317dd7df7c",
  "watermelonHalf": "57d3ed7aaefcf10b93c8ff2256ab2c7bed631cc38b39829ae885d5a5db1a5fe7",
  "watermelonQuarter": "e0c3d75124215894e1d580df5501689f359bf5dce49c882c6f68a7ac206c767e",
  "watermelonWhole": "dd0c4c3691ebc252b4dc7659fe5aa330be6baaa50bc4ffcf4ec63c4ff371cb9c"
};
 const lockedSlices=new Set(['watermelon','watermelonHalf','watermelonQuarter']);
 for(const [id,expected] of Object.entries(hashes)){
  const key=lockedSlices.has(id)?'review-'+id:id;
  const a=assetMarkup(id,{key});clean(a);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-80 -80 160 160" width="512" height="512">'+a+'</svg>';
  assert.equal(createHash('sha256').update(svg).digest('hex'),expected,id+' approved artwork changed');
  const second=assetMarkup(id,{key:'approved-instance-'+id});clean(second);
  for(const m of a.matchAll(/\bid="([^"]+)"/g))assert.ok(!second.includes('id="'+m[1]+'"'),id+' repeated instance definition collision');
 }
});
