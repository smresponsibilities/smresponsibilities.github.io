// Instructional routing checks, not blind evaluation or semantic approval.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inspectClaimReview} from './claim_review.mjs';
export function runExampleRouting(pairs){
 const rows=[];
 for(const x of pairs)for(const kind of ['positive','negative']){
  const patch=kind==='negative'?(x.negativePatch??{}):{};
  const site={path:'example',text:x[kind],scopeId:'P1',evidenceIds:['F1'],...patch.site};
  const evidence={id:'F1',quote:x.source,confidence:'verified',sourceKind:'artifact',scopeId:'P1',...patch.evidence};
  const out=inspectClaimReview([site],[evidence]),r=out.rows[0];
  const expected=kind==='positive'?x.positiveExpected:'INVESTIGATE';
  const pass=out.status==='REVIEW REQUIRED'&&r?.route===expected&&r.manualReviewRequired===true&&r.semanticDecision==='ABSTAIN';
  rows.push({id:x.id,kind,expected,actual:r?.route??out.status,reasons:r?.reasons??[],manualReview:r?.manualReviewRequired??null,semanticDecision:r?.semanticDecision??null,pass});
 }
 return {count:rows.length,failed:rows.filter(r=>!r.pass).length,rows};
}
const fixture=JSON.parse(readFileSync(new URL('./examples/claim-routing.json',import.meta.url),'utf8'));
assert.equal(fixture.schema,1);assert.equal(fixture.pairs.length,10);
const result=runExampleRouting(fixture.pairs);
console.log(JSON.stringify(result,null,2));if(result.failed)process.exitCode=1;
