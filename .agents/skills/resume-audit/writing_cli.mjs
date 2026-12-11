import {readFileSync} from 'node:fs';
import {inspectWriting} from './writing.mjs';
let result;
try{
 if(process.argv.length!==3)throw Error('usage');
 result=inspectWriting(readFileSync(process.argv[2],'utf8'));
}catch{result={status:'NOT TESTED',reason:'input-unreadable',findings:[]}}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='NOT TESTED'?2:0;
