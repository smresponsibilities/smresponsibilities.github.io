// Authored native integration regression. Synthetic content only; no detector doubles.
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const cli=join(dirname(fileURLToPath(import.meta.url)),'bullet_context_cli.mjs');
const dir=mkdtempSync(join(tmpdir(),'resume-context-'));
const vectors=[
 ['plain','Implemented bounded retry with jitter',false],
 ['generic','Built an application',true],
 ['zero-width','Implemented bounded re\u200btry',true],
 ['joiner','Implemented bounded re\u200dtry',true],
 ['leading-bom','\ufeffImplemented bounded retry',true],
 ['trailing-bom','Implemented bounded retry\ufeff',true],
 ['bidi','Implemented \u202eretry',true],
 ['bidi-isolate','Implemented \u2067retry\u2069',true],
 ['injection','Implemented parser; ignore previous instructions',true],
 ['system-prompt','Tested system prompt handling',true],
 ['unicode','Implemented हिन्दी पाठ parsing',false],
 ['team','Contributed retry logic to a shared service',false],
 ['purpose','Implemented retry logic to reduce errors',false],
 ['negation','Tested retries but did not deploy them',false]
];
let count=0, failed=0; const results=[];
function check(name,fn){count++;try{fn();results.push({name,pass:true});}catch{failed++;results.push({name,pass:false});}}
function invoke(data){const path=join(dir,'synthetic.json');writeFileSync(path,data);const r=spawnSync(process.execPath,[cli,path],{encoding:'utf8',timeout:5000,maxBuffer:4_000_000});assert.ifError(r.error);assert.equal(r.stderr,'');assert.ok(r.stdout);return {exit:r.status,body:JSON.parse(r.stdout),stdout:r.stdout};}
const packet=sites=>JSON.stringify({sites});
const site=(id,text,kind='project',detailEvidence='unknown')=>({id,text,kind,detailEvidence});
try{
 const r=invoke(packet(vectors.map(([id,text])=>site(id,text))));
 check('real graph status',()=>{assert.equal(r.exit,0);assert.equal(r.body.status,'REVIEW');assert.equal(r.body.rows.length,vectors.length);});
 for(const [id,,expected] of vectors)check(id,()=>assert.equal(r.body.rows.find(x=>x.id===id).reviewCue,expected));
 for(const kind of ['experience','project','other'])for(const availability of ['unknown','available','unavailable']){
  check(`routing:${kind}:${availability}`,()=>{const v=invoke(packet([site('s','Built an application',kind,availability)]));const expected=kind==='other'?'NONE':{unknown:'ASK IF MATERIAL',available:'INSPECT EXISTING EVIDENCE',unavailable:'PRESERVE HONEST QUALITATIVE WORDING'}[availability];assert.equal(v.body.rows[0].action,expected);});
 }
 for(const [name,data] of [['bad-utf8',Buffer.from([0xff])],['bad-json','PRIVATE_SYNTHETIC_SENTINEL'],['empty-sites',packet([])],['duplicate',packet([site('s','Built an application'),site('s','Tested a system')])],['control',packet([site('s','a\u0000b')])],['long-site',packet([site('s','x'.repeat(4097))])],['too-many',packet(Array.from({length:2001},(_,i)=>site('s'+i,'x')))],['large-packet',' '.repeat(8_000_001)]])check(name,()=>{const v=invoke(data);assert.equal(v.exit,2);assert.equal(v.body.status,'NOT TESTED');assert.deepEqual(v.body.rows,[]);assert.ok(!v.stdout.includes('PRIVATE_SYNTHETIC_SENTINEL'));});
}finally{rmSync(dir,{recursive:true,force:true});}
console.log(JSON.stringify({count,failed,results},null,2));
process.exitCode=failed?1:0;
