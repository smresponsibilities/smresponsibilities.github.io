// V21: bounded interval reasoning for explicit, identically scoped metric wording.
// Advisory only. Never changes the base state, evidence policy, or approval.
import {inspectMetricQuantities} from './metric_quantity.mjs';
const normalize=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const ops='(?:exactly|at least|at most|more than|fewer than|less than|greater than|no more than|no fewer than)';
const num='(?:0|[1-9][0-9]{0,14})(?:\\.[0-9]{1,12})?';
const count=new RegExp('^(Processed|Handled|Served|Completed|Resolved) ('+ops+') ('+num+') (requests|jobs|tickets|tests|customers|clients|issues)( per run| per day)?\\.$');
const measure=new RegExp('^(Latency|Runtime|Response time|Test runtime|Memory usage|Throughput) was ('+ops+') ('+num+') (ms|seconds|minutes|hours|MB|MiB|requests per second|jobs per second)\\.$');
const exists=new RegExp('^There (are|were) ('+ops+') ('+num+') ([a-z]+(?: [a-z]+){0,2})\\.$');
function rational(s){const [a,b='']=s.split('.');return {n:BigInt(a+b),d:10n**BigInt(b.length)};}
const cmp=(a,b)=>a.n*b.d<b.n*a.d?-1:a.n*b.d>b.n*a.d?1:0;
const point=(v,closed=true)=>({v,closed});
const zero=point({n:0n,d:1n});
function bounds(op,v,integer){
 const shift=d=>({n:v.n+BigInt(d),d:1n});
 switch(op){
 case 'exactly':return {lo:point(v),hi:point(v)};
 case 'at least':case 'no fewer than':return {lo:point(v),hi:null};
 case 'more than':case 'greater than':return {lo:integer?point(shift(1)):point(v,false),hi:null};
 case 'at most':case 'no more than':return {lo:zero,hi:point(v)};
 case 'fewer than':case 'less than':return {lo:zero,hi:integer?point(shift(-1)):point(v,false)};
 default:return null;
 }
}
function parse(text){
 if(typeof text!=='string'||text.length>1024)return null;
 const t=normalize(text);let m=count.exec(t),integer=true,context;
 if(m)context=['count',m[1],m[4],m[5]??''];
 else if((m=measure.exec(t))){integer=false;context=['measurement',m[1],m[4]];if(m[2]==='fewer than'||m[2]==='no fewer than')return null;}
 else if((m=exists.exec(t))){if(!/^(?:people|persons|students|employees|workers|children|adults|dogs|cats|books|cars|houses|items|objects)$/.test(m[4]))return null;context=['existence',m[1],m[4]];}
 else return null;
 if(integer&&m[3].includes('.'))return null;
 const b=bounds(m[2],rational(m[3]),integer);
 if(!b||b.hi&&(cmp(b.lo.v,b.hi.v)>0||(cmp(b.lo.v,b.hi.v)===0&&(!b.lo.closed||!b.hi.closed))))return null;
 return {key:JSON.stringify(context),...b};
}
function loWithin(a,b){const c=cmp(a.v,b.v);return c>0||c===0&&(!a.closed||b.closed);}
function hiWithin(a,b){if(!b)return true;if(!a)return false;const c=cmp(a.v,b.v);return c<0||c===0&&(!a.closed||b.closed);}
function before(hi,lo){if(!hi)return false;const c=cmp(hi.v,lo.v);return c<0||c===0&&(!hi.closed||!lo.closed);}
export function compareExplicitBounds(premise,hypothesis){
 const a=parse(premise),b=parse(hypothesis);
 if(!a||!b||a.key!==b.key)return 'ABSTAIN';
 if(loWithin(a.lo,b.lo)&&hiWithin(a.hi,b.hi))return 'ENTAILMENT';
 if(before(a.hi,b.lo)||before(b.hi,a.lo))return 'CONTRADICTION';
 return 'ABSTAIN';
}
export function inspectMetricRelations(sites,evidence){
 const base=inspectMetricQuantities(sites,evidence);
 if(base.status==='NOT TESTED')return base;
 const byId=new Map(evidence.map(e=>[e.id,e]));
 const rows=base.rows.map((row,i)=>{
  let relation='ABSTAIN',priority=row.priority;
  const s=sites[i];
  if(row.code==='numeric-wording-review'&&row.priority==='UNRESOLVED'&&s.evidenceIds.length===1){
   const e=byId.get(s.evidenceIds[0]),raw=['snippet','quote'].filter(k=>typeof e[k]==='string'&&e[k].trim()),fields=raw.length?raw:['fact'],first=e[fields[0]];
   if(typeof first==='string'&&fields.every(k=>normalize(e[k])===normalize(first))){
    relation=compareExplicitBounds(first,s.text);
    if(relation==='ENTAILMENT')priority='BOUND RELATION REVIEW';
   }
  }
  return {...row,priority,relation};
 });
 return {...base,rows,relationCounts:{entailment:rows.filter(r=>r.relation==='ENTAILMENT').length,contradiction:rows.filter(r=>r.relation==='CONTRADICTION').length,abstain:rows.filter(r=>r.relation==='ABSTAIN').length},relationLimitations:'Explicit same-context nonnegative count/measurement bounds only. No implicit exact counts, unit conversions, negation, arithmetic, percentages, team attribution, dates or general entailment. All original reviews and approval requirements remain.'};
}
