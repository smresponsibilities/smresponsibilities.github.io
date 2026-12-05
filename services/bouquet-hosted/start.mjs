import {createHostedService} from './service.mjs';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
const env=process.env,path=resolve(env.BOUQUET_DB||'./private-data/bouquet.sqlite');
mkdirSync(dirname(path),{recursive:true,mode:0o700});
process.umask(0o077);
const sendEmail=env.RESEND_API_KEY&&env.BOUQUET_FROM?async({to,url,idempotencyKey})=>{
 const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':idempotencyKey},body:JSON.stringify({from:env.BOUQUET_FROM,to:[to],subject:'A bouquet for you',text:'Someone has prepared a digital bouquet for you. Open it here: '+url}),signal:AbortSignal.timeout(15000),redirect:'error'});if(!result.ok)throw Error('Email provider returned '+result.status);
}:null;
const service=createHostedService({dbPath:path,origin:env.BOUQUET_ORIGIN,appUrl:env.BOUQUET_APP_URL,joinCode:env.BOUQUET_JOIN_CODE,adminToken:env.BOUQUET_ADMIN_TOKEN,sendEmail});
const port=Number(env.PORT||8787);service.server.listen(port,'127.0.0.1',()=>console.log('Bouquet optional API listening on loopback. Configure HTTPS reverse proxy.'));
const timer=setInterval(()=>void service.runDue().catch(()=>console.error('Delivery worker failed; inspect private service logs.')),30000);timer.unref();
async function stop(){clearInterval(timer);await service.close();process.exit(0);}process.once('SIGINT',stop);process.once('SIGTERM',stop);
