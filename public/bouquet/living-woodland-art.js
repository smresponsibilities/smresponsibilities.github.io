// Original hand-drawn vector studies, inspired by natural history plates, not traced.
// Fixed seeded pigment strokes and local SVG definitions; no images, filters or independent clocks.
const ink='#665448';
const p=(d,f='none',s='none',w=.65)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const l=(d,c=ink,w=.65)=>p(d,'none',c,w);
const e=(x,y,rx,ry,c,s='none',w=.5)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const g=(a,o=1)=>'<g opacity="'+o+'">'+a+'</g>';
const part=(name,origin,art)=>'<g data-woodland-part="'+name+'" data-origin="'+origin+'">'+art+'</g>';
const n=x=>Math.round(x*10)/10;
const palette={
 rabbit:['#ecd2ac','#ab805b','#634936'],cream:['#fff5de','#d8bd99','#8c7058'],pink:['#efc5b5','#c48a7a','#895c56'],
 red:['#f2bd78','#bd682f','#71371f'],darkRed:['#d29056','#925027','#4c3020'],white:['#fff6e1','#dfc8a1','#9b8063'],
 gray:['#d4c3a8','#94816a','#514238'],gold:['#f5dca4','#c29860','#886042'],black:['#a79a83','#6b5945','#382d26'],
 olive:['#d3c7a5','#9b9477','#615d4f'],rust:['#e9ac6b','#c87343','#895038'],fawn:['#f1d4ab','#bd9061','#78513c'],
 green:['#d6e6a0','#80a443','#3a6940'],belly:['#fff1c8','#d5d4a0','#8b9362'],duck:['#fff4bb','#e6b953','#ad7939']
};
function hash(i,s){let v=Math.imul(i+1,0x9e3779b1)^Math.imul(s+1,0x85ebca6b);v=Math.imul(v^(v>>>16),0x7feb352d);return ((v^(v>>>15))>>>0)/4294967296;}
function material(d,key,colors,flow='down',density=.20){
 const [hi,mid,lo]=palette[colors]||colors,id=key+'-p';
 const nums=(d.match(/-?(?:\d*\.?\d+)/g)||[]).map(Number),xs=nums.filter((_,i)=>i%2===0),ys=nums.filter((_,i)=>i%2);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),width=Math.max(1,x1-x0),height=Math.max(1,y1-y0);
 const blend=(a,b,t)=>'#'+[1,3,5].map(j=>Math.round(parseInt(a.slice(j,j+2),16)*(1-t)+parseInt(b.slice(j,j+2),16)*t).toString(16).padStart(2,'0')).join('');
 const base=blend(mid,hi,.34),lit=blend(mid,hi,.72),shadow=blend(mid,lo,.43);
 const skin=flow==='skin',feather=flow==='feather',tail=flow==='tail';
 const count=Math.min(180,Math.max(16,Math.ceil(width*height*density*.32)));
 let light='',dark='';
 for(let i=0;i<count;i++){
  const u=hash(i,1),v=hash(i,2),x=x0+width*u,y=y0+height*v;
  // Marks cluster around the edge and follow growth, not a noisy uniform surface.
  if(u>.21&&u<.79&&v>.20&&v<.76&&i%4!==0)continue;
  const angle=(tail?.48+u*1.9-v*.62:flow==='face'?.35+u*.85+v*.65:feather?.46+v*.75:skin?.24:1.1+u*.65-v*.25)+(hash(i,3)-.5)*.3;
  const len=(skin?1.3:tail?5.0:feather?3.5:2.7)*(.55+hash(i,4)*.75),dx=Math.cos(angle)*len,dy=Math.sin(angle)*len;
  const stroke='M'+n(x)+' '+n(y)+'q'+n(dx*.46-dy*.14)+' '+n(dy*.46+dx*.14)+' '+n(dx)+' '+n(dy);
  if(u+v*.3<.60)light+=stroke;else dark+=stroke;
 }
 // One broad value plane, not a separate specular ball for every limb.
 // Shadows follow a bent diagonal field and are clipped to the original contour.
 const shade='M'+n(x0+width*.62)+' '+n(y0-height*.1)+'Q'+n(x0+width*.84)+' '+n(y0+height*.42)+' '+n(x0+width*.54)+' '+n(y0+height*.71)+'Q'+n(x0+width*.29)+' '+n(y0+height*.97)+' '+n(x0-width*.1)+' '+n(y1+height*.07)+'L'+n(x1+width*.15)+' '+n(y1+height*.1)+'L'+n(x1+width*.15)+' '+n(y0-height*.1)+'Z';
 return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath><linearGradient id="'+id+'-g" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="'+blend(base,lit,.55)+'"/><stop offset=".55" stop-color="'+base+'"/><stop offset="1" stop-color="'+blend(base,shadow,.72)+'"/></linearGradient></defs>'+
 p(d,'url(#'+id+'-g)')+'<g clip-path="url(#'+id+')">'+g(p(shade,shadow),.11)+g(l(light,hi,.38),.67)+g(l(dark,lo,.33),.43)+'</g>';
}
const m=material;
// Almond eyelids, warm iris rim, directional catchlight. Avoid button-like eyes.
const eye=(x,y,r=4)=>{const q=r*.92;return p('M'+n(x-q*1.48)+' '+n(y+.15)+'q'+n(q*.87)+' '+n(-q*1.66)+' '+n(q*1.60)+' '+n(-q*1.18)+'q'+n(q*1.25)+' '+n(q*.22)+' '+n(q*1.36)+' '+n(q*1.23)+'q'+n(-q*.95)+' '+n(q*1.48)+' '+n(-q*2.15)+' '+n(q*.84)+'Z','#b49671','#765238',.45)+e(x,y,q*1.06,q*1.12,'#74502f')+e(x-.18,y-.1,q*.82,q*.93,'#231b18')+e(x-q*.32,y-q*.43,q*.30,q*.23,'#fff5df')+e(x+q*.26,y+q*.51,q*.15,q*.08,'#d19f63')+l('M'+n(x-q*1.35)+' '+n(y-.1)+'q'+n(q*1.04)+' '+n(-q*1.55)+' '+n(q*2.45)+' '+n(-q*.42),'#473225',.72);};
const whiskers=(x,y)=>g(l('M'+x+' '+y+'q-7 -5 -17 -5M'+x+' '+(y+1)+'q-9 -2 -19 1M'+x+' '+(y+2)+'q-8 3 -15 7M'+(x+1)+' '+(y+3)+'q-5 4 -9 9','#7e6a57',.4),.8);
const nose=(x,y)=>e(x,y,2.8,2.1,'#6b5148')+e(x-.7,y-.7,1.15,.5,'#c29a87');
const pawLines=(x,y)=>g(l('M'+x+' '+y+'q-1 2 0 3m3 -3q-1 2 0 3m3 -3q-1 2 0 3','#7c6250',.5),.8);

