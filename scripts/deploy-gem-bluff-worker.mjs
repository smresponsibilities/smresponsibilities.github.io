import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import https from 'node:https';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
const mode=process.argv[2]||'--dry-run';assert.ok(['--dry-run','--preflight-only','--deploy'].includes(mode),'Invalid mode');
const account=process.env.CLOUDFLARE_ACCOUNT_ID,token=process.env.CLOUDFLARE_API_TOKEN;
const configPath='server/gem-bluff/wrangler.toml';
const config=readFileSync(configPath,'utf8');
assert.match(config,/^name = "gem-bluff-rooms"$/m);
assert.match(config,/^namespace_id = "812164"$/m);
assert.match(config,/^class_name = "GemBluffRoom"$/m);
assert.match(config,/^new_sqlite_classes = \["GemBluffRoom"\]$/m);
assert.match(config,/^workers_dev = true$/m);
assert.doesNotMatch(config,/^\s*(routes?|custom_domain|account_id|script_name|services)\s*=/m);
const output='gem-bluff-production-evidence';mkdirSync(output,{recursive:true});
const run=(args)=>{const r=spawnSync('npx',['--yes','wrangler@4.172.0',...args,'--config',configPath],{stdio:'inherit',env:{...process.env,CI:'true',WRANGLER_SEND_METRICS:'false'}});if(r.error||r.status!==0)throw Error('Gem Bluff Wrangler command failed')};
run(['deploy','--dry-run','--outdir',output+'/dry-run']);
console.log('PASS exact Gem Bluff bundle dry run');
if(mode==='--dry-run'){writeFileSync(output+'/report.json',JSON.stringify({status:'DRY_RUN_PASS',deploymentAttempted:false},null,2));process.exit(0)}
if(!/^[a-f0-9]{32}$/i.test(account||'')||!token)throw Error('Cloudflare credentials unavailable; no deployment attempted');
const apiBase='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers';
async function api(path,label,{activeOnly=false}={}){
 const response=await fetch(apiBase+path,{headers:{Authorization:'Bearer '+token},signal:AbortSignal.timeout(20000)});
 let data;try{data=await response.json()}catch{throw Error(label+' returned non-JSON HTTP '+response.status)}
 if(!response.ok||!data.success)throw Error(label+' failed HTTP '+response.status+'; aborting safely');
 if(!activeOnly&&(data.result_info?.total_pages>1||data.result_info?.cursors?.after))throw Error(label+' requires additional pagination; refusing partial inventory');
 return data.result;
}
const subdomain=(await api('/subdomain','Workers subdomain')).subdomain;
assert.match(subdomain||'',/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/);
const name='gem-bluff-rooms',pourName='pour-duel-rooms';
const gemHost='https://'+name+'.'+subdomain+'.workers.dev',pourHost='https://'+pourName+'.'+subdomain+'.workers.dev';
const inventory=await api('/scripts','Account Worker inventory');
assert.ok(Array.isArray(inventory)&&inventory.every(x=>typeof x.id==='string'),'Incomplete Worker inventory');
assert.ok(inventory.some(x=>x.id===pourName),'Pour Duel missing from account; wrong account or insufficient scope');
assert.ok(!inventory.some(x=>x.id===name),'Gem Bluff Worker name already exists; refusing overwrite');
const namespaceIds=new Set();let pourBinding=false;
function inspect(bindings,owner){assert.ok(Array.isArray(bindings),'Missing bindings inventory for '+owner);for(const binding of bindings){if(binding.type==='ratelimit'){assert.match(String(binding.namespace_id??''),/^[0-9]+$/,'Missing rate-limit namespace ID');namespaceIds.add(String(binding.namespace_id));if(owner===pourName&&String(binding.namespace_id)==='812161')pourBinding=true}}}
for(const item of inventory){
 const id=encodeURIComponent(item.id),settings=await api('/scripts/'+id+'/settings','Worker settings: '+item.id);
 inspect(settings.bindings,item.id);
 const active=await api('/scripts/'+id+'/deployments','Active deployments: '+item.id,{activeOnly:true});
 assert.ok(Array.isArray(active.deployments),'Cannot verify active deployments');
 if(active.deployments.length){const versions=active.deployments[0].versions;assert.ok(Array.isArray(versions)&&versions.length,'Missing active versions');for(const v of versions){const version=await api('/scripts/'+id+'/versions/'+encodeURIComponent(v.version_id),'Active version: '+item.id);inspect(version.resources?.bindings??version.bindings,item.id)}}
}
const dispatch=await api('/dispatch/namespaces','Dispatch namespace inventory');
assert.ok(Array.isArray(dispatch),'Missing dispatch inventory');
for(const ns of dispatch){const key=ns.namespace_name??ns.name;assert.ok(typeof key==='string'&&key.length,'Missing dispatch name');const root='/dispatch/namespaces/'+encodeURIComponent(key)+'/scripts';const scripts=await api(root,'Dispatch scripts');assert.ok(Array.isArray(scripts)&&Number.isInteger(ns.script_count)&&scripts.length===ns.script_count,'Incomplete dispatch scripts');for(const s of scripts){const id=s.id??s.name;assert.ok(typeof id==='string'&&id.length);const settings=await api(root+'/'+encodeURIComponent(id)+'/settings','Dispatch settings');inspect(settings.bindings,'dispatch worker')}}
assert.ok(pourBinding,'Live Pour Duel limiter does not match expected namespace; aborting');
assert.ok(!namespaceIds.has('812164'),'Rate-limit namespace 812164 already allocated; aborting before write');
console.log('PASS isolated Worker name and rate-limit namespace 812164; inspected '+inventory.length+' Workers and '+dispatch.length+' dispatch namespaces');
async function health(host){const r=await fetch(host+'/health',{cache:'no-store',signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.match(r.headers.get('cache-control')||'',/no-store/i);const body=await r.json();assert.equal(body.ok,true);assert.equal(body.protocol,1);return body}
function upgrade(host,origin,room){return new Promise((resolve,reject)=>{const req=https.request(host+'/room/'+room,{headers:{Origin:origin,Connection:'Upgrade',Upgrade:'websocket','Sec-WebSocket-Version':'13','Sec-WebSocket-Key':randomBytes(16).toString('base64')}},res=>{res.resume();resolve(res.statusCode)});req.on('upgrade',(res,socket)=>{socket.destroy();resolve(res.statusCode)});req.on('error',reject);req.setTimeout(15000,()=>req.destroy(Error('WebSocket handshake timed out')));req.end()})}
const roomCode=()=>Array.from(randomBytes(10),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
const before=await health(pourHost);assert.ok(typeof before.release==='string'&&before.release.length>0,'Missing Pour Duel release fingerprint');
console.log('PASS Pour Duel pre-deploy health; public host '+pourHost);
assert.equal(await upgrade(pourHost,'https://shivammahajan.com',roomCode()),101,'Pour Duel pre-deploy upgrade failed');
const report={status:'PREFLIGHT_PASS',namespace:'812164',workersChecked:inventory.length,dispatchNamespacesChecked:dispatch.length,pourHost,pourPreHealth:before,pourPreUpgrade:101,gemHost,source:process.env.GITHUB_SHA??null};
const save=()=>writeFileSync(output+'/report.json',JSON.stringify(report,null,2));
save();
if(mode==='--preflight-only'){console.log('PASS read-only account preflight; no deployment');process.exit(0)}
// Recheck the target name and account namespace allocations immediately before deployment.
const latest=await api('/scripts','Final Worker inventory');
assert.ok(!latest.some(x=>x.id===name),'Worker appeared during preflight; abort');
assert.deepEqual(latest.map(x=>x.id).sort(),inventory.map(x=>x.id).sort(),'Inventory changed during preflight; abort');
report.status='DEPLOYMENT_ATTEMPTED';save();
try{
 run(['deploy']);
 let gemHealth;for(let i=0;i<15;i++){try{gemHealth=await health(gemHost);break}catch{await delay(2000)}}
 assert.deepEqual(gemHealth,{ok:true,protocol:1});
 report.gemHealth=gemHealth;
 report.gemAllowedUpgrade=await upgrade(gemHost,'https://shivammahajan.com',roomCode());assert.equal(report.gemAllowedUpgrade,101);
 report.gemRejectedOrigin=await upgrade(gemHost,'https://invalid.example',roomCode());assert.equal(report.gemRejectedOrigin,403);
 const settings=await api('/scripts/'+name+'/settings','Gem Bluff deployed bindings');assert.ok(settings.bindings.some(b=>b.type==='ratelimit'&&b.name==='ROOM_CONNECT_LIMIT'&&String(b.namespace_id)==='812164'));
 assert.ok(settings.bindings.some(b=>b.type==='durable_object_namespace'&&b.class_name==='GemBluffRoom'&&!b.script_name||b.type==='durable_object_namespace'&&b.class_name==='GemBluffRoom'&&b.script_name===name));
 report.gemBindingsVerified=true;
}finally{
 report.pourPostHealth=await health(pourHost);assert.deepEqual(report.pourPostHealth,before,'Pour Duel health changed');
 report.pourPostUpgrade=await upgrade(pourHost,'https://shivammahajan.com',roomCode());assert.equal(report.pourPostUpgrade,101);save();
}
report.status='PASS';report.socket=gemHost.replace(/^https:/,'wss:');save();
console.log('PASS production Gem Bluff health, authorized 101, unauthorized 403, isolated bindings and unchanged Pour Duel health/101');
console.log('Verified Gem Bluff endpoint '+report.socket);
