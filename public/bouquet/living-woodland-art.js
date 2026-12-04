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
function material(d,key,colors,flow='down',density=.46){
 const [hi,mid,lo]=palette[colors]||colors,id=key+'-p';
 const nums=(d.match(/-?(?:\d*\.?\d+)/g)||[]).map(Number),xs=nums.filter((_,i)=>i%2===0),ys=nums.filter((_,i)=>i%2);
 const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cx=(x0+x1)/2,cy=(y0+y1)/2;
 const width=Math.max(1,x1-x0),height=Math.max(1,y1-y0),skin=flow==='skin',feather=flow==='feather',tail=flow==='tail';
 const count=Math.min(850,Math.max(24,Math.ceil(width*height*density*.92)));
 const layers=['','','','','',''];
 for(let i=0;i<count;i++){
  const x=x0+width*hash(i,1),y=y0+height*hash(i,2),u=(x-cx)/width,v=(y-cy)/height;
  // Coherent growth field: cheek fur fans from muzzle, tail follows a curved sweep,
  // feather barbs follow the wing, short guard hairs overlap the longer base coat.
  const angle=(tail?1.10+u*1.8-v*.85:flow==='face'?.45+u*.95+v*1.1:feather?.52+v*.85:skin?.2:1.22+u*.90-v*.12)+(hash(i,3)-.5)*.42;
  const len=(skin?1.05:tail?7.1:feather?4.6:3.7)*(.48+hash(i,4)*1.20);
  const dx=Math.cos(angle)*len,dy=Math.sin(angle)*len,thick=(skin?.65:feather?.52:.42)*(.60+hash(i,5)*.8),nx=-Math.sin(angle)*thick,ny=Math.cos(angle)*thick;
  const bend=(hash(i,6)-.5)*.22,px=dx*.47+dy*bend,py=dy*.47-dx*bend;
  const tone=(u+v*.6+.45*(hash(i,7)-.5)),index=tone<-.20?i%2: tone>.22?4+i%2:2+i%2;
  layers[index]+='M'+n(x)+' '+n(y)+'q'+n(px+nx)+' '+n(py+ny)+' '+n(dx)+' '+n(dy)+'q'+n(-dx*.58+nx*.22)+' '+n(-dy*.58+ny*.22)+' '+n(-dx)+' '+n(-dy)+'Z';
 }
 return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath><radialGradient id="'+id+'-g" cx=".28" cy=".19" r=".95"><stop stop-color="'+hi+'"/><stop offset=".38" stop-color="'+hi+'"/><stop offset=".73" stop-color="'+mid+'"/><stop offset="1" stop-color="'+lo+'"/></radialGradient><linearGradient id="'+id+'-shade" x1="0" y1="0" x2=".65" y2="1"><stop stop-color="'+hi+'" stop-opacity=".18"/><stop offset=".42" stop-color="'+hi+'" stop-opacity="0"/><stop offset="1" stop-color="'+lo+'" stop-opacity=".44"/></linearGradient></defs>'+
 p(d,'url(#'+id+'-g)')+p(d,'url(#'+id+'-shade)')+'<g clip-path="url(#'+id+')">'+layers.map((a,i)=>g(p(a,[hi,mid,hi,mid,lo,lo][i]),[.62,.26,.40,.24,.30,.42][i])).join('')+'</g>'+g(l(d,lo,.42),.30);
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
function rabbit(k,lop=false){
 const color=lop?'cream':'rabbit',under='white',far=lop?'rabbit':'gray';
 // Crouched lagomorph: high rump and a continuous arched back, compact neck,
 // elongated folded hind foot pointing forward under the haunch.
 const earF=lop?'M-25 -34Q-17 -53 -7 -44C6 -36 4 -18 -2 -4Q-11 8 -17 -1Q-19 -19 -25 -34Z':'M-25 -34C-25 -52 -23 -81 -14 -86C-4 -86 -7 -66 -11 -52L-16 -33Z';
 const earN=lop?'M-30 -39C-16 -47 -8 -34 -11 -14C-14 1 -19 16 -31 13Q-40 11 -37 -7L-35 -28Z':'M-34 -36C-45 -49 -55 -76 -48 -87C-41 -94 -29 -72 -25 -52L-23 -37Z';
 const body='M-39 -12C-30 -23 -19 -27 -5 -28C9 -35 29 -31 40 -17C54 -3 58 16 48 30C38 43 14 43 -4 38L-23 33Q-34 31 -42 17Q-47 4 -39 -12Z';
 return part('tail','46 18',coat('M43 13Q49 4 56 7Q65 11 60 21Q55 28 46 25Z',k+'tail',under,'tail'))+
 coat('M-23 9Q-16 9 -13 21L-17 34L-9 36Q-6 42 -22 42L-35 41Q-37 37 -30 33L-28 21Z',k+'farleg',far)+
 coat(body,k+'trunk',color)+
 coat('M-41 -7Q-32 -9 -25 3Q-21 13 -16 25Q-21 35 -32 29Q-44 19 -41 -7Z',k+'throat',under)+
 coat('M14 -16C32 -20 50 -5 48 15Q46 33 28 35C16 35 2 27 5 11Q6 -6 14 -16Z',k+'thigh',color,'tail')+
 mark('M12 -13Q-1 2 7 20Q10 28 21 30','#765438',.9,.52)+
 part('hindFeet','28 25',coat('M28 24Q38 24 40 33Q37 40 26 41L-3 42Q-12 41 -9 36Q-7 32 8 31L21 28Z',k+'hind',color)+toe(-7,36))+
 part('frontFeet','-29 12',coat('M-34 7Q-25 6 -24 15L-28 30Q-29 35 -22 36Q-18 40 -25 42L-39 42Q-44 40 -40 36L-36 28Z',k+'fore',color)+toe(-40,36))+
 part('head','-27 -16',
 part('ear','-22 -36',coat(earF,k+'earf',far)+coat(lop?'M-22 -36Q-12 -43 -8 -34Q-4 -20 -10 -7Q-14 -20 -22 -36Z':'M-21 -42Q-20 -71 -14 -79Q-10 -80 -14 -61L-18 -41Z',k+'earfi','pink'))+
 (!lop?part('ear','-30 -37',coat(earN,k+'earn',color)+coat('M-32 -44Q-44 -60 -46 -80Q-41 -83 -34 -67L-27 -45Z',k+'earni','pink')):'')+
 coat('M-48 -30C-39 -44 -23 -46 -13 -33Q-6 -23 -15 -10Q-21 1 -36 1Q-48 -1 -54 -8L-63 -13Q-66 -19 -58 -22Z',k+'skull',color,'face')+
 coat('M-59 -18Q-49 -24 -42 -16Q-36 -9 -42 -4Q-51 0 -60 -8L-64 -13Z',k+'muzzle',under,'face')+
 eye(-39,-28,3.5)+mark('M-46 -33Q-40 -38 -33 -34','#76523c',.9,.85)+
 part('nose','-62 -17',p('M-66 -19Q-61 -22 -58 -18L-62 -14Q-65 -15 -66 -19Z','#674840')+l('M-62 -14L-61 -10Q-55 -7 -51 -10','#8d6855',.7))+whiskers(-58,-13)+
 (lop?part('ear','-31 -38',coat(earN,k+'earn',color)+mark('M-29 -34Q-19 -23 -30 6','#98785d',1,.65)):''));
}
function squirrel(k){
 // Upright feeding pose with distinct long heel, flexed elbow, and S-shaped brush.
 return part('tail','19 30',coat('M15 34C38 34 60 13 55 -10C52 -26 29 -31 25 -47C19 -65 36 -83 55 -75C79 -65 83 -33 76 -12C68 15 46 40 20 40Z',k+'brush','red','tail',.33)+coat('M26 -50Q30 -70 48 -70Q62 -65 68 -48Q58 -58 49 -53Q39 -43 42 -32Z',k+'brushlight','darkRed','tail',.16)+mark('M22 34Q56 13 60 -16Q60 -37 45 -46M32 30Q72 2 69 -29M42 -71Q62 -69 70 -49','#d99a58',1,.7))+
 coat('M-14 -25Q2 -31 15 -17C30 -2 35 21 20 33Q8 45 -12 39Q-30 31 -26 12L-22 -9Z',k+'body','red')+
 coat('M-21 -19Q-12 -17 -7 -6Q3 9 -4 25Q-10 37 -20 31Q-28 18 -24 1Z',k+'chest','white')+
 coat('M3 2Q21 -7 27 13Q32 29 17 34L6 31Z',k+'thigh','darkRed','tail')+
 coat('M15 28Q25 31 24 37Q18 42 5 42L-21 42Q-26 40 -21 36L-4 32Z',k+'foot','red')+toe(-20,36)+
 part('head','-17 -22',
 part('ear','-13 -40',coat('M-20 -41Q-25 -55 -20 -64L-17 -57L-13 -66L-9 -56L-6 -60Q0 -48 -8 -39Z',k+'ear','red')+coat('M-17 -43Q-18 -55 -14 -56Q-9 -53 -11 -43Z',k+'earinside','pink'))+
 coat('M-36 -39C-26 -51 -10 -51 -1 -38Q7 -25 -5 -15Q-17 -6 -31 -13L-45 -22Q-48 -29 -36 -39Z',k+'head','red','face')+
 coat('M-44 -28Q-33 -31 -26 -21Q-24 -14 -33 -13L-45 -21Z',k+'jaw','white','face')+eye(-29,-37,3.7)+nose(-45,-26)+whiskers(-41,-24))+
 part('paw','-14 -9',coat('M-18 -12Q-8 -17 -6 -8L-9 3Q-16 10 -26 8L-31 4Q-34 0 -27 -2L-18 -3Z',k+'arm','red')+
 coat('M-38 1Q-32 -8 -23 -1Q-15 8 -23 18Q-31 21 -37 12Z',k+'acorn','gold')+p('M-40 2Q-35 -9 -25 -5L-21 1Q-30 8 -40 2Z','#775235')+mark('M-37 0l6 -4m-1 7l6 -5m-1 6l4 -4','#d7af75',.7)+l('M-30 -5Q-30 -10 -26 -12','#6a482d',1.2)+
 coat('M-10 5Q-5 9 -12 15L-25 17Q-30 15 -27 11L-19 10Z',k+'hand','red')+toe(-27,12));
}
function hedgehog(k){
 // Low, forward-facing wedge-shaped mammal rather than a spherical shell.
 const pts=[];for(let i=0;i<=39;i++){const a=Math.PI+i*Math.PI/39,r=1+(i%2?.065:0),x=12+44*Math.cos(a)*r,y=11+41*Math.sin(a)*r;pts.push([n(x),n(y)]);}
 const outline='M-32 11'+pts.map(([x,y])=>'L'+x+' '+y).join('')+'Q61 22 48 33Q29 43 4 37L-24 27Z';
 let quills=['','',''];for(let i=0;i<380;i++){const x=-31+88*hash(i,5),y=-31+69*hash(i,6),a=-.90+(x-12)*.018+(y-4)*.017,len=5+hash(i,7)*7,dx=Math.cos(a)*len,dy=Math.sin(a)*len;quills[i%3]+='M'+n(x)+' '+n(y)+'q'+n(dx*.36-dy*.16)+' '+n(dy*.36+dx*.16)+' '+n(dx)+' '+n(dy);}
 return part('feet','-17 29',coat('M-27 25Q-18 24 -13 32L-15 38L-7 39Q-8 43 -24 42Q-31 39 -27 25Z',k+'footf','gray')+toe(-24,38))+
 part('feet','35 28',coat('M28 24Q39 24 42 34L47 38Q43 43 31 42Q25 36 28 24Z',k+'footb','gray')+toe(38,37))+
 coat(outline,k+'mantle','black','tail',.13)+'<defs><clipPath id="'+k+'quillclip"><path d="'+outline+'"/></clipPath></defs><g clip-path="url(#'+k+'quillclip)">'+l(quills[0],'#392c25',1.4)+l(quills[1],'#b89a73',1.1)+l(quills[2],'#e4c8a0',.65)+'</g>'+
 coat('M-31 -5Q-21 -7 -13 10Q-11 28 -26 34Q-42 35 -50 23L-64 16Q-68 13 -60 9L-47 5Q-39 -4 -31 -5Z',k+'face','gray','face')+
 coat('M-30 -5Q-35 -17 -43 -9Q-47 -1 -37 4Z',k+'ear','rabbit','face')+e(-39,-4,3.2,4.1,'#9c7269')+
 coat('M-61 11Q-48 7 -43 16Q-42 24 -49 24L-65 16Z',k+'muzzle','cream','face')+eye(-45,8,2.9)+part('nose','-64 13',nose(-64,13))+whiskers(-60,15);
}
function dormouse(k){
 // A small quadruped with a long tapered furry tail; no squirrel-like upright posture.
 return part('tail','32 21',coat('M31 17C52 24 76 14 75 -4C74 -18 59 -24 51 -14Q45 -5 57 -1Q64 1 60 7Q52 17 35 10Z',k+'tail','gold','tail',.30)+mark('M36 19Q65 20 69 -2Q71 -12 62 -17','#b08045',.75))+
 coat('M-29 6C-16 -15 12 -19 30 -7C44 2 47 24 32 33Q18 42 -8 36Q-25 34 -32 22Z',k+'body','gold')+
 coat('M-30 15Q-13 21 4 24Q18 27 32 23Q23 37 1 38Q-21 35 -30 26Z',k+'belly','cream')+
 coat('M20 13Q39 13 36 30L43 36Q43 42 30 42L12 41Q9 37 17 34Z',k+'hind','gold')+toe(31,36)+
 part('paw','-21 19',coat('M-25 16Q-16 16 -17 25L-23 34L-16 38Q-15 42 -30 42Q-36 40 -33 35L-29 25Z',k+'paw','gold')+toe(-30,37))+
 part('head','-27 3',coat('M-39 -9Q-43 -28 -31 -29Q-20 -29 -20 -13Z',k+'earfar','gold')+
 coat('M-49 -9Q-38 -23 -20 -16C-9 -9 -8 5 -18 16Q-31 26 -45 16L-61 7Q-64 2 -56 -2Z',k+'head','gold','face')+
 coat('M-23 -13Q-30 -33 -13 -34Q0 -32 -5 -17Q-10 -10 -23 -13Z',k+'earnear','gold')+coat('M-20 -16Q-23 -29 -13 -29Q-5 -27 -10 -19Z',k+'earinside','pink')+
 coat('M-58 1Q-48 -2 -42 7Q-38 15 -48 16L-61 8Z',k+'muzzle','cream','face')+eye(-39,-7,4)+nose(-61,4)+whiskers(-57,7));
}
function robin(k){
 // A bird's streamlined breast-to-tail silhouette, tapered pointed bill, tarsus
 // and individual toes. The folded wing is a layered flight-feather fan.
 let feathers='';for(let i=0;i<8;i++){const x=5+i*2.5,y=-6+i*2.4;feathers+=p('M'+n(x)+' '+n(y)+'Q'+n(x+16)+' '+n(y+5)+' '+n(x+29-i*.7)+' '+n(y+17-i*.5)+'Q'+n(x+15)+' '+n(y+17)+' '+n(x-2)+' '+n(y+5)+'Z',i%2?'#76674e':'#8a7859','#564a37',.38)+mark('M'+n(x+2)+' '+n(y+3)+'Q'+n(x+15)+' '+n(y+7)+' '+n(x+24-i*.7)+' '+n(y+13-i*.5),'#c2ac83',.55);}
 return part('tail','29 7',coat('M25 3L64 9Q69 13 65 17L60 19L62 24L54 26L28 17Z',k+'tail','olive','feather')+mark('M32 9L64 14M33 13L60 21','#c1ad83',.65))+
 part('feet','2 24',l('M-7 23L-4 33L-12 39L-22 40M-12 39L-6 42M-12 39L-13 43M10 23L12 33L7 39L-2 41M7 39L15 41M7 39L8 43','#8a674b',1.45)+mark('M-6 29L-3 30M10 29L13 30','#e3be8e',.65))+
 coat('M-34 -17C-20 -31 5 -25 23 -10Q35 -1 40 13Q25 24 9 31C-9 40 -31 31 -39 14Q-44 0 -34 -17Z',k+'body','olive','feather')+
 coat('M-39 3Q-20 3 -11 13Q-2 25 14 28Q-7 40 -24 29Q-37 21 -39 3Z',k+'belly','cream','feather')+
 coat('M-35 -17Q-24 -23 -13 -12Q0 3 -8 19Q-19 28 -32 18Q-44 3 -35 -17Z',k+'bib','rust','feather')+
 part('wing','10 -9',coat('M-4 -18Q13 -25 27 -12Q40 0 42 14Q27 26 11 18Q-5 8 -4 -18Z',k+'wing','olive','feather')+feathers+
 Array.from({length:12},(_,i)=>mark('M'+n(-1+i%4*5)+' '+n(-14+Math.floor(i/4)*5)+'q3 5 7 1','#d4bb91',.65)).join(''))+
 part('head','-25 -13',coat('M-44 -25Q-38 -42 -20 -43Q-3 -40 3 -27Q7 -14 -7 -6Q-27 4 -42 -11Z',k+'head','olive','feather')+
 coat('M-44 -25Q-36 -33 -25 -27Q-16 -19 -19 -9Q-29 0 -42 -10Z',k+'mask','rust','feather')+
 p('M-44 -24L-63 -19L-44 -15L-39 -19Z','#594b39','#3e372c',.5)+mark('M-61 -19L-43 -19','#c3ab85',.6)+eye(-33,-28,3.15));
}
function fawn(k){
 // Standing ungulate. A compact torso above four individually articulated
 // long limbs. Hocks bend backwards; forelimbs have distinct carpus/hoof.
 const leg=(id,d,origin,far,hoof)=>part('feet',origin,coat(d,k+id,far?'gray':'fawn','down',.15)+p(hoof,'#4a3a31','#392e28',.4));
 const ears=part('ear','-27 -63',coat('M-30 -62Q-39 -80 -54 -83Q-60 -77 -47 -66L-34 -58Z',k+'earfar','fawn')+coat('M-34 -64Q-43 -76 -51 -78Q-49 -71 -38 -64Z',k+'earfarin','pink'))+
 part('ear','-13 -64',coat('M-18 -64Q-11 -82 2 -85Q9 -81 1 -72Q-4 -64 -14 -60Z',k+'earnear','fawn')+coat('M-14 -66Q-8 -78 0 -80Q-1 -73 -10 -67Z',k+'earnearin','pink'));
 return leg('farfore','M-26 -16Q-18 -18 -16 -8L-19 9L-16 24L-17 39L-25 39L-24 24L-28 10Z','-22 -12',true,'M-25 36L-17 36L-16 42L-26 42Z')+
 leg('farhind','M27 -18Q40 -15 38 -4L30 9L36 22L31 39L23 39L27 23L21 10L22 -4Z','29 -12',true,'M23 36L31 36L31 42L21 42Z')+
 part('tail','43 -27',coat('M38 -32Q51 -36 56 -29Q53 -19 43 -19Z',k+'tail','fawn')+p('M46 -31Q54 -32 54 -28L48 -24Z','#f5e4c6'))+
 coat('M-35 -37C-18 -48 15 -46 36 -38Q52 -29 48 -13Q44 -2 30 -1Q14 4 -1 -5Q-16 -3 -27 -7Q-40 -12 -35 -37Z',k+'torso','fawn')+
 coat('M-23 -10Q-5 -4 11 -10Q25 -16 38 -10Q33 2 16 1Q-4 4 -23 -10Z',k+'belly','cream')+
 Array.from({length:19},(_,i)=>{const x=-23+i%7*9+(Math.floor(i/7)%2)*3,y=-35+Math.floor(i/7)*9+2*Math.sin(i);return e(x,y,1.9+(i%3)*.26,1.4+(i%2)*.20,'#f8e8cb');}).join('')+
 leg('nearfore','M-33 -25Q-22 -27 -21 -16L-27 7L-31 23L-28 39L-36 39L-39 23L-34 6Z','-28 -20',false,'M-36 36L-28 36L-27 42L-38 42Z')+
 leg('nearhind','M31 -30Q48 -26 45 -13Q43 -2 33 9L40 21L36 39L28 39L30 23L22 10Q19 -1 24 -10Z','34 -19',false,'M28 36L36 36L37 42L27 42Z')+
 coat('M-39 -19Q-47 -31 -43 -47L-34 -63Q-25 -69 -17 -57Q-18 -45 -20 -37L-17 -18Q-23 -8 -32 -12Z',k+'neck','fawn')+
 coat('M-39 -51Q-29 -48 -27 -38L-28 -19Q-36 -18 -38 -29L-43 -43Z',k+'throat','cream')+
 part('head','-29 -54',ears+coat('M-46 -64Q-36 -76 -21 -72Q-9 -68 -10 -55Q-11 -44 -24 -42L-43 -46L-57 -51Q-60 -57 -51 -59Z',k+'head','fawn','face')+
 coat('M-54 -54Q-44 -59 -35 -51Q-31 -45 -39 -44L-55 -49Z',k+'muzzle','cream','face')+eye(-36,-61,3.8)+nose(-56,-54)+mark('M-53 -49Q-46 -45 -40 -47','#8c674e',.7));
}
function fox(k){
 // Sleeping fox is a curled lateral pose, with the narrow muzzle tucked across
 // its forepaws rather than a front-facing triangular mask.
 return coat('M-37 5C-36 -15 -17 -32 9 -34C36 -37 58 -20 60 5Q63 30 39 39Q18 45 -7 36L-27 30Z',k+'body','red','tail')+
 coat('M15 -15Q36 -23 48 -7Q58 14 42 27Q29 35 11 24Q2 10 15 -15Z',k+'haunch','darkRed','tail')+
 coat('M-34 0Q-19 -8 -11 5Q-7 19 -24 27L-38 24Z',k+'chest','white','tail')+
 coat('M-17 19Q-8 17 -5 24L-11 31L-30 31Q-36 28 -30 25Z',k+'paws','darkRed')+p('M-31 25L-15 25Q-10 29 -17 32L-31 32Z','#49372d')+
 part('head','-24 -8',
 part('ear','-34 -21',coat('M-41 -19Q-49 -39 -43 -50Q-31 -45 -25 -23Z',k+'earf','darkRed')+coat('M-39 -26Q-43 -42 -41 -44Q-33 -36 -31 -27Z',k+'earfi','pink'))+
 part('ear','-12 -23',coat('M-18 -25Q-14 -43 -2 -48Q4 -39 -2 -21Z',k+'earn','red')+coat('M-13 -27Q-9 -39 -3 -41Q-2 -32 -7 -26Z',k+'earni','pink'))+
 coat('M-45 -22Q-28 -34 -12 -26Q4 -17 -5 -5L-20 8L-40 17Q-49 20 -51 13L-42 4Q-53 -8 -45 -22Z',k+'head','red','face')+
 coat('M-43 -6Q-32 -7 -24 0L-39 15Q-47 19 -51 13Z',k+'muzzle','white','face')+
 mark('M-39 -15Q-32 -10 -25 -14','#4b3226',1.15,1)+nose(-48,14)+whiskers(-46,11))+
 part('tail','47 14',coat('M48 -2C69 8 67 28 47 39Q17 56 -16 43Q-41 36 -53 22Q-56 14 -48 13Q-29 17 -9 24Q24 36 48 -2Z',k+'brush','red','tail',.33)+coat('M-53 22Q-57 14 -48 13Q-35 16 -24 21L-31 25L-22 30L-32 33L-27 38Q-43 31 -53 22Z',k+'tip','white','tail')+mark('M-13 36Q18 49 44 29M3 32Q28 38 49 17','#b77242',1,.6));
}
function frog(k){
 // Tree frog in low three-quarter crouch: short torso, broad wedge skull,
 // folded thigh/shank and four splayed foredigits with real terminal pads.
 const pad=(x,y)=>e(x,y,2.6,1.85,'#a5b96d','#41633d',.45);
 const digits=(x,y,ends)=>ends.map(([a,b])=>l('M'+x+' '+y+'Q'+n((a+x)/2)+' '+n((b+y)/2-2)+' '+a+' '+b,'#597941',2.1)+pad(a,b)).join('');
 return coat('M23 -5Q42 -21 53 -7Q62 7 43 20L33 29L47 32Q55 29 58 33L45 39L27 35Z',k+'farhind','green','skin',.14)+
 coat('M-22 -16Q0 -31 26 -20Q43 -10 39 9Q35 27 9 30Q-17 31 -28 15Z',k+'torso','green','skin',.20)+
 coat('M-26 8Q-6 12 9 16Q23 16 29 23Q8 37 -14 28Q-28 21 -26 8Z',k+'belly','belly','skin',.12)+
 part('head','-20 -7',coat('M-54 -12Q-54 -22 -43 -25Q-42 -39 -29 -40Q-20 -39 -15 -30Q0 -34 8 -23Q15 -11 3 -3Q-9 10 -33 8Q-52 3 -54 -12Z',k+'head','green','skin',.18)+
 p('M-54 -12Q-35 -7 -22 -1Q-4 4 7 -9L3 -2Q-15 10 -33 6Q-48 1 -54 -12Z','#415e36')+
 p('M-51 -8Q-32 5 -17 5Q-28 14 -43 4Z','#d9dca1')+
 e(-14,-17,5.2,5.8,'#7d9b51','#537342',.7)+e(-32,-30,9,9,'#afc778','#486837',.8)+e(-32,-30,6.8,6.1,'#bd9850','#8f6c33',.5)+e(-32,-30,5.7,2.1,'#232a1b')+e(-34,-32,1.65,1,'#f9f3c1')+e(-49,-17,1.25,.8,'#526a3d'))+
 part('feet','22 5',coat('M11 -7Q31 -20 43 -6Q54 8 34 23Q25 28 13 21L24 29L40 28Q47 32 38 37L18 37Q10 34 7 24Z',k+'thigh','green','skin',.18)+
 mark('M16 -4Q31 -10 39 0Q44 11 28 20','#45693d',1,.7)+digits(30,33,[[43,24],[50,31],[46,40],[36,42]]))+
 part('paw','-25 5',coat('M-31 1Q-19 -1 -17 9L-21 22L-35 32Q-42 34 -44 28L-32 18Z',k+'fore','green','skin',.18)+digits(-38,30,[[-52,25],[-55,32],[-50,39],[-42,42]]))+
 mark('M-12 -16Q5 -22 19 -14M2 -9Q12 -12 22 -5','#c0d189',.8,.65);
}
function duck(k){
 // Young duck's low elongated body, small tail tufts, short upright neck,
 // broad flattened bill and webbed feet. No detached cap shape.
 return part('feet','-2 24',p('M-10 23L-7 34L-18 39Q-22 43 -11 42L1 40L4 35L1 24Z','#c78b49','#815633',.65)+p('M12 24L13 34L4 39Q1 43 11 42L25 39L22 35L21 24Z','#d69b52','#815633',.65)+mark('M-7 35L-12 40M-7 35L-1 40M14 35L10 40M14 35L21 38','#996535',.6))+
 coat('M-35 -8Q-26 -20 -9 -17Q9 -17 26 -9L42 -15L39 -8L48 -12L43 -3Q48 12 35 25Q18 39 -6 36Q-29 33 -37 16Q-42 3 -35 -8Z',k+'body','duck','feather',.24)+
 coat('M-35 0Q-19 4 -8 16Q3 29 21 30Q0 42 -22 31Q-39 21 -35 0Z',k+'belly','cream','feather')+
 part('wing','11 -3',coat('M-5 -11Q11 -19 30 -6Q42 4 33 15Q18 25 4 17Q-7 9 -5 -11Z',k+'wing','duck','feather')+mark('M2 -4Q17 -8 29 3M2 1Q17 -2 31 8M6 7Q19 5 29 13','#ae8549',.7,.65))+
 part('head','-28 -12',coat('M-49 -22Q-52 -38 -39 -48L-35 -53L-30 -49L-24 -52L-21 -48Q-3 -42 -7 -24Q-10 -8 -24 -5Q-39 -5 -49 -16Z',k+'head','duck','feather',.26)+
 p('M-49 -26Q-58 -22 -69 -21Q-76 -19 -73 -14Q-65 -9 -54 -12L-44 -18Z','#d39a51','#996333',.65)+mark('M-72 -15Q-62 -15 -48 -20','#8b5d38',.75)+e(-54,-22,1.15,.7,'#885b38')+eye(-36,-31,3.5)+mark('M-44 -39Q-37 -46 -28 -46','#fff2bc',1,.7));
}
const art={bunny:k=>rabbit(k),lopBunny:k=>rabbit(k,true),squirrel,hedgehog,dormouse,robin,fawn,fox,frog,duckling:duck};
export const woodlandSpecies=Object.freeze(Object.keys(art));
export const woodlandNames=Object.freeze({bunny:'Baby bunny',lopBunny:'Lop-eared bunny',squirrel:'Red squirrel',hedgehog:'Hedgehog',dormouse:'Hazel dormouse',robin:'Robin',fawn:'Fawn',fox:'Sleeping fox',frog:'Tree frog',duckling:'Duckling'});
export function woodlandArt(kind,key=kind){return Object.hasOwn(art,kind)?art[kind]('wood-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'')):null;}
