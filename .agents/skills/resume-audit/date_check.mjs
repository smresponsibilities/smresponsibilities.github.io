// Date review for explicitly identified dates, not inference from arbitrary resume text.
const months=['january','february','march','april','may','june','july','august','september','october','november','december'];
function parse(s){
 const m=s.trim().match(/^(?:([a-z]+)\s+)?(\d{4})$/i);
 if(!m)return null;
 const y=Number(m[2]);if(y<1900||y>2199)return null;
 if(!m[1])return [y*12,y*12+11];
 const name=m[1].toLowerCase(),i=months.findIndex(v=>name===v||name===v.slice(0,3));
 return i<0?null:[y*12+i,y*12+i];
}
export function dateReview(input,kind,asOf){
 if(typeof asOf!=='string'||!/^\d{4}-(?:0[1-9]|1[0-2])$/.test(asOf)||typeof input!=='string'||!['point','range','planned'].includes(kind))return {status:'NOT TESTED',reason:'invalid-input'};
 const [year,month]=asOf.split('-').map(Number),now=year*12+month-1;
 if(year<1900||year>2199)return {status:'NOT TESTED',reason:'invalid-clock'};
 const parts=input.trim().split(/\s*[-–—]\s*/u);
 if(parts.length>2||(kind==='point'&&parts.length!==1)||(kind==='range'&&parts.length!==2))return {status:'REVIEW',reason:'date-shape'};
 const a=parse(parts[0]);
 if(!a)return {status:'REVIEW',reason:'date-syntax'};
 const ongoing=parts.length===2&&/^present$/i.test(parts[1]);
 if(ongoing&&kind!=='range')return {status:'REVIEW',reason:'planned-present'};
 const b=parts.length===1?a:ongoing?[now,now]:parse(parts[1]);
 if(!b)return {status:'REVIEW',reason:'date-syntax'};
 if(a[0]>b[1])return {status:'REVIEW',reason:'reversed-range'};
 if(kind!=='planned'&&(a[0]>now||b[0]>now))return {status:'REVIEW',reason:'future-date'};
 return {status:'OK',precision:a[0]!==a[1]||b[0]!==b[1]?'year-or-mixed':'month',limitations:'Chronology only; actual dates and planned status must be verified independently.'};
}
