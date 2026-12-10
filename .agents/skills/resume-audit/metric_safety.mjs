// V24: conservative safety guard around the historical V21 advisory.
// Keep historical signals visible; never promote a review or authenticate evidence.
import {inspectMetricRelations} from './metric_relations.mjs';
import {canonicalQuantity} from './metric_quantity.mjs';

const maxChars=2_000_000,maxReferences=20_000,maxPerSite=100,maxWorkChars=8_000_000;
const oversizedNumber=/[0-9][0-9,.]{127,}/u;
const fields=['fact','snippet','quote'];
const unsafe=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff\uD800-\uDFFF]/u;
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const nonempty=x=>typeof x==='string'&&x.trim().length>0;
const normalized=x=>x.normalize('NFC').replace(/\s+/gu,' ').trim();
const blocked=code=>({status:'NOT TESTED',issues:[code],rows:[]});
const count='(?:0|[1-9][0-9]{0,2}(?:,[0-9]{3})+|[1-9][0-9]{0,14})';
const number=count+'(?:\\.[0-9]{1,12})?';
const units='(?:mm|cm|km|millimeters?|millimetres?|centimeters?|centimetres?|meters?|metres?|kilometers?|kilometres?|mg|g|kg|milligrams?|grams?|kilograms?|ms|milliseconds?|seconds?|secs?|minutes?|mins?|hours?|hrs?)';
// Match the historical token shape against the original digit-normalized sentence.
// An unchanged surrounding sentence is necessary, not sufficient: inspect local token context.
const tokenPattern=new RegExp('(?<![\\p{L}\\p{N}.,+\\-−])('+number+')(?:\\s+('+units+'))?(?![\\p{L}\\p{N}]|[.,]\\d)','gu');
const identifierPrefix=/(?:^|[\s([{])(?:version|ver|release|build|revision|rev|tag|ticket|issue|case|option|choice|mode|profile|preset|phase|stage|step|chapter|section|figure|table|item|type|class|grade|level|model|standard|protocol|iso|rfc|http|https|tls|ssl|python|java|javascript|node(?:\.js)?|react|windows|ubuntu|android|ios|api|port|id|identifier|label|serial|sku|cve|team|group|room|route|exit|part|project|code)(?:\s+(?:number|no\.?|id|label))?[\s:#-]*$/i;
const identitySuffix=/^\s+(?:profile|preset|mode|class|grade|level|config(?:uration)?|version|variant|label|identifier|id|code|series|model)\b/i;
const compound=/^\s*(?:[/⁄·×^*−–—-]|per\b)/u;
const initialAction=/^(?:Processed|Handled|Served|Completed|Resolved|Tested|Migrated|Validated|Reviewed|Generated|Imported|Exported|Analyzed|Analysed|Recorded|Measured|Selected|Created|Built|Used|Wrote|Ran|Worked|Fixed|Implemented|Reduced|Increased|Maintained)$/u;
const nonCountNext=/^(?:is|are|was|were|be|been|being|has|have|had|will|would|can|could|should|shall|may|might|must|and|or|but|as|at|by|in|on|to|from|for|with|the|a|an|this|that|these|those|it|they|we|you)\b/i;
function clearQuantityContext(text){
 const x=canonicalQuantity(text);
 if(!x||!x.count||x.count>64)return false;
 const matches=[...x.digits.matchAll(tokenPattern)];
 if(matches.length!==x.count)return false;
 for(const m of matches){
  const before=x.digits.slice(0,m.index),after=x.digits.slice(m.index+m[0].length);
  const previous=before.match(/([\p{L}][\p{L}\p{N}_.-]*)\s*$/u)?.[1];
  if(identifierPrefix.test(before)||identitySuffix.test(after)||compound.test(after)||/[/⁄·×^*−–—-]\s*$/u.test(before))return false;
  if(previous&&/^\p{Lu}/u.test(previous)&&!(before.trim()===previous&&initialAction.test(previous)))return false;
  if(m[2]){
   if(/^(?:g|mg|kg|grams?|milligrams?|kilograms?)$/.test(m[2])&&/\b(?:acceleration|gravity|gravitational|g-force|gee-force)\b/i.test(x.digits))return false;
   continue;
  }
  if(/^\s*%/.test(after))continue;
  if(m[1].includes('.'))return false;
  // Require an adjacent lowercase count/object word; this is not semantic POS tagging.
  if(!/^\s+[a-z][a-z-]*\b/u.test(after)||nonCountNext.test(after.trim()))return false;
 }
 return true;
}
function rawFields(e){
 const raw=['snippet','quote'].filter(k=>nonempty(e[k]));
 return (raw.length?raw:['fact']).map(k=>e[k]);
}
function preflight(sites,evidence){
 if(!Array.isArray(sites)||!Array.isArray(evidence)||sites.length>2000||evidence.length>2000)return 'invalid-input';
 let chars=0,refs=0,work=0,sourceChars=0,wordOnlySites=0;
 const sizes=new Map();
 for(const e of evidence){
  if(!object(e))return 'invalid-evidence';
  let size=0;
  for(const k of [...fields,'id','scopeId','confidence','sourceKind']){
   if(typeof e[k]==='string'){
    chars+=e[k].length;size+=e[k].length;
    if(fields.includes(k)&&oversizedNumber.test(e[k]))return 'numeric-token-budget-exceeded';
   }
   if(chars>maxChars)return 'input-budget-exceeded';
  }
  sizes.set(e.id,size);sourceChars+=size;
 }
 for(const s of sites){
  if(!object(s)||!Array.isArray(s.evidenceIds))return 'invalid-site';
  if(s.evidenceIds.length>maxPerSite)return 'reference-budget-exceeded';
  refs+=s.evidenceIds.length;if(refs>maxReferences)return 'reference-budget-exceeded';
  for(const k of ['path','text','scopeId'])if(typeof s[k]==='string')chars+=s[k].length;
  if(typeof s.text==='string'){
   if(oversizedNumber.test(s.text))return 'numeric-token-budget-exceeded';
   if(!/\p{N}/u.test(s.text))wordOnlySites++;
  }
  for(const id of s.evidenceIds){if(typeof id!=='string')return 'invalid-site';chars+=id.length;work+=sizes.get(id)??0;}
  // Historical word-only review can revalidate the full evidence ledger for each site.
  if(work+wordOnlySites*sourceChars>maxWorkChars)return 'processing-budget-exceeded';
  if(chars>maxChars)return 'input-budget-exceeded';
 }
 return null;
}
export function inspectMetricSafety(sites,evidence){
 const problem=preflight(sites,evidence);
 if(problem)return blocked(problem);
 const base=inspectMetricRelations(sites,evidence);
 if(base.status==='NOT TESTED')return base;
 const byId=new Map(evidence.map(e=>[e.id,e]));
 const rows=base.rows.map((row,i)=>{
  const s=sites[i],bound=s.evidenceIds.map(id=>byId.get(id)).filter(Boolean);
  const reasons=[];
  // Preserve the original state and expose a separate effective review state.
  if(unsafe.test(s.text)||bound.some(e=>fields.some(k=>typeof e[k]==='string'&&unsafe.test(e[k]))))reasons.push('invisible-or-control-review');
  if(row.priority==='QUANTITY NOTATION REVIEW'){
   const excerpts=bound.flatMap(rawFields);
   if(!clearQuantityContext(s.text)||!excerpts.length||!excerpts.every(clearQuantityContext))reasons.push('ambiguous-quantity-context');
  }
  if(row.state==='EXACT MATCH'&&bound.length>1){
   const expected=normalized(s.text);
   if(bound.some(e=>rawFields(e).some(x=>!nonempty(x)||normalized(x)!==expected)))reasons.push('conflicting-bound-evidence');
  }
  const priority=reasons.length?'UNRESOLVED':row.priority;
  const relation=reasons.length?'ABSTAIN':row.relation;
  const state=reasons.length||row.wordReview?'REVIEW':row.state;
  const code=reasons.length?'metric-safety-review':row.wordReview&&row.state==='NOT APPLICABLE'?'word-numeric-review':row.code;
  const semantic=reasons.length||row.wordReview?'UNRESOLVED':row.semantic;
  return {...row,legacyState:row.state,legacyCode:row.code,legacySemantic:row.semantic,legacyPriority:row.priority,legacyRelation:row.relation,state,code,semantic,priority,relation,guardReasons:reasons,effectiveState:state};
 });
 return {...base,rows,legacyCounts:base.counts,legacyQuantityCounts:base.quantityCounts,legacyRelationCounts:base.relationCounts,
  counts:{exact:rows.filter(r=>r.state==='EXACT MATCH').length,review:rows.filter(r=>r.state==='REVIEW').length,notApplicable:rows.filter(r=>r.state==='NOT APPLICABLE').length,formatEquivalent:rows.filter(r=>r.semantic==='FORMAT EQUIVALENT').length,aliasReview:rows.filter(r=>r.semantic==='ALIAS REVIEW').length,unresolved:rows.filter(r=>r.semantic==='UNRESOLVED').length},
  quantityCounts:{notation:rows.filter(r=>r.priority==='QUANTITY NOTATION REVIEW').length,unresolved:rows.filter(r=>r.priority==='UNRESOLVED').length,wordReview:rows.filter(r=>r.wordReview).length},
  relationCounts:{entailment:rows.filter(r=>r.relation==='ENTAILMENT').length,contradiction:rows.filter(r=>r.relation==='CONTRADICTION').length,abstain:rows.filter(r=>r.relation==='ABSTAIN').length},
  guardCounts:{guarded:rows.filter(r=>r.guardReasons.length>0).length,review:rows.filter(r=>r.effectiveState==='REVIEW').length},
  safetyLimitations:'Token-context gate for notation equivalence, conflicting exact-source bindings, invisible/control characters and aggregate input/reference, repeated-processing and numeric-token budgets. Word-only numeric cues also remain REVIEW. Primary state and effectiveState agree; legacyState preserves historical output. Use state and priority for advisory review. No cue or exact text is not factual approval. Unknown technical contexts and legitimate formatting may require manual review. Scope, policy, source truth and approval remain separate.'};
}
