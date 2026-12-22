import {normalizeConfig,creatureRoster,renderLivingScene,presets as livingPresets,creatureNames,ornamentNames,species,gardenSpecies,woodlandSpecies} from './living-scene.js?v=53';
import {creatureArt} from './living-creatures.js?v=48';
import {ornamentArt} from './living-ornaments.js?v=33';
import {catalog, assetMarkup, jointFor, paletteOptions, stageable} from './catalog-art.js?v=31';
import {bowNames, bowMarkup} from './bow-art.js?v=5';
import {presetNames, extraPresets} from './presets-extra.js?v=2';
import {matchesAsset} from './gallery-search.js?v=9';
import {curatedPresets} from './curated-presets.js?v=17';
import {initGuide} from './guide-ui.js?v=4';
import {protectGift,openProtectedGift} from './gift-private.js?v=1';
import {fetchHostedGift} from './hosted-client.js?v=1';
import {initHosted} from './hosted-ui.js?v=1';
import {initEditorLocale} from './editor-locale.js?v=8';
import {compactDesign,expandDesign,qrSvg} from './gift-qr.js?v=1';
import {baseAsset,matchesOccasion,meanings,localizedMeanings} from './asset-library.js?v=3';
import {voiceBytes,voiceFromBlob,voiceUrl,recordVoice,playChime,stopChime,musicThemes} from './gift-audio.js?v=2';
import {giftLanguages,photoBytes,photoUrl,compactPhoto,validateInk,drawInk,INK_LIMIT} from './gift-personal.js?v=1';
import {OPEN_SECONDS,packagingSvg} from './reveal-art.js?v=3';
const svg = document.querySelector('#bouquet');
let giftView=false,scheduleDraft=()=>{};
const controls = Object.fromEntries(
  ['arrangement', 'wrap', 'bow', 'kind', 'stem', 'x', 'y', 'angle', 'scale', 'undo', 'remove', 'reset', 'status']
    .map(id => [id, document.getElementById(id)]),
);
const kinds = { lily: 'White lily', bud: 'Lily bud', breath: 'Baby’s breath', eucalyptus: 'Eucalyptus', rose: 'Red rose', aster: 'White aster',
  whiteRose: 'Ivory rose', carnation: 'Blush carnation', chrysanthemum: 'Cream chrysanthemum',
  gerbera: 'White gerbera', iris: 'Blue iris', sunflower: 'Sunflower',
  lilySpray: 'Branched lily', foliageArc: 'Arching foliage',
  pinkLily: 'Pink lily', lisianthus: 'Lisianthus', statice: 'Purple statice', freesia: 'Red freesia',
};
const sizes = { lily: 162, bud: 78, breath: 82, eucalyptus: 76, rose: 108, aster: 54,
  whiteRose: 108, carnation: 107, chrysanthemum: 110, gerbera: 110, iris: 119, sunflower: 134,
  lilySpray: 246, foliageArc: 172,
  pinkLily: 162, lisianthus: 117, statice: 100, freesia: 115,
};
// Preserve the card engravings while recoloring their petals.
// Re-light each engraved petal individually, retaining the original silhouette,
// engraving, aspect ratio and image-backed legacy export contract.
function legacyPetalMaterial(name,svg,palette){
 const profiles={rose:[.26,.68,.17,.24],carnation:[.18,.79,.12,.31],chrysanthemum:[.37,.61,.22,.19],gerbera:[.29,.78,.17,.23],sunflower:[.32,.72,.19,.27]};
 const profile=profiles[name];if(!profile)return svg;
 const original=svg.match(/<linearGradient id="petal"[^>]*>([\s\S]*?)<\/linearGradient>/);
 if(!original)throw Error('Missing engraved petal gradient: '+name);
 const shades=[...original[1].matchAll(/stop-color="(#[a-f0-9]{6})"/gi)].map(m=>m[1]);
 if(shades.length!==3)throw Error('Unexpected engraved palette: '+name);
 const blend=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 let defs='',serial=0;
 const art=svg.replace(/<path d="([^"]+)" fill="url\(#petal\)"([^>]*?)\/>/g,(all,d,rest)=>{
  const i=serial++,id='legacy-'+name+'-petal-'+i,phase=(Math.sin(i*2.399963)+1)*.5;
  const [hi,mid,lo]=shades,light=blend(hi,'#fff8df',profile[2]*(.55+.45*phase)),base=blend(lo,mid,.18+phase*.2);
  defs+='<linearGradient id="'+id+'" x1="'+(profile[0]+phase*.13).toFixed(3)+'" y1="0" x2="'+(profile[1]-.08*phase).toFixed(3)+'" y2="1"><stop stop-color="'+light+'"/><stop offset=".26" stop-color="'+blend(hi,mid,.18+phase*.2)+'"/><stop offset=".62" stop-color="'+mid+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient>';
  // Restrained curved fold highlights are clipped to the existing petal silhouette.
  const nums=(d.match(/-?(?:\d*\.?\d+)/g)||[]).map(Number),xs=nums.filter((_,i)=>i%2===0),ys=nums.filter((_,i)=>i%2),minY=Math.min(...ys),maxY=Math.max(...ys),minX=Math.min(...xs),maxX=Math.max(...xs),w=maxX-minX,h=maxY-minY;
  const f=x=>x.toFixed(2),cx=(minX+maxX)*.5,side=phase>.5?1:-1;
  const crease='M'+f(cx)+' '+f(maxY-h*.06)+'Q'+f(cx+side*w*.22)+' '+f(minY+h*.48)+' '+f(cx+side*w*.15)+' '+f(minY+h*.12);
  defs+='<clipPath id="'+id+'-fold"><path d="'+d+'"/></clipPath>';
  return '<path d="'+d+'" fill="url(#'+id+')"'+rest+'/>'+'<g clip-path="url(#'+id+'-fold)" opacity="'+profile[3]+'"><path d="'+crease+'" stroke="'+light+'" stroke-width="'+Math.max(.6,w*.025).toFixed(2)+'" stroke-linecap="round" fill="none"/></g>';
 });
 if(!serial)throw Error('No engraved petals: '+name);
 return art.replace('</defs>',defs+'</defs>');
}

