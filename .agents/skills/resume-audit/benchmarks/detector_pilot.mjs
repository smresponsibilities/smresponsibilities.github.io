// Narrow, identity-masked deterministic rule pilot; not whole-skill execution.
export function score(probes, anonymous){
 const rows=probes.map((p,i)=>({id:p.id,expected:p.expected,actual:anonymous[i]}));
 let tp=0,tn=0,fp=0,fn=0;
 for(const r of rows){if(r.expected){if(r.actual)tp++;else fn++;}else if(r.actual)fp++;else tn++;}
 return {tp,tn,fp,fn,precision:tp+fp?tp/(tp+fp):null,recall:tp+fn?tp/(tp+fn):null,accuracy:(tp+tn)/rows.length,rows};
}
export function mzupanAdapter(source){
 const start=source.indexOf('HARD = {'),end=source.indexOf('RIDERS =',start);
 if(start<0||end<0)throw Error('upstream rules missing');
 const patterns=[...source.slice(start,end).matchAll(/^\s*r"((?:\\.|[^"\\])+)":/gm)].map(m=>new RegExp('(?<![\\w-])(?:'+m[1]+')(?![\\w-])','i'));
 if(patterns.length<40)throw Error('upstream rule extraction incomplete');
 return {count:patterns.length,test:text=>patterns.some(p=>{const m=text.match(p);return Boolean(m)&&!(/^orchestrat/i.test(m[0])&&/container|kubernetes|workflow|k8s/i.test(text));})};
}
export function chasenAdapter(source){
 const start=source.indexOf('CORRUPTED_CHAR_RANGES ='),end=source.indexOf('DEMO_MARKER_RE',start);
 if(start<0||end<0)throw Error('corruption ranges missing');
 const ranges=[...source.slice(start,end).matchAll(/\((0x[\da-f]+), (0x[\da-f]+),/gi)].map(m=>[Number(m[1]),Number(m[2])]);
 const watermark=source.match(/DEMO_MARKER_RE = re\.compile\(r"([^"]+)"\)/);
 if(ranges.length!==3||!watermark)throw Error('upstream rules incomplete');
 const demo=new RegExp(watermark[1],'u');
 return text=>text.includes('\uFFFD')||[...text].some(c=>ranges.some(([a,b])=>c.codePointAt(0)>=a&&c.codePointAt(0)<=b))||text.includes('\u2212')||demo.test(text)||text.includes('</>');
}
export function pdfRuleAdapter(source){
 const match=source.match(/if re\.search\(r'([^']+)', text\):\s*\n\s*flags\.add\('placeholder-or-replacement-character'\)/);
 if(!match)throw Error('Local PDF quality rule missing');
 const rule=new RegExp(match[1]);
 return t=>rule.test(t.toLowerCase().replace(/\s+/g,' '));
}
export function pilot(fixtures,inspectWriting,pdfSource,mzSource,chSource){
 const ref=mzupanAdapter(mzSource), oursPDF=pdfRuleAdapter(pdfSource), refPDF=chasenAdapter(chSource);
 const vectors={writing:{Q:fixtures.writing.map(p=>ref.test(p.input)),R:fixtures.writing.map(p=>inspectWriting('- '+p.input).findings.some(f=>['promotional-language','vague-opener'].includes(f.code)))},textQuality:{Q:fixtures.textQuality.map(p=>oursPDF(p.input)),R:fixtures.textQuality.map(p=>refPDF(p.input))}};
 const results={};
 for(const track of Object.keys(vectors))results[track]=Object.fromEntries(Object.entries(vectors[track]).map(([id,pred])=>[id,score(fixtures[track],pred)]));
 return {results,reveal:{writing:{Q:'mzupan regex-table adapter',R:'local writing module'},textQuality:{Q:'local PDF regex adapter',R:'chasen extracted-text adapter'}},referencePatternCount:ref.count,limitations:'Same-session fixture authorship; tool identities withheld from scorer only. No independent model or full upstream CLI.'};
}
