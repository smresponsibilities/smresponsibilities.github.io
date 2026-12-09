import {readFileSync,writeFileSync,existsSync,realpathSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {compareTen} from './compare_ten.mjs';
try{
 if(process.argv.length!==7)throw Error('usage');
 const [plan,sub,packet,grades,dest]=process.argv.slice(2);
 let d=realpathSync(dirname(resolve(dest)));
 while(true){if(existsSync(join(d,'.git')))throw Error('private-output-in-repository');const p=dirname(d);if(p===d)break;d=p;}
 const result=compareTen(...[plan,sub,packet,grades].map(p=>JSON.parse(readFileSync(p,'utf8'))));
 writeFileSync(resolve(dest),JSON.stringify(result,null,2)+'\n',{flag:'wx',mode:0o600});
 console.log(JSON.stringify({status:result.status,runs:result.runs,localPairs:result.localPairs}));
}catch{console.error('Comparison blocked: incomplete or invalid inputs, or unsafe destination.');process.exitCode=2;}
