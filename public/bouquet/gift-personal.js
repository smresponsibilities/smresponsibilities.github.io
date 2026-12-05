// All photo conversion is local. Only a bounded JPEG thumbnail enters a gift snapshot.
export const PHOTO_LIMIT=12000,INK_LIMIT=600;
export const giftLanguages=Object.freeze({
 en:{title:'A bouquet for you',to:'A bouquet for ',open:'Open your bouquet',from:'From ',edit:'Make your own version',play:'Play chime',stop:'Stop chime'},
 hi:{title:'आपके लिए एक गुलदस्ता',to:'के लिए गुलदस्ता: ',open:'अपना गुलदस्ता खोलें',from:'की ओर से: ',edit:'अपना गुलदस्ता बनाएं',play:'संगीत चलाएं',stop:'संगीत रोकें'},
 es:{title:'Un ramo para ti',to:'Un ramo para ',open:'Abre tu ramo',from:'De ',edit:'Crea tu propia versión',play:'Reproducir música',stop:'Detener música'},
 ja:{title:'あなたへの花束',to:'花束を贈ります：',open:'花束を開く',from:'贈り主：',edit:'自分の花束を作る',play:'音楽を再生',stop:'音楽を停止'}
});
export function photoBytes(photo){
 if(!photo||typeof photo!=='object'||Array.isArray(photo)||Object.keys(photo).some(k=>!['mime','data'].includes(k))||photo.mime!=='image/jpeg'||typeof photo.data!=='string'||photo.data.length>Math.ceil(PHOTO_LIMIT/3)*4||photo.data.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(photo.data))throw Error('Invalid gift photo');
 const bytes=Uint8Array.from(atob(photo.data),c=>c.charCodeAt(0));
 if(bytes.length<16||bytes.length>PHOTO_LIMIT||bytes[0]!==255||bytes[1]!==216||bytes[2]!==255||bytes.at(-2)!==255||bytes.at(-1)!==217)throw Error('Invalid JPEG photo');
 return bytes;
}
export function photoUrl(photo){return URL.createObjectURL(new Blob([photoBytes(photo)],{type:'image/jpeg'}));}
export async function compactPhoto(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5*1024*1024)throw Error('Choose a JPEG, PNG or WebP photo under 5 MB.');
 const url=URL.createObjectURL(file);try{
  const image=new Image();image.src=url;await image.decode();
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>40000000)throw Error('Photo dimensions are too large.');
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');if(!ctx)throw Error('Photo conversion unavailable.');
  for(const max of [320,256,192,144,112]){
   const ratio=Math.min(1,max/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
   for(const quality of [.78,.58,.38]){const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));if(blob&&blob.size<=PHOTO_LIMIT){let binary='';for(const b of new Uint8Array(await blob.arrayBuffer()))binary+=String.fromCharCode(b);const result={mime:'image/jpeg',data:btoa(binary)};photoBytes(result);return result;}}
  }
  throw Error('Photo could not fit the private link limit.');
 }finally{URL.revokeObjectURL(url);}
}
export function validateInk(ink){
 if(!Array.isArray(ink)||ink.length>80)throw Error('Invalid handwritten note');
 let total=0;for(const stroke of ink){if(!Array.isArray(stroke)||stroke.length<2||stroke.length%2||stroke.some((v,i)=>!Number.isInteger(v)||v<0||v>(i%2?400:1000)))throw Error('Invalid handwritten stroke');total+=stroke.length/2;if(total>INK_LIMIT)throw Error('Handwritten note too detailed');}
 return ink;
}
export function inkPath(stroke){return stroke.length===2?'M'+stroke[0]+' '+stroke[1]+'l.1 .1':stroke.reduce((out,v,i)=>i%2?out+v:out+(i?'L':'M')+v+' ','');}
export function drawInk(svg,ink,active=null){const ns='http://www.w3.org/2000/svg';svg.replaceChildren(...[...ink,...(active?.length?[active]:[])].map(stroke=>{const path=document.createElementNS(ns,'path');path.setAttribute('d',inkPath(stroke));path.setAttribute('fill','none');path.setAttribute('stroke','#594331');path.setAttribute('stroke-width','7');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');return path;}));}
