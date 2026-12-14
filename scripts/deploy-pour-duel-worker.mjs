import {readFileSync,writeFileSync,appendFileSync,unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
const mode=process.argv[2];
assert.ok(['preview','production'].includes(mode),'Choose preview or production');
const name=mode==='preview'?'pour-duel-rooms-preview':'pour-duel-rooms';
const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
assert.match(account||'',/^[a-fA-F0-9]{32}$/,'Cloudflare account ID missing or malformed');
assert.ok(token,'Cloudflare token missing');
const base='server/pour-duel/';
let config=readFileSync(base+'wrangler.toml','utf8');
const hash=createHash('sha256').update(mode);
for(const file of ['wrangler.toml','worker.mjs','room.mjs','physics.mjs'])hash.update(file).update('\0').update(readFileSync(base+file));
const release=hash.digest('hex');
const response=await fetch('https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/subdomain',{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(20000)});
const result=await response.json();
const subdomain=result.result?.subdomain;
if(!response.ok||!result.success||!/^([a-z0-9][a-z0-9-]{0,61}[a-z0-9]|[a-z0-9])$/.test(subdomain||''))throw Error('No usable Workers subdomain; check Workers & Pages account settings (HTTP '+response.status+')');
const host='https://'+name+'.'+subdomain+'.workers.dev';
async function healthy(){
 try{const r=await fetch(host+'/health',{signal:AbortSignal.timeout(8000),cache:'no-store'});if(!r.ok)return false;const d=await r.json();return d.ok===true&&d.protocol===1&&d.release===release;}catch{return false;}
}
if(!await healthy()){
 config=config.replace(/^name = "pour-duel-rooms"$/m,'name = "'+name+'"').replace('[vars]','[vars]\nRELEASE_ID = "'+release+'"');
 if(mode==='preview')config=config.replace('namespace_id = "812161"','namespace_id = "812162"');
 const path=base+'.wrangler-'+mode+'-release.toml';
 writeFileSync(path,config,{flag:'wx'});
 try{const run=spawnSync('npx',['--yes','wrangler@4.172.0','deploy','--config',path],{stdio:'inherit',env:{...process.env,CI:'true',WRANGLER_SEND_METRICS:'false'}});
 if(run.error||run.status!==0)throw Error('Worker deployment failed');}finally{unlinkSync(path);}
 let ok=false;for(let i=0;i<20;i++){if(await healthy()){ok=true;break;}await delay(3000);}assert.ok(ok,'Deployed Worker health/release verification failed');
}else console.log('Worker already serving matching source fingerprint; deployment skipped');
const socket=host.replace(/^https:/,'wss:');
console.log('Verified public Worker '+host+' release '+release);
if(process.env.GITHUB_OUTPUT)appendFileSync(process.env.GITHUB_OUTPUT,'socket='+socket+'\nrelease='+release+'\n');
