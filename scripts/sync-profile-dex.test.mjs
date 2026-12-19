import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeSignal,sameInput,deliver,paths,branch,marker} from './sync-profile-dex.mjs';
const entry={dexNo:1,github:'sample',issue:1,entry:'Exact participant wording.',species:'Example',types:['water'],fact:null};
const files=Object.fromEntries(paths.map(p=>[p,Buffer.from(p===paths[0]?JSON.stringify([entry]):'fixture '+p)]));
const sha='a'.repeat(40),signal=makeSignal(files,sha),token='test-token';
const response=(status,data)=>({status,ok:status>=200&&status<300,json:async()=>data});
test('exact roster and deterministic source hashes',()=>{
 assert.deepEqual(signal.roster,[entry]);assert.equal(signal.rosterCount,1);
 assert.ok(sameInput(signal,makeSignal(files,'b'.repeat(40))));
 assert.ok(!sameInput(signal,makeSignal({...files,[paths[1]]:Buffer.from('changed')},sha)));
});
test('reject duplicate handles',()=>assert.throws(()=>makeSignal({...files,[paths[0]]:Buffer.from(JSON.stringify([entry,{...entry,dexNo:2}]))},sha),/duplicate/));
test('new delivery is branch-scoped and carries exact payload',async()=>{
 assert.equal(branch,'main');
 const calls=[];const result=await deliver(signal,{token,request:async(url,options)=>{calls.push([url,options]);return calls.length===1?response(404,{}):response(201,{commit:{sha:'published'}});}});
 assert.equal(result.status,'delivered');assert.match(calls[0][0],new RegExp(marker));
 const body=JSON.parse(calls[1][1].body);assert.equal(body.branch,branch);assert.deepEqual(JSON.parse(Buffer.from(body.content,'base64')),signal);
});
test('unchanged source does not trigger regeneration',async()=>{
 let calls=0;const result=await deliver(signal,{token,request:async()=>{calls++;return response(200,{sha:'old',content:Buffer.from(JSON.stringify(signal)).toString('base64')});}});
 assert.equal(result.status,'unchanged');assert.equal(calls,1);
});
test('conflict retries with fresh destination blob',async()=>{
 const responses=[response(404,{}),response(409,{}),response(200,{sha:'newer',content:Buffer.from(JSON.stringify({...signal,fingerprint:'old'})).toString('base64')}),response(200,{commit:{sha:'ok'}})];
 const result=await deliver(signal,{token,pause:async()=>{},request:async(url,options)=>{if(responses.length===1)assert.equal(JSON.parse(options.body).sha,'newer');return responses.shift();}});
 assert.equal(result.status,'delivered');
});
test('missing credentials and forbidden requests fail explicitly',async()=>{
 await assert.rejects(deliver(signal,{}),/DEX_SYNC_TOKEN/);
 await assert.rejects(deliver(signal,{token,request:async()=>response(403,{})}),/HTTP 403/);
});
test('manual retry bypasses fingerprint deduplication',async()=>{
 let calls=0;const result=await deliver(signal,{token,force:true,request:async(url,options)=>{calls++;if(calls===1)return response(200,{sha:'old',content:Buffer.from(JSON.stringify(signal)).toString('base64')});assert.equal(JSON.parse(options.body).sha,'old');return response(200,{commit:{sha:'retry'}});}});
 assert.equal(result.status,'delivered');assert.equal(calls,2);
});
