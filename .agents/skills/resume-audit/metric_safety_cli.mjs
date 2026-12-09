import {readPrivatePacket} from './private_packet.mjs';
import {inspectMetricSafety} from './metric_safety.mjs';
let result;
try{
 if(process.argv.length!==3)throw Error('invalid input');
 const packet=readPrivatePacket(process.argv[2]);
 result=inspectMetricSafety(packet.sites,packet.evidence);
}catch{result={status:'NOT TESTED',issues:['unreadable-input'],rows:[]};}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='NOT TESTED'?2:0;
