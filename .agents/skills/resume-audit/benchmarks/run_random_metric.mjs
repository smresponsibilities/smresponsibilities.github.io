import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {inspectMetricText} from '../metric_text.mjs';
import {inspectMetricSemantics} from '../metric_semantic.mjs';
import {generate,seed} from './random_metric_challenge.mjs';
import {grade} from './v17_metric_challenge.mjs';
if(process.argv.length!==3)throw Error('Supply pinned upstream claim-audit.js');
const bytes=readFileSync(process.argv[2]);
const blob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
if(blob!=='6f8fa41fecc85d84823747b5efcf750975fb1e47')throw Error('Unexpected upstream blob');
const upstream=bytes.toString('utf8'),cases=generate();
const vectors=['Q3','P8','N6','D2'].map(opaque=>({opaque,flags:[]}));
for(const {site,evidence} of cases){
 const input=JSON.stringify({site,evidence}),ctx={module:{exports:{}},input,result:null};
 // Only execute the reviewed pinned source; Node VM is not a sandbox.
 runInNewContext(upstream+'\nconst p=JSON.parse(input); result=module.exports.auditClaims([p.site],p.evidence,{warnUnbound:true});',ctx,{timeout:2000});
 const u=ctx.result;
 vectors[0].flags.push(u.errors.length>0||u.warnings.some(w=>w.startsWith('Not tied to specific evidence')));
 vectors[1].flags.push(inspectMetricSemantics([site],evidence).rows[0]?.semantic==='UNRESOLVED');
 vectors[2].flags.push(inspectMetricText([site],evidence).rows[0]?.state==='REVIEW');
 vectors[3].flags.push(u.errors.length>0);
}
const scores=grade(cases.map(c=>c.expected),vectors);
console.log(JSON.stringify({seed,scores,vectors,mapping:{Q3:'upstream errors+specific warnings',P8:'local V18 unresolved priority',N6:'local V17 exact review',D2:'upstream errors'}},null,2));