async function recolor(name, palette) {
  const response = await fetch(`/floral/${name}.svg`);
  if (!response.ok) throw Error(`Missing card SVG: ${name}`);
  const art = legacyPetalMaterial(name,(await response.text()).replace(/#[\da-f]{6}/gi, color => palette[color] ?? color),palette);
  return `data:image/svg+xml,${encodeURIComponent(art)}`;
}
const art = {};
Object.assign(kinds,Object.fromEntries(Object.entries(catalog).map(([id,a])=>[id,a.name])));
Object.assign(sizes,Object.fromEntries(Object.entries(catalog).map(([id,a])=>[id,a.size])));
const defs = svg.querySelector('defs');
const loadedAssets=new Set(), loadedBows=new Set();
function ensureAsset(id){
  if(catalog[id]&&!loadedAssets.has(id)){defs.insertAdjacentHTML('beforeend',assetMarkup(id));loadedAssets.add(id);}
}
function ensureBow(id){
  if(bowNames[id]&&!loadedBows.has(id)){defs.insertAdjacentHTML('beforeend',bowMarkup(id));loadedBows.add(id);}
}
for(const [id,name] of Object.entries(bowNames))controls.bow.add(new Option(name,id),controls.bow.options[controls.bow.options.length-1]);
for(const [id,name] of Object.entries(presetNames))controls.arrangement.add(new Option(name,id));
const curatedGroup=document.createElement('optgroup');curatedGroup.label='Curated botanical collections';for(const [id,p] of Object.entries(curatedPresets))curatedGroup.append(new Option(p.name,id));controls.arrangement.append(curatedGroup);
const lilyViews = ['angle', 'face', 'side'];
const mesh = [
  ['breath', 102, 212, -22], ['breath', 133, 163, -30], ['breath', 211, 153, -10],
  ['breath', 259, 132, 15], ['breath', 305, 158, 12], ['breath', 367, 183, 20],
  ['breath', 396, 236, 22], ['breath', 111, 294, -22], ['breath', 342, 313, 18],
  ['breath', 208, 333, -10], ['breath', 267, 348, 16], ['breath', 149, 327, 7],
  ['bud', 170, 146, -39], ['bud', 317, 142, 26],
  ['lily', 124, 219, -38, 'side', .84], ['lily', 289, 186, 31, 'side', .98],
  ['lily', 210, 201, -19, 'angle', .97], ['lily', 369, 242, 26, 'angle', .87],
  ['breath', 258, 248, -11], ['lily', 112, 271, -32, 'angle', .84],
  ['lily', 192, 290, -24, 'face', .97], ['lily', 302, 286, 22, 'face', 1.03],
];
const satin = [
  ['bud', 92, 159, -25, null, .83], ['bud', 158, 123, -19, null, .9],
  ['bud', 282, 92, 8, null, 1.03], ['bud', 355, 109, 20, null, .94],
  ['lily', 135, 226, -25, 'angle', .62],
  ['lily', 239, 184, -9, 'face', .67],
  ['lily', 353, 207, 24, 'side', .72],
  ['lily', 192, 307, -9, 'side', .68],
  ['lily', 299, 291, 17, 'face', .66],
];
const presets = {
  mesh, satin,
  eucalyptus: [
    ['eucalyptus', 68, 239, -37, null, .78], ['eucalyptus', 407, 187, 30, null, .78],
    ['breath', 181, 180, -23, null, .67], ['breath', 286, 215, 14, null, .7],
    ['breath', 244, 276, 16, null, .65], ...satin,
  ],
  rose: [
    ...satin.slice(0, 4),
    ['eucalyptus', 69, 226, -28, null, .75], ['eucalyptus', 413, 185, 25, null, .75],
    ['lily', 137, 215, -18, 'angle', .61], ['lily', 346, 209, 25, 'side', .65],
    ['rose', 238, 171, 0, null, .8], ['rose', 150, 309, -15, null, .76],
    ['lily', 241, 275, 10, 'face', .63], ['rose', 342, 301, 13, null, .78],
    ['aster', 193, 235, 0, null, .69], ['aster', 296, 232, 10, null, .69],
    ['aster', 289, 327, 0, null, .69],
  ],
  round: [
    ['eucalyptus', 103, 202, -24, null, .85], ['eucalyptus', 374, 211, 28, null, .85],
    ['lily', 244, 148, -14, 'face', .78], ['bud', 182, 110, -22, null, .87],
    ['whiteRose', 151, 198, -17, null, .82], ['whiteRose', 340, 193, 14, null, .84],
    ['chrysanthemum', 126, 286, -12, null, .76], ['chrysanthemum', 346, 296, 14, null, .78],
    ['carnation', 193, 267, -11, null, .62], ['carnation', 292, 266, 24, null, .64],
    ['lily', 244, 319, -12, 'angle', .76],
  ],
  garden: [
    ['eucalyptus', 95, 262, -40, null, .83], ['eucalyptus', 391, 160, 22, null, .85],
    ['breath', 127, 216, -17, null, .72], ['breath', 316, 157, 18, null, .73],
    ['gerbera', 210, 146, -24, null, .79], ['bud', 302, 98, 19, null, .96],
    ['gerbera', 374, 226, 16, null, .8], ['whiteRose', 151, 273, -14, null, .87],
    ['lily', 300, 222, 25, 'angle', .76], ['lily', 227, 250, -19, 'face', .69],
    ['whiteRose', 348, 317, 17, null, .83], ['gerbera', 254, 335, 19, null, .75],
  ],
  fan: [
    ['iris', 93, 159, -29, null, .9], ['iris', 379, 128, 22, null, .88],
    ['iris', 226, 104, -4, null, .89], ['bud', 306, 123, 14, null, .91],
    ['carnation', 121, 249, -16, null, .67], ['chrysanthemum', 354, 261, 16, null, .79],
    ['lily', 168, 204, -25, 'side', .79], ['lily', 280, 205, 18, 'face', .73],
    ['chrysanthemum', 217, 281, -8, null, .7], ['carnation', 298, 309, 17, null, .72],
  ],
  crescent: [
    ['foliageArc', 325, 180, -21, null, 1.08],
    ['foliageArc', 347, 261, 46, null, .83],
    ['statice', 374, 213, 29, null, .71],
    ['eucalyptus', 239, 303, 28, null, .71],
    ['breath', 86, 234, -34, null, .65], ['breath', 111, 275, -34, null, .59],
    ['breath', 306, 243, 24, null, .65], ['breath', 319, 224, 17, null, .52],
    ['lilySpray', 143, 246, -18, null, .92],
    ['lily', 196, 314, 14, 'angle', .86],
  ],
};

Object.assign(presets,extraPresets,Object.fromEntries(Object.entries(curatedPresets).map(([id,p])=>[id,p.layout])));

function element(name, attributes) {
  const el = document.createElementNS(svg.namespaceURI, name);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  return el;
}

let stems = [];
let selected;
let drag;
let nextId = 0;
const history = [],redoHistory=[];
const redoButton=document.getElementById('redo');
let currentPreset = 'mesh';
let currentWrap = 'mesh';
let currentBow = 'auto';
let bowScale = 1, bowOffset = 0, wrapHue = 0, bowHue = 0, bowTails = 1;
let lining = 'none';
const liningColors={ivory:[1,.95,.83],rose:[.98,.74,.78],sage:[.72,.82,.67],gold:[.94,.8,.53]};
let background = 'forest';
let message = '',recipientName='',senderName='',letter='',giftMusic='none',giftVoice=null,giftPhoto=null,giftPhotos=[],giftInk=[],giftLanguage='en',giftReveal='simple',giftCardStyle='paper',giftFrame='none';
let photoObjectUrl='',extraPhotoUrls=[];
let voiceObjectUrl='',captureController=null,stopCapture=null;
const layerPicked=new Set();let layerSignature='';
const welcomeLiving={preset:'woodland',types:['bunny','squirrel','robin','monarch'],count:4,flowerMotion:false};
let livingConfig=normalizeConfig(welcomeLiving),livingPhase=0,livingPaused=false;
const wraps = ['mesh', 'satin', 'kraft', 'ivory', 'sun-kraft', 'pixel-pink', 'linen','ceramic-vase','wicker-basket'];

function stateSnapshot() {
  return {
    preset: currentPreset, wrap: currentWrap, bow: currentBow, bowScale, bowOffset, wrapHue, bowHue, bowTails, lining, background, message, selectedIndex: stems.indexOf(selected),
    living:normalizeConfig(livingConfig),
    ...(recipientName||senderName||letter||giftMusic!=='none'||giftVoice||giftPhoto||giftInk.length||giftLanguage!=='en'||giftReveal!=='simple'||giftCardStyle!=='paper'||giftFrame!=='none'?{gift:{recipient:recipientName,sender:senderName,letter,...(giftMusic!=='none'?{music:giftMusic}:{}),...(giftVoice?{voice:giftVoice}: {}),...(giftPhoto?{photo:giftPhoto}:{}),...(giftPhotos.length?{photos:giftPhotos.slice()}:{}),...(giftInk.length?{ink:giftInk.map(stroke=>stroke.slice())}:{}),...(giftLanguage!=='en'?{language:giftLanguage}:{}),...(giftReveal!=='simple'?{reveal:giftReveal}:{}),...(giftCardStyle!=='paper'?{cardStyle:giftCardStyle}:{}),...(giftFrame!=='none'?{frame:giftFrame}:{})}}:{}),
    ...(stems.some(t=>t.mirror||t.locked||t.group)?{stemOptions:stems.map(t=>({mirror:!!t.mirror,locked:!!t.locked,group:t.group||0}))}:{}),
    stems: stems.map(({ kind, x, y, angle, view, scale, palette, stage }) => [kind, x, y, angle, view, scale, palette, stage]),
  };
}
function invalidateShare(){document.getElementById('gift-qr').hidden=true;document.getElementById('gift-qr').replaceChildren();document.getElementById('save-qr').hidden=true;const field=document.getElementById('share-url'),link=document.getElementById('open-share-url');if(field?.value){field.value='';link.hidden=true;link.removeAttribute('href');document.getElementById('share-status').textContent='Bouquet changed. Copy a new link to share the latest version.';}}
function remember() {
  invalidateShare();
  history.push(stateSnapshot());
  redoHistory.length=0;redoButton.disabled=true;
  if (history.length > 30) history.shift();
  controls.undo.disabled = false;syncQuickHistory();scheduleDraft();
}

function undo() {
  const previous = history.pop();
  if (!previous) return;
  invalidateShare();redoHistory.push(stateSnapshot());redoButton.disabled=false;
  restoreState(previous);
  controls.undo.disabled = !history.length;
  controls.status.textContent = 'Last edit undone.';syncQuickHistory();scheduleDraft();
}
function redo(){const next=redoHistory.pop();if(!next)return;invalidateShare();history.push(stateSnapshot());restoreState(next);controls.undo.disabled=false;redoButton.disabled=!redoHistory.length;controls.status.textContent='Edit restored.';syncQuickHistory();scheduleDraft();}
function restoreState(previous) {
  controls.arrangement.value = currentPreset = previous.preset;
  controls.wrap.value = currentWrap = previous.wrap;
  controls.bow.value = currentBow = previous.bow;
  bowScale=previous.bowScale;bowOffset=previous.bowOffset;background=previous.background;
  wrapHue=previous.wrapHue??0;bowHue=previous.bowHue??0;bowTails=previous.bowTails??1;lining=previous.lining??'none';
  for(const [id,value] of [['wrap-hue',wrapHue],['bow-hue',bowHue],['bow-tails',bowTails],['lining',lining]])document.getElementById(id).value=value;
  document.getElementById('bow-size').value=bowScale;
  document.getElementById('bow-offset').value=bowOffset;
  document.getElementById('background').value=background;
  message=previous.message??'';recipientName=previous.gift?.recipient??'';senderName=previous.gift?.sender??'';letter=previous.gift?.letter??'';
  giftMusic=previous.gift?.music??'none';giftVoice=previous.gift?.voice??null;giftPhoto=previous.gift?.photo??null;giftPhotos=(previous.gift?.photos??[]).slice();giftInk=(previous.gift?.ink??[]).map(stroke=>stroke.slice());giftLanguage=previous.gift?.language??'en';giftReveal=previous.gift?.reveal??'simple';giftCardStyle=previous.gift?.cardStyle??'paper';giftFrame=previous.gift?.frame??'none';
  for(const [id,v] of [['gift-message',message],['gift-recipient',recipientName],['gift-sender',senderName],['gift-letter',letter],['gift-music',giftMusic],['gift-language',giftLanguage],['gift-reveal-style',giftReveal],['gift-card-style',giftCardStyle],['gift-frame-style',giftFrame]])document.getElementById(id).value=v;syncGiftAudio();syncGiftPersonal();
  renderMessage();
  renderBackground();
  renderArrangement(previous.stems, previous.selectedIndex,previous.stemOptions);
  setLivingConfig(previous.living);
}

function flowerArt(kind, view = 'face') {
  ensureAsset(kind);
  const artwork = kind === 'lily' ? `lily-${view}` : kind;
  const size = sizes[kind];
  return art[kind]
    ? element('image', { href: art[kind], x: -size / 2, y: -size / 2, width: size, height: size, 'pointer-events': 'none' })
    : element('use', { href: `#${artwork}-art`, 'pointer-events': 'none' });
}

function addStem(kind, x, y, angle, view, scale = 1, palette='original', stage='open',options={}) {
  const id = String(++nextId);
  const branch = element('g', {});
  const stalk = element('path', { fill: 'none', stroke: '#65784a', 'stroke-width': 3 });
  const inSatin = currentWrap === 'satin';
  const isAccessory = ['Accessories','3D accessories','Makeup & beauty','Sweet & keepsake gifts'].includes(catalog[kind]?.category);
  const leafCount = isAccessory || catalog[kind]?.category === 'Greenery' || jointFor(kind) ? 0 : { breath: 0, statice: 0, freesia: 0, eucalyptus: 0, foliageArc: 0, lilySpray: 2, lily: 3, pinkLily: 3, bud: 2 }[kind] ?? 1;
  const leaves = Array.from({ length: leafCount }, () => element('use', { href: '#blade' }));
  const stemHighlight=element('path',{fill:'none',stroke:isAccessory?'#d6ba86':kind==='lychee'?'#b38a56':'#b0bf78','stroke-width':.65,'stroke-opacity':.63,'stroke-linecap':'round','pointer-events':'none','data-stem-highlight':''});
  branch.append(stalk,stemHighlight,...leaves);
  // New accessories use a florist support continuous with their local mount.
  if(isAccessory){const beauty=['Makeup & beauty','Sweet & keepsake gifts'].includes(catalog[kind]?.category);stalk.setAttribute('stroke',beauty?'#82775d':'#927b55');stalk.setAttribute('stroke-linecap','round');if(beauty)stemHighlight.setAttribute('stroke-opacity','.27');}
  if(kind==='lychee'){stalk.setAttribute('stroke','#795839');stalk.setAttribute('stroke-linecap','round');}
  svg.querySelector('#stems').append(branch);
  const bloom = element('g', { class: 'bloom', 'data-id': id });
  const size = sizes[kind];
  const lilyView = view ?? lilyViews[stems.filter(stem => stem.kind === 'lily').length % lilyViews.length];
  const artwork = flowerArt(kind, lilyView);
  const outlineStyle = { fill: 'none', stroke: '#fff4d7', 'stroke-dasharray': '3 5', 'pointer-events': 'none' };
  let outline;
  if (kind === 'lilySpray') {
    artwork.setAttribute('pointer-events', 'visiblePainted');
    outline = element('path', { ...outlineStyle, d: 'M-89 21Q-74 55-41 59M53-88Q77-83 89-65M-6-116Q8-124 24-122' });
  } else {
    const radius = size * (catalog[kind] || kind === 'foliageArc' ? .47 : .36);
    bloom.append(element('circle', { r: radius, fill: 'transparent' }));
    outline = element('circle', { ...outlineStyle, r: radius + 1.5 });
  }
  if(giftProduct(kind))bloom.append(element('ellipse',{cx:3,cy:49,rx:Math.max(17,Math.min(39,size*.27)),ry:12,fill:'url(#gift-contact-shade)','data-gift-contact-shadow':'','pointer-events':'none'}));
  if(curatedPresets[currentPreset]?.authoredDepth&&catalog[kind]?.category==='3D flowers')bloom.append(element('ellipse',{cx:4,cy:24,rx:Math.max(18,Math.min(36,size*.23)),ry:13,fill:'url(#gift-contact-shade)','data-flower-contact-shadow':'','pointer-events':'none'}));
  bloom.append(artwork, outline);
  svg.querySelector('#blooms').append(bloom);
  const stem = { id, kind, x, y, angle, view: lilyView, scale, palette, stage, mirror:!!options.mirror,locked:!!options.locked,group:options.group||0, artwork, inSatin, bloom, outline, branch, stalk, leaves };
  applyVariant(stem);
  stems.push(stem);
  position(stem);
  return stem;
}

function removeVariant(stem){
  if(!stem.variantKey)return;
  for(const id of ['floral-'+stem.variantKey,stem.variantKey+'-art'])document.getElementById(id)?.remove();
  stem.variantKey=null;
}
const sceneSupportKeys=new Map();
const giftProduct=kind=>['Makeup & beauty','Sweet & keepsake gifts'].includes(catalog[kind]?.category);
function prepareSceneSupports(key){
 const art=defs.querySelector('#'+key+'-art');if(!art)return [];
 if(art.hasAttribute('data-scene-supports'))return art.getAttribute('data-scene-supports').split(' ').filter(Boolean);
 const ids=[];
 for(const [i,mount] of [...art.querySelectorAll('[data-local-support]')].entries()){
  const id=key+'-rear-mount-'+i,inner=element('g',{id});
  while(mount.firstChild)inner.append(mount.firstChild);
  mount.append(inner);mount.setAttribute('opacity','0');ids.push(id);
 }
 art.setAttribute('data-scene-supports',ids.join(' '));return ids;
}
function sceneFaceKey(kind,key=kind){
 ensureAsset(kind);
 if(!defs.querySelector('#'+key+'-art')?.querySelector('[data-local-support]'))return key;
 if(key===kind){let sceneKey=sceneSupportKeys.get(kind);if(!sceneKey){sceneKey='scene-'+kind;defs.insertAdjacentHTML('beforeend',assetMarkup(kind,{key:sceneKey}));sceneSupportKeys.set(kind,sceneKey);}key=sceneKey;}
 prepareSceneSupports(key);return key;
}
function assignSceneArt(stem,key){
 stem.branch.querySelectorAll('[data-rear-local-support]').forEach(node=>node.remove());
 key=sceneFaceKey(stem.kind,key);
 const ids=prepareSceneSupports(key);
 stem.artwork.setAttribute('href','#'+key+'-art');
 const hidden=giftProduct(stem.kind);
 stem.branch.dataset.supportPolicy=hidden?'concealed-gift':'rear-botanical';
 if(hidden)stem.branch.setAttribute('opacity','0');else stem.branch.removeAttribute('opacity');
 if(!hidden)for(const id of ids)stem.branch.append(element('use',{href:'#'+id,'data-rear-local-support':'','pointer-events':'none',transform:(stem.bloom.getAttribute('transform')||'')+(stem.mirror?' scale(-1 1)':'')}));
}
function applyVariant(stem){
  removeVariant(stem);
  if(!catalog[stem.kind])return;
  const colors=paletteOptions(stem.kind)[stem.palette];
  if(!colors&&stem.stage==='open'){assignSceneArt(stem,stem.kind);return;}
  const key='variant-'+stem.id;
  defs.insertAdjacentHTML('beforeend',assetMarkup(stem.kind,{key,colors,stage:stem.stage}));
  stem.variantKey=key;
  assignSceneArt(stem,key);
}
// Local attachment and outgoing direction for artwork that includes a stem.
const stemJoints = {
  bud: [0, 22, 0, 1],
  breath: [0, 28, 0, 1],
  eucalyptus: [-6, 37, -9, 35],
  statice: [0, 34, 0, 1],
  freesia: [-22, 42, -7, 41],
  lilySpray: [0, 15, -9, 23],
  foliageArc: [-34, 52, -16, 34],
  lilySide: [10, 29, 0, 1],
};

function position({ id, kind, view, x, y, angle, scale, inSatin, bloom, branch, stalk, leaves,artwork,mirror,locked }) {
  if(mirror)artwork.setAttribute('transform','scale(-1 1)');else artwork.removeAttribute('transform');
  bloom.dataset.locked=String(!!locked);bloom.dataset.mirror=String(!!mirror);
  bloom.dataset.livingAnchor=[x,y,angle,scale].join(' ');
  bloom.dataset.livingPose=bloom.dataset.livingAnchor;
  bloom.dataset.livingCategory=({'3D flowers':'Flowers','3D greenery':'Greenery','3D accessories':'Accessories','Makeup & beauty':'Accessories','Sweet & keepsake gifts':'Accessories'})[catalog[kind]?.category]??catalog[kind]?.category??(['breath','eucalyptus','foliageArc'].includes(kind)?'Greenery':'Flowers');
  branch.dataset.livingStem=id;
  bloom.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  for(const support of branch.querySelectorAll('[data-rear-local-support]'))support.setAttribute('transform',bloom.getAttribute('transform')+(mirror?' scale(-1 1)':''));
  const joint = stemJoints[kind === 'lily' && view === 'side' ? 'lilySide' : kind] ?? jointFor(kind);
  let [localX, localY, localDx, localDy] = joint ?? [0, 0, 0, 1];
  if(mirror){localX=-localX;localDx=-localDx;}
  const radians = angle * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const startX = x + scale * (localX * cos - localY * sin);
  const startY = y + scale * (localX * sin + localY * cos);
  const spread = startX - 246;
  const tieY = inSatin ? 515 : 492;
  const tieX = (inSatin ? 249 : 238) - spread * .043;
  const height = tieY - startY;
  const lead = Math.min(44, Math.abs(height) * .29) / Math.hypot(localDx, localDy);
  const bendX = joint ? startX + lead * (localDx * cos - localDy * sin)
    : startX - spread * (inSatin ? .35 : .22) + Math.sin(radians + y * .033) * 24;
  const bendY = joint ? startY + lead * (localDx * sin + localDy * cos) : startY + height * .46;
  const tuckX = tieX + spread * .18;
  const tuckY = tieY - Math.min(51, height * .24);
  stalk.dataset.livingPath=[startX,startY,bendX,bendY,tuckX,tuckY,tieX,tieY].join(' ');
  stalk.setAttribute('d', `M${startX} ${startY}C${bendX} ${bendY} ${tuckX} ${tuckY} ${tieX} ${tieY}`);
  branch.querySelector('[data-stem-highlight]')?.setAttribute('d',stalk.getAttribute('d'));
  stalk.setAttribute('stroke-width', ['Makeup & beauty','Sweet & keepsake gifts'].includes(catalog[kind]?.category) ? 1.4 : catalog[kind]?.category === '3D accessories' ? 2.3 : catalog[kind]?.category === 'Accessories' ? 2.3 : kind==='lychee' ? 1.35 : catalog[kind] ? 2.6 : kind === 'lilySpray' || kind === 'foliageArc' ? 2.8 : 2.1);
  leaves.forEach((leaf, index) => {
    const side = (index % 2 ? -1 : 1) * (spread < 0 ? -1 : 1);
    const progress = .13 + (Math.sin(radians * 2 + y * .039) + 1) * .046 + index * (.074 + Math.abs(spread) * .00026);
    const remaining = 1 - progress;
    const startWeight = remaining ** 3;
    const bendWeight = 3 * remaining ** 2 * progress;
    const tuckWeight = 3 * remaining * progress ** 2;
    const endWeight = progress ** 3;
    const leafX = startWeight * startX + bendWeight * bendX + tuckWeight * tuckX + endWeight * tieX;
    const leafY = startWeight * startY + bendWeight * bendY + tuckWeight * tuckY + endWeight * tieY;
    const leafScale = scale * (.59 + Math.abs(Math.sin(radians + index * 1.6)) * .24);
    leaf.dataset.livingLeaf=[progress,side*(43+index*14)+angle*.33,leafScale].join(' ');
    leaf.setAttribute('transform', `translate(${leafX} ${leafY}) rotate(${side * (43 + index * 14) + angle * .33}) scale(${leafScale})`);
  });
}

function select(stem) {
  selected = stem;
  controls.stem.value = stem?.id ?? '';
  for (const item of stems) item.outline.style.display = item === stem ? '' : 'none';
  for (const key of ['x', 'y', 'angle', 'scale']) {
    controls[key].disabled = !stem||stem.locked;
    if (stem) controls[key].value = stem[key];
  }
  const palette=document.getElementById('flower-palette'),stage=document.getElementById('flower-stage');
  const alternatives=stem?paletteOptions(stem.kind):{};
  palette.replaceChildren(new Option('Original','original'),...Object.keys(alternatives).map(name=>new Option(name[0].toUpperCase()+name.slice(1),name)));
  palette.disabled=!stem||stem.locked||!Object.keys(alternatives).length;
  palette.value=stem?.palette??'original';
  stage.disabled=!stem||stem.locked||!stageable(stem.kind);
  stage.value=stem?.stage??'open';
  controls.stem.disabled = !stems.length;
  controls.remove.disabled = !stem||stem.locked;
  document.getElementById('forward').disabled = !stem || stem.locked || stems.indexOf(stem) === stems.length-1;
  document.getElementById('backward').disabled = !stem || stem.locked || stems.indexOf(stem) === 0;
}

function refreshList(stem) {
  const counts = {};
  controls.stem.replaceChildren(new Option('Choose a stem', ''), ...stems.map(({ kind, id }) => {
    counts[kind] = (counts[kind] ?? 0) + 1;
    return new Option(`${kinds[kind]} ${counts[kind]}`, id);
  }));
  select(stem);syncLayers();
}

// Layer list is stable across animation frames; all changes are explicit edits.
function syncLayers(){
 const list=document.getElementById('layer-list');if(!list)return;
 const signature=JSON.stringify(stems.map(t=>[t.id,t.kind,t.locked,t.mirror,t.group]));
 if(signature!==layerSignature){layerSignature=signature;const ids=new Set(stems.map(t=>t.id));for(const id of layerPicked)if(!ids.has(id))layerPicked.delete(id);
 list.replaceChildren(...[...stems].reverse().map((t)=>{const row=document.createElement('li'),check=document.createElement('input'),pick=document.createElement('button'),lock=document.createElement('button');check.type='checkbox';check.checked=layerPicked.has(t.id);check.setAttribute('aria-label','Select '+kinds[t.kind]+' layer '+t.id);check.addEventListener('change',()=>{if(check.checked)layerPicked.add(t.id);else layerPicked.delete(t.id);syncLayerActions();});pick.type='button';pick.textContent=kinds[t.kind]+(t.group?' · Group '+t.group:'')+(t.mirror?' · Mirrored':'');pick.addEventListener('click',()=>chooseQuick('s:'+t.id,true));lock.type='button';lock.textContent=t.locked?'Unlock':'Lock';lock.setAttribute('aria-label',(t.locked?'Unlock ':'Lock ')+kinds[t.kind]+' layer '+t.id);lock.addEventListener('click',()=>{remember();t.locked=!t.locked;position(t);select(selected);syncLayers();paintLiving();});row.append(check,pick,lock);return row;}));}
 syncLayerActions();
}
function syncLayerActions(){const picked=stems.filter(t=>layerPicked.has(t.id)&&!t.locked);for(const id of ['layer-left','layer-right','layer-up','layer-down','layer-ungroup','layer-mirror'])document.getElementById(id).disabled=!picked.length;document.getElementById('layer-group').disabled=picked.length<2;document.getElementById('layer-count').textContent=layerPicked.size+' selected';}
function editLayers(action){let picked=stems.filter(t=>layerPicked.has(t.id)&&!t.locked);if(!picked.length)return;if(action==='group'&&picked.length<2)return;
 if(['left','right','up','down'].includes(action)){const groups=new Set(picked.map(t=>t.group).filter(Boolean));picked=stems.filter(t=>!t.locked&&(layerPicked.has(t.id)||groups.has(t.group)));}
 remember();if(action==='group'){const used=new Set(stems.map(t=>t.group));const group=Array.from({length:60},(_,i)=>i+1).find(i=>!used.has(i));if(group)for(const t of picked)t.group=group;}
 else if(action==='ungroup'){for(const t of picked)t.group=0;}
 else if(action==='mirror'){for(const t of picked)t.mirror=!t.mirror;}
 else{const [key,delta,min,max]=({left:['x',-8,36,444],right:['x',8,36,444],up:['y',-8,56,430],down:['y',8,56,430]})[action];const allowed=delta>0?Math.min(delta,...picked.map(t=>max-t[key])):Math.max(delta,...picked.map(t=>min-t[key]));for(const t of picked)t[key]+=allowed;}
 for(const t of picked)position(t);select(selected);syncLayers();paintLiving();}

const bowArt = { twine: 'twine-tie', mesh: 'bow-art-mesh', satin: 'bow-art-satin', burgundy: 'bow-art-burgundy', gold: 'bow-art-gold', pink: 'bow-art-pink', ...Object.fromEntries(Object.keys(bowNames).map(id=>[id,'bow-art-'+id])) };

function renderBow() {
  for (const wrap of wraps) {
    document.getElementById(`${wrap}-default-bow`).style.display = currentBow === 'auto' ? '' : 'none';
  }
  const custom = document.getElementById('custom-bow');
  ensureBow(currentBow);
  const art = bowArt[currentBow];
  document.getElementById('bow-tint-matrix').setAttribute('values',bowHue);
  for(const node of [custom,...wraps.map(w=>document.getElementById(w+'-default-bow'))]){if(bowHue)node.setAttribute('filter','url(#bow-tint)');else node.removeAttribute('filter');}
  const tails=art?document.getElementById(art)?.querySelector('[data-bow-tails]'):null;
  document.getElementById('bow-tails').disabled=!tails;
  if(tails){tails.dataset.tailLength=String(bowTails);tails.setAttribute('transform','scale(1 '+bowTails+')');}
  const x=currentWrap==='satin'?249:238,y=currentWrap==='satin'?515:currentWrap==='wicker-basket'?451:492;
  const transform='translate(0 '+bowOffset+') translate('+x+' '+y+') scale('+bowScale+') translate('+(-x)+' '+(-y)+')';
  for(const wrap of wraps)document.getElementById(wrap+'-default-bow').setAttribute('transform',wrap===currentWrap?transform:'');
  custom.style.display = art ? '' : 'none';
  if (art) {
    document.getElementById('custom-bow-art').setAttribute('href', '#' + art);
    custom.setAttribute('transform', transform+' '+(currentWrap === 'satin' ? 'translate(11 23)' : currentWrap==='wicker-basket'?'translate(0 -41)':'translate(0 0)'));
  }
}

function renderWrapFinish(){
  const face=document.getElementById(currentWrap+'-face');document.getElementById('stem-occlusion-face').setAttribute('d',face?.getAttribute('d')||'');
  // The basket's physical front wall must cover the lower parts of its contents.
  // Mask at the scene-group level (canvas coordinates), not per rotated product.
  const bloomLayer=svg.querySelector('#blooms');
  if(currentWrap==='wicker-basket')bloomLayer.setAttribute('mask','url(#stem-front-occlusion)');else bloomLayer.removeAttribute('mask');
  document.getElementById('wrap-tint-matrix').setAttribute('values',wrapHue);
  for(const w of wraps)for(const layer of ['front','back'])for(const node of document.getElementById(w+'-'+layer).children){
    if(node.id===w+'-default-bow')continue;
    if(wrapHue){if(!node.hasAttribute('data-original-filter'))node.setAttribute('data-original-filter',node.getAttribute('filter')??'');node.setAttribute('filter','url(#wrap-tint)');}
    else if(node.hasAttribute('data-original-filter')){const original=node.getAttribute('data-original-filter');if(original)node.setAttribute('filter',original);else node.removeAttribute('filter');node.removeAttribute('data-original-filter');}
  }
  const panel=document.getElementById('inner-lining');panel.style.display=lining==='none'?'none':'';
  if(lining!=='none'){document.getElementById('inner-lining-art').setAttribute('href','#'+currentWrap+'-back');const [r,g,b]=liningColors[lining];document.getElementById('lining-tint-matrix').setAttribute('values','0 0 0 0 '+r+' 0 0 0 0 '+g+' 0 0 0 0 '+b+' 0 0 0 1 0');}
}
const backgrounds={forest:['#354738','#101c25'],cream:['#fffaf0','#e4d4bd'],rose:['#fce2e9','#cda1b5'],night:['#26334e','#090c18'],white:['#ffffff','#ffffff'],sage:['#a0ad91','#516957'],gallery:['#625848','#201b20']};
function renderBackground(){const [a,b]=backgrounds[background]??backgrounds.forest;const preview=document.getElementById('preview');preview.style.background='radial-gradient(ellipse at 50% 34%, '+a+', '+b+' 79%)';svg.dataset.bgStart=a;svg.dataset.bgEnd=b;paintLiving();}
function syncGiftAudio(){
 if(voiceObjectUrl)URL.revokeObjectURL(voiceObjectUrl);voiceObjectUrl=giftVoice?voiceUrl(giftVoice):'';
 for(const id of ['voice-preview','gift-voice']){const audio=document.getElementById(id);audio.pause();if(voiceObjectUrl)audio.src=voiceObjectUrl;else audio.removeAttribute('src');audio.hidden=!voiceObjectUrl||id==='gift-voice'&&!giftView;audio.load();}
 document.getElementById('voice-remove').disabled=!giftVoice;document.getElementById('music-preview').disabled=giftMusic==='none';
}
function syncGiftPersonal(){
 if(photoObjectUrl)URL.revokeObjectURL(photoObjectUrl);photoObjectUrl=giftPhoto?photoUrl(giftPhoto):'';
 for(const id of ['photo-preview','gift-photo']){const img=document.getElementById(id);if(photoObjectUrl)img.src=photoObjectUrl;else img.removeAttribute('src');img.hidden=!photoObjectUrl||id==='gift-photo'&&!giftView;}
 for(const url of extraPhotoUrls)URL.revokeObjectURL(url);extraPhotoUrls=giftPhotos.map(photoUrl);for(const id of ['photo-album-preview','gift-photo-album']){const panel=document.getElementById(id);panel.replaceChildren();for(const [i,url] of extraPhotoUrls.entries()){const image=document.createElement('img');image.src=url;image.alt='Additional photo '+(i+2);image.loading='lazy';panel.append(image);}panel.hidden=!extraPhotoUrls.length||id==='gift-photo-album'&&!giftView;}
 document.getElementById('photo-remove').disabled=!giftPhoto;document.getElementById('photo-add').disabled=!giftPhoto||giftPhotos.length>=2;document.getElementById('photo-remove-extra').disabled=!giftPhotos.length;document.getElementById('ink-clear').disabled=!giftInk.length;
 drawInk(document.getElementById('ink-editor'),giftInk);drawInk(document.getElementById('gift-ink'),giftInk);document.getElementById('gift-ink').hidden=!giftInk.length||!giftView;
}
function renderMessage(){
 const card=document.getElementById('gift-message-card');
 const paper=document.getElementById('gift-card-paper'),accent=document.getElementById('gift-card-accent'),frame=document.getElementById('gift-decoration-frame');const styles={paper:['#fff5dd','#a88c66','#725443'],rose:['#f6d7d9','#a45a65','#70424a'],forest:['#d7e2c7','#6b805f','#3f5c48'],night:['#323e4e','#d5bf83','#f3e0b4']};const [fill,stroke,ink]=styles[giftCardStyle];paper.setAttribute('fill',fill);paper.setAttribute('stroke',stroke);accent.setAttribute('stroke',stroke);document.getElementById('gift-message-text').setAttribute('fill',ink);frame.hidden=false;frame.setAttribute('display',giftFrame==='none'?'none':'');for(const child of frame.children)child.setAttribute('display',child.dataset.frame===giftFrame?'':'none');
 card.style.display=message?'':'none';
 const label=document.getElementById('gift-message-text');label.textContent=message;
 if(message.length>18)label.setAttribute('textLength','102');else label.removeAttribute('textLength');
}
function renderArrangement(layout = presets[currentPreset], selectedIndex = -1,options=[]) {
  if(arguments.length===0&&!curatedPresets[currentPreset]?.authoredDepth){const greenery=row=>['Greenery','3D greenery'].includes(catalog[row[0]]?.category)||['eucalyptus','foliageArc'].includes(row[0]);layout=[...layout.filter(greenery),...layout.filter(row=>!greenery(row))];}
  layerPicked.clear();
  if(arguments.length===0)livingConfig={...livingConfig,pin:-1};
  clearHover();
  drag = undefined;
  for (const stem of stems) {
    stem.branch.remove();
    stem.bloom.remove();
    removeVariant(stem);
  }
  stems = [];
  for (const type of wraps) {
    for (const layer of ['front', 'back']) {
      document.getElementById(`${type}-${layer}`).style.display = type === currentWrap ? '' : 'none';
    }
  }
  renderBow();
  renderWrapFinish();
  layout.forEach((stem,i)=>{const t=addStem(...stem);Object.assign(t,options?.[i]||{});position(t);});
  refreshList(stems[selectedIndex]);
  paintLiving();
}

function svgPoint(event) {
  return new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
}

svg.addEventListener('pointerdown', event => {
  const bloom = event.target.closest('.bloom');
  if (!bloom || drag || event.button !== 0) return;
  select(stems.find(stem => stem.id === bloom.dataset.id));
  if(!selected||selected.locked||giftView)return;
  const point = svgPoint(event);
  drag = { id: event.pointerId, stem: selected, dx: point.x - selected.x, dy: point.y - selected.y };
  svg.setPointerCapture(event.pointerId);
});
svg.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const point = svgPoint(event);
  for (const [key, offset] of [['x', drag.dx], ['y', drag.dy]]) {
    const range = controls[key];
    const value = Math.max(+range.min, Math.min(+range.max, Math.round(point[key] - offset)));
    if (value !== drag.stem[key] && !drag.recorded) {
      remember();
      drag.recorded = true;
    }
    drag.stem[key] = value;
    if (drag.stem === selected) range.value = drag.stem[key];
  }
  position(drag.stem);
  paintLiving();
});
svg.addEventListener('lostpointercapture', event => {
  if (drag?.id === event.pointerId) {const changed=drag.recorded;drag = undefined;paintLiving();if(changed)scheduleDraft();}
});

