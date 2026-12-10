// Local structured evidence check. Output codes only, never candidate text.
const arr=x=>Array.isArray(x)?x:[];
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0;
const states=['verified','reported','unknown'];
const ownershipKinds=['individual','team','project','unknown'];
const metricFields=['value','unit','window','method','baseline','denominator','population'];
const metricStates=['verified','estimated','unverified','not_applicable'];
const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const matchingMetric=(a,b)=>metricFields.every(k=>a[k]===b[k]&&has(a,k)===has(b,k));
const boolFields=['confidential','approved','pending','includeInResume','confirmed','estimateApproved'];
const candidateKinds=['user','resume','artifact','derived'];
const externalKinds=['job-description','template','market-article','benchmark-resume','recruiter-review'];
const invalidMetric=m=>!obj(m)||!Number.isFinite(m.value)||!['unit','window','method'].every(k=>str(m[k]))||(has(m,'baseline')&&!Number.isFinite(m.baseline))||(has(m,'denominator')&&(!Number.isFinite(m.denominator)||m.denominator<=0))||(has(m,'population')&&!str(m.population));
const usablePrivate=f=>f&&f.status!=='unknown'&&f.pending!==true&&f.confirmed!==false&&!['medium','low'].includes(f.confidence)&&!externalKinds.includes(f.sourceKind);
const usableDisplay=f=>usablePrivate(f)&&f.includeInResume!==false&&(!f.confidential||f.approved===true);
const invalidScope=f=>['allowedSections','allowedProjectIds'].some(k=>has(f,k)&&(!Array.isArray(f[k])||f[k].some(v=>!str(v))));

