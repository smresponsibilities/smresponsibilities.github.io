// Reproduce the recorded external predictions locally; public benchmark data only.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {inspectMetricText} from '../metric_text.mjs';
import {inspectMetricSemantics} from '../metric_semantic.mjs';
import {inspectMetricQuantities} from '../metric_quantity.mjs';
import {inspectMetricRelations} from '../metric_relations.mjs';
import assert from 'node:assert/strict';
if(process.argv.length!==4)throw Error('Usage: node benchmarks/reproduce_v21_med.mjs MED.tsv claim-audit.js');
const read=n=>JSON.parse(readFileSync(new URL(n,import.meta.url),'utf8'));
const protocol=read('./V21-MED-PROTOCOL.json'),raw=read('./V21-MED-BASELINE.json'),final=read('./V21-MED-FINAL.json');
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const data=readFileSync(process.argv[2]),up=readFileSync(process.argv[3]);
assert.equal(hash(data),protocol.source.blob);assert.equal(hash(up),protocol.upstream.blob);
const lines=data.toString('utf8').trimEnd().split(/\r?\n/),header=lines.shift().split('\t'),ix=k=>header.indexOf(k);
for(const k of ['sentence1','sentence2','gold_label','pairID','genre'])assert.ok(ix(k)>=0);
const by=new Map(),ids=[],excluded=[],duplicates=[];
for(const line of lines){if(!line.trim())continue;const r=line.split('\t');assert.equal(r.length,header.length);const x={premise:r[ix('sentence1')],hypothesis:r[ix('sentence2')],label:r[ix('gold_label')],id:r[ix('pairID')],group:r[ix('genre')]};assert.ok(x.premise&&x.hypothesis&&['neutral','entailment'].includes(x.label));const k=JSON.stringify([x.premise,x.hypothesis]),a=by.get(k)??[];a.push(x);by.set(k,a);}
const vectors=['A8','K3','V5','R2','H6'].map(opaque=>({opaque,flags:'',abstain:''}));let relations='';
const ctx={module:{exports:{}}};
// Reviewed pinned competitor source only; VM is not a security sandbox.
runInNewContext(up.toString('utf8'),ctx,{timeout:2000});
for(const a of by.values()){
 if(new Set(a.map(x=>x.label)).size>1){excluded.push(a.map(x=>({id:x.id,label:x.label})));continue;}
 duplicates.push(...a.slice(1).map(x=>x.id));const x=a[0],i=ids.length;ids.push(x.id);
 assert.equal(raw.labels[i],x.label==='neutral'?'1':'0');assert.equal(raw.numeric[i],/\p{N}/u.test(x.hypothesis)?'1':'0');assert.equal(raw.groupKeys[raw.groups[i]],x.group);
 const site={path:'bullet',text:x.hypothesis,evidenceIds:['F1']},evidence=[{id:'F1',fact:x.premise,confidence:'verified'}];
 const t=inspectMetricText([site],evidence).rows[0],s=inspectMetricSemantics([site],evidence).rows[0],q=inspectMetricQuantities([site],evidence).rows[0],r=inspectMetricRelations([site],evidence).rows[0];
 const u=ctx.module.exports.auditClaims([site],evidence,{warnUnbound:true});
 const f=[u.errors.length>0||u.warnings.some(w=>w.startsWith('Not tied to specific evidence')),t.state==='REVIEW',q.priority==='UNRESOLVED',s.semantic==='UNRESOLVED',r.priority==='UNRESOLVED'];
 const b=[!f[0],t.state==='NOT APPLICABLE',q.priority==='NOT APPLICABLE',s.semantic==='NOT APPLICABLE',r.priority==='NOT APPLICABLE'];
 vectors.forEach((v,j)=>{v.flags+=f[j]?'1':'0';v.abstain+=b[j]?'1':'0';});relations+=r.relation==='ENTAILMENT'?'E':r.relation==='CONTRADICTION'?'C':'A';
}
assert.deepEqual(ids,raw.ids);assert.deepEqual(excluded,raw.excluded);assert.deepEqual(duplicates,raw.duplicates);
assert.deepEqual(vectors.slice(0,4),raw.vectors);
assert.deepEqual({...vectors[4],relation:relations},final.vector);
console.log(JSON.stringify({status:'REPRODUCED',pairs:ids.length,predictions:ids.length*vectors.length,relationCounts:final.relationCounts}));
