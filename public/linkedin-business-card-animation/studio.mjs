import { angleAt, cropRect, guessCrop, makeSample, paint, prepareFaces } from './artwork.mjs';
import { recordVideo, videoFormat } from './video.mjs';

const byId = id => document.getElementById(id);
const preview = byId('preview');
const context = preview.getContext('2d');
const format = videoFormat();
const sample = [makeSample(false), makeSample(true)];
let ownerSample = false;
async function loadOwnerSample(){
  try {
    const images=await Promise.all(['front','back'].map(async side=>{const image=new Image();image.src='./demo-'+side+'.webp';await image.decode();const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;c.getContext('2d').drawImage(image,0,0);return c;}));
    sample.splice(0,2,...images);ownerSample=true;
    for(let i=0;i<2;i++)if(sides[i]?.isSample)sides[i].image=sample[i];
    if(!exportJob&&sides.some(s=>!s||s.isSample)){refreshArtwork();resizePreview();paintPreview();}
  }catch{ byId('sample-credit').textContent='Demo card'; }
}
const defaults = {
  motion: 'classic', layout: 'card', duration: '5', hold: '1.5', background: 'transparent',
  resolution: '640', perspective: '35', size: '96', radius: '7', startingSide: '0', direction: '1'
};
const portraitRatios = { square: 1, portrait: 1.25, story: 16 / 9 };
const fullCrop = [0, 0, 0, 0];
const cropFields = ['left', 'top', 'right', 'bottom'].map(byId);
const sides = [null, null];
const version = [0, 0];
const loading = [false, false];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let running = !reduceMotion.matches;
let time = 0;
let lastTime = null;
let animation = 0;
let settings;
let faces;
let exportJob;
let output;
let cropIndex = 0;
let cropSuggestion;

function notify(message, error = false) {
  byId('status').textContent = message;
  byId('status').toggleAttribute('data-error', error);
}

function dimensions(width) {
  const ratio = settings.layout === 'card' ? (faces?.[0] ? faces[0].height/faces[0].width : .625)*1.10 : portraitRatios[settings.layout];
  return [width, Math.round(width * ratio / 2) * 2];
}

function readSettings() {
  const next = Object.fromEntries(Object.keys(defaults).map(key => [key, byId(key).value]));
  for (const key of ['duration', 'hold', 'size', 'perspective', 'radius', 'startingSide', 'direction', 'resolution']) {
    next[key] = Number(next[key]);
  }
  next.shadow = byId('shadow').checked;
  return next;
}

function resizePreview(){
  const ratio = settings.layout === 'card' ? (faces?.[0] ? faces[0].height/faces[0].width : .625)*1.10 : portraitRatios[settings.layout];
  const width=Math.round(Math.min(1600,1080/ratio)/2)*2;
  const [w,h]=dimensions(width);
  if(preview.width!==w||preview.height!==h){preview.width=w;preview.height=h;}
}
function paintPreview() {
  const face = paint(context, preview.width, preview.height, time, faces, settings);
  const label = (sides[face] && !sides[face].isSample ? '' : 'Sample · ') + (face ? 'Back' : 'Front');
  if (byId('face').textContent !== label) byId('face').textContent = label;
  byId('sample-credit').textContent = sides[face] && !sides[face].isSample ? 'Your card' : ownerSample ? 'Original card by Shivam Mahajan' : 'Demo card';
  byId('scrub').value = Math.min(999, Math.round(time / settings.duration * 1000));
  byId('timecode').textContent = time.toFixed(1) + ' / ' + settings.duration.toFixed(1) + ' s';
}

function stopFrame() {
  cancelAnimationFrame(animation);
  animation = 0;
  lastTime = null;
}

function scheduleFrame() {
  if (!animation && running && !document.hidden && !exportJob) animation = requestAnimationFrame(tick);
}

function tick(now) {
  animation = 0;
  if (!running || document.hidden || exportJob) return;
  if (lastTime !== null) time = (time + Math.min(.12, (now - lastTime) / 1000)) % settings.duration;
  lastTime = now;
  paintPreview();
  scheduleFrame();
}

function play(active) {
  running = active;
  byId('play').textContent = running ? 'Pause' : 'Play';
  byId('play').setAttribute('aria-pressed',String(running));
  if (running) scheduleFrame();
  else stopFrame();
}

