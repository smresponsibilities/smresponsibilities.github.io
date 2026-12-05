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
function rabbit(k){
 const fur='rabbit';
 return part('tail','43 22',coat('M39 16Q46 8 54 13Q63 20 55 27Q48 31 42 27Z',k+'tail','white','tail',.12))+
 coat('M-42 12Q-33 8 -27 18L-28 28Q-18 33 -21 39Q-25 43 -43 41L-51 39Q-54 34 -48 28Z',k+'farleg','gray')+
 coat('M-42 -16Q-33 -36 -14 -34Q3 -36 20 -23Q40 -19 48 0Q60 17 47 32Q31 46 7 40L-12 36Q-30 39 -41 28Q-51 15 -42 -16Z',k+'trunk',fur,'down',.16)+
 coat('M-43 -20Q-27 -19 -21 -4Q-12 11 -18 28Q-25 37 -37 29Q-45 23 -46 9Z',k+'throat','white','down',.14)+
 coat('M14 -20Q36 -17 44 -1Q54 18 37 33Q26 40 11 30Q1 22 4 7Q8 -8 14 -20Z',k+'thigh',fur,'tail',.13)+
 mark('M13 -17Q0 -2 5 15Q9 26 17 29','#775439',1,.55)+
 part('hindFeet','30 28',coat('M28 27Q39 28 39 36Q35 42 20 42L-4 42Q-12 40 -7 35Q4 31 16 32Z',k+'hind',fur)+pawLines(-4,37))+
 part('frontFeet','-29 10',coat('M-34 5Q-23 4 -22 14L-23 29L-16 35Q-12 40 -20 42L-36 42Q-43 41 -39 36L-35 28Z',k+'fore',fur)+pawLines(-34,37))+
 part('head','-27 -20',
 part('ear','-17 -40',coat('M-23 -39Q-19 -58 -12 -79Q-8 -89 -2 -84Q4 -78 -3 -60L-13 -37Z',k+'earf','gray')+coat('M-19 -44Q-14 -69 -8 -80Q-5 -82 -7 -72L-14 -45Z',k+'earfi','pink'))+
 part('ear','-37 -41',coat('M-40 -39Q-55 -63 -50 -82Q-48 -94 -40 -89Q-33 -82 -31 -61L-29 -41Z',k+'earn',fur)+coat('M-39 -46Q-48 -67 -46 -82Q-44 -87 -41 -81Q-36 -69 -34 -46Z',k+'earni','pink'))+
 coat('M-49 -39Q-36 -51 -20 -45Q-7 -40 -7 -25Q-7 -11 -20 -4Q-28 2 -40 -4Q-50 -7 -55 -16Q-60 -24 -55 -31Z',k+'skull',fur,'face',.16)+
 coat('M-53 -23Q-47 -28 -39 -20Q-34 -29 -26 -24Q-16 -18 -24 -10Q-32 -4 -40 -10Q-50 -7 -55 -16Z',k+'muzzle','white','face',.10)+
 eye(-26,-32,3.5)+e(-49,-32,2.2,2.9,'#4b3328')+e(-49.5,-33,.75,.75,'#fff2da')+
 mark('M-32 -36Q-26 -40 -20 -36','#725139',.75,.8)+
 part('nose','-41 -20',p('M-46 -22Q-41 -24 -36 -22Q-36 -19 -41 -17Q-45 -18 -46 -22Z','#75534a')+l('M-41 -17L-41 -13Q-45 -10 -49 -13M-41 -13Q-36 -10 -32 -14','#8a6655',.75))+
 whiskers(-51,-15)+g(l('M-30 -16Q-22 -20 -13 -19M-29 -14Q-20 -14 -11 -11M-30 -12Q-22 -8 -17 -4','#7e6a57',.4),.76));
}
// Relaxed lower lop with broad paired muzzle and heavy offset pendulous ears.
function lopRabbit(k){
 const fur='cream';
 return part('tail','44 24',coat('M40 19Q49 11 55 20Q59 27 50 30L43 28Z',k+'tail','white','tail',.12))+
 coat('M-41 15Q-31 11 -25 24L-26 33Q-16 36 -19 41L-39 42Q-47 40 -45 31Z',k+'farfoot','rabbit')+
 coat('M-47 -8Q-33 -22 -14 -22Q4 -31 29 -22Q49 -15 53 5Q57 23 42 34Q22 43 -7 38L-31 34Q-48 28 -51 14Z',k+'body',fur,'down',.14)+
 p('M-46 -2Q-35 2 -30 13L-24 27Q-35 34 -44 23Q-50 13 -46 -2Z','#f7e8d0')+
 coat('M21 -16Q39 -13 46 1Q53 17 39 29Q26 38 13 29Q7 22 9 11Q12 -4 21 -16Z',k+'haunch',fur,'tail',.12)+mark('M20 -13Q7 -1 10 17Q13 26 22 30','#b69c79',.8,.58)+
 part('hindFeet','31 29',coat('M31 27Q43 30 41 36Q37 42 20 42L-3 42Q-10 39 -5 35Q4 32 16 33Z',k+'hind',fur)+pawLines(-4,37))+
 part('frontFeet','-36 14',coat('M-42 8Q-32 7 -30 16L-34 29L-26 35Q-21 40 -31 42L-48 42Q-53 39 -48 34L-45 23Z',k+'fore',fur)+pawLines(-46,37))+
 part('head','-35 -13',
 part('ear','-23 -34',coat('M-26 -37Q-15 -45 -7 -34Q1 -22 -8 -10Q-12 0 -20 1Q-27 -7 -26 -37Z',k+'earf','rabbit')+coat('M-21 -34Q-12 -40 -12 -27Q-12 -15 -19 -7Q-23 -20 -21 -34Z',k+'earfin','pink'))+
 coat('M-55 -31Q-44 -44 -28 -40Q-14 -37 -12 -24Q-11 -13 -24 -6Q-37 2 -49 -4Q-58 -8 -62 -18Q-64 -26 -55 -31Z',k+'head',fur,'face',.15)+
 coat('M-59 -21Q-53 -25 -47 -18Q-40 -25 -33 -18Q-28 -10 -35 -6Q-44 -3 -48 -10Q-58 -6 -61 -15Z',k+'muzzle','white','face',.10)+
 eye(-35,-29,3.7)+e(-55,-29,1.8,2.25,'#594033')+e(-55.3,-30,.55,.6,'#fff2da')+
 part('nose','-49 -19',p('M-54 -21Q-49 -23 -44 -21Q-44 -18 -49 -16Q-53 -18 -54 -21Z','#775349')+l('M-49 -16L-49 -12Q-53 -9 -57 -12M-49 -12Q-44 -9 -40 -13','#946b59',.7))+whiskers(-57,-13)+
 part('ear','-30 -35',coat('M-34 -38Q-20 -47 -11 -35Q-6 -24 -14 -11Q-18 1 -25 12Q-34 23 -43 17Q-49 12 -43 -1L-38 -22Z',k+'earn',fur,'down',.15)+
 p('M-31 -34Q-20 -39 -17 -29Q-17 -15 -25 -3L-33 9Q-39 13 -38 5L-33 -11Z','#cda995')+mark('M-31 -34Q-20 -30 -24 -16L-36 8','#a17f69',.9,.65)));
}

