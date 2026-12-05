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
 // Quills are overlapping tapered shafts with pointed tips, not uniform hatch.
 // Low searching posture, integrated snout and separately visible near feet.
 const pts=[];for(let i=0;i<=41;i++){const a=Math.PI+i*Math.PI/41,r=1+(i%2?.14:0),x=8+48*Math.cos(a)*r+(i%2?3:0),y=10+37*Math.sin(a)*r;pts.push([n(x),n(y)]);}
 const outline='M-40 10'+pts.map(([x,y])=>'L'+x+' '+y).join('')+'L61 14L57 18L61 21L52 24L54 29Q34 39 10 36L-27 28Z';
 let spines='';for(let row=0;row<7;row++){
  for(let col=0;col<13;col++){
   const x=-37+col*7+(row%2)*3.1+(hash(col+row*13,1)-.5)*3,y=-25+row*9+(hash(col+row*13,2)-.5)*4;
   const angle=-1.22+(x+20)*.017+(y+13)*.012,len=9+hash(col+row*13,3)*5,dx=Math.cos(angle)*len,dy=Math.sin(angle)*len,nx=-Math.sin(angle)*1.65,ny=Math.cos(angle)*1.65;
   const base='M'+n(x-nx)+' '+n(y-ny)+'Q'+n(x+dx*.42-nx*.55)+' '+n(y+dy*.42-ny*.55)+' '+n(x+dx)+' '+n(y+dy)+'Q'+n(x+dx*.52+nx*.6)+' '+n(y+dy*.52+ny*.6)+' '+n(x+nx)+' '+n(y+ny)+'Z';
   spines+=p(base,['#5b4736','#a08665','#776048'][(row+col)%3])+p('M'+n(x+dx*.60-nx*.4)+' '+n(y+dy*.60-ny*.4)+'L'+n(x+dx)+' '+n(y+dy)+'L'+n(x+dx*.52+nx*.4)+' '+n(y+dy*.52+ny*.4)+'Z','#e0c399')+g(l('M'+n(x)+' '+n(y)+'L'+n(x+dx*.7)+' '+n(y+dy*.7),'#3f3127',.56),.65);
  }
 }
 return part('feet','-17 29',coat('M-29 25Q-20 24 -15 31L-17 37L-8 39Q-9 43 -23 42L-31 40Z',k+'footf','gray')+pawLines(-27,37))+
 part('feet','35 28',coat('M28 23Q40 24 41 33L48 38Q47 42 32 42Q26 37 28 23Z',k+'footb','gray')+pawLines(35,37))+
 coat(outline,k+'mantle','black','tail',.10)+'<defs><clipPath id="'+k+'quillclip"><path d="'+outline+'"/></clipPath></defs><g clip-path="url(#'+k+'quillclip)">'+spines+'</g>'+
 coat('M-37 -5Q-26 -11 -20 3Q-15 15 -22 26L-31 32Q-42 29 -50 23L-65 16Q-70 12 -62 9L-52 7L-44 0Z',k+'face','gray','face',.18)+
 coat('M-32 -5Q-34 -17 -42 -13Q-49 -7 -42 2L-37 4Z',k+'ear','rabbit','face')+p('M-40 -10Q-45 -10 -43 -5Q-40 -2 -38 -3Z','#b58b7c')+
 coat('M-64 10Q-54 7 -46 14Q-41 22 -50 24L-66 16Z',k+'muzzle','cream','face',.12)+eye(-46,7,3.1)+part('nose','-65 13',nose(-65,13))+whiskers(-60,15);
}
function dormouse(k){
 // A small quadruped with a long tapered furry tail; no squirrel-like upright posture.
 return part('tail','32 21',coat('M30 17C51 13 67 3 70 -10Q73 -25 64 -29Q58 -32 53 -26Q61 -28 63 -20Q68 -7 52 4Q43 10 32 10Z',k+'tail','gold','tail',.30)+mark('M33 15Q62 7 67 -9Q71 -24 60 -28','#b08045',.75))+
 coat('M-36 -1Q-21 -21 4 -20Q27 -21 43 -4Q52 9 43 23Q33 34 11 34L-12 28Q-31 29 -36 15Z',k+'body','gold')+
 coat('M-35 12Q-20 14 -9 22Q11 30 34 23L35 28Q16 38 -8 32Q-28 31 -35 19Z',k+'belly','cream')+
 coat('M24 9Q40 8 40 24L34 33L44 35Q49 38 43 42L19 42Q14 38 22 33L20 23Z',k+'hind','gold')+l('M37 35l3 4m2 -4l3 3M28 35l3 5','#8a6545',.65)+
 part('paw','-21 19',coat('M-29 11Q-18 11 -18 20L-25 31L-24 35L-13 37Q-11 41 -21 42L-35 41Q-39 37 -34 31L-33 21Z',k+'paw','gold')+toe(-30,37))+
 part('head','-27 3',coat('M-39 -9Q-43 -28 -31 -29Q-20 -29 -20 -13Z',k+'earfar','gold')+
 coat('M-52 -12Q-42 -25 -24 -23Q-10 -19 -12 -3Q-13 7 -25 14Q-40 21 -53 11L-64 5Q-68 0 -61 -5Z',k+'head','gold','face')+
 coat('M-27 -20Q-29 -36 -16 -36Q-4 -34 -7 -22Q-11 -14 -27 -20Z',k+'earnear','gold')+coat('M-23 -23Q-25 -31 -16 -32Q-8 -30 -12 -23Z',k+'earinside','pink')+
 coat('M-58 1Q-48 -2 -42 7Q-38 15 -48 16L-61 8Z',k+'muzzle','cream','face')+p('M-50 -16Q-40 -23 -31 -17L-29 -11Q-36 -6 -43 -6Z','#b48549')+eye(-43,-10,4.35)+nose(-65,2)+whiskers(-57,7));
}
function robin(k){
 // A bird's streamlined breast-to-tail silhouette, tapered pointed bill, tarsus
 // and individual toes. The folded wing is a layered flight-feather fan.
 let feathers='';for(let i=0;i<8;i++){const x=5+i*2.5,y=-8+i*2.2;feathers+=p('M'+n(x)+' '+n(y)+'Q'+n(x+16)+' '+n(y+5)+' '+n(x+36-i*.8)+' '+n(y+20-i*.5)+'Q'+n(x+15)+' '+n(y+17)+' '+n(x-2)+' '+n(y+5)+'Z',i%2?'#76674e':'#8a7859','#564a37',.38)+mark('M'+n(x+2)+' '+n(y+3)+'Q'+n(x+15)+' '+n(y+7)+' '+n(x+30-i*.7)+' '+n(y+16-i*.5),'#c2ac83',.55);}
 return part('tail','29 7',coat('M25 3L69 9Q77 13 70 18L65 20L67 24L59 27L28 17Z',k+'tail','olive','feather')+mark('M32 9L64 14M33 13L60 21','#c1ad83',.65))+
 part('feet','2 24',l('M-7 23L-4 33L-12 39L-22 40M-12 39L-6 42M-12 39L-13 43M10 23L12 33L7 39L-2 41M7 39L15 41M7 39L8 43','#8a674b',1.45)+mark('M-6 29L-3 30M10 29L13 30','#e3be8e',.65))+
 coat('M-43 -16Q-35 -32 -18 -32Q-4 -33 12 -23Q27 -17 39 -3L50 9Q35 23 14 31Q-5 38 -23 31Q-40 25 -46 10Q-50 -2 -43 -16Z',k+'body','olive','feather')+
 coat('M-45 8Q-34 17 -20 21Q-4 27 17 26L29 23Q9 37 -13 33Q-34 30 -45 8Z',k+'belly','cream','feather')+
 coat('M-44 -23Q-33 -33 -23 -20Q-14 -10 -12 -1Q-6 11 -15 19L-12 22L-22 25Q-36 21 -42 11Q-49 -4 -44 -23Z',k+'bib','rust','feather')+
 part('wing','10 -9',coat('M-9 -19Q7 -28 25 -16Q35 -10 45 4L47 12Q33 22 17 19Q-2 13 -9 -4Z',k+'wing','olive','feather')+feathers+
 Array.from({length:12},(_,i)=>{const x=-5+i%4*6+Math.floor(i/4)*3,y=-16+Math.floor(i/4)*6+i%4*.85;return p('M'+n(x)+' '+n(y)+'q5 -2 9 3q-4 6 -10 3Z',i%2?'#a6987d':'#b9a98b','#8c7b61',.38);}).join(''))+
 part('head','-25 -13',coat('M-46 -27Q-39 -44 -21 -44Q-6 -44 4 -30Q9 -23 15 -22L6 -17L-13 -14L-20 -11Q-33 -9 -44 -15Z',k+'head','olive','feather')+
 coat('M-46 -27Q-39 -34 -31 -31L-24 -25Q-19 -18 -13 -14L-21 -9Q-37 -8 -44 -15Z',k+'mask','rust','feather')+
 p('M-44 -24L-63 -19L-44 -15L-39 -19Z','#594b39','#3e372c',.5)+mark('M-61 -19L-43 -19','#c3ab85',.6)+eye(-35,-30,3.1)+mark('M-39 -34Q-34 -37 -29 -33','#6d614c',.65,.75));
}
function fawn(k){
 // Standing ungulate. A compact torso above four individually articulated
 // long limbs. Hocks bend backwards; forelimbs have distinct carpus/hoof.
 const leg=(id,d,origin,far,hoof)=>part('feet',origin,coat(d,k+id,far?'gray':'fawn','down',.15)+p(hoof,'#4a3a31','#392e28',.4));
 const ears=part('ear','-27 -63',coat('M-31 -66Q-44 -85 -61 -82Q-64 -75 -50 -65L-35 -60Z',k+'earfar','fawn')+coat('M-35 -66Q-46 -79 -57 -78Q-53 -70 -39 -65Z',k+'earfarin','pink'))+
 part('ear','-13 -64',coat('M-16 -65Q-9 -87 7 -89Q15 -85 8 -76Q0 -65 -12 -60Z',k+'earnear','fawn')+coat('M-11 -69Q-4 -82 6 -85Q6 -77 -5 -69Z',k+'earnearin','pink'));
 return leg('farfore','M-24 -16Q-19 -17 -17 -10L-19 7L-14 19L-10 36L-14 39L-18 22L-24 10Z','-22 -12',true,'M-14 36L-10 35L-8 39Q-7 41 -11 42L-15 42Z')+
 leg('farhind','M28 -18Q38 -16 36 -5L29 7L39 17L44 35L40 38L34 21L24 10L24 -5Z','29 -12',true,'M40 35L44 34L47 39Q49 41 44 42L40 42Z')+
 part('tail','43 -27',coat('M38 -32Q51 -36 56 -29Q53 -19 43 -19Z',k+'tail','fawn')+p('M46 -31Q54 -32 54 -28L48 -24Z','#f5e4c6'))+
 coat('M-33 -39Q-13 -47 7 -43Q29 -46 45 -36Q58 -26 49 -13Q43 -3 30 -7Q14 -2 0 -10Q-15 -5 -28 -11Q-39 -22 -33 -39Z',k+'torso','fawn')+
 coat('M-25 -14Q-7 -8 10 -13L36 -13Q25 -4 9 -8Q-7 -4 -25 -14Z',k+'belly','cream')+
 Array.from({length:19},(_,i)=>{const x=-23+i%7*9+(Math.floor(i/7)%2)*3,y=-35+Math.floor(i/7)*9+2*Math.sin(i);return e(x,y,1.9+(i%3)*.26,1.4+(i%2)*.20,'#f8e8cb');}).join('')+
 leg('nearfore','M-33 -27Q-25 -29 -24 -17L-29 3L-32 18L-33 37L-38 37L-38 18L-34 1Z','-28 -20',false,'M-38 35L-33 35L-32 39Q-31 42 -36 42L-41 42Z')+
 leg('nearhind','M31 -31Q45 -29 43 -17Q40 -6 30 5L37 18L30 26L29 37L24 37L25 24L31 18L22 7Q17 -2 24 -16Z','34 -19',false,'M24 35L29 35L30 39Q31 41 26 42L21 42Z')+
 coat('M-36 -17Q-44 -28 -41 -45L-34 -65Q-26 -71 -17 -60Q-17 -50 -22 -43L-23 -31L-21 -19Q-25 -10 -32 -13Z',k+'neck','fawn')+
 coat('M-39 -48Q-33 -45 -29 -38L-28 -19Q-34 -15 -38 -29L-42 -40Z',k+'throat','cream')+
 part('head','-29 -54',ears+coat('M-44 -66Q-37 -75 -26 -74Q-16 -73 -13 -65Q-11 -56 -18 -49Q-24 -44 -34 -46L-46 -49L-59 -55Q-62 -59 -56 -62Z',k+'head','fawn','face')+
 coat('M-58 -57Q-49 -62 -42 -57L-35 -49Q-43 -47 -49 -51L-59 -55Z',k+'muzzle','cream','face')+p('M-59 -59Q-63 -58 -61 -55L-57 -53L-53 -57L-55 -60Z','#534237')+eye(-37,-64,3.3)+mark('M-43 -67Q-37 -71 -31 -67','#74503b',.8,.75)+mark('M-53 -49Q-46 -45 -40 -47','#8c674e',.7));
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
 // Tree frog in low three-quarter crouch: short torso, broad wedge skull,
 // folded thigh/shank and four splayed foredigits with real terminal pads.
 const pad=(x,y)=>e(x,y,2.6,1.85,'#a5b96d','#41633d',.45);
 const digits=(x,y,ends)=>ends.map(([a,b])=>l('M'+x+' '+y+'Q'+n((a+x)/2)+' '+n((b+y)/2-2)+' '+a+' '+b,'#597941',2.1)+pad(a,b)).join('');
 return coat('M23 -5Q42 -21 53 -7Q62 7 43 20L33 29L47 32Q55 29 58 33L45 39L27 35Z',k+'farhind','green','skin',.14)+
 coat('M-25 -15Q-7 -26 14 -24Q33 -22 39 -7Q43 8 26 20Q12 29 -7 25Q-23 23 -28 12Z',k+'torso','green','skin',.20)+
 coat('M-26 8Q-6 12 9 16Q23 16 29 23Q8 37 -14 28Q-28 21 -26 8Z',k+'belly','belly','skin',.12)+
 part('head','-20 -7',p('M-18 -28Q-15 -39 -6 -34Q0 -30 -2 -22Z','#729344','#4b7038',.55)+e(-9,-30,4.1,2.3,'#b18e4c')+e(-9,-30,3.3,1.1,'#2b301c')+coat('M-56 -12Q-59 -18 -45 -24Q-45 -36 -33 -37Q-24 -38 -19 -28Q-5 -30 4 -23L14 -13Q8 -3 -7 1L-31 7Q-50 6 -56 -12Z',k+'head','green','skin',.18)+
 p('M-56 -12Q-36 -6 -23 -5Q-7 -4 10 -12L5 -5Q-12 3 -29 3Q-48 1 -56 -12Z','#415e36')+
 p('M-51 -8Q-32 5 -17 5Q-28 14 -43 4Z','#d9dca1')+
 p('M-19 -21Q-12 -24 -9 -17Q-10 -11 -16 -11Q-21 -13 -19 -21Z','#86a35c')+mark('M-19 -20Q-12 -23 -9 -17','#688745',.62,.65)+e(-33,-30,7.6,7.1,'#88a34d','#486837',.8)+e(-33,-30,5.9,5.1,'#bd9850','#8f6c33',.5)+e(-33,-30,5.1,1.9,'#232a1b')+e(-34,-32,1.65,1,'#f9f3c1')+e(-49,-17,1.25,.8,'#526a3d'))+
 p('M-11 12Q-4 15 -7 21L-14 29L-23 30L-25 26L-18 22Z','#648844','#486a39',.55)+digits(-20,28,[[-25,22],[-29,28],[-27,34]])+part('feet','22 5',coat('M8 -10Q26 -20 40 -9Q49 1 35 15L24 23L19 22L28 28L40 27Q46 31 39 35L21 35L11 29L5 18Z',k+'thigh','green','skin',.18)+
 mark('M16 -4Q31 -10 39 0Q44 11 28 20','#45693d',1,.7)+digits(30,33,[[43,24],[50,31],[46,40],[36,42]]))+
 part('paw','-25 5',coat('M-31 -2Q-22 -3 -19 7L-26 18L-38 29L-43 31L-45 26L-34 15Z',k+'fore','green','skin',.18)+digits(-38,30,[[-52,25],[-55,32],[-50,39],[-42,42]]))+
 mark('M-12 -16Q5 -22 19 -14M2 -9Q12 -12 22 -5','#c0d189',.8,.65);
}
function duck(k){
 // Young duck's low elongated body, small tail tufts, short upright neck,
 // broad flattened bill and webbed feet. No detached cap shape.
 return part('feet','-2 24',p('M-10 23L-7 34L-18 39Q-22 43 -11 42L1 40L4 35L1 24Z','#c78b49','#815633',.65)+p('M12 24L13 34L4 39Q1 43 11 42L25 39L22 35L21 24Z','#d69b52','#815633',.65)+mark('M-7 35L-12 40M-7 35L-1 40M14 35L10 40M14 35L21 38','#996535',.6))+
 coat('M-37 -16Q-27 -27 -16 -17Q2 -20 22 -12L36 -15L44 -21L42 -13L51 -16L47 -7Q53 9 39 23Q23 37 0 35Q-24 37 -38 20Q-47 7 -37 -16Z',k+'body','duck','feather',.24)+
 coat('M-40 -4Q-28 4 -18 16Q-6 29 16 32Q2 39 -19 32Q-38 27 -43 9Z',k+'belly','cream','feather')+
 part('wing','11 -3',coat('M-9 -10Q7 -22 28 -12Q39 -6 41 4L36 10L40 12L31 15L33 18L22 21L14 19Q-3 15 -9 4Z',k+'wing','duck','feather')+mark('M2 -4Q17 -8 29 3M2 1Q17 -2 31 8M6 7Q19 5 29 13','#ae8549',.7,.65))+
 part('head','-28 -12',coat('M-50 -25Q-53 -39 -40 -49L-35 -54L-32 -50L-25 -53L-22 -49Q-9 -46 -6 -33Q-5 -18 -18 -9L-27 -1Q-41 -2 -48 -15Z',k+'head','duck','feather',.26)+
 p('M-49 -25Q-58 -23 -64 -22Q-71 -21 -72 -17Q-70 -13 -62 -13L-47 -17L-44 -21Z','#d39a51','#996333',.65)+p('M-71 -17Q-62 -16 -46 -20L-49 -16Q-63 -10 -70 -14Z','#bb7d3d')+mark('M-70 -16Q-62 -15 -48 -20','#8b5d38',.65)+e(-54,-22,1.15,.7,'#885b38')+eye(-36,-32,3.35)+mark('M-44 -39Q-37 -46 -28 -46','#fff2bc',1,.7));
}
const art={bunny:k=>rabbit(k),lopBunny:lopRabbit,squirrel,hedgehog,dormouse,robin,fawn,fox,frog,duckling:duck};
export const woodlandSpecies=Object.freeze(Object.keys(art));
export const woodlandNames=Object.freeze({bunny:'Baby bunny',lopBunny:'Lop-eared bunny',squirrel:'Red squirrel',hedgehog:'Hedgehog',dormouse:'Hazel dormouse',robin:'Robin',fawn:'Fawn',fox:'Sleeping fox',frog:'Tree frog',duckling:'Duckling'});
export function woodlandArt(kind,key=kind){return Object.hasOwn(art,kind)?art[kind]('wood-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'')):null;}
