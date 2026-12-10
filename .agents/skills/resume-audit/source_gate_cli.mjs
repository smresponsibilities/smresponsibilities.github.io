import {readPrivatePacket} from './private_packet.mjs';
// Match the public Python delivery snapshot cap for each source and ledger.
const MAX_APPROVAL_BYTES=1_000_000;
import {sourceGate} from './source_gate.mjs';
let report;
try{
 if(process.argv.length!==4)throw Error('usage');
 report=sourceGate(readPrivatePacket(process.argv[2],MAX_APPROVAL_BYTES),readPrivatePacket(process.argv[3],MAX_APPROVAL_BYTES));
}catch{report={status:'NOT TESTED',issues:['unreadable-input']};}
console.log(JSON.stringify(report,null,2));
process.exitCode=report.status==='PASS'?0:report.status==='FAIL'?1:2;
