import {compareExplicitBounds,inspectMetricRelations} from './metric_relations.mjs';
const E='ENTAILMENT',C='CONTRADICTION',A='ABSTAIN';
const count=(s)=>'Processed '+s+' requests.';
const measure=(s)=>'Latency was '+s+' ms.';
const pairs=[
 [count('exactly 10'),count('at least 10'),E],
 [count('exactly 10'),count('more than 9'),E],
 [count('exactly 10'),count('more than 10'),C],
 [count('at least 10'),count('at most 9'),C],
 [count('at least 10'),count('at most 10'),A],
 [count('more than 9'),count('at least 10'),E],
 [count('fewer than 10'),count('at most 9'),E],
 [count('at most 9'),count('less than 10'),E],
 [count('at least 9'),count('at least 10'),A],
 [count('at least 10'),count('at least 9'),E],
 [count('no more than 10'),count('at most 10'),E],
 [count('no fewer than 10'),count('at least 10'),E],
 [count('exactly 0'),count('at least 0'),E],
 [count('fewer than 0'),count('at least 0'),A],
 [count('exactly 2.5'),count('at least 2'),A],
 [count('exactly 10'),count('10'),A],
 [count('exactly 10'),'Handled at least 10 requests.',A],
 [count('exactly 10'),'Processed at least 10 requests per day.',A],
 ['Processed exactly 10 requests per run.','Processed at least 10 requests per run.',E],
 [measure('exactly 0.10'),measure('at least 0.1'),E],
 [measure('more than 0.1'),measure('at least 0.2'),A],
 [measure('exactly 0.1'),measure('more than 0.1'),C],
 [measure('less than 0.2'),measure('at least 0.2'),C],
 [measure('less than 0.2'),measure('at most 0.2'),E],
 [measure('at most 0.2'),measure('less than 0.2'),A],
 [measure('exactly 10'),'Latency was at least 10 seconds.',A],
 [measure('exactly -10'),measure('at least 0'),A],
 [measure('exactly 1e3'),measure('at least 1'),A],
 ['Did not process exactly 10 requests.',count('at least 10'),A],
 ['There are exactly 5 people.','There are at least 3 people.',E],
 ['There are exactly 5 people.','There were at least 3 people.',A],
 ['There are exactly 5 people.','There are at least 3 employees.',A],
 [count('exactly 999999999999999'),count('more than 999999999999998'),E],
 [count('exactly 1,000'),count('at least 999'),A]
];
export function runRelationTests(){
 let passed=0;const check=(v,expected,name)=>{if(v!==expected)throw Error(name+': '+v+' != '+expected);passed++;};
 for(const [a,b,e] of pairs)check(compareExplicitBounds(a,b),e,a+' -> '+b);
 const site={path:'bullet',text:count('at least 10'),evidenceIds:['F1']};
 const fact={id:'F1',fact:count('exactly 10'),confidence:'verified'};
 const run=(s=site,e=[fact])=>inspectMetricRelations([s],e).rows[0];
 check(run().relation,E,'advisory entailment');check(run().state,'REVIEW','state unchanged');check(run().priority,'BOUND RELATION REVIEW','priority');
 for(const e of [{...fact,pending:true},{...fact,confirmed:false},{...fact,includeInResume:false},{...fact,confidential:true},{...fact,sourceKind:'external'},{...fact,scopeId:'other'},{...fact,confidence:'reported'},{...fact,snippet:fact.fact,quote:count('exactly 9')}])check(run(site,[e]).relation,A,'policy/excerpt');
 check(run({...site,evidenceIds:[]}).relation,A,'missing');check(run({...site,evidenceIds:['F1','F2']},[fact,{...fact,id:'F2'}]).relation,A,'multiple');
 check(inspectMetricRelations([site],[{...fact,pending:'true'}]).status,'NOT TESTED','malformed');
 return passed;
}
console.log('V21 relation checks:',runRelationTests());
