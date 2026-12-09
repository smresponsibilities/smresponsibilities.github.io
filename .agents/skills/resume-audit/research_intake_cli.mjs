import {readFileSync,statSync} from 'node:fs';
import {inspectResearch} from './research_intake.mjs';
let result;
try{
 if(process.argv.length!==3||!statSync(process.argv[2]).isFile()||statSync(process.argv[2]).size>8_000_000)throw Error('invalid input');
 result=inspectResearch(JSON.parse(readFileSync(process.argv[2],'utf8')));
}catch{
 result={status:'NOT TESTED',issues:['unreadable-input']};
}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='FAIL'?1:result.status==='REVIEW'?0:2;
