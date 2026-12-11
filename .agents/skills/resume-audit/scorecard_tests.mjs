import assert from 'node:assert/strict';
import {weights,scorecard,draftReview} from './scorecard.mjs';
const clean=()=>({stage:'internship',target:'general SWE',dimensions:Object.entries(weights).map(([id,w])=>({id,points:w/2,reason:'Synthetic inspected evidence',basis:'inspected-resume'})),blockers:[]});
const cases=[
 ['sum',()=>scorecard(clean()).total===50],
 ['not certified',()=>scorecard(clean()).releaseReady==='NOT CERTIFIED'],
 ['blocker',()=>scorecard({...clean(),blockers:['missing approval']}).releaseReady==='BLOCKED'],
 ['missing stage',()=>scorecard({...clean(),stage:'unknown'}).status==='NOT TESTED'],
 ['overweight',()=>{const x=clean();x.dimensions[0].points=11;return scorecard(x).status==='NOT TESTED'}],
 ['negative',()=>{const x=clean();x.dimensions[0].points=-1;return scorecard(x).status==='NOT TESTED'}],
 ['duplicate',()=>{const x=clean();x.dimensions[1]=x.dimensions[0];return scorecard(x).status==='NOT TESTED'}],
 ['missing reason',()=>{const x=clean();x.dimensions[0].reason='';return scorecard(x).status==='NOT TESTED'}],
 ['planned evidence',()=>{const x=clean();x.dimensions[0].basis='planned';return scorecard(x).status==='NOT TESTED'}],
 ['draft X',()=>draftReview('[X: measured latency]').status==='BLOCKED'],
 ['draft label',()=>draftReview('WORKING DRAFT — NOT FOR SUBMISSION').status==='BLOCKED'],
 ['placeholder URL',()=>draftReview('YOUR_CERTIFICATE_URL').status==='BLOCKED'],
 ['clean technical X',()=>draftReview('Built an X-axis coordinate tool and tested it.').status==='REVIEW'],
 ['empty',()=>draftReview('').status==='NOT TESTED'],
];
for(const [name,fn] of cases)assert.ok(fn(),name);
console.log(JSON.stringify({passed:cases.length,cases:cases.map(c=>c[0])}));
