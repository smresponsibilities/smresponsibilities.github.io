// Published-data evaluation adapter; no gold labels passed to validators.
export function parseCSV(s){
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<s.length;i++){const c=s[i];if(quoted){if(c==='"'&&s[i+1]==='"'){cell+='"';i++;}else if(c==='"')quoted=false;else cell+=c;}else if(c==='"'&&cell==='')quoted=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'){row.push(cell.replace(/\r$/,''));if(row.some(Boolean))rows.push(row);row=[];cell='';}else cell+=c;}
 if(quoted)throw Error('unclosed quote');if(cell||row.length){row.push(cell);rows.push(row);}
 const h=rows.shift();if(JSON.stringify(h)!==JSON.stringify(['problem-id','NLI Premise','NLI Hypothesis','Gold Label']))throw Error('unexpected schema');
 const seen=new Set(),out=[];for(const [i,r] of rows.entries()){if(r.length!==4)throw Error('bad row '+i);const [id,premise,hypothesis,raw]=r;const label=raw.trim().toLowerCase();if(!['entailment','contradiction','neutral'].includes(label)||!premise||!hypothesis)throw Error('bad label/text '+i+' '+label);const key=JSON.stringify([premise,hypothesis,label]);if(seen.has(key))continue;seen.add(key);out.push({row:i+2,id,premise,hypothesis,label});}return out;
}
export function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
export function split(r){return hash(r.premise)%4===0?'development':'heldout';}
export function adapt(r){return {site:{path:'bullet',text:r.hypothesis,evidenceIds:['F1']},evidence:[{id:'F1',fact:r.premise,confidence:'verified'}]};}
export function gradeMasked(labels,vectors){
 return vectors.map(v=>{if(v.flags.length!==labels.length||v.flags.some(x=>typeof x!=='boolean'))throw Error('invalid flags');let tp=0,tn=0,fp=0,fn=0;labels.forEach((y,i)=>{const p=v.flags[i];if(y&&p)tp++;else if(y)fn++;else if(p)fp++;else tn++;});return {opaque:v.opaque,total:labels.length,correct:tp+tn,tp,tn,fp,fn};});
}
