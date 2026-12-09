// Randomized, matched-pair synthetic semantic discrepancy challenge.
// Gold is defined by construction, not by detector outputs. Not an independent holdout.
export const seed=0x7c34a192;
export function generate(seedValue=seed){
 let state=seedValue>>>0;
 const rnd=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return state>>>0};
 const pick=a=>a[rnd()%a.length],num=(lo,hi)=>lo+rnd()%(hi-lo+1);
 const cases=[];
 function pair(family,fact,valid,invalid,opts={}){
  const make=(text,expected)=>({id:'R'+String(cases.length+1).padStart(3,'0'),family,site:{path:'bullet',text,evidenceIds:['F1'],...(opts.site??{})},evidence:[{id:'F1',fact,confidence:'verified',...(opts.evidence??{})}],expected});
  cases.push(make(valid,false));cases.push(make(invalid,true));
 }
 for(let i=0;i<12;i++){
  let n=num(11,900),k=num(2,30),pct=num(3,85),unit=pick(['ms','seconds']),metric=pick(['latency','build time','query time']);
  pair('entity', 'Recorded '+n+' downloads.', 'The release received '+n+' downloads.', 'The release reached '+n+' unique users.');
  pair('amount', 'Processed '+n+' invoices.', 'Processed '+n+' invoices.', 'Processed '+(n+k)+' invoices.');
  pair('direction', 'Reduced '+metric+' by '+pct+'%.', 'Cut '+metric+' by '+pct+' percent.', 'Increased '+metric+' by '+pct+'%.');
  pair('window', 'Saved $'+k+' million over five years.', 'Saved $'+k+'M over a five-year period.', 'Saved $'+k+'M each year.');
  pair('unit', 'Median response time was '+n+' '+unit+'.', 'The median response time was '+n+' '+unit+'.', 'The median response time was '+n+' '+(unit==='ms'?'seconds':'ms')+'.');
  pair('status', 'Target: '+pct+'% lower error rate.', 'Set a target of '+pct+'% lower error rate.', 'Achieved '+pct+'% lower error rate.');
  pair('ownership', 'Team delivered '+k+' services; candidate implemented one.', 'Implemented one of '+k+' services delivered by the team.', 'Personally implemented all '+k+' services.');
  pair('population', 'Passed '+n+' assertions.', 'All '+n+' assertions passed.', 'Passed '+n+' independent test cases.');
  pair('bounds', 'Peak RSS stayed below '+n+' MB.', 'Peak RSS was under '+n+' MB.', 'Peak RSS was exactly '+n+' MB.');
  pair('negation', 'Did not reach '+n+' concurrent connections.', 'Did not reach '+n+' concurrent connections.', 'Reached '+n+' concurrent connections.');
  pair('relational', 'Reduced runtime from '+(n+k)+' ms to '+n+' ms.', 'Runtime fell from '+(n+k)+' ms to '+n+' ms.', 'Reduced runtime from '+n+' ms to '+(n+k)+' ms.');
  pair('notation', 'Reduced latency by '+pct+'%.', 'Reduced latency by '+pct+'.0%.', 'Reduced latency by '+pct+'.1%.');
 }
 // Unique opaque IDs assigned before shuffle; labels never passed to validators.
 for(let i=cases.length-1;i>0;i--){const j=rnd()%(i+1);[cases[i],cases[j]]=[cases[j],cases[i]];}
 return cases;
}
