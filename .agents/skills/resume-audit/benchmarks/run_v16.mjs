import assert from 'node:assert/strict';
import {inspectResearch} from '../research_intake.mjs';
import {evaluate} from './v16_research_challenge.mjs';
const rows=evaluate(inspectResearch);
console.log(JSON.stringify({correct:rows.filter(r=>r.correct).length,total:rows.length,rows},null,2));
assert.ok(rows.every(r=>r.correct),'research challenge regression');
