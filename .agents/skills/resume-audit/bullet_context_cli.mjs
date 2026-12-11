import {readPrivatePacket} from './private_packet.mjs';
import {inspectBulletContext} from './bullet_context.mjs';
let result;
try{
 if(process.argv.length!==3)throw Error('invalid input');
 const packet=readPrivatePacket(process.argv[2]);
 result=inspectBulletContext(packet.sites);
}catch{result={status:'NOT TESTED',issues:['unreadable-input'],rows:[]};}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='REVIEW'?0:2;
