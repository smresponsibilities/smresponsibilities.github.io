import {readFileSync} from 'node:fs';
import {validate} from '../contract.mjs';
import {materialize,grade} from './evidence_challenge.mjs';
const cases=JSON.parse(readFileSync(new URL('./evidence-challenge.json',import.meta.url),'utf8')).cases;
const result=grade(cases,cases.map(c=>validate(materialize(c.mutation))));
console.log(JSON.stringify(result,null,2));
process.exitCode=result.correct===result.total?0:1;
