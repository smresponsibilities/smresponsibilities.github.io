import {readFileSync} from 'node:fs';
import {validate} from './contract.mjs';
// Use a private manifest path; never print candidate text or filesystem paths.
let result;
try {
  if(process.argv.length!==3)throw Error('usage');
  result=validate(JSON.parse(readFileSync(process.argv[2],'utf8')));
} catch {
  result={status:'NOT TESTED',issues:['manifest-unreadable'],notTested:[]};
}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='PASS'?0:result.status==='FAIL'?1:2;
