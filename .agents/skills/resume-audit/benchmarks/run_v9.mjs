import {readFileSync} from 'node:fs';
import {validate} from '../contract.mjs';
import {sourceGate} from '../source_gate.mjs';
import {dateReview} from '../date_check.mjs';
import {evidenceFixture,placementFixture,grade} from './v9_challenge.mjs';
const s=JSON.parse(readFileSync(new URL('./v9-challenge.json',import.meta.url),'utf8'));
const results={evidence:grade(s.evidence,s.evidence.map(c=>validate(evidenceFixture(c.mutation)).status)),placement:grade(s.placement,s.placement.map(c=>{const f=placementFixture(c.mutation);return sourceGate(f.ledger,f.source).status==='PASS'})),dates:grade(s.dates,s.dates.map(c=>dateReview(c.input,c.kind,'2026-12').status==='OK'))};
console.log(JSON.stringify(results,null,2));
process.exitCode=Object.values(results).every(r=>r.correct===r.total)?0:1;
