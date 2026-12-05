import {normalizeConfig,renderLivingScene} from './living-scene.js?v=47';
import {muxAvcMp4,frameTimestamp} from './mp4-mux.js?v=1';
import {REVEAL_SECONDS,paintReveal} from './reveal-export.js?v=5';
import {giftLanguages} from './gift-personal.js?v=1';
// Client-side bouquet exports. No uploads or remote encoding services.
const WIDTH = 480, HEIGHT = 600;
const $ = id => document.getElementById(id);
const svg = $('bouquet'), status = $('export-status');
const buttons = Array.from(document.querySelectorAll('[data-export]'));
let busy = false, prepared=null, offlineSupported=false;
const avcConfig={codec:'avc1.42001f',width:720,height:900,framerate:24,bitrate:3500000,latencyMode:'realtime',avc:{format:'avc'}};
const outputSize=(width,aspect)=>aspect==='story'?[width===960?1080:width===480?450:720,width===960?1920:width===480?800:1280]:aspect==='square'?[width,width]:[width,width*HEIGHT/WIDTH];
async function probeOffline(){try{offlineSupported=!!(globalThis.VideoEncoder&&globalThis.VideoFrame&&(await VideoEncoder.isConfigSupported(avcConfig)).supported);}catch{offlineSupported=false;}updateButtons();$('mp4-note').hidden=offlineSupported||!!mp4Type();}
function mp4Type() {
  if (!globalThis.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return '';
  return ['video/mp4;codecs=avc1.42001f', 'video/mp4'].find(type => MediaRecorder.isTypeSupported(type)) || '';
}
function updateButtons() {
  const ready = svg.querySelector('#blooms').childElementCount || document.querySelector('#kind button');
  for (const button of buttons) {
    const unsupported = button.dataset.export.endsWith('mp4') && !offlineSupported && !mp4Type();
    button.disabled = busy || !ready || unsupported;
    button.title = unsupported ? 'This browser cannot record MP4; try a current Safari or Chrome.' : '';
  }
}
function imageFrom(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Image could not be loaded.'));
    image.src = src;
  });
}
new MutationObserver(updateButtons).observe(svg.querySelector('#blooms'), {childList: true});
new MutationObserver(updateButtons).observe($('kind'), {childList: true});
async function snapshot() {
  const clone = svg.cloneNode(true);
  clone.setAttribute('width', WIDTH);
  clone.setAttribute('height', HEIGHT);
  clone.removeAttribute('class');
  clone.querySelectorAll('.quick-selected').forEach(n=>n.classList.remove('quick-selected'));
  clone.querySelectorAll('.bloom > [stroke-dasharray]').forEach(node => node.remove());
  clone.querySelector('#hover-glow')?.remove();
  const selectors = '.mesh-threads, .mesh-threads path, .glimmer-light, .material-glint, .firefly, .firefly-pulse';
  const originals = svg.querySelectorAll(selectors);
  const copies = clone.querySelectorAll(selectors);
  originals.forEach((node, i) => {
    const style = getComputedStyle(node), target = copies[i];
    for (const property of ['fill','stroke','stroke-width','stroke-linecap','stroke-dasharray','stroke-dashoffset','opacity','transform','mix-blend-mode']) {
      // Only copy CSS transform on the animated firefly group; other transforms are SVG attributes.
      if (property === 'transform' && !node.classList.contains('firefly')) continue;
      target.style.setProperty(property, style.getPropertyValue(property));
    }
  });
  const config=normalizeConfig(JSON.parse(svg.dataset.livingConfig||'{}'));
  const aspect=$('export-aspect').value;
  return {clone,config,aspect,phase:Number(svg.dataset.livingPhase)||0,duration:config.duration/config.playback};
}
function makeCanvas(width,aspect='portrait') {
  const canvas = document.createElement('canvas');
  [canvas.width,canvas.height]=outputSize(width,aspect);
  return canvas;
}
function setOutputView(clone,aspect,width,height,transparent=false){
 clone.setAttribute('width',width);clone.setAttribute('height',height);
 const w=aspect==='square'?600:480,h=aspect==='story'?480*16/9:600,x=(480-w)/2,y=(600-h)/2;clone.setAttribute('viewBox',[x,y,w,h].join(' '));
 clone.querySelector('#export-padding')?.remove();if(!transparent&&aspect!=='portrait'){const rect=document.createElementNS(clone.namespaceURI,'rect');for(const [k,v] of Object.entries({id:'export-padding',x,y,width:w,height:h,fill:clone.dataset.bgEnd||'#101c25'}))rect.setAttribute(k,v);clone.insertBefore(rect,clone.querySelector('#living-background'));}
}
function makeVideoCanvas(source){if(!source.hd)return makeCanvas(720,source.aspect);const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=source.aspect==='story'?1920:source.aspect==='square'?1080:1350;return canvas;}
function painter(canvas, source, transparent=false) {
  setOutputView(source.clone,source.aspect,canvas.width,canvas.height,transparent);
  const ctx = canvas.getContext('2d', {alpha:transparent, willReadFrequently:true});
  if (!ctx) throw new Error('Canvas is unavailable.');
  const serializer=new XMLSerializer();
  return async phase=>{
    renderLivingScene(source.clone,phase,source.config);
    if(transparent){for(const id of ['living-background','living-atmosphere'])source.clone.querySelector('#'+id)?.setAttribute('display','none');}
    const url=URL.createObjectURL(new Blob([serializer.serializeToString(source.clone)],{type:'image/svg+xml;charset=utf-8'}));
    try{
      const image=await imageFrom(url);
      if(transparent)ctx.clearRect(0,0,canvas.width,canvas.height);
      else{ctx.fillStyle=source.clone.dataset.bgEnd||'#101c25';ctx.fillRect(0,0,canvas.width,canvas.height);}
      ctx.drawImage(image,0,0,canvas.width,canvas.height);if(source.reveal)await paintReveal(ctx,canvas,phase,source.reveal,imageFrom);
    }finally{URL.revokeObjectURL(url);}
  };
}

