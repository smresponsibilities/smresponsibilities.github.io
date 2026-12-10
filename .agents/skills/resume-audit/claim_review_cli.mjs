import {readPrivatePacket} from './private_packet.mjs';
import {inspectClaimReview} from './claim_review.mjs';
let report;
try{
 if(process.argv.length!==3)throw Error('usage');
 const packet=readPrivatePacket(process.argv[2]);
 report=inspectClaimReview(packet.sites,packet.evidence);
}catch{report={status:'NOT TESTED',issues:['unreadable-input'],rows:[]};}
console.log(JSON.stringify(report,null,2));
process.exitCode=report.status==='REVIEW REQUIRED'?0:2;
