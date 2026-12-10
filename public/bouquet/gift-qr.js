import qrcode from './vendor/qrcode.mjs';
const LIMIT=100000;
export async function compactDesign(data){
 if(!globalThis.CompressionStream)throw Error('This browser cannot create compact QR links.');
 const raw=new TextEncoder().encode(JSON.stringify(data));if(raw.length>LIMIT)throw Error('Design too large');
 const zipped=new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
 let str='';for(const v of zipped)str+=String.fromCharCode(v);
 return btoa(str).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
export async function expandDesign(encoded){
 if(!globalThis.DecompressionStream||encoded.length>30000||!/^[A-Za-z0-9_-]+$/.test(encoded))throw Error('Invalid compact link');
 const binary=atob(encoded.replaceAll('-','+').replaceAll('_','/'));
 const reader=new Blob([Uint8Array.from(binary,ch=>ch.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
 let size=0,parts=[];try{while(true){const {value,done}=await reader.read();if(done)break;size+=value.length;if(size>LIMIT){await reader.cancel();throw Error('Expanded design too large');}parts.push(value);}}finally{reader.releaseLock();}
 return JSON.parse(await new Blob(parts).text());
}
export function qrSvg(url){
 if(typeof url!=='string'||new TextEncoder().encode(url).length>2950)throw Error('This design is too detailed for a single QR code. Copy the gift link instead.');
 const qr=qrcode(0,'L');qr.addData(url,'Byte');try{qr.make();}catch{throw Error('This design is too detailed for a single QR code. Copy the gift link instead.');}
 const n=qr.getModuleCount(),paths=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))paths.push('M'+(x+4)+' '+(y+4)+'h1v1h-1z');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+(n+8)+' '+(n+8)+'" width="512" height="512" shape-rendering="crispEdges" role="img" aria-label="QR code for gift link"><rect width="100%" height="100%" fill="white"/><path fill="black" d="'+paths.join('')+'"/></svg>';
}
