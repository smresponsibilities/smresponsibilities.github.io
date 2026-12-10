// Narrow quantity notation triage: never approves claims or clears V17 review.
import {inspectMetricSemantics} from './metric_semantic.mjs';
import {inspectMetricText} from './metric_text.mjs';
const ones=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const tens=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function words(n){if(n<20)return ones[n];if(n<100)return tens[Math.floor(n/10)]+(n%10?' '+words(n%10):'');if(n<1000)return words(Math.floor(n/100))+' hundred'+(n%100?' '+words(n%100):'');return words(Math.floor(n/1000))+' thousand'+(n%1000?' '+words(n%1000):'');}
const dictionary=new Map();
for(let i=0;i<10000;i++){const w=words(i);dictionary.set(w,String(i));if(i>=100&&i%100)dictionary.set(w.replace(/(hundred|thousand) (?=[a-z]+$|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety) )/,'$1 and '),String(i));}
const word='(?:'+[...ones,...tens.filter(Boolean),'hundred','thousand'].join('|')+')';
const wordPattern=new RegExp('\\b'+word+'(?:(?:[ -]| and )'+word+')*\\b','gi');
const units=new Map();
for(const [dim,scale,names] of [
 ['length',1,['mm','millimeter','millimeters','millimetre','millimetres']],
 ['length',10,['cm','centimeter','centimeters','centimetre','centimetres']],
 ['length',1000,['meter','meters','metre','metres']],
 ['length',1000000,['km','kilometer','kilometers','kilometre','kilometres']],
 ['mass',1,['mg','milligram','milligrams']],['mass',1000,['gram','grams','g']],['mass',1000000,['kg','kilogram','kilograms']],
 ['duration',1,['ms','millisecond','milliseconds']],['duration',1000,['second','seconds','sec','secs']],
 ['duration',60000,['minute','minutes','min','mins']],['duration',3600000,['hour','hours','hr','hrs']]
])for(const name of names)units.set(name,{dim,scale:BigInt(scale)});
const unitPattern=[...units.keys()].sort((a,b)=>b.length-a.length).join('|');
const number='(?:0|[1-9]\\d{0,2}(?:,\\d{3})+|[1-9]\\d{0,14})(?:\\.\\d{1,12})?';
const tokenPattern=new RegExp('(?<![\\p{L}\\p{N}.,+\\-−])('+number+')(?:\\s+('+unitPattern+'))?(?![\\p{L}\\p{N}]|[.,]\\d)','gu');
function amount(raw,scale=1n){const [whole,frac='']=raw.replace(/,/g,'').split('.');let top=BigInt(whole+frac)*scale,den=10n**BigInt(frac.length);while(den>1n&&top%10n===0n){top/=10n;den/=10n;}return top+'/'+den;}
export function canonicalQuantity(text){
 if(typeof text!=='string'||/[\u0000-\u001f\u007f]/u.test(text.replace(/\s/gu,'')))return null;
 const base=text.normalize('NFC').replace(/\s+/gu,' ').trim();if(base.includes('⟦')||base.includes('⟧'))return null;
 let wordCount=0,count=0;
 const digits=base.replace(wordPattern,match=>{const v=dictionary.get(match.toLowerCase().replace(/-/g,' '));if(v===undefined)return match;wordCount++;return v;});
 const canonical=digits.replace(tokenPattern,(match,n,u)=>{count++;const x=u?units.get(u):null;return x?'⟦'+x.dim+':'+amount(n,x.scale)+'⟧':'⟦num:'+amount(n)+'⟧';});
 return {canonical,digits,count,wordCount};
}
export function inspectMetricQuantities(sites,evidence){
 const base=inspectMetricSemantics(sites,evidence);if(base.status==='NOT TESTED')return base;
 const byId=new Map(evidence.map(e=>[e.id,e]));
 const rows=base.rows.map((row,i)=>{
  const site=sites[i],a=canonicalQuantity(site.text);
  let priority=row.semantic,wordReview=false;
  if(row.state==='NOT APPLICABLE'&&a?.wordCount>0){wordReview=true;priority='UNRESOLVED';}
  const policy=wordReview?inspectMetricText([{...site,text:a.digits}],evidence).rows[0]:row;
  if(a?.count>0&&site.evidenceIds.length===1&&(policy?.code==='numeric-wording-review'||(wordReview&&policy?.state==='EXACT MATCH'))){
   const e=byId.get(site.evidenceIds[0]),raw=['snippet','quote'].filter(k=>typeof e[k]==='string'&&e[k].trim()),fields=raw.length?raw:['fact'],first=e[fields[0]];
   if(fields.every(k=>e[k].normalize('NFC').replace(/\s+/gu,' ').trim()===first.normalize('NFC').replace(/\s+/gu,' ').trim())){
    const b=canonicalQuantity(first);if(b?.count===a.count&&a.canonical===b.canonical)priority='QUANTITY NOTATION REVIEW';
   }
  }
  return {...row,priority,wordReview};
 });
 return {...base,rows,quantityCounts:{notation:rows.filter(r=>r.priority==='QUANTITY NOTATION REVIEW').length,unresolved:rows.filter(r=>r.priority==='UNRESOLVED').length,wordReview:rows.filter(r=>r.wordReview).length},quantityLimitations:'Only candidate quantity notation equivalence in otherwise identical wording. Unit meanings, count words, scope and context require manual confirmation. Every original review remains. No arithmetic, bounds, comparison or ratio inference; no approval.'};
}
