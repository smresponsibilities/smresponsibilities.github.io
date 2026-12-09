// Editorial scorecard arithmetic only. Human/agent must assign grounded dimension scores.
export const weights=Object.freeze({education:10,experience:20,projects:20,measurement:20,ownership:10,skills:10,presentation:10});
export function scorecard(input){
 if(!input||typeof input!=='object'||!['internship','new-grad','early-career'].includes(input.stage)||typeof input.target!=='string'||!input.target.trim()||!Array.isArray(input.dimensions)||input.dimensions.length!==7)return {status:'NOT TESTED',reason:'invalid-input'};
 const seen=new Set();
 for(const d of input.dimensions){
  if(!d||!Object.hasOwn(weights,d.id)||seen.has(d.id)||!Number.isInteger(d.points)||d.points<0||d.points>weights[d.id]||typeof d.reason!=='string'||!d.reason.trim()||d.basis!=='inspected-resume')return {status:'NOT TESTED',reason:'invalid-dimension'};
  seen.add(d.id);
 }
 if(!Array.isArray(input.blockers)||input.blockers.some(b=>typeof b!=='string'||!b.trim()))return {status:'NOT TESTED',reason:'invalid-blockers'};
 return {status:'EDITORIAL REVIEW',total:input.dimensions.reduce((n,d)=>n+d.points,0),maximum:100,releaseReady:input.blockers.length?'BLOCKED':'NOT CERTIFIED',limitations:'Subjective rubric, not ATS or hiring probability. No credit for planned or unfilled evidence. Human review of scoring reasons required.'};
}
export function draftReview(text){
 if(typeof text!=='string'||!text.trim())return {status:'NOT TESTED'};
 const flags=[];
 if(/\[\s*X\s*:|\b(?:TODO|TBD|YOUR_[A-Z_]+)\b|WORKING DRAFT|NOT FOR SUBMISSION/i.test(text))flags.push('draft-placeholder');
 return {status:flags.length?'BLOCKED':'REVIEW',flags,limitations:'Text cue only; inspect hyperlinks and final render separately.'};
}
