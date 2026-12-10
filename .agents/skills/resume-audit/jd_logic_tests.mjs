import assert from 'node:assert/strict';
import {evaluateLogic} from './jd_logic.mjs';
const states=['supported','restricted','not-met','unknown','partial'];
const atom=(id,state,requirementId='R1')=>({id,requirementId,state,reviewed:state!=='unknown',factIds:state==='unknown'?[]:['F'+id]});
const leaf=atomId=>({atomId});
const fixture=(op,a,b)=>({schema:1,requirements:[{id:'R1',category:'eligibility'}],atoms:[atom('A',a),atom('B',b)],groups:[{requirementId:'R1',reviewed:true,tree:{op,children:[leaf('A'),leaf('B')]}}]});
// Frozen truth table, rows and columns in states order.
const expected={
 all:[['supported','restricted','not-met','unknown','unknown'],['restricted','restricted','not-met','unknown','unknown'],['not-met','not-met','not-met','not-met','not-met'],['unknown','unknown','not-met','unknown','unknown'],['unknown','unknown','not-met','unknown','unknown']],
 any:[['supported','supported','supported','supported','supported'],['supported','restricted','restricted','restricted','restricted'],['supported','restricted','not-met','unknown','unknown'],['supported','restricted','unknown','unknown','unknown'],['supported','restricted','unknown','unknown','unknown']]
};
let passed=0;
for(const op of ['all','any'])for(let i=0;i<states.length;i++)for(let j=0;j<states.length;j++){
 const r=evaluateLogic(fixture(op,states[i],states[j]));
 assert.equal(r.status,'REVIEW');assert.equal(r.rows[0].state,expected[op][i][j]);passed++;
}
const cases=[
 ['unknown is not proven ineligible',x=>{},'REVIEW','UNKNOWN'],
 ['preferred failure not eligibility',x=>{x.requirements[0].category='preferred';x.atoms[0]=atom('A','not-met');x.atoms[1]=atom('B','not-met');},'REVIEW','NOT TESTED'],
 ['unmapped hard gate',x=>{x.requirements.push({id:'R2',category:'eligibility'});x.atoms[0]=atom('A','supported');x.atoms[1]=atom('B','supported');},'REVIEW','UNKNOWN'],
 ['explicit blocker',x=>{x.atoms[0]=atom('A','not-met');x.atoms[1]=atom('B','not-met');},'REVIEW','NOT MET'],
 ['private qualifying alternative',x=>{x.atoms[0]=atom('A','restricted');x.atoms[1]=atom('B','not-met');},'REVIEW','RESTRICTED'],
 ['unreviewed support',x=>{x.atoms[0]=atom('A','supported');x.atoms[0].reviewed=false;},'FAIL'],
 ['unreviewed noncompliance',x=>{x.atoms[0]=atom('A','not-met');x.atoms[0].factIds=[];},'FAIL'],
 ['unreviewed decomposition',x=>x.groups[0].reviewed=false,'FAIL'],
 ['cross requirement',x=>{x.requirements.push({id:'R2',category:'required'});x.atoms[0].requirementId='R2';},'FAIL'],
 ['unused evidence branch',x=>x.atoms.push(atom('C','unknown')),'FAIL'],
 ['duplicate atom',x=>x.atoms.push({...x.atoms[0]}),'FAIL'],
 ['duplicate group',x=>x.groups.push({...x.groups[0]}),'FAIL'],
 ['empty group',x=>x.groups[0].tree.children=[],'FAIL'],
 ['repeat atom',x=>x.groups[0].tree.children=[leaf('A'),leaf('A')],'FAIL'],
 ['invalid tree operator',x=>x.groups[0].tree.op='xor','FAIL'],
 ['nested degree and experience or equivalent',x=>{x.atoms=[atom('A','supported'),atom('B','not-met'),atom('C','supported')];x.groups[0].tree={op:'any',children:[{op:'all',children:[leaf('A'),leaf('B')]},leaf('C')]};},'REVIEW','SUPPORTED'],
 ['no confirmed equivalent',x=>{x.atoms=[atom('A','supported'),atom('B','not-met'),atom('C','unknown')];x.groups[0].tree={op:'any',children:[{op:'all',children:[leaf('A'),leaf('B')]},leaf('C')]};},'REVIEW','UNKNOWN'],
 ['overdeep tree',x=>{let node=leaf('A');for(let i=0;i<20;i++)node={op:'all',children:[node,leaf('B')]};x.groups[0].tree=node;},'FAIL'],
];
for(const [name,mutate,status,eligibility] of cases){const x=fixture('any','not-met','unknown');mutate(x);const r=evaluateLogic(x);assert.equal(r.status,status,name);if(eligibility)assert.equal(r.eligibility,eligibility,name);passed++;}
console.log(JSON.stringify({passed,truthTable:50,edgeCases:cases.length},null,2));