function selectSide(index) {
  play(false);
  time = index === settings.startingSide ? 0 : settings.duration / 2;
  paintPreview();
}

function clearOutput() {
  const resultVideo=byId('result-video');resultVideo.pause();resultVideo.removeAttribute('src');resultVideo.load();resultVideo.hidden=true;
  const resultImage=byId('result-image');resultImage.removeAttribute('src');resultImage.hidden=true;
  if (output) URL.revokeObjectURL(output.url);
  output = null;
  byId('output').hidden = true;
  byId('save').removeAttribute('href');
}

function refreshArtwork() {
  faces = prepareFaces(sides.map((side, i) => ({
    image: side?.image ?? sample[i],
    crop: side?.crop ?? fullCrop
  })), settings.radius);
}

function updateControls() {
  const ready = sides.every(Boolean) && !loading.some(Boolean);
  for (let i = 0; i < 2; i++) {
    byId('file' + i).disabled = !!exportJob;
    byId('crop' + i).disabled = !!exportJob || loading[i] || !sides[i] || sides[i].isSample;
  }
  for (const key of [...Object.keys(defaults), 'shadow', 'reset', 'demo']) byId(key).disabled = !!exportJob;
  byId('hold').disabled = !!exportJob || settings.motion === 'spin';
  byId('swap').disabled = !!exportJob || !ready;
  byId('gif-export').disabled = !!exportJob || !ready;
  byId('video-export').disabled = !!exportJob || !ready || !format;
  byId('upload-count').textContent = sides.filter(Boolean).length + '/2';
  for (const button of document.querySelectorAll('[data-preset]')) {button.disabled=!!exportJob;button.setAttribute('aria-pressed',String(button.dataset.preset===settings.layout));}
  byId('cancel').hidden = !exportJob;
  byId('progress-row').hidden = !exportJob;
}

function updateSide(i) {
  const side = sides[i];
  byId('name' + i).textContent = side?.name ?? 'Choose or drop an image';
  const thumb = byId('thumb' + i);
  thumb.hidden = !(side?.url || (side?.isSample && ownerSample));
  if (side?.isSample && ownerSample) thumb.src = './demo-'+(side.image===sample[1]?'back':'front')+'.webp';
  else if (side?.url) thumb.src = side.url;
  else thumb.removeAttribute('src');
}

function statusForArtwork() {
  if (loading.some(Boolean)) {
    notify('Opening your image…');
    return;
  }
  if (!sides.every(Boolean)) {
    notify('Add both sides to export.');
    return;
  }
  const ratios = sides.map(side => {
    const [, , width, height] = cropRect(side.image, side.crop);
    return width / height;
  });
  if (Math.abs(Math.log(ratios[0] / ratios[1])) > .08) {
    notify('The sides have different shapes. The reverse fits inside the front’s proportions. Crop either side to adjust.');
    return;
  }
  notify('Both sides ready. Review the crop before export.');
}

function syncArtwork() {
  clearOutput();
  sides.forEach((_, i) => updateSide(i));
  refreshArtwork();
  resizePreview();
  paintPreview();
  updateControls();
  statusForArtwork();
}

