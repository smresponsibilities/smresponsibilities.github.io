// Advisory detail-question cues for explicitly identified experience/project bullets.
// No semantic approval, scoring, rewrite, or factual inference. Exact narrow generic patterns.
import {inspectWriting} from './writing.mjs';
const original=new Set(['vague-opener','promotional-language','first-person-opener','explicit-self-passive']);
const generic=/^(?:(?:built|developed|created|designed|implemented)\s+(?:(?:a|an|the)\s+)?(?:application|app|website|software|system|platform|tool|features|reports)|(?:managed|led|supervised)\s+(?:(?:a|the)\s+)?(?:team|project|department)|(?:maintained|updated|supported)\s+(?:(?:a|an|the)\s+)?(?:software|system|application|app|website|platform)|(?:handled|processed|answered)\s+(?:(?:the)\s+)?(?:customer requests|customer queries|support tickets|requests)|(?:fixed|resolved|debugged)\s+(?:(?:the)\s+)?(?:bugs|issues|errors)|(?:tested|validated)\s+(?:(?:a|the)\s+)?(?:system|software|application|app)|(?:worked on|helped with)\s+(?:(?:a|an|the)\s+)?(?:backend|frontend|project|application|software))\.?$/iu;
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const questions={
 contribution:'What specific component, responsibility, or problem did you personally handle?',
 implementation:'What specific component or behavior did you implement, and how?',
 operations:'What specific operational issue, responsibility, or system behavior did you handle?',
 testing:'What behavior or failure mode did you test, and what was observed?',
 leadership:'What responsibility or decision did you own, and what was the scope?'
};
function questionFor(t){
 if(/^(?:managed|led|supervised)\b/i.test(t))return 'leadership';
 if(/^(?:tested|validated)\b/i.test(t))return 'testing';
 if(/^(?:maintained|updated|supported|handled|processed|answered)\b/i.test(t))return 'operations';
 if(/^(?:built|developed|created|designed|implemented|fixed|resolved|debugged)\b/i.test(t))return 'implementation';
 return 'contribution';
}
export function inspectBulletContext(sites){
 if(!Array.isArray(sites)||!sites.length||sites.length>2000)return {status:'NOT TESTED',issues:['invalid-sites'],rows:[]};
 const seen=new Set(),rows=[];let bytes=0;
 for(const s of sites){
  if(!s||typeof s!=='object'||Array.isArray(s)||!validId(s.id)||seen.has(s.id)||typeof s.text!=='string'||!s.text.trim()||s.text.length>4096||/[\r\n\u0000-\u001f\u007f]/u.test(s.text)||!['experience','project','other'].includes(s.kind)||!['unknown','available','unavailable'].includes(s.detailEvidence))return {status:'NOT TESTED',issues:['invalid-site'],rows:[]};
  bytes+=s.text.length;if(bytes>2_000_000)return {status:'NOT TESTED',issues:['input-too-large'],rows:[]};
  seen.add(s.id);
  const t=s.text.normalize('NFC').trim().replace(/ +/g,' ');
  const old=inspectWriting('- '+t).findings.map(x=>x.code);
  const baselineReview=old.some(x=>original.has(x));
  // Only a whole generic task phrase in a declared work/project bullet. No stripping of qualifications.
  const detailCue=s.kind!=='other'&&generic.test(t);
  let action='NONE',questionCode=null;
  if(detailCue){
   if(s.detailEvidence==='available')action='INSPECT EXISTING EVIDENCE';
   else if(s.detailEvidence==='unknown'){action='ASK IF MATERIAL';questionCode=questionFor(t);}
   else action='PRESERVE HONEST QUALITATIVE WORDING';
  }
  rows.push({id:s.id,baselineReview,writingCodes:old,detailCue,reviewCue:baselineReview||detailCue,action,questionCode});
 }
 return {status:'REVIEW',rows,questions,limitations:'Generic whole-phrase cues only. No cue is not evidence of quality. Inspect the entire role/project and existing evidence first. Ask at most one material question per contribution; do not demand numbers or invent method, scope, outcomes or ownership. Purpose is not an observed result. No approval or hiring score.'};
}
