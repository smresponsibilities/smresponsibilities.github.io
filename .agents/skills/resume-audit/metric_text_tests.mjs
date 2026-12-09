import assert from 'node:assert/strict';
import {inspectMetricText} from './metric_text.mjs';
const fixture=()=>({sites:[{path:'bullet',text:'Processed 120 jobs.',evidenceIds:['F1']}],evidence:[{id:'F1',fact:'Processed 120 jobs.',confidence:'verified',sourceKind:'artifact'}]});
const cases=[
 ['exact',()=>{},'EXACT MATCH'],
 ['paraphrase',x=>x.sites[0].text='Handled 120 jobs.','REVIEW'],
 ['numeric change',x=>x.sites[0].text='Processed 121 jobs.','REVIEW'],
 ['no binding',x=>x.sites[0].evidenceIds=[],'REVIEW'],
 ['unknown binding',x=>x.sites[0].evidenceIds=['F2'],'REVIEW'],
 ['metadata only',x=>x.evidence[0].confidence='metadata-only','REVIEW'],
 ['unclassified confidence',x=>delete x.evidence[0].confidence,'REVIEW'],
 ['external evidence',x=>x.evidence[0].sourceKind='job-description','REVIEW'],
 ['unknown source kind',x=>x.evidence[0].sourceKind='unknown','REVIEW'],
 ['derived not independently verified',x=>x.evidence[0].sourceKind='derived','REVIEW'],
 ['excluded',x=>x.evidence[0].includeInResume=false,'REVIEW'],
 ['unconfirmed',x=>x.evidence[0].confirmed=false,'REVIEW'],
 ['pending',x=>x.evidence[0].pending=true,'REVIEW'],
 ['confidential',x=>x.evidence[0].confidential=true,'REVIEW'],
 ['approved confidential',x=>{x.evidence[0].confidential=true;x.evidence[0].approved=true;},'EXACT MATCH'],
 ['scope mismatch',x=>{x.evidence[0].scopeId='P2';x.sites[0].scopeId='P1';},'REVIEW'],
 ['scope missing',x=>x.evidence[0].scopeId='P1','REVIEW'],
 ['same scope',x=>{x.evidence[0].scopeId='P1';x.sites[0].scopeId='P1';},'EXACT MATCH'],
 ['raw quote overrides summary',x=>x.evidence[0].quote='Processed 12 jobs.','REVIEW'],
 ['conflicting excerpts',x=>{x.evidence[0].quote=x.sites[0].text;x.evidence[0].snippet='Processed 12 jobs.';},'REVIEW'],
 ['raw quote exact',x=>{x.evidence[0].fact='Brief summary.';x.evidence[0].quote=x.sites[0].text;},'EXACT MATCH'],
 ['whitespace formatting',x=>x.evidence[0].fact='Processed 120\njobs.','EXACT MATCH'],
 ['non-numeric',x=>x.sites[0].text='Built a queue.','NOT APPLICABLE'],
 ['unicode numeral',x=>x.sites[0].text='Processed １２ jobs.','REVIEW'],
 ['malformed boolean',x=>x.evidence[0].pending='false','NOT TESTED'],
 ['duplicate evidence',x=>x.evidence.push({...x.evidence[0]}),'NOT TESTED'],
 ['duplicate binding',x=>x.sites[0].evidenceIds=['F1','F1'],'NOT TESTED'],
 ['duplicate site',x=>x.sites.push({...x.sites[0]}),'NOT TESTED'],
 ['bad scope type',x=>x.sites[0].scopeId=4,'NOT TESTED'],
 ['empty evidence source',x=>x.evidence[0].fact='','NOT TESTED'],
];
for(const [name,mutate,expected] of cases){
 const x=fixture();mutate(x);const r=inspectMetricText(x.sites,x.evidence);
 assert.equal(r.rows[0]?.state??r.status,expected,name);
 assert.ok(!JSON.stringify(r).includes('Processed 120 jobs.'),name);
}
console.log(JSON.stringify({passed:cases.length}));
