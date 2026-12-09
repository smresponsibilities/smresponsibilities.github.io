import {readFileSync} from 'node:fs';
import {join,basename} from 'node:path';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {inspectMetricText} from '../metric_text.mjs';
import {inspectMetricSemantics} from '../metric_semantic.mjs';
import {inspectMetricQuantities} from '../metric_quantity.mjs';
import {parseCSV,split,adapt,gradeMasked} from './online_nli_core.mjs';
if(process.argv.length!==4)throw Error('Supply directory of original CSVs and pinned claim-audit.js');
const protocol=JSON.parse(readFileSync(new URL('./ONLINE-NLI-PROTOCOL.json',import.meta.url),'utf8'));
const hash=b=>createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const up=readFileSync(process.argv[3]);if(hash(up)!==protocol.upstream.blob)throw Error('unexpected upstream blob');
const results=[];
for(const [name,path,blob] of protocol.files){
 const bytes=readFileSync(join(process.argv[2],basename(path)));if(hash(bytes)!==blob)throw Error('unexpected CSV blob');
 const all=parseCSV(bytes.toString('utf8'));
 for(const part of ['development','heldout']){
  const rows=all.filter(x=>split(x)===part),vectors=['K9','Q2','J7','P4'].map(opaque=>({opaque,flags:[]}));
  for(const x of rows){
   const {site,evidence}=adapt(x),input=JSON.stringify({site,evidence}),ctx={module:{exports:{}},input,result:null};
   // Reviewed pinned source only; VM is not a security sandbox.
   runInNewContext(up.toString('utf8')+'\nconst p=JSON.parse(input); result=module.exports.auditClaims([p.site],p.evidence,{warnUnbound:true});',ctx,{timeout:2000});
   const u=ctx.result;
   vectors[0].flags.push(u.errors.length>0||u.warnings.some(w=>w.startsWith('Not tied to specific evidence')));
   vectors[1].flags.push(inspectMetricQuantities([site],evidence).rows[0].priority==='UNRESOLVED');
   vectors[2].flags.push(inspectMetricSemantics([site],evidence).rows[0].semantic==='UNRESOLVED');
   vectors[3].flags.push(inspectMetricText([site],evidence).rows[0].state==='REVIEW');
  }
  results.push({name,split:part,scores:gradeMasked(rows.map(r=>r.label!=='entailment'),vectors),rowNumbers:rows.map(r=>r.row),vectors});
 }
}
console.log(JSON.stringify({results,mapping:{K9:'upstream',Q2:'V20',J7:'V18',P4:'V17'}},null,2));
