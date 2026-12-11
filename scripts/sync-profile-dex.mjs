import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
export const paths=['src/data/roster.json','src/data/me.json','src/data/dsa-stats.json','src/pages/projects/index.astro'];
export const target='smresponsibilities/smresponsibilities';
export const branch='main';
export const marker='.github/dex-sync/portfolio.json';
export function makeSignal(files,sha){
 assert.match(sha,/^[a-f0-9]{40}$/);
 const roster=JSON.parse(files[paths[0]].toString('utf8'));
 assert.ok(Array.isArray(roster));
 const seen=new Set();
 for(const [i,row] of roster.entries()){
  assert.equal(row.dexNo,i+1,'unstable source roster number');
  assert.ok(typeof row.github==='string'&&row.github.length&&!seen.has(row.github.toLowerCase()),'duplicate or missing handle');
  seen.add(row.github.toLowerCase());
  assert.ok(Number.isInteger(row.issue)&&row.issue>0,'approval issue missing');
  assert.ok(typeof row.entry==='string'&&typeof row.species==='string'&&Array.isArray(row.types)&&row.types.length>0,'invalid public entry');
 }
 const hashes=Object.fromEntries(paths.map(p=>[p,createHash('sha256').update(files[p]).digest('hex')]));
 return {schema:1,repository:'smresponsibilities/smresponsibilities.github.io',ref:'refs/heads/main',sourceCommit:sha,rosterCount:roster.length,hashes,fingerprint:createHash('sha256').update(JSON.stringify(hashes)).digest('hex'),roster};
}
export function sameInput(previous,next){return previous?.schema===1&&previous.fingerprint===next.fingerprint;}
export async function deliver(signal,{token,force=false,request=fetch,pause=ms=>new Promise(r=>setTimeout(r,ms))}={}){
 assert.ok(token,'Configure portfolio Actions secret DEX_SYNC_TOKEN with Contents read/write on the profile repository.');
 const url='https://api.github.com/repos/'+target+'/contents/'+marker;
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'};
 for(let attempt=0;attempt<4;attempt++){
  const existing=await request(url+'?ref='+encodeURIComponent(branch),{headers});
  let old;
  if(existing.ok)old=await existing.json();
  else if(existing.status!==404)throw Error('Read destination notification: HTTP '+existing.status);
  if(old&&!force&&sameInput(JSON.parse(Buffer.from(old.content,'base64').toString('utf8')),signal))return {status:'unchanged',fingerprint:signal.fingerprint};
  const payload={...signal,...(force?{retryRun:process.env.GITHUB_RUN_ID||'manual',retryAttempt:process.env.GITHUB_RUN_ATTEMPT||'1'}:{})};
  const response=await request(url,{method:'PUT',headers,body:JSON.stringify({message:'Sync approved portfolio Dex entries ('+signal.sourceCommit.slice(0,12)+')',branch,content:Buffer.from(JSON.stringify(payload,null,2)+'\n').toString('base64'),...(old?{sha:old.sha}:{})})});
  if(response.ok){const data=await response.json();return {status:'delivered',commit:data.commit.sha,fingerprint:signal.fingerprint};}
  if([409,422].includes(response.status)&&attempt<3){await pause(1000*(attempt+1));continue;}
  throw Error('Write destination notification: HTTP '+response.status);
 }
 throw Error('Delivery retry limit exceeded');
}
async function main(){
 const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const files=Object.fromEntries(await Promise.all(paths.map(async p=>[p,await readFile(p)])));
 const signal=makeSignal(files,sha);
 if(process.argv.includes('--check')){console.log(JSON.stringify({status:'validated',sourceCommit:sha,rosterCount:signal.rosterCount,fingerprint:signal.fingerprint}));return;}
 assert.equal(process.env.GITHUB_REPOSITORY,'smresponsibilities/smresponsibilities.github.io');
 assert.equal(process.env.GITHUB_REF,'refs/heads/main','Only approved main may send entries.');
 const token=process.env.DEX_SYNC_TOKEN;
 assert.ok(token,'Configure portfolio Actions secret DEX_SYNC_TOKEN.');
 const receiver=await fetch('https://api.github.com/repos/'+target+'/contents/.github/workflows/dex-portfolio-sync.yml?ref=main',{headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}});
 assert.ok(receiver.ok,'Production Dex receiver is not installed or accessible; merge profile PR #7 before this sender migration (HTTP '+receiver.status+').');
 const result=await deliver(signal,{token,force:process.argv.includes('--retry')});
 console.log(JSON.stringify({...result,sourceCommit:sha,rosterCount:signal.rosterCount}));
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)await main();
