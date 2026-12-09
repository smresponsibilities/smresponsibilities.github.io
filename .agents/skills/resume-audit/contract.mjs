// Local structured evidence check. Output codes only, never candidate text.
const arr=x=>Array.isArray(x)?x:[];
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0;
const states=['verified','reported','unknown'];
export function validate(x){
 const errors=new Set(),unknown=new Set(),fail=s=>errors.add(s),note=s=>unknown.add(s);
 if(!obj(x))return {status:'FAIL',issues:['invalid-input'],notTested:[]};
 for(const k of ['facts','requirements','claims','locks','retained','approvedChanges','checks'])if(!Array.isArray(x[k]))note('missing-'+k);
 if(!arr(x.facts).length)note('no-facts');
 if(!arr(x.claims).length)note('no-claims');
 if(!arr(x.checks).length)note('no-checks');
 const facts=new Map();
 for(const f of arr(x.facts)){
  if(!obj(f)||!str(f.id)||!str(f.source)||!states.includes(f.status)){fail('invalid-fact');continue}
  if(facts.has(f.id))fail('duplicate-fact');facts.set(f.id,f);
  if(f.status==='unknown')note('unknown-fact');
  if(f.metric&&(!Number.isFinite(f.metric.value)||!['unit','window','method'].every(k=>str(f.metric[k]))))fail('incomplete-metric');
 }
 const requirements=new Set();
 for(const r of arr(x.requirements)){
  if(!obj(r)||!str(r.id)||!str(r.source)||!['required','preferred'].includes(r.importance)||!['supported','partial','missing','unknown'].includes(r.fit)||!Array.isArray(r.factIds)){fail('invalid-requirement');continue}
  if(requirements.has(r.id))fail('duplicate-requirement');requirements.add(r.id);
  if(r.factIds.some(id=>!facts.has(id)))fail('unknown-fact-reference');
  if(r.fit==='supported'&&!r.factIds.some(id=>facts.has(id)&&facts.get(id).status!=='unknown'))fail('unsupported-match');
  if(r.fit==='unknown')note('unknown-requirement');
 }
 const claims=new Set();
 for(const c of arr(x.claims)){
  if(!obj(c)||!str(c.id)||!Array.isArray(c.factIds)||!c.factIds.length||!states.includes(c.status)){fail('invalid-claim');continue}
  if(claims.has(c.id))fail('duplicate-claim');claims.add(c.id);
  const fs=c.factIds.map(id=>facts.get(id));
  if(fs.some(f=>!f))fail('unknown-fact-reference');
  if(fs.some(f=>f?.confidential&&!f.approved))fail('confidentiality');
  if(fs.some(f=>f?.includeInResume===false))fail('excluded-fact');
  if(fs.some(f=>f?.pending===true))fail('pending-fact');
  if(fs.some(f=>f&&Array.isArray(f.allowedProjectIds)&&!f.allowedProjectIds.includes(c.projectId)))fail('fact-project-scope');
  if(fs.some(f=>f&&Array.isArray(f.allowedSections)&&!f.allowedSections.includes(c.section)))fail('fact-section-scope');
  if(fs.some(f=>f?.sourceKind==='job-description'||f?.sourceKind==='template'))fail('invalid-candidate-source');
  if(c.status==='verified'&&fs.some(f=>f?.status!=='verified'))fail('evidence-upgrade');
  if(c.status==='unknown')note('unknown-claim');
  if(fs.some(f=>f?.status==='unknown'))note('unknown-claim-source');
  if(c.metric&&(!obj(c.metric)||!Number.isFinite(c.metric.value)||!['unit','window','method'].every(k=>str(c.metric[k]))))fail('incomplete-claim-metric');
  if(c.metric&&!fs.some(f=>f?.metric&&['value','unit','window','method'].every(k=>f.metric[k]===c.metric[k])))fail('metric-drift');
  if(c.ownership==='individual'&&fs.some(f=>f?.ownership==='team'))fail('ownership-upgrade');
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
