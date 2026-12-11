// Reviewed metric inventory -> draft reconciliation. No extraction, semantics or approval.
// Each material source metric gets one disposition; compare exact reviewed phrases.
export function reconcileMetrics(records, decisions, draft){
 const invalid=reason=>({status:'NOT TESTED',reason});
 const str=v=>typeof v==='string'&&v.trim().length>0;
 if(!Array.isArray(records)||!records.length||!Array.isArray(decisions)||typeof draft!=='string'||!draft.trim())return invalid('invalid-input');
 const states=['verified','observed-qualified','unverified','restricted'];
 const ids=new Set();
 for(const r of records){
  if(!r||!str(r.id)||ids.has(r.id)||!states.includes(r.state))return invalid('invalid-record');
  ids.add(r.id);
 }
 const byId=new Map();
 for(const d of decisions){
  if(!d||!ids.has(d.id)||byId.has(d.id)||!['retain','qualify','withhold'].includes(d.action)||!str(d.reason))return invalid('invalid-decision');
  if(d.action==='withhold'&&d.approval!==undefined&&!str(d.approval))return invalid('invalid-approval');
  if(d.action!=='withhold'&&!str(d.phrase))return invalid('missing-reviewed-phrase');
  byId.set(d.id,d);
 }
 const rows=records.map(r=>{
  const d=byId.get(r.id),issues=[];
  if(!d)issues.push('unaccounted-metric');
  else if(d.action==='withhold'){
   if(['verified','observed-qualified'].includes(r.state)&&!str(d.approval))issues.push('unapproved-omission');
  }else{
   if(['restricted','unverified'].includes(r.state))issues.push('inadmissible-metric');
   if(r.state==='observed-qualified'&&d.action!=='qualify')issues.push('qualification-required');
   if(!draft.includes(d.phrase))issues.push('reviewed-phrase-missing');
  }
  return {id:r.id,action:d?.action??null,issues};
 });
 return {status:rows.some(r=>r.issues.length)?'REVIEW REQUIRED':'RECONCILED — REVIEW REQUIRED',rows,
 limitations:'Operator-reviewed complete inventory and phrases required. Exact substring checks only; verify value, units, attribution, qualifier, placement and permission independently. Cannot authenticate approval or detect omitted source records, hidden text or extra claims. Never clears factual or release gates.'};
}