function squirrel(k){
 // Three-quarter feeding posture. A broad upright brush follows a continuous
 // sweep from the rump; near/far limbs overlap rather than floating beside a ball.
 const tail='M9 34C30 29 48 12 46 -9C44 -28 23 -32 17 -48Q14 -60 23 -67L24 -63Q27 -74 36 -76L37 -72Q45 -81 55 -75L53 -71Q66 -73 73 -59L69 -58Q78 -48 76 -36L73 -38Q80 -23 70 -10L69 -13Q67 6 56 17L55 14Q43 34 19 40Z';
 return part('tail','20 30',coat(tail,k+'brush','red','tail',.22)+
 p('M23 31Q46 16 51 0Q55 -19 40 -31Q29 -41 27 -53Q25 -65 35 -69L38 -62L43 -70Q57 -73 64 -60Q51 -63 42 -50Q34 -36 47 -26Q63 -12 58 5Q51 24 29 36Z','#a96031')+
 p('M31 -59Q37 -76 52 -72Q66 -68 72 -53L68 -55Q71 -45 68 -37Q57 -48 49 -50Q42 -49 38 -41L32 -44Q28 -51 31 -59Z','#e4ad71')+
 mark('M24 32Q53 13 59 -10Q60 -30 46 -41M38 26Q71 3 68 -27M37 -61Q49 -72 62 -61','#eec397',.85,.7))+
 coat('M-22 -19Q-7 -30 11 -20Q27 -9 31 9Q34 26 18 35Q4 45 -17 39Q-33 31 -30 10Z',k+'trunk','red','down',.16)+
 p('M-22 -13Q-11 -7 -7 5Q3 24 -5 35Q-22 39 -30 22Q-35 7 -22 -13Z','#f6e1bf')+
 coat('M8 0Q24 -6 29 14Q31 28 17 34L5 33Q0 24 2 13Z',k+'thigh','darkRed','tail',.14)+
 coat('M17 27Q25 29 25 35L20 41L-4 42L-15 39Q-17 35 -9 33Z',k+'nearfoot','red')+
 coat('M-13 28Q-3 30 -2 36L-5 42L-28 41Q-32 37 -27 34Z',k+'farfoot','red')+
 l('M-26 35L-24 39M-20 35L-18 39M-10 36L-8 41M-2 36L0 40','#795035',.65)+
 part('head','-14 -20',
 part('ear','0 -42',coat('M-4 -40Q-8 -51 -3 -60L0 -56Q5 -67 7 -62L10 -55L12 -57Q15 -47 8 -39Z',k+'earfar','darkRed')+p('M0 -44Q-1 -56 4 -55Q9 -51 7 -43Z','#d6a08a'))+
 part('ear','-24 -42',coat('M-30 -41Q-34 -51 -29 -63L-26 -57Q-23 -68 -20 -65L-17 -58L-15 -59Q-11 -48 -18 -39Z',k+'earnear','red')+p('M-27 -44Q-27 -56 -23 -56Q-17 -54 -20 -44Z','#d8a092'))+
 coat('M-37 -39Q-26 -50 -11 -46Q2 -44 6 -32Q10 -18 -3 -11L-18 -6L-33 -12L-46 -22Q-51 -29 -43 -34Z',k+'skull','red','face',.16)+
 p('M-45 -28Q-37 -32 -31 -27L-25 -16Q-30 -10 -40 -15L-49 -23Z','#fae8c9')+
 p('M-17 -45Q-7 -44 -1 -36Q-6 -38 -14 -35Q-19 -36 -17 -45Z','#b16a3a')+
 eye(-31,-36,3.7)+mark('M-38 -34Q-33 -42 -25 -39','#71432d',.9,.8)+nose(-47,-27)+whiskers(-43,-23))+
 part('paw','-14 -9',
 coat('M-22 -15Q-11 -20 -5 -11L-9 1Q-15 6 -23 5L-32 0Q-35 -4 -28 -7L-20 -5Z',k+'fararm','red')+
 coat('M-37 -1Q-31 -10 -22 -6Q-13 3 -20 15Q-29 20 -36 11Z',k+'nut','gold','down',.15)+p('M-39 0Q-35 -11 -24 -9L-19 -2Q-29 6 -39 0Z','#775235')+
 l('M-36 -1l5 -5m0 6l5 -4m0 6l4 -4M-29 -8Q-28 -13 -24 -14','#bc925b',.9)+
 coat('M-7 -3Q3 -1 -1 8L-8 15L-20 17Q-28 15 -27 11Q-25 6 -19 7L-10 8Z',k+'neararm','red')+
 p('M-26 9L-29 10L-29 14L-24 15L-22 11Z','#b87848')+
 l('M-31 -3l4 3m-1 -5l4 3M-27 10l5 3m-1 -5l5 3','#744830',.75));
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
 coat('M-37 -44Q-36 -55 -33 -65Q-27 -72 -20 -65Q-17 -59 -22 -47L-25 -39Q-9 -47 7 -43Q29 -46 45 -36Q58 -26 49 -13Q43 -3 30 -7Q14 -2 0 -10Q-17 -5 -29 -11Q-41 -18 -40 -32Z',k+'torso','fawn')+
 coat('M-25 -14Q-7 -8 10 -13L36 -13Q25 -4 9 -8Q-7 -4 -25 -14Z',k+'belly','cream')+
 Array.from({length:19},(_,i)=>{const x=-23+i%7*9+(Math.floor(i/7)%2)*3,y=-35+Math.floor(i/7)*9+2*Math.sin(i);return e(x,y,1.9+(i%3)*.26,1.4+(i%2)*.20,'#f8e8cb');}).join('')+
 leg('nearfore','M-34 -27Q-24 -30 -23 -18L-29 -1L-33 17L-34 36L-39 37L-39 17L-36 0Z','-28 -20',false,'M-38 35L-33 35L-32 39Q-31 42 -36 42L-41 42Z')+
 leg('nearhind','M31 -31Q45 -29 43 -17Q40 -6 30 5L39 16L32 25L30 36L25 37L26 24L33 17L22 7Q17 -2 24 -16Z','34 -19',false,'M24 35L29 35L30 39Q31 41 26 42L21 42Z')+
 mark('M-32 -43Q-26 -35 -29 -24Q-32 -16 -28 -11','#946343',.7,.58)+
 coat('M-37 -57Q-30 -55 -28 -44L-30 -29Q-30 -21 -25 -13Q-35 -14 -38 -29L-40 -43Z',k+'throat','cream')+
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
