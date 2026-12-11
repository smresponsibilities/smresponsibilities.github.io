import {readFileSync,writeFileSync,existsSync,realpathSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {randomBytes,randomInt} from 'node:crypto';
import {prepare,job,blind,score} from './blind_eval.mjs';
import {MAX_PLAN_BYTES,planSha256,readPinnedPlan} from './plan_pin.mjs';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
function outsideRepo(p){
 let d=realpathSync(dirname(resolve(p)));
 while(true){if(existsSync(join(d,'.git')))throw Error('private-output-in-repository');const next=dirname(d);if(next===d)break;d=next;}
 return resolve(p);
}
const save=(p,x)=>{const raw=JSON.stringify(x,null,2)+'\n';writeFileSync(outsideRepo(p),raw,{flag:'wx',mode:0o600});return planSha256(raw);};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a};
const [mode,...a]=process.argv.slice(2);
try{
 if(mode==='prepare'&&a.length===3){const plan=prepare(read(a[0]),Number(a[1]),()=>randomBytes(16).toString('hex'),shuffle);if(Buffer.byteLength(JSON.stringify(plan,null,2)+'\n')>MAX_PLAN_BYTES)throw Error('plan-too-large');const pin=save(a[2],plan);console.log(JSON.stringify({status:'PREPARED',runs:plan.assignments.length,planSha256:pin}));}
 else if(mode==='job'&&a.length===3){save(a[2],job(readPinnedPlan(a[0]),a[1]));console.log('JOB PREPARED');}
 else if(mode==='blind'&&a.length===3){const packet=blind(readPinnedPlan(a[0]),read(a[1]),shuffle);save(a[2],packet);console.log(JSON.stringify({status:'BLINDED',runs:packet.items.length}));}
 else if(mode==='score'&&a.length===5){const result=score(readPinnedPlan(a[0]),read(a[1]),read(a[2]),read(a[3]));save(a[4],result);console.log(JSON.stringify({status:result.status,runs:result.runs,summary:result.summary,pairs:result.pairs}));}
 else throw Error('usage');
}catch(e){console.error('Evaluation blocked: invalid arguments, incomplete data, unsafe destination, missing/mismatched plan pin or validation failure. Inspect local inputs.');process.exitCode=2;}