async function loadImage(i, file) {
  if (exportJob || !file) return;
  const currentVersion = ++version[i];
  const reject = message => {
    loading[i] = false;
    updateControls();
    notify(message, true);
  };
  if (file.size > 20 * 1024 * 1024) {
    reject('Choose an image under 20 MB.');
    return;
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  loading[i] = true;
  updateControls();
  statusForArtwork();
  try {
    image.src = url;
    await image.decode();
    if (image.naturalWidth * image.naturalHeight > 24_000_000) {
      throw new Error('This image is over 24 megapixels. Resize it in Photos and try again.');
    }
    if (currentVersion !== version[i]) {
      URL.revokeObjectURL(url);
      return;
    }
    const exactImage = document.createElement('canvas');
    exactImage.width = image.naturalWidth;
    exactImage.height = image.naturalHeight;
    exactImage.getContext('2d').drawImage(image, 0, 0);
    if (sides[i]?.url) URL.revokeObjectURL(sides[i].url);
    sides[i] = { image: exactImage, name: file.name || 'Image', url, crop: guessCrop(exactImage) ?? fullCrop };
    loading[i] = false;
    time = i === settings.startingSide ? 0 : settings.duration / 2;
    syncArtwork();
    if (running) play(false);
  } catch (error) {
    URL.revokeObjectURL(url);
    if (currentVersion === version[i]) reject(error.message.startsWith('This image is over')
      ? error.message : 'Could not open that image. Try a PNG screenshot or convert HEIC to JPEG in Photos.');
  }
}

function clearSides() {
  for (let i = 0; i < 2; i++) {
    version[i]++;
    loading[i] = false;
    if (sides[i]?.url) URL.revokeObjectURL(sides[i].url);
    sides[i] = null;
    byId('file' + i).value = '';
  }
}

function applySettings() {
  const next = readSettings();
  if (settings) time = time / settings.duration * next.duration;
  const changingFaces = settings?.radius !== next.radius;
  settings = next;
  byId('seconds').value = settings.duration + ' s';
  byId('hold-label').value = settings.hold + ' s';
  if (changingFaces) refreshArtwork();
  resizePreview();
  clearOutput();
  updateControls();
  paintPreview();
  statusForArtwork();
}

function readCrop() {
  for (const [start, end] of [[0, 2], [1, 3]]) {
    if (+cropFields[start].value + +cropFields[end].value > 88) {
      cropFields[end].value = String(88 - +cropFields[start].value);
    }
  }
  return cropFields.map(field => +field.value / 100);
}

function drawCrop() {
  const canvas = byId('crop-preview');
  const image = sides[cropIndex].image;
  const scale = Math.min(1, 520 / image.width, 300 / image.height);
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const [x, y, w, h] = cropRect(canvas, readCrop());
  ctx.fillStyle = '#000b';
  ctx.fillRect(0, 0, canvas.width, y);
  ctx.fillRect(0, y + h, canvas.width, canvas.height - y - h);
  ctx.fillRect(0, y, x, h);
  ctx.fillRect(x + w, y, canvas.width - x - w, h);
  ctx.strokeStyle = '#f8c866';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function setCrop(values) {
  cropFields.forEach((field, i) => {
    field.value = String(values[i] * 100);
    byId(field.id + '-value').value = Math.round(+field.value) + '%';
  });
  drawCrop();
}

for (let i = 0; i < 2; i++) {
  const input = byId('file' + i);
  input.onchange = () => {
    const file = input.files[0];
    input.value = '';
    void loadImage(i, file);
  };
  const target = input.closest('label');
  target.ondragover = event => {
    event.preventDefault();
    if (!exportJob) target.classList.add('is-dragging');
  };
  target.ondragleave = () => target.classList.remove('is-dragging');
  target.ondrop = event => {
    event.preventDefault();
    target.classList.remove('is-dragging');
    void loadImage(i, event.dataTransfer.files[0]);
  };
  byId('crop' + i).onclick = () => {
    cropIndex = i;
    const side = sides[i];
    cropSuggestion = guessCrop(side.image);
    byId('auto-crop').disabled = !cropSuggestion;
    byId('suggest-message').textContent = cropSuggestion
      ? 'A possible card edge was found. Review the selection before applying.'
      : 'No confident edge found. Use the sliders to trim by hand.';
    byId('crop-dialog').returnValue = '';
    setCrop(side.crop);
    byId('crop-dialog').showModal();
  };
}
for (const field of cropFields) field.oninput = () => {
  drawCrop();
  for (const slider of cropFields) byId(slider.id + '-value').value = Math.round(+slider.value) + '%';
};
byId('full-image').onclick = () => setCrop(fullCrop);
byId('auto-crop').onclick = () => { if (cropSuggestion) setCrop(cropSuggestion); };
byId('crop-dialog').onclose = () => {
  if (byId('crop-dialog').returnValue !== 'apply') return;
  sides[cropIndex].crop = readCrop();
  selectSide(cropIndex);
  syncArtwork();
};

byId('play').onclick = () => play(!running);
byId('show-front').onclick = () => selectSide(0);
byId('show-back').onclick = () => selectSide(1);
byId('scrub').oninput = () => {
  play(false);
  time = +byId('scrub').value / 1000 * settings.duration;
  paintPreview();
};
byId('swap').onclick = () => { sides.reverse(); syncArtwork(); };
byId('demo').onclick = () => {
  clearSides();
  sample.forEach((image, i) => {
    sides[i] = { image, name: i ? 'Sample back' : 'Sample front', crop: fullCrop, isSample: true };
  });
  time = 0;
  syncArtwork();
  play(!reduceMotion.matches);
};
byId('reset').onclick = () => {
  clearSides();
  for (const [key, value] of Object.entries(defaults)) byId(key).value = value;
  byId('shadow').checked = false;
  time = 0;
  applySettings();
  syncArtwork();
  play(!reduceMotion.matches);
};
for (const key of [...Object.keys(defaults), 'shadow']) byId(key).oninput = applySettings;
reduceMotion.addEventListener('change', event => { if (event.matches) play(false); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    stopFrame();
    if (exportJob?.kind === 'video') exportJob.controller.abort();
  } else scheduleFrame();
});
window.addEventListener('pagehide', event => {
  if (!event.persisted) {
    clearSides();
    clearOutput();
    exportJob?.controller.abort();
  }
});

async function exportGif(canvas, artwork, opts, signal, update) {
  const { encoder, palette, quantizer } = await import('./gif.mjs');
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const transparent = opts.background === 'transparent';
  const colors = palette(artwork, transparent ? '#000000' : opts.background);
  const quantize = quantizer(colors, transparent);
  const writer = encoder(width, height, colors, transparent);
  const frames = Math.min(Math.round(opts.duration * 25), Math.floor(36_152_320 / (width * height)));
  let lastAngle;
  let pixels;
  let delay = 0;
  for (let i = 0; i < frames; i++) {
    signal.throwIfAborted();
    const t = i * opts.duration / frames;
    const angle = angleAt(t, opts);
    if (angle !== lastAngle) {
      if (pixels) writer.frame(pixels, delay);
      paint(ctx, width, height, t, artwork, opts);
      pixels = quantize(ctx.getImageData(0, 0, width, height).data);
      lastAngle = angle;
      delay = 0;
    }
    delay += Math.round((i + 1) * opts.duration * 100 / frames) - Math.round(t * 100);
    update(i / frames);
    if (i % 2 === 0) await new Promise(resolve => setTimeout(resolve, 0));
  }
  writer.frame(pixels, delay);
  return writer.finish();
}

async function exportFile(kind) {
  if (exportJob || !sides.every(Boolean)) return;
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = dimensions(kind === 'gif' ? settings.resolution : 1080);
  const type = kind === 'gif' ? { label: 'GIF', extension: 'gif' } : format;
  const controller = new AbortController();
  exportJob = { kind, controller };
  clearOutput();
  stopFrame();
  updateControls();
  const meter = byId('progress');
  meter.value = 0;
  notify('Preparing ' + type.label + '…');
  const started = performance.now();
  try {
    const update = amount => { meter.value = Math.floor(amount * 100); };
    const blob = kind === 'gif'
      ? await exportGif(canvas, faces, settings, controller.signal, update)
      : await recordVideo(canvas, faces, {...settings, background:settings.background==='transparent'?'#ffffff':settings.background}, format, controller.signal, update);
    controller.signal.throwIfAborted();
    const name = 'business-card-animation.' + type.extension;
    output = { url: URL.createObjectURL(blob), file: new File([blob], name, { type: blob.type }) };
    byId('save').href = output.url;
    byId('save').download = name;
    byId('save').textContent = 'Download ' + type.label;
    byId('share').hidden = !(navigator.share && navigator.canShare?.({ files: [output.file] }));
    const media=byId(kind==='gif'?'result-image':'result-video');media.src=output.url;media.hidden=false;
    byId('result-info').textContent=type.label+' · '+canvas.width+' × '+canvas.height+' · '+(blob.size/1024/1024).toFixed(2)+' MB';
    byId('output').hidden = false;
    notify(type.label + ' ready · ' + canvas.width + ' × ' + canvas.height +
      ' · ' + (blob.size / 1024 / 1024).toFixed(2) + ' MB · ' + ((performance.now() - started) / 1000).toFixed(1) + ' s');
    byId('save').focus({ preventScroll: true });
    byId('output').scrollIntoView({block:'nearest',behavior:'instant'});
  } catch (error) {
    if (controller.signal.aborted) notify('Export cancelled.');
    else notify(type.label + ' export failed. ' +
      (kind === 'gif' ? 'Try a shorter loop or the smaller GIF size.' : 'Try GIF or a different browser.'), true);
  } finally {
    exportJob = null;
    updateControls();
    scheduleFrame();
  }
}

byId('gif-export').onclick = () => void exportFile('gif');
byId('video-export').onclick = () => void exportFile('video');
byId('cancel').onclick = () => exportJob?.controller.abort();
byId('share').onclick = async () => {
  if (!output) return;
  try {
    await navigator.share({ files: [output.file] });
  } catch (error) {
    if (error.name !== 'AbortError') notify('Share unavailable. Download the file and attach it manually.', true);
  }
};
async function copy(value, message) {
  try {
    await navigator.clipboard.writeText(value);
    notify(message);
  } catch {
    notify('Clipboard unavailable. Download your file or copy the tool URL from the address bar.', true);
  }
}
const toolUrl = 'https://shivammahajan.com/linkedin-business-card-animation/';
// Only explicit, validated appearance settings are shared; never files, filenames, or crop data.
function settingsLink(){
  const params=new URLSearchParams();
  for(const key of Object.keys(defaults)) if(byId(key).value!==defaults[key])params.set(key,byId(key).value);
  if(byId('shadow').checked)params.set('shadow','1');
  return toolUrl+'#settings='+params.toString();
}
function restoreSharedSettings(){
  if(!location.hash.startsWith('#settings='))return;
  const params=new URLSearchParams(location.hash.slice(10));
  for(const key of Object.keys(defaults)){
    const value=params.get(key),input=byId(key);
    if(value===null)continue;
    if(input.tagName==='SELECT'){if([...input.options].some(option=>option.value===value))input.value=value;}
    else if(input.type==='range'){const n=Number(value);if(Number.isFinite(n)&&n>=+input.min&&n<=+input.max)input.value=String(n);}
  }
  byId('shadow').checked=params.get('shadow')==='1';
}
for(const button of document.querySelectorAll('[data-preset]'))button.onclick=()=>{
  if(exportJob)return;
  const preset=button.dataset.preset;byId('layout').value=preset;
  byId('background').value=preset==='card'?'transparent':'#ffffff';
  byId('size').value=preset==='card'?'96':'88';
  applySettings();
};
function openShare(withSettings){
  const url=withSettings?settingsLink():toolUrl;
  byId('share-url').value=url;
  byId('share-heading').textContent=withSettings?'Share these settings':'Share the animator';
  byId('share-description').textContent=withSettings?'The link restores your animation settings. Photos and crop selections are not included.':'Share the free tool. No images or personal data are included.';
  byId('share-status').textContent='';
  byId('native-share').hidden=!(navigator.share&&(!navigator.canShare||navigator.canShare({url})));
  byId('share-dialog').showModal();
}
byId('share-tool').onclick=()=>openShare(false);
byId('share-settings').onclick=()=>openShare(true);
byId('close-share').onclick=()=>byId('share-dialog').close();
byId('copy-share').onclick=async()=>{
  try{await navigator.clipboard.writeText(byId('share-url').value);byId('share-status').textContent='Link copied.';}
  catch{byId('share-url').focus();byId('share-url').select();byId('share-status').textContent='Select and copy this link.';}
};
byId('native-share').onclick=async()=>{
  try{await navigator.share({title:'LinkedIn Business Card Animator',url:byId('share-url').value});}
  catch(error){if(error.name!=='AbortError')byId('share-status').textContent='Sharing unavailable. Copy the link instead.';}
};
byId('cover-download').onclick=()=>{
  if(exportJob||!sides.every(Boolean))return;
  const c=document.createElement('canvas');[c.width,c.height]=dimensions(1080);
  paint(c.getContext('2d'),c.width,c.height,0,faces,{...settings,startingSide:0});
  c.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='business-card-cover.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);},'image/png');
};
byId('copy-link').onclick = () => void copy(toolUrl, 'Tool link copied.');
byId('copy-caption').onclick = () => void copy('Here are both sides of my LinkedIn business card. I used two screenshots to make this loop.\n' + toolUrl, 'Caption copied.');

if (format) {
  byId('video-export').textContent = 'Export ' + format.label;
  byId('format-note').textContent = format.extension === 'mp4'
    ? 'MP4 uses white when transparency is selected. GIF keeps transparency. Keep the tab open during export.'
    : 'WebM uses white when transparency is selected. GIF keeps transparency.';
} else {
  byId('video-export').hidden = true;
  byId('gif-export').classList.add('primary');
  byId('format-note').textContent = 'Video recording is unavailable here. GIF export is available.';
}
restoreSharedSettings();
applySettings();
play(running);
void loadOwnerSample();
