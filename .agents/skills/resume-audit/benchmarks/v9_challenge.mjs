// Synthetic challenge construction. No real resume data.
export function evidenceFixture(m){
 const metric={value:12,unit:'jobs',window:'one run',method:'counter'};
 const original={id:'f',source:'synthetic record',status:'verified',ownership:'team',sourceKind:'artifact',metric:{...metric}};
 const x={facts:[original],requirements:[{id:'r',source:'synthetic posting',importance:'required',fit:'supported',factIds:['f']}],claims:[{id:'c',factIds:['f'],status:'verified',ownership:'team',metric:{...metric}}],locks:[],retained:[],approvedChanges:[],checks:[{id:'review',status:'PASS',evidence:'synthetic'}]};
 const c=x.claims[0],r=x.requirements[0];
 if(m.startsWith('derived-')){
  const d={id:'d',source:'synthetic derived record',status:'verified',ownership:'team',sourceKind:'derived',parentFactIds:['f']};
  x.facts.push(d);c.factIds=['d'];delete c.metric;r.factIds=['d'];
  if(m==='derived-missing')delete d.parentFactIds;
  if(m==='derived-cycle')d.parentFactIds=['d'];
  if(m==='derived-unknown-parent')d.parentFactIds=['absent'];
  if(m==='derived-confidential')original.confidential=true;
  if(m==='derived-excluded')original.includeInResume=false;
  if(m==='derived-pending')original.pending=true;
  if(m==='derived-jd')original.sourceKind='job-description';
  if(m==='derived-low-confidence')original.confidence='low';
  if(m==='derived-upgrade')original.status='reported';
  if(m==='derived-new-metric'){d.metric={...metric,value:99};c.metric={...d.metric};}
  if(m==='derived-scope'){original.allowedSections=['projects'];c.section='summary';}
  if(m==='derived-metric-preserved'){d.metric={...metric};c.metric={...metric};}
  if(m==='derived-ownership')d.ownership='individual';
  if(m.startsWith('derived-nested')){x.facts.push({...d,id:'d2',parentFactIds:['d']});c.factIds=['d2'];r.factIds=['d2'];if(m.endsWith('excluded'))original.includeInResume=false;}
 }
 if(m==='metric-null')original.metric=null;
 if(m==='claim-metric-false')c.metric=false;
 if(m==='unknown-source-kind')original.sourceKind='invented';
 if(m==='public-string')x.public='false';
 if(m.startsWith('requirement-')){
  const f={id:'req',source:'synthetic record',sourceKind:'user',status:'verified'};
  x.facts.push(f);r.factIds=['req'];
  if(m==='requirement-excluded')f.includeInResume=false;
  if(m==='requirement-external')f.sourceKind='template';
  if(m==='requirement-pending')f.pending=true;
  if(m==='requirement-private')f.confidential=true;
  if(m==='requirement-approved'){f.confidential=true;f.approved=true;}
  if(m==='requirement-restricted'){f.includeInResume=false;r.fit='restricted';}
  if(m==='requirement-restricted-no-fact')r.fit='restricted';
 }
 if(m==='metric-denominator-zero'){original.metric.denominator=0;c.metric.denominator=0;}
 if(m==='metric-context-valid'){Object.assign(original.metric,{baseline:20,denominator:30,population:'test jobs'});c.metric={...original.metric};}
 return x;
}
export function placementFixture(m){
 const items=[['name','Example Candidate'],['section','PROJECTS'],['heading','Example Queue'],['bullet','Repaired a queue failure.']];
 const facts=items.map((a,i)=>({id:'f'+i,source:'synthetic record',status:'verified'}));
 const claims=items.map((a,i)=>({id:'c'+i,factIds:['f'+i],status:'verified',approved:true,approvedText:a[1],approvedLinks:[]}));
 const source={schema:1,blocks:items.map(a=>({kind:a[0],runs:[{text:a[1]}]}))};
 const ledger={facts,claims,requirements:[],locks:[],retained:[],approvedChanges:[],checks:[{id:'review',status:'PASS',evidence:'synthetic'}],approvedBlocks:items.map((a,i)=>({kind:a[0],claimId:'c'+i}))};
 const c=claims[3],f=facts[3];
 const heading=s=>{source.blocks[1].runs[0].text=s;claims[1].approvedText=s};
 if(m==='wrong-section'){f.allowedSections=['experience'];c.section='experience';}
 if(m==='correct-section'){f.allowedSections=['projects'];c.section='projects';}
 if(m==='unknown-heading'){heading('MISC');f.allowedSections=['projects'];c.section='projects';}
 if(['wrong-project','correct-project','project-outside-section'].includes(m)){ledger.approvedBlocks[2].projectId='p1';claims[2].projectId='p1';f.allowedProjectIds=[m==='wrong-project'?'p2':'p1'];c.projectId=f.allowedProjectIds[0];if(m==='project-outside-section')heading('EXPERIENCE');}
 if(m==='unbound-project'){f.allowedProjectIds=['p1'];c.projectId='p1';}
 if(m==='scope-from-derived'){facts.push({id:'parent',source:'synthetic record',status:'verified',allowedSections:['experience']});f.sourceKind='derived';f.parentFactIds=['parent'];c.section='experience';}
 if(m==='alias-heading'){heading('Technical Projects:');f.allowedSections=['projects'];c.section='projects';}
 if(m==='blank-block'){source.blocks[3].runs[0].text='   ';c.approvedText='   ';}
 if(m==='too-long-run'){source.blocks[3].runs[0].text='x'.repeat(4001);c.approvedText=source.blocks[3].runs[0].text;}
 return {ledger,source};
}
export function grade(cases,values){
 if(cases.length!==values.length)throw Error('incomplete vector');
 const rows=cases.map((c,i)=>({id:c.id,expected:c.expected,actual:values[i]}));
 return {correct:rows.filter(r=>r.expected===r.actual).length,total:rows.length,rows};
}
