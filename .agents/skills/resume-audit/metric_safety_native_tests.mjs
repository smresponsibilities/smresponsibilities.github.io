// Real CLI/dependency graph integration, with synthetic packets and no detector doubles.
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {inspectMetricSafety} from './metric_safety.mjs';
const cli=join(dirname(fileURLToPath(import.meta.url)),'metric_safety_cli.mjs');
const dir=mkdtempSync(join(tmpdir(),'resume-metric-'));
const fact=(text,extra={})=>({id:'F1',fact:text,confidence:'verified',scopeId:'P1',...extra});
const site=(text,extra={})=>({path:'PRIVATE_SYNTHETIC_SENTINEL',text,evidenceIds:['F1'],scopeId:'P1',...extra});
const packet=(s,e)=>({sites:[s],evidence:e});
const cases=[
 ['exact',packet(site('Processed 10 requests.'),[fact('Processed 10 requests.')]),'EXACT MATCH','EXACT TEXT','ABSTAIN'],
 ['word',packet(site('Processed ten requests.'),[fact('Processed 10 requests.')]),'REVIEW','QUANTITY NOTATION REVIEW','ABSTAIN'],
 ['duration',packet(site('Measured 500 ms.'),[fact('Measured 0.5 seconds.')]),'REVIEW','QUANTITY NOTATION REVIEW','ABSTAIN'],
 ['version',packet(site('Python 3.1 was used.'),[fact('Python 3.10 was used.')]),'REVIEW','UNRESOLVED','ABSTAIN'],
 ['bound',packet(site('Processed at least 9 requests.'),[fact('Processed exactly 10 requests.')]),'REVIEW','BOUND RELATION REVIEW','ENTAILMENT'],
 ['contradiction',packet(site('Processed at least 11 requests.'),[fact('Processed exactly 10 requests.')]),'REVIEW','UNRESOLVED','CONTRADICTION'],
 ['scope',packet(site('Processed 10 requests.'),[fact('Processed 10 requests.',{scopeId:'P2'})]),'REVIEW','UNRESOLVED','ABSTAIN'],
 ['private',packet(site('Processed 10 requests.'),[fact('Processed 10 requests.',{confidential:true})]),'REVIEW','UNRESOLVED','ABSTAIN'],
 ['conflict',packet(site('Processed 10 requests.',{evidenceIds:['F1','F2']}),[fact('Processed 10 requests.'),fact('Processed 9 requests.',{id:'F2'})]),'REVIEW','UNRESOLVED','ABSTAIN'],
 ['unicode',packet(site('Processed 10 requests. हिन्दी'),[fact('Processed 10 requests. हिन्दी')]),'EXACT MATCH','EXACT TEXT','ABSTAIN'],
 ['hidden',packet(site('Processed 10 requests.\u202e'),[fact('Processed 10 requests.\u202e')]),'REVIEW','UNRESOLVED','ABSTAIN'],
 ['no-number',packet(site('Built a CLI.'),[fact('Built a CLI.')]),'NOT APPLICABLE','NOT APPLICABLE','ABSTAIN'],
 ['unbound',packet(site('Processed 10 requests.',{evidenceIds:[]}),[]),'REVIEW','UNRESOLVED','ABSTAIN'],
 ['not-candidate-source',packet(site('Processed 10 requests.'),[fact('Processed 10 requests.',{sourceKind:'jd'})]),'REVIEW','UNRESOLVED','ABSTAIN']
];
let count=0;const results=[];
function invoke(data){const path=join(dir,'packet.json');writeFileSync(path,data);const r=spawnSync(process.execPath,[cli,path],{encoding:'utf8',timeout:10000,maxBuffer:4_000_000});assert.ifError(r.error);assert.equal(r.stderr,'');assert.ok(!r.stdout.includes('PRIVATE_SYNTHETIC_SENTINEL'));return {exit:r.status,body:JSON.parse(r.stdout)};}
try{
 for(const [id,p,state,priority,relation] of cases){const v=invoke(JSON.stringify(p));assert.equal(v.exit,0);assert.deepEqual(v.body,inspectMetricSafety(p.sites,p.evidence));const row=v.body.rows[0];assert.deepEqual([row.state,row.priority,row.relation],[state,priority,relation],id);assert.equal(row.state,row.effectiveState);results.push({id,state,priority,relation});count++;}
 const bad=[['bad-utf8',Buffer.from([0xff])],['bad-json','PRIVATE_SYNTHETIC_SENTINEL'],['invalid-array','[]'],['duplicate',JSON.stringify(packet(site('Processed 10 requests.'),[fact('Processed 10 requests.'),fact('Processed 10 requests.')]))],['numeric-token-budget',JSON.stringify(packet(site('1'.repeat(128)),[]))],['reference-budget',JSON.stringify(packet(site('Processed 10 requests.',{evidenceIds:Array.from({length:101},(_,i)=>'F'+i)}),[]))],['large-packet',' '.repeat(8_000_001)]];
 for(const [id,data] of bad){const v=invoke(data);assert.equal(v.exit,2);assert.equal(v.body.status,'NOT TESTED');assert.deepEqual(v.body.rows,[]);results.push({id,status:v.body.status,issues:v.body.issues});count++;}
}finally{rmSync(dir,{recursive:true,force:true});}
console.log(JSON.stringify({passed:count,results},null,2));
