import assert from 'node:assert/strict';
import {qualityCoverage,qualityScore,qualityWeights} from './scorecard.mjs';
export function runCoverageTests(coverage=qualityCoverage){
 const base=()=>({stage:'new-grad',target:'Synthetic role',eligibility:'unknown',eligibilityReason:'not confirmed',blockers:[],dimensions:Object.entries(qualityWeights).map(([id,points])=>({id,points,reason:'synthetic reviewed evidence',basis:'inspected-resume-and-source',assessment:'assessed'}))});
 const unknown=(x,i)=>Object.assign(x.dimensions[i],{points:null,assessment:'unknown',basis:'not-inspected',reason:'source unavailable'});
 const rows=[];
 const one=(id,mutate,check)=>{const x=base();mutate(x);try{const out=coverage(x);rows.push({id,pass:!!check(out,x)});}catch{rows.push({id,pass:false});}};
 one('complete',()=>{},r=>r.total===100&&r.coveragePercent===100&&r.status==='DOCUMENT QUALITY REVIEW');
 one('legacy-parity',()=>{},(r,x)=>r.total===qualityScore(x).total&&r.releaseReady===qualityScore(x).releaseReady);
 one('unknown-fidelity',x=>unknown(x,0),r=>r.total===null&&r.coveragePercent===75&&r.observedPoints===75&&r.status==='PARTIAL DOCUMENT REVIEW');
 one('unknown-all',x=>x.dimensions.forEach((d,i)=>unknown(x,i)),r=>r.total===null&&r.coveragePercent===0&&r.observedPoints===0&&r.unknownDimensions.length===6);
 one('zero-is-assessed',x=>{x.dimensions[0].points=0},r=>r.total===75&&r.coveragePercent===100);
 one('blocked-partial',x=>{unknown(x,0);x.blockers=['privacy']},r=>r.total===null&&r.releaseReady==='BLOCKED');
 one('unknown-with-points',x=>{unknown(x,0);x.dimensions[0].points=0},r=>r.status==='NOT TESTED');
 one('unknown-with-inspected-basis',x=>{unknown(x,0);x.dimensions[0].basis='inspected-resume-and-source'},r=>r.status==='NOT TESTED');
 one('unknown-not-applicable',x=>x.dimensions[0].assessment='NA',r=>r.status==='NOT TESTED');
 one('duplicate-domain',x=>x.dimensions[1].id=x.dimensions[0].id,r=>r.status==='NOT TESTED');
 one('missing-domain',x=>x.dimensions.pop(),r=>r.status==='NOT TESTED');
 one('invalid-eligibility-with-unknown',x=>{unknown(x,0);x.eligibility='yes'},r=>r.status==='NOT TESTED');
 one('invalid-blocker-with-unknown',x=>{unknown(x,0);x.blockers=[false]},r=>r.status==='NOT TESTED');
 one('no-assessment',x=>delete x.dimensions[0].assessment,r=>r.status==='NOT TESTED');
 return {count:rows.length,failed:rows.filter(r=>!r.pass).length,rows};
}
const result=runCoverageTests();
console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
