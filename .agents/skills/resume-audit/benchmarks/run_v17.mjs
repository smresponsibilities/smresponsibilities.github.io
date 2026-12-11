import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {inspectMetricText} from '../metric_text.mjs';
import {cases,grade} from './v17_metric_challenge.mjs';
import {cases as burden} from './v17_paraphrase_burden.mjs';
const expectedBlob='6f8fa41fecc85d84823747b5efcf750975fb1e47';
if(process.argv.length!==3)throw Error('Supply pinned upstream claim-audit.js');
const bytes=readFileSync(process.argv[2]);
const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
if(blob!==expectedBlob)throw Error('Unexpected upstream blob');
const upstream=bytes.toString('utf8');
function compare(cases){
 const vectors=[{opaque:'Q7',flags:[]},{opaque:'K2',flags:[]},{opaque:'W9',flags:[]}];
 for(const {site,evidence} of cases){
  const input=JSON.stringify({site,evidence});
  const ctx={module:{exports:{}},input,result:null};
  // Source was inspected; VM is not a security sandbox for arbitrary code.
  runInNewContext(upstream+'\nconst p=JSON.parse(input); result=module.exports.auditClaims([p.site],p.evidence,{warnUnbound:true});',ctx,{timeout:2000});
  const result=ctx.result;
  vectors[0].flags.push(inspectMetricText([site],evidence).rows[0]?.state==='REVIEW');
  vectors[1].flags.push(result.errors.length>0);
  vectors[2].flags.push(result.errors.length>0||result.warnings.some(w=>w.startsWith('Not tied to specific evidence')));
 }
 return {scores:grade(cases.map(c=>c.expected),vectors),vectors,caseIds:cases.map(c=>c.id)};
}
console.log(JSON.stringify({primary:compare(cases),paraphrases:compare(burden),mapping:{Q7:'local advisory',K2:'upstream blocking errors',W9:'upstream errors and unbound warning'}},null,2));
