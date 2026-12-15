import assert from 'node:assert/strict';
import https from 'node:https';
import {randomBytes} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
const gem='https://gem-bluff-rooms.peetal.workers.dev',pour='https://pour-duel-rooms.peetal.workers.dev',origin='https://shivammahajan.com';
const out='gem-bluff-probe';mkdirSync(out,{recursive:true});
const report={gem,pour,checks:[],readOnly:true,source:process.env.GITHUB_SHA};
const save=()=>writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
const room=Array.from(randomBytes(10),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('');
function probe(host,path,origin,upgrade=true){
 return new Promise((resolve,reject)=>{
 const headers={};if(origin!==null)headers.Origin=origin;if(upgrade)Object.assign(headers,{Connection:'Upgrade',Upgrade:'websocket','Sec-WebSocket-Version':'13','Sec-WebSocket-Key':randomBytes(16).toString('base64')});
 const req=https.request(host+path,{headers,agent:false},res=>{let body='';res.on('data',b=>{if(body.length<1024)body+=b.toString().slice(0,1024-body.length)});res.on('end',()=>resolve({status:res.statusCode,body,cache:res.headers['cache-control']??null,server:res.headers.server??null}))});
 req.on('upgrade',(res,socket)=>{socket.destroy();resolve({status:res.statusCode,body:null})});req.on('error',reject);req.setTimeout(10000,()=>req.destroy(Error('timeout')));req.end();
 });
}
async function check(label,host,path,origin,upgrade){const r=await probe(host,path,origin,upgrade);report.checks.push({label,...r});console.log(label+': '+JSON.stringify(r));save();return r}
const pre=await check('Pour health before',pour,'/health',null,false);
try{
 const health=await check('Gem health',gem,'/health',null,false);assert.equal(health.status,200);assert.deepEqual(JSON.parse(health.body),{ok:true,protocol:1});assert.match(health.cache,/no-store/);
 for(const [label,o] of [['canonical',origin],['rogue invalid.example','https://invalid.example'],['rogue evil.example','https://evil.example'],['rogue example.com','https://example.com'],['missing origin',null],['null origin','null'],['wrong scheme','http://shivammahajan.com'],['wrong subdomain','https://www.shivammahajan.com']]){
  await check(label,gem,'/room/'+room,o,true);
 }
 await check('non-upgrade canonical',gem,'/room/'+room,origin,false);
 await check('non-upgrade rogue',gem,'/room/'+room,'https://invalid.example',false);
 const token=process.env.CLOUDFLARE_API_TOKEN,account=process.env.CLOUDFLARE_ACCOUNT_ID;
 if(!token||!account)throw Error('Missing account credentials');
 const base='https://api.cloudflare.com/client/v4/accounts/'+account+'/workers/scripts/';
 async function api(path){const res=await fetch(base+path,{headers:{Authorization:'Bearer '+token}});const data=await res.json();if(!res.ok||!data.success)throw Error('Cloudflare read-only API '+res.status);return data.result}
 const settings=await api('gem-bluff-rooms/settings');report.bindings=settings.bindings.filter(b=>['ratelimit','unsafe_ratelimit','durable_object_namespace','plain_text'].includes(b.type)).map(b=>({type:b.type,name:b.name,namespace_id:b.namespace_id,class_name:b.class_name,script_name:b.script_name,...(b.name==='ALLOWED_ORIGINS'?{text:b.text}:{})}));
 const deployments=await api('gem-bluff-rooms/deployments');report.activeVersions=deployments.deployments[0].versions.map(v=>v.version_id);console.log('Gem bindings/version '+JSON.stringify({bindings:report.bindings,activeVersions:report.activeVersions}));save();
 assert.ok(report.bindings.some(b=>b.name==='ROOM_CONNECT_LIMIT'&&String(b.namespace_id)==='812164'));assert.ok(report.bindings.some(b=>b.name==='ROOMS'&&b.class_name==='GemBluffRoom'));assert.ok(report.bindings.some(b=>b.name==='ALLOWED_ORIGINS'&&b.text===origin));assert.deepEqual(report.activeVersions,['221f2c42-f23e-4cf2-aa2b-5874571d6779']);
 }finally{const post=await check('Pour health after',pour,'/health',null,false);assert.equal(post.status,200);assert.deepEqual(JSON.parse(post.body),JSON.parse(pre.body));}
 assert.equal(report.checks.find(c=>c.label==='canonical').status,101);
 for(const c of report.checks.filter(c=>/rogue|missing origin|null origin|wrong scheme|wrong subdomain/.test(c.label)&&!c.label.startsWith('non-upgrade')))assert.equal(c.status,403,c.label+' did not return expected 403; observed '+c.status);
 report.status='PASS';save();