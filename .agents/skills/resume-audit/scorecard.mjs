// Editorial scorecard arithmetic only. Human/agent must assign grounded dimension scores.
export const weights=Object.freeze({education:10,experience:20,projects:20,measurement:20,ownership:10,skills:10,presentation:10});
export const stages=Object.freeze(['internship','new-grad','early-career','mid-career','senior','staff-plus','career-change','experienced','research']);
export function scorecard(input){
 if(!input||typeof input!=='object'||!stages.includes(input.stage)||typeof input.target!=='string'||!input.target.trim()||!Array.isArray(input.dimensions)||input.dimensions.length!==7)return {status:'NOT TESTED',reason:'invalid-input'};
 const seen=new Set();
 for(const d of input.dimensions){
  if(!d||!Object.hasOwn(weights,d.id)||seen.has(d.id)||!Number.isInteger(d.points)||d.points<0||d.points>weights[d.id]||typeof d.reason!=='string'||!d.reason.trim()||d.basis!=='inspected-resume')return {status:'NOT TESTED',reason:'invalid-dimension'};
  seen.add(d.id);
 }
 if(!Array.isArray(input.blockers)||[...input.blockers].some(b=>typeof b!=='string'||!b.trim()))return {status:'NOT TESTED',reason:'invalid-blockers'};
 return {status:'EDITORIAL REVIEW',stage:input.stage,target:input.target,total:input.dimensions.reduce((n,d)=>n+d.points,0),maximum:100,releaseReady:input.blockers.length?'BLOCKED':'NOT CERTIFIED',limitations:'Subjective rubric, not ATS or hiring probability. No credit for planned or unfilled evidence. Human review of scoring reasons required.'};
}
export function draftReview(text){
 if(typeof text!=='string'||!text.trim())return {status:'NOT TESTED'};
 const flags=[];
 if(/\[\s*X\s*:|\b(?:TODO|TBD|YOUR_[A-Z_]+)\b|WORKING DRAFT|NOT FOR SUBMISSION/i.test(text))flags.push('draft-placeholder');
 return {status:flags.length?'BLOCKED':'REVIEW',flags,limitations:'Text cue only; inspect hyperlinks and final render separately.'};
}

// Document quality is separate from opportunity, seniority and candidate experience.
export const qualityWeights=Object.freeze({fidelity:25,clarity:20,technicalSpecificity:15,relevance:15,ownership:10,presentation:15});
export function qualityScore(input){
 const invalid=reason=>({status:'NOT TESTED',reason});
 if(!input||typeof input!=='object'||!stages.includes(input.stage)||typeof input.target!=='string'||!input.target.trim()||!Array.isArray(input.dimensions)||input.dimensions.length!==Object.keys(qualityWeights).length)return invalid('invalid-input');
 if(!['met','not-met','unknown','not-applicable'].includes(input.eligibility)||typeof input.eligibilityReason!=='string'||!input.eligibilityReason.trim())return invalid('invalid-eligibility');
 const seen=new Set();
 for(const d of input.dimensions){
  if(!d||!Object.hasOwn(qualityWeights,d.id)||seen.has(d.id)||!Number.isInteger(d.points)||d.points<0||d.points>qualityWeights[d.id]||typeof d.reason!=='string'||!d.reason.trim()||d.basis!=='inspected-resume-and-source')return invalid('invalid-dimension');
  seen.add(d.id);
 }
 if(!Array.isArray(input.blockers)||[...input.blockers].some(b=>typeof b!=='string'||!b.trim()))return invalid('invalid-blockers');
 return {status:'DOCUMENT QUALITY REVIEW',stage:input.stage,target:input.target,total:input.dimensions.reduce((n,d)=>n+d.points,0),maximum:100,eligibility:input.eligibility,eligibilityReason:input.eligibilityReason,releaseReady:input.blockers.length?'BLOCKED':'NOT CERTIFIED',limitations:'Editorial document quality only; no candidate capability, hiring probability, ATS or verified eligibility claim. Compare only equivalent target and stage, or the same source before and after rewriting.'};
}

// V41: explicit coverage for an incomplete quality review, not a normalized partial score.
// All six core domains remain in the denominator. Unknown is never zero or a pass.
export function qualityCoverage(input){
 const invalid=reason=>({status:'NOT TESTED',reason});
 if(!input||typeof input!=='object'||!Array.isArray(input.dimensions)||input.dimensions.length!==Object.keys(qualityWeights).length)return invalid('invalid-input');
 const seen=new Set(),unknown=[],assessed=[];
 for(const d of input.dimensions){
  if(!d||!Object.hasOwn(qualityWeights,d.id)||seen.has(d.id)||typeof d.reason!=='string'||!d.reason.trim())return invalid('invalid-dimension');
  seen.add(d.id);
  if(d.assessment==='unknown'){
   if(d.points!==null||d.basis!=='not-inspected')return invalid('invalid-unknown');
   unknown.push(d.id);
  }else if(d.assessment==='assessed'){
   if(!Number.isInteger(d.points)||d.points<0||d.points>qualityWeights[d.id]||d.basis!=='inspected-resume-and-source')return invalid('invalid-dimension');
   assessed.push(d);
  }else return invalid('invalid-assessment');
 }
 // Reuse all ordinary target, eligibility and blocker validation. Temporary zeros
 // are validation-only; never expose their sum for unknown dimensions.
 const validated=qualityScore({...input,dimensions:input.dimensions.map(d=>d.assessment==='unknown'?{...d,points:0,basis:'inspected-resume-and-source'}:d)});
 if(validated.status==='NOT TESTED')return validated;
 const assessedWeight=assessed.reduce((n,d)=>n+qualityWeights[d.id],0);
 const observedPoints=assessed.reduce((n,d)=>n+d.points,0);
 return {...validated,status:unknown.length?'PARTIAL DOCUMENT REVIEW':validated.status,total:unknown.length?null:validated.total,
  assessedWeight,coveragePercent:assessedWeight,observedPoints,assessedDimensions:assessed.length,unknownDimensions:unknown.sort(),
  limitations:'Subjective document review; unknown dimensions are unscored, not failures or passes. No normalized partial score. Full total available only when all six domains are assessed. No ATS, hiring, factual approval or release certification.'};
}
