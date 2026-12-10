// Exact-byte binding to an independently retained evaluation-plan fingerprint.
// A hash is not proof of grader independence, actual model execution or plan approval.
import {createHash} from 'node:crypto';
import {openSync,fstatSync,readSync,closeSync,constants} from 'node:fs';
import {TextDecoder} from 'node:util';
export const MAX_PLAN_BYTES=8_000_000;
export const planSha256=bytes=>createHash('sha256').update(bytes).digest('hex');
export function readPinnedPlan(path,expected=process.env.RESUME_EVAL_PLAN_SHA256){
 if(typeof expected!=='string'||!/^[0-9a-f]{64}$/.test(expected))throw Error('missing-or-invalid-plan-pin');
 const fd=openSync(path,constants.O_RDONLY|(constants.O_NONBLOCK??0));
 try{
  const stat=fstatSync(fd);
  if(!stat.isFile()||stat.size>MAX_PLAN_BYTES)throw Error('invalid-plan-file');
  const chunks=[];let total=0;
  const scratch=Buffer.allocUnsafe(65536);
  while(true){
   const n=readSync(fd,scratch,0,Math.min(scratch.length,MAX_PLAN_BYTES-total+1),null);
   if(!n)break;
   total+=n;
   if(total>MAX_PLAN_BYTES)throw Error('plan-too-large');
   chunks.push(Buffer.from(scratch.subarray(0,n)));
  }
  const raw=Buffer.concat(chunks,total);
  if(planSha256(raw)!==expected)throw Error('plan-pin-mismatch');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw));
 }finally{closeSync(fd);}
}
