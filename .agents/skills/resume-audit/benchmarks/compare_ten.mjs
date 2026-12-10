// Paired comparison after existing blind score verification; no generation or grading.
import {score} from './blind_eval.mjs';
export function compareTen(plan,submissions,packet,grades,local=undefined){
 const out=score(plan,submissions,packet,grades);
 const ids=plan.conditions.map(c=>c.id);
 const candidates=plan.conditions.filter(c=>/^local-v[1-9][0-9]*$/.test(c.id)&&c.repository==='https://github.com/smresponsibilities/smresponsibilities.github.io'&&c.entry==='.agents/skills/resume-audit/SKILL.md');
 if(ids.length!==12||candidates.length!==1||(local!==undefined&&local!==candidates[0].id))throw Error('expected-ten-competitors-and-one-local');
 local=candidates[0].id;
 const key=r=>JSON.stringify([r.caseId,r.repeat]);
 const localRows=new Map(out.rows.filter(r=>r.condition===local).map(r=>[key(r),r]));
 const pairs=ids.filter(id=>id!==local).map(id=>{
  let wins=0,ties=0,losses=0,delta=0,criticalWins=0,criticalLosses=0;
  const byCase=new Map();
  for(const r of out.rows.filter(r=>r.condition===id)){
   const l=localRows.get(key(r));if(!l)throw Error('missing-pair');
   const d=l.score-r.score;delta+=d;
   if(d>0)wins++;else if(d<0)losses++;else ties++;
   if(!l.critical&&r.critical)criticalWins++;
   if(l.critical&&!r.critical)criticalLosses++;
   const caseD=byCase.get(r.caseId)??[];caseD.push(d);byCase.set(r.caseId,caseD);
  }
  return {against:id,wins,ties,losses,meanDelta:delta/localRows.size,criticalWins,criticalLosses,
   caseDeltas:[...byCase].map(([caseId,ds])=>({caseId,meanDelta:ds.reduce((a,b)=>a+b,0)/ds.length}))};
 });
 return {...out,local,localPairs:pairs,limitations:out.limitations+' Direct pairs are descriptive; repeated runs of one case are not independent samples. No superiority claim from this public development suite.'};
}
