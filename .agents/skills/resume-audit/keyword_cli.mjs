import {readFileSync} from 'node:fs';
import {coverage} from './keyword_check.mjs';
let report;
try{if(process.argv.length!==3)throw Error();report=coverage(JSON.parse(readFileSync(process.argv[2],'utf8')));}catch{report={status:'NOT TESTED',reason:'unreadable-input'};}
console.log(JSON.stringify(report,null,2));
process.exitCode=report.status==='NOT TESTED'?2:0;
