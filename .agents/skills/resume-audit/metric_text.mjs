// Conservative exact-source review for numeric resume prose; NOT semantic verification.
// No attempt to classify numeric types automatically, including version strings and dates.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0;
const id=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(s);
const numeric=s=>/\p{N}/u.test(s);
const norm=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const candidateKinds=new Set(['user','resume','artifact']);
const policyKeys=['pending','includeInResume','confirmed','confidential','approved'];
export function inspectMetricText(sites,evidence){
 const errors=new Set(),fail=s=>errors.add(s);
 if(!Array.isArray(sites)||!Array.isArray(evidence)||sites.length>2000||evidence.length>2000)return {status:'NOT TESTED',issues:['invalid-input'],rows:[]};
 const entries=new Map(),paths=new Set(),rows=[];
 for(const e of evidence){
  if(!obj(e)||!id(e.id)||entries.has(e.id)||!['fact','snippet','quote'].some(k=>str(e[k]))||['fact','snippet','quote'].some(k=>e[k]!==undefined&&(typeof e[k]!=='string'||e[k].length>250000))){fail('invalid-evidence');continue;}
  if(policyKeys.some(k=>e[k]!==undefined&&typeof e[k]!=='boolean')||(e.scopeId!==undefined&&!id(e.scopeId))){fail('invalid-evidence-policy');continue;}
  entries.set(e.id,e);
 }
 for(const s of sites){
  if(!obj(s)||!str(s.path)||s.path.length>200||paths.has(s.path)||!str(s.text)||s.text.length>250000||!Array.isArray(s.evidenceIds)||s.evidenceIds.some(k=>!id(k))||new Set(s.evidenceIds).size!==s.evidenceIds.length){fail('invalid-site');continue;}
  if(s.scopeId!==undefined&&!id(s.scopeId)){fail('invalid-site-scope');continue;}
  paths.add(s.path);
  if(!numeric(s.text)){rows.push({index:rows.length,state:'NOT APPLICABLE',code:'no-numeric-token'});continue;}
  const bound=s.evidenceIds.map(k=>entries.get(k));
  if(!bound.length){rows.push({index:rows.length,state:'REVIEW',code:'missing-evidence-binding'});continue;}
  if(bound.some(e=>!e)){rows.push({index:rows.length,state:'REVIEW',code:'unknown-evidence-binding'});continue;}
  // Explicitly reviewed source only; unclassified evidence must be examined.
  const admissible=bound.filter(e=>e.confidence==='verified'&&(e.sourceKind===undefined||candidateKinds.has(e.sourceKind))&&e.pending!==true&&e.includeInResume!==false&&e.confirmed!==false&&(!e.confidential||e.approved===true));
  if(admissible.length!==bound.length){rows.push({index:rows.length,state:'REVIEW',code:'evidence-policy-review'});continue;}
  if(admissible.some(e=>e.scopeId!==s.scopeId)){rows.push({index:rows.length,state:'REVIEW',code:'scope-binding-review'});continue;}
  // Prefer supplied raw excerpts over summaries. Multiple excerpts must agree.
  const exact=admissible.some(e=>{
   const raw=['snippet','quote'].filter(k=>str(e[k]));
   const fields=raw.length?raw:['fact'];
   return fields.every(k=>str(e[k])&&norm(e[k])===norm(s.text));
  });
  rows.push({index:rows.length,state:exact?'EXACT MATCH':'REVIEW',code:exact?'whole-source-text-match':'numeric-wording-review'});
 }
 if(errors.size)return {status:'NOT TESTED',issues:[...errors].sort(),rows:[]};
 return {status:'REVIEW',issues:[],rows,counts:{exact:rows.filter(r=>r.state==='EXACT MATCH').length,review:rows.filter(r=>r.state==='REVIEW').length,notApplicable:rows.filter(r=>r.state==='NOT APPLICABLE').length},limitations:'Exact whole-source text comparison only. A match can still be false, negated, misattributed, stale or wrongly scoped. Paraphrases, versions and dates may need review; do not remove valid metrics merely to satisfy this cue. Check actual source, ownership, scope, measurement and approval independently. Not an ATS score.'};
}
