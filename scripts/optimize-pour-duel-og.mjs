// Dependency-free indexed PNG encoder for the actual opaque Chromium social card.
// Quantization is restricted to this sharing asset, never the gameplay sprites.
import {inflateSync,deflateSync} from 'node:zlib';
import assert from 'node:assert/strict';

const signature=Buffer.from('89504e470d0a1a0a','hex');
const crcTable=Uint32Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=(i>>>1)^((i&1)?0xedb88320:0);return i>>>0;});
function crc(bytes){let c=0xffffffff;for(const b of bytes)c=(c>>>8)^crcTable[(c^b)&255];return(c^0xffffffff)>>>0;}
function chunk(type,data){const b=Buffer.alloc(data.length+12);b.writeUInt32BE(data.length,0);b.write(type,4,'ascii');data.copy(b,8);b.writeUInt32BE(crc(b.subarray(4,b.length-4)),b.length-4);return b;}
function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
export function decodeSocialPng(input){
 assert.ok(input.subarray(0,8).equals(signature));let width,height,channels,palette,header;const blocks=[];
 for(let i=8;i<input.length;){const n=input.readUInt32BE(i),type=input.toString('ascii',i+4,i+8),data=input.subarray(i+8,i+8+n);assert.ok(i+12+n<=input.length);assert.equal(crc(input.subarray(i+4,i+8+n)),input.readUInt32BE(i+8+n));
  if(type==='IHDR'){header=Buffer.from(data);width=data.readUInt32BE(0);height=data.readUInt32BE(4);assert.equal(data[8],8);assert.equal(data[12],0);assert.ok([2,3,6].includes(data[9]));channels=data[9]===2?3:data[9]===6?4:1;}
  if(type==='PLTE')palette=data;if(type==='IDAT')blocks.push(data);i+=n+12;
 }
 assert.ok(width&&height&&channels);const stride=width*channels,raw=inflateSync(Buffer.concat(blocks));assert.equal(raw.length,height*(stride+1));const pixels=Buffer.alloc(height*stride);
 for(let y=0;y<height;y++)for(let x=0;x<stride;x++){const i=y*stride+x,a=x>=channels?pixels[i-channels]:0,b=y?pixels[i-stride]:0,c=y&&x>=channels?pixels[i-stride-channels]:0,f=raw[y*(stride+1)];assert.ok(f<=4);pixels[i]=(raw[y*(stride+1)+x+1]+(f===0?0:f===1?a:f===2?b:f===3?(a+b)>>1:paeth(a,b,c)))&255;}
 const rgb=Buffer.alloc(width*height*3);
 for(let i=0;i<width*height;i++){const off=i*channels;if(channels===1){const p=pixels[off]*3;assert.ok(palette&&p+2<palette.length);palette.copy(rgb,i*3,p,p+3);}else{if(channels===4)assert.equal(pixels[off+3],255,'Social card must be opaque');pixels.copy(rgb,i*3,off,off+3);}}
 return {width,height,rgb,header};
}
export function optimizeSocialPng(input){
 const {width,height,rgb,header}=decodeSocialPng(input),bins=Array.from({length:32768},()=>[0,0,0,0]);
 const indexOf=(r,g,b)=>((r>>3)<<10)|((g>>3)<<5)|(b>>3);
 for(let i=0;i<rgb.length;i+=3){const r=rgb[i],g=rgb[i+1],b=rgb[i+2],v=bins[indexOf(r,g,b)];v[0]++;v[1]+=r;v[2]+=g;v[3]+=b;}
 const points=bins.flatMap(([n,r,g,b],i)=>n?[{i,n,v:[r/n,g/n,b/n]}]:[]);
 function summarize(p){let n=0,s=[0,0,0],q=[0,0,0];for(const x of p){n+=x.n;for(let j=0;j<3;j++){s[j]+=x.n*x.v[j];q[j]+=x.n*x.v[j]*x.v[j];}}const variance=q.map((v,j)=>v-s[j]*s[j]/n),axis=variance.indexOf(Math.max(...variance));return {p,n,axis,score:p.length>1?variance.reduce((a,b)=>a+b,0):0,center:s.map(x=>x/n)};}
 const boxes=[summarize(points)];while(boxes.length<Math.min(256,points.length)){boxes.sort((a,b)=>b.score-a.score);const box=boxes.shift();box.p.sort((a,b)=>a.v[box.axis]-b.v[box.axis]);let n=0,j=0;while(j<box.p.length-1&&n<box.n/2)n+=box.p[j++].n;boxes.push(summarize(box.p.slice(0,j)),summarize(box.p.slice(j)));}
 let palette=boxes.map(b=>b.center);const assignment=new Uint8Array(32768);
 for(let round=0;round<5;round++){const sums=Array.from({length:palette.length},()=>[0,0,0,0]);for(const p of points){let best=Infinity,k=0;for(let j=0;j<palette.length;j++){const q=palette[j],d=(q[0]-p.v[0])**2+(q[1]-p.v[1])**2+(q[2]-p.v[2])**2;if(d<best){best=d;k=j;}}assignment[p.i]=k;const s=sums[k];s[0]+=p.n;for(let j=0;j<3;j++)s[j+1]+=p.n*p.v[j];}if(round<4)palette=palette.map((p,i)=>sums[i][0]?sums[i].slice(1).map(v=>v/sums[i][0]):p);}
 palette=palette.map(p=>p.map(Math.round));const order=palette.map((p,i)=>({i,p,y:.2126*p[0]+.7152*p[1]+.0722*p[2]})).sort((a,b)=>a.y-b.y),remap=new Uint8Array(256);order.forEach((v,i)=>remap[v.i]=i);palette=order.map(x=>x.p);
 const indexed=Buffer.alloc(height*(width+1));for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*3;indexed[y*(width+1)+x+1]=remap[assignment[indexOf(rgb[i],rgb[i+1],rgb[i+2])]];}
 header[9]=3;const png=Buffer.concat([signature,chunk('IHDR',header),chunk('PLTE',Buffer.from(palette.flat())),chunk('IDAT',deflateSync(indexed,{level:9})),chunk('IEND',Buffer.alloc(0))]);
 const decoded=decodeSocialPng(png);let a=0,b=0,qa=0,qb=0,cross=0,absolute=0,maxChannelError=0;const n=width*height,weights=[.2126,.7152,.0722];
 for(let i=0;i<rgb.length;i+=3){let x=0,y=0;for(let k=0;k<3;k++){const d=Math.abs(rgb[i+k]-decoded.rgb[i+k]);absolute+=d;maxChannelError=Math.max(maxChannelError,d);x+=weights[k]*rgb[i+k];y+=weights[k]*decoded.rgb[i+k];}a+=x;b+=y;qa+=x*x;qb+=y*y;cross+=x*y;}
 a/=n;b/=n;const va=qa/n-a*a,vb=qb/n-b*b,cov=cross/n-a*b,globalLuminanceSSIM=((2*a*b+6.5025)*(2*cov+58.5225))/((a*a+b*b+6.5025)*(va+vb+58.5225));
 assert.ok(png.length<180000,'Social PNG must remain below 180 KB');assert.ok(globalLuminanceSSIM>=.99,'Social image quantization exceeded similarity tolerance');
 return {png,report:{originalBytes:input.length,optimizedBytes:png.length,globalLuminanceSSIM,meanAbsoluteColorError:absolute/rgb.length,maxChannelError}};
}
