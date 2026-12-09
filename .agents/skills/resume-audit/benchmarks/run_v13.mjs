import assert from 'node:assert/strict';
import {inspectWriting} from '../writing.mjs';
import {evaluate} from './v13_text_challenge.mjs';
const rows=evaluate(inspectWriting);
console.log(JSON.stringify({correct:rows.filter(r=>r.correct).length,total:rows.length,rows},null,2));
assert.ok(rows.every(r=>r.correct),'text challenge regression');
