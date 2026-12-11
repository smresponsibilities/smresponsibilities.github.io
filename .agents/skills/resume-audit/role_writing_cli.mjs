import {readPrivatePacket} from './private_packet.mjs';
import {inspectRoleWriting} from './role_writing.mjs';
let result;
try{
 if(process.argv.length!==3)throw Error('invalid input');
 result=inspectRoleWriting(readPrivatePacket(process.argv[2]).roles);
}catch{result={status:'NOT TESTED',issues:['unreadable-input'],rows:[]};}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='REVIEW'?0:2;
