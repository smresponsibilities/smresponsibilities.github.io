import assert from 'node:assert/strict';
import {validate} from '../contract.mjs';
import {packet,grade} from './v12_contract_challenge.mjs';
const clone=x=>JSON.parse(JSON.stringify(x));
const rows=packet();
const results=grade(rows,rows.map(r=>validate(clone(r.input))));
console.log(JSON.stringify(results,null,2));
assert.equal(results.correct,results.total);
assert.equal(results.unsafePasses,0);
// Deterministic graph permutations: exercise cache order rather than tuning phrase regexes.
let state=20261210;
function random(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
let properties=0;
for(const row of rows.filter(r=>r.id.startsWith('depth-')||r.id==='derived-short-chain')){
 for(let repeat=0;repeat<32;repeat++){
  const input=clone(row.input);shuffle(input.facts);
  assert.equal(validate(input).status,row.expected,row.id+' permutation '+repeat);properties++;
 }
}
console.log(JSON.stringify({propertyAssertions:properties,seed:20261210}));
