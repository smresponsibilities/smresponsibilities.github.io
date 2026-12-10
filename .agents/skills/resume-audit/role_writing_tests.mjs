import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {inspectRoleWriting} from './role_writing.mjs';
import {tenseCases,repetitionCases} from './benchmarks/role_challenge.mjs';
const blocks=(groups,status='ended')=>groups.map((bullets,i)=>({id:'r'+i,status,bullets:bullets.map((text,j)=>({id:'b'+i+'-'+j,text}))}));
let count=0;
for(const [id,status,text,expected] of tenseCases){
 assert.equal(inspectRoleWriting(blocks([[text]],status)).rows[0].tense,expected,id);count++;
}
for(const [id,groups,expected] of repetitionCases){
 const report=inspectRoleWriting(blocks(groups,id==='unknown-role'?'unknown':'ended'));
 assert.equal(report.rows.some(r=>r.repetitionCue),expected,id);count++;
}
// Separate post-baseline refinement cases; do not add to the frozen comparison denominator.
for(const [text,expected] of [
 ['Found the issue.','UNRESOLVED'],['Founded a startup.','PAST'],['Maintained the queue.','PAST'],
 ['Maintain the queue\u200b.','UNRESOLVED'],['Maintain the queue\ud800.','UNRESOLVED'],
 ['_Design_ payment flows.','REVIEW'],['**Design:** payment flows.','UNRESOLVED'],
 ['`Build` is the command name.','UNRESOLVED'],['"Maintain" is the label.','UNRESOLVED'],
]){assert.equal(inspectRoleWriting(blocks([[text]])).rows[0].tense,expected);count++;}
const repeated=inspectRoleWriting(blocks([['Built a.','Built b.','Built c.','Built d.'],['Built e.','Built f.','Built g.']]));
assert.deepEqual(repeated.rows.filter(r=>r.repetitionCue).map(r=>r.id),['b0-2','b1-2']);count++;
const reset=inspectRoleWriting(blocks([['Built a.','Built b.','Built\u200b c.','Built d.','Built e.','Built f.']]));
assert.deepEqual(reset.rows.filter(r=>r.repetitionCue).map(r=>r.id),['b0-5']);count++;
const valid=blocks([['Built a.']]);
for(const bad of [null,[],{},Array.from({length:201},()=>valid[0]),[{...valid[0],status:'guessed'}],
 [valid[0],valid[0]],[{...valid[0],id:'with space'}],[{...valid[0],bullets:[]}],
 [{...valid[0],bullets:[valid[0].bullets[0],valid[0].bullets[0]]}],
 ...['','a'.repeat(4097),'line\nnext','line\u2028next','line\u2029next'].map(t=>blocks([[t]])),
 blocks([Array.from({length:2001},()=> 'Built a.')]),blocks([Array.from({length:500},()=> 'a'.repeat(4096))])]){
 const report=inspectRoleWriting(bad);assert.equal(report.status,'NOT TESTED');assert.deepEqual(report.rows,[]);count++;
}
const root=mkdtempSync(join(tmpdir(),'role-writing-'));
try{
 const path=join(root,'PRIVATE_PATH_SENTINEL.json'),cli=fileURLToPath(new URL('./role_writing_cli.mjs',import.meta.url));
 const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',timeout:5000});
 const packet={roles:blocks([['Build PRIVATE_CONTENT_SENTINEL.','Built a.','Built b.','Built c.']])};
 writeFileSync(path,JSON.stringify(packet));
 let proc=run(path);assert.equal(proc.status,0);assert.equal(proc.stderr,'');assert.deepEqual(JSON.parse(proc.stdout),inspectRoleWriting(packet.roles));assert.ok(!proc.stdout.includes('PRIVATE_'));count++;
 for(const raw of [Buffer.from([0xff]),'{"roles":', '[]','null','{"roles":null}', ' '.repeat(8_000_001)]){
  writeFileSync(path,raw);proc=run(path);assert.equal(proc.status,2);assert.equal(proc.stderr,'');assert.equal(JSON.parse(proc.stdout).status,'NOT TESTED');assert.ok(!proc.stdout.includes('PRIVATE_'));count++;
 }
 proc=run(join(root,'MISSING_PRIVATE_PATH'));assert.equal(proc.status,2);assert.ok(!proc.stdout.includes('PRIVATE_'));count++;
 proc=run();assert.equal(proc.status,2);count++;
}finally{rmSync(root,{recursive:true,force:true});}
console.log(JSON.stringify({status:'PASS',count,frozen:tenseCases.length+repetitionCases.length,refinement:count-tenseCases.length-repetitionCases.length}));