export function validate(x){
 const errors=new Set(),unknown=new Set(),fail=s=>errors.add(s),note=s=>unknown.add(s);
 if(!obj(x))return {status:'FAIL',issues:['invalid-input'],notTested:[]};
 for(const k of ['facts','requirements','claims','locks','retained','approvedChanges','checks'])if(!Array.isArray(x[k]))note('missing-'+k);
 if(!arr(x.facts).length)note('no-facts');
 if(!arr(x.claims).length)note('no-claims');
 if(!arr(x.checks).length)note('no-checks');
 if(arr(x.checks).length&&arr(x.checks).every(c=>c?.status==='NOT APPLICABLE'))note('no-applicable-checks');
 if(['public','synthetic'].some(k=>has(x,k)&&typeof x[k]!=='boolean'))fail('invalid-public-policy');
 const facts=new Map();
 for(const f of arr(x.facts)){
  if(!obj(f)||!str(f.id)||!str(f.source)||!states.includes(f.status)){fail('invalid-fact');continue}
  if(facts.has(f.id))fail('duplicate-fact');facts.set(f.id,f);
  if(f.status==='unknown')note('unknown-fact');
  if(boolFields.some(k=>has(f,k)&&typeof f[k]!=='boolean')||invalidScope(f))fail('invalid-fact-policy');
  if(has(f,'ownership')&&!ownershipKinds.includes(f.ownership))fail('invalid-fact-ownership');
  if(has(f,'metricStatus')&&!metricStates.includes(f.metricStatus))fail('invalid-metric-status');
  if(has(f,'confidence')&&!['high','medium','low'].includes(f.confidence))fail('invalid-confidence');
  if(has(f,'metric')&&invalidMetric(f.metric))fail('incomplete-metric');
  if(has(f,'sourceKind')&&![...candidateKinds,...externalKinds].includes(f.sourceKind))fail('invalid-source-kind');
  if(f.sourceKind==='derived'&&(!Array.isArray(f.parentFactIds)||!f.parentFactIds.length||f.parentFactIds.some(id=>!str(id))||new Set(f.parentFactIds).size!==f.parentFactIds.length))fail('invalid-derived-parents');
 }
 // Walk only declared parent references. Cycle/depth failures never certify a claim.
 const ancestry=new Map(),depths=new Map();
 function lineage(id,stack=new Set()){
  if(stack.has(id)){fail('derived-cycle');return []}
  if(stack.size>=64){fail('derived-depth');return []}
  if(ancestry.has(id)){
   if(stack.size+depths.get(id)>64)fail('derived-depth');
   return ancestry.get(id);
  }
  const f=facts.get(id);if(!f){fail('unknown-fact-reference');return []}
  const next=new Set(stack);next.add(id);
  const parents=f.sourceKind==='derived'?arr(f.parentFactIds).flatMap(p=>lineage(p,next)):[];
  const result=[...new Map([f,...parents].map(p=>[p.id,p])).values()];
  if(f.sourceKind==='derived'){
   if(f.status==='verified'&&parents.some(p=>p.status!=='verified'))fail('derived-evidence-upgrade');
   if(f.ownership==='individual'&&parents.some(p=>p.ownership!=='individual'))fail('ownership-upgrade');
   if(f.metric&&!parents.some(p=>p.sourceKind!=='derived'&&p.metric&&matchingMetric(p.metric,f.metric)))fail('derived-metric-drift');
  }
  const depth=1+Math.max(0,...(f.sourceKind==='derived'?arr(f.parentFactIds).map(p=>depths.get(p)??0):[]));
  if(stack.size+depth>64)fail('derived-depth');
  depths.set(id,depth);ancestry.set(id,result);return result;
 }
 for(const id of facts.keys())lineage(id);
 const requirements=new Set();
 for(const r of arr(x.requirements)){
  if(!obj(r)||!str(r.id)||!str(r.source)||!['required','preferred'].includes(r.importance)||!['supported','partial','missing','unknown','restricted'].includes(r.fit)||!Array.isArray(r.factIds)){fail('invalid-requirement');continue}
  if(requirements.has(r.id))fail('duplicate-requirement');requirements.add(r.id);
  if(new Set(r.factIds).size!==r.factIds.length)fail('duplicate-requirement-fact-reference');
  if(r.factIds.some(id=>!facts.has(id)))fail('unknown-fact-reference');
  if(r.fit==='supported'&&!r.factIds.some(id=>facts.has(id)&&lineage(id).every(usableDisplay)))fail('unsupported-match');
  if(r.fit==='restricted'&&!r.factIds.some(id=>facts.has(id)&&lineage(id).every(usablePrivate)&&lineage(id).some(f=>!usableDisplay(f))))fail('unsupported-restricted-match');
  if(r.fit==='unknown')note('unknown-requirement');
 }
 const claims=new Set();
 for(const c of arr(x.claims)){
  if(!obj(c)||!str(c.id)||!Array.isArray(c.factIds)||!c.factIds.length||!states.includes(c.status)){fail('invalid-claim');continue}
  if(claims.has(c.id))fail('duplicate-claim');claims.add(c.id);
  if(new Set(c.factIds).size!==c.factIds.length)fail('duplicate-claim-fact-reference');
  if(c.factIds.some(id=>!facts.has(id)))fail('unknown-fact-reference');
  const fs=[...new Map(c.factIds.filter(id=>facts.has(id)).flatMap(id=>lineage(id)).map(f=>[f.id,f])).values()];
  if(fs.some(f=>f?.confidential&&f.approved!==true))fail('confidentiality');
  if(fs.some(f=>f?.includeInResume===false))fail('excluded-fact');
  if(fs.some(f=>f?.pending===true))fail('pending-fact');
  if(fs.some(f=>f?.confirmed===false||['medium','low'].includes(f?.confidence)))fail('unconfirmed-fact');
  if(has(c,'ownership')&&!ownershipKinds.includes(c.ownership))fail('invalid-claim-ownership');
  if(has(c,'metricStatus')&&!metricStates.includes(c.metricStatus))fail('invalid-metric-status');
  if(has(c,'estimateQualified')&&typeof c.estimateQualified!=='boolean')fail('invalid-estimate-qualification');
  if(fs.some(f=>f&&Array.isArray(f.allowedProjectIds)&&!f.allowedProjectIds.includes(c.projectId)))fail('fact-project-scope');
  if(fs.some(f=>f&&Array.isArray(f.allowedSections)&&!f.allowedSections.includes(c.section)))fail('fact-section-scope');
  if(fs.some(f=>externalKinds.includes(f?.sourceKind)))fail('invalid-candidate-source');
  if(c.status==='verified'&&fs.some(f=>f?.status!=='verified'))fail('evidence-upgrade');
  if(c.status==='unknown')note('unknown-claim');
  if(fs.some(f=>f?.status==='unknown'))note('unknown-claim-source');
  if(has(c,'metric')&&invalidMetric(c.metric))fail('incomplete-claim-metric');
  if(!has(c,'metric')&&['verified','estimated','unverified'].includes(c.metricStatus))fail('missing-claim-metric');
  if(c.metric){
   const allMatched=fs.filter(f=>f?.metric&&matchingMetric(f.metric,c.metric));
   const matched=fs.filter(f=>f?.sourceKind!=='derived'&&f?.metric&&matchingMetric(f.metric,c.metric));
   if(!matched.length)fail('metric-drift');
   if(c.metricStatus==='unverified'||c.metricStatus==='not_applicable'||allMatched.some(f=>['unverified','not_applicable'].includes(f.metricStatus)))fail('unverified-metric');
   const estimate=c.metricStatus==='estimated'||allMatched.some(f=>f.metricStatus==='estimated');
   if(estimate){
    if(c.metricStatus!=='estimated'||c.estimateQualified!==true||!matched.some(f=>f.metricStatus==='estimated'&&f.estimateApproved===true))fail('unapproved-estimate');
   }else if(matched.length&&!matched.some(f=>f.status==='verified')&&matched.some(f=>f.status==='reported')&&c.status!=='unknown')fail('unverified-metric');
  }
  if(c.ownership==='individual'&&fs.some(f=>f?.ownership!=='individual'))fail('ownership-upgrade');
 }
 const locks=new Set(),ret=new Map(),changes=new Map();
 for(const a of arr(x.retained)){
  if(!obj(a)||!str(a.id)||typeof a.value!=='string'){fail('invalid-retained');continue}
  if(ret.has(a.id))fail('duplicate-retained');ret.set(a.id,a.value);
 }
 for(const a of arr(x.approvedChanges)){
  if(!obj(a)||!str(a.id)||typeof a.from!=='string'||!(typeof a.to==='string'||a.to===null)||!str(a.approvalSource)){fail('invalid-approval');continue}
  if(changes.has(a.id))fail('duplicate-approval');changes.set(a.id,a);
 }
 for(const a of arr(x.locks)){
  if(!obj(a)||!str(a.id)||typeof a.value!=='string'){fail('invalid-lock');continue}
  if(locks.has(a.id))fail('duplicate-lock');locks.add(a.id);
  const v=ret.get(a.id),c=changes.get(a.id);
  if(c&&(c.from!==a.value||(c.to===null?v!==undefined:v!==c.to)))fail('stale-approval');
  if(v!==a.value&&!(c&&c.from===a.value&&(c.to===null?v===undefined:v===c.to)))fail('lock-drift');
 }
 for(const id of changes.keys())if(!locks.has(id))fail('unknown-approved-lock');
 const checks=new Set();
 for(const c of arr(x.checks)){
  if(!obj(c)||!str(c.id)||!['PASS','FAIL','NOT TESTED','NOT APPLICABLE'].includes(c.status)){fail('invalid-check');continue}
  if(checks.has(c.id))fail('duplicate-check');checks.add(c.id);
  if(c.status==='PASS'&&!str(c.evidence))fail('unsubstantiated-pass');
  if(c.status==='FAIL')fail('failed-check');
  if(c.status==='NOT TESTED')note('check-not-tested');
 }
 if(x.public===true&&x.synthetic!==true&&(['facts','requirements','claims','locks','retained','approvedChanges','checks'].some(k=>arr(x[k]).length)||x.research!==undefined))fail('public-private-input');
 if(x.research!==undefined){
  const r=x.research;
  if(!obj(r)||!Array.isArray(r.sources)||!Number.isInteger(r.claimedFull)||r.claimedFull<0)fail('invalid-research');
  else{
   const ids=new Set();
   for(const s of r.sources){
    if(!obj(s)||!str(s.candidateId)||!str(s.url)||!['full','excerpt','aggregate','template','description'].includes(s.type)){fail('invalid-source');continue}
    if(s.type==='full')ids.add(s.candidateId);
   }
   if(r.claimedFull>ids.size)fail('research-overclaim');
  }
 }
 return {status:errors.size?'FAIL':unknown.size?'NOT TESTED':'PASS',issues:[...errors].sort(),notTested:[...unknown].sort()};
}