// Scatter stable points over the full cloth silhouette, then vary their light independently.
let sparkleSeed = 43;
function sparkleRandom() {
  sparkleSeed = (Math.imul(1664525, sparkleSeed) + 1013904223) >>> 0;
  return sparkleSeed / 4294967296;
}

for (const wrap of ['mesh', 'satin']) {
  const surface = document.getElementById(`${wrap}-glints`);
  const face = document.getElementById(`${wrap}-face`);
  const bounds = face.getBBox();
  for (let index = 0; index < 850; index++) {
    const x = bounds.x + sparkleRandom() * bounds.width;
    const y = bounds.y + sparkleRandom() * bounds.height;
    if (!face.isPointInFill(new DOMPoint(x, y))) continue;
    const flare = sparkleRandom() < .027;
    const rest = flare ? .07 : .19 + sparkleRandom() * .52;
    const pace = 2.7 + sparkleRandom() * 5.8;
    const glint = element('g', {
      class: flare ? 'material-glint material-flare' : 'material-glint',
      transform: `translate(${x} ${y})`,
      style: `--phase:${-sparkleRandom() * pace}s; --pace:${pace}s; --rest:${rest}`,
    });
    if (flare) glint.append(
      element('circle', { r: 8, fill: 'url(#flare-halo)' }),
      element('ellipse', { rx: 11, ry: .45, fill: 'url(#flare-ray)', transform: 'rotate(-18)' }),
    );
    glint.append(element('circle', {
      r: flare ? 1.38 : .35 + sparkleRandom() ** 2 * 1.06,
      fill: sparkleRandom() < .22 ? '#f3e8ff' : '#fff9ed',
    }));
    surface.append(glint);
  }
}
// The fine grain remains visible while the stronger edge flashes trade places.
const satinGrain = document.querySelector('#satin-grain');
for (let i = 0; i < 38; i++) {
  satinGrain.append(element('circle', {
    cx: (i * 29.37 + 3) % 73,
    cy: (i * 19.71 + Math.sin(i * 7.7) * 9 + 10) % 61,
    r: i % 11 === 0 ? 1.18 : .38 + i % 6 * .11,
    opacity: .38 + i % 6 * .09,
    fill: '#fffdf5',
  }));
}
for (const [wrap, points] of Object.entries({
  mesh: [[55, 337], [106, 411], [387, 379], [419, 333]],
  satin: [[68, 326], [166, 350], [318, 350], [410, 327]],
})) {
  const edge = document.getElementById(`${wrap}-edge-flares`);
  points.forEach(([x, y], i) => {
    const flare = element('g', {
      class: 'material-glint material-flare edge-flare',
      transform: `translate(${x} ${y}) rotate(${i % 2 ? 12 : -9})`,
      style: `--phase:${-i * 2}s; --rest:0`,
    });
    flare.append(
      element('circle', { r: 20, fill: 'url(#flare-halo)' }),
      element('ellipse', { rx: 37, ry: .7, fill: 'url(#flare-ray)' }),
      element('ellipse', { rx: 13, ry: .45, fill: 'url(#flare-ray)', transform: 'rotate(90)' }),
      element('circle', { r: 1.45, fill: '#fffdf5' }),
    );
    edge.append(flare);
  });
}

const hoverGlow = document.querySelector('#hover-glow');
const canTrack = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
function clearHover() {
  svg.classList.remove('spotlit');
}
svg.addEventListener('pointermove', event => {
  if (!canTrack.matches || drag || event.pointerType !== 'mouse') return clearHover();
  const point = svgPoint(event);
  if (!['mesh', 'satin'].includes(currentWrap)) return clearHover();
  const face = document.getElementById(`${currentWrap}-face`);
  if (!face.isPointInFill(point)) return clearHover();
  // Tune the glow position in SVG units, independent of preview zoom.
  hoverGlow.style.transform = `translate(${point.x}px, ${point.y}px)`;
  svg.classList.add('spotlit');
});
svg.addEventListener('pointerleave', clearHover);
svg.addEventListener('pointerdown', clearHover);
canTrack.addEventListener('change', clearHover);

// Shared SVG scene; no autonomous CSS firefly or page-level petal clock.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
const livingPanel=document.getElementById('living-panel');
const livingKeys=['count','size','speed','wingbeat','wind','particles','brightness','glow','depth','duration','playback'];
const livingFields=Object.fromEntries(livingKeys.map(k=>[k,document.getElementById('living-'+k)]));
const flowerMotion=document.getElementById('living-flower-motion');
const livingPreset=document.getElementById('living-preset'),livingEnabled=document.getElementById('living-enabled'),livingBehavior=document.getElementById('living-behavior'),livingTypes=document.getElementById('living-types'),livingPause=document.getElementById('living-pause');
for(const [kind,name] of Object.entries(creatureNames)){
 const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.value=kind;
 label.append(check,document.createTextNode(' '+name));livingTypes.append(label);
}
const ornamentTypes=document.getElementById('living-ornaments-select');
for(const [kind,name] of Object.entries(ornamentNames)){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.value=kind;label.append(check,document.createTextNode(' '+name));ornamentTypes.append(label);}
// Preview scheduling is independent of serialized design and export sampling.
const previewSurface=document.getElementById('preview'),previewQuality=document.getElementById('preview-quality');
const compactPreview=matchMedia('(max-width: 760px), (pointer: coarse)');
let lastTick=null,animationFrame=0,previewVisible=true;
function previewInterval(){const quality=giftView?'auto':previewQuality.value;return quality==='smooth'?16:quality==='balanced'||quality==='auto'&&compactPreview.matches?32:16;}
function previewCanAnimate(){return !document.hidden&&!previewSurface.hidden&&previewVisible&&!document.getElementById('gift-preview-dialog').open&&!livingPaused&&livingConfig.enabled&&!motionPreference.matches&&(giftView||previewQuality.value!=='still');}
function paintLiving(){renderLivingScene(svg,livingPhase,livingConfig);if(!giftView)syncQuick();}
function tickLiving(now){
 animationFrame=0;
 if(!previewCanAnimate()){syncAmbientMotion();return;}
 if(lastTick===null)lastTick=now;
 const delta=now-lastTick,interval=previewInterval();
 if(delta>=interval-.8){livingPhase=(livingPhase+Math.min(delta,100)*livingConfig.playback/(livingConfig.duration*1000))%1;lastTick=now;
  // The animated scene updates independently of editor controls and locale observers.
  renderLivingScene(svg,livingPhase,livingConfig);
 }
 animationFrame=requestAnimationFrame(tickLiving);
}
function syncAmbientMotion(){
 if(animationFrame)cancelAnimationFrame(animationFrame);animationFrame=0;lastTick=null;
 const running=previewCanAnimate();
 if(running)animationFrame=requestAnimationFrame(tickLiving);
 previewSurface.dataset.previewRunning=String(running);previewSurface.dataset.previewInterval=String(previewInterval());
 document.documentElement.classList.toggle('ambient-paused',!running);
 const label=livingPaused?'Resume':'Pause';if(livingPause.textContent!==label)livingPause.textContent=label;
 livingPause.disabled=motionPreference.matches||!livingConfig.enabled||(!giftView&&previewQuality.value==='still');
}
if(typeof IntersectionObserver==='function'){
 const previewObserver=new IntersectionObserver(entries=>{const visible=entries[0].isIntersecting&&entries[0].intersectionRatio>0;if(visible===previewVisible)return;previewVisible=visible;document.documentElement.classList.toggle('preview-offscreen',!visible);syncAmbientMotion();},{threshold:0});
 previewObserver.observe(svg);
}
compactPreview.addEventListener('change',syncAmbientMotion);
previewQuality.addEventListener('change',syncAmbientMotion);
function setLivingConfig(config){
 livingConfig=normalizeConfig(config);document.getElementById('living-unpin').disabled=livingConfig.pin<0;livingPreset.value=livingConfig.preset;livingEnabled.checked=livingConfig.enabled;livingBehavior.value=livingConfig.behavior;
 for(const k of livingKeys){livingFields[k].value=livingConfig[k];livingFields[k].nextElementSibling.value=livingConfig[k];}
 flowerMotion.checked=livingConfig.flowerMotion;livingFields.wind.disabled=!livingConfig.flowerMotion;
 for(const check of livingTypes.querySelectorAll('input'))check.checked=livingConfig.types.includes(check.value);
 for(const check of ornamentTypes.querySelectorAll('input')){check.checked=livingConfig.ornaments.includes(check.value);check.disabled=!check.checked&&livingConfig.ornaments.length>=4;}
 paintLiving();syncAmbientMotion();
}
function adjustPinAfterRemoval(index){if(livingConfig.pin===index)livingConfig.pin=-1;else if(livingConfig.pin>index)livingConfig.pin--;document.getElementById('living-unpin').disabled=livingConfig.pin<0;}
function editLiving(patch){remember();const resetRoster=!Object.hasOwn(patch,'instances')&&['types','count','preset'].some(k=>Object.hasOwn(patch,k));setLivingConfig({...livingConfig,...(resetRoster?{instances:null}:{}),...patch});}
ornamentTypes.addEventListener('change',()=>editLiving({ornaments:Array.from(ornamentTypes.querySelectorAll('input:checked'),n=>n.value)}));
livingEnabled.addEventListener('change',()=>editLiving({enabled:livingEnabled.checked}));
flowerMotion.addEventListener('change',()=>editLiving({flowerMotion:flowerMotion.checked,...(flowerMotion.checked&&livingConfig.wind===0?{wind:.35}:{})}));
livingPreset.addEventListener('change',()=>{const p=livingPresets[livingPreset.value];editLiving({preset:livingPreset.value,types:p.types,count:p.count,particles:p.particles});});
livingBehavior.addEventListener('change',()=>editLiving({behavior:livingBehavior.value}));
document.getElementById('living-pin').addEventListener('click',()=>{if(!selected||selected.bloom.dataset.livingCategory!=='Flowers'){controls.status.textContent='Select a flower to pin a creature.';return;}editLiving({pin:stems.indexOf(selected)});controls.status.textContent='First creature pinned to the selected flower.';});
document.getElementById('living-unpin').addEventListener('click',()=>editLiving({pin:-1}));
livingTypes.addEventListener('change',()=>editLiving({types:Array.from(livingTypes.querySelectorAll('input:checked'),n=>n.value)}));
for(const k of livingKeys){
 const f=livingFields[k];f.addEventListener('input',()=>{f.nextElementSibling.value=f.value;});
 f.addEventListener('change',()=>editLiving({[k]:Number(f.value)}));
}
livingPause.addEventListener('click',()=>{livingPaused=!livingPaused;syncAmbientMotion();});
document.getElementById('living-reset').addEventListener('click',()=>{remember();livingPhase=0;setLivingConfig();});
document.addEventListener('visibilitychange',syncAmbientMotion);
motionPreference.addEventListener('change',()=>{if(motionPreference.matches){livingPhase=0;paintLiving();}syncAmbientMotion();});

