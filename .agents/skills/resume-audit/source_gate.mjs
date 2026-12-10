import {validate} from './contract.mjs';
// Exact content binding, not a truth oracle. Independent approved ledger required.
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const keys=(x,allowed)=>obj(x)&&Object.keys(x).every(k=>allowed.includes(k));
const kinds=['name','contact','section','heading','body','bullet'];
const text=x=>typeof x==='string'&&x.length>0&&!/[\p{Cc}\p{Cf}\p{Cs}\ufffe\uffff]/u.test(x);
const headingMap={
 'education':'education','experience':'experience','work experience':'experience','professional experience':'experience',
 'projects':'projects','technical projects':'projects','skills':'skills','technical skills':'skills',
 'achievements':'awards','awards':'awards','certifications':'awards','summary':'summary','professional summary':'summary',
 'campus':'campus','leadership':'campus','volunteer experience':'campus','publications':'experience','open source':'projects'
};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function validURL(s){
 if(!text(s)||/\s|YOUR_|example\.invalid|\bplaceholder\b/i.test(s))return false;
 // Match the supported generator schemes without making a network request.
 return /^(?:https?:\/\/[^/?#@:\s]+(?::\d+)?(?:[/?#].*)?|mailto:[^@\s]+@[^@\s]+|tel:\+?[\d().-]+)$/i.test(s);
}
export function sourceGate(ledger,source){
 const errors=new Set(), fail=s=>errors.add(s);
 if(!obj(ledger)||!obj(source))return {status:'FAIL',issues:['invalid-input']};
 const evidence=validate(ledger);
 if(evidence.status!=='PASS')fail('evidence-not-passed');
 if('public' in ledger&&typeof ledger.public!=='boolean')fail('invalid-public-policy');
 if('synthetic' in ledger&&typeof ledger.synthetic!=='boolean')fail('invalid-public-policy');
 if(!keys(source,['schema','blocks'])||source.schema!==1||!Array.isArray(source.blocks)||!source.blocks.length||source.blocks.length>500)return {status:'FAIL',issues:['invalid-source']};
 if(source.blocks[0]?.kind!=='name'||source.blocks.filter(b=>b?.kind==='name').length!==1)fail('invalid-name-block');
 const claims=new Map((Array.isArray(ledger.claims)?ledger.claims:[]).filter(obj).map(c=>[c.id,c]));
 const bindings=ledger.approvedBlocks;
 if(!Array.isArray(bindings)||bindings.length!==source.blocks.length)fail('binding-count');
 const used=new Set();
 let section='profile',project=null;
 for(let i=0;i<source.blocks.length;i++){
  const b=source.blocks[i],bind=Array.isArray(bindings)?bindings[i]:null;
  if(!keys(b,['kind','runs'])||!kinds.includes(b.kind)||!Array.isArray(b.runs)||!b.runs.length){fail('invalid-block');continue;}
  if(b.runs.some(r=>!keys(r,['text','bold','url'])||!text(r.text)||r.text.length>4000||('bold' in r&&typeof r.bold!=='boolean')||('url' in r&&!validURL(r.url)))){fail('invalid-run');continue;}
  if(!b.runs.map(r=>r.text).join('').trim())fail('blank-block');
  if(!keys(bind,['claimId','kind','projectId'])||bind.kind!==b.kind||typeof bind.claimId!=='string'){fail('invalid-binding');continue;}
  if('projectId' in bind&&(!text(bind.projectId)||b.kind!=='heading'||section!=='projects'))fail('invalid-project-binding');
  if(b.kind==='section'){
   section=headingMap[b.runs.map(r=>r.text).join('').trim().toLowerCase().replace(/:$/,'')]??null;
   project=null;
  }
  if(b.kind==='heading')project=section==='projects'?(bind.projectId??null):null;
  if(used.has(bind.claimId))fail('duplicate-binding');
  used.add(bind.claimId);
  const c=claims.get(bind.claimId);
  if(!c){fail('unknown-claim');continue;}
  if(c.approved!==true||c.status==='unknown'||!text(c.approvedText)||!Array.isArray(c.approvedLinks)){fail('missing-approval');continue;}
  const actualSection=['name','contact'].includes(b.kind)?'profile':section;
  if('section' in c&&c.section!==actualSection)fail('claim-section-placement');
  if('projectId' in c&&(actualSection!=='projects'||c.projectId!==project))fail('claim-project-placement');
  if('projectId' in bind&&c.projectId!==bind.projectId)fail('project-heading-approval');
  if(c.approvedText!==b.runs.map(r=>r.text).join(''))fail('wording-drift');
  const links=b.runs.filter(r=>'url' in r).map(r=>[r.text,r.url]);
  if(!equal(links,c.approvedLinks))fail('link-binding-drift');
 }
 if([...claims.keys()].some(id=>!used.has(id)))fail('unused-claim');
 return {status:errors.size?'FAIL':'PASS',issues:[...errors].sort(),blockCount:source.blocks.length,boundClaims:used.size,limitations:'Exact approved snapshot comparison only. Review the actual facts and approval provenance independently.'};
}
