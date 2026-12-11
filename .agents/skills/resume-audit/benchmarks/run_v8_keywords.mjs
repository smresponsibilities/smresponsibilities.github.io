import {readFileSync} from 'node:fs';
import {termPresent} from '../keyword_check.mjs';
const rows=JSON.parse(readFileSync(new URL('./v8-keywords.json',import.meta.url),'utf8')).map(c=>({id:c.id,expected:c.expected,actual:termPresent(c.term,c.body)}));
console.log(JSON.stringify(rows,null,2));
process.exitCode=rows.every(r=>r.expected===r.actual)?0:1;
