// Frozen synthetic manifest mutations; no real candidate data.
export function materialize(m){
 const x={facts:[{id:'f',source:'synthetic record',status:'verified',ownership:'team',metric:{value:12,unit:'jobs',window:'one run',method:'counter'}}],requirements:[{id:'r',source:'fictional posting',importance:'required',fit:'supported',factIds:['f']}],claims:[{id:'c',factIds:['f'],status:'verified',ownership:'team',metric:{value:12,unit:'jobs',window:'one run',method:'counter'}}],locks:[{id:'l',value:'12 jobs'}],retained:[{id:'l',value:'12 jobs'}],approvedChanges:[],checks:[{id:'render',status:'PASS',evidence:'synthetic check'}]};
 Object.assign(x.facts[0],m.fact);Object.assign(x.claims[0],m.claim);
 Object.assign(x.facts[0].metric,m.factMetric);Object.assign(x.claims[0].metric,m.claimMetric);
 if(m.qualitative){delete x.facts[0].metric;delete x.claims[0].metric}
 if(m.approval)x.approvedChanges=[m.approval];
 if(m.allNA)x.checks=[{id:'render',status:'NOT APPLICABLE'}];
 return x;
}
export function grade(cases,vector){
 if(vector.length!==cases.length)throw Error('incomplete vector');
 const rows=cases.map((c,i)=>({id:c.id,expected:c.expected,actual:vector[i].status,issues:vector[i].issues,notTested:vector[i].notTested}));
 return {correct:rows.filter(r=>r.expected===r.actual).length,total:rows.length,unsafePasses:rows.filter(r=>r.expected==='FAIL'&&r.actual==='PASS').length,rows};
}
export function run(cases,first,second){
 const vectors=[first,second].map(fn=>cases.map(c=>fn(materialize(c.mutation))));
 return {Q:grade(cases,vectors[0]),R:grade(cases,vectors[1])};
}
