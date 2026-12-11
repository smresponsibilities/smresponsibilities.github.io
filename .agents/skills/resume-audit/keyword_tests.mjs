import assert from 'node:assert/strict';
import {coverage,termPresent} from './keyword_check.mjs';
const input={requirements:[{id:'r1',importance:'required',term:'API',aliases:['APIs']},{id:'r2',importance:'required',term:'Kubernetes',aliases:['K8s']},{id:'r3',importance:'preferred',term:'C++',aliases:['C++17']},{id:'r4',importance:'preferred',term:'Kafka',aliases:[]}],sections:[{id:'s1',kind:'experience',text:'Maintained APIs; no Kubernetes production experience.'},{id:'s2',kind:'skills',text:'C++17'}],artifacts:[{id:'pdf',text:'Maintained APIs.'}]};
const r=coverage(input);
const cases=[
 ['alias',r.rows[0].lexical==='alias-only'],
 ['exact',r.rows[1].lexical==='exact'],
 ['negation review',r.rows[1].semanticReview==='REQUIRED'],
 ['skills only',r.rows[2].skillsOnly===true],
 ['version alias',r.rows[2].lexical==='alias-only'],
 ['lost term',r.rows[2].lostIn[0]==='pdf'],
 ['missing',r.rows[3].lexical==='missing'],
 ['required count',r.counts.required.present===2&&r.counts.required.total===2],
 ['preferred count',r.counts.preferred.present===1&&r.counts.preferred.total===2],
 ['missing artifact',coverage({...input,artifacts:[]}).artifactCheck==='NOT TESTED'],
 ['duplicate ID',coverage({...input,requirements:[...input.requirements,input.requirements[0]]}).status==='NOT TESTED'],
 ['blank alias',coverage({...input,requirements:[{...input.requirements[0],aliases:['']}]}).status==='NOT TESTED'],
 ['not compound',!termPresent('C','C++')],
 ['punctuation',termPresent('C++','(C++).')]
];
for(const [name,ok] of cases)assert.equal(ok,true,name);
console.log(JSON.stringify({passed:cases.length,cases:cases.map(c=>c[0])}));
