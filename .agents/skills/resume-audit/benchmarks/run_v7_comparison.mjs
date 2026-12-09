// Compare exact pinned baseline files and reference rule table with current code.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validate} from '../contract.mjs';
import {sourceGate} from '../source_gate.mjs';
import {inspectWriting} from '../writing.mjs';
import {fixture,compare} from './source_challenge.mjs';
import {score,mzupanAdapter} from './detector_pilot.mjs';
const [upstream,baseline]=process.argv.slice(2);
if(!upstream||!baseline)throw Error('Supply pinned upstream lint.py and V6 writing.mjs paths');
const blob=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const a=readFileSync(upstream),b=readFileSync(baseline);
if(blob(a)!=='de32bfc5c012ac62699f79be3c36f1ec13753194'||blob(b)!=='46b856456a6c83e964f0192d1d324e8052d5fd0d')throw Error('Pinned source mismatch');
// Execute only the known, hash-pinned local historical writing module.
const prior=await import('data:text/javascript;base64,'+b.toString('base64'));
const suite=JSON.parse(readFileSync(new URL('./v7-challenge.json',import.meta.url),'utf8'));
const ref=mzupanAdapter(a.toString('utf8'));
const detect=(fn,p)=>fn('- '+p.input).findings.some(f=>['promotional-language','vague-opener'].includes(f.code));
const writing={Q:score(suite.writing,suite.writing.map(p=>detect(prior.inspectWriting,p))),R:score(suite.writing,suite.writing.map(p=>ref.test(p.input))),S:score(suite.writing,suite.writing.map(p=>detect(inspectWriting,p)))};
const source=compare(suite.source,validate,sourceGate,score);
console.log(JSON.stringify({source,writing,reveal:{source:{Q:'V6 contract alone',R:'V7 source gate'},writing:{Q:'V6',R:'Mzupan rule adapter',S:'V7'}}},null,2));
process.exitCode=source.R.accuracy===1&&writing.S.accuracy===1?0:1;