// Stable adaptive global palette; reserve exact dark-gradient shades before quantizing artwork.
function gifPalette(rgba) {
  const bins=new Map();
  for(let i=0;i<rgba.length;i+=4){const r=rgba[i],g=rgba[i+1],b=rgba[i+2],k=(r>>2)*4096+(g>>2)*64+(b>>2);let v=bins.get(k);if(!v)bins.set(k,v=[0,0,0,0]);v[0]+=r;v[1]+=g;v[2]+=b;v[3]++;}
  const points=Array.from(bins.values(),v=>[v[0]/v[3],v[1]/v[3],v[2]/v[3],v[3]]);
  const box=p=>{const lo=[255,255,255],hi=[0,0,0];let n=0;for(const v of p){n+=v[3];for(let c=0;c<3;c++){lo[c]=Math.min(lo[c],v[c]);hi[c]=Math.max(hi[c],v[c]);}}const ranges=hi.map((v,c)=>v-lo[c]),axis=ranges.indexOf(Math.max(...ranges));return {p,axis,score:ranges[axis]*Math.sqrt(n),n};};
  const boxes=[box(points)];while(boxes.length<252){let j=-1;for(let i=0;i<boxes.length;i++)if(boxes[i].p.length>1&&(j<0||boxes[i].score>boxes[j].score))j=i;if(j<0)break;const {p,axis,n}=boxes[j];p.sort((a,b)=>a[axis]-b[axis]);let k=0,sum=0;while(k<p.length-1&&sum<n/2)sum+=p[k++][3];k=Math.max(1,k);boxes.splice(j,1,box(p.slice(0,k)),box(p.slice(k)));}
  const palette=boxes.map(({p,n})=>[0,1,2].map(c=>Math.round(p.reduce((sum,v)=>sum+v[c]*v[3],0)/n)));palette.push([255,244,176],[245,220,226],[255,255,255],[0,0,0]);while(palette.length<256)palette.push(palette[0]);return palette;
}
// GIF89a global palette; dictionary resets before 10-bit codes.
function gifEncoder(w,h,delay,palette) {
  const cache=new Map();
  const index=(r,g,b)=>{const key=(r<<16)|(g<<8)|b;let best=cache.get(key);if(best!==undefined)return best;let distance=Infinity;for(let j=0;j<palette.length;j++){const p=palette[j],d=2*(r-p[0])**2+4*(g-p[1])**2+3*(b-p[2])**2;if(d<distance){distance=d;best=j;if(!d)break;}}if(cache.size<262144)cache.set(key,best);return best;};
  const bytes = [], word = n => {bytes.push(n&255,(n>>8)&255);};
  bytes.push(...Array.from('GIF89a',c=>c.charCodeAt(0)));word(w);word(h);bytes.push(0xf7,0,0);
  for(const color of palette)bytes.push(...color);
  bytes.push(0x21,0xff,11,...Array.from('NETSCAPE2.0',c=>c.charCodeAt(0)),3,1,0,0,0);
  function frame(rgba) {
    bytes.push(0x21,0xf9,4,4);word(delay);bytes.push(0,0,0x2c);word(0);word(0);word(w);word(h);bytes.push(0,8);
    const packed=[];let bits=0, buffer=0;
    const emit=code=>{buffer|=code<<bits;bits+=9;while(bits>=8){packed.push(buffer&255);buffer>>>=8;bits-=8;}};
    let dict=new Map(), next=258, prefix=-1;emit(256);
    for(let i=0;i<rgba.length;i+=4){
      const pixel=index(rgba[i],rgba[i+1],rgba[i+2]);
      if(prefix<0){prefix=pixel;continue;}
      const key=prefix*256+pixel, found=dict.get(key);
      if(found!==undefined){prefix=found;continue;}
      emit(prefix);
      if(next<510)dict.set(key,next++);
      else {emit(256);dict=new Map();next=258;}
      prefix=pixel;
    }
    if(prefix>=0)emit(prefix);emit(257);if(bits)packed.push(buffer&255);
    for(let i=0;i<packed.length;i+=255){const block=packed.slice(i,i+255);bytes.push(block.length,...block);}
    bytes.push(0);
  }
  return {frame,finish(){bytes.push(0x3b);return new Blob([Uint8Array.from(bytes)],{type:'image/gif'});}};
}
const sleep = ms => new Promise(resolve=>setTimeout(resolve,ms));
async function encodeGif(source){
  const canvas=makeCanvas(480,source.aspect),draw=painter(canvas,source),ctx=canvas.getContext('2d');
  // One adaptive global palette sampled from four actual scene frames, never per-frame palettes.
  const bytes=canvas.width*canvas.height*4,samples=new Uint8Array(bytes*4);
  for(let i=0;i<4;i++){await draw(i/4);samples.set(ctx.getImageData(0,0,canvas.width,canvas.height).data,i*bytes);}
  const palette=gifPalette(samples);
  const frames=Math.max(1,Math.round(source.duration*12.5)), gif=gifEncoder(canvas.width,canvas.height,8,palette);
  for(let i=0;i<frames;i++){
    await draw(i/frames);
    gif.frame(ctx.getImageData(0,0,canvas.width,canvas.height).data);
    if(i%5===0){status.textContent='Creating GIF: '+Math.round(i/frames*100)+'%';await sleep(0);}
  }
  return gif.finish();
}
async function encodeOfflineMp4(source){
 const canvas=makeVideoCanvas(source),draw=painter(canvas,source),frames=Math.max(1,Math.round(source.duration*24));
 const samples=[];let description=null,failure=null,total=0;
 const encoder=new VideoEncoder({output(chunk,meta){
  try{
   const value=meta?.decoderConfig?.description;
   if(value){const next=value instanceof ArrayBuffer?new Uint8Array(value):new Uint8Array(value.buffer,value.byteOffset,value.byteLength);if(description&&(description.length!==next.length||description.some((x,i)=>x!==next[i])))throw Error('AVC configuration changed');description=next.slice();}
   const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);total+=data.length;if(total>128*1024*1024)throw Error('Video exceeds 128 MB');
   samples.push({data,timestamp:chunk.timestamp,key:chunk.type==='key'});
  }catch(e){failure=e;}
 },error(e){failure=e;}});
 try{
  const config={...avcConfig,...(source.hd?{codec:'avc1.420028',bitrate:6000000}:{}),width:canvas.width,height:canvas.height};if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('This output shape is unavailable for offline AVC');encoder.configure(config);
  for(let i=0;i<frames;i++){
   if(failure)throw failure;
   if(document.hidden)throw Error('Keep this tab visible while encoding MP4.');
   await draw(i/frames);
   const timestamp=frameTimestamp(i),frame=new VideoFrame(canvas,{timestamp,duration:frameTimestamp(i+1)-timestamp});
   try{encoder.encode(frame,{keyFrame:i%48===0});}finally{frame.close();}
   if(encoder.encodeQueueSize>=5)await encoder.flush();
   if(i%8===0){status.textContent='Encoding 24 FPS MP4: '+Math.floor(i/frames*100)+'%';await sleep(0);}
  }
  await encoder.flush();if(failure)throw failure;if(samples.length!==frames)throw Error('Encoder dropped frames');
  return muxAvcMp4({width:canvas.width,height:canvas.height,samples,description});
 }finally{if(encoder.state!=='closed')encoder.close();}
}
async function encodeMp4(source) {
  const type=mp4Type();
  if(!type)throw new Error('MP4 recording is unavailable in this browser.');
  const canvas=makeVideoCanvas(source),draw=painter(canvas,source);
  await draw(0);
  const stream=canvas.captureStream(24);
  let recorder;
  try {
    recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:source.hd?6000000:3500000});
    const chunks=[];
    const result=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>chunks.length?resolve(new Blob(chunks,{type:'video/mp4'})):reject(new Error('No video frames recorded.'));
      recorder.onerror=e=>reject(e.error || new Error('Video encoding failed.'));
    });
    // Register rejection handler immediately while frames are being rendered.
    result.catch(()=>{});
    recorder.start();
    const start=performance.now(), framePeriod=1000/24;
    while(performance.now()-start<source.duration*1000 && recorder.state==='recording'){
      if(document.hidden)throw new Error('Keep this tab visible while recording MP4.');
      const elapsed=performance.now()-start;
      await draw(elapsed/(source.duration*1000));
      status.textContent='Recording MP4: '+Math.min(99,Math.floor(elapsed/(source.duration*10)))+'%';
      // Absolute frame boundaries avoid adding render latency to every frame period.
      // Missed deadlines are skipped; MediaRecorder remains a real-time encoder.
      const next=start+(Math.floor((performance.now()-start)/framePeriod)+1)*framePeriod;
      await sleep(Math.max(0,Math.min(next,start+source.duration*1000)-performance.now()));
    }
    if(recorder.state==='recording')recorder.stop();
    const blob=await result;
    const signature=new Uint8Array(await blob.slice(4,8).arrayBuffer());
    if(String.fromCharCode(...signature)!=='ftyp')throw new Error('The browser did not return an MP4 container.');
    return blob;
  } finally {
    if(recorder?.state==='recording')recorder.stop();
    stream.getTracks().forEach(track=>track.stop());
  }
}
function download(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function clearPrepared(){if(prepared)URL.revokeObjectURL(prepared.url);prepared=null;$('prepared-asset').hidden=true;$('prepared-download').removeAttribute('href');$('prepared-share').hidden=true;}
function prepareAsset(blob,name){
 clearPrepared();const file=new File([blob],name,{type:blob.type}),url=URL.createObjectURL(blob);prepared={file,url};
 $('prepared-name').textContent=name+' · '+(blob.size/1024/1024).toFixed(2)+' MB';
 const link=$('prepared-download');link.href=url;link.download=name;
 let shareable=false;try{shareable=typeof navigator.share==='function'&&typeof navigator.canShare==='function'&&navigator.canShare({files:[file]});}catch{}
 $('prepared-share').hidden=!shareable;$('prepared-asset').hidden=false;
}
$('prepared-clear').addEventListener('click',clearPrepared);
$('prepared-share').addEventListener('click',async()=>{if(!prepared)return;try{await navigator.share({files:[prepared.file],title:'A bouquet for you'});}catch(e){if(e.name!=='AbortError')status.textContent='File sharing unavailable. Use Download again.';}});
window.addEventListener('pagehide',e=>{if(!e.persisted)clearPrepared();});
async function exportBouquet(format){
  if(busy)return;
  busy=true;updateButtons();
  const name=$('wrap').value;
  try{
    status.textContent='Preparing bouquet…';
    const source=await snapshot();let blob,mode='';const reveal=format.startsWith('reveal-');if(reveal){format=format.slice(7);const words=giftLanguages[$('gift-language').value]||giftLanguages.en;source.duration=REVEAL_SECONDS;source.hd=format==='mp4'&&$('reveal-resolution').value==='hd';const photoSources=$('reveal-photos').checked?[$('photo-preview'),...$('photo-album-preview').querySelectorAll('img')].filter(img=>img?.getAttribute('src')?.startsWith('blob:')).map(img=>img.src):[];const photos=await Promise.all(photoSources.slice(0,3).map(imageFrom));source.reveal={style:$('gift-reveal-style').value,photos,recipient:$('gift-recipient').value,sender:$('gift-sender').value,message:$('gift-message').value,letter:$('gift-letter').value,title:words.to,fallback:words.title,from:words.from};}
    if(format==='png'||format==='png-transparent'){
      const canvas=makeCanvas(960,source.aspect);await painter(canvas,source,format==='png-transparent')(source.phase);
      blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG encoding failed.')),'image/png'));
     }else if(format==='svg'){
      renderLivingScene(source.clone,source.phase,source.config);
      const [w,h]=outputSize(480,source.aspect);setOutputView(source.clone,source.aspect,w,h);
      source.clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
      blob=new Blob([new XMLSerializer().serializeToString(source.clone)],{type:'image/svg+xml'});
    }else if(format==='gif')blob=await encodeGif(source);
    else if(format==='mp4'){
      if(offlineSupported){try{blob=await encodeOfflineMp4(source);mode='24fps';}catch(error){if(document.hidden||!mp4Type())throw error;console.warn('Offline AVC unavailable; using real-time recording',error);}}
      if(!blob){blob=await encodeMp4(source);mode='real-time';}
    }
    else throw new Error('Unknown export format.');
    const filename='bouquet-'+(reveal?'reveal-':'')+name+(source.aspect==='portrait'?'':'-'+source.aspect)+(source.hd?'-hd':'')+(format==='png-transparent'?'-transparent.png':'.'+format);prepareAsset(blob,filename);download(blob,filename);
    status.dataset.videoMode=mode;status.textContent=(format==='png-transparent'?'Transparent PNG':format.toUpperCase())+' ready'+(mode==='24fps'?' · 24 FPS':mode==='real-time'?' · real-time recording, variable frame rate':'')+'. Check your downloads.';
  }catch(error){status.textContent=error.message || 'Export failed. Try again.';console.error(error);}
  finally{busy=false;updateButtons();}
}
buttons.forEach(button=>button.addEventListener('click',()=>void exportBouquet(button.dataset.export)));
if(!mp4Type())$('mp4-note').hidden=false;
updateButtons();void probeOffline();
export {gifEncoder};
