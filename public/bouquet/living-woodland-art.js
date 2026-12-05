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
 const base=blend(mid,hi,.31),lit=blend(mid,hi,.62),shadow=blend(mid,lo,.43);
 const skin=flow==='skin',feather=flow==='feather',tail=flow==='tail';
 const count=Math.min(180,Math.max(16,Math.ceil(width*height*density*.32)));
 let light='',dark='';
 for(let i=0;i<count;i++){
  const u=hash(i,1),v=hash(i,2),x=x0+width*u,y=y0+height*v;
  // Marks cluster around the edge and follow growth, not a noisy uniform surface.
  if(u>.21&&u<.79&&v>.20&&v<.76&&i%4!==0)continue;
  const angle=(tail?.48+u*1.9-v*.62:flow==='face'?.35+u*.85+v*.65:feather?.46+v*.75:skin?.24:1.1+u*.65-v*.25)+(hash(i,3)-.5)*.3;
  const len=(skin?1.3:tail?5.8:feather?3.9:3.2)*(.6+hash(i,4)*.65),dx=Math.cos(angle)*len,dy=Math.sin(angle)*len;
  const stroke='M'+n(x)+' '+n(y)+'q'+n(dx*.46-dy*.14)+' '+n(dy*.46+dx*.14)+' '+n(dx)+' '+n(dy);
  if(u+v*.3<.60)light+=stroke;else dark+=stroke;
 }
 // One broad value plane, not a separate specular ball for every limb.
 // Shadows follow a bent diagonal field and are clipped to the original contour.
 const shade='M'+n(x0+width*.62)+' '+n(y0-height*.1)+'Q'+n(x0+width*.84)+' '+n(y0+height*.42)+' '+n(x0+width*.54)+' '+n(y0+height*.71)+'Q'+n(x0+width*.29)+' '+n(y0+height*.97)+' '+n(x0-width*.1)+' '+n(y1+height*.07)+'L'+n(x1+width*.15)+' '+n(y1+height*.1)+'L'+n(x1+width*.15)+' '+n(y0-height*.1)+'Z';
 return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath><radialGradient id="'+id+'-g" cx=".12" cy=".08" r="1.28"><stop stop-color="'+lit+'"/><stop offset=".6" stop-color="'+base+'"/><stop offset="1" stop-color="'+base+'"/></radialGradient></defs>'+
 p(d,'url(#'+id+'-g)')+'<g clip-path="url(#'+id+')">'+g(p(shade,shadow),.37)+g(l(light,hi,.55),.64)+g(l(dark,lo,.46),.30)+'</g>';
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
const toe=(x,y,c='#80604b')=>mark('M'+x+' '+y+'q2 1 1 4m4 -4q2 1 1 3',c,.55,.8);
// Seated three-quarter rabbit; two visible front feet, paired muzzle planes
// and asymmetric ears distinguish this from the old lateral pose.
function rabbit(k,lop=false){
 const color=lop?'cream':'rabbit',under='white',far=lop?'rabbit':'gray';
 // Crouched lagomorph: high rump and a continuous arched back, compact neck,
 // elongated folded hind foot pointing forward under the haunch.
 const earF=lop?'M-25 -34Q-17 -53 -7 -44C6 -36 4 -18 -2 -4Q-11 8 -17 -1Q-19 -19 -25 -34Z':'M-25 -34C-25 -52 -23 -81 -14 -86C-4 -86 -7 -66 -11 -52L-16 -33Z';
 const earN=lop?'M-30 -39C-16 -47 -8 -34 -11 -14C-14 1 -19 16 -31 13Q-40 11 -37 -7L-35 -28Z':'M-34 -36C-45 -49 -55 -76 -48 -87C-41 -94 -29 -72 -25 -52L-23 -37Z';
 const body='M-42 -18Q-28 -30 -12 -26C7 -38 33 -31 46 -12Q60 6 52 23Q47 36 26 39L-4 38L-24 32Q-41 26 -44 10Q-48 -1 -42 -18Z';
 return part('tail','46 18',coat('M43 13Q49 4 56 7Q65 11 60 21Q55 28 46 25Z',k+'tail',under,'tail'))+
 coat('M-23 9Q-16 9 -13 21L-17 34L-9 36Q-6 42 -22 42L-35 41Q-37 37 -30 33L-28 21Z',k+'farleg',far)+
 coat(body,k+'trunk',color)+
 coat('M-44 -13Q-31 -14 -26 -3Q-22 11 -18 21L-22 31Q-35 27 -40 16Q-45 3 -44 -13Z',k+'throat',under)+
 coat('M15 -19C32 -20 51 -4 49 15Q46 29 33 34Q18 36 9 28Q1 19 5 6Q8 -8 15 -19Z',k+'thigh',color,'tail')+
 mark('M12 -13Q-1 2 7 20Q10 28 21 30','#765438',.9,.52)+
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
 coat('M-43 -12Q-30 -31 -12 -25Q3 -35 28 -24Q48 -13 49 9Q53 29 32 37Q12 43 -12 37L-29 32Q-43 24 -45 9Z',k+'body',fur,'down',.14)+
 p('M-39 -6Q-32 5 -26 19L-28 29Q-40 22 -43 9Z','#efe1c7')+
 coat('M17 -17Q35 -15 42 0Q50 18 37 30Q23 38 9 30Q3 22 6 8Q8 -5 17 -17Z',k+'haunch',fur,'tail',.12)+mark('M16 -15Q2 -2 7 19Q10 26 18 30',shadow,.85,.60)+
 part('hindFeet','28 27',coat('M29 27Q39 29 39 35Q35 42 22 42L-4 42Q-10 40 -7 36Q0 32 15 33Z',k+'hind',fur)+toe(-5,37))+
 part('frontFeet','-32 15',coat('M-38 8Q-27 6 -26 16L-30 30Q-30 36 -23 37Q-21 42 -31 42L-44 41Q-46 37 -41 34L-40 22Z',k+'fore',fur)+toe(-41,36))+
 part('head','-30 -13',
 part('ear','-18 -36',coat('M-22 -38Q-8 -47 -1 -35Q5 -24 -1 -11Q-7 1 -14 -3Q-20 -13 -22 -38Z',k+'earf','rabbit')+coat('M-16 -37Q-5 -40 -6 -26Q-7 -13 -12 -9Q-16 -19 -16 -37Z',k+'earfin','pink'))+
 coat('M-53 -30Q-44 -44 -28 -43Q-13 -41 -11 -26Q-9 -13 -20 -6L-34 1Q-47 4 -55 -7L-64 -13Q-69 -18 -63 -23L-58 -25Z',k+'head',fur,'face',.15)+
 coat('M-65 -17Q-56 -23 -48 -17Q-44 -8 -52 -5Q-59 -5 -67 -13Z',k+'muzzle','white','face',.12)+
 mark('M-49 -33Q-43 -38 -36 -34','#8a6e58',.8,.7)+eye(-43,-28,3.55)+
 part('nose','-65 -17',p('M-70 -19Q-66 -22 -61 -18L-65 -14Q-68 -14 -70 -19Z','#66483c')+l('M-65 -14L-64 -10Q-60 -7 -55 -9','#896654',.75))+whiskers(-61,-13)+
 part('ear','-27 -38',coat('M-32 -40Q-18 -48 -10 -35Q-6 -25 -14 -12Q-18 -1 -23 8Q-31 16 -39 11Q-44 6 -39 -7L-34 -25Z',k+'earn',fur,'down',.14)+
 p('M-29 -36Q-18 -40 -16 -29Q-17 -17 -24 -5L-31 5Q-36 8 -35 0L-29 -14Z','#cda995')+mark('M-29 -37Q-19 -34 -23 -20L-32 2','#a17f69',1,.65)+mark('M-34 -32Q-31 -22 -37 -8','#fff1d8',.8,.68)));
}
function squirrel(k){
 const tail='M15 33C31 28 43 15 43 -2C42 -20 25 -24 18 -39Q10 -51 16 -63L20 -61Q22 -73 31 -77L33 -74Q45 -85 58 -76L59 -72Q72 -73 78 -58L75 -55Q83 -44 78 -29L75 -32Q80 -17 68 -4L66 -7Q64 10 48 23L45 21Q33 36 22 39Z';
 const plumes=['M21 31Q53 14 57 -9Q58 -26 44 -39Q32 -49 36 -63','M25 32Q65 14 68 -14Q68 -36 54 -47','M31 29Q71 6 72 -22','M20 25Q44 5 43 -12Q40 -25 27 -34','M23 -51Q20 -65 33 -73','M39 -70Q53 -81 65 -62','M48 -59Q63 -61 71 -43'];
 return part('tail','20 30',coat(tail,k+'brush','red','tail',.33)+
 '<g clip-path="url(#'+k+'brush-p)">'+g(l(plumes.join(''),'#8d4e2c',1.1),.48)+g(l('M24 29Q48 10 50 -6Q51 -22 38 -33M48 -66Q60 -71 70 -55M57 -30Q70 -11 57 8','#f5c28c',1.2),.66)+'</g>')+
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
function hedgehog(k){
 // Low, forward-facing wedge-shaped mammal rather than a spherical shell.
 const pts=[];for(let i=0;i<=55;i++){const a=Math.PI+i*Math.PI/55,r=1+(i%2?.12:0),x=10+46*Math.cos(a)*r+(i%2?2:0),y=10+37*Math.sin(a)*r;pts.push([n(x),n(y)]);}
 const outline='M-36 10'+pts.map(([x,y])=>'L'+x+' '+y).join('')+'L62 14L58 16L61 20L53 23L55 27Q36 40 12 36L-25 28Z';
 let quills=['','',''];for(let i=0;i<260;i++){const x=-31+88*hash(i,5),y=-31+69*hash(i,6),a=-.90+(x-12)*.018+(y-4)*.017,len=5+hash(i,7)*7,dx=Math.cos(a)*len,dy=Math.sin(a)*len;quills[i%3]+='M'+n(x)+' '+n(y)+'q'+n(dx*.36-dy*.16)+' '+n(dy*.36+dx*.16)+' '+n(dx)+' '+n(dy);}
 return part('feet','-17 29',coat('M-27 25Q-18 24 -13 32L-15 38L-7 39Q-8 43 -24 42Q-31 39 -27 25Z',k+'footf','gray')+toe(-24,38))+
 part('feet','35 28',coat('M28 24Q39 24 42 34L47 38Q43 43 31 42Q25 36 28 24Z',k+'footb','gray')+toe(38,37))+
 coat(outline,k+'mantle','black','tail',.13)+'<defs><clipPath id="'+k+'quillclip"><path d="'+outline+'"/></clipPath></defs><g clip-path="url(#'+k+'quillclip)">'+l(quills[0],'#392c25',1.4)+l(quills[1],'#b89a73',1.1)+l(quills[2],'#e4c8a0',.65)+'</g>'+
 coat('M-36 -5Q-24 -10 -16 6L-18 20L-28 32Q-41 29 -49 22L-64 16Q-68 12 -61 9L-50 7L-43 0Z',k+'face','gray','face')+
 coat('M-30 -5Q-35 -17 -43 -9Q-47 -1 -37 4Z',k+'ear','rabbit','face')+e(-39,-4,3.2,4.1,'#9c7269')+
 coat('M-61 11Q-48 7 -43 16Q-42 24 -49 24L-65 16Z',k+'muzzle','cream','face')+eye(-45,8,2.9)+part('nose','-64 13',nose(-64,13))+whiskers(-60,15);
}
function dormouse(k){
 const fur='gold',line='#8c633c';
 return part('tail','30 19',coat('M28 17C42 12 52 4 61 -7Q72 -20 67 -33Q63 -44 52 -43Q44 -42 39 -34Q46 -37 53 -35Q61 -31 58 -21Q53 -7 42 0L29 10Z',k+'tail',fur,'tail',.24)+mark('M33 15Q56 4 64 -17Q69 -34 55 -39M37 11Q55 -1 60 -15',line,.85,.65))+
 coat('M-31 -9Q-19 -23 6 -22Q28 -22 42 -6Q53 7 44 24Q35 37 13 35L-8 30Q-26 32 -35 18Q-42 3 -31 -9Z',k+'body',fur,'down',.17)+
 p('M-35 11Q-20 14 -9 21Q13 34 39 23Q33 38 14 37L-12 31Q-27 33 -35 20Z','#f6e5c5')+
 coat('M22 8Q39 9 40 22L34 32L42 34Q50 37 44 41L20 42Q14 39 21 33L20 23Z',k+'hind',fur)+mark('M24 9Q12 20 22 30M35 35l3 5m2 -5l3 4',line,.7,.8)+
 coat('M-13 23Q-5 25 -8 33L-3 38Q-2 42 -12 42L-24 41Q-27 37 -21 34Z',k+'farfore','gray')+
 part('paw','-24 14',coat('M-31 8Q-21 7 -19 18L-26 30L-23 34L-12 37Q-10 41 -22 42L-35 41Q-41 38 -36 32L-33 20Z',k+'paw',fur)+mark('M-32 36l2 5m4 -5l2 4m3 -4l2 4',line,.65,.85))+
 part('head','-29 -5',
 coat('M-39 -19Q-43 -31 -34 -35Q-24 -35 -22 -23Z',k+'earfar','gray')+
 coat('M-48 -24Q-36 -35 -23 -29Q-12 -24 -12 -9Q-12 5 -25 13Q-36 20 -49 12L-65 4Q-72 0 -66 -7L-58 -12Z',k+'head',fur,'face',.17)+
 coat('M-24 -26Q-26 -40 -13 -41Q-1 -40 -5 -28Q-9 -19 -24 -26Z',k+'earnear',fur)+coat('M-20 -29Q-20 -36 -13 -37Q-7 -35 -10 -29Z',k+'earinner','pink')+
 p('M-60 -8Q-52 -19 -39 -21Q-29 -20 -27 -10Q-35 -4 -45 -4L-56 1L-65 -4Z','#a57542')+
 p('M-66 0Q-56 -7 -48 -1Q-41 4 -44 12Q-54 14 -63 6L-69 3Z','#f5e7ce')+
 eye(-44,-17,4.4)+mark('M-50 -21Q-44 -25 -37 -20',line,.95,.9)+nose(-68,0)+whiskers(-63,4)+mark('M-61 8Q-56 10 -50 8',line,.6,.7));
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
 coat('M-47 -20Q-38 -35 -25 -31Q-14 -26 -13 -16L-9 -10L-12 -3L-10 4L-16 12L-14 16L-23 23Q-35 23 -43 13Q-51 0 -47 -20Z',k+'breast','rust','feather',.18)+
 mark('M-44 7q4 9 11 12M-42 -3q3 8 8 10M-31 12q4 3 7 4','#9d5131',.8,.72)+
 part('wing','8 -10',coat('M-12 -22Q3 -31 23 -21Q39 -11 51 3L57 9Q49 20 35 22Q15 24 1 12Q-13 1 -12 -22Z',k+'wing','olive','feather',.16)+flight+coverts+
 mark('M-8 -20Q8 -25 21 -17','#d7c6a6',.8,.75))+
 part('head','-28 -16',
 coat('M-49 -28Q-42 -46 -24 -47Q-7 -47 5 -34L11 -25Q5 -19 -6 -17L-17 -13Q-33 -9 -45 -18Z',k+'head','olive','feather',.16)+
 p('M-49 -28Q-41 -39 -31 -34Q-22 -27 -19 -20L-13 -15Q-25 -9 -39 -15L-46 -20Z','#a49b83')+
 coat('M-49 -28Q-41 -37 -33 -33L-26 -26L-23 -20L-18 -15Q-31 -11 -43 -19Z',k+'mask','rust','feather',.14)+
 p('M-48 -26L-68 -20L-48 -17L-42 -21Z','#504033','#332c25',.52)+mark('M-66 -20L-47 -22','#d0b48a',.7,.9)+
 eye(-37,-31,3.6)+mark('M-42 -35Q-37 -39 -31 -34','#6c5942',.75,.86));
}
function fawn(k){
 const hoof=(x,y)=>p('M'+x+' '+y+'l5 -.4 2.6 4.8q-1.6 1.6 -8 1.3Z','#473529','#31251f',.4)+mark('M'+n(x+3)+' '+n(y+.1)+'l.6 3.8','#a38a70',.48,.85);
 const limb=(id,d,origin,color,hx,hy)=>part('feet',origin,coat(d,k+id,color,'down',.15)+hoof(hx,hy));
 return limb('farfore','M-23 -20Q-17 -23 -14 -16L-16 3L-10 18L-7 35L-12 37L-15 21L-22 7Z','-19 -17','gray',-12,36)+
 limb('farhind','M31 -26Q44 -24 41 -13Q37 -4 31 3L44 15L49 34L44 36L39 19L25 6Q22 -7 31 -26Z','34 -20','gray',44,35)+
 part('tail','47 -31',coat('M42 -37Q53 -43 59 -35Q57 -26 47 -24Z',k+'tail','fawn')+p('M47 -36Q55 -40 57 -35L50 -29Z','#f6e5c9'))+
 coat('M-40 -52Q-37 -64 -32 -71Q-25 -76 -19 -68Q-16 -60 -23 -48L-24 -39Q-8 -46 9 -44Q29 -47 45 -39Q59 -31 55 -17Q53 -8 43 -5Q31 0 16 -7Q-2 -5 -13 -10Q-25 -5 -34 -13Q-43 -20 -45 -35Z',k+'trunk','fawn','down',.20)+
 p('M-38 -65Q-33 -69 -30 -64Q-26 -55 -29 -45L-33 -33Q-34 -21 -25 -12Q-37 -12 -40 -24Q-46 -40 -38 -65Z','#f7e5c7')+
 p('M-22 -38Q-7 -46 10 -42Q31 -45 45 -37Q51 -33 53 -27Q37 -35 20 -32L0 -34L-22 -29Z','#ad7449')+
 p('M-25 -12Q-10 -10 7 -14Q26 -13 39 -9L33 -6Q22 -4 12 -8Q-8 -3 -25 -12Z','#f4e2c4')+
 Array.from({length:18},(_,i)=>{const row=Math.floor(i/6),x=-19+i%6*11+row*2.5,y=-36+row*9+2.0*Math.sin(i*.8);return p('M'+n(x-2)+' '+n(y)+'q.4 -2.5 3.1 -1.9q2.3 1.3 .6 3.2q-2.3 1.5 -3.7 -1.3Z','#fcebcf');}).join('')+
 limb('nearfore','M-36 -27Q-27 -30 -24 -21L-28 -3L-34 14L-34 34L-39 36L-40 15L-37 -2Z','-31 -23','fawn',-39,36)+
 limb('nearhind','M37 -34Q49 -30 47 -18Q45 -8 33 4L39 15L30 26L27 35L22 36L24 24L32 15L21 4Q18 -7 26 -20Z','37 -24','fawn',22,36)+
 mark('M-27 -39Q-22 -29 -30 -16M35 -31Q24 -17 30 -9','#875438',.85,.65)+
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
 // Sleeping side-profile with tucked forepaws. Negative space separates the
 // ears; the cream-tipped brush follows the continuous lower silhouette.
 return coat('M-36 8Q-40 -10 -20 -23Q-3 -38 24 -34Q49 -31 61 -13Q72 7 56 25Q39 41 11 37Q-10 36 -28 27Z',k+'body','red','tail',.18)+
 p('M19 -29Q45 -25 54 -11Q60 2 51 13Q42 23 24 21Q13 17 13 5Q11 -13 19 -29Z','#bc723d')+
 mark('M22 -26Q48 -20 53 -3M16 6Q16 18 26 22','#9b542e',.8,.65)+
 coat('M-30 -3Q-13 -7 -9 7Q-9 20 -25 27L-37 23Z',k+'chest','white','tail',.16)+
 coat('M-19 16Q-9 12 -3 22L-9 30L-28 31Q-35 27 -29 24Z',k+'forepaw','darkRed')+
 p('M-32 23Q-22 22 -12 25Q-8 28 -15 31L-30 31Q-35 28 -32 23Z','#5c3a2e')+l('M-27 27l1 3m4 -4l1 3','#a4775c',.65)+
 part('head','-27 -8',
 part('ear','-35 -22',coat('M-42 -19Q-52 -40 -43 -50Q-31 -47 -25 -22Z',k+'earf','darkRed')+p('M-45 -35Q-47 -46 -43 -46L-35 -38L-32 -26Z','#c28f79')+p('M-43 -50Q-49 -44 -47 -39L-40 -43Z','#6e4230'))+
 part('ear','-15 -24',coat('M-22 -23Q-16 -42 -5 -48Q1 -42 -1 -23Z',k+'earn','red')+p('M-17 -27Q-12 -39 -6 -43L-6 -27Z','#cda18c')+p('M-5 -48Q0 -45 -1 -38L-7 -41Z','#75462e'))+
 coat('M-46 -24Q-36 -34 -23 -30Q-9 -28 -4 -16Q-3 -7 -17 1L-31 7L-47 15Q-54 20 -58 14L-50 5Q-55 -5 -49 -15Z',k+'head','red','face',.17)+
 p('M-50 -8Q-41 -14 -32 -8L-23 -1L-34 6L-47 15Q-54 20 -58 14L-50 5Z','#f8e6c9')+
 p('M-38 -23Q-31 -29 -23 -25L-16 -19Q-28 -23 -38 -23Z','#da9860')+
 mark('M-42 -15Q-35 -10 -27 -16','#573b2e',1.3,1)+mark('M-43 -17Q-35 -19 -30 -17','#a45e37',.7,.78)+
 nose(-56,15)+whiskers(-51,12))+
 part('tail','47 12',coat('M47 -6Q67 -1 68 16Q68 32 47 39Q25 49 -2 45Q-24 42 -44 32Q-58 24 -64 15Q-66 9 -58 10Q-42 12 -29 21Q-10 30 9 29Q33 27 47 -6Z',k+'brush','red','tail',.22)+
 p('M-64 15Q-66 9 -58 10Q-42 12 -29 21L-35 22L-29 27L-37 28L-32 33L-40 33L-36 37Q-53 28 -64 15Z','#f8e7cb')+
 p('M-32 34Q-5 46 17 40Q42 36 53 22Q42 41 19 45Q-9 49 -32 34Z','#b46d36')+
 mark('M-18 33Q11 44 38 31M6 31Q31 30 47 10','#e9b579',.9,.76));
}
function frog(k){
 const pad=(x,y)=>e(x,y,2.25,1.55,'#abc77c','#3c6642',.48);
 const fingers=(x,y,ends)=>ends.map(([a,b])=>l('M'+x+' '+y+'Q'+n((a+x)*.5)+' '+n((b+y)*.5-1.6)+' '+a+' '+b,'#557c45',1.9)+pad(a,b)).join('');
 return coat('M19 -12Q35 -24 49 -13Q60 -3 45 15L37 23L49 26Q56 24 60 28L50 34L32 32Z',k+'farhind','green','skin',.14)+
 coat('M-36 -12Q-21 -27 -3 -25Q23 -32 38 -17Q53 -3 40 13Q29 31 5 30Q-18 31 -32 17Q-45 6 -36 -12Z',k+'body','green','skin',.17)+
 coat('M-35 7Q-17 15 2 17Q21 19 32 24Q15 35 -8 31Q-28 28 -35 7Z',k+'belly','belly','skin',.12)+
 p('M-30 -17Q-6 -27 17 -22Q30 -19 35 -11Q15 -22 -4 -17Q-19 -12 -29 -10Z','#b5cd80')+
 mark('M-17 -13Q-3 -18 10 -16M2 -8Q15 -10 25 -3','#4d773f',.75,.65)+
 part('head','-24 -6',
 p('M-17 -24Q-16 -37 -7 -35Q1 -33 0 -25Z','#75974e','#426d3e',.65)+e(-7,-31,4.6,3.6,'#c2a25e')+e(-7,-31,3.9,1.45,'#292d20')+
 coat('M-59 -11Q-61 -19 -49 -24Q-47 -38 -35 -39Q-25 -38 -21 -28Q-8 -31 5 -24L15 -15Q12 -6 -5 1L-30 8Q-51 8 -59 -11Z',k+'head','green','skin',.17)+
 p('M-58 -10Q-44 -6 -28 -5Q-9 -5 11 -14L6 -6Q-11 3 -31 4Q-50 2 -58 -10Z','#486b3c')+
 p('M-56 -7Q-42 3 -26 5L-34 9Q-49 7 -56 -7Z','#d9dda3')+
 e(-35,-30,8,7.6,'#91af5b','#40643a',.7)+e(-35,-30,6.2,5.6,'#c5a054','#8c713e',.5)+e(-35,-30,5.5,1.9,'#222b1d')+e(-37,-32,1.5,.85,'#fff0c6')+
 e(-54,-16,1.2,.75,'#405d38')+mark('M-17 -21Q-11 -25 -7 -19Q-6 -12 -12 -11','#5a7d43',.82,.8))+
 p('M-12 10Q-2 12 -6 21L-14 27L-22 30L-25 26L-18 21Z','#6a914d','#41683d',.65)+fingers(-21,28,[[-26,22],[-32,28],[-28,34]])+
 part('feet','22 3',coat('M11 -10Q25 -23 40 -14Q53 -7 44 7Q38 17 26 21L19 19L28 27L42 26Q48 29 41 35L22 36Q13 32 9 25L5 15Z',k+'thigh','green','skin',.19)+
 mark('M14 -7Q29 -16 39 -7Q47 4 31 15','#406b3b',1.15,.9)+mark('M21 20Q25 29 38 30','#aac574',.85,.8)+
 fingers(35,32,[[46,22],[54,28],[51,36],[41,42]]))+
 part('paw','-28 3',coat('M-34 -3Q-24 -5 -20 4L-23 15L-35 28L-42 31L-47 27L-36 14Z',k+'fore','green','skin',.18)+mark('M-29 1Q-26 9 -33 18','#b0c97d',.85,.7)+fingers(-43,29,[[-55,22],[-60,30],[-56,38],[-46,42]]));
}
function duck(k){
 return part('feet','-6 23',p('M-12 22L-9 34L-20 39Q-22 42 -16 42L-4 41L2 37L0 23Z','#c58948','#8e5f34',.65)+mark('M-9 35L-16 40M-9 35L-4 40','#925c31',.65))+
 part('feet','16 24',p('M13 23L15 34L6 39Q2 42 8 42L22 40L27 37L22 33L22 23Z','#d69e50','#8e5f34',.65)+mark('M15 35L9 40M15 35L24 38','#925c31',.65))+
 coat('M-44 -17Q-36 -30 -22 -21Q-5 -22 13 -17Q29 -13 38 -17L47 -24L45 -15L54 -18L50 -7Q57 8 44 21Q28 35 5 36Q-19 39 -37 25Q-51 13 -50 -1Z',k+'body','duck','feather',.20)+
 coat('M-46 -8Q-35 -4 -26 9Q-14 26 7 31L24 30Q5 39 -17 34Q-38 30 -47 14Q-52 4 -46 -8Z',k+'belly','cream','feather',.14)+
 part('wing','10 -5',coat('M-13 -15Q5 -26 25 -17Q39 -11 45 -1L42 7L47 10L37 14L40 18L29 22L17 21Q2 17 -7 6Z',k+'wing','duck','feather',.19)+
 p('M-6 -11Q9 -19 24 -13L35 -5Q19 -10 7 -4L0 -2Z','#f8dc8d')+
 Array.from({length:6},(_,i)=>mark('M'+(-3+i*3)+' '+(-2+i*2.6)+'q13 -3 24 6','#b99146',.72,.77)).join('')+
 mark('M2 13Q14 20 26 17','#fff1b4',.85,.8))+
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
