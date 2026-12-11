// Contextual English editorial cues, not semantic inference or permission to rewrite.
// A role's verified date status is supplied by the caller, never guessed from prose.
const forms = [
 ['build','builds','built'],['create','creates','created'],['develop','develops','developed'],
 ['design','designs','designed'],['implement','implements','implemented'],['reimplement','reimplements','reimplemented'],
 ['maintain','maintains','maintained'],['support','supports','supported'],['deploy','deploys','deployed'],
 ['lead','leads','led'],['co-lead','co-leads','co-led'],['manage','manages','managed'],
 ['mentor','mentors','mentored'],['write','writes','wrote'],['ship','ships','shipped'],
 ['close','closes','closed'],['observe','observes','observed'],['test','tests','tested'],
 ['validate','validates','validated'],['review','reviews','reviewed'],['document','documents','documented'],
 ['debug','debugs','debugged'],['fix','fixes','fixed'],['resolve','resolves','resolved'],
 ['reduce','reduces','reduced'],['improve','improves','improved'],['increase','increases','increased'],
 ['automate','automates','automated'],['migrate','migrates','migrated'],['integrate','integrates','integrated'],
 ['monitor','monitors','monitored'],['analyze','analyzes','analyzed'],['analyse','analyses','analysed'],
 ['coordinate','coordinates','coordinated'],['collaborate','collaborates','collaborated'],
 ['contribute','contributes','contributed'],['deliver','delivers','delivered'],['launch','launches','launched'],
 ['publish','publishes','published'],['prepare','prepares','prepared'],['conduct','conducts','conducted'],
 ['configure','configures','configured'],['optimize','optimizes','optimized'],['optimise','optimises','optimised'],
 ['process','processes','processed'],['handle','handles','handled'],['teach','teaches','taught'],
 ['train','trains','trained'],['complete','completes','completed'],['organize','organizes','organized'],
 ['organise','organises','organised'],['collect','collects','collected'],['evaluate','evaluates','evaluated'],
 ['audit','audits','audited'],['research','researches','researched'],['measure','measures','measured'],
 ['present','presents','presented'],['plan','plans','planned'],['assist','assists','assisted'],
 ['serve','serves','served'],['operate','operates','operated'],['found','founds','founded'],
];
const present=new Set(forms.flatMap(([base,third])=>[base,third]));
const past=new Set([...forms.map(row=>row[2]),'found']);
// Ambiguous invariant forms, unlisted words and non-English input abstain.
const opaqueId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const invalid=issue=>({status:'NOT TESTED',issues:[issue],rows:[]});
function opener(text){
 if(/[\p{Cc}\p{Cf}\p{Cs}]/u.test(text))return null;
 const t=text.trim().replace(/^(\*\*|__|\*|_)([A-Za-z]+(?:-[A-Za-z]+)?)\1(?=\s|$)/u,'$2');
 // Require a whole word; quoted examples, slash/colon labels and technical punctuation do not match.
 const word=t.match(/^([A-Za-z]+(?:-[A-Za-z]+)?)(?=\s|$)/u)?.[1].toLowerCase();
 return word&&(present.has(word)||past.has(word))?word:null;
}
export function inspectRoleWriting(roles){
 if(!Array.isArray(roles)||!roles.length||roles.length>200)return invalid('invalid-roles');
 const roleIds=new Set(),bulletIds=new Set(),rows=[];let count=0,units=0;
 for(const role of roles){
  if(!record(role)||!opaqueId(role.id)||roleIds.has(role.id)||!['ended','current','unknown'].includes(role.status)||!Array.isArray(role.bullets)||!role.bullets.length)return invalid('invalid-role');
  roleIds.add(role.id);let previous=null,run=0;
  for(const b of role.bullets){
   if(!record(b)||!opaqueId(b.id)||bulletIds.has(b.id)||typeof b.text!=='string'||!b.text.trim()||b.text.length>4096||/[\r\n\u0000-\u001f\u007f\u2028\u2029]/u.test(b.text))return invalid('invalid-bullet');
   bulletIds.add(b.id);count++;units+=b.text.length;
   if(count>2000||units>2_000_000)return invalid('input-too-large');
   const word=opener(b.text);
   run=word&&word===previous?run+1:word?1:0;previous=word;
   let tense='UNRESOLVED';
   if(role.status==='current')tense='NOT APPLICABLE';
   else if(role.status==='ended'&&word){
    if(present.has(word)&&!past.has(word))tense='REVIEW';
    else if(past.has(word)&&!present.has(word))tense='PAST';
   }
   rows.push({roleId:role.id,id:b.id,tense,repetitionCue:run===3});
  }
 }
 return {status:'REVIEW',rows,limitations:'Lexical English opener cues only. Role status must be verified separately. REVIEW asks for contextual inspection; PAST identifies a listed form, not a verified fact. UNRESOLVED is abstention, not approval. Three consecutive identical recognized openers in one role is a style cue, not a mandatory rewrite. Current roles may contain completed achievements. Preserve truthful ownership, terminology, chronology and existing independent evidence and safety checks.'};
}
