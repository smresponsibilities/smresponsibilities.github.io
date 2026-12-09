import assert from 'node:assert/strict';
import {inspectMetricSemantics} from './metric_semantic.mjs';
import {inspectMetricText} from './metric_text.mjs';
import {cases as primary,grade} from './benchmarks/v17_metric_challenge.mjs';
import {cases as burden} from './benchmarks/v17_paraphrase_burden.mjs';
const checked=[];
function check(claim,fact,expected,modify=()=>{}){
 const s=[{path:'bullet',text:claim,evidenceIds:['F1']}],e=[{id:'F1',fact,confidence:'verified',sourceKind:'artifact'}];
 modify(s,e);
 const base=inspectMetricText(s,e),result=inspectMetricSemantics(s,e);
 assert.equal(result.rows[0]?.semantic??result.status,expected,claim+' / '+fact);
 assert.deepEqual(result.rows.map(({semantic,...r})=>r),base.rows);
 assert.ok(!JSON.stringify(result).includes(claim));
 checked.push(expected);
}
check('Saved $2 million.','Saved $2M.','FORMAT EQUIVALENT');
check('Saved $2 thousand.','Saved $2K.','FORMAT EQUIVALENT');
check('Reduced latency by 40.000%.','Reduced latency by 40%.','FORMAT EQUIVALENT');
check('Reduced latency by 40.10%.','Reduced latency by 40.1%.','FORMAT EQUIVALENT');
check('Increased throughput by 0.0%.','Increased throughput by 0%.','FORMAT EQUIVALENT');
check('Processed 500 requests.','Handled 500 requests.','ALIAS REVIEW');
check('Served 40 customers.','Served 40 clients.','ALIAS REVIEW');
check('Measured 18 MB of resident memory.','Measured 18 MB RSS.','ALIAS REVIEW');
check('Processed 120 jobs per run.','Handled 120 jobs per run.','ALIAS REVIEW');
for(const fact of ['Handled 500 jobs.','Handled 500 requests per run.','Handled 500 requests concurrently.','Did not handle 500 requests.','Target: handled 500 requests.','Handled 500 requests. 20 failed.','Handled 500 requests in simulation.','Handled 501 requests.','Handled 0500 requests.','Handled ５００ requests.','Handled 500 requests!\u200b'])check('Processed 500 requests.',fact,'UNRESOLVED');
for(const fact of ['Served 40 leads.','Served 40 unique clients.'])check('Served 40 customers.',fact,'UNRESOLVED');
for(const fact of ['Measured 18 MiB RSS.','Measured 18 MB peak RSS.'])check('Measured 18 MB of resident memory.',fact,'UNRESOLVED');
for(const fact of ['Saved $2K.','Saved $2M annually.','Saved $2M over five years.','Projected savings of $2M.','Saved €2M.'])check('Saved $2 million.',fact,'UNRESOLVED');
for(const fact of ['Reduced test runtime by 40%.','Increased latency by 40%.','Reduced latency by -40%.','Reduced latency by 40 percentage points.','Reduced latency by 40.01%.','Reduced latency by approximately 40%.','Reduced latency by 40% for one endpoint.','Reduced latency by 40% to 80 ms.','Reduced latency by 40% on a test workload.','Reduced latency by 40%, then reverted.','Reduced latency by 40% in 2020.','Reduced latency by 40% of baseline.'])check('Reduced latency by 40.0%.',fact,'UNRESOLVED');
check('Processed 120 jobs concurrently.','Processed 120 jobs sequentially.','UNRESOLVED');
for(const modify of [
 (s,e)=>e[0].pending=true,(s,e)=>e[0].confidence='metadata-only',(s,e)=>e[0].sourceKind='derived',
 (s,e)=>e[0].includeInResume=false,(s,e)=>e[0].confirmed=false,(s,e)=>e[0].confidential=true,
 (s,e)=>e[0].scopeId='P2',(s,e)=>s[0].scopeId='P1',(s,e)=>s[0].evidenceIds=[],
 (s,e)=>s[0].evidenceIds=['unknown'],
 (s,e)=>{e[0].quote='Saved $2M.';e[0].snippet='Saved $2 thousand.';},
 (s,e)=>{e[0].quote='Saved $2 thousand.';},
 (s,e)=>{e.push({...e[0],id:'F2'});s[0].evidenceIds.push('F2');}
])check('Saved $2 million.','Saved $2M.','UNRESOLVED',modify);
check('Saved $2 million.','Saved $2M.','NOT TESTED',(s,e)=>e[0].pending='false');
check('Saved $2 million.','Saved $2 million.','EXACT TEXT');
check('Built a queue.','Built a queue.','NOT APPLICABLE');
function run(cases){
 const exact=[],priority=[],semantic=[];
 for(const {site,evidence} of cases){
  const r=inspectMetricSemantics([site],evidence).rows[0];
  exact.push(r.state==='REVIEW');semantic.push(r.semantic);
  priority.push(r.semantic==='UNRESOLVED');
 }
 return {exact:grade(cases.map(c=>c.expected),[{opaque:'exact',flags:exact}]),priority:grade(cases.map(c=>c.expected),[{opaque:'unresolved-only',flags:priority}]),semantic,exactFlags:exact,priorityFlags:priority};
}
const results={unitCases:checked.length,primary:run(primary),paraphrase:run(burden)};
assert.equal(results.primary.exact[0].correct,30);
assert.equal(results.paraphrase.exact[0].correct,4);
assert.equal(results.paraphrase.priority[0].correct,10);
console.log(JSON.stringify(results,null,2));
