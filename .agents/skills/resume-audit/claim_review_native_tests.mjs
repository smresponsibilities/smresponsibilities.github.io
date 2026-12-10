// Native public CLI integration on synthetic evidence, not semantic accuracy.
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {inspectClaimReview} from './claim_review.mjs';
const root=mkdtempSync(join(tmpdir(),'claim-native-'));
const cli=fileURLToPath(new URL('./claim_review_cli.mjs',import.meta.url));
const path=join(root,'PRIVATE_PATH_SENTINEL.json');
const text='Implemented PRIVATE_CONTENT_SENTINEL queue.';
const good={sites:[{path:'PRIVATE_PATH_SENTINEL',text,evidenceIds:['F1'],scopeId:'P1'}],evidence:[{id:'F1',fact:text,quote:text,confidence:'verified',sourceKind:'artifact',scopeId:'P1'}]};
const rows=[];
function call(id,args,expected,verify){
 const r=spawnSync(process.execPath,[cli,...args],{encoding:'utf8',timeout:5000});
 let pass=false;
 try{
  assert.ifError(r.error);assert.equal(r.status,expected);assert.equal(r.stderr,'');assert.ok(!r.stdout.includes('PRIVATE_'));
  const out=JSON.parse(r.stdout);assert.equal(out.status,expected===0?'REVIEW REQUIRED':'NOT TESTED');
  if(expected!==0)assert.deepEqual(out.rows,[]);
  if(verify)verify(out);pass=true;
 }catch{}
 rows.push({id,expectedExit:expected,actualExit:r.status,pass});
}
function packet(id,p,verify){writeFileSync(path,JSON.stringify(p));call(id,[path],0,out=>{assert.deepEqual(out,inspectClaimReview(p.sites,p.evidence));verify?.(out);});}
try{
 packet('exact-still-manual',good,out=>{assert.equal(out.rows[0].route,'EXACT EXCERPT REVIEW');assert.equal(out.rows[0].manualReviewRequired,true);assert.equal(out.rows[0].semanticDecision,'ABSTAIN');});
 const mixed=structuredClone(good);mixed.sites.push({path:'SECOND',text:'Added 80 assertions.',evidenceIds:['F2'],scopeId:'P1'});mixed.evidence.push({id:'F2',quote:'The test suite contains 80 assertions.',confidence:'verified',sourceKind:'artifact',scopeId:'P1'});
 packet('mixed-claims-actor-and-count',mixed,out=>{assert.equal(out.rows.length,2);assert.equal(out.rows[1].route,'INVESTIGATE');assert.ok(out.rows[1].reasons.includes('semantic-review'));assert.equal(out.counts.semanticDecisions,0);});
 const absent=structuredClone(good);absent.sites[0].evidenceIds=[];
 packet('missing-binding-nonnumeric',absent,out=>assert.ok(out.rows[0].reasons.includes('missing-binding')));
 const wrong=structuredClone(good);wrong.evidence[0].scopeId='P2';
 packet('wrong-scope-nonnumeric',wrong,out=>assert.ok(out.rows[0].reasons.includes('scope-review')));
 for(const [id,raw] of [['bad-utf8',Buffer.from([0xff])],['invalid-json','{"sites":'],['null-packet','null'],['array-packet','[]'],['invalid-schema','{"sites":[],"evidence":[]}'],['over-packet-cap',' '.repeat(8_000_001)],['bom-json','\ufeff'+JSON.stringify(good)]]){
  writeFileSync(path,raw);call(id,[path],2);
 }
 call('missing-path',[join(root,'PRIVATE_MISSING')],2);
 call('missing-argument',[],2);
 mkdirSync(join(root,'PRIVATE_DIRECTORY'));call('directory',[join(root,'PRIVATE_DIRECTORY')],2);
 if(process.platform!=='win32'){
  const fifo=join(root,'PRIVATE_FIFO');const mk=spawnSync('mkfifo',[fifo],{encoding:'utf8',timeout:5000});
  if(mk.status!==0)throw Error('mkfifo unavailable');call('fifo',[fifo],2);
 }
}finally{rmSync(root,{recursive:true,force:true});}
const failed=rows.filter(r=>!r.pass).length;
console.log(JSON.stringify({count:rows.length,failed,rows},null,2));process.exitCode=failed?1:0;
