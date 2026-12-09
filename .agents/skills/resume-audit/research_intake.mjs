// Private research intake preflight. No networking or candidate evidence generation.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=x=>typeof x==='string'&&x.trim().length>0;
const norm=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
// Restrict this metadata preflight to ordinary HTTPS DNS URLs; no network requests.
function urlKey(s){
 if(typeof s!=='string'||/[\s\\\p{Cc}\p{Cf}]/u.test(s))return null;
 const m=/^https:\/\/([a-z0-9.-]+)(?::(\d+))?([/?#].*)?$/i.exec(s);
 if(!m)return null;
 const host=m[1].toLowerCase().replace(/\.$/,'');
 if(host.length>253||host.split('.').some(label=>!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)))return null;
 const port=m[2]===undefined?443:Number(m[2]);
 if(!Number.isInteger(port)||port<1||port>65535)return null;
 const [path,query='']=((m[3]??'').split('#')[0]).split(/\?(.*)/s);
 const kept=query.split('&').filter(v=>v&&!/^(?:utm_[^=]+|gh_src|lever-source|tracking|track|ref|source)=/i.test(v)).sort().join('&');
 return 'https://'+host+(port===443?'':':'+port)+path.replace(/\/$/,'')+(kept?'?'+kept:'');
}
const weburl=s=>urlKey(s)!==null;
const tokenChar=s=>!!s&&/[\p{L}\p{N}_+#]/u.test(s);
function anchored(text,quote){
 const body=norm(text),needle=norm(quote);
 if(!needle)return false;
 const chars=Array.from(needle),first=chars[0],last=chars.at(-1);
 let i=body.indexOf(needle);
 while(i!==-1){
  const previous=Array.from(body.slice(Math.max(0,i-2),i)).at(-1),next=Array.from(body.slice(i+needle.length,i+needle.length+2))[0];
  if(!(tokenChar(first)&&tokenChar(previous))&&!(tokenChar(last)&&tokenChar(next)))return true;
  i=body.indexOf(needle,i+1);
 }
 return false;
}
const id=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(s);
const arr=x=>Array.isArray(x)?x:[];
const within=(v,asOf)=>date(v)&&v<=asOf;
const primary=['employer-page','employer-ats'];
const manual=['user-text','user-file'];
const categories=['required','preferred','eligibility','responsibility','unclear'];
export function inspectResearch(x){
 const issues=new Set(),notes=new Set(),fail=s=>issues.add(s),note=s=>notes.add(s);
 if(!obj(x)||x.schema!==1||!['general','vacancy','market'].includes(x.mode)||!date(x.asOf)||!Array.isArray(x.jobs)||!Array.isArray(x.resumes)||!Array.isArray(x.requirements))return {status:'FAIL',issues:['invalid-input'],notes:[]};
 if(x.mode!=='general'&&(!str(x.targetRole)||!str(x.targetStage)||!str(x.targetRegion)))fail('missing-target-scope');
 if(x.jobs.length>200||x.resumes.length>500||x.requirements.length>2000)return {status:'FAIL',issues:['research-limit'],notes:[]};
 const jobs=new Map(),requisitions=new Set(),urls=new Set();let fullJobs=0,proxies=0,exact=0;
 for(const j of x.jobs){
  if(!obj(j)||!id(j.id)||!str(j.employer)||!str(j.title)||!str(j.region)||!str(j.stage)||!['user-text','user-file','employer-page','employer-ats','aggregator','search-result'].includes(j.sourceKind)||!['full','excerpt','unavailable'].includes(j.access)||!['open','closed','unknown'].includes(j.availability)||!['exact','proxy','comparison'].includes(j.relation)||!within(j.checkedOn,x.asOf)){fail('invalid-job');continue;}
  if(jobs.has(j.id))fail('duplicate-job-id');jobs.set(j.id,j);
  if((!manual.includes(j.sourceKind)||j.url!==undefined)&&!weburl(j.url))fail('invalid-job-url');
  if(j.sourceKind==='search-result'&&j.access==='full')fail('snippet-as-full-job');
  if(j.access==='full'&&(!str(j.text)||j.text.length>250000))fail('missing-full-job-text');
  if(j.access==='unavailable'&&str(j.text))fail('unavailable-job-has-text');
  if(j.postedOn!==undefined&&!within(j.postedOn,j.checkedOn))fail('invalid-posting-date');
  if(j.availability==='open'&&(!primary.includes(j.sourceKind)||j.access!=='full'||j.checkedOn!==x.asOf))fail('unverified-open-job');
  if(j.relation==='exact'){
   exact++;
   if(j.access!=='full'||![...primary,...manual].includes(j.sourceKind))fail('unverified-exact-jd');
   if(!str(j.requisitionId)&&!manual.includes(j.sourceKind))fail('missing-requisition-id');
   if(j.stage!==x.targetStage||j.region!==x.targetRegion)note('target-scope-review');
   if(j.availability!=='open')note('vacancy-status-unverified');
  }
  if(j.relation==='proxy')proxies++;
  if(str(j.requisitionId)){
   const key=norm(j.employer).toLowerCase()+'\0'+norm(j.requisitionId).toLowerCase();
   if(requisitions.has(key))fail('duplicate-requisition');requisitions.add(key);
  }
  if(weburl(j.url)){
   const key=urlKey(j.url);
   if(urls.has(key))fail('duplicate-job-url');urls.add(key);
  }
  if(j.access==='full')fullJobs++;
  else note('partial-job-evidence');
 }
 if(x.mode==='vacancy'&&(exact!==1||!id(x.selectedJobId)||jobs.get(x.selectedJobId)?.relation!=='exact'))fail('vacancy-needs-one-exact-jd');
 if(x.mode!=='vacancy'&&(exact!==0||x.selectedJobId!==undefined))fail('nonvacancy-exact-claim');
 if(x.mode==='market'&&!x.jobs.some(j=>j?.relation==='proxy'&&j?.access==='full'))note('no-full-market-proxy');
 if(x.mode==='general'&&!x.jobs.length)note('general-no-jd');
 const reqIds=new Set();let mapped=0;
 for(const r of x.requirements){
  if(!obj(r)||!id(r.id)||!id(r.jobId)||!categories.includes(r.category)||!str(r.quote)||!str(r.summary)){fail('invalid-requirement');continue;}
  if(reqIds.has(r.id))fail('duplicate-requirement-id');reqIds.add(r.id);
  const j=jobs.get(r.jobId);
  if(!j){fail('unknown-requirement-job');continue;}
  if(j.access!=='full'||!str(j.text)||!anchored(j.text,r.quote))fail('ungrounded-requirement');
  else mapped++;
  if(r.category==='unclear')note('requirement-classification-review');
 }
 if(x.mode==='vacancy'&&!x.requirements.some(r=>r?.jobId===x.selectedJobId))note('no-exact-requirements');
 const resumeIds=new Set(),resumeUrls=new Set(),people=new Set(),fullPeople=new Set();let composites=0,templates=0,partial=0,fullRendered=0;
 for(const r of x.resumes){
  if(!obj(r)||!id(r.id)||!weburl(r.url)||!within(r.checkedOn,x.asOf)||!['original','redacted-original','composite','template','aggregate','excerpt'].includes(r.kind)||!['full-text','full-render','partial','unavailable'].includes(r.access)||!['unknown','interview','offer','hire'].includes(r.outcome)||!['none','self-report','publisher-report','documented'].includes(r.outcomeBasis)){fail('invalid-resume');continue;}
  if(resumeIds.has(r.id))fail('duplicate-resume-id');resumeIds.add(r.id);
  const key=urlKey(r.url);if(resumeUrls.has(key))fail('duplicate-resume-url');resumeUrls.add(key);
  const individual=['original','redacted-original'].includes(r.kind);
  const full=['full-text','full-render'].includes(r.access);
  if(individual){
   if(!id(r.personId))fail('missing-person-id');
   else {people.add(r.personId);if(full)fullPeople.add(r.personId);}
  }else if(r.personId!==undefined)fail('nonindividual-person-id');
  if(r.kind==='composite')composites++;
  if(r.kind==='template')templates++;
  if(!full)partial++;
  if(r.access==='full-render'){
   if(!Number.isInteger(r.pageCount)||r.pageCount<1||r.pageCount>100||!Array.isArray(r.pagesInspected)||r.pagesInspected.length!==r.pageCount||new Set(r.pagesInspected).size!==r.pageCount||r.pagesInspected.some(n=>!Number.isInteger(n)||n<1||n>r.pageCount))fail('incomplete-render-inspection');
   else fullRendered++;
  }
  if(r.outcome!=='unknown'&&(r.outcomeBasis==='none'||!str(r.outcomeSource)))fail('unsupported-outcome');
  if(r.outcome==='unknown'&&r.outcomeBasis!=='none')fail('inconsistent-outcome-basis');
 }
 if(x.claimedFullResumes!==undefined&&(!Number.isInteger(x.claimedFullResumes)||x.claimedFullResumes<0||x.claimedFullResumes>fullPeople.size))fail('resume-count-overclaim');
 if(!x.resumes.length)note('no-resume-benchmarks');
 return {status:issues.size?'FAIL':'REVIEW',issues:[...issues].sort(),notes:[...notes].sort(),counts:{jobs:jobs.size,fullJobs,exactJobs:exact,proxyJobs:proxies,mappedRequirements:mapped,individualPeople:people.size,fullIndividualResumes:fullPeople.size,composites,templates,partialResumes:partial,fullRenderedDocuments:fullRendered},limitations:'Metadata and literal anchors only; does not confirm source identity, completeness, vacancy availability, classification, outcome or fit. No candidate facts generated.'};
}
