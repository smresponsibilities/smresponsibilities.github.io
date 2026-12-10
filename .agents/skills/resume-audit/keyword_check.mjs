// Literal coverage, not evidence of proficiency or an ATS score.
const norm=s=>s.normalize('NFKC').replace(/\s+/gu,' ').trim();
const esc=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
const valid=s=>typeof s==='string'&&norm(s).length>0&&norm(s).length<=120;
export function termPresent(term,body){
 if(!valid(term)||typeof body!=='string')return false;
 return new RegExp('(?<![\\p{L}\\p{N}_+#])'+esc(norm(term))+'(?![\\p{L}\\p{N}_+#])','iu').test(norm(body));
}
export function coverage(x){
 if(!x||!Array.isArray(x.requirements)||!Array.isArray(x.sections)||!Array.isArray(x.artifacts))return {status:'NOT TESTED',reason:'invalid-input'};
 const unique=a=>a.every(v=>v&&typeof v.id==='string'&&v.id.length>0)&&new Set(a.map(v=>v.id)).size===a.length;
 if(!unique(x.requirements)||!unique(x.sections)||!unique(x.artifacts)||x.requirements.some(r=>!['required','preferred'].includes(r.importance)||!valid(r.term)||!Array.isArray(r.aliases)||r.aliases.some(a=>!valid(a)))||x.sections.some(s=>!['skills','experience','projects','education','other'].includes(s.kind)||typeof s.text!=='string')||x.artifacts.some(a=>typeof a.text!=='string'))return {status:'NOT TESTED',reason:'invalid-input'};
 const rows=x.requirements.map(r=>{
  const terms=[r.term,...r.aliases],hits=x.sections.filter(s=>terms.some(t=>termPresent(t,s.text)));
  const exact=hits.some(s=>termPresent(r.term,s.text));
  return {id:r.id,importance:r.importance,lexical:hits.length?(exact?'exact':'alias-only'):'missing',sections:hits.map(s=>s.id),skillsOnly:hits.length>0&&hits.every(s=>s.kind==='skills'),lostIn:hits.length?x.artifacts.filter(a=>!terms.some(t=>termPresent(t,a.text))).map(a=>a.id):[],semanticReview:hits.length?'REQUIRED':'NOT TESTED'};
 });
 const counts=Object.fromEntries(['required','preferred'].map(p=>[p,{total:rows.filter(r=>r.importance===p).length,present:rows.filter(r=>r.importance===p&&r.lexical!=='missing').length}]));
 return {status:'REVIEW',rows,counts,artifactCheck:x.artifacts.length?'RUN':'NOT TESTED',limitations:'Literal presence only. Review context, negation, ambiguous acronyms, evidence and eligibility independently.'};
}
