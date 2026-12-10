// All-claim evidence triage. No semantic entailment or automatic approval.
import {inspectMetricSafety} from './metric_safety.mjs';
const candidateKinds=new Set(['user','resume','artifact']);
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const norm=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const unsafe=s=>/[\p{Cc}\p{Cf}\p{Cs}\ufffd\ufffe\uffff]/u.test(s.replace(/[\r\n\t]/g,''));
const rawFields=e=>['snippet','quote'].filter(k=>nonempty(e[k])).map(k=>e[k]);
const invalid=issues=>({status:'NOT TESTED',issues,rows:[]});
export function inspectClaimReview(sites,evidence){
 const metric=inspectMetricSafety(sites,evidence);
 if(metric.status==='NOT TESTED')return invalid(metric.issues);
 if(!sites.length)return invalid(['empty-claims']);
 const byId=new Map(evidence.map(e=>[e.id,e]));
 const rows=sites.map((site,index)=>{
  const r=metric.rows[index],reasons=new Set();
  const bound=site.evidenceIds.map(id=>byId.get(id));
  if(!bound.length)reasons.add('missing-binding');
  if(bound.some(e=>!e))reasons.add('unknown-binding');
  const sources=bound.filter(Boolean);
  if(!site.scopeId||sources.some(e=>!e.scopeId||e.scopeId!==site.scopeId))reasons.add('scope-review');
  if(sources.some(e=>e.confidence!=='verified'||!candidateKinds.has(e.sourceKind)||e.pending===true||e.includeInResume===false||e.confirmed===false||(e.confidential===true&&e.approved!==true)))reasons.add('source-policy-review');
  if(unsafe(site.text)||sources.some(e=>['fact','snippet','quote'].some(k=>typeof e[k]==='string'&&unsafe(e[k]))))reasons.add('source-safety-review');
  if(sources.some(e=>!rawFields(e).length))reasons.add('raw-excerpt-required');
  if(sources.some(e=>rawFields(e).some(t=>norm(t)!==norm(site.text))))reasons.add('semantic-review');
  if(r.state==='REVIEW')reasons.add('metric-review');
  return {index,route:reasons.size?'INVESTIGATE':'EXACT EXCERPT REVIEW',reasons:[...reasons].sort(),semanticDecision:'ABSTAIN',manualReviewRequired:true,metricState:r.state,metricPriority:r.priority,metricRelation:r.relation};
 });
 return {status:'REVIEW REQUIRED',issues:[],rows,counts:{investigate:rows.filter(r=>r.route==='INVESTIGATE').length,exactExcerpt:rows.filter(r=>r.route==='EXACT EXCERPT REVIEW').length,semanticDecisions:0},limitations:'All claims require independent contextual review; exact raw excerpt agreement is only a textual cue. Unknown scope, missing raw source, candidate-source policy, conflicting excerpts and numeric/safety review are never cleared. No automatic factual approval or NLI. Verify actor, project, time, negation, modality, ownership and evidence truth; preserve the separate approval contract and pin.'};
}
