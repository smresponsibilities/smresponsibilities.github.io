// Synthetic mutations shared by baseline and revised gate.
export function fixture(m){
 const items=[['name','Example Candidate'],['section','EXPERIENCE'],['bullet','Processed 12 jobs per run.'],['contact','Alpha profile','https://example.org/alpha'],['contact','Beta profile','https://example.org/beta']];
 const facts=items.map((a,i)=>({id:'f'+i,source:'synthetic record',status:'verified',ownership:'team',...(i===2?{metric:{value:12,unit:'jobs',window:'one run',method:'counter'}}:{})}));
 const claims=items.map((a,i)=>({id:'c'+i,factIds:['f'+i],status:'verified',ownership:'team',approved:true,approvedText:a[1],approvedLinks:a[2]?[[a[1],a[2]]]:[],...(i===2?{metric:{...facts[i].metric}}:{})}));
 const ledger={facts,claims,requirements:[],locks:[],retained:[],approvedChanges:[],checks:[{id:'evidence',status:'PASS',evidence:'synthetic record'}],approvedBlocks:items.map((a,i)=>({kind:a[0],claimId:'c'+i}))};
 const source={schema:1,blocks:items.map(a=>({kind:a[0],runs:[{text:a[1],...(a[2]?{url:a[2]}:{})}]}))};
 const b=source.blocks,c=claims;
 switch(m){
 case 'clean':break;
 case 'metric':b[2].runs[0].text='Processed 120 jobs per run.';break;
 case 'url':b[3].runs[0].url=b[4].runs[0].url;break;
 case 'extra':b.push({kind:'bullet',runs:[{text:'Managed a production cluster.'}]});break;
 case 'missing':b.pop();break;
 case 'reorder':[b[3],b[4]]=[b[4],b[3]];break;
 case 'kind':b[1].kind='heading';break;
 case 'binding-missing':ledger.approvedBlocks.pop();break;
 case 'binding-duplicate':ledger.approvedBlocks[4]={kind:'contact',claimId:'c3'};break;
 case 'claim-unknown':ledger.approvedBlocks[4].claimId='absent';break;
 case 'approval-missing':delete c[2].approvedText;break;
 case 'link-label':b[3].runs=[{text:'Alpha '},{text:'profile',url:'https://example.org/alpha'}];break;
 case 'extra-link':b[3].runs=[{text:'Alpha ',url:'https://example.org/alpha'},{text:'profile',url:'https://example.org/alpha'}];break;
 case 'excluded':facts[2].includeInResume=false;break;
 case 'bold':b[2].runs[0].bold=true;break;
 case 'split':b[2].runs=[{text:'Processed '},{text:'12 jobs per run.'}];break;
 case 'unverified':facts[2].status='reported';c[2].status='reported';break;
 case 'unused-claim':c.push({...c[1],id:'extra'});break;
 case 'invisible':b[2].runs[0].text+='\u200b';break;
 case 'invalid-public':ledger.public='true';break;
 default:throw Error('unknown fixture');
 }
 return {ledger,source};
}
export function compare(cases,first,second,score){
 const results=[first,second].map(fn=>score(cases,cases.map(c=>{const f=fixture(c.mutation);return fn(f.ledger,f.source).status==='PASS'})));
 return {Q:results[0],R:results[1]};
}