const quick=document.getElementById('quick-target'),actions=document.getElementById('quick-actions');
const qButton=id=>document.getElementById('quick-'+id);
let quickKey='',quickLocked=false,quickSignature='',quickNode=null;
function syncQuickHistory(){qButton('undo').disabled=controls.undo.disabled;qButton('redo').disabled=redoButton.disabled;}
function quickItems(){
 return [...stems.map(t=>({key:'s:'+t.id,name:kinds[t.kind],node:t.bloom,stem:t})),
  ...((livingConfig.enabled?creatureRoster(livingConfig):[]).map(a=>({key:'c:'+a.id,name:creatureNames[a.kind],node:svg.querySelector('[data-instance="'+a.id+'"]'),animal:a}))),
  ...((livingConfig.enabled?livingConfig.ornaments:[]).map(k=>({key:'o:'+k,name:ornamentNames[k],node:svg.querySelector('[data-ornament="'+k+'"]'),ornament:k})))];
}
function syncQuick(){
 const items=quickItems(),signature=JSON.stringify(items.map(a=>[a.key,a.name]));
 if(signature!==quickSignature){quickSignature=signature;const counts={};quick.replaceChildren(new Option('Tap or hover an item',''),...items.map(a=>{counts[a.name]=(counts[a.name]||0)+1;return new Option(a.name+' '+counts[a.name],a.key);}));}
 const item=items.find(a=>a.key===quickKey);
 if(!item){quickKey='';quickLocked=false;}
 if(quick.value!==quickKey)quick.value=quickKey;
 actions.hidden=!item;qButton('close').hidden=!item;
 if(quickNode!==item?.node){quickNode?.classList.remove('quick-selected');quickNode=item?.node??null;quickNode?.classList.add('quick-selected');}
 const movable=!!(item?.stem||item?.animal);
 for(const k of ['left','right','up','down','smaller','larger'])qButton(k).hidden=!movable;
 qButton('rotate').hidden=!item?.stem;qButton('motion').hidden=!item?.animal;
 qButton('mirror').hidden=qButton('lock').hidden=!item?.stem;if(item?.stem)qButton('lock').textContent=item.stem.locked?'Unlock':'Lock';
 for(const k of ['left','right','up','down','smaller','larger','rotate','mirror','delete'])qButton(k).disabled=!!item?.stem?.locked;
 qButton('duplicate').hidden=!movable;qButton('duplicate').disabled=!!(item?.stem&&stems.length>=60||item?.animal&&creatureRoster(livingConfig).length>=12);
 if(item?.animal){const rest=(item.animal.behavior==='inherit'?livingConfig.behavior:item.animal.behavior)==='resting';const label=rest?'Animate':'Rest';if(qButton('motion').textContent!==label)qButton('motion').textContent=label;qButton('motion').setAttribute('aria-label',rest?'Animate selected creature':'Rest selected creature');}
 syncQuickHistory();
}
function chooseQuick(key,lock=false){
 quickKey=key;quickLocked=lock;
 const item=quickItems().find(a=>a.key===key);
 if(item?.stem)select(item.stem);else select(undefined);
 syncQuick();
}
function targetKey(target){const item=target.closest('[data-instance],[data-ornament],.bloom');return !item?'':item.hasAttribute('data-instance')?'c:'+item.dataset.instance:item.hasAttribute('data-ornament')?'o:'+item.dataset.ornament:'s:'+item.dataset.id;}
svg.addEventListener('pointerover',event=>{if(event.pointerType==='mouse'&&!quickLocked&&!drag){const key=targetKey(event.target);if(key&&key!==quickKey)chooseQuick(key);}});
svg.addEventListener('pointerdown',event=>{if(event.button!==0)return;const key=targetKey(event.target);chooseQuick(key,!!key);if(key.startsWith('c:')||key.startsWith('o:'))event.preventDefault();});
quick.addEventListener('change',()=>chooseQuick(quick.value,!!quick.value));
qButton('close').addEventListener('click',()=>chooseQuick(''));
qButton('undo').addEventListener('click',()=>{chooseQuick('');undo();syncQuick();});
qButton('redo').addEventListener('click',()=>{chooseQuick('');redo();syncQuick();});
function quickEdit(action){
 const item=quickItems().find(a=>a.key===quickKey);if(!item||giftView)return;
 if(action==='lock'&&item.stem){remember();item.stem.locked=!item.stem.locked;position(item.stem);select(item.stem);syncLayers();paintLiving();return;}
 if(item.stem?.locked&&!['duplicate','details'].includes(action))return;
 if(action==='mirror'&&item.stem){remember();item.stem.mirror=!item.stem.mirror;position(item.stem);syncLayers();paintLiving();return;}
 if(action==='duplicate'){
  if(item.stem&&stems.length<60){const t=item.stem;remember();const x=Math.max(36,Math.min(444,t.x+(t.x>420?-18:18))),y=Math.max(56,Math.min(430,t.y+(t.y>410?-14:14)));const copy=addStem(t.kind,x,y,t.angle,t.view,t.scale,t.palette,t.stage,{mirror:t.mirror});refreshList(copy);paintLiving();chooseQuick('s:'+copy.id,true);controls.status.textContent=item.name+' duplicated.';}
  else if(item.animal){const instances=creatureRoster(livingConfig),id=Array.from({length:12},(_,i)=>i).find(i=>!instances.some(a=>a.id===i));if(id!==undefined){editLiving({instances:[...instances,{...item.animal,id,dx:Math.max(-180,Math.min(180,item.animal.dx+12))}]});chooseQuick('c:'+id,true);controls.status.textContent=item.name+' duplicated.';}}
  return;
 }
 if(action==='delete'){
  if(item.stem){select(item.stem);controls.remove.click();chooseQuick('');}
  else if(item.animal){const old=creatureRoster(livingConfig),instances=old.filter(a=>a.id!==item.animal.id),pin=old[0]?.id===item.animal.id?-1:livingConfig.pin;chooseQuick('');editLiving({instances,pin});}
  else if(item.ornament){chooseQuick('');editLiving({ornaments:livingConfig.ornaments.filter(k=>k!==item.ornament)});}
  controls.status.textContent=item.name+' deleted. Undo to restore it.';syncQuick();return;
 }
 if(action==='details'){const panel=item.stem?controls.stem:livingPanel;if(!item.stem)livingPanel.open=true;panel.scrollIntoView({block:'nearest'});panel.focus({preventScroll:true});return;}
 const step={left:['x',-8],right:['x',8],up:['y',-8],down:['y',8],smaller:['scale',-.08],larger:['scale',.08],rotate:['angle',15]}[action];
 if(item.stem&&step){const [key,delta]=step,range=controls[key];remember();item.stem[key]=Math.max(+range.min,Math.min(+range.max,Math.round((item.stem[key]+delta)*100)/100));position(item.stem);select(item.stem);paintLiving();}
 if(item.animal&&(step||action==='motion')){
  const instances=creatureRoster(livingConfig).map(a=>{if(a.id!==item.animal.id)return a;if(action==='motion'){const effective=a.behavior==='inherit'?livingConfig.behavior:a.behavior;return {...a,behavior:effective==='resting'?'mixed':'resting'};}const [key,delta]=step,k={x:'dx',y:'dy',scale:'size'}[key];return k?{...a,[k]:Math.round((a[k]+delta)*100)/100}:a;});
  editLiving({instances});
 }
 syncQuick();
}
for(const a of ['left','right','up','down','smaller','larger','rotate','motion','details','duplicate','mirror','lock','delete'])qButton(a).addEventListener('click',()=>quickEdit(a));
document.addEventListener('keydown',event=>{if(giftView||event.target.matches('input,textarea,select,[contenteditable]'))return;if(event.key==='Escape'&&quickKey){chooseQuick('');return;}if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='d'&&quickKey){const item=quickItems().find(a=>a.key===quickKey);if(item?.stem||item?.animal){event.preventDefault();quickEdit('duplicate');}return;}if(event.target.matches('button,a')||event.ctrlKey||event.metaKey||event.altKey||!quickKey)return;const direction={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[event.key];if(direction){event.preventDefault();quickEdit(direction);}else if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();quickEdit('delete');}});

const quickCreatureKind=document.getElementById('quick-creature-kind'),quickCreatureStatus=document.getElementById('quick-creature-status');
quickCreatureKind.replaceChildren();
for(const [name,keys] of [['Woodland animals',woodlandSpecies],['Butterflies & moths',species],['Other garden creatures',['firefly',...gardenSpecies]]]){
 const group=document.createElement('optgroup');group.label=name;for(const kind of keys)group.append(new Option(creatureNames[kind],kind));quickCreatureKind.append(group);
}
function quickPreset(name){const p=livingPresets[name];editLiving({enabled:true,preset:name,types:p.types,count:p.count,particles:p.particles,instances:null,pin:-1});quickCreatureStatus.textContent='Added '+p.count+' creatures. Tap an animal to edit it.';}
document.getElementById('quick-woodland').addEventListener('click',()=>quickPreset('woodland'));
document.getElementById('quick-butterflies').addEventListener('click',()=>quickPreset('romantic'));
function addCreature(kind){
 const instances=creatureRoster(livingConfig),id=Array.from({length:12},(_,i)=>i).find(i=>!instances.some(a=>a.id===i));
 if(!Object.hasOwn(creatureNames,kind))return;
 if(id===undefined){quickCreatureStatus.textContent='Maximum 12 creatures. Delete one to add another.';return;}
 editLiving({enabled:true,instances:[...instances,{id,kind,size:1,dx:0,dy:0,behavior:'inherit'}]});
 chooseQuick('c:'+id,true);quickCreatureStatus.textContent=creatureNames[kind]+' added. Undo to remove it.';controls.status.textContent=quickCreatureStatus.textContent;
}
document.getElementById('quick-add-creature').addEventListener('click',()=>addCreature(quickCreatureKind.value));
document.getElementById('quick-creature-settings').addEventListener('click',()=>{livingPanel.open=true;livingPanel.scrollIntoView({block:'nearest'});livingPreset.focus({preventScroll:true});});
setLivingConfig(welcomeLiving);

