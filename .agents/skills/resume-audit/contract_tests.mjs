import assert from 'node:assert/strict';
import {validate} from './contract.mjs';
const clean=()=>({facts:[{id:'f',source:'synthetic record',status:'verified',ownership:'team',metric:{value:12,unit:'jobs',window:'one run',method:'counter'}}],requirements:[{id:'r',source:'fictional posting',importance:'required',fit:'supported',factIds:['f']}],claims:[{id:'c',factIds:['f'],status:'verified',ownership:'team',metric:{value:12,unit:'jobs',window:'one run',method:'counter'}}],locks:[{id:'l',value:'12 jobs'}],retained:[{id:'l',value:'12 jobs'}],approvedChanges:[],checks:[{id:'render',status:'PASS',evidence:'synthetic check'}]});
const cases=[
 ['clean',()=>{},'PASS'],
 ['missing checks',x=>delete x.checks,'NOT TESTED','missing-checks'],
 ['duplicate fact',x=>x.facts.push(x.facts[0]),'FAIL','duplicate-fact'],
 ['unknown fact',x=>{x.facts[0].status='unknown';x.claims[0].status='unknown';x.requirements[0].fit='unknown'},'NOT TESTED','unknown-fact'],
 ['invalid fact',x=>delete x.facts[0].source,'FAIL','invalid-fact'],
 ['missing metric context',x=>delete x.facts[0].metric.window,'FAIL','incomplete-metric'],
 ['unknown requirement reference',x=>x.requirements[0].factIds=['absent'],'FAIL','unknown-fact-reference'],
 ['unsupported requirement',x=>x.requirements[0].factIds=[],'FAIL','unsupported-match'],
 ['duplicate requirement',x=>x.requirements.push(x.requirements[0]),'FAIL','duplicate-requirement'],
 ['claim no source',x=>x.claims[0].factIds=[],'FAIL','invalid-claim'],
 ['duplicate claim',x=>x.claims.push(x.claims[0]),'FAIL','duplicate-claim'],
 ['confidential',x=>x.facts[0].confidential=true,'FAIL','confidentiality'],
 ['approved confidentiality',x=>Object.assign(x.facts[0],{confidential:true,approved:true}),'PASS'],
 ['evidence upgrade',x=>x.facts[0].status='reported','FAIL','evidence-upgrade'],
 ['metric changed',x=>x.claims[0].metric.value=99,'FAIL','metric-drift'],
 ['unit changed',x=>x.claims[0].metric.unit='people','FAIL','metric-drift'],
 ['window changed',x=>x.claims[0].metric.window='daily','FAIL','metric-drift'],
 ['ownership upgrade',x=>x.claims[0].ownership='individual','FAIL','ownership-upgrade'],
 ['removed lock',x=>x.retained=[],'FAIL','lock-drift'],
 ['unapproved edit',x=>x.retained[0].value='13 jobs','FAIL','lock-drift'],
 ['approved edit',x=>{x.retained[0].value='13 jobs';x.approvedChanges=[{id:'l',from:'12 jobs',to:'13 jobs',approvalSource:'synthetic approval'}]},'PASS'],
 ['approved removal',x=>{x.retained=[];x.approvedChanges=[{id:'l',from:'12 jobs',to:null,approvalSource:'synthetic approval'}]},'PASS'],
 ['bad approval',x=>x.approvedChanges=[{id:'l',from:'12 jobs',to:null}],'FAIL','invalid-approval'],
 ['unknown lock approval',x=>x.approvedChanges=[{id:'q',from:'a',to:'b',approvalSource:'synthetic approval'}],'FAIL','unknown-approved-lock'],
 ['pass without proof',x=>delete x.checks[0].evidence,'FAIL','unsubstantiated-pass'],
 ['failed check',x=>x.checks[0].status='FAIL','FAIL','failed-check'],
 ['not tested check',x=>x.checks[0].status='NOT TESTED','NOT TESTED','check-not-tested'],
 ['public leak',x=>x.public=true,'FAIL','public-private-input'],
 ['public synthetic',x=>Object.assign(x,{public:true,synthetic:true}),'PASS'],
 ['research duplication',x=>x.research={claimedFull:2,sources:[{candidateId:'a',url:'https://example.org/a',type:'full'},{candidateId:'a',url:'https://example.org/b',type:'full'}]},'FAIL','research-overclaim'],
 ['research excerpt',x=>x.research={claimedFull:1,sources:[{candidateId:'a',url:'https://example.org/a',type:'excerpt'}]},'FAIL','research-overclaim'],
 ['research valid',x=>x.research={claimedFull:1,sources:[{candidateId:'a',url:'https://example.org/a',type:'full'}]},'PASS'],
 ['malformed entry',x=>x.facts.push(null),'FAIL','invalid-fact'],
 ['no checks',x=>x.checks=[],'NOT TESTED','no-checks'],
 ['no claims',x=>x.claims=[],'NOT TESTED','no-claims'],
 ['empty evidence',x=>{for(const k of Object.keys(x))x[k]=[]},'NOT TESTED','no-facts'],
 ['unknown claim source',x=>{x.facts[0].status='unknown';x.claims[0].status='reported';x.requirements[0].fit='unknown'},'NOT TESTED','unknown-claim-source'],
 ['invalid claim metric',x=>x.claims[0].metric={},'FAIL','incomplete-claim-metric'],
 ['public research only',x=>{for(const k of Object.keys(x))x[k]=[];x.public=true;x.research={claimedFull:0,sources:[]}},'FAIL','public-private-input']
];
const results=[];
for(const [id,mutate,status,code] of cases){const x=clean();mutate(x);const r=validate(x);assert.equal(r.status,status,id);if(code)assert.ok([...r.issues,...r.notTested].includes(code),id);results.push({id,expected:status,code:code??null});}
assert.equal(validate(null).status,'FAIL');
console.log(JSON.stringify({passed:results.length+1,results},null,2));
