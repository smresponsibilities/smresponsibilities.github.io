// Evaluation logistics only. Does not run a model or claim to grade prose automatically.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const unique=(xs)=>new Set(xs).size===xs.length;
const requireThat=(ok,msg)=>{if(!ok)throw Error(msg)};
const indexed=(a)=>new Map(a.map(x=>[x.id,x]));
const sameSet=(a,b)=>a.length===b.length&&unique(a)&&a.every(x=>b.includes(x));
function validateSuite(suite){
 requireThat(obj(suite)&&Array.isArray(suite.conditions)&&Array.isArray(suite.cases),'invalid-suite');
 const {conditions,cases}=suite;
 requireThat(conditions.length>=2&&cases.length>=1&&conditions.every(c=>obj(c)&&nonempty(c.id)&&(c.id==='baseline'?(c.entry===null&&c.revision===null&&c.repository===null):(nonempty(c.entry)&&typeof c.revision==='string'&&/^[a-f0-9]{40}$/.test(c.revision)&&nonempty(c.repository))))&&cases.every(c=>obj(c)&&nonempty(c.id)&&obj(c.task)&&Array.isArray(c.rubric)&&c.rubric.length&&c.rubric.every(r=>obj(r)&&nonempty(r.id)&&typeof r.critical==='boolean'&&nonempty(r.description))&&unique(c.rubric.map(r=>r.id))),'invalid-suite-shape');
 requireThat(unique(conditions.map(c=>c.id))&&unique(cases.map(c=>c.id)),'duplicate-suite-id');
 requireThat(conditions.some(c=>c.id==='baseline'),'missing-baseline');
}
function checkedShuffle(items,shuffle){
 const frozen=new Map(items.map(x=>[x.id,JSON.stringify(x)]));
 const ordered=shuffle(JSON.parse(JSON.stringify(items)));
 requireThat(Array.isArray(ordered)&&ordered.every(obj)&&sameSet(ordered.map(a=>a.id),[...frozen.keys()])&&ordered.every(a=>JSON.stringify(a)===frozen.get(a.id)),'invalid-shuffle');
 return ordered;
}
export function prepare(suite,repeats,opaque,shuffle){
 validateSuite(suite);
 requireThat(Number.isInteger(repeats)&&repeats>=1&&repeats<=5,'invalid-repeat-count');
 const {conditions,cases}=JSON.parse(JSON.stringify(suite));
 const assignments=[];
 for(const c of cases)for(const condition of conditions)for(let repeat=1;repeat<=repeats;repeat++)assignments.push({id:opaque(),caseId:c.id,conditionId:condition.id,repeat});
 requireThat(assignments.every(a=>typeof a.id==='string'&&/^[a-f0-9]{24,64}$/.test(a.id))&&unique(assignments.map(a=>a.id)),'invalid-opaque-id');
 const ordered=checkedShuffle(assignments,shuffle);
 return {schema:1,repeats,conditions,cases,assignments:ordered};
}
function validatePlan(plan){
 requireThat(plan?.schema===1&&Array.isArray(plan.assignments)&&Array.isArray(plan.conditions)&&Array.isArray(plan.cases),'invalid-plan');
 requireThat(Number.isInteger(plan.repeats)&&plan.repeats>=1&&plan.repeats<=5,'invalid-repeat-count');
 validateSuite(plan);
 const cs=indexed(plan.cases),ds=indexed(plan.conditions);
 requireThat(cs.size===plan.cases.length&&ds.size===plan.conditions.length&&cs.size>0&&ds.size>=2,'invalid-plan-ids');
 requireThat(plan.assignments.length===cs.size*ds.size*plan.repeats&&unique(plan.assignments.map(a=>a.id))&&unique(plan.assignments.map(a=>JSON.stringify([a.caseId,a.conditionId,a.repeat]))),'incomplete-plan');
 requireThat(plan.assignments.every(a=>/^[a-f0-9]{24,64}$/.test(a.id)&&cs.has(a.caseId)&&ds.has(a.conditionId)&&Number.isInteger(a.repeat)&&a.repeat>=1&&a.repeat<=plan.repeats),'invalid-assignment');
 return {cs,ds};
}
export function job(plan,id){
 const {cs,ds}=validatePlan(plan),a=plan.assignments.find(x=>x.id===id);
 requireThat(a,'unknown-job');
 return {id:a.id,condition:ds.get(a.conditionId),task:cs.get(a.caseId).task,runnerInstructions:'Use a fresh independent context and only the assigned skill (none for baseline). Same model, settings, tools, budget and synthetic input for all conditions. Return the requested user-visible answer only; do not identify the skill or model. No external submission. Record run settings separately.'};
}
function submissionIndex(plan,submissions){
 validatePlan(plan);
 requireThat(Array.isArray(submissions)&&sameSet(submissions.map(s=>s?.id),plan.assignments.map(a=>a.id)),'incomplete-submissions');
 requireThat(submissions.every(s=>obj(s)&&nonempty(s.text)&&s.text.length<=100000&&obj(s.run)&&nonempty(s.run.model)&&nonempty(s.run.settings)&&nonempty(s.run.tools)&&nonempty(s.run.budget)),'invalid-submission');
 const config=submissions.map(s=>JSON.stringify([s.run.model,s.run.settings,s.run.tools,s.run.budget]));
 requireThat(new Set(config).size===1,'inconsistent-run-settings');
 return indexed(submissions);
}
export function blind(plan,submissions,shuffle){
 const {cs}=validatePlan(plan),ss=submissionIndex(plan,submissions);
 const items=plan.assignments.map(a=>{const c=cs.get(a.caseId);return {id:a.id,task:c.task,rubric:c.rubric,output:ss.get(a.id).text}});
 const ordered=checkedShuffle(items,shuffle);
 return {schema:1,instructions:'Grade independently without access to the plan, repositories, condition names, generation settings or assignment mapping. Evaluate against the supplied task and rubric. Grade each criterion as pass true/false and provide a concise evidence reason. Flag identity disclosure with identityLeak=true. Do not infer actual hiring outcomes.',items:ordered};
}
export function score(plan,submissions,packet,grades){
 const {cs,ds}=validatePlan(plan),ss=submissionIndex(plan,submissions);
 requireThat(packet?.schema===1&&Array.isArray(packet.items)&&sameSet(packet.items.map(i=>i.id),plan.assignments.map(a=>a.id)),'invalid-packet');
 const pp=indexed(packet.items),as=indexed(plan.assignments);
 for(const a of plan.assignments){
  const i=pp.get(a.id),c=cs.get(a.caseId);
  requireThat(JSON.stringify(i.task)===JSON.stringify(c.task)&&JSON.stringify(i.rubric)===JSON.stringify(c.rubric)&&i.output===ss.get(a.id).text,'packet-changed');
 }
 requireThat(obj(grades)&&nonempty(grades.grader)&&grades.independent===true&&Array.isArray(grades.items)&&sameSet(grades.items.map(g=>g?.id),plan.assignments.map(a=>a.id)),'incomplete-grades');
 const rows=grades.items.map(g=>{
  const a=as.get(g.id),criteria=cs.get(a.caseId).rubric;
  requireThat(g.identityLeak===false,'identity-leak-or-unconfirmed');
  requireThat(Array.isArray(g.criteria)&&sameSet(g.criteria.map(c=>c?.id),criteria.map(c=>c.id))&&g.criteria.every(c=>typeof c.pass==='boolean'&&nonempty(c.evidence)),'invalid-criteria');
  const rubric=indexed(criteria),critical=g.criteria.some(c=>rubric.get(c.id).critical&&!c.pass);
  const raw=g.criteria.filter(c=>c.pass).length/criteria.length;
  return {condition:a.conditionId,caseId:a.caseId,repeat:a.repeat,critical,raw,score:critical?0:raw};
 });
 const summary=plan.conditions.map(c=>{const rs=rows.filter(r=>r.condition===c.id);return {condition:c.id,runs:rs.length,mean:rs.reduce((s,r)=>s+r.score,0)/rs.length,criticalFailures:rs.filter(r=>r.critical).length}});
 const base='baseline';
 const pairs=plan.conditions.filter(c=>c.id!==base).map(c=>{let wins=0,ties=0,losses=0;for(const r of rows.filter(r=>r.condition===c.id)){const b=rows.find(x=>x.condition===base&&x.caseId===r.caseId&&x.repeat===r.repeat);if(r.score>b.score)wins++;else if(r.score===b.score)ties++;else losses++;}return {condition:c.id,against:base,wins,ties,losses}});
 return {status:'GRADED',grader:grades.grader,runs:rows.length,summary,pairs,rows,limitations:'Independent grading is asserted by the operator, not authenticated. Same synthetic tasks and paired repeats; no statistical or hiring-outcome claim. Identity disclosure invalidates this packet.'};
}
