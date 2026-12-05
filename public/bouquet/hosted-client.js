import {HOSTED_API_BASE} from './hosted-config.js?v=1';
let base=null;try{if(HOSTED_API_BASE){const u=new URL(HOSTED_API_BASE);if(!u.username&&!u.password&&!u.search&&!u.hash&&(u.protocol==='https:'||u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)))base=u.href.replace(/\/+$/,'');}}catch{}
export const hostedEnabled=!!base;
export class HostedError extends Error{constructor(message,status,details){super(message);this.status=status;this.details=details;}}
export async function hostedRequest(path,{method='GET',body,token}={}){
 if(!base)throw new HostedError('Hosted service is not configured.',503,{});
 if(!/^\/v1\/[a-zA-Z0-9_/?=&-]+$/.test(path))throw Error('Invalid service path.');
 const res=await fetch(base+path,{method,credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000)});
 let data;try{data=await res.json();}catch{throw new HostedError('Invalid service response.',res.status,{});}
 if(!res.ok)throw new HostedError(typeof data.error==='string'?data.error:'Hosted request failed.',res.status,data);
 return data;
}
export async function fetchHostedGift(id){if(!/^[A-Za-z0-9_-]{24}$/.test(id))throw new HostedError('Invalid hosted gift.',400,{});return hostedRequest('/v1/gifts/'+id);}
