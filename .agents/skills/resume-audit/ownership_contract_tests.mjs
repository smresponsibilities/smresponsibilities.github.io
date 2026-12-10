import assert from 'node:assert/strict';
import {validate} from './contract.mjs';
import {sourceGate} from './source_gate.mjs';
const clean=()=>({facts:[{id:'f',source:'synthetic test inventory',sourceKind:'artifact',status:'verified',ownership:'team'}],requirements:[],claims:[{id:'c',factIds:['f'],status:'verified',ownership:'team'}],locks:[],retained:[],approvedChanges:[],checks:[{id:'review',status:'PASS',evidence:'synthetic check'}]});
const cases=[
 ['team-valid',()=>{},'PASS'],
 ['individual-valid',x=>{x.facts[0].ownership='individual';x.claims[0].ownership='individual'},'PASS'],
 ['individual-upgrade',x=>x.claims[0].ownership='individual','FAIL','ownership-upgrade'],
 ['unknown-valid',x=>{x.facts[0].ownership='unknown';x.claims[0].ownership='unknown'},'PASS'],
 ['legacy-omitted',x=>{delete x.facts[0].ownership;delete x.claims[0].ownership},'PASS'],
 ['fact-null',x=>x.facts[0].ownership=null,'FAIL','invalid-fact-ownership'],
 ['fact-boolean',x=>x.facts[0].ownership=true,'FAIL','invalid-fact-ownership'],
 ['fact-array',x=>x.facts[0].ownership=['team'],'FAIL','invalid-fact-ownership'],
 ['fact-unknown-spelling',x=>x.facts[0].ownership='Team','FAIL','invalid-fact-ownership'],
 ['claim-null',x=>x.claims[0].ownership=null,'FAIL','invalid-claim-ownership'],
 ['claim-object',x=>x.claims[0].ownership={kind:'individual'},'FAIL','invalid-claim-ownership'],
 ['claim-individual-capitalized',x=>x.claims[0].ownership='Individual','FAIL','invalid-claim-ownership'],
 ['claim-personal-alias',x=>x.claims[0].ownership='personal','FAIL','invalid-claim-ownership'],
 ['claim-empty',x=>x.claims[0].ownership='','FAIL','invalid-claim-ownership'],
 ['claim-trailing-space',x=>x.claims[0].ownership='individual ','FAIL','invalid-claim-ownership'],
 ['derived-typo',x=>{x.facts.push({id:'d',source:'synthetic summary',sourceKind:'derived',parentFactIds:['f'],status:'verified',ownership:'personal'});x.claims[0].factIds=['d']},'FAIL','invalid-fact-ownership'],
 ['project-neutral',x=>{x.facts[0].ownership='project';x.claims[0].ownership='project'},'PASS'],
 ['project-to-individual',x=>{x.facts[0].ownership='project';x.claims[0].ownership='individual'},'FAIL','ownership-upgrade'],
];
const rows=cases.map(([id,mutate,expected,code])=>{const x=clean();mutate(x);const r=validate(x);return {id,expected,actual:r.status,code:code??null,issues:r.issues,pass:r.status===expected&&(!code||r.issues.includes(code))};});
// Real sourceGate integration (not a claim that source text is semantically true).
function gateCase(id,owner,expected){const ledger=clean();ledger.claims[0].ownership=owner;ledger.claims[0].approved=true;ledger.claims[0].approvedText='Example Candidate';ledger.claims[0].approvedLinks=[];ledger.approvedBlocks=[{claimId:'c',kind:'name'}];const r=sourceGate(ledger,{schema:1,blocks:[{kind:'name',runs:[{text:'Example Candidate'}]}]});return {id,expected,actual:r.status,code:expected==='FAIL'?'evidence-not-passed':null,issues:r.issues,pass:r.status===expected&&(expected!=='FAIL'||r.issues.includes('evidence-not-passed'))};}
rows.push(gateCase('source-gate-valid','team','PASS'),gateCase('source-gate-alias','personal','FAIL'));
const failed=rows.filter(r=>!r.pass).length;console.log(JSON.stringify({count:rows.length,failed,rows},null,2));process.exitCode=failed?1:0;
