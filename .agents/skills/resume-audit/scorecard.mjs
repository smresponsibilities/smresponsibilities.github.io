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
