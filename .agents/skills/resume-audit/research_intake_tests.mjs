import assert from 'node:assert/strict';
import {inspectResearch} from './research_intake.mjs';
const fixture=()=>({schema:1,asOf:'2026-12-10',mode:'vacancy',targetRole:'Software Engineer',targetStage:'early-career',targetRegion:'India',selectedJobId:'J1',jobs:[{id:'J1',employer:'Example Employer',title:'Software Engineer',region:'India',stage:'early-career',sourceKind:'employer-ats',url:'https://example.org/jobs/123',requisitionId:'123',access:'full',text:'Required: Python or Java. Preferred: Docker. Degree by June 2027.',checkedOn:'2026-12-10',availability:'open',relation:'exact'}],requirements:[{id:'R1',jobId:'J1',category:'required',quote:'Python or Java.',summary:'At least one language.'}],resumes:[{id:'B1',personId:'P1',url:'https://example.org/benchmark/1',checkedOn:'2026-12-10',kind:'original',access:'full-render',pageCount:2,pagesInspected:[1,2],outcome:'unknown',outcomeBasis:'none'}],claimedFullResumes:1});
const cases=[
 ['exact',()=>{},'REVIEW'],
 ['pasted',x=>{let j=x.jobs[0];j.sourceKind='user-text';j.availability='unknown';delete j.url;delete j.requisitionId;},'REVIEW'],
 ['uploaded',x=>{let j=x.jobs[0];j.sourceKind='user-file';j.availability='unknown';delete j.url;delete j.requisitionId;},'REVIEW'],
 ['general',x=>{x.mode='general';delete x.selectedJobId;x.jobs=[];x.requirements=[];},'REVIEW'],
 ['market',x=>{x.mode='market';delete x.selectedJobId;x.jobs[0].relation='proxy';},'REVIEW'],
 ['market labelled exact',x=>{x.mode='market';delete x.selectedJobId;},'FAIL','nonvacancy-exact-claim'],
 ['proxy selected as exact',x=>x.jobs[0].relation='proxy','FAIL','vacancy-needs-one-exact-jd'],
 ['missing target scope',x=>delete x.targetRegion,'FAIL','missing-target-scope'],
 ['missing exact source',x=>x.jobs[0].sourceKind='aggregator','FAIL','unverified-exact-jd'],
 ['snippet full',x=>x.jobs[0].sourceKind='search-result','FAIL','snippet-as-full-job'],
 ['partial exact',x=>x.jobs[0].access='excerpt','FAIL','unverified-exact-jd'],
 ['no requisition',x=>delete x.jobs[0].requisitionId,'FAIL','missing-requisition-id'],
 ['no text',x=>delete x.jobs[0].text,'FAIL','missing-full-job-text'],
 ['stale open',x=>x.jobs[0].checkedOn='2026-12-09','FAIL','unverified-open-job'],
 ['future checked date',x=>x.jobs[0].checkedOn='2026-12-11','FAIL','invalid-job'],
 ['impossible date',x=>x.asOf='2026-02-30','FAIL','invalid-input'],
 ['unsafe URL',x=>x.jobs[0].url='file:///private/source','FAIL','invalid-job-url'],
 ['same requisition',x=>x.jobs.push({...x.jobs[0],id:'J2',relation:'comparison',url:'https://example.org/jobs/456'}),'FAIL','duplicate-requisition'],
 ['tracking URL duplicate',x=>x.jobs.push({...x.jobs[0],id:'J2',relation:'comparison',requisitionId:'456',url:'https://example.org/jobs/123?track=abc'}),'FAIL','duplicate-job-url'],
 ['same id',x=>x.jobs.push({...x.jobs[0],relation:'comparison'}),'FAIL','duplicate-job-id'],
 ['made up requirement',x=>x.requirements[0].quote='Kubernetes required','FAIL','ungrounded-requirement'],
 ['wrong job reference',x=>x.requirements[0].jobId='J9','FAIL','unknown-requirement-job'],
 ['duplicate requirement',x=>x.requirements.push({...x.requirements[0]}),'FAIL','duplicate-requirement-id'],
 ['requirement alternatives preserved',x=>x.requirements[0].quote='Python or Java.','REVIEW'],
 ['composite overcount',x=>{x.resumes[0].kind='composite';delete x.resumes[0].personId;},'FAIL','resume-count-overclaim'],
 ['composite separate',x=>{x.resumes[0].kind='composite';delete x.resumes[0].personId;x.claimedFullResumes=0;},'REVIEW'],
 ['template separate',x=>{x.resumes[0].kind='template';delete x.resumes[0].personId;x.claimedFullResumes=0;},'REVIEW'],
 ['partial overcount',x=>x.resumes[0].access='partial','FAIL','resume-count-overclaim'],
 ['duplicate person count',x=>{x.resumes.push({...x.resumes[0],id:'B2',url:'https://example.org/benchmark/2'});x.claimedFullResumes=2;},'FAIL','resume-count-overclaim'],
 ['missing page',x=>x.resumes[0].pagesInspected=[1],'FAIL','incomplete-render-inspection'],
 ['duplicate pages',x=>x.resumes[0].pagesInspected=[1,1],'FAIL','incomplete-render-inspection'],
 ['unverified offer',x=>x.resumes[0].outcome='offer','FAIL','unsupported-outcome'],
 ['reported offer',x=>{x.resumes[0].outcome='offer';x.resumes[0].outcomeBasis='self-report';x.resumes[0].outcomeSource='Public candidate statement';},'REVIEW'],
 ['empty resumes',x=>{x.resumes=[];x.claimedFullResumes=0;},'REVIEW'],
 ['unknown requirement',x=>x.requirements[0].category='unclear','REVIEW'],
 ['no candidate text in report',x=>x.jobs[0].text+=' PRIVATE_SYNTHETIC_MARKER','REVIEW'],
];
const rows=cases.map(([name,mutate,expected,code])=>{const x=fixture();mutate(x);const r=inspectResearch(x);assert.equal(r.status,expected,name);if(code)assert.ok(r.issues.includes(code),name);assert.ok(!JSON.stringify(r).includes('PRIVATE_SYNTHETIC_MARKER'));return {name,expected,actual:r.status,issues:r.issues,notes:r.notes};});
const x=fixture();x.resumes.push({...x.resumes[0],id:'B2',url:'https://example.org/benchmark/2'});assert.equal(inspectResearch(x).counts.fullIndividualResumes,1);
console.log(JSON.stringify({passed:rows.length+1,rows},null,2));
