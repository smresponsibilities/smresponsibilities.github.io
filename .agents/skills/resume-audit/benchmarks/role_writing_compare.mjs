import {readFileSync} from 'node:fs';
import {tenseMismatches,repeatedOpeners} from './upstream.ts';
import {inspectWriting} from './writing.mjs';
import {tenseCases,repetitionCases} from './role_challenge.mjs';
const candidate=process.argv[2]==='candidate'?(await import('./role_writing.mjs')).inspectRoleWriting:null;
const policy={writing:JSON.parse(readFileSync(new URL('./upstream-policy.json',import.meta.url)))};
const blocks=(groups,status='ended')=>groups.map((bullets,i)=>({id:'r'+i,status,bullets:bullets.map((text,j)=>({id:'b'+i+'-'+j,text}))}));
const upstream=roles=>roles.map(r=>({header:r.id,dates:'fixture',current:r.status==='current',bullets:r.bullets.map(b=>b.text)}));
const tense=tenseCases.map(([id,status,text,expected,shared=true])=>{
 const roles=blocks([[text]],status);
 const u=shared?tenseMismatches(upstream(roles),policy):null;
 const actual=shared?(status==='current'?'NOT APPLICABLE':u===null?'UNRESOLVED':u.value?'REVIEW':'PAST'):null;
 return {id,expected,shared,baseline:'NOT TESTED',upstream:actual,upstreamValue:u?.value??null,candidate:candidate?candidate(roles).rows[0].tense:null};
});
const repetition=repetitionCases.map(([id,groups,expected])=>{
 const roles=blocks(groups,id==='unknown-role'?'unknown':'ended');
 // Repeated-openers has no date condition; unknown role status is not supplied to tense check.
 const u=repeatedOpeners(upstream(roles),policy);
 const baseline=inspectWriting(groups.flat().map(t=>'- '+t).join('\n')).findings.some(f=>f.code==='repeated-opener');
 return {id,expected,baseline,upstream:!!u?.value,upstreamValue:u?.value??null,candidate:candidate?candidate(roles).rows.some(r=>r.repetitionCue):null};
});
console.log(JSON.stringify({tense,repetition},null,2));
