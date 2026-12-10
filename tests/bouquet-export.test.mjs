import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/bouquet/export.js',import.meta.url),'utf8');
const encoderSource=source.slice(source.indexOf('function gifPalette('),source.indexOf('const sleep ='));
const {gifEncoder,gifPalette}=vm.runInNewContext(encoderSource+'\n({gifEncoder,gifPalette})',{Blob,Uint8Array});
test('GIF encodes a loop, timed frames and exact palette indices after dictionary resets',async()=>{
  const w=64,h=64,palette=Array.from({length:256},(_,i)=>[i,i,i]),encoder=gifEncoder(w,h,8,palette),expected=[];
  let seed=41;
  for(let frame=0;frame<3;frame++){
    const rgba=new Uint8Array(w*h*4),indices=[];
    for(let i=0;i<rgba.length;i+=4){
      for(let c=0;c<3;c++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;rgba[i+c]=frame===0?0:seed>>>24;}
      rgba[i+3]=255;
      indices.push(Math.round((2*rgba[i]+4*rgba[i+1]+3*rgba[i+2])/9));
    }
    expected.push(indices);encoder.frame(rgba);
  }
  const blob=encoder.finish(),bytes=new Uint8Array(await blob.arrayBuffer());
  assert.equal(blob.type,'image/gif');
  assert.equal(String.fromCharCode(...bytes.slice(0,6)),'GIF89a');
  assert.equal(bytes[6]+bytes[7]*256,w);assert.equal(bytes[8]+bytes[9]*256,h);
  let p=13+768;
  assert.deepEqual(Array.from(bytes.slice(p,p+3)),[33,255,11]);
  assert.equal(String.fromCharCode(...bytes.slice(p+3,p+14)),'NETSCAPE2.0');
  assert.deepEqual(Array.from(bytes.slice(p+14,p+19)),[3,1,0,0,0]);p+=19;
  for(const indices of expected){
    assert.deepEqual(Array.from(bytes.slice(p,p+8)),[33,249,4,4,8,0,0,0]);p+=8;
    assert.equal(bytes[p],44);assert.equal(bytes[p+10],8);p+=11;
    const packed=[];
    while(bytes[p]){const n=bytes[p++];packed.push(...bytes.slice(p,p+n));p+=n;}p++;
    let bit=0,dict=[],previous=null,decoded=[];
    const reset=()=>{dict=Array.from({length:258},(_,i)=>i<256?[i]:null);previous=null;};
    reset();
    while(bit+9<=packed.length*8){
      let code=0;for(let i=0;i<9;i++,bit++)code|=((packed[bit>>3]>>(bit&7))&1)<<i;
      if(code===256){reset();continue;}if(code===257)break;
      const entry=dict[code]??(code===dict.length&&previous?[...previous,previous[0]]:null);
      assert.ok(entry,'valid GIF dictionary code');
      decoded.push(...entry);
      if(previous)dict.push([...previous,entry[0]]);
      previous=entry;
    }
    assert.deepEqual(decoded,indices);
  }
  assert.equal(bytes[p],59);assert.equal(p,bytes.length-1);
});

