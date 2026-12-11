// Narrow whole-phrase numeric comparison; never clears V17 review.
import {inspectMetricText} from './metric_text.mjs';
const normalize=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const decimal=s=>{const [a,b='']=s.split('.');const f=b.replace(/0+$/,'');return a+(f?'.'+f:'');};
function signature(text){
 const t=normalize(text);let m;
 if((m=/^(Processed|Handled) (0|[1-9]\d{0,14}) (requests|jobs)( per run)?\.$/.exec(t)))
  return {key:['work-count',m[2],m[3],m[4]??''].join('|'),variant:m[1]};
 if((m=/^Served (0|[1-9]\d{0,14}) (customers|clients)\.$/.exec(t)))
  return {key:'served|'+m[1],variant:m[2]};
 if((m=/^Saved \$(0|[1-9]\d{0,14})(?: (million|thousand)|(M|K))\.$/.exec(t)))
  return {key:'money|'+m[1]+'|'+({M:'million',K:'thousand'}[m[3]]??m[2]),variant:''};
 if((m=/^(Reduced|Increased) (latency|throughput|storage cost|test runtime|errors) by ((?:0|[1-9]\d{0,14})(?:\.\d{1,12})?)%\.$/.exec(t)))
  return {key:['percent',m[1],m[2],decimal(m[3])].join('|'),variant:''};
 if((m=/^Measured (0|[1-9]\d{0,14}) (MB|MiB) (RSS|of resident memory)\.$/.exec(t)))
  return {key:['memory',m[1],m[2]].join('|'),variant:m[3]};
 return null;
}
export function inspectMetricSemantics(sites,evidence){
 const base=inspectMetricText(sites,evidence);
 if(base.status==='NOT TESTED')return base;
 const byId=new Map(evidence.map(e=>[e.id,e]));
 const rows=base.rows.map((row,i)=>{
  let semantic=row.state==='EXACT MATCH'?'EXACT TEXT':row.state==='NOT APPLICABLE'?'NOT APPLICABLE':'UNRESOLVED';
  const site=sites[i];
  if(row.code==='numeric-wording-review'&&site.evidenceIds.length===1){
   const e=byId.get(site.evidenceIds[0]);
   const raw=['snippet','quote'].filter(k=>typeof e[k]==='string'&&e[k].trim());
   const fields=raw.length?raw:['fact'];
   if(fields.every(k=>normalize(e[k])===normalize(e[fields[0]]))){
    const a=signature(site.text),b=signature(e[fields[0]]);
    if(a&&b&&a.key===b.key)semantic=a.variant===b.variant?'FORMAT EQUIVALENT':'ALIAS REVIEW';
   }
  }
  return {...row,semantic};
 });
 const counts={...base.counts,formatEquivalent:rows.filter(r=>r.semantic==='FORMAT EQUIVALENT').length,aliasReview:rows.filter(r=>r.semantic==='ALIAS REVIEW').length,unresolved:rows.filter(r=>r.semantic==='UNRESOLVED').length};
 return {...base,rows,counts,semanticLimitations:'FORMAT EQUIVALENT means narrow whole-phrase notation equivalence only. ALIAS REVIEW is a potential paraphrase, not proof: handled/processed, clients/customers and resident memory/RSS can differ by definition. Every original REVIEW remains REVIEW. No semantic match overrides evidence policy, scope, approval or source verification. Unrecognized wording abstains; not a factual rejection.'};
}
