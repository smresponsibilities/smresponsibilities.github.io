import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../public/bouquet/export.js',import.meta.url),'utf8');
const encoderSource=source.slice(source.indexOf('function gifEncoder('),source.indexOf('const sleep ='));
const gifEncoder=vm.runInNewContext(encoderSource+'\ngifEncoder',{Blob,Uint8Array});
test('GIF encodes a loop, timed frames and exact RGB332 indices after dictionary resets',async()=>{
  const w=64,h=64,encoder=gifEncoder(w,h,8),expected=[];
  let seed=41;
  for(let frame=0;frame<3;frame++){
    const rgba=new Uint8Array(w*h*4),indices=[];
    for(let i=0;i<rgba.length;i+=4){
      for(let c=0;c<3;c++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;rgba[i+c]=frame===0?0:seed>>>24;}
      rgba[i+3]=255;
      indices.push((rgba[i]&224)|((rgba[i+1]&224)>>3)|(rgba[i+2]>>6));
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

test('all seven wraps have unique front and back SVG layers around editable stems',()=>{
  const html=readFileSync(new URL('../public/bouquet/index.html',import.meta.url),'utf8');
  const studio=readFileSync(new URL('../public/bouquet/studio.js',import.meta.url),'utf8');
  const wrapSelect=html.match(/<select id="wrap">([\s\S]*?)<\/select>/)[1];
  const options=[...wrapSelect.matchAll(/<option value="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(options,['mesh','satin','kraft','ivory','sun-kraft','pixel-pink','linen']);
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
