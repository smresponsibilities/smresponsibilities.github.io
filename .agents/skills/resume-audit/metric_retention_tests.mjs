import assert from 'node:assert/strict';
import {reconcileMetrics} from './metric_retention.mjs';
export function runRetentionTests(fn=reconcileMetrics){
 const records=[{id:'a',state:'verified'},{id:'b',state:'observed-qualified'},{id:'c',state:'restricted'},{id:'d',state:'unverified'}];
 const decisions=[{id:'a',action:'retain',phrase:'80 assertions',reason:'inventory'},{id:'b',action:'qualify',phrase:'18 MB local idle (context incomplete)',reason:'observed'},{id:'c',action:'withhold',reason:'restricted'},{id:'d',action:'withhold',reason:'unverified'}];
 const draft='80 assertions; 18 MB local idle (context incomplete)';
 const cases=[
 ['complete',()=>{},'RECONCILED — REVIEW REQUIRED'],
 ['missing-disposition',x=>x.d.pop(),'REVIEW REQUIRED','unaccounted-metric'],
 ['drop-verified',x=>x.d[0]={id:'a',action:'withhold',reason:'too cautious'},'REVIEW REQUIRED','unapproved-omission'],
 ['drop-observed',x=>x.d[1]={id:'b',action:'withhold',reason:'context unknown'},'REVIEW REQUIRED','unapproved-omission'],
 ['approved-omission',x=>x.d[0]={id:'a',action:'withhold',reason:'explicit requested cut',approval:'reviewed user decision'},'RECONCILED — REVIEW REQUIRED'],
 ['phrase-deleted',x=>x.t='18 MB local idle (context incomplete)','REVIEW REQUIRED','reviewed-phrase-missing'],
 ['qualification-removed',x=>x.d[1].action='retain','REVIEW REQUIRED','qualification-required'],
 ['restricted-included',x=>x.d[2]={id:'c',action:'retain',phrase:'80 assertions',reason:'bad'},'REVIEW REQUIRED','inadmissible-metric'],
 ['unverified-included',x=>x.d[3]={id:'d',action:'retain',phrase:'80 assertions',reason:'bad'},'REVIEW REQUIRED','inadmissible-metric'],
 ['duplicate-decision',x=>x.d.push(x.d[0]),'NOT TESTED'],
 ['unknown-id',x=>x.d[0].id='z','NOT TESTED'],
 ['bad-state',x=>x.r[0].state='guess','NOT TESTED'],
 ['missing-phrase',x=>delete x.d[0].phrase,'NOT TESTED'],
 ['empty-inventory',x=>x.r=[],'NOT TESTED']
 ];
 return cases.map(([id,mutate,expected,issue])=>{const x={r:JSON.parse(JSON.stringify(records)),d:JSON.parse(JSON.stringify(decisions)),t:draft};mutate(x);const a=fn(x.r,x.d,x.t);return {id,expected,actual:a.status,pass:a.status===expected&&(!issue||a.rows.some(r=>r.issues.includes(issue)))}});
}
const rows=runRetentionTests();console.log(JSON.stringify({count:rows.length,rows},null,2));assert.ok(rows.every(r=>r.pass));
