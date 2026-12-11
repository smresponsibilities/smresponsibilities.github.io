import {readFileSync} from 'node:fs';
import {dateReview} from './date_check.mjs';
let result;
try{const x=JSON.parse(readFileSync(process.argv[2],'utf8'));if(!Array.isArray(x.entries)||!x.entries.length||x.entries.some(e=>!e||typeof e.id!=='string')||new Set(x.entries.map(e=>e.id)).size!==x.entries.length)throw Error();result={status:'REVIEW',rows:x.entries.map(e=>({id:e.id,...dateReview(e.text,e.kind,x.asOf)}))};}catch{result={status:'NOT TESTED',reason:'invalid-input'};}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='NOT TESTED'?2:result.rows.some(r=>r.status!=='OK')?1:0;