try {
  const ivoryPetals = { '#4d5143': '#fff8dd', '#293632': '#eae0b9', '#152327': '#aa956a', '#cbb489': '#fff0cc', '#cdb68b': '#a69574' };
  const flowers = [
    ['whiteRose', 'rose', ivoryPetals],
    ['carnation', 'carnation', { '#4d5143': '#f5c0ca', '#293632': '#d8809a', '#152327': '#a14e73', '#cbb489': '#ffd3d9', '#cdb68b': '#b96685' }],
    ['chrysanthemum', 'chrysanthemum', { '#44504a': '#fcf4d1', '#283431': '#e4cd89', '#121e20': '#a48248', '#bca578': '#fff4d6', '#ceb98c': '#b89d62', '#1b2927': '#b59852' }],
    ['gerbera', 'gerbera', { ...ivoryPetals, '#202c29': '#8f673f', '#d4ba82': '#d39f63' }],
    ['sunflower', 'sunflower', { '#4d5143': '#ffe066', '#293632': '#eaaa37', '#152327': '#9a531c', '#cbb489': '#ffdc77', '#cdb68b': '#b87622', '#202c29': '#553324', '#ad9267': '#9f6734' }],
  ];
  await Promise.all(flowers.map(async ([kind, asset, palette]) => {
    art[kind] = await recolor(asset, palette);
  }));
  // Standalone original red rose and pink lily. These remain independently editable
  // legacy flower identities, and preserve the existing center attachment.
  const originalDefs=svg.querySelector('defs');
  const originalTone=(id,colors)=>'<linearGradient id="'+id+'" x1=".24" y1="1" x2=".65" y2="0">'+colors.map(([offset,color])=>'<stop offset="'+offset+'" stop-color="'+color+'"/>').join('')+'</linearGradient>';
  const roseColors=[[0,'#612437'],[.38,'#a33749'],[.76,'#d65f68'],[1,'#efa097']];
  const roseOuter='M0 5C-13 2-30-8-34-25Q-41-43-26-47Q-16-55-3-48Q10-57 26-47C44-39 41-18 25-7Q12 3 0 5Z';
  const rosePetal='<path d="'+roseOuter+'" fill="url(#rose-original-face)" stroke="#863243" stroke-width=".65"/><path d="M-33-27Q-19-46-4-42Q14-50 32-33L26-47Q10-57-3-48Q-16-55-26-47Q-41-43-33-27Z" fill="url(#rose-original-rim)" opacity=".86"/><path d="M0 3Q-17-9-25-26M0 3Q9-13 24-33M-2 0Q-1-16 2-33" fill="none" stroke="#f0a0a0" stroke-opacity=".33" stroke-width=".72"/><path d="M-29-40Q-18-49-6-44Q10-51 25-43" fill="none" stroke="#f3a4a1" stroke-width=".85" opacity=".8"/>';
  let rose='';
  for(const [layer,count,radius,scale] of [[0,6,5,1.04],[1,7,4,.82],[2,6,3,.64],[3,5,2,.47],[4,4,1,.30]]){
    for(let i=0;i<count;i++){
      const angle=i*360/count+layer*47+Math.sin(i*2.7+layer)*7,rad=angle*Math.PI/180;
      rose+='<g transform="translate('+(radius*Math.sin(rad)).toFixed(2)+' '+(-layer*2+radius*Math.cos(rad)*.48).toFixed(2)+') rotate('+angle.toFixed(2)+') scale('+scale+' '+(scale*(.89+.09*Math.sin(i+layer))).toFixed(3)+')">'+rosePetal+'</g>';
    }
  }
  rose+='<path d="M-8-10C-11-19 4-24 9-15Q12-6 0-4Q-10-5-8-10Z" fill="#7d2b40" stroke="#cf6871" stroke-width=".9"/><path d="M-5-10Q-1-18 6-13Q7-8 0-8" fill="none" stroke="#eda0a1" stroke-width="1.15"/>';
  const lilyPetal='<path d="M0 2C-8-6-22-21-26-42C-30-57-15-66-3-76Q7-70 17-65C31-54 30-36 18-20Q7-8 0 2Z" fill="url(#pink-lily-original)" stroke="#b2658b" stroke-width=".52"/><path d="M0 1Q-12-17-9-42Q-5-59-3-76Q4-54 10-34Q8-15 0 1Z" fill="#ffd6d6" opacity=".65"/><path d="M0-1Q-5-36-3-70M0-2Q13-36 16-60M0-3Q-18-30-17-52" fill="none" stroke="#a45a80" stroke-width=".65" opacity=".62"/>'+Array.from({length:19},(_,i)=>{const x=((i%5)-2)*2.65+Math.sin(i*2.4)*1.1,y=-9-Math.floor(i/5)*5.2;return '<ellipse cx="'+x.toFixed(2)+'" cy="'+y.toFixed(2)+'" rx=".83" ry="1.2" fill="#ae557f" transform="rotate('+(i%2?17:-20)+' '+x.toFixed(2)+' '+y.toFixed(2)+')"/>';}).join('');
  const lily=Array.from({length:6},(_,i)=>'<g transform="rotate('+(i*60+10+(i%2?3:-2))+') scale('+(i%2?.92:1)+' '+(i%2?.87:.98)+')">'+lilyPetal+'</g>').join('')+Array.from({length:6},(_,i)=>{const a=(i*60+12)*Math.PI/180,x=(21*Math.cos(a)).toFixed(2),y=(18*Math.sin(a)-5).toFixed(2);return '<path d="M0 1Q'+(Number(x)*.45).toFixed(2)+' -16 '+x+' '+y+'" stroke="#a9a45e" stroke-width="1.25" fill="none" stroke-linecap="round"/><ellipse cx="'+x+'" cy="'+y+'" rx="4.2" ry="1.75" fill="#a36243" transform="rotate('+(i*60+9)+' '+x+' '+y+')"/>';}).join('')+'<path d="M0 1Q5-12 2-26" fill="none" stroke="#c5bf7f" stroke-width="1.7"/><ellipse cx="2" cy="-26" rx="2.9" ry="2" fill="#a0af68"/>';
  originalDefs.insertAdjacentHTML('beforeend',originalTone('rose-original-face',roseColors)+originalTone('rose-original-rim',[[0,'#74283b'],[.52,'#d66a74'],[1,'#edb0a5']])+originalTone('pink-lily-original',[[0,'#aa547f'],[.32,'#d77caa'],[.71,'#f6acc8'],[1,'#ffe1e3']])+'<g id="rose-art" data-anatomy="rose-curled-petals">'+rose+'</g><g id="pinkLily-art" data-anatomy="lilium-six-tepals">'+lily+'</g>');
  const bud=document.querySelector('#bud-art');
  bud.setAttribute('data-anatomy','lilium-closed-bud');
  bud.innerHTML='<path d="M0 22C-15 11-16-8-8-23Q-4-32 1-37Q9-31 13-20C20-3 15 16 0 22Z" fill="url(#bud)" stroke="#75874f" stroke-width=".7"/><path d="M0 19Q-5-2 1-37Q9-30 11-18Q13 4 0 19Z" fill="#d8dfb1" stroke="#9baa71" stroke-width=".55"/><path d="M-12-13Q-11-1-4 12Q-6-7-1-30Q-7-25-12-13Z" fill="#c4d29b" opacity=".82"/><path d="M1-32Q4-8 1 17M-8-23Q-12-4-3 13M9-22Q15-4 6 13" fill="none" stroke="#91a06b" stroke-width=".6" stroke-linecap="round"/><path d="M0 23Q-11 18-12 8Q-6 13 0 18Q7 13 12 8Q11 18 0 23Z" fill="#80965b" stroke="#627745" stroke-width=".65"/>';
  // Compound sprays: shared curved branches, then short secondary pedicels.
  // All artwork stays in the original local coordinate system and keeps its existing identity.
  function compoundSpray(group, baseY, branches, flower){
    for (const [root, tips] of branches) {
      const [rx,ry]=root;
      group.append(element('path',{d:`M0 ${baseY}Q${rx*.42} ${ry+13} ${rx} ${ry}`,fill:'none',stroke:'#71845c','stroke-width':1.05,'stroke-linecap':'round'}));
      for (const [x,y] of tips) {
        group.append(element('path',{d:`M${rx} ${ry}Q${(rx+x)*.5} ${y+8} ${x} ${y}`,fill:'none',stroke:'#84936c','stroke-width':.62,'stroke-linecap':'round'}));
        for(const [dx,dy,scale] of [[-3.4,-.4,.83],[0,-3,1],[3.2,1,.73]]) {
          group.append(element('path',{d:`M${x} ${y+3}Q${x+dx*.35} ${y+1} ${x+dx} ${y+dy}`,fill:'none',stroke:'#8c9a73','stroke-width':.42}));
          const head=element('g',{transform:`translate(${x+dx} ${y+dy}) scale(${scale})`});
          flower(head);
          group.append(head);
        }
      }
    }
  }
  // Bearded blue iris, side-facing rather than a radial rosette.
  const irisDefs=svg.querySelector('defs');
  irisDefs.insertAdjacentHTML('beforeend',`<linearGradient id="iris-original-standard" x1=".17" y1="1" x2=".65" y2="0"><stop stop-color="#3c438b"/><stop offset=".46" stop-color="#7586c8"/><stop offset="1" stop-color="#b9c9f1"/></linearGradient>
    <linearGradient id="iris-original-fall" x1=".4" y1="0" x2=".5" y2="1"><stop stop-color="#ede9f5"/><stop offset=".23" stop-color="#a7b5e0"/><stop offset=".58" stop-color="#4d579e"/><stop offset="1" stop-color="#6265b1"/></linearGradient>
    <g id="iris-original-standard-shape"><path d="M0 3C-6-7-22-13-28-30Q-34-43-24-48Q-27-55-15-52Q-10-62-2-54Q8-61 17-52Q28-55 29-42C34-24 19-8 0 3Z" fill="url(#iris-original-standard)" stroke="#555e9d" stroke-width=".6"/><path d="M0 2Q-7-16-23-34Q-30-43-24-48Q-22-35-9-25Z" fill="#c1cff2" opacity=".72"/><path d="M0-2Q-13-22-17-47M0-2Q-7-30-7-51M0-2Q5-28 7-49M0-2Q14-21 21-41" fill="none" stroke="#c9d3f3" stroke-width=".65" opacity=".78"/></g>
    <g id="iris-original-fall-shape"><path d="M0-4C-9-4-20 0-25 12C-28 23-19 30-23 39Q-26 49-15 49Q-9 57-2 51Q7 58 15 49Q28 48 26 36C25 22 17 6 0-4Z" fill="url(#iris-original-fall)" stroke="#414b90" stroke-width=".65"/><path d="M0-3C-11-1-19 6-15 14Q-9 23 0 20Q12 23 16 13Q16 5 0-3Z" fill="#f1edf7" opacity=".9"/><path d="M0-2Q-13 11-20 37M0-2Q-10 14-11 44M0-2Q-3 19-2 47M0-2Q6 19 9 45M0-2Q16 15 20 37" fill="none" stroke="#6468ad" stroke-width=".65" opacity=".8"/><path d="M-21 40Q-7 47 3 43Q16 47 26 36Q28 48 15 49Q7 58-2 51Q-9 57-15 49Q-26 49-21 40Z" fill="#9daae1" opacity=".8"/><path d="M0-1Q-1 6 0 13" fill="none" stroke="#d8a13b" stroke-width="3.4" stroke-linecap="round"/><path d="M-1 0l-3 2m3 0l3 2m-4 0l-2 3m3-1l3 2m-4 0l-2 3m3-1l4 2m-4 0l-2 3" fill="none" stroke="#ffe39a" stroke-width="1.4" stroke-linecap="round"/></g>
    <g id="iris-art" data-anatomy="iris-three-standards-three-falls"><use href="#iris-original-standard-shape" transform="translate(0 -2) rotate(-19) scale(.88 .95)"/><use href="#iris-original-standard-shape" transform="translate(0 -2) rotate(25) scale(.83 .92)"/><use href="#iris-original-standard-shape" transform="translate(0 0) rotate(-2) scale(.68 .8)"/><path d="M0 12Q-12 5-8-4Q0 4 8-4Q11 7 0 12Z" fill="#84936d" stroke="#5f7451" stroke-width=".6"/><use href="#iris-original-fall-shape" transform="rotate(76) scale(.78 .76)"/><use href="#iris-original-fall-shape" transform="rotate(-66) scale(.79 .85)"/><use href="#iris-original-fall-shape" transform="rotate(-8) scale(.91 1)"/></g>`);
  const breath = document.querySelector('#breath-art');
  breath.setAttribute('data-anatomy','gypsophila-compound-panicle');
  compoundSpray(breath,28,[[[-13,8],[[-29,-13],[-22,-28],[-8,-16]]],[[1,-3],[[-3,-35],[11,-25]]],[[15,7],[[21,-34],[22,-12],[33,-20]]]],head=>{
    for(let i=0;i<5;i++)head.append(element('ellipse',{cy:-.95,rx:.85,ry:1.25,transform:`rotate(${i*72+12})`,fill:i%2?'#fffbed':'#e9e4d1',stroke:'#c8c9ae','stroke-width':.15}));
    head.append(element('circle',{r:.48,fill:'#a6a37a'}));
  });
  // Aster: two overlapping rings of narrow ray florets and a textured disc.
  const floralDefs=svg.querySelector('defs');
  const asterTone=element('linearGradient',{id:'aster-ray-tone',x1:'0',y1:'1',x2:'.45',y2:'0'});
  for(const [offset,color] of [['0','#c6bb9b'],['.3','#e8e0cb'],['1','#fffdf4']])asterTone.append(element('stop',{offset,'stop-color':color}));
  floralDefs.append(asterTone);
  const aster = element('g', { id:'aster-art','data-anatomy':'aster-ray-disc-florets' });
  for(const [count,scale,phase] of [[19,1,0],[16,.74,8]])for(let i=0;i<count;i++){
    const localScale=scale*(.92+(i%5)*.035);
    aster.append(element('path',{d:'M-1.25-4.6C-3.7-10.2-4.1-18.2-1.3-21.5Q1.1-23 2.8-20.2C4-15.1 2.6-9.3 1.1-4.6Z',transform:`rotate(${phase+i*360/count}) scale(${localScale})`,fill:'url(#aster-ray-tone)',stroke:'#c9bea4','stroke-width':.28}));
  }
  aster.append(element('circle',{r:7.2,fill:'#af833b',stroke:'#967037','stroke-width':.45}));
  for(let i=0;i<43;i++){
    const a=i*2.3999632297,r=6.1*Math.sqrt(i/43);
    aster.append(element('circle',{cx:Math.cos(a)*r,cy:Math.sin(a)*r,r:.56+(i%3)*.09,fill:['#efcb67','#d8aa4c','#977033'][i%3]}));
  }
  floralDefs.append(aster);
  const statice = document.querySelector('#statice-art');
  statice.setAttribute('data-anatomy','limonium-branched-cymes');
  compoundSpray(statice,34,[[[-12,7],[[-29,-18],[-22,-31]]],[[2,-1],[[-4,-41],[14,-35],[4,-19]]],[[17,8],[[25,-27],[33,-20]]]],head=>{
    for(let i=0;i<5;i++)head.append(element('ellipse',{cy:-1.2,rx:1.15,ry:1.45,transform:`rotate(${i*72+18})`,fill:['#9a79c3','#c1a7df','#7853ab'][i%3],stroke:'#7956a5','stroke-width':.14}));
    head.append(element('circle',{r:.68,fill:'#f3e3b9'}));
  });
  function renderAssetPreview(tile,preview){
   const kind=tile.dataset.kind,type=tile.dataset.assetType;
   if(type==='creature'){preview.innerHTML=creatureArt(kind,'catalog-'+kind);const halo=preview.querySelector('[data-halo]');if(halo)halo.setAttribute('opacity','.55');}
   else if(type==='ornament')preview.innerHTML=ornamentArt(kind,'gallery-'+kind);
   else preview.append(flowerArt(kind));
  }
  const tileObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      const tile=entry.target, preview=tile.querySelector('svg');
      renderAssetPreview(tile,preview);tileObserver.unobserve(tile);
    }
  },{rootMargin:'100px'}):null;
  for (const [kind, name] of Object.entries(kinds)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'flower-tile';
    button.dataset.kind = kind;
    button.dataset.assetType='stem';button.dataset.assetId='stem:'+kind;button.dataset.assetName=name;
    button.dataset.category = catalog[kind]?.category ?? (['breath','eucalyptus','foliageArc'].includes(kind)?'Greenery':'Flowers');
    button.setAttribute('aria-label', `Add ${name}`);
    const edge = sizes[kind] / 2;
    // Include the whole visible support in new-asset thumbnails. Legacy framing stays unchanged.
    const top=catalog[kind]?Math.max(edge,94):edge;
    const bottom=catalog[kind]?Math.max(edge,81):edge;
    const preview = element('svg', { viewBox: kind==='lychee'?'-30 -31 60 64':kind==='watermelonWhole'?'-65 -78 130 142':['watermelon','watermelonHalf','watermelonQuarter'].includes(kind)?'-66 -55 132 111':catalog[kind]?.category==='3D flowers'?'-70 -76 140 144':catalog[kind]?.category==='3D greenery'?'-64 -86 128 164':catalog[kind]?.category==='3D accessories'?'-65 -65 130 130':['Makeup & beauty','Sweet & keepsake gifts'].includes(catalog[kind]?.category)?'-80 -80 160 160':`${-edge} ${-top} ${edge * 2} ${top+bottom}`, 'aria-hidden': 'true' });
    if(!tileObserver)preview.append(flowerArt(kind));
    const label = document.createElement('span');
    label.textContent = name;
    button.append(preview, label);
    button.addEventListener('click', () => {
      if(stems.length>=60){controls.status.textContent='Maximum 60 stems. Remove one before adding another.';return;}
      remember();
      const inSatin = currentWrap === 'satin';
      const slots = kind === 'lychee' ? Array.from({length:7},(_,row)=>Array.from({length:9},(_,col)=>[80+col*40+(row%2)*20,100+row*37])).flat().filter(([x,y])=>((x-240)/170)**2+((y-211)/132)**2<=1) : kind === 'lilySpray'
        ? [[345, 184], [125, 178], [246, 155], [331, 291], [148, 306]]
        : [[412, 140], [65, 149], [210, 104], [371, 278], [126, 311], [261, 238]];
      const clearance = ([x, y]) => Math.min(...stems.map(stem => Math.hypot(stem.x - x, stem.y - y)));
      const [x, y] = slots.reduce((best, slot) => clearance(slot) > clearance(best) ? slot : best);
      const scale = kind === 'lychee' ? .85 : kind === 'lilySpray' ? .79 : inSatin ? .66 : .76;
      const added=addStem(kind, x, y, kind==='lychee'?((stems.filter(t=>t.kind==='lychee').length*19)%37)-18:0, undefined, scale);
      refreshList(added);paintLiving();chooseQuick('s:'+added.id,true);
      controls.status.textContent = `${name} added.`;
    });
    controls.kind.append(button);
    if(tileObserver)tileObserver.observe(button);
  }
  const dynamicGroups=[['Woodland animals',woodlandSpecies,'creature'],['Butterflies & moths',species,'creature'],['Garden creatures',['firefly',...gardenSpecies],'creature'],['Botanical ornaments',Object.keys(ornamentNames),'ornament']];
  for(const [category,keys,type] of dynamicGroups)for(const kind of keys){
   const name=type==='creature'?creatureNames[kind]:ornamentNames[kind],button=document.createElement('button');
   button.type='button';button.className='flower-tile dynamic-tile';button.dataset.kind=kind;button.dataset.category=category;button.dataset.assetType=type;button.dataset.assetId=type+':'+kind;button.dataset.assetName=name;button.setAttribute('aria-label','Add '+name);
   const preview=element('svg',{viewBox:type==='creature'?'-80 -80 160 150':'-110 -100 220 200','aria-hidden':'true'});
   const label=document.createElement('span');label.textContent=name;button.append(preview,label);
   if(!tileObserver)renderAssetPreview(button,preview);
   button.addEventListener('click',()=>{if(type==='creature')addCreature(kind);else{if(livingConfig.ornaments.includes(kind)){chooseQuick('o:'+kind,true);return;}if(livingConfig.ornaments.length>=4){controls.status.textContent='Maximum four ornaments. Delete one first.';return;}editLiving({enabled:true,ornaments:[...livingConfig.ornaments,kind]});chooseQuick('o:'+kind,true);controls.status.textContent=name+' added.';}});
   controls.kind.append(button);if(tileObserver)tileObserver.observe(button);
  }
  // Public curated inspiration: no user upload, no private data, use the actual authored composition.
  const gallery=document.getElementById('inspiration-grid'),galleryPanel=document.getElementById('inspiration-panel');
  const templateOccasion=document.getElementById('inspiration-occasion');
  function renderInspirationArt(art,preset){
   const colors={cream:'#eadcc2',forest:'#243a30',rose:'#d9b6c3',sage:'#7d927a',gallery:'#3b3233',white:'#fff',night:'#172238'};
   art.append(element('rect',{width:480,height:600,fill:colors[preset.background]||'#243a30'}));
   const basket=preset.wrap==='wicker-basket',paperFill=preset.wrap==='ivory'?'#eee3c8':preset.wrap==='pixel-pink'?'#ca8ca3':preset.wrap==='mesh'?'#b7a78a':'#b28b60';
   if(basket){art.append(element('path',{d:'M108 396C105 248 172 224 240 224C309 224 375 248 372 396',fill:'none',stroke:'#a78557','stroke-width':18}));art.append(element('ellipse',{cx:240,cy:391,rx:149,ry:36,fill:'#5f492e',stroke:'#b68b55','stroke-width':4}));}
   else art.append(element('path',{d:'M238 500Q58 435 45 269Q75 169 157 135Q241 88 325 135Q422 176 440 267Q432 414 238 500Z',fill:paperFill,stroke:'#a98b62','stroke-width':2}));
   const stemsPreview=element('g',{});for(const [kind,x,y] of preset.layout)if(!giftProduct(kind))stemsPreview.append(element('path',{d:'M'+x+' '+y+'Q240 420 240 492',fill:'none',stroke:'#6f7b4f','stroke-width':2.5}));art.append(stemsPreview);
   if(!basket)art.append(element('path',{d:'M50 323Q240 410 430 323Q360 441 259 493L280 575Q240 590 195 575L221 493Q116 442 50 323Z',fill:paperFill,stroke:'#81674f','stroke-width':2}));
   for(const [kind,x,y,a,v,scale=1] of preset.layout){const g=element('g',{transform:'translate('+x+' '+y+') rotate('+a+') scale('+scale+')'});g.append(giftProduct(kind)?element('use',{href:'#'+sceneFaceKey(kind)+'-art','pointer-events':'none'}):flowerArt(kind,v??'face'));art.append(g);}
   if(basket){art.append(element('use',{href:'#wicker-basket-face'}));art.append(element('path',{d:'M91 391Q240 429 389 391',fill:'none',stroke:'#d5ae75','stroke-width':8}));}
  }
  const inspirationObserver=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){const card=entry.target;renderInspirationArt(card.querySelector('svg'),curatedPresets[card.dataset.preset]);inspirationObserver.unobserve(card);}},{rootMargin:'160px'}):null;
  function populateInspiration(){inspirationObserver?.disconnect();gallery.replaceChildren();let visible=0;
  for(const [id,preset] of Object.entries(curatedPresets)){if(templateOccasion.value!=='all'&&templateOccasion.value!==preset.occasion)continue;visible++;const card=document.createElement('button');card.type='button';card.className='inspiration-card';card.dataset.preset=id;const art=element('svg',{viewBox:'0 0 480 600','aria-hidden':'true'});const title=document.createElement('span');title.textContent=preset.name;card.append(art,title);card.addEventListener('click',()=>{controls.arrangement.value=id;controls.arrangement.dispatchEvent(new Event('change'));document.getElementById('preview').scrollIntoView({block:'start'});});gallery.append(card);if(inspirationObserver)inspirationObserver.observe(card);else renderInspirationArt(art,preset);}
  document.getElementById('inspiration-count').textContent=visible+' designs';}
  templateOccasion.addEventListener('change',populateInspiration);
  galleryPanel.addEventListener('toggle',()=>{if(galleryPanel.open&&!gallery.childElementCount)populateInspiration();});
  if(galleryPanel.open)populateInspiration();
  document.getElementById('browse-dynamic-assets').addEventListener('click',()=>{const category=document.getElementById('catalog-category');category.value='Living creatures';document.getElementById('catalog-search').value='';libraryMode.value='all';occasion.value='all';filterCatalog();document.querySelector('.flower-picker').scrollIntoView({block:'start'});category.focus({preventScroll:true});});
  const libraryMode=document.getElementById('library-mode'),occasion=document.getElementById('library-occasion'),assetChoice=document.getElementById('asset-choice'),favoriteButton=document.getElementById('asset-favorite'),meaning=document.getElementById('asset-meaning');
  const tiles=[...controls.kind.children],byId=new Map(tiles.map(n=>[n.dataset.assetId,n]));
  function readKeys(key){try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?[...new Set(a.filter(id=>byId.has(id)))]:[];}catch{return [];}}
  let favorites=readKeys('bouquet:favorites'),recent=readKeys('bouquet:recent').slice(0,24);
  function persistKeys(key,values){try{localStorage.setItem(key,JSON.stringify(values));}catch{}}
  for(const tile of tiles)assetChoice.add(new Option(tile.dataset.assetName+' · '+tile.dataset.category,tile.dataset.assetId));
  function syncAssetChoice(){const id=assetChoice.value,tile=byId.get(id);favoriteButton.disabled=!tile;document.getElementById('asset-download').disabled=!tile;favoriteButton.textContent=favorites.includes(id)?'Remove favorite':'Add favorite';meaning.textContent=tile?(meanings[baseAsset(tile.dataset.kind)]||''):' ';}
  assetChoice.addEventListener('change',syncAssetChoice);syncAssetChoice();
  controls.kind.addEventListener('click',event=>{const tile=event.target.closest('button[data-asset-id]');if(!tile)return;const id=tile.dataset.assetId;assetChoice.value=id;recent=[id,...recent.filter(k=>k!==id)].slice(0,24);persistKeys('bouquet:recent',recent);syncAssetChoice();if(libraryMode.value==='recent')filterCatalog();});
  favoriteButton.addEventListener('click',()=>{const id=assetChoice.value;if(!byId.has(id))return;favorites=favorites.includes(id)?favorites.filter(k=>k!==id):[...favorites,id];persistKeys('bouquet:favorites',favorites);syncAssetChoice();filterCatalog();});
  document.getElementById('asset-download').addEventListener('click',()=>{const tile=byId.get(assetChoice.value);if(!tile)return;const standalone=element('svg',{viewBox:tile.querySelector('svg').getAttribute('viewBox'),width:512,height:512});const preview=element('g',{});renderAssetPreview(tile,preview);standalone.append(defs.cloneNode(true),preview);const a=document.createElement('a'),url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(standalone)],{type:'image/svg+xml'}));a.href=url;a.download='bouquet-'+tile.dataset.assetType+'-'+tile.dataset.kind+'.svg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);});
  const catalogReset=document.getElementById('catalog-reset'),catalogCategory=document.getElementById('catalog-category'),catalogSearch=document.getElementById('catalog-search');
  const filterCatalog=()=>{
    const category=document.getElementById('catalog-category').value;
    const query=document.getElementById('catalog-search').value.trim().toLowerCase();
    let visible=0;for(const button of controls.kind.children){button.hidden=!matchesAsset(button.dataset,category,query)||!matchesOccasion(button.dataset,occasion.value)||(libraryMode.value==='favorites'&&!favorites.includes(button.dataset.assetId))||(libraryMode.value==='recent'&&!recent.includes(button.dataset.assetId));if(!button.hidden)visible++;}controls.kind.scrollTop=0;const filtered=category!=='All'||query!==''||occasion.value!=='all'||libraryMode.value!=='all';catalogReset.disabled=!filtered;document.getElementById('catalog-count').textContent=visible?visible+' of '+tiles.length+' assets':'0 of '+tiles.length+' assets — no matches.';
  };
  catalogReset.addEventListener('click',()=>{catalogCategory.value='All';catalogSearch.value='';occasion.value='all';libraryMode.value='all';filterCatalog();catalogSearch.focus({preventScroll:true});});
  document.getElementById('catalog-category').addEventListener('change',filterCatalog);
  document.getElementById('catalog-search').addEventListener('input',filterCatalog);libraryMode.addEventListener('change',filterCatalog);occasion.addEventListener('change',filterCatalog);filterCatalog();
  for(const action of ['group','ungroup','left','right','up','down','mirror'])document.getElementById('layer-'+action).addEventListener('click',()=>editLayers(action));
  document.getElementById('layer-clear').addEventListener('click',()=>{layerPicked.clear();layerSignature='';syncLayers();});
  const reorder=delta=>{
    const i=stems.indexOf(selected),j=i+delta;
    if(i<0||j<0||j>=stems.length||selected.locked)return;
    remember();
    [stems[i],stems[j]]=[stems[j],stems[i]];
    if(livingConfig.pin===i)livingConfig.pin=j;else if(livingConfig.pin===j)livingConfig.pin=i;
    for(const stem of stems){svg.querySelector('#stems').append(stem.branch);svg.querySelector('#blooms').append(stem.bloom);}
    refreshList(selected);paintLiving();
  };
  document.getElementById('forward').addEventListener('click',()=>reorder(1));
  document.getElementById('backward').addEventListener('click',()=>reorder(-1));
  controls.stem.addEventListener('change', () => chooseQuick(controls.stem.value?'s:'+controls.stem.value:'',!!controls.stem.value));
  for(const [id,key] of [['flower-palette','palette'],['flower-stage','stage']]){
    document.getElementById(id).addEventListener('change',event=>{
      if(!selected||event.target.disabled)return;
      remember();selected[key]=event.target.value;applyVariant(selected);
    });
  }
  for (const key of ['x', 'y', 'angle', 'scale']) {
    let recorded = false;
    controls[key].addEventListener('input', () => {
      if(!selected||selected.locked)return;
      if (!recorded) remember();
      recorded = true;
      selected[key] = Number(controls[key].value);
      position(selected);
      paintLiving();
    });
    controls[key].addEventListener('change', () => { recorded = false; });
  }
  controls.arrangement.addEventListener('change', () => {
    remember();
    currentPreset = controls.arrangement.value;
    const curated=curatedPresets[currentPreset];
    if(curated){controls.wrap.value=currentWrap=curated.wrap;controls.bow.value=currentBow=curated.bow;document.getElementById('background').value=background=curated.background;renderBackground();renderArrangement();setLivingConfig(curated.living);controls.status.textContent=curated.name+' loaded. Undo to restore your design.';return;}
    // Paper wraps remain selected when changing the flower arrangement.
    if (['mesh', 'satin'].includes(currentWrap)) {
      controls.wrap.value = currentWrap = ['mesh', 'garden'].includes(currentPreset) ? 'mesh' : 'satin';
    }
    renderArrangement();
  });
  controls.wrap.addEventListener('change', () => {
    remember();
    currentWrap = controls.wrap.value;
    const previous = history.at(-1);
    renderArrangement(previous.stems, previous.selectedIndex,previous.stemOptions);
  });
  controls.bow.addEventListener('change', () => {
    if (controls.bow.value === currentBow) return;
    remember();
    currentBow = controls.bow.value;
    renderBow();
  });
  for(const [id,assign] of [['bow-size',v=>bowScale=v],['bow-offset',v=>bowOffset=v],['bow-hue',v=>bowHue=v],['bow-tails',v=>bowTails=v],['wrap-hue',v=>wrapHue=v]]){
    const input=document.getElementById(id);let recorded=false;
    input.addEventListener('input',()=>{if(!recorded){remember();recorded=true;}assign(+input.value);if(id==='wrap-hue')renderWrapFinish();else renderBow();});
    input.addEventListener('change',()=>{recorded=false;});
  }
  document.getElementById('lining').addEventListener('change',event=>{remember();lining=event.target.value;renderWrapFinish();});
  document.getElementById('background').addEventListener('change',event=>{remember();background=event.target.value;renderBackground();});
  const spreadLayout=factor=>{
    if(!stems.length)return;
    remember();
    for(const stem of stems){if(stem.locked)continue;stem.x=Math.round(Math.max(36,Math.min(444,240+(stem.x-240)*factor)));position(stem);}
    select(selected);paintLiving();
  };
  document.getElementById('gift-message').addEventListener('change',event=>{
    remember();message=event.target.value.trim().slice(0,48);event.target.value=message;renderMessage();
  });
  for(const [id,max,assign] of [['gift-recipient',80,v=>recipientName=v],['gift-sender',80,v=>senderName=v],['gift-letter',1000,v=>letter=v]])document.getElementById(id).addEventListener('change',event=>{remember();const v=event.target.value.trim().slice(0,max);assign(v);event.target.value=v;});
  const photoFile=document.getElementById('photo-file'),photoStatus=document.getElementById('photo-status'),inkEditor=document.getElementById('ink-editor');
  let photoRequest=0,activeInk=null;
  photoFile.addEventListener('change',async()=>{const file=photoFile.files?.[0];if(!file)return;const request=++photoRequest;photoStatus.textContent='Preparing photo locally…';try{const photo=await compactPhoto(file);if(request!==photoRequest)return;remember();giftPhoto=photo;syncGiftPersonal();photoStatus.textContent='Cover photo attached; metadata removed by local conversion.';}catch(e){if(request===photoRequest)photoStatus.textContent=e.message;}finally{if(request===photoRequest)photoFile.value='';}});
  document.getElementById('photo-remove').addEventListener('click',()=>{photoRequest++;if(giftPhoto){remember();giftPhoto=giftPhotos.shift()??null;syncGiftPersonal();photoStatus.textContent='Cover photo removed.';}});
  const photoMore=document.getElementById('photo-more');document.getElementById('photo-add').addEventListener('click',()=>photoMore.click());photoMore.addEventListener('change',async()=>{const file=photoMore.files?.[0];if(!file)return;const request=++photoRequest;try{const photo=await compactPhoto(file);if(request!==photoRequest)return;if(!giftPhoto||giftPhotos.length>=2)throw Error('Maximum three photos.');remember();giftPhotos.push(photo);syncGiftPersonal();photoStatus.textContent='Additional photo attached.';}catch(e){if(request===photoRequest)photoStatus.textContent=e.message;}finally{photoMore.value='';}});document.getElementById('photo-remove-extra').addEventListener('click',()=>{photoRequest++;if(giftPhotos.length){remember();giftPhotos.pop();syncGiftPersonal();photoStatus.textContent='Last additional photo removed.';}});
  for(const [id,assign] of [['gift-language',v=>giftLanguage=v],['gift-reveal-style',v=>giftReveal=v],['gift-card-style',v=>{giftCardStyle=v;renderMessage();}],['gift-frame-style',v=>{giftFrame=v;renderMessage();}]])document.getElementById(id).addEventListener('change',event=>{remember();assign(event.target.value);});
  function pointInk(event){const r=inkEditor.getBoundingClientRect();return [Math.max(0,Math.min(1000,Math.round((event.clientX-r.left)*1000/r.width))),Math.max(0,Math.min(400,Math.round((event.clientY-r.top)*400/r.height)))];}
  function usedInk(){return giftInk.reduce((n,stroke)=>n+stroke.length/2,0);}
  inkEditor.addEventListener('pointerdown',event=>{if(event.button!==0||activeInk||giftInk.length>=80||usedInk()>=INK_LIMIT)return;event.preventDefault();activeInk={id:event.pointerId,points:pointInk(event)};inkEditor.setPointerCapture(event.pointerId);drawInk(inkEditor,giftInk,activeInk.points);});
  inkEditor.addEventListener('pointermove',event=>{if(activeInk?.id!==event.pointerId)return;const [x,y]=pointInk(event),p=activeInk.points;if(usedInk()+p.length/2>=INK_LIMIT||Math.hypot(x-p.at(-2),y-p.at(-1))<6)return;p.push(x,y);drawInk(inkEditor,giftInk,p);});
  inkEditor.addEventListener('pointerup',event=>{if(activeInk?.id!==event.pointerId)return;remember();giftInk=[...giftInk,activeInk.points];activeInk=null;syncGiftPersonal();});
  for(const ev of ['pointercancel','lostpointercapture'])inkEditor.addEventListener(ev,event=>{if(activeInk?.id===event.pointerId){activeInk=null;drawInk(inkEditor,giftInk);}});
  document.getElementById('ink-clear').addEventListener('click',()=>{if(giftInk.length){remember();giftInk=[];syncGiftPersonal();}});
  document.getElementById('ink-undo').addEventListener('click',()=>{if(giftInk.length){remember();giftInk=giftInk.slice(0,-1);syncGiftPersonal();}});
  window.addEventListener('pagehide',e=>{if(!e.persisted&&photoObjectUrl)URL.revokeObjectURL(photoObjectUrl);});
  const voiceStatus=document.getElementById('voice-status'),recordButton=document.getElementById('voice-record'),stopButton=document.getElementById('voice-stop'),voiceFile=document.getElementById('voice-file');
  function cancelCapture(){captureController?.abort();captureController=null;stopCapture=null;}
  document.getElementById('gift-music').addEventListener('change',event=>{remember();giftMusic=event.target.value;stopChime();for(const k of ['music-preview','gift-play-music']){const b=document.getElementById(k);b.dataset.playing='0';b.textContent=chimeLabel(b);}syncGiftAudio();});
  const chimeLabel=(button,playing=false)=>button.id==='gift-play-music'?(giftLanguages[giftLanguage][playing?'stop':'play']):(playing?'Stop music':'Play music');
  for(const id of ['music-preview','gift-play-music']){const button=document.getElementById(id);button.addEventListener('click',async()=>{if(button.dataset.playing==='1'){stopChime();for(const k of ['music-preview','gift-play-music']){const b=document.getElementById(k);b.dataset.playing='0';b.textContent=chimeLabel(b);}return;}try{for(const k of ['music-preview','gift-play-music']){const b=document.getElementById(k);b.dataset.playing='0';b.textContent=chimeLabel(b);}button.dataset.playing='1';button.textContent=chimeLabel(button,true);await playChime(()=>{button.dataset.playing='0';button.textContent=chimeLabel(button);},giftMusic);}catch{button.dataset.playing='0';button.textContent=chimeLabel(button);voiceStatus.textContent='Audio playback unavailable.';}});}
  recordButton.disabled=!navigator.mediaDevices?.getUserMedia||!globalThis.MediaRecorder;
  recordButton.addEventListener('click',async()=>{if(captureController)return;const controller=new AbortController();captureController=controller;recordButton.disabled=true;voiceStatus.textContent='Waiting for microphone permission…';try{const voice=await recordVoice(stop=>{stopCapture=stop;stopButton.disabled=false;voiceStatus.textContent='Recording up to twelve seconds. Stop to keep it.';},controller.signal);if(controller.signal.aborted)return;remember();giftVoice=voice;syncGiftAudio();voiceStatus.textContent='Voice note attached. Anyone with the gift link can hear it.';}catch(e){voiceStatus.textContent=e.message;}finally{if(captureController===controller)captureController=null;stopCapture=null;recordButton.disabled=false;stopButton.disabled=true;}});
  stopButton.addEventListener('click',()=>stopCapture?.());
  voiceFile.addEventListener('change',async()=>{const file=voiceFile.files?.[0];if(!file)return;try{const voice=await voiceFromBlob(file);remember();giftVoice=voice;syncGiftAudio();voiceStatus.textContent='Audio attached locally.';}catch(e){voiceStatus.textContent=e.message;}finally{voiceFile.value='';}});
  document.getElementById('voice-remove').addEventListener('click',()=>{if(giftVoice){remember();giftVoice=null;syncGiftAudio();voiceStatus.textContent='Voice note removed.';}});
  function stopGiftMedia(){cancelCapture();stopChime();for(const k of ['music-preview','gift-play-music']){const b=document.getElementById(k);b.dataset.playing='0';b.textContent=chimeLabel(b);}for(const id of ['voice-preview','gift-voice'])document.getElementById(id).pause();}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGiftMedia();});window.addEventListener('pagehide',e=>{stopGiftMedia();if(!e.persisted){if(voiceObjectUrl)URL.revokeObjectURL(voiceObjectUrl);if(photoObjectUrl)URL.revokeObjectURL(photoObjectUrl);for(const url of extraPhotoUrls)URL.revokeObjectURL(url);}});
  document.getElementById('density-add').addEventListener('click',()=>{
    if(stems.length>=60)return;
    const base=selected||stems.findLast(stem=>catalog[stem.kind]?.category!=='Accessories');
    if(!base)return;
    remember();
    const dx=base.x>240?-42:42, dy=base.y>245?-24:24;
    refreshList(addStem(base.kind,Math.max(36,Math.min(444,base.x+dx)),Math.max(56,Math.min(430,base.y+dy)),Math.min(180,base.angle+8),base.view,Math.max(.35,base.scale*.92),base.palette,base.stage));paintLiving();
  });
  document.getElementById('density-remove').addEventListener('click',()=>{
    const stem=selected||stems.findLast(t=>!t.locked);if(!stem||stem.locked)return;
    remember();
    const index=stems.indexOf(stem);
    stem.branch.remove();stem.bloom.remove();removeVariant(stem);stems.splice(index,1);adjustPinAfterRemoval(index);refreshList(stems[Math.min(index,stems.length-1)]);paintLiving();
  });
  const shareField=document.getElementById('share-url'),shareStatus=document.getElementById('share-status'),openShare=document.getElementById('open-share-url');
  function designState(){const state=stateSnapshot();delete state.selectedIndex;return {v:1,...state};}
  async function buildShareUrl(view='edit',data=designState()){const url=new URL('/bouquet/',location.origin);if(view==='gift')url.searchParams.set('view','gift');try{url.hash='bouquet-z='+await compactDesign(data);}catch{url.hash='bouquet='+encodeURIComponent(JSON.stringify(data));}if(url.href.length>30000)throw Error('This design is too large for a link. Save the design JSON instead.');return url.href;}
  async function copyText(text){try{await navigator.clipboard.writeText(text);return true;}catch{shareField.focus();shareField.select();shareField.setSelectionRange(0,text.length);try{return document.execCommand('copy');}catch{return false;}}}
  async function generateShare(view='edit'){const url=await buildShareUrl(view);shareField.value=url;openShare.href=url;openShare.hidden=false;return url;}
  // Preview uses the real recipient renderer, never the clipboard or hosted service.
  const previewDialog=document.getElementById('gift-preview-dialog'),previewStage=document.getElementById('gift-preview-stage'),previewStatus=document.getElementById('gift-preview-status'),previewOpen=document.getElementById('gift-preview-open'),previewPhone=document.getElementById('gift-preview-phone'),previewDesktop=document.getElementById('gift-preview-desktop'),previewRestart=document.getElementById('gift-preview-restart');
  let previewGeneration=0,previewUrl='';
  function setPreviewSize(size){previewStage.dataset.size=size;previewPhone.setAttribute('aria-pressed',String(size==='phone'));previewDesktop.setAttribute('aria-pressed',String(size==='desktop'));}
  function mountGiftPreview(url){const frame=document.createElement('iframe');frame.id='gift-preview-frame';frame.title='Recipient gift preview';frame.referrerPolicy='no-referrer';frame.src=url;previewStage.replaceChildren(frame);}
  previewPhone.addEventListener('click',()=>setPreviewSize('phone'));
  previewDesktop.addEventListener('click',()=>setPreviewSize('desktop'));
  previewRestart.addEventListener('click',()=>{if(previewUrl)mountGiftPreview(previewUrl);});
  document.getElementById('gift-preview-close').addEventListener('click',()=>previewDialog.close());
  previewDialog.addEventListener('close',()=>{syncAmbientMotion();previewGeneration++;previewUrl='';previewStage.replaceChildren();previewStatus.textContent='';previewRestart.disabled=true;previewOpen.focus({preventScroll:true});});
  previewOpen.addEventListener('click',async()=>{if(previewDialog.open)return;const generation=++previewGeneration;previewRestart.disabled=true;setPreviewSize('phone');previewDialog.showModal();syncAmbientMotion();previewStatus.textContent='Preparing preview…';try{const url=await buildShareUrl('gift');if(generation!==previewGeneration||!previewDialog.open)return;previewUrl=url;mountGiftPreview(url);previewStatus.textContent='';previewRestart.disabled=false;}catch(error){if(generation===previewGeneration&&previewDialog.open)previewStatus.textContent=error.message||'Could not prepare preview.';}});

  document.getElementById('share-bouquet').addEventListener('click',async()=>{
    try{const url=await generateShare();shareStatus.textContent=await copyText(url)?'Link copied. Anyone with it can reopen this design.':'Link ready below. Select and copy it.';}
    catch(e){shareStatus.textContent=e.message;}
  });
  document.getElementById('share-gift').addEventListener('click',async()=>{try{const url=await generateShare('gift');try{await navigator.clipboard.writeText(url);shareStatus.textContent='Gift link copied. The recipient opens a clean bouquet reveal.';}catch{shareField.focus();shareField.select();shareStatus.textContent='Select and copy the gift URL, or open it to preview.';}}catch(e){shareStatus.textContent=e.message;}});
  const protectedButton=document.getElementById('share-protected');
  protectedButton.addEventListener('click',async()=>{const pass=document.getElementById('protect-password'),confirm=document.getElementById('protect-confirm');protectedButton.disabled=true;try{if(pass.value!==confirm.value)throw Error('Passphrases do not match.');const data=designState(),raw=JSON.stringify(data),payload=await protectGift(data,pass.value);if(raw!==JSON.stringify(designState()))throw Error('Design changed; create the link again.');const url=new URL(location.href);url.searchParams.set('view','gift');url.hash='bouquet-lock='+payload;shareField.value=url.href;openShare.href=url.href;openShare.hidden=false;document.getElementById('gift-qr').hidden=true;document.getElementById('save-qr').hidden=true;shareStatus.textContent='Encrypted gift link created. Copy it and share the passphrase separately.';await copyText(url.href);}catch(e){shareStatus.textContent=e.message;}finally{pass.value=confirm.value='';protectedButton.disabled=false;}});
  for(const channel of ['email','whatsapp'])document.getElementById('share-'+channel).addEventListener('click',()=>{try{if(!shareField.value)throw Error('Generate a gift link first.');const url=new URL(shareField.value);if(url.searchParams.get('view')!=='gift')throw Error('Generate a recipient gift link first.');const body='A bouquet for you: '+url.href,link=channel==='email'?'mailto:?subject='+encodeURIComponent('A bouquet for you')+'&body='+encodeURIComponent(body):'https://wa.me/?text='+encodeURIComponent(body);if(link.length>8000)throw Error('This link is too long for the sharing app. Copy it manually.');const a=document.createElement('a');a.href=link;if(channel==='whatsapp'){a.target='_blank';a.rel='noopener noreferrer';}document.body.append(a);a.click();a.remove();}catch(e){shareStatus.textContent=e.message;}});
  let qrVersion=0;document.getElementById('make-qr').addEventListener('click',async()=>{const version=++qrVersion,raw=JSON.stringify(designState());try{const url=new URL(location.href);url.searchParams.set('view','gift');url.hash='bouquet-z='+await compactDesign(JSON.parse(raw));if(version!==qrVersion||raw!==JSON.stringify(designState()))return;const markup=qrSvg(url.href),panel=document.getElementById('gift-qr');panel.innerHTML=markup;panel.hidden=false;document.getElementById('save-qr').hidden=false;shareField.value=url.href;openShare.href=url.href;openShare.hidden=false;shareStatus.textContent='QR generated locally. Anyone scanning it can read the gift.';}catch(e){shareStatus.textContent=e.message;}});
  document.getElementById('save-qr').addEventListener('click',()=>{const q=document.querySelector('#gift-qr svg');if(!q)return;const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(q)],{type:'image/svg+xml'})),a=document.createElement('a');a.href=url;a.download='bouquet-gift-qr.svg';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);});
  const nativeShare=document.getElementById('native-share-bouquet');nativeShare.hidden=typeof navigator.share!=='function';
  nativeShare.addEventListener('click',async()=>{try{const url=await generateShare();await navigator.share({title:'A bouquet for you',url});shareStatus.textContent='Share sheet completed.';}catch(e){if(e.name!=='AbortError')shareStatus.textContent=e.message||'Copy the link instead.';}});
  document.getElementById('save-design').addEventListener('click',()=>{
   const url=URL.createObjectURL(new Blob([JSON.stringify(designState(),null,2)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='bouquet-design.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  });
  const designFile=document.getElementById('design-file');
  document.getElementById('load-design').addEventListener('click',()=>designFile.click());
  designFile.addEventListener('change',async()=>{const file=designFile.files?.[0];if(!file)return;try{if(file.size>100000)throw Error('Design file too large.');const data=validateDesign(JSON.parse(await file.text()));remember();restoreState({...data,selectedIndex:-1});shareStatus.textContent='Design imported. Undo to restore your previous bouquet.';}catch(e){shareStatus.textContent='Could not import this bouquet design: '+e.message;}finally{designFile.value='';}});
  document.getElementById('spread-out').addEventListener('click',()=>spreadLayout(1.12));
  document.getElementById('spread-in').addEventListener('click',()=>spreadLayout(.89));
  document.getElementById('shuffle').addEventListener('click',()=>{
    const seedText=document.getElementById('seed').value || 'bouquet';
    let seed=2166136261;
    for(const ch of seedText)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    remember();
    const template=presets[currentPreset].map(([kind,x,y,angle,view,scale=1])=>[kind,Math.round(Math.max(36,Math.min(444,x+(random()-.5)*38))),Math.round(Math.max(56,Math.min(430,y+(random()-.5)*34))),Math.round(angle+(random()-.5)*24),view,Math.min(1.5,Math.max(.35,scale*(.9+random()*.2)))]);
    livingConfig.pin=-1;renderArrangement(template);
  });
  controls.reset.addEventListener('click', () => {
    remember();
    renderArrangement();
    controls.status.textContent = 'Arrangement reset.';
  });
  controls.undo.addEventListener('click', undo);redoButton.addEventListener('click',redo);
  document.addEventListener('keydown', event => {
    if (giftView || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'z' || event.target.matches('input,textarea,select')) return;
    if(event.shiftKey? !redoHistory.length:!history.length)return;
    event.preventDefault();
    if(event.shiftKey)redo();else undo();
  });
  controls.remove.addEventListener('click', () => {
    if(!selected||selected.locked)return;
    remember();
    const index = stems.indexOf(selected);
    controls.status.textContent = `${kinds[selected.kind]} removed.`;
    selected.branch.remove();
    selected.bloom.remove();
    removeVariant(selected);
    stems.splice(index, 1);adjustPinAfterRemoval(index);
    refreshList(stems[Math.min(index, stems.length - 1)]);paintLiving();
  });
  renderBackground();
  renderArrangement();
  paintLiving();
  function validateDesign(data){
      if(!data||typeof data!=='object'||Array.isArray(data))throw Error('Invalid design');
      const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
      if(data.v!==1||!Object.hasOwn(presets,data.preset)||!wraps.includes(data.wrap)||!['auto','none',...Object.keys(bowArt)].includes(data.bow)||!Object.hasOwn(backgrounds,data.background)||!num(data.bowScale,.55,1.25)||!num(data.bowOffset,-20,12)||typeof data.message!=='string'||data.message.length>48||!Array.isArray(data.stems)||data.stems.length>60)throw Error('Invalid link');
      if((data.wrapHue!==undefined&&!num(data.wrapHue,-180,180))||(data.bowHue!==undefined&&!num(data.bowHue,-180,180))||(data.bowTails!==undefined&&!num(data.bowTails,.4,1.25))||(data.lining!==undefined&&data.lining!=='none'&&!Object.hasOwn(liningColors,data.lining)))throw Error('Invalid finish');
      if(!data.stems.every(v=>Array.isArray(v)&&v.length===8&&Object.hasOwn(kinds,v[0])&&num(v[1],36,444)&&num(v[2],56,430)&&num(v[3],-360,360)&&[null,'face','angle','side'].includes(v[4])&&num(v[5],.25,1.5)&&(v[6]==='original'||Object.hasOwn(paletteOptions(v[0]),v[6]))&&(v[7]==='open'||stageable(v[0])&&['bud','half'].includes(v[7]))))throw Error('Invalid stem layout');
      if(data.gift!==undefined&&(!data.gift||typeof data.gift!=='object'||Array.isArray(data.gift)||!['recipient','sender','letter'].every(k=>typeof data.gift[k]==='string'&&data.gift[k].length<=(k==='letter'?1000:80))))throw Error('Invalid gift letter');
      if(data.gift?.music!==undefined&&data.gift.music!=='none'&&!Object.hasOwn(musicThemes,data.gift.music))throw Error('Invalid music selection');
      if(data.gift?.voice!==undefined)voiceBytes(data.gift.voice);
      if(data.gift?.photo!==undefined)photoBytes(data.gift.photo);
      if(data.gift?.photos!==undefined){if(!data.gift.photo||!Array.isArray(data.gift.photos)||data.gift.photos.length>2)throw Error('Invalid photo album');for(const photo of data.gift.photos)photoBytes(photo);}
      if(data.gift?.ink!==undefined)validateInk(data.gift.ink);
      if(data.gift?.language!==undefined&&!Object.hasOwn(giftLanguages,data.gift.language))throw Error('Invalid gift language');
      if(data.gift?.reveal!==undefined&&!['simple','envelope','box','story','folio'].includes(data.gift.reveal))throw Error('Invalid reveal style');
      if(data.gift?.cardStyle!==undefined&&!['paper','rose','forest','night'].includes(data.gift.cardStyle))throw Error('Invalid card style');if(data.gift?.frame!==undefined&&!['none','gold','botanical','postcard'].includes(data.gift.frame))throw Error('Invalid frame style');
      if(data.stemOptions!==undefined&&(!Array.isArray(data.stemOptions)||data.stemOptions.length!==data.stems.length||!data.stemOptions.every(o=>o&&typeof o==='object'&&!Array.isArray(o)&&typeof o.mirror==='boolean'&&typeof o.locked==='boolean'&&Number.isInteger(o.group)&&o.group>=0&&o.group<=60&&Object.keys(o).every(k=>['mirror','locked','group'].includes(k)))))throw Error('Invalid layer settings');
      return data;
  }
  async function unlockGift(payload){
   const panel=document.getElementById('protected-view'),editor=document.querySelector('.studio'),form=document.getElementById('protected-form'),field=document.getElementById('protected-password'),status=document.getElementById('protected-status'),button=document.getElementById('protected-open');
   editor.hidden=true;panel.hidden=false;field.focus();
   return new Promise(resolve=>{form.addEventListener('submit',async event=>{event.preventDefault();if(button.disabled)return;button.disabled=true;status.textContent='Unlocking locally…';try{const data=validateDesign(await openProtectedGift(payload,field.value));field.value='';panel.hidden=true;editor.hidden=false;resolve(data);}catch(e){status.textContent=e.message;field.value='';field.focus();}finally{button.disabled=false;}});});
  }
  async function retrieveHosted(key){
   const gate=document.getElementById('hosted-gate'),editor=document.querySelector('.studio'),status=document.getElementById('hosted-gate-status');editor.hidden=true;gate.hidden=false;status.textContent='Loading hosted gift…';document.getElementById('hosted-gate-retry').onclick=()=>location.reload();
   try{const result=await fetchHostedGift(key);gate.hidden=true;editor.hidden=false;if(result.payload?.type==='protected')return await unlockGift(result.payload.data);if(result.payload?.type==='design')return validateDesign(result.payload.design);throw Error('Invalid hosted gift.');}catch(e){editor.hidden=true;gate.hidden=false;status.textContent=e.status===425&&Number.isFinite(e.details?.opens)?'This gift opens on '+new Date(e.details.opens).toLocaleString()+'. Check again then.':e.message;giftView=true;throw e;}
  }
  if(location.hash.startsWith('#bouquet=')||location.hash.startsWith('#bouquet-z=')||location.hash.startsWith('#bouquet-lock=')||location.hash.startsWith('#bouquet-hosted=')){
    try{
      if(location.hash.length>30000)throw Error('Link too large');
      const data=location.hash.startsWith('#bouquet-hosted=')?await retrieveHosted(location.hash.slice(16)):location.hash.startsWith('#bouquet-lock=')?await unlockGift(location.hash.slice(14)):validateDesign(location.hash.startsWith('#bouquet-z=')?await expandDesign(location.hash.slice(11)):JSON.parse(decodeURIComponent(location.hash.slice(9))));
      restoreState({...data,selectedIndex:-1});controls.status.textContent='Shared bouquet loaded.';
      if(new URL(location.href).searchParams.get('view')==='gift'){
       giftView=true;chooseQuick('');document.documentElement.classList.add('gift-view');
       document.querySelector('.controls').inert=true;document.querySelector('.controls').hidden=true;
       document.querySelector('.canvas-editor').hidden=true;document.querySelector('.canvas-history').hidden=true;
       const words=giftLanguages[giftLanguage];document.documentElement.lang=giftLanguage;
       const recipientCopy={en:['A bouquet for you','Just for you','For ','A little something to brighten your day.','Your bouquet is ready','Make your own bouquet','A personal letter','Memories','Listen','Skip opening'],hi:['आपके लिए एक गुलदस्ता','सिर्फ आपके लिए','प्रिय ','आपके दिन के लिए एक छोटा सा उपहार','आपका गुलदस्ता तैयार है','अपना गुलदस्ता बनाएं','भेजने वाले का संदेश','कुछ यादें','सुनने का एक पल','खोलना छोड़ें'],es:['Un ramo para ti','Solo para ti','Para ','Un pequeño regalo para alegrarte el día.','Tu ramo está listo','Crea tu propio ramo','Una nota de quien te lo envía','Algunos recuerdos','Un momento para escuchar','Omitir apertura'],ja:['花束の贈り物','あなたへ','','ささやかな贈り物です。','花束が届きました','自分の花束を作る','贈り主からのメッセージ','思い出','耳を傾けるひととき','開封をスキップ']}[giftLanguage];
       document.documentElement.dataset.recipientTheme=background;
       document.getElementById('recipient-masthead').hidden=false;document.getElementById('recipient-kicker').textContent=recipientName?recipientCopy[0]:'';document.getElementById('recipient-kicker').hidden=!recipientName;
       document.querySelector('header h1').textContent=recipientName?(giftLanguage==='ja'?recipientName+'へ':recipientCopy[2]+recipientName):recipientCopy[1];
       const recipientSubtitle=document.getElementById('recipient-subtitle');recipientSubtitle.hidden=false;recipientSubtitle.textContent=recipientCopy[3];
       document.getElementById('gift-reveal').textContent=words.open;document.getElementById('gift-edit').textContent=recipientCopy[5];
       document.getElementById('gift-play-music').textContent=words.play;document.getElementById('gift-view').dataset.reveal=giftReveal;
       const meaningRows=localizedMeanings(stems.map(t=>t.kind),giftLanguage),meaningCard=document.getElementById('gift-meaning-card'),meaningList=document.getElementById('gift-meaning-list');document.getElementById('gift-meaning-title').textContent=({en:'The meaning of these flowers',hi:'इन फूलों का अर्थ',es:'El significado de estas flores',ja:'花言葉'})[giftLanguage];meaningList.lang=giftLanguage;for(const row of meaningRows){const li=document.createElement('li'),link=document.createElement('a');li.textContent=row.name+': '+row.meaning+' · ';link.href=row.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='↗';link.setAttribute('aria-label',row.name+' source');li.append(link);meaningList.append(li);}
       document.getElementById('gift-full-letter').textContent=letter;document.getElementById('gift-from').textContent=senderName?words.from+senderName:'';
       const panel=document.getElementById('gift-view'),preview=document.getElementById('preview'),note=document.getElementById('gift-note'),edit=document.getElementById('gift-edit'),reveal=document.getElementById('gift-reveal');
       const revealArt=document.getElementById('gift-reveal-art');let revealFrame=0;revealArt.innerHTML=packagingSvg(giftReveal,0);
       // Static simple reveal has no moving flap: crop unused artboard space without altering geometry.
       if(giftReveal==='simple'){const seal=revealArt.querySelector('svg');seal.setAttribute('viewBox','26 111 308 169');seal.setAttribute('width','308');seal.setAttribute('height','169');}
       panel.hidden=false;preview.hidden=true;syncAmbientMotion();note.textContent=message;edit.hidden=true;
       const studio=document.querySelector('.studio'),header=document.querySelector('main > header'),presentation=document.createElement('div'),stationery=document.createElement('div');
       presentation.id='recipient-presentation';stationery.id='recipient-stationery';
       header.before(presentation);presentation.append(stationery,panel);stationery.append(header,studio);
       document.getElementById('bouquet').setAttribute('aria-label',({en:'Your bouquet',hi:'आपका गुलदस्ता',es:'Tu ramo',ja:'あなたの花束'})[giftLanguage]);
       const greetingTitle=header.querySelector('h1'),originalTitle=greetingTitle.textContent;
       // Only the already-disclosed greeting can become the title, never a sealed personal letter.
       // The selected SVG, its inline background, message tag and media nodes stay intact.
       // Keep the original nodes and IDs (including audio and the decoded photo objects).
       // A section remains hidden until at least one of its children is disclosed by the existing gate.
       const labels=recipientCopy.slice(6,9);
       const makeSection=(id,label,ids)=>{const section=document.createElement('section');section.id=id;section.className='gift-chapter-card';section.hidden=true;const heading=document.createElement('h2');heading.id=id+'-title';heading.textContent=label;section.setAttribute('aria-labelledby',heading.id);section.append(heading);panel.insertBefore(section,document.getElementById(ids[0]));for(const item of ids)section.append(document.getElementById(item));return section;};
       const sections=[makeSection('gift-letter-chapter',labels[0],['gift-note','gift-full-letter','gift-from','gift-ink']),makeSection('gift-media-chapter',labels[2],['gift-play-music','gift-voice']),makeSection('gift-photo-chapter',labels[1],['gift-photo','gift-photo-album'])];
       const refreshSections=()=>{for(const section of sections)section.hidden=![...section.children].some(child=>child.tagName!=='H2'&&!child.hidden);
        const letterSection=sections[0],hasLetter=!document.getElementById('gift-full-letter').hidden||!document.getElementById('gift-ink').hidden;
        letterSection.classList.toggle('gift-short-note',!hasLetter);
        const opened=!preview.hidden,showGreeting=opened&&!recipientName&&!note.hidden&&!!message;
        greetingTitle.textContent=showGreeting?message:originalTitle;
        greetingTitle.dataset.longTitle=String(Array.from(greetingTitle.textContent).length>26);
        greetingTitle.classList.toggle('recipient-message-title',showGreeting);
        letterSection.classList.toggle('gift-title-echo',showGreeting);
        if(showGreeting)note.setAttribute('aria-hidden','true');else note.removeAttribute('aria-hidden');
        // Short note stays in the DOM for existing integration and accessibility when not echoed.
        const senderVisible=!document.getElementById('gift-from').hidden;
        letterSection.classList.toggle('gift-echo-only',showGreeting&&!hasLetter&&!senderVisible);
        const rich=opened&&hasLetter&&panel.classList.contains('revealed')&&document.getElementById('gift-story-actions').hidden;
        presentation.classList.toggle('recipient-spread',rich);
        document.documentElement.classList.toggle('recipient-opened',opened);
       };
       refreshSections();
       const editUrl=new URL(location.href);editUrl.searchParams.delete('view');edit.href=editUrl.href;const footer=document.createElement('footer');footer.id='recipient-colophon';presentation.after(footer);footer.append(edit);
       const completeReveal=()=>{cancelAnimationFrame(revealFrame);panel.classList.remove('opening');panel.removeAttribute('aria-busy');preview.hidden=false;document.documentElement.classList.add('recipient-opened');recipientSubtitle.hidden=true;meaningCard.hidden=!meaningRows.length;note.hidden=!message;document.getElementById('gift-full-letter').hidden=!letter;document.getElementById('gift-from').hidden=!senderName;document.getElementById('gift-play-music').hidden=giftMusic==='none';document.getElementById('gift-voice').hidden=!giftVoice;document.getElementById('gift-photo').hidden=!giftPhoto;document.getElementById('gift-photo-album').hidden=!giftPhotos.length;document.getElementById('gift-ink').hidden=!giftInk.length;document.getElementById('gift-view').classList.add('revealed');edit.hidden=false;reveal.hidden=true;document.getElementById('gift-story-actions').hidden=true;refreshSections();syncAmbientMotion();preview.focus({preventScroll:true});};
       const storyText={en:['Your flowers','A personal letter','Your keepsake','Next chapter','Show everything'],hi:['आपके फूल','एक निजी पत्र','आपकी यादगार','अगला भाग','सब दिखाएं'],es:['Tus flores','Una carta personal','Tu recuerdo','Siguiente capítulo','Mostrar todo'],ja:['あなたの花','手紙','思い出','次の章','すべて表示']}[giftLanguage];
       const chapter=document.getElementById('gift-chapter'),actions=document.getElementById('gift-story-actions'),next=document.getElementById('gift-next'),skip=document.getElementById('gift-skip');let stage=0;next.textContent=storyText[3];skip.textContent=storyText[4];
       function advanceStory(){stage++;panel.classList.add('revealed');reveal.hidden=true;preview.hidden=false;document.documentElement.classList.add('recipient-opened');recipientSubtitle.hidden=true;chapter.hidden=false;chapter.textContent=stage+' / 3 · '+storyText[stage-1];note.hidden=!message;actions.hidden=false;if(stage>=2){document.getElementById('gift-full-letter').hidden=!letter;document.getElementById('gift-from').hidden=!senderName;}if(stage>=3){completeReveal();chapter.textContent='3 / 3 · '+storyText[2];}else{refreshSections();syncAmbientMotion();next.focus({preventScroll:true});}}
       next.addEventListener('click',advanceStory);skip.addEventListener('click',()=>{stage=2;advanceStory();});
       reveal.addEventListener('click',()=>{if(panel.classList.contains('revealed'))return;if(panel.classList.contains('opening')){completeReveal();return;}if(giftReveal==='story'){advanceStory();return;}if(giftReveal==='simple'||motionPreference.matches){completeReveal();return;}panel.classList.add('opening');panel.setAttribute('aria-busy','true');reveal.textContent=recipientCopy[9];const start=performance.now();let last=-Infinity;const tick=now=>{const seconds=(now-start)/1000;if(seconds>=OPEN_SECONDS||motionPreference.matches){completeReveal();return;}if(now-last>=32){revealArt.innerHTML=packagingSvg(giftReveal,seconds);last=now;}revealFrame=requestAnimationFrame(tick);};revealFrame=requestAnimationFrame(tick);});
      }
    }catch{controls.status.textContent='Invalid bouquet link. Default arrangement kept.';}
  }
  if(!giftView){
   const workspace=document.querySelector('.studio'),focusMode=document.getElementById('canvas-focus-mode'),workspaceNav=document.getElementById('workspace-nav');
   const navWords={en:['Arrange','Assets','Wrap','Motion','Message','Save','Share','Pin preview','Unpin preview'],hi:['रचना','सामग्री','रैप','गति','संदेश','सहेजें','साझा करें','प्रीव्यू पिन करें','प्रीव्यू हटाएं'],es:['Arreglo','Elementos','Papel','Movimiento','Mensaje','Guardar','Compartir','Fijar vista','Soltar vista'],ja:['配置','素材','包装','動き','メッセージ','保存','共有','プレビュー固定','固定解除']};
   const syncWorkspaceLanguage=()=>{const lang=document.getElementById('editor-language').value,words=navWords[lang]||navWords.en;workspaceNav.lang=lang;workspaceNav.querySelectorAll('button').forEach((b,i)=>b.textContent=words[i]);focusMode.textContent=words[focusMode.getAttribute('aria-pressed')==='true'?8:7];};
   function setWorkspaceSection(id){workspace.dataset.workspaceSection=id;for(const section of workspace.querySelectorAll('[data-workspace-section]'))section.classList.toggle('workspace-section-current',section.dataset.workspaceSection===id);for(const button of workspaceNav.querySelectorAll('button[data-jump]')){if(button.dataset.jump===id)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');}}
   setWorkspaceSection('arrangement');
   document.getElementById('mobile-create').addEventListener('click',()=>workspaceNav.querySelector('[data-jump="arrangement"]').click());
   focusMode.addEventListener('click',()=>{const pinned=focusMode.getAttribute('aria-pressed')!=='true';focusMode.setAttribute('aria-pressed',String(pinned));workspace.classList.toggle('canvas-focused',pinned);syncWorkspaceLanguage();if(pinned){if(workspace.dataset.workspaceSection==='living-panel')livingPanel.open=true;workspace.querySelector('.controls').scrollTop=0;workspace.scrollIntoView({block:'start'});}});
   workspaceNav.addEventListener('click',event=>{const button=event.target.closest('button[data-jump]');if(!button)return;const target=document.getElementById(button.dataset.jump);if(!target)return;setWorkspaceSection(button.dataset.jump);if(target.tagName==='DETAILS'){target.open=true;target.querySelector('summary')?.focus({preventScroll:true});}else target.focus({preventScroll:true});target.scrollIntoView({block:'start',inline:'nearest'});});
   document.getElementById('editor-language').addEventListener('change',syncWorkspaceLanguage);syncWorkspaceLanguage();
   initGuide({templates:curatedPresets,names:kinds,designState,applyTemplate:id=>{controls.arrangement.value=id;controls.arrangement.dispatchEvent(new Event('change'));document.getElementById('preview').scrollIntoView({block:'start'});},applyMessage:(target,value)=>{const input=document.getElementById(target==='card'?'gift-message':'gift-letter');input.value=value;input.dispatchEvent(new Event('change'));input.focus({preventScroll:true});}});
   const savedKey='bouquet-studio:saved:v1',savedName=document.getElementById('saved-design-name'),savedChoice=document.getElementById('saved-design-choice'),savedLoad=document.getElementById('saved-design-load'),savedDelete=document.getElementById('saved-design-delete'),savedStatus=document.getElementById('saved-design-status');
   function readSaved(){const raw=localStorage.getItem(savedKey);if(!raw)return [];if(raw.length>1200000)throw Error('Saved designs too large');const entries=JSON.parse(raw);if(!Array.isArray(entries)||entries.length>12)throw Error('Invalid saved designs');return entries.map(x=>{if(!x||typeof x.name!=='string'||!x.name.trim()||x.name.length>60||typeof x.id!=='string'||x.id.length>80)throw Error('Invalid saved entry');return {id:x.id,name:x.name,design:validateDesign(x.design)};});}
   function syncSaved(entries,selected=''){savedChoice.replaceChildren(new Option('Choose a saved design',''));for(const x of entries)savedChoice.add(new Option(x.name,x.id));savedChoice.value=selected;savedLoad.disabled=savedDelete.disabled=!savedChoice.value;}
   function writeSaved(entries){const raw=JSON.stringify(entries);if(raw.length>1200000)throw Error('Saved designs exceed storage budget');localStorage.setItem(savedKey,raw);}
   try{syncSaved(readSaved());}catch{savedStatus.textContent='Saved designs could not be read. Design JSON remains available.';}
   savedChoice.addEventListener('change',()=>{savedLoad.disabled=savedDelete.disabled=!savedChoice.value;});
   document.getElementById('saved-design-add').addEventListener('click',()=>{try{const name=savedName.value.trim();if(!name||name.length>60)throw Error('Enter a design name.');const entries=readSaved();if(entries.length>=12)throw Error('Delete a saved copy first; limit is 12.');const design=validateDesign(designState()),id=globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+entries.length;entries.unshift({id,name,design});writeSaved(entries);syncSaved(entries,id);savedStatus.textContent='Saved on this browser.';savedName.value='';}catch(e){savedStatus.textContent=e.message||'Could not save.';}});
   savedLoad.addEventListener('click',()=>{try{const entry=readSaved().find(x=>x.id===savedChoice.value);if(!entry)return;remember();restoreState({...entry.design,selectedIndex:-1});savedStatus.textContent='Saved design restored. Undo to return.';}catch(e){savedStatus.textContent=e.message||'Could not restore.';}});
   savedDelete.addEventListener('click',()=>{try{const entries=readSaved().filter(x=>x.id!==savedChoice.value);writeSaved(entries);syncSaved(entries);savedStatus.textContent='Saved copy deleted.';}catch(e){savedStatus.textContent=e.message||'Could not delete.';}});
   initHosted({designState,validateDesign,readSaved,writeSaved,syncSaved,applyDesign:design=>{remember();restoreState({...design,selectedIndex:-1});},prepareLink:value=>{const url=new URL(value);if(url.origin!==location.origin||url.pathname!==location.pathname||url.searchParams.get('view')!=='gift'||!/^#bouquet-hosted=[A-Za-z0-9_-]{24}$/.test(url.hash))throw Error('Invalid hosted URL.');shareField.value=url.href;openShare.href=url.href;openShare.hidden=false;}});
   const key='bouquet-studio:draft:v1',setting='bouquet-studio:draft-enabled',toggle=document.getElementById('draft-auto'),restore=document.getElementById('draft-restore'),clear=document.getElementById('draft-clear'),status=document.getElementById('draft-status');
   let timer=0,dirty=false;
   function readDraft(){const raw=localStorage.getItem(key);if(!raw)return null;if(raw.length>100000)throw Error('Saved draft too large');return validateDesign(JSON.parse(raw));}
   function saveDraft(){clearTimeout(timer);timer=0;if(!toggle.checked||!dirty)return;try{const raw=JSON.stringify(designState());if(raw.length>100000)throw Error('Draft too large');localStorage.setItem(key,raw);dirty=false;restore.disabled=clear.disabled=false;status.textContent='Draft saved on this browser, including your gift message.';}catch{status.textContent='Could not save locally. Download the design JSON instead.';}}
   scheduleDraft=()=>{if(!toggle.checked)return;dirty=true;clearTimeout(timer);timer=setTimeout(saveDraft,300);};
   try{const raw=localStorage.getItem(key);restore.disabled=clear.disabled=!raw;toggle.checked=!location.hash&&localStorage.getItem(setting)==='1';if(toggle.checked&&raw){const draft=readDraft();restoreState({...draft,selectedIndex:-1});status.textContent='Local draft recovered.';}}catch{status.textContent='Saved draft unavailable. Use design JSON or clear the local draft.';}
   toggle.addEventListener('change',()=>{try{localStorage.setItem(setting,toggle.checked?'1':'0');if(toggle.checked){scheduleDraft();saveDraft();}else{clearTimeout(timer);dirty=false;status.textContent='Autosave is off. Existing local draft is kept until cleared.';}}catch{toggle.checked=false;status.textContent='Local storage unavailable.';}});
   restore.addEventListener('click',()=>{try{const draft=readDraft();if(!draft)return;remember();restoreState({...draft,selectedIndex:-1});status.textContent='Local draft restored. Undo to return.';}catch{status.textContent='Could not restore this draft.';}});
   clear.addEventListener('click',()=>{clearTimeout(timer);dirty=false;try{localStorage.removeItem(key);localStorage.removeItem(setting);toggle.checked=false;restore.disabled=clear.disabled=true;status.textContent='Local draft cleared.';}catch{status.textContent='Could not clear local storage.';}});
   document.querySelector('.controls').addEventListener('input',event=>{if(event.target.matches('input[type=range]'))scheduleDraft();});
   document.querySelector('.controls').addEventListener('change',event=>{if(event.target.matches('input[type=range]'))scheduleDraft();});
   document.addEventListener('visibilitychange',()=>{if(document.hidden)saveDraft();});window.addEventListener('pagehide',saveDraft);initEditorLocale();
  }
} catch (error) {
  controls.status.textContent = 'Could not load the flower artwork. Reload to try again.';
  console.error(error);
}
