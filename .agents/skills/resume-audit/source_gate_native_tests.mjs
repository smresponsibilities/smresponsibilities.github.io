// Synthetic native source-approval CLI cases; no private source or detector doubles.
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
const cli=join(dirname(fileURLToPath(import.meta.url)),'source_gate_cli.mjs');
const dir=mkdtempSync(join(tmpdir(),'resume-gate-'));
const encode=JSON.stringify;
const base=(name='Synthetic Engineer')=>({schema:1,blocks:[{kind:'name',runs:[{text:name}]},{kind:'section',runs:[{text:'Projects'}]},{kind:'heading',runs:[{text:'Queue',url:'https://example.com/queue'}]},{kind:'bullet',runs:[{text:'Implemented bounded retries.'}]}]});
function ledger(s){return {facts:s.blocks.map((b,i)=>({id:'F'+i,source:'synthetic evidence',status:'verified'})),claims:s.blocks.map((b,i)=>({id:'C'+i,factIds:['F'+i],status:'verified',approved:true,approvedText:b.runs.map(r=>r.text).join(''),approvedLinks:b.runs.filter(r=>r.url).map(r=>[r.text,r.url])})),approvedBlocks:s.blocks.map((b,i)=>({kind:b.kind,claimId:'C'+i})),requirements:[],locks:[],retained:[],approvedChanges:[],checks:[{id:'synthetic',status:'PASS',evidence:'fixture'}]};}
const s=base(),l=ledger(s);const variants=[];
const add=(id,source,approval,expected,issue)=>variants.push({id,source,approval,expected,issue});
const mutate=(id,fn,issue)=>{const a=base(),b=ledger(a);fn(a,b);add(id,encode(a),encode(b),1,issue);};
add('valid',encode(s),encode(l),0);
add('unicode',encode(base('नमूना Engineer')),encode(ledger(base('नमूना Engineer'))),0);
add('supplementary',encode(base('Synthetic 𐐀')),encode(ledger(base('Synthetic 𐐀'))),0);
add('literal-replacement',encode(base('Synthetic �')),encode(ledger(base('Synthetic �'))),0);
mutate('wording-drift',a=>a.blocks[3].runs[0].text+=' changed','wording-drift');
mutate('link-drift',a=>a.blocks[2].runs[0].url='https://example.com/different','link-binding-drift');
mutate('unapproved',(_,b)=>b.claims[3].approved=false,'missing-approval');
mutate('private',(_,b)=>b.facts[3].confidential=true,'evidence-not-passed');
mutate('external',(_,b)=>b.facts[3].sourceKind='job-description','evidence-not-passed');
mutate('pending',(_,b)=>b.facts[3].pending=true,'evidence-not-passed');
mutate('unknown',(_,b)=>b.facts[3].status='unknown','evidence-not-passed');
mutate('wrong-project',(_,b)=>b.claims[3].projectId='other','claim-project-placement');
mutate('wrong-section',(_,b)=>b.claims[3].section='experience','claim-section-placement');
mutate('duplicate-binding',(_,b)=>b.approvedBlocks[3].claimId='C2','duplicate-binding');
mutate('unused-claim',(_,b)=>b.claims.push({...b.claims[3],id:'extra'}),'unused-claim');
mutate('hidden-format',a=>a.blocks[3].runs[0].text+='\u202e','invalid-run');
for(const [id,char] of [['lone-high','\ud800'],['lone-low','\udc00'],['xml-fffe','\ufffe'],['xml-ffff','\uffff']]){const a=base('Synthetic '+char);add(id,encode(a),encode(ledger(a)),1,'invalid-run');}
const invalidBytes=raw=>{const b=Buffer.from(raw);const i=b.indexOf(Buffer.from('�'));assert.ok(i>=0);return Buffer.concat([b.subarray(0,i),Buffer.from([0xff]),b.subarray(i+3)]);};
const replacement=base('Synthetic �');
add('malformed-source-utf8',invalidBytes(encode(replacement)),encode(ledger(replacement)),2,'unreadable-input');
add('malformed-ledger-utf8',encode(replacement),invalidBytes(encode(ledger(replacement))),2,'unreadable-input');
const cap=1_000_000;
const pad=(raw,n)=>raw+' '.repeat(n-Buffer.byteLength(raw));
add('exact-source-cap',pad(encode(s),cap),encode(l),0);
add('exact-ledger-cap',encode(s),pad(encode(l),cap),0);
add('oversized-source',pad(encode(s),cap+1),encode(l),2,'unreadable-input');
add('oversized-ledger',encode(s),pad(encode(l),cap+1),2,'unreadable-input');
add('bad-json','PRIVATE_SYNTHETIC_SENTINEL',encode(l),2,'unreadable-input');
add('bom-source','\ufeff'+encode(s),encode(l),2,'unreadable-input');
add('array-source','[]',encode(l),2,'unreadable-input');
add('null-ledger',encode(s),'null',2,'unreadable-input');
let failures=0;const results=[];
function record(id,r,expected,issue){let body;try{body=JSON.parse(r.stdout);}catch{}const pass=!r.error&&r.stderr===''&&r.status===expected&&body?.status===['PASS','FAIL','NOT TESTED'][expected]&&(!issue||body.issues.includes(issue))&&!r.stdout.includes('PRIVATE_SYNTHETIC_SENTINEL');if(!pass)failures++;results.push({id,expected,actual:r.status,actualStatus:body?.status??null,issues:body?.issues??[],pass});}
const invoke=(a,b)=>spawnSync(process.execPath,[cli,a,b],{encoding:'utf8',timeout:3000,maxBuffer:1_000_000});
try{for(const v of variants){const a=join(dir,'source.json'),b=join(dir,'ledger.json');writeFileSync(a,v.source);writeFileSync(b,v.approval);record(v.id,invoke(b,a),v.expected,v.issue);}
const a=join(dir,'source.json'),b=join(dir,'ledger.json');writeFileSync(a,encode(s));writeFileSync(b,encode(l));record('directory-source',invoke(b,dir),2,'unreadable-input');record('missing-ledger',invoke(join(dir,'absent'),a),2,'unreadable-input');
}finally{rmSync(dir,{recursive:true,force:true});}
console.log(JSON.stringify({count:results.length,failed:failures,results},null,2));process.exitCode=failures?1:0;
