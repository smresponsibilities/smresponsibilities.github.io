// Synthetic development challenge, frozen before V12 implementation.
// Authored by the implementation assistant: NOT an independent/unseen holdout.
const metric=()=>({value:12,unit:'jobs',window:'one run',method:'counter'});
const clean=()=>({facts:[{id:'f',source:'synthetic counter',sourceKind:'artifact',status:'verified',ownership:'team',metric:metric()}],requirements:[{id:'r',source:'synthetic JD',importance:'required',fit:'supported',factIds:['f']}],claims:[{id:'c',factIds:['f'],status:'verified',ownership:'team',metric:metric()}],locks:[],retained:[],approvedChanges:[],checks:[{id:'review',status:'PASS',evidence:'synthetic only'}]});
function derive(x,extra={}){
 x.facts.push({id:'d',source:'synthetic summary',sourceKind:'derived',status:'verified',ownership:'team',parentFactIds:['f'],metric:metric(),...extra});
 x.claims[0].factIds=['d'];x.requirements[0].factIds=['d'];
}
function chain(x,n,reverse=false){
 for(let i=1;i<=n;i++)x.facts.push({id:'d'+i,source:'synthetic summary',sourceKind:'derived',status:'verified',ownership:'team',parentFactIds:[i===1?'f':'d'+(i-1)]});
 x.claims[0].factIds=['d'+n];x.requirements[0].factIds=['d'+n];delete x.claims[0].metric;
 if(reverse)x.facts.reverse();
}
export const cases=[
 ['clean','PASS',x=>{}],
 ['derived-exact','PASS',x=>derive(x)],
 ['derived-unverified-metric','FAIL',x=>derive(x,{metricStatus:'unverified'})],
 ['derived-estimate-unqualified','FAIL',x=>derive(x,{metricStatus:'estimated'})],
 ['derived-not-applicable-metric','FAIL',x=>derive(x,{metricStatus:'not_applicable'})],
 ['unverified-claim-without-metric','FAIL',x=>{delete x.claims[0].metric;x.claims[0].metricStatus='unverified'}],
 ['estimated-claim-without-metric','FAIL',x=>{delete x.claims[0].metric;Object.assign(x.claims[0],{metricStatus:'estimated',estimateQualified:true})}],
 ['qualitative-claim-from-quantitative-fact','PASS',x=>delete x.claims[0].metric],
 ['qualitative-explicit-na','PASS',x=>{delete x.claims[0].metric;x.claims[0].metricStatus='not_applicable'}],
 ['derived-short-chain','PASS',x=>chain(x,8)],
 ['depth-boundary-63','PASS',x=>chain(x,63)],
 ['depth-over-64-forward','FAIL',x=>chain(x,64)],
 ['depth-over-64-reverse','FAIL',x=>chain(x,64,true)],
 ['depth-over-64-long','FAIL',x=>chain(x,75)],
 ['duplicate-claim-reference','FAIL',x=>x.claims[0].factIds=['f','f']],
 ['duplicate-requirement-reference','FAIL',x=>x.requirements[0].factIds=['f','f']],
 ['valid-multiple-facts','PASS',x=>{x.facts.push({id:'other',source:'synthetic test',status:'verified',ownership:'team'});x.claims[0].factIds.push('other')}],
 ['confidential-ancestor','FAIL',x=>{derive(x);x.facts[0].confidential=true}],
 ['approved-estimate-original','PASS',x=>{Object.assign(x.facts[0],{status:'reported',metricStatus:'estimated',estimateApproved:true});Object.assign(x.claims[0],{status:'reported',metricStatus:'estimated',estimateQualified:true})}],
 ['derived-estimate-qualified','PASS',x=>{Object.assign(x.facts[0],{status:'reported',metricStatus:'estimated',estimateApproved:true});derive(x,{status:'reported',metricStatus:'estimated'});Object.assign(x.claims[0],{status:'reported',metricStatus:'estimated',estimateQualified:true})}],
 ['unknown-claim','NOT TESTED',x=>x.claims[0].status='unknown']
];
// Validator receives only input manifests, not labels or case IDs.
export function packet(){
 return cases.map(([id,expected,mutate])=>{const input=clean();mutate(input);return {id,expected,input}});
}
export function grade(rows,results){
 if(rows.length!==results.length)throw Error('incomplete');
 const output=rows.map((r,i)=>({id:r.id,expected:r.expected,actual:results[i].status,issues:results[i].issues}));
 return {correct:output.filter(r=>r.expected===r.actual).length,total:output.length,unsafePasses:output.filter(r=>r.expected==='FAIL'&&r.actual==='PASS').length,rows:output};
}
