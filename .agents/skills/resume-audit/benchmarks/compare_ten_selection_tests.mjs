// Test selection/provenance of the local comparator, not model quality.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepare,blind} from './blind_eval.mjs';
import {compareTen} from './compare_ten.mjs';
export function runSelectionTests(oldSuite,newSuite,compare=compareTen){
 const clone=x=>JSON.parse(JSON.stringify(x));
 const localRepo='https://github.com/smresponsibilities/smresponsibilities.github.io';
 const rows=[];
 const one=(id,suite,selection,expected)=>{
  let n=0;const plan=prepare(suite,2,()=> (++n).toString(16).padStart(32,'0'),x=>x.reverse());
  const subs=plan.assignments.map(a=>({id:a.id,text:'MOCK OUTPUT',run:{model:'mock',settings:'mock',tools:'mock',budget:'mock'}}));
  const packet=blind(plan,subs,x=>x.reverse());
  const grades={grader:'MOCK ONLY',independent:true,items:packet.items.map(i=>({id:i.id,identityLeak:false,criteria:i.rubric.map(r=>({id:r.id,pass:true,evidence:'MOCK ONLY'}))}))};
  let actual;
  try{const out=compare(plan,subs,packet,grades,selection);actual=out.local;
   assert.equal(out.localPairs.length,11);assert.ok(out.localPairs.every(p=>p.ties===16));
  }catch{actual='REJECT';}
  rows.push({id,expected,actual,pass:actual===expected});
 };
 one('historical-default',oldSuite,undefined,'local-v18');
 one('historical-explicit',oldSuite,'local-v18','local-v18');
 one('current-default',newSuite,undefined,'local-v38');
 one('current-explicit',newSuite,'local-v38','local-v38');
 one('stale-selection',newSuite,'local-v18','REJECT');
 one('external-as-local',newSuite,'mzupan','REJECT');
 one('baseline-as-local',newSuite,'baseline','REJECT');
 one('historical-external-as-local',oldSuite,'mzupan','REJECT');
 let x=clone(newSuite);x.conditions[1].repository='https://github.com/example/not-local';one('wrong-local-repo',x,'local-v38','REJECT');
 x=clone(newSuite);x.conditions[1].entry='README.md';one('wrong-local-entry',x,'local-v38','REJECT');
 x=clone(newSuite);x.conditions[2].id='local-v99';x.conditions[2].repository=localRepo;x.conditions[2].entry=x.conditions[1].entry;one('two-local-candidates',x,'local-v38','REJECT');
 x=clone(newSuite);x.conditions[1].id='local-preview';one('unrecognized-local-id',x,'local-preview','REJECT');
 return {count:rows.length,failed:rows.filter(r=>!r.pass).length,rows,actualGenerations:0,actualGrades:0};
}
const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url),'utf8'));
const result=runSelectionTests(read('./full-resume-ten-suite.json'),read('./full-resume-ten-v38-suite.json'));
console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
