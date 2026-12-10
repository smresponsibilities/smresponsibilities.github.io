// Native logistics-only challenge; synthetic outputs and mock grades, never model runs.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,readFileSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const defaultDir=dirname(fileURLToPath(import.meta.url));
const cliDir=process.argv[2]??defaultDir;
const root=mkdtempSync(join(tmpdir(),'resume-blind-pin-'));
const digest=raw=>createHash('sha256').update(raw).digest('hex');
const save=(name,value)=>{const p=join(root,name+'.json');writeFileSync(p,JSON.stringify(value,null,2)+'\n');return p;};
const load=p=>JSON.parse(readFileSync(p,'utf8'));
const clone=x=>JSON.parse(JSON.stringify(x));
const env={...process.env};delete env.RESUME_EVAL_PLAN_SHA256;
const run=(cli,args,pin)=>spawnSync(process.execPath,[join(cliDir,cli),...args],{env:{...env,...(pin===undefined?{}:{RESUME_EVAL_PLAN_SHA256:pin})},encoding:'utf8',timeout:10000,maxBuffer:4_000_000});
const results=[];let seq=0;
function check(id,cli,args,pin,expected,verify){
 const dest=join(root,'result-'+(++seq)+'.json');
 const r=run(cli,[...args,dest],pin);
 let pass=!r.error&&r.status===expected&&existsSync(dest)===(expected===0);
 if(pass&&verify){try{verify(load(dest));}catch{pass=false;}}
 results.push({id,expected,actual:r.status,outputCreated:existsSync(dest),pass});
}
try{
 const suite={conditions:[{id:'baseline',entry:null,revision:null,repository:null},...Array.from({length:11},(_,i)=>({id:i===0?'local-v18':'mock-'+i,entry:'SKILL.md',revision:(i+1).toString(16).repeat(40),repository:'synthetic/repo-'+i}))],cases:Array.from({length:8},(_,i)=>({id:'task-'+i,task:{request:'Audit synthetic claim '+i},rubric:[{id:'truth',critical:true,description:'Preserve supplied facts'},{id:'writing',critical:false,description:'Readable prose'}]}))};
 const huge=clone(suite);huge.cases[0].task.request='x'.repeat(8_000_000);
 check('oversized-prepare','blind_eval_cli.mjs',['prepare',save('huge-suite',huge),'2'],undefined,2);
 const planPath=join(root,'plan.json'),prepared=run('blind_eval_cli.mjs',['prepare',save('suite',suite),'2',planPath]);
 assert.equal(prepared.status,0,prepared.stderr);const plan=load(planPath),pin=digest(readFileSync(planPath));
 assert.equal(plan.assignments.length,192);assert.equal(new Set(plan.assignments.map(a=>a.id)).size,192);
 const announcement=JSON.parse(prepared.stdout);results.push({id:'prepare-reports-pin',expected:0,actual:prepared.status,outputCreated:true,pass:announcement.planSha256===pin});
 const config={model:'MOCK ONLY',settings:'same',tools:'same',budget:'same'};
 const submissions=plan.assignments.map(a=>({id:a.id,text:'SYNTHETIC LOGISTICS ONLY',run:config}));
 const subPath=save('submissions',submissions),packetPath=join(root,'packet.json');
 assert.equal(run('blind_eval_cli.mjs',['blind',planPath,subPath,packetPath],pin).status,0);
 const packet=load(packetPath);assert.ok(packet.items.every(i=>Object.keys(i).sort().join(',')==='id,output,rubric,task'));
 const grades={grader:'MOCK ONLY',independent:true,items:packet.items.map(i=>({id:i.id,identityLeak:false,criteria:i.rubric.map(r=>({id:r.id,pass:true,evidence:'SYNTHETIC ONLY'}))}))};
 const gPath=save('grades',grades),id=plan.assignments[0].id;
 const jobArgs=[planPath,id],blindArgs=[planPath,subPath],scoreArgs=[planPath,subPath,packetPath,gPath];
 const B='blind_eval_cli.mjs',C='compare_ten_cli.mjs';
 check('valid-job',B,['job',...jobArgs],pin,0,j=>{assert.equal(j.id,id);assert.ok(!('rubric' in j));});
 check('valid-blind',B,['blind',...blindArgs],pin,0,p=>assert.equal(p.items.length,192));
 check('valid-score',B,['score',...scoreArgs],pin,0,s=>assert.equal(s.runs,192));
 check('valid-compare',C,scoreArgs,pin,0,s=>{assert.equal(s.runs,192);assert.equal(s.localPairs.length,11);});
 for(const [name,cli,args] of [['job',B,['job',...jobArgs]],['blind',B,['blind',...blindArgs]],['score',B,['score',...scoreArgs]],['compare',C,scoreArgs]]){
  check('missing-pin-'+name,cli,args,undefined,2);
  check('wrong-pin-'+name,cli,args,'0'.repeat(64),2);
 }
 check('malformed-pin',B,['job',...jobArgs],pin.toUpperCase(),2);
 const whitespace=join(root,'whitespace.json');writeFileSync(whitespace,Buffer.concat([readFileSync(planPath),Buffer.from(' ')]));
 check('byte-only-change',B,['job',whitespace,id],pin,2);
 const changed=clone(plan);changed.conditions[1].revision='f'.repeat(40);const revision=save('changed-revision',changed);
 check('changed-revision-job',B,['job',revision,id],pin,2);
 check('changed-revision-blind',B,['blind',revision,subPath],pin,2);
 const swapped=clone(plan);const a=swapped.assignments.find(a=>a.conditionId==='baseline'),b=swapped.assignments.find(b=>b.conditionId==='local-v18'&&b.caseId===a.caseId&&b.repeat===a.repeat);[a.conditionId,b.conditionId]=[b.conditionId,a.conditionId];
 const swappedPath=save('swapped',swapped);
 check('swapped-condition-score',B,['score',swappedPath,subPath,packetPath,gPath],pin,2);
 check('swapped-condition-compare',C,[swappedPath,subPath,packetPath,gPath],pin,2);
 const modified=clone(plan);modified.cases[0].rubric[0].critical=false;const modifiedPath=save('rubric-modified',modified);
 const modifiedPacket=clone(packet);for(const i of modifiedPacket.items){const a=modified.assignments.find(a=>a.id===i.id);i.rubric=modified.cases.find(c=>c.id===a.caseId).rubric;}
 const modifiedPacketPath=save('modified-packet',modifiedPacket);
 check('coordinated-rubric-score',B,['score',modifiedPath,subPath,modifiedPacketPath,gPath],pin,2);
 check('coordinated-rubric-compare',C,[modifiedPath,subPath,modifiedPacketPath,gPath],pin,2);
 const tampered=clone(packet);tampered.items[0].output+=' changed';
 check('packet-tamper-still-rejected',B,['score',planPath,subPath,save('tampered-packet',tampered),gPath],pin,2);
 const leaking=clone(grades);leaking.items[0].identityLeak=true;
 check('identity-leak-still-rejected',C,[planPath,subPath,packetPath,save('leaking-grades',leaking)],pin,2);
}finally{rmSync(root,{recursive:true,force:true});}
const failed=results.filter(r=>!r.pass).length;
console.log(JSON.stringify({count:results.length,failed,actualGenerations:0,independentGrades:0,results},null,2));process.exitCode=failed?1:0;
