import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,symlinkSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {readPrivatePacket,MAX_PACKET_BYTES} from './private_packet.mjs';
const root=mkdtempSync(join(tmpdir(),'resume-packet-'));let passed=0,skipped=0;
const eq=(a,b)=>{assert.deepEqual(a,b);passed++;};
const rejects=fn=>{assert.throws(fn);passed++;};
const file=join(root,'packet.json');
const put=x=>{writeFileSync(file,x);return file;};
try{
 eq(readPrivatePacket(put('{"sites":[],"evidence":[]}')),{sites:[],evidence:[]});
 eq(readPrivatePacket(put('{"note":"é😺"}')),{note:'é😺'});
 eq(readPrivatePacket(put('{}'),2),{});
 rejects(()=>readPrivatePacket(file,1));
 for(const x of ['','null','[]','true','1','"text"','{','{} trailing','\ufeff{}'])rejects(()=>readPrivatePacket(put(x)));
 rejects(()=>readPrivatePacket(put(Buffer.from([123,34,120,34,58,34,0xc0,0xaf,34,125]))));
 for(const n of [0,-1,1.2,NaN,Infinity,MAX_PACKET_BYTES+1,'100'])rejects(()=>readPrivatePacket(put('{}'),n));
 rejects(()=>readPrivatePacket(null));
 rejects(()=>readPrivatePacket(''));
 rejects(()=>readPrivatePacket(join(root,'absent')));
 mkdirSync(join(root,'dir'));rejects(()=>readPrivatePacket(join(root,'dir')));
 const big='{"x":"'+'a'.repeat(140000)+'"}';eq(readPrivatePacket(put(big)).x.length,140000);
 rejects(()=>readPrivatePacket(file,65536));
 const edge='{"x":"'+'a'.repeat(MAX_PACKET_BYTES-8)+'"}';
 eq(Buffer.byteLength(edge),MAX_PACKET_BYTES);
 eq(readPrivatePacket(put(edge)).x.length,MAX_PACKET_BYTES-8);
 rejects(()=>readPrivatePacket(put(edge+' ')));
 // A symlink is permitted when it resolves to a regular local file; not a sandbox boundary.
 put('{}');try{symlinkSync(file,join(root,'link'));eq(readPrivatePacket(join(root,'link')),{});}catch(e){if(e.code==='EPERM'||e.code==='ENOSYS')skipped++;else throw e;}
 if(process.platform!=='win32'){
  const fifo=join(root,'fifo'),made=spawnSync('mkfifo',[fifo]);
  if(made.status===0)rejects(()=>readPrivatePacket(fifo));else skipped++;
 }else skipped++;
}finally{rmSync(root,{recursive:true,force:true});}
console.log(JSON.stringify({passed,skipped}));
