import {readFileSync} from 'node:fs';
import {sourceGate} from './source_gate.mjs';
let report;
try{
 if(process.argv.length!==4)throw Error('usage');
 report=sourceGate(JSON.parse(readFileSync(process.argv[2],'utf8')),JSON.parse(readFileSync(process.argv[3],'utf8')));
}catch{report={status:'NOT TESTED',issues:['unreadable-input']};}
console.log(JSON.stringify(report,null,2));
process.exitCode=report.status==='PASS'?0:report.status==='FAIL'?1:2;