// Anatomical silhouettes authored independently of the old rounded assembly.
// All studies share a nominal foot plane at y=42; pivots sit inside overlapping
// proximal anatomy. Shapes are not traced from reference photographs.
const coat=(d,k,c,flow='down',density=.20)=>m(d,k,c,flow,density);
const mark=(d,c,w=.7,o=.7)=>g(l(d,c,w),o);
// A local compression region constrains the fur marks, without introducing a separately shaded thigh.
const compressedFur=(d,k,shadow,marks,w,o)=>{
 const id=k+'-compression';
 return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath></defs><g data-anatomy="compressed-fur" clip-path="url(#'+id+')">'+g(p(d,shadow),.24)+mark(marks,shadow,w,o)+'</g>';
};
const toe=(x,y,c='#80604b')=>mark('M'+x+' '+y+'q2 1 1 4m4 -4q2 1 1 3',c,.55,.8);
// Seated three-quarter rabbit; two visible front feet, paired muzzle planes
// and asymmetric ears distinguish this from the old lateral pose.
function rabbit(k,lop=false){
 const color=lop?'cream':'rabbit',under='white',far=lop?'rabbit':'gray';
 // Crouched lagomorph: high rump and a continuous arched back, compact neck,
 // elongated folded hind foot pointing forward under the haunch.
 const earF=lop?'M-25 -34Q-17 -53 -7 -44C6 -36 4 -18 -2 -4Q-11 8 -17 -1Q-19 -19 -25 -34Z':'M-25 -34C-25 -52 -23 -81 -14 -86C-4 -86 -7 -66 -11 -52L-16 -33Z';
 const earN=lop?'M-30 -39C-16 -47 -8 -34 -11 -14C-14 1 -19 16 -31 13Q-40 11 -37 -7L-35 -28Z':'M-34 -36C-45 -49 -55 -76 -48 -87C-41 -94 -29 -72 -25 -52L-23 -37Z';
 const body='M-42 -18C-32 -28 -23 -29 -12 -26C7 -38 33 -31 46 -12C57 1 58 15 52 23Q47 36 26 39Q11 41 -4 38Q-21 36 -32 28Q-43 21 -44 10Q-48 -1 -42 -18Z';
 return part('tail','46 18',coat('M43 13Q49 4 56 7Q65 11 60 21Q55 28 46 25Z',k+'tail',under,'tail'))+
 coat('M-23 9Q-16 9 -13 21L-17 34L-9 36Q-6 42 -22 42L-35 41Q-37 37 -30 33L-28 21Z',k+'farleg',far)+
 coat(body,k+'trunk',color,'down',.25)+mark('M-11 -22Q2 -29 15 -26M-4 -18Q10 -25 25 -19M5 -13Q19 -17 31 -10M14 -5Q26 -7 37 2','#e7c39b',.62,.58)+
 coat('M-44 -13Q-31 -14 -26 -3Q-22 11 -18 21L-22 31Q-35 27 -40 16Q-45 3 -44 -13Z',k+'throat',under)+
 // The haunch is part of the trunk silhouette; shade only the compressed fur above the folded foot.
 compressedFur('M8 11Q8 23 22 29Q35 32 45 22Q39 34 25 35Q13 34 8 26Q3 20 8 11Z',k+'hindfur','#a57955','M8 12Q6 21 13 27M15 29q7 4 15 3',.54,.32)+
 part('hindFeet','28 25',coat('M28 24Q38 24 40 33Q37 40 26 41L-3 42Q-12 41 -9 36Q-7 32 8 31L21 28Z',k+'hind',color)+toe(-7,36))+
 part('frontFeet','-29 12',coat('M-34 7Q-25 6 -24 15L-28 30Q-29 35 -22 36Q-18 40 -25 42L-39 42Q-44 40 -40 36L-36 28Z',k+'fore',color)+toe(-40,36))+
 part('head','-27 -16',
 part('ear','-22 -36',coat(earF,k+'earf',far)+coat(lop?'M-22 -36Q-12 -43 -8 -34Q-4 -20 -10 -7Q-14 -20 -22 -36Z':'M-21 -42Q-20 -71 -14 -79Q-10 -80 -14 -61L-18 -41Z',k+'earfi','pink'))+
 (!lop?part('ear','-30 -37',coat(earN,k+'earn',color)+coat('M-32 -44Q-44 -60 -46 -80Q-41 -83 -34 -67L-27 -45Z',k+'earni','pink')):'')+
 coat('M-48 -32Q-39 -44 -25 -43Q-14 -41 -12 -29Q-8 -15 -21 -7L-31 0Q-42 3 -49 -5L-61 -12Q-67 -16 -61 -21L-54 -25Z',k+'skull',color,'face')+
 coat('M-63 -16Q-55 -23 -47 -18Q-41 -13 -42 -9Q-48 -1 -59 -7L-65 -13Z',k+'muzzle',under,'face')+
 eye(-40,-29,3.1)+mark('M-46 -33Q-40 -37 -34 -34','#76523c',.9,.85)+
 part('nose','-62 -17',p('M-66 -19Q-61 -22 -58 -18L-62 -14Q-65 -15 -66 -19Z','#674840')+l('M-62 -14L-61 -10Q-55 -7 -51 -10','#8d6855',.7))+whiskers(-58,-13)+
 (lop?part('ear','-31 -38',coat(earN,k+'earn',color)+mark('M-29 -34Q-19 -23 -30 6','#98785d',1,.65)):''));
}