test('all seven original wraps and two containers have unique front/back/face layers around editable stems',()=>{
  const html=readFileSync(new URL('../public/bouquet/index.html',import.meta.url),'utf8');
  const studio=readFileSync(new URL('../public/bouquet/studio.js',import.meta.url),'utf8');
  const wrapSelect=html.match(/<select id="wrap">([\s\S]*?)<\/select>/)[1];
  const options=[...wrapSelect.matchAll(/<option value="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(options,['mesh','satin','kraft','ivory','sun-kraft','pixel-pink','linen','ceramic-vase','wicker-basket']);
  const wraps=studio.match(/const wraps = \[([^\]]+)\]/)[1].match(/'[^']+'/g).map(x=>x.slice(1,-1));
  assert.deepEqual(wraps,options);
  const stems=html.indexOf('id="stems"'),blooms=html.indexOf('id="blooms"');
  for(const wrap of wraps){
    for(const layer of ['back','front','face'])assert.equal(html.split('id="'+wrap+'-'+layer+'"').length,2);
    assert.ok(html.indexOf('id="'+wrap+'-back"')<stems);
    assert.ok(html.indexOf('id="'+wrap+'-front"')>stems);
    assert.ok(html.indexOf('id="'+wrap+'-front"')<blooms);
  }
  assert.ok(studio.includes('for (const type of wraps)'));
  assert.ok(!html.includes('cover-preview'));
  assert.ok(!source.includes('cover-select'));
  assert.ok(source.includes("svg.cloneNode(true)"));
});

test('bow styles are independent SVG layers and pink wrap uses smooth paths',()=>{
  const html=readFileSync(new URL('../public/bouquet/index.html',import.meta.url),'utf8');
  const studio=readFileSync(new URL('../public/bouquet/studio.js',import.meta.url),'utf8');
  const options=[...html.match(/<select id="bow">([\s\S]*?)<\/select>/)[1].matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(options,['auto','twine','mesh','satin','burgundy','gold','pink','none']);
  for(const wrap of ['mesh','satin','kraft','ivory','sun-kraft','pixel-pink','linen']){
    assert.equal(html.split('id="'+wrap+'-default-bow"').length,2);
  }
  for(const bow of ['mesh','satin','burgundy','gold','pink'])assert.equal(html.split('id="bow-art-'+bow+'"').length,2);
  for(const layer of ['front','back']){
    const pink=html.match(new RegExp('<g id="pixel-pink-'+layer+'"[^>]*>[\\s\\S]*?<\\/g>'))[0];
    assert.ok(!pink.includes('crispEdges'));
    assert.ok(pink.includes('Q'));
  }
  assert.ok(studio.includes('bow: currentBow'));
  assert.ok(studio.includes('currentBow = previous.bow'));
  assert.ok(studio.includes("currentWrap === 'satin' ? 'translate(11 23)'"));
  assert.ok(studio.includes("controls.bow.addEventListener('change'"));
});

test('adaptive palette preserves subtle dark background colors',()=>{
 const rgba=new Uint8Array(256*4);for(let i=0;i<256;i++){rgba.set([16+(i%32),28+(i%32),37+(i%32),255],i*4);}
 const palette=gifPalette(rgba);assert.equal(palette.length,256);
 for(let i=0;i<rgba.length;i+=4){const error=Math.min(...palette.map(p=>Math.max(...p.map((v,c)=>Math.abs(v-rgba[i+c])))));assert.ok(error<=3,'dark gradient error '+error);}
});

import {muxAvcMp4,frameTimestamp} from '../public/bouquet/mp4-mux.js';
test('constant rate AVC mux writes fixed duration and rejects reordered or missing samples',async()=>{
 const description=Uint8Array.of(1,66,0,31,255,225,0);
 const samples=Array.from({length:48},(_,i)=>({timestamp:frameTimestamp(i),key:i===0||i===24,data:Uint8Array.of(0,0,0,1,0x65)}));
 const input={width:720,height:900,samples,description};
 const bytes=new Uint8Array(await muxAvcMp4(input).arrayBuffer()),view=new DataView(bytes.buffer),text=new TextDecoder('latin1').decode(bytes);
 assert.equal(text.slice(4,8),'ftyp');
 const stts=text.indexOf('stts');assert.ok(stts>0);assert.equal(view.getUint32(stts+8),1);assert.equal(view.getUint32(stts+12),48);assert.equal(view.getUint32(stts+16),1000);
 const stco=text.indexOf('stco');assert.equal(view.getUint32(stco+12),text.indexOf('mdat')+4);
 assert.throws(()=>muxAvcMp4({...input,samples:[samples[0],samples[2]]}),/reordered/);
 assert.throws(()=>muxAvcMp4({...input,samples:samples.slice(1)}),/reordered/);
 assert.throws(()=>muxAvcMp4({...input,description:Uint8Array.of(1)}),/Invalid/);
 assert.equal(frameTimestamp(48),2000000);
});

import {compactDesign,expandDesign,qrSvg} from '../public/bouquet/gift-qr.js';
import {voiceBytes,voiceFromBlob} from '../public/bouquet/gift-audio.js';
test('compact gift state round-trips Unicode, rejects malformed/oversized data and emits a bounded QR',async()=>{
 const data={v:1,message:'For you 🌼',stems:[['lychee',240,220,0,null,1,'original','open']]};
 const encoded=await compactDesign(data);assert.match(encoded,/^[A-Za-z0-9_-]+$/);assert.deepEqual(await expandDesign(encoded),data);
 await assert.rejects(expandDesign('!invalid'),/Invalid/);
 await assert.rejects(compactDesign({message:'x'.repeat(100001)}),/large/);
 const huge=new Uint8Array(await new Response(new Blob(['x'.repeat(100001)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
 const token=Buffer.from(huge).toString('base64url');await assert.rejects(expandDesign(token),/large/);
 const markup=qrSvg('https://example.org/#bouquet-z='+encoded);assert.match(markup,/<svg/);assert.match(markup,/shape-rendering="crispEdges"/);
 assert.throws(()=>qrSvg('https://example.org/'+ 'x'.repeat(3000)),/too detailed/);
});
test('voice attachment rejects oversized or mismatched content and round-trips a bounded WAV',async()=>{
 const wav=Buffer.alloc(48);wav.write('RIFF',0);wav.write('WAVE',8);
 const voice=await voiceFromBlob(new Blob([wav],{type:'audio/wav'}));assert.deepEqual(Buffer.from(voiceBytes(voice)),wav);
 assert.throws(()=>voiceBytes({...voice,mime:'audio/webm'}),/container/);
 assert.throws(()=>voiceBytes({...voice,data:'A'.repeat(32004)}),/Invalid/);
 await assert.rejects(voiceFromBlob(new Blob([Buffer.alloc(24001)],{type:'audio/wav'})),/24 KB/);
});

import {photoBytes,validateInk,inkPath,giftLanguages} from '../public/bouquet/gift-personal.js';
test('personal photo and vector ink schema are bounded and reject unsafe formats',()=>{
 const bytes=Buffer.alloc(16);bytes[0]=255;bytes[1]=216;bytes[2]=255;bytes[14]=255;bytes[15]=217;const photo={mime:'image/jpeg',data:bytes.toString('base64')};assert.deepEqual(Buffer.from(photoBytes(photo)),bytes);
 assert.throws(()=>photoBytes({...photo,mime:'image/svg+xml'}),/Invalid/);assert.throws(()=>photoBytes({...photo,data:'A'.repeat(16004)}),/Invalid/);
 assert.deepEqual(validateInk([[0,0,1000,400]]),[[0,0,1000,400]]);assert.equal(inkPath([1,2,3,4]),'M1 2L3 4');assert.throws(()=>validateInk([[1001,0]]),/Invalid/);assert.throws(()=>validateInk([Array(1202).fill(0)]),/detailed/);assert.equal(Object.keys(giftLanguages).length,4);
});

import {OPEN_SECONDS,packagingPhase,packagingSvg} from '../public/bouquet/reveal-art.js';
import {revealPhase} from '../public/bouquet/reveal-export.js';
test('shared envelope and rigid box geometry has deterministic ordered opening phases',()=>{
 assert.deepEqual(packagingPhase(0),{seal:0,hinge:0,card:0,ribbon:0,lid:0});
 assert.deepEqual(packagingPhase(OPEN_SECONDS),{seal:1,hinge:1,card:1,ribbon:1,lid:1});
 assert.equal(packagingPhase(.4).hinge,0);
 assert.equal(packagingPhase(.9).seal,1);
 assert.equal(packagingPhase(1.2).card,0);
 for(const style of ['envelope','box','folio']){
  let previous='';
  for(const t of [0,.45,1.1,1.7,2.4,2.6]){
   const svg=packagingSvg(style,t);
   assert.equal(svg,packagingSvg(style,t));
   assert.ok(svg.includes('data-packaging="'+style+'"'));
   assert.ok(!/NaN|Infinity|<script/.test(svg));
   assert.ok(!svg.replace('http://www.w3.org/2000/svg','').includes('http://'));
   assert.ok(!svg.includes('https://'));
   const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
   assert.equal(ids.length,new Set(ids).size);
   for(const m of svg.matchAll(/url[(]#([^)]+)[)]/g))assert.ok(ids.includes(m[1]),m[1]);
   assert.notEqual(svg,previous);previous=svg;
  }
 }
 assert.equal(revealPhase(0).intro,1);
 assert.equal(revealPhase(3.5/7).intro,0);
 assert.equal(revealPhase(3.5/7).letter,0);
 assert.equal(revealPhase(1).letter,1);
});
