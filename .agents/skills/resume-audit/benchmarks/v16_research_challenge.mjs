// Frozen synthetic V16 development challenge. No independent model/human grading.
const fixture=()=>({schema:1,asOf:'2026-12-10',mode:'vacancy',targetRole:'Engineer',targetStage:'early-career',targetRegion:'India',selectedJobId:'J1',jobs:[{id:'J1',employer:'Example Employer',title:'Engineer',region:'India',stage:'early-career',sourceKind:'employer-page',url:'https://example.org/jobs/123',requisitionId:'123',access:'full',text:'Required: MongoDB, C++, JavaScript, and 12 months of experience. Preferred: Go or Python.',checkedOn:'2026-12-10',availability:'open',relation:'exact'}],requirements:[{id:'R1',jobId:'J1',category:'preferred',quote:'Go or Python.',summary:'One of two languages.'}],resumes:[{id:'B1',personId:'P1',url:'https://example.org/resume/1',checkedOn:'2026-12-10',kind:'original',access:'full-render',pageCount:2,pagesInspected:[1,2],outcome:'unknown',outcomeBasis:'none'}],claimedFullResumes:1});
export const cases=[
 ['clean',()=>{},'REVIEW'],
 ['Go inside MongoDB',x=>{x.jobs[0].text='Required: MongoDB.';x.requirements[0].quote='go';},'FAIL','ungrounded-requirement'],
 ['C inside C++',x=>x.requirements[0].quote='C','FAIL','ungrounded-requirement'],
 ['Java inside JavaScript',x=>x.requirements[0].quote='Java','FAIL','ungrounded-requirement'],
 ['number inside larger number',x=>x.requirements[0].quote='2 months','FAIL','ungrounded-requirement'],
 ['technical whole token',x=>x.requirements[0].quote='C++','REVIEW'],
 ['genuine standalone number',x=>x.requirements[0].quote='12 months','REVIEW'],
 ['posted after inspection',x=>{x.jobs[0].checkedOn='2026-12-08';x.jobs[0].availability='unknown';x.jobs[0].postedOn='2026-12-09';},'FAIL','invalid-posting-date'],
 ['posted on inspection',x=>x.jobs[0].postedOn='2026-12-10','REVIEW'],
 ['same resume URL two people',x=>{x.resumes.push({...x.resumes[0],id:'B2',personId:'P2'});x.claimedFullResumes=2;},'FAIL','duplicate-resume-url'],
 ['tracking resume duplicate',x=>{x.resumes.push({...x.resumes[0],id:'B2',personId:'P2',url:'https://EXAMPLE.org/resume/1?utm_source=foo#page=2'});x.claimedFullResumes=2;},'FAIL','duplicate-resume-url'],
 ['distinct resume query identity',x=>{x.resumes[0].url='https://example.org/resume?id=1';x.resumes.push({...x.resumes[0],id:'B2',personId:'P2',url:'https://example.org/resume?id=2'});x.claimedFullResumes=2;},'REVIEW'],
 ['host case duplicate job',x=>x.jobs.push({...x.jobs[0],id:'J2',relation:'comparison',requisitionId:'456',url:'https://EXAMPLE.org/jobs/123'}),'FAIL','duplicate-job-url'],
 ['default port duplicate job',x=>x.jobs.push({...x.jobs[0],id:'J2',relation:'comparison',requisitionId:'456',url:'https://example.org:443/jobs/123'}),'FAIL','duplicate-job-url'],
 ['invalid port',x=>x.jobs[0].url='https://example.org:99999/jobs/123','FAIL','invalid-job-url'],
 ['malformed domain',x=>x.jobs[0].url='https://-example..org/jobs/123','FAIL','invalid-job-url'],
 ['backslash URL',x=>x.jobs[0].url='https://example.org/jobs\\123','FAIL','invalid-job-url'],
 ['unsafe manual URL',x=>{x.jobs[0].sourceKind='user-text';x.jobs[0].availability='unknown';x.jobs[0].url='file:///private/job.txt';},'FAIL','invalid-job-url'],
 ['manual without URL',x=>{x.jobs[0].sourceKind='user-text';x.jobs[0].availability='unknown';delete x.jobs[0].url;},'REVIEW'],
 ['full render count incomplete',x=>x.resumes[0].pagesInspected=[1],'FAIL','incomplete-render-inspection'],
 ['same person distinct versions',x=>x.resumes.push({...x.resumes[0],id:'B2',url:'https://example.org/resume/2'}),'REVIEW'],
];
export function evaluate(inspectResearch){
 return cases.map(([id,mutate,expected,code])=>{const x=fixture();mutate(x);const r=inspectResearch(x);return {id,expected,actual:r.status,expectedCode:code??null,issues:r.issues,correct:r.status===expected&&(!code||r.issues.includes(code))};});
}