// Lop study: a coherent compact body and visibly heavy, asymmetric pendulous ears.
function lopRabbit(k){
 const fur='cream',shadow='#b69c79';
 return part('tail','43 22',coat('M40 15Q50 7 55 16Q58 26 49 30L42 28Z',k+'tail','white','tail',.14))+
 coat('M-34 13Q-20 9 -17 24L-20 34L-9 36Q-8 41 -21 42L-33 41Q-38 37 -34 13Z',k+'farfoot','rabbit')+
 coat('M-43 -12Q-30 -31 -12 -25Q3 -35 28 -24Q48 -13 49 9Q53 29 32 37Q12 43 -12 37L-29 32Q-43 24 -45 9Z',k+'body',fur,'down',.20)+mark('M-14 -22Q1 -28 15 -22M-8 -17Q8 -23 21 -15M3 -9Q17 -13 30 -4','#f4e5ca',.64,.67)+
 p('M-39 -6Q-32 5 -26 19L-28 29Q-40 22 -43 9Z','#efe1c7')+
 compressedFur('M7 12Q8 25 20 31Q33 35 43 24Q35 37 20 36Q9 34 6 24Q3 17 7 12Z',k+'hindfur',shadow,'M7 13Q5 24 13 29M16 31q7 4 15 2',.58,.42)+
 part('hindFeet','28 27',coat('M29 27Q39 29 39 35Q35 42 22 42L-4 42Q-10 40 -7 36Q0 32 15 33Z',k+'hind',fur)+toe(-5,37))+
 part('frontFeet','-32 15',coat('M-38 8Q-27 6 -26 16L-30 30Q-30 36 -23 37Q-21 42 -31 42L-44 41Q-46 37 -41 34L-40 22Z',k+'fore',fur)+toe(-41,36))+
 part('head','-30 -13',
 part('ear','-18 -36',coat('M-22 -38Q-8 -47 -1 -35Q5 -24 -1 -11Q-7 1 -14 -3Q-20 -13 -22 -38Z',k+'earf','rabbit')+coat('M-16 -37Q-5 -40 -6 -26Q-7 -13 -12 -9Q-16 -19 -16 -37Z',k+'earfin','pink'))+
 coat('M-53 -30Q-44 -44 -28 -43Q-13 -41 -11 -26Q-9 -13 -20 -6L-34 1Q-47 4 -55 -7L-64 -13Q-69 -18 -63 -23L-58 -25Z',k+'head',fur,'face',.15)+
 coat('M-65 -17Q-56 -23 -48 -17Q-44 -8 -52 -5Q-59 -5 -67 -13Z',k+'muzzle','white','face',.12)+
 mark('M-49 -33Q-43 -38 -36 -34','#8a6e58',.8,.7)+eye(-43,-28,3.55)+
 part('nose','-65 -17',p('M-70 -19Q-66 -22 -61 -18L-65 -14Q-68 -14 -70 -19Z','#66483c')+l('M-65 -14L-64 -10Q-60 -7 -55 -9','#896654',.75))+whiskers(-61,-13)+
 part('ear','-27 -38',coat('M-32 -40Q-18 -48 -10 -35Q-6 -25 -14 -12Q-18 -1 -23 8Q-31 16 -39 11Q-44 6 -39 -7L-34 -25Z',k+'earn',fur,'down',.14)+
 p('M-29 -36Q-18 -40 -16 -29Q-17 -17 -24 -5L-31 5Q-36 8 -35 0L-29 -14Z','#cda995')+mark('M-29 -37Q-19 -34 -23 -20L-32 2','#a17f69',1,.65)+mark('M-34 -32Q-31 -22 -37 -8M-31 -36Q-23 -35 -21 -27M-28 -30Q-23 -24 -27 -17','#fff1d8',.64,.68)));
}
function squirrel(k){
 const tail='M15 33C32 28 44 15 43 -2Q42 -13 36 -19L33 -19L34 -23Q22 -29 17 -39L14 -39L16 -44Q10 -54 17 -64L16 -68L22 -70Q26 -77 34 -77L36 -81L41 -79Q48 -83 53 -79L58 -81L60 -77Q70 -75 75 -64L79 -63L78 -58Q83 -52 80 -39L83 -36L79 -32Q80 -21 72 -11L73 -7L68 -7Q65 5 54 18Q41 33 22 39Z';
 const plumes=Array.from({length:76},(_,i)=>{const t=hash(i,71),u=hash(i,72),x=23+46*t,y=-70+100*u;const dx=4+6*hash(i,73),dy=-3-5*hash(i,74);return 'M'+n(x)+' '+n(y)+'q'+n(dx*.64)+' '+n(dy*.18)+' '+n(dx)+' '+n(dy);});
 return part('tail','20 30',coat(tail,k+'brush','red','tail',.33)+
 '<g clip-path="url(#'+k+'brush-p)">'+g(l(plumes.join(''),'#8d4e2c',.35),.28)+g(l(plumes.filter((_,i)=>i%3===0).join(''),'#f5c28c',.66),.48)+'</g>')+
 coat('M-27 -26Q-10 -33 5 -23Q16 -16 22 -3Q34 10 29 24Q24 40 4 40Q-16 43 -25 31Q-35 18 -32 1Z',k+'trunk','red','down',.18)+
 p('M-29 -19Q-18 -17 -11 -4Q-5 9 -9 22L-5 33Q-19 41 -28 29Q-34 16 -33 1Z','#f4dfbb')+
 coat('M8 -1Q24 -7 29 12Q32 25 18 32L5 31Q-1 23 1 11Z',k+'thigh','red','tail',.16)+
 mark('M8 1Q-1 13 4 25Q7 32 16 32','#8d4f2f',1,.7)+
 coat('M18 27Q27 30 25 36Q21 42 4 42L-15 41Q-21 39 -17 35Q-11 31 1 33Z',k+'nearfoot','red')+
 coat('M-21 27Q-9 28 -7 35Q-6 40 -17 42L-38 41Q-44 38 -36 34Z',k+'farfoot','darkRed')+
 l('M-34 36l3 4m3 -5l3 4M-14 36l3 4m4 -4l3 4m4 -4l2 3','#754931',.7)+
 part('head','-19 -23',
 part('ear','-3 -42',coat('M-9 -42Q-12 -53 -6 -61L-4 -67L0 -59L3 -64Q12 -53 6 -41Z',k+'earfar','darkRed')+p('M-5 -45Q-7 -55 -2 -56Q5 -54 3 -45Z','#d5a08a'))+
 part('ear','-28 -45',coat('M-33 -43Q-37 -55 -33 -66L-30 -62L-28 -72L-24 -65L-20 -69Q-14 -54 -22 -43Z',k+'earnear','red')+p('M-30 -47Q-33 -59 -28 -61Q-22 -56 -24 -47Z','#e1af95'))+
 coat('M-41 -40Q-29 -52 -15 -48Q-4 -46 1 -34Q6 -23 -5 -15Q-13 -9 -24 -11L-34 -13L-49 -23Q-53 -27 -49 -32Z',k+'skull','red','face',.18)+
 p('M-48 -28Q-38 -34 -29 -25L-22 -15Q-29 -10 -39 -16L-51 -24Z','#f7e5c6')+
 p('M-39 -40Q-30 -48 -21 -44Q-15 -40 -18 -35L-27 -38L-34 -35Z','#d79b61')+
 eye(-34,-37,3.7)+mark('M-41 -36Q-36 -44 -28 -40','#77482e',.8,.9)+nose(-50,-27)+whiskers(-47,-23))+
 part('paw','-17 -13',
 coat('M-24 -18Q-15 -20 -10 -12L-15 -2Q-21 3 -28 -1L-38 -7Q-40 -12 -35 -13L-26 -7Z',k+'fararm','red')+
 coat('M-43 -10Q-37 -17 -28 -12Q-19 -5 -24 7Q-28 14 -35 11Q-42 5 -43 -10Z',k+'nut','gold','down',.13)+
 p('M-45 -9Q-41 -19 -31 -16L-25 -10Q-34 -3 -45 -9Z','#755030')+
 l('M-42 -11l5 -4m-1 6l5 -5m0 5l4 -3M-35 -15Q-35 -20 -31 -21','#d0a469',.8)+
 coat('M-8 -6Q1 -1 -4 8L-16 13L-27 10Q-33 8 -33 3Q-31 -1 -26 1L-16 3Z',k+'neararm','red')+
 l('M-35 -12l4 4m-2 -5l5 4M-32 3l5 3m-4 -6l5 3','#744830',.75));
}
function studySurface(d,key,colors,detail='',outline='none'){
 const id=key+'-study', [light,mid,shade]=colors;
 return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath><radialGradient id="'+id+'-g" cx=".24" cy=".15" r="1.12"><stop stop-color="'+light+'"/><stop offset=".56" stop-color="'+mid+'"/><stop offset="1" stop-color="'+shade+'"/></radialGradient></defs>'+
 p(d,'url(#'+id+'-g)',outline,.58)+'<g clip-path="url(#'+id+')">'+detail+'</g>';
}
const studyEye=(x,y,r=3)=>e(x,y,r*1.06,r*1.14,'#392923')+e(x-.25,y-.1,r*.81,r*.91,'#211a18')+e(x-r*.28,y-r*.34,r*.26,r*.26,'#fff5df');
const fineFur=(d,light='#e8c59c',dark='#8b6243')=>g(l(d,light,.60),.75)+g(l(d,dark,.22),.45);
// Actual visible toe seams, from the distal joint toward the forward tip.
// Left-facing studies use negative x, not a mirrored whole animal.
const digitAxis=(x,y,tx,ty,color,width=.62)=>l('M'+n(x)+' '+n(y)+'L'+n(tx)+' '+n(ty),color,width).replace('<path ','<path data-foot-axis="forward" ');
const forwardClaws=(x,y,color)=>Array.from({length:3},(_,i)=>digitAxis(x+i*1.3,y+i*1.15,x-4.2+i*1.15,y+1.5+i*1.05,color,.58)).join('');
function hedgehog(k){
 // Low foraging profile: dorsal mantle tapers into the forehead, small ear
 // visible at its boundary; the face is a continuation of the underbody.
 const base='M-77 16Q-75 11 -65 9L-57 4Q-47 -7 -35 -9Q-17 -21 8 -18Q37 -21 51 -3Q66 13 57 26Q48 37 24 36L0 32Q-18 36 -34 29Q-48 26 -59 21L-74 20Z';
 const mantle='M-44 -5Q-38 -13 -30 -17L-32 -22L-23 -20L-22 -26L-13 -24L-9 -31L-1 -28L5 -34L12 -30L19 -35L24 -30L33 -32L37 -26L44 -27L48 -20L54 -19L56 -12L62 -10L62 -3L68 0L64 7L69 11L64 16L66 23L59 25L58 30Q41 37 20 31Q-4 36 -24 26L-34 19Q-37 7 -44 -5Z';
 // Seeded, non-grid banded spines. Each visible shaft grows backwards
 // from its base, with length/pitch varying with the position on the curved back.
 let shafts='',lightTips='',darkRoots='';
 for(let i=0;i<390;i++){
  const u=hash(i,19),v=hash(i,20),x=-40+107*u,y=-34+68*v;
  const ang=-.53+.87*v+.22*Math.sin(u*3.1)+(hash(i,21)-.5)*.62;
  const length=5.5+hash(i,22)*8.2,dx=Math.cos(ang)*length,dy=Math.sin(ang)*length;
  const nx=-Math.sin(ang)*(0.62+hash(i,23)*.6),ny=Math.cos(ang)*(0.62+hash(i,23)*.6);
  const q=(a,b)=>n(a)+' '+n(b);
  shafts+='M'+q(x-nx,y-ny)+'Q'+q(x+dx*.43-nx*.55,y+dy*.43-ny*.55)+' '+q(x+dx,y+dy)+'Q'+q(x+dx*.48+nx*.58,y+dy*.48+ny*.58)+' '+q(x+nx,y+ny)+'Z';
  lightTips+='M'+q(x+dx*.70-nx*.32,y+dy*.70-ny*.32)+'L'+q(x+dx,y+dy)+'L'+q(x+dx*.60+nx*.36,y+dy*.60+ny*.36)+'Z';
  darkRoots+='M'+q(x,y)+'L'+q(x+dx*.45,y+dy*.45);
 }
 const quills='<g data-anatomy="banded-spines">'+p(shafts,'#9e8565','#49372a',.24)+p(lightTips,'#e7d5aa')+g(l(darkRoots,'#392b23',.7),.86)+'</g>';
 return part('feet','-28 26',studySurface('M-32 22Q-25 19 -22 27L-24 34Q-22 39 -27 41L-38 42Q-44 41 -44 38Q-43 35 -35 34L-34 29Z',k+'fore',['#bba28b','#987c65','#66503f'],forwardClaws(-37,36,'#5a4638')))+
 part('feet','37 27',studySurface('M32 24Q42 22 45 30L43 37Q43 41 38 42L25 42Q19 40 22 36L32 33Z',k+'hind',['#ae9479','#91775e','#604b3b'],forwardClaws(29,36,'#574638')))+
 studySurface(base,k+'body',['#e0c8a0','#bfa481','#927452'],
 p('M-75 17Q-50 14 -34 23Q-16 28 2 25Q27 31 48 22L55 26Q37 36 12 32Q-12 35 -31 27L-55 21Z','#e5cda9')+
 fineFur('M-61 12q8 -4 14 -3M-51 14q6 -5 14 -5M-47 19q9 -2 17 1M-30 25q9 1 15 3M-17 27q12 2 20 2M13 29q13 1 21 -2'))+
 studySurface(mantle,k+'mantle',['#9e8b70','#6b5542','#45382b'],quills,'#69533f')+
 // Soft forehead merges into the pointed, dark muzzle; no attached circular cheek.
 p('M-70 13Q-62 9 -56 10Q-50 4 -42 4Q-38 8 -42 15Q-48 21 -59 20L-75 19Z','#957253')+
 p('M-66 16Q-59 14 -55 16Q-50 18 -47 21L-59 21L-73 19Z','#d4b893')+
 studySurface('M-39 -4Q-45 -12 -51 -6Q-54 1 -47 5Q-41 4 -39 -4Z',k+'ear',['#ac9279','#94755b','#735741'],p('M-45 -5Q-50 -8 -50 -3Q-49 0 -45 1Z','#775c50'))+
 studyEye(-53,7,2.85)+l('M-57 4Q-53 1 -49 5','#67503e',.8)+
 part('nose','-76 16',p('M-79 14Q-76 11 -73 14Q-70 17 -74 19Q-78 20 -79 14Z','#382b25')+e(-76.9,13.8,1.1,.65,'#b9a392'))+
 l('M-68 19Q-60 22 -55 20','#7c5940',.55)+g(l('M-73 17q-8 -2 -13 -1M-72 18q-8 1 -12 4M-72 20q-5 3 -8 7','#6a5747',.48),.9);
}
function dormouse(k){
 // Climbing-adapted hazel dormouse: shorter rounded skull, large black eye,
 // golden back, cream belly and a long furry tail with tapered terminal brush.
 const tail='M23 15C42 13 51 1 65 -6C77 -13 91 -8 92 7Q94 15 87 25L90 25L84 28Q73 39 55 38Q65 34 72 25Q82 13 77 7Q74 4 65 10Q43 25 28 23Z';
 const body='M-37 -5Q-29 -21 -10 -27Q14 -36 34 -21Q51 -9 45 12Q42 26 29 33Q15 40 -4 32L-17 30Q-34 26 -39 14Z';
 return part('tail','28 16',studySurface(tail,k+'tail',['#c69a5d','#b3854a','#88613e'],
 p('M26 15Q45 11 65 -3Q82 -11 88 3Q89 10 85 16Q85 1 77 1Q69 0 60 7Q45 20 27 21Z','#d8ae71')+
 fineFur('M34 17Q49 12 64 2M49 15Q65 5 74 1M73 3Q85 1 85 13M84 15Q80 30 67 35','#e8c590','#88603a')))+
 studySurface('M17 21Q29 17 34 27L29 34Q31 38 27 40L14 42Q8 41 9 38Q10 35 18 33Z',k+'farhind',['#b98950','#996a3d','#7d5533'],p('M18 33Q10 35 9 38Q8 41 14 42L23 40L22 36Z','#cb9c84')+forwardClaws(15,36,'#8e6756'))+
 studySurface(body,k+'body',['#dfbd7f','#c99755','#9d693b'],
 p('M-34 6Q-21 7 -9 19Q7 31 29 27L38 19Q32 36 10 36Q-5 34 -21 27Q-34 20 -34 6Z','#f7e8cb')+
 fineFur('M-25 -14q12 -10 25 -10M-10 -24q15 -4 27 0M12 -21q15 4 22 13M24 -11q12 7 16 17M-15 -10q9 -5 21 -3M-3 -2q9 -5 19 0M11 9q11 -1 20 4M18 20q10 2 13 -2','#efd3a2','#a37442'))+
 studySurface('M17 2Q35 -2 42 15Q46 26 34 32L30 35Q34 39 29 42L11 42Q4 41 6 37Q8 34 19 33L20 29Q12 16 17 2Z',k+'nearhind',['#d7ae6a','#c49250','#aa753f'],
 p('M19 33Q8 34 6 37Q4 41 11 42L22 41L25 38Z','#d6aa91')+l('M22 11Q18 19 23 27','#8c603b',.65)+forwardClaws(13,36,'#8c603b'))+
 studySurface('M-18 14Q-7 15 -12 27L-17 34Q-15 39 -19 41L-32 42Q-38 41 -37 37Q-35 34 -25 33L-23 20Z',k+'farfore',['#ba8d59','#a2774b','#805d42'],p('M-25 33Q-35 34 -37 37Q-38 41 -32 42L-23 41L-22 36Z','#d0a38b')+forwardClaws(-31,36,'#916d58'))+
 part('paw','-28 11',studySurface('M-33 6Q-24 5 -21 14L-25 26L-30 32Q-27 36 -31 40L-44 42Q-52 42 -53 38Q-52 34 -43 32L-38 25Z',k+'nearfore',['#d8ad70','#c49357','#a57646'],
 p('M-43 32Q-52 34 -53 38Q-52 42 -44 42L-35 40L-34 35Z','#ddaf96')+forwardClaws(-45,36,'#966d56')))+
 part('head','-30 -6',
 studySurface('M-43 -21Q-45 -34 -35 -36Q-25 -35 -24 -23Z',k+'farear',['#b68e60','#a5784d','#795438'],p('M-37 -31Q-30 -34 -28 -25L-34 -25Z','#b48878'))+
 studySurface('M-55 -23C-46 -34 -33 -35 -24 -29Q-11 -23 -13 -9Q-13 4 -25 12C-38 20 -54 14 -61 8Q-69 2 -67 -3Q-65 -10 -60 -15Z',k+'head',['#dfb976','#c99858','#a57643'],
 p('M-69 -2Q-63 -10 -53 -4Q-43 0 -43 10Q-53 14 -64 6L-71 3Z','#f4e6ca')+
 fineFur('M-54 -21q7 -6 14 -5M-48 -12q8 -6 15 -5M-35 -24q8 -3 14 2M-37 3q9 1 16 -3M-30 9q6 -2 9 -5','#efd5a6','#a57240'))+
 studySurface('M-26 -25Q-30 -36 -21 -41Q-10 -45 -5 -35Q-1 -23 -12 -20Q-20 -19 -26 -25Z',k+'nearear',['#cda069','#b6844c','#9c6b43'],
 p('M-22 -27Q-25 -34 -18 -38Q-10 -40 -8 -33Q-5 -26 -12 -24Q-17 -23 -22 -27Z','#c69c86')+l('M-22 -29Q-23 -36 -17 -37','#8e6b56',.8))+
 '<g data-anatomy="large-dark-eye">'+studyEye(-46,-17,6.2)+'</g>'+
 l('M-53 -20Q-46 -25 -40 -21','#875c39',.58)+p('M-72 -4Q-69 -7 -66 -4Q-65 -1 -68 1Q-72 1 -72 -4Z','#775347')+
 l('M-69 1Q-65 7 -58 5','#886043',.55)+g(l('M-64 -1Q-75 -9 -88 -9M-63 1Q-76 -3 -89 0M-63 3Q-76 5 -85 10M-61 5Q-70 11 -74 16','#8b765e',.48),.95));
}
function robin(k){
 let flight='',coverts='';
 for(let i=0;i<7;i++){const x=5+i*4,y=-4+i*2.3,tx=48+i*2,ty=11+i*2.7;
 flight+=p('M'+n(x)+' '+n(y)+'Q'+n(x+15)+' '+n(y-1)+' '+n(tx)+' '+n(ty)+'Q'+n(tx+2)+' '+n(ty+4)+' '+n(tx-4)+' '+n(ty+5)+'Q'+n(x+16)+' '+n(y+14)+' '+n(x-2)+' '+n(y+6)+'Z',['#86785c','#75694f','#95876a'][i%3],'#574c3a',.52)+
 mark('M'+n(x+4)+' '+n(y+3)+'Q'+n(x+18)+' '+n(y+6)+' '+n(tx-2)+' '+n(ty+2),'#c2af8c',.65,.82);}
 for(let row=0;row<3;row++)for(let i=0;i<5-row;i++){const x=-8+i*6+row*4,y=-20+row*7+i*1.2;coverts+=p('M'+n(x)+' '+n(y)+'q5 -2 11 4q-3 5 -8 3q-3 -1 -3 -7Z',row%2?'#ad9d7a':'#b9a98a','#86765a',.4)+mark('M'+n(x+1)+' '+n(y+1)+'q4 2 7 4','#d1c09c',.52,.8);}
 return part('tail','29 6',coat('M26 1L74 3Q79 5 76 9L72 12L77 15L72 19L66 20L29 14Z',k+'tail','olive','feather',.17)+mark('M30 6L75 8M32 9L72 14M34 13L68 18','#d0bd95',.7,.8))+
 part('feet','-11 20',l('M-11 20L-8 28L-13 35L-24 39M-13 35L-5 39M-13 35L-13 42','#785e48',1.55)+mark('M-10 27L-7 28M-15 35L-13 36','#d5b18b',.7))+
 part('feet','7 21',l('M7 21L10 29L5 37L-4 41M5 37L16 40M5 37L6 43','#785e48',1.55)+mark('M8 27L11 29','#d5b18b',.7))+
 coat('M-46 -17Q-39 -32 -22 -35Q-7 -37 8 -28Q23 -21 39 -9L49 2L56 9Q38 23 18 30Q-2 40 -24 32Q-45 23 -49 7Q-53 -6 -46 -17Z',k+'trunk','olive','feather',.16)+
 coat('M-47 7Q-39 18 -27 23Q-12 33 11 31Q31 27 46 18Q29 36 7 37Q-13 39 -31 29Q-43 21 -47 7Z',k+'belly','cream','feather',.13)+
 // Gray fringe of plumage around continuous orange breast; no perfect badge.
 p('M-47 -24Q-36 -37 -20 -32Q-11 -29 -8 -18Q-4 -8 -5 2Q-7 15 -19 24L-16 28Q-34 27 -42 16Q-51 3 -47 -24Z','#a49b83')+
 coat('M-47 -20Q-38 -35 -25 -31Q-14 -26 -13 -16L-9 -10L-12 -3L-10 4L-16 12L-14 16L-23 23Q-35 23 -43 13Q-51 0 -47 -20Z',k+'breast','rust','feather',.25)+
 mark('M-44 7q4 9 11 12M-42 -3q3 8 8 10M-31 12q4 3 7 4','#9d5131',.8,.72)+
 part('wing','8 -10',coat('M-12 -22Q3 -31 23 -21Q39 -11 51 3L57 9Q49 20 35 22Q15 24 1 12Q-13 1 -12 -22Z',k+'wing','olive','feather',.19)+flight+coverts+
 mark('M-8 -20Q8 -25 21 -17','#d7c6a6',.8,.75))+
 part('head','-28 -16',
 coat('M-49 -28Q-42 -46 -24 -47Q-7 -47 5 -34L11 -25Q5 -19 -6 -17L-17 -13Q-33 -9 -45 -18Z',k+'head','olive','feather',.16)+
 p('M-49 -28Q-41 -39 -31 -34Q-22 -27 -19 -20L-13 -15Q-25 -9 -39 -15L-46 -20Z','#a49b83')+
 coat('M-49 -28Q-41 -37 -33 -33L-26 -26L-23 -20L-18 -15Q-31 -11 -43 -19Z',k+'mask','rust','feather',.14)+
 p('M-48 -26L-68 -20L-48 -17L-42 -21Z','#504033','#332c25',.52)+mark('M-66 -20L-47 -22','#d0b48a',.7,.9)+
 eye(-37,-31,3.6)+mark('M-42 -35Q-37 -39 -31 -34','#6c5942',.75,.86));
}
function fawn(k){
 const hoof=(x,y)=>p('M'+n(x+5)+' '+n(y-.4)+'L'+n(x+6)+' '+n(y+4.6)+'Q'+n(x+1)+' '+n(y+6)+' '+n(x-4)+' '+n(y+5.6)+'L'+n(x-2)+' '+n(y+2)+'Z','#473529','#31251f',.4)+digitAxis(x+3,y+1,x-1,y+4.5,'#a38a70',.6);
 const limb=(id,d,origin,color,hx,hy)=>part('feet',origin,coat(d,k+id,color,'down',.15)+hoof(hx,hy));
 return limb('farfore','M-23 -20Q-17 -23 -14 -16L-16 3L-10 18L-7 35L-12 37L-15 21L-22 7Z','-19 -17','gray',-12,36)+
 limb('farhind','M31 -26Q44 -24 41 -13Q37 -4 31 3L44 15L49 34L44 36L39 19L25 6Q22 -7 31 -26Z','34 -20','gray',44,35)+
 part('tail','47 -31',coat('M42 -37Q53 -43 59 -35Q57 -26 47 -24Z',k+'tail','fawn')+p('M47 -36Q55 -40 57 -35L50 -29Z','#f6e5c9'))+
 coat('M-40 -52Q-37 -64 -32 -71Q-25 -76 -19 -68Q-16 -60 -23 -48L-24 -39Q-8 -46 9 -44Q29 -47 45 -39Q59 -31 55 -17Q53 -8 43 -5Q31 0 16 -7Q-2 -5 -13 -10Q-25 -5 -34 -13Q-43 -20 -45 -35Z',k+'trunk','fawn','down',.20)+
 p('M-38 -65Q-33 -69 -30 -64Q-26 -55 -29 -45L-33 -33Q-34 -21 -25 -12Q-37 -12 -40 -24Q-46 -40 -38 -65Z','#f7e5c7')+
 p('M-22 -38Q-7 -46 10 -42Q31 -45 45 -37Q51 -33 53 -27Q37 -35 20 -32L0 -34L-22 -29Z','#ad7449')+
 p('M-25 -12Q-10 -10 7 -14Q26 -13 39 -9L33 -6Q22 -4 12 -8Q-8 -3 -25 -12Z','#f4e2c4')+
 Array.from({length:18},(_,i)=>{const row=Math.floor(i/6),x=-19+i%6*11+row*2.5,y=-36+row*9+2.0*Math.sin(i*.8);return p('M'+n(x-2)+' '+n(y)+'q.4 -2.5 3.1 -1.9q2.3 1.3 .6 3.2q-2.3 1.5 -3.7 -1.3Z','#fcebcf');}).join('')+
 limb('nearfore','M-38 -34C-32 -42 -23 -33 -24 -22C-25 -12 -30 -2 -31 5Q-31 10 -34 14C-36 21 -34 29 -34 34L-39 36Q-41 26 -40 15C-40 7 -37 0 -37 -8Q-41 -20 -38 -34Z','-31 -23','fawn',-39,36)+
 limb('nearhind','M31 -39C42 -43 51 -32 48 -20C46 -9 36 -2 33 4Q32 10 38 15Q36 22 30 26L27 35L22 36Q22 29 24 24Q28 18 31 15C27 10 20 6 20 -2C20 -15 26 -29 31 -39Z','37 -24','fawn',22,36)+
 mark('M-28 -17Q-29 -8 -32 -1M28 -13Q26 -5 29 2','#9e6c46',.56,.32)+
 part('head','-31 -65',
 part('ear','-34 -72',coat('M-37 -70Q-46 -87 -60 -87Q-66 -82 -54 -72L-40 -65Z',k+'earfar','gray')+coat('M-41 -72Q-49 -83 -58 -83Q-54 -77 -44 -71Z',k+'earfarin','pink'))+
 part('ear','-13 -71',coat('M-17 -71Q-7 -94 10 -94Q18 -91 10 -80Q1 -70 -13 -64Z',k+'earnear','fawn')+coat('M-12 -74Q-5 -89 8 -89Q6 -81 -7 -73Z',k+'earnearin','pink'))+
 coat('M-48 -73Q-39 -82 -25 -79Q-15 -77 -13 -67Q-13 -57 -23 -51L-35 -50Q-47 -54 -53 -59L-66 -63Q-70 -67 -64 -71L-56 -71Z',k+'head','fawn','face',.18)+
 coat('M-64 -68Q-54 -73 -46 -65L-39 -57Q-45 -52 -54 -58L-66 -63Z',k+'muzzle','cream','face',.12)+
 p('M-66 -68Q-70 -68 -69 -65L-65 -62L-60 -65L-62 -69Z','#49372e')+
 mark('M-65 -62Q-59 -59 -53 -61','#94654a',.75,.87)+
 p('M-48 -74Q-40 -78 -32 -75L-29 -70Q-36 -73 -43 -69Z','#b17c52')+
 eye(-43,-70,3.65)+mark('M-49 -73Q-43 -78 -37 -73','#714b33',.85,.9));
}
function fox(k){
 // Sleeping fox curled into a compact comma: head lowered diagonally into
 // the wrapped brush. The back forms a single arch and the tail tip supports
 // the muzzle, rather than the old head and tail colliding at the outer edge.
 const body='M-62 5Q-72 -17 -52 -37Q-33 -56 -7 -53Q20 -54 37 -39Q55 -24 58 -3Q63 20 43 34Q21 45 -7 39Q-40 38 -62 5Z';
 const brush='M-52 -5Q-69 1 -65 19Q-57 40 -29 46Q5 55 37 44Q55 37 66 20Q73 8 65 6Q58 3 50 12Q34 27 16 30Q-2 34 -20 26Q-36 18 -40 2Z';
 return studySurface(body,k+'body',['#d99551','#c47238','#98512d'],
 p('M-60 -12Q-49 -37 -23 -45Q-4 -52 13 -46Q-13 -45 -28 -29Q-39 -13 -37 2Q-46 2 -55 -3Z','#e3a25e')+
 p('M-20 -30Q0 -40 20 -30Q40 -21 42 0Q42 17 30 22Q18 27 4 19Q-8 12 -11 -1Z','#b36032')+
 fineFur('M-55 -14Q-48 -32 -30 -39M-51 -4Q-45 -20 -31 -27M-40 -6Q-34 -20 -22 -25M-22 -35Q-6 -43 9 -40M7 -34Q24 -32 34 -18M13 -23Q27 -20 31 -9M21 -12Q31 -6 30 6M12 7Q23 16 35 10M-61 -2Q-59 -15 -48 -23M-48 -28Q-41 -38 -28 -44M-17 -47Q-5 -50 5 -47M17 -42Q30 -36 37 -25M39 -17Q47 -7 47 4','#f0bb79','#99502d'))+
 studySurface('M-10 10Q1 3 13 9Q20 15 15 23L2 29L-17 26Q-22 21 -10 10Z',k+'chest',['#f5e7ce','#eed9b9','#d4b18a'],
 fineFur('M-12 18q8 -5 16 -4M-9 23q10 -5 18 -4','#fff4df','#b88b63'))+
 studySurface('M7 23Q13 18 20 20Q27 23 25 27L18 30L7 30Q1 27 7 23Z',k+'paws',['#76503b','#55392d','#382c25'],p('M9 27Q15 24 22 26L18 30L7 30Z','#50362c'))+
 part('tail','-51 1',studySurface(brush,k+'brush',['#d98f4d','#c06b34','#94502d'],
 p('M-60 5Q-60 27 -32 38Q0 50 32 38Q47 33 55 20Q39 33 20 36Q-5 42 -27 31Q-43 24 -47 10Z','#da9855')+
 p('M-59 25Q-39 43 -8 47Q24 50 44 36Q18 45 -7 41Q-39 36 -54 20Z','#a85c32')+
 '<g data-anatomy="cream-tail-tip">'+p('M39 23Q51 16 58 8Q63 2 67 7Q75 13 65 25Q57 36 40 43L43 37L36 39L39 33L32 36L35 29L30 30Z','#f6e6cc')+'</g>'+
 fineFur('M-56 7Q-56 23 -39 31M-48 18Q-41 31 -24 35M-36 23Q-27 34 -10 37M-20 29Q-3 39 12 37M0 34Q17 40 31 32M24 32Q42 28 51 17M44 29Q58 20 64 12','#f5c58b','#8f492d')))+
 // Forehead and tapered muzzle now overlap the white brush tip; eyes shut
 // in a gentle curve and ears have asymmetrical perspective.
 part('head','28 -10',
 part('ear','9 -27',studySurface('M4 -24Q-3 -41 1 -52Q6 -54 15 -43L24 -28Z',k+'farear',['#c1824c','#9a5e36','#64402f'],
 p('M1 -52Q-1 -46 1 -40L9 -44Z','#493329')+p('M5 -43Q13 -40 18 -29L9 -31Z','#c89781')))+
 part('ear','34 -29',studySurface('M26 -28Q32 -46 46 -54Q51 -49 47 -36L40 -23Z',k+'nearear',['#e0a060','#be713d','#8b4c2b'],
 p('M46 -54Q52 -51 48 -42L41 -45Z','#4d342a')+p('M34 -30Q39 -43 45 -48L43 -33L39 -27Z','#cfa28e')+l('M35 -33Q40 -43 44 -46','#8e5e45',.9)))+
 studySurface('M3 -28Q16 -40 31 -34Q45 -30 49 -15Q52 -5 45 3L37 11L29 24Q25 29 20 25L20 17L10 10Q0 3 -1 -9Q-2 -21 3 -28Z',k+'head',['#e4a361','#cf803f','#a55b30'],
 p('M3 -15Q11 -20 20 -12Q24 -7 23 1L17 9L22 18L29 24Q25 29 20 25L13 15L5 10Q0 5 0 -7Z','#f7e6ca')+
 p('M44 -12Q33 -12 29 -2L26 8L21 17L29 24L37 11L45 3Q50 -6 44 -12Z','#f6e4c7')+
 p('M9 -27Q18 -33 29 -28Q37 -25 40 -18Q28 -25 20 -21Z','#e7a969')+
 fineFur('M8 -26q6 -5 12 -4M13 -16q4 -5 9 -6M29 -24q7 2 11 8M33 -7q5 -4 9 -3M16 1q4 5 5 8','#f4c58c','#aa6035'))+
 '<g data-anatomy="closed-eyelids">'+l('M8 -12Q14 -7 21 -11M31 -11Q36 -7 42 -12','#57382b',1.35)+l('M8 -14q6 -2 10 0M32 -14q5 -1 9 0','#995830',.6)+'</g>'+
 p('M20 23Q23 20 29 23Q30 27 25 29Q20 28 20 23Z','#382c26')+
 e(23,23,1.35,.7,'#b49b80')+l('M25 29Q28 31 31 29','#79513a',.62)+
 g(l('M17 18q-7 2 -12 5M18 20q-7 5 -10 9M32 18q7 1 11 5','#866a52',.45),.78));
}
function frog(k){
 // European tree frog: smooth dorsum, short rounded snout, lateral stripe,
 // long folded hind limb and adhesive discs. Hands/feet are continuous
 // silhouettes with anatomically different digit counts, not bead chains.
 const skin=['#a5c26a','#80a34d','#527d3e'],underside=['#f7efce','#dedbb0','#b3b78a'];
 const toeFan=(x,y,ends,color,edge)=>ends.map(([a,b,w])=>{
  const dx=a-x,dy=b-y,L=Math.hypot(dx,dy),nx=-dy/L*w,ny=dx/L*w,q=(i,j)=>n(i)+' '+n(j);
  return p('M'+q(x+nx,y+ny)+'Q'+q(x+dx*.52+nx*.5,y+dy*.52+ny*.5)+' '+q(a+nx*.58,b+ny*.58)+'Q'+q(a+nx*1.4+dx/L*1.5,b+ny*1.4+dy/L*1.5)+' '+q(a+dx/L*2.4,b+dy/L*2.4)+'Q'+q(a-nx*1.5,b-ny*1.5)+' '+q(a-nx*.55,b-ny*.55)+'Q'+q(x+dx*.42-nx*.5,y+dy*.42-ny*.5)+' '+q(x-nx,y-ny)+'Z',color,edge,.46)+e(a,b,w*.98,w*.72,'#b9cc8b')+digitAxis(x,y,a,b,edge,.36);}).join('');
 return studySurface('M28 -16Q48 -18 53 -4Q58 10 43 20L31 24Q32 30 24 33L10 34Q5 31 12 27L20 23Z',k+'farhind',['#789747','#648744','#47633b'],
 p('M43 0Q50 9 38 16L26 24L24 30L12 32Q16 27 21 20Z','#a7b86f'))+
 toeFan(20,30,[[13,21,1.0],[8,24,1],[6,28,1],[10,32,1],[16,35,.9]],'#789747','#47633b')+
 studySurface('M-43 -21Q-32 -35 -7 -34Q12 -34 28 -24Q49 -12 49 5Q47 25 28 31Q6 37 -17 28Q-39 19 -45 2Z',k+'body',skin,
 p('M-36 -20Q-15 -31 8 -28Q27 -25 36 -14Q16 -23 -5 -20Q-25 -16 -38 -10Z','#a9c975')+
 p('M-39 3Q-21 10 -4 13Q17 20 39 15Q35 29 20 31Q1 35 -19 25Q-34 17 -39 3Z','#deddb0')+
 '<g data-anatomy="flank-stripe">'+p('M-42 -5C-26 0 -11 5 3 9Q19 13 29 7Q37 2 36 -5Q42 0 39 6Q36 12 27 13Q14 17 0 13Q-22 8 -42 -1Z','#514d36')+l('M-41 -6Q-23 2 -5 6Q15 12 28 6Q35 3 35 -4','#e3e4a8',1.25)+'</g>'+
 l('M-7 -27Q7 -30 20 -24M23 -23Q34 -17 39 -10','#d4e4a0',.9))+
 // Far arm supports the trunk, palm stays clear of the nearer hand.
 studySurface('M-20 0Q-11 1 -12 10L-17 23L-26 26L-30 22L-22 16Z',k+'farfore',['#8eac58','#74934a','#52713e'],
 p('M-22 14L-28 22L-24 25L-17 22Z','#dad9a8'))+
 toeFan(-26,24,[[-32,19,1],[-37,23,1.1],[-35,28,1.1],[-30,31,.9]],'#b5be80','#607947')+
 part('head','-29 -12',
 studySurface('M-65 -19C-68 -25 -61 -29 -55 -30Q-52 -40 -41 -41Q-31 -41 -26 -32C-15 -34 -7 -29 -4 -23Q2 -15 -2 -6C-9 5 -17 10 -28 10Q-50 12 -61 -4Q-66 -11 -65 -19Z',k+'head',skin,
 p('M-64 -15Q-46 -9 -27 -3Q-13 1 -5 -6Q-10 7 -29 10Q-50 11 -61 -4Z','#e4e2b8')+
 p('M-64 -22Q-51 -25 -41 -25C-27 -20 -16 -13 -8 -10L-5 -7Q-15 -7 -28 -14Q-48 -23 -64 -19Z','#514d36')+
 l('M-64 -23Q-48 -27 -40 -26Q-27 -22 -17 -15L-9 -11','#dce2a3',1.25)+
 p('M-63 -11Q-44 -5 -27 -1Q-17 2 -8 -4','#e9e6bd')+
 l('M-64 -13Q-48 -7 -30 -4Q-18 -2 -10 -6','#597143',.8)+
 l('M-56 -30Q-47 -37 -38 -34M-29 -30Q-17 -30 -10 -23','#cce29a',1.05))+
 e(-41,-29,8.0,7.2,'#90b15b','#50723d',.65)+e(-41,-29,6.3,5.7,'#b89b57','#6b6039',.65)+
 '<g data-anatomy="horizontal-pupil">'+e(-41,-29,5.45,2.05,'#24281c')+e(-43,-31,1.55,1.0,'#fff1cc')+'</g>'+
 e(-23,-16,3.3,3.6,'#6b7542','#586a3d',.5)+e(-61,-22,1.05,.7,'#465b36'))+
 part('feet','29 0',studySurface('M14 -11C23 -23 41 -22 49 -9C58 3 47 19 35 24Q25 28 18 21C11 15 11 0 14 -11Z',k+'thigh',skin,
 p('M24 -9Q36 -17 44 -7Q51 4 41 12Q35 15 28 15Q35 5 24 -9Z','#9fbb65')+
 l('M41 -14Q51 -8 51 1Q50 10 42 15','#648b44',.65))+
 studySurface('M28 18Q34 14 42 19L49 24Q49 28 42 31L26 34L9 35Q4 32 10 29L23 26Z',k+'shank',['#a6bf69','#81a14e','#597e41'],
 p('M28 23Q37 21 41 26L27 31L12 33Z','#d5dba1')+l('M25 24Q34 20 42 24','#648641',.75))+
 '<g data-anatomy="five-hind-toes">'+toeFan(12,33,[[0,23,1.05],[-6,28,1.1],[-7,34,1.15],[-2,39,1.1],[5,41,.95]],'#a8bc72','#607d44')+'</g>')+
 part('paw','-29 2',studySurface('M-35 -3Q-25 -6 -22 3L-26 16L-38 27L-44 29Q-50 27 -46 22L-36 12Z',k+'fore',skin,
 p('M-31 10Q-35 16 -44 23L-43 27Q-37 27 -28 16Z','#d2dca1')+l('M-32 2Q-27 8 -34 16','#b0ca78',.85))+
 '<g data-anatomy="four-front-fingers">'+toeFan(-44,27,[[-55,20,1.1],[-62,27,1.15],[-59,34,1.2],[-50,39,1.1]],'#a9bf78','#5c7941')+'</g>');
}
function duck(k){
 return part('feet','-6 23',p('M-12 22L-9 33L-23 35L-26 38L-18 39L-21 42L-10 41L-5 43L0 39L-1 23Z','#c58948','#8e5f34',.65)+digitAxis(-9,34,-22,37,'#925c31',.65)+digitAxis(-9,34,-17,40,'#925c31',.65)+digitAxis(-9,34,-11,41,'#925c31',.65))+
 part('feet','16 24',p('M13 23L15 33L1 35L-2 38L6 39L3 42L14 41L19 43L24 39L22 33L22 23Z','#d69e50','#8e5f34',.65)+digitAxis(15,34,2,37,'#925c31',.65)+digitAxis(15,34,7,40,'#925c31',.65)+digitAxis(15,34,13,41,'#925c31',.65))+
 coat('M-44 -17Q-36 -30 -22 -21Q-5 -22 13 -17Q29 -13 38 -17L47 -24L45 -15L54 -18L50 -7Q57 8 44 21Q28 35 5 36Q-19 39 -37 25Q-51 13 -50 -1Z',k+'body','duck','feather',.26)+
 coat('M-46 -8Q-35 -4 -26 9Q-14 26 7 31L24 30Q5 39 -17 34Q-38 30 -47 14Q-52 4 -46 -8Z',k+'belly','cream','feather',.14)+
 part('wing','10 -5',coat('M-13 -15Q5 -26 25 -17Q39 -11 45 -1Q46 3 42 7Q48 9 43 13Q37 14 38 17Q36 21 29 22Q22 23 17 21Q2 17 -7 6Z',k+'wing','duck','feather',.19)+
 p('M-6 -11Q9 -19 24 -13L35 -5Q19 -10 7 -4L0 -2Z','#f8dc8d')+
 Array.from({length:8},(_,i)=>mark('M'+(-4+i*3)+' '+(-3+i*2.1)+'q12 -2 21 6',i%2?'#c2a052':'#f8e3a1',.52,.56)).join('')+
 mark('M2 13Q14 20 26 17M-8 -9Q1 -15 12 -13M-4 -5Q5 -10 16 -8M1 0Q10 -4 22 -1','#fff1b4',.75,.8))+
 part('head','-33 -17',coat('M-56 -25Q-61 -40 -46 -52L-42 -58L-37 -53L-30 -57L-27 -53Q-14 -51 -10 -39Q-6 -25 -17 -15L-26 -6Q-40 0 -52 -14Z',k+'head','duck','feather',.18)+
 p('M-55 -25Q-63 -22 -72 -22Q-78 -21 -77 -17Q-74 -12 -65 -13L-53 -16L-49 -21Z','#d89445','#915d34',.6)+
 p('M-76 -17Q-67 -16 -51 -21L-54 -16Q-67 -11 -75 -14Z','#b87737')+mark('M-75 -17Q-65 -16 -53 -20','#8a552d',.72,.87)+
 e(-63,-22,1.2,.72,'#80542f')+eye(-42,-35,3.6)+mark('M-50 -44Q-43 -51 -34 -50','#fff3c1',1,.85)+
 p('M-54 -16Q-45 -12 -39 -5L-28 -6Q-40 1 -50 -9Z','#f7d989'));
}

const art={bunny:k=>rabbit(k),lopBunny:lopRabbit,squirrel,hedgehog,dormouse,robin,fawn,fox,frog,duckling:duck};
export const woodlandSpecies=Object.freeze(Object.keys(art));
export const woodlandNames=Object.freeze({bunny:'Baby bunny',lopBunny:'Lop-eared bunny',squirrel:'Red squirrel',hedgehog:'Hedgehog',dormouse:'Hazel dormouse',robin:'Robin',fawn:'Fawn',fox:'Sleeping fox',frog:'Tree frog',duckling:'Duckling'});
export function woodlandArt(kind,key=kind){return Object.hasOwn(art,kind)?art[kind]('wood-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'')):null;}
