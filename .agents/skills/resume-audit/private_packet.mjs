// Private JSON input only; never print file names, contents, or parse errors.
import {openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {TextDecoder} from 'node:util';
export const MAX_PACKET_BYTES=8_000_000;
export function readPrivatePacket(path,maxBytes=MAX_PACKET_BYTES){
 if(typeof path!=='string'||!path||!Number.isSafeInteger(maxBytes)||maxBytes<1||maxBytes>MAX_PACKET_BYTES)throw Error('invalid-input');
 // Open once. Nonblocking open avoids waiting for a FIFO on supporting platforms.
 const fd=openSync(path,constants.O_RDONLY|(constants.O_NONBLOCK??0));
 try{
  const stat=fstatSync(fd);
  if(!stat.isFile()||stat.size>maxBytes)throw Error('invalid-input');
  const chunks=[];let total=0;
  const scratch=Buffer.allocUnsafe(Math.min(65536,maxBytes+1));
  while(true){
   const n=readSync(fd,scratch,0,Math.min(scratch.length,maxBytes-total+1),null);
   if(!n)break;
   total+=n;
   if(total>maxBytes)throw Error('invalid-input');
   chunks.push(Buffer.from(scratch.subarray(0,n)));
  }
  // Do not silently replace malformed UTF-8 or allow ambiguous leading BOMs.
  const text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Buffer.concat(chunks,total));
  const packet=JSON.parse(text);
  if(packet===null||typeof packet!=='object'||Array.isArray(packet))throw Error('invalid-input');
  return packet;
 }finally{closeSync(fd);}
}
