import assert from 'node:assert/strict';
import {qualityWeights,qualityScore,scorecard,weights,stages} from './scorecard.mjs';
const base=()=>({stage:'internship',target:'general SWE',eligibility:'unknown',eligibilityReason:'No exact posting',dimensions:Object.entries(qualityWeights).map(([id,points])=>({id,points,reason:'Synthetic source match',basis:'inspected-resume-and-source'})),blockers:[]});
const legacy=()=>({stage:'experienced',target:'systems',dimensions:Object.entries(weights).map(([id,w])=>({id,points:w/2,reason:'Synthetic source',basis:'inspected-resume'})),blockers:[]});
let checks=0;
function check(value,label){assert.ok(value,label);checks++}
check(qualityScore(base()).total===100,'quality sum');
check(qualityScore({...base(),eligibility:'not-met'}).total===100,'eligibility distinct');
check(qualityScore({...base(),blockers:['unverified claim']}).releaseReady==='BLOCKED','release block');
check(qualityScore(base()).releaseReady==='NOT CERTIFIED','no certification');
check(qualityScore({...base(),eligibility:'unknown',eligibilityReason:''}).status==='NOT TESTED','eligibility reason');
check(qualityScore({...base(),eligibility:'guaranteed'}).status==='NOT TESTED','invalid eligibility');
check(qualityScore({...base(),blockers:Array(1)}).status==='NOT TESTED','sparse blocker');
check(scorecard({...legacy(),blockers:Array(1)}).status==='NOT TESTED','legacy sparse blocker');
check(scorecard(legacy()).total===50,'experienced legacy support');
for(const stage of stages){check(qualityScore({...base(),stage}).total===100,'stage independent arithmetic');check(scorecard({...legacy(),stage}).stage===stage,'legacy stage');}
for(const id of Object.keys(qualityWeights)){
 const x=base();x.dimensions.find(d=>d.id===id).points=0;
 check(qualityScore(x).total===100-qualityWeights[id],'dimension deduction '+id);
 const y=base();y.dimensions.find(d=>d.id===id).basis='planned';
 check(qualityScore(y).status==='NOT TESTED','planned evidence '+id);
}
for(const points of [-1,26,1.5,NaN,Infinity,'25',null]){const x=base();x.dimensions[0].points=points;check(qualityScore(x).status==='NOT TESTED','invalid points');}
const dup=base();dup.dimensions[1]=dup.dimensions[0];check(qualityScore(dup).status==='NOT TESTED','duplicate');
const sparse=base();delete sparse.dimensions[0];check(qualityScore(sparse).status==='NOT TESTED','sparse dimension');
check(qualityScore({...base(),stage:'unknown'}).status==='NOT TESTED','unknown stage');
check(qualityScore({...base(),target:' '}).status==='NOT TESTED','empty target');
console.log(JSON.stringify({passed:checks}));
