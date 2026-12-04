// Client-side bouquet exports. No uploads or remote encoding services.
const WIDTH = 480, HEIGHT = 600, DURATION = 4;
const $ = id => document.getElementById(id);
const svg = $('bouquet'), status = $('export-status');
const buttons = Array.from(document.querySelectorAll('[data-export]'));
let busy = false;
function mp4Type() {
  if (!globalThis.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) return '';
  return ['video/mp4;codecs=avc1.42001f', 'video/mp4'].find(type => MediaRecorder.isTypeSupported(type)) || '';
}
function updateButtons() {
  const ready = svg.querySelector('#blooms').childElementCount || document.querySelector('#kind button');
  for (const button of buttons) {
    const unsupported = button.dataset.export === 'mp4' && !mp4Type();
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
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], {type:'image/svg+xml;charset=utf-8'}));
  try { return {image: await imageFrom(url), bgStart:clone.dataset.bgStart, bgEnd:clone.dataset.bgEnd}; }
  finally { URL.revokeObjectURL(url); }
}
function makeCanvas(width) {
  const canvas = document.createElement('canvas');
  canvas.width = width; canvas.height = width * HEIGHT / WIDTH;
  return canvas;
}
function painter(canvas, source) {
  const ctx = canvas.getContext('2d', {alpha:false, willReadFrequently:true});
  if (!ctx) throw new Error('Canvas is unavailable.');
  const base = makeCanvas(canvas.width);
  const bg = base.getContext('2d', {alpha:false});
  const w = base.width, h = base.height, image = source.image;
  {
    const gradient = bg.createRadialGradient(w*.5,h*.34,0,w*.5,h*.34,h*.7);
    gradient.addColorStop(0,source.bgStart || '#354738'); gradient.addColorStop(1,source.bgEnd || '#101c25');
    bg.fillStyle = gradient;
  }
  bg.fillRect(0,0,w,h);
  const fit = Math.min(w/image.naturalWidth,h/image.naturalHeight);
  const iw = image.naturalWidth*fit, ih = image.naturalHeight*fit;
  bg.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);
  return (phase, animate = true) => {
    ctx.drawImage(base,0,0);
    if (!animate) return;
    // Export-only ambient motion, looped independently of the live CSS animation.
    ctx.save();
    ctx.scale(w/WIDTH,h/HEIGHT);
    for(let i=0;i<14;i++){
      const t = phase*Math.PI*2 + i*2.399;
      const x = 22+(i*137%436)+12*Math.sin(t), y=26+(i*97%548)+9*Math.cos(t);
      const glow = .15+.75*(.5+.5*Math.sin(t*2));
      ctx.globalAlpha=glow;
      ctx.fillStyle='#fff4b0';
      ctx.beginPath(); ctx.arc(x,y,1.3+(i%3)*.5,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha=glow*.65; ctx.strokeStyle=ctx.fillStyle;
      ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke();
    }
    for(let i=0;i<7;i++){
      const p=(phase+i/7)%1, x=35+i*68+13*Math.sin(p*2*Math.PI+i), y=-18+p*(HEIGHT+36);
      ctx.save();ctx.translate(x,y);ctx.rotate(p*2*Math.PI+i);
      ctx.globalAlpha=.55*Math.sin(Math.PI*p);ctx.fillStyle='#f5dce2';
      ctx.beginPath();ctx.ellipse(0,0,5,2.6,0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
    ctx.restore();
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
  const canvas=makeCanvas(480),draw=painter(canvas,source),ctx=canvas.getContext('2d');
  draw(0,false);
  const palette=gifPalette(ctx.getImageData(0,0,canvas.width,canvas.height).data);
  const frames=50, gif=gifEncoder(canvas.width,canvas.height,8,palette);
  for(let i=0;i<frames;i++){
    draw(i/frames);
    gif.frame(ctx.getImageData(0,0,canvas.width,canvas.height).data);
    if(i%5===0){status.textContent='Creating GIF: '+Math.round(i/frames*100)+'%';await sleep(0);}
  }
  return gif.finish();
}
async function encodeMp4(source) {
  const type=mp4Type();
  if(!type)throw new Error('MP4 recording is unavailable in this browser.');
  const canvas=makeCanvas(720),draw=painter(canvas,source);
  draw(0);
  const stream=canvas.captureStream(24);
  let recorder;
  try {
    recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:3500000});
    const chunks=[];
    const result=new Promise((resolve,reject)=>{
      recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      recorder.onstop=()=>chunks.length?resolve(new Blob(chunks,{type:'video/mp4'})):reject(new Error('No video frames recorded.'));
      recorder.onerror=e=>reject(e.error || new Error('Video encoding failed.'));
    });
    // Register rejection handler immediately while frames are being rendered.
    result.catch(()=>{});
    recorder.start();
    const start=performance.now();
    while(performance.now()-start<DURATION*1000 && recorder.state==='recording'){
      if(document.hidden)throw new Error('Keep this tab visible while recording MP4.');
      const elapsed=performance.now()-start;
      draw(elapsed/(DURATION*1000));
      status.textContent='Recording MP4: '+Math.floor(elapsed/(DURATION*10))+'%';
      await sleep(1000/24);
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
async function exportBouquet(format){
  if(busy)return;
  busy=true;updateButtons();
  const name=$('wrap').value;
  try{
    status.textContent='Preparing bouquet…';
    const source=await snapshot();let blob;
    if(format==='png'){
      const canvas=makeCanvas(960);painter(canvas,source)(0,false);
      blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG encoding failed.')),'image/png'));
    }else if(format==='gif')blob=await encodeGif(source);
    else if(format==='mp4')blob=await encodeMp4(source);
    else throw new Error('Unknown export format.');
    download(blob,'bouquet-'+name+'.'+format);
    status.textContent=format.toUpperCase()+' ready. Check your downloads.';
  }catch(error){status.textContent=error.message || 'Export failed. Try again.';console.error(error);}
  finally{busy=false;updateButtons();}
}
buttons.forEach(button=>button.addEventListener('click',()=>void exportBouquet(button.dataset.export)));
if(!mp4Type())$('mp4-note').hidden=false;
updateButtons();
export {gifEncoder};
