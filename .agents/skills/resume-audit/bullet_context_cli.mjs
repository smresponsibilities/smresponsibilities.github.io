import {readFileSync,statSync} from 'node:fs';
import {inspectBulletContext} from './bullet_context.mjs';
let result;
try{
 if(process.argv.length!==3||!statSync(process.argv[2]).isFile()||statSync(process.argv[2]).size>8_000_000)throw Error('invalid input');
 const packet=JSON.parse(readFileSync(process.argv[2],'utf8'));
 result=inspectBulletContext(packet.sites);
}catch{result={status:'NOT TESTED',issues:['unreadable-input'],rows:[]};}
console.log(JSON.stringify(result,null,2));
process.exitCode=result.status==='REVIEW'?0:2;
