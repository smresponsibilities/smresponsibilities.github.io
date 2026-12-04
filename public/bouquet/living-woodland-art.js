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
function rabbit(k,lop=false){
 const coat=lop?'cream':'rabbit',dark=lop?'rabbit':'gray';
 const earFar=lop?'M-14 -37C-2 -45 12 -33 12 -16C11 -3 3 6 -3 1C-8 -5 -11 -22 -14 -37Z':'M-14 -35C-13 -49 -13 -70 -4 -73C4 -75 5 -64 1 -51L-6 -32Z';
 const earNear=lop?'M-14 -36C-3 -38 3 -28 3 -16C3 -4 0 10 -9 11C-20 12 -19 -7 -19 -20Q-19 -30 -14 -36Z':'M-26 -36C-35 -47 -44 -64 -37 -72C-29 -79 -19 -60 -15 -38Z';
 return part('tail','33 19',m('M27 13C36 5 47 11 48 21C49 29 38 33 28 29Z',k+'t','white','tail'))+
 m('M-22 -22C-9 -30 3 -26 15 -17C29 -12 43 4 43 22C43 35 28 42 9 41C-5 41 -17 37 -26 29C-35 17 -29 -5 -22 -22Z',k+'b',coat)+
 m('M-29 -16C-21 -17 -12 -8 -11 3C-15 14 -9 22 -13 31C-17 37 -24 35 -29 24C-34 12 -33 -5 -29 -16Z',k+'ch','white')+
 m('M8 0C23 -8 38 7 38 22C37 34 24 39 8 36C-2 32 -4 13 8 0Z',k+'h',coat)+
 part('frontFeet','-20 15',m('M-20 12C-15 11 -13 19 -15 29C-15 34 -10 35 -12 39C-17 44 -30 42 -30 38C-30 34 -23 31 -23 24Z',k+'p',coat)+pawLines(-26,37))+
 part('hindFeet','15 32',m('M8 32C20 31 32 32 36 37C39 43 25 45 12 43C5 42 2 37 8 32Z',k+'hp',coat)+pawLines(26,39))+
 part('head','-22 -11',
 part('ear','-10 -35',m(earFar,k+'ef',dark,'down')+m(lop?'M-9 -33C4 -37 8 -24 6 -9C4 -1 0 -1 -2 -10Z':'M-8 -39C-8 -51 -7 -66 -4 -67C0 -66 -1 -52 -6 -39Z',k+'efi','pink','down'))+
 (!lop?part('ear','-24 -35',m(earNear,k+'en',coat,'down')+m('M-26 -42C-32 -50 -39 -65 -35 -67C-31 -69 -23 -55 -20 -42Z',k+'eni','pink','down')):'')+
 m('M-43 -23C-40 -34 -27 -43 -13 -37C-2 -33 4 -24 2 -13C2 -4 -6 4 -18 6C-27 8 -38 2 -45 -5Q-52 -10 -46 -16Z',k+'f',coat,'face')+
 m('M-45 -15C-35 -19 -23 -11 -25 -4C-28 5 -41 3 -46 -3C-50 -7 -49 -12 -45 -15Z',k+'mu','white','face')+
 g(l('M-40 -26Q-30 -37 -18 -30M-37 -16Q-27 -10 -17 -16M-17 1Q-6 -2 -2 -13','#f2dfbd',.85),.58)+eye(-28,-23,3.8)+part('nose','-47 -12',nose(-47,-12)+l('M-47 -10Q-46 -5 -42 -5M-46 -6Q-41 -3 -38 -5','#8e6b5d',.65))+whiskers(-42,-8)+
 (lop?part('ear','-14 -35',m(earNear,k+'en',coat,'down')+g(l('M-13 -32C-8 -23 -8 -5 -11 6','#9d8474',.7),.6)):''));
}
function squirrel(k){
 return part('tail','23 20',m('M16 25C38 28 49 12 43 -3C39 -12 24 -11 15 -20C-2 -36 11 -60 32 -65C51 -69 67 -54 69 -34C76 -5 61 26 39 35C29 39 21 36 16 31Z',k+'t','red','tail',.55)+
 g(l('M22 28C53 18 62 -14 43 -37M26 21C46 8 50 -9 34 -22M25 29C58 24 68 -9 57 -34M13 -35C16 -54 41 -63 55 -45M15 -30C18 -46 38 -51 48 -39M31 -59C52 -63 64 -43 63 -26M19 -24C28 -19 43 -25 48 -14','#f3c896',1),.5))+
 m('M-14 -17C2 -24 16 -13 24 5C34 27 18 43 -2 41C-20 40 -28 27 -24 12Z',k+'b','red')+
 m('M-21 -12C-8 -18 1 -3 2 13C2 27 -5 39 -16 36C-27 25 -28 2 -21 -12Z',k+'ch','white')+
 m('M6 15C20 10 29 24 22 34L28 39C25 44 7 45 -2 41C-7 38 -3 24 6 15Z',k+'h','darkRed')+pawLines(17,39)+
 part('head','-19 -15',
 part('ear','-18 -32',m('M-23 -31C-27 -43 -23 -49 -22 -56C-17 -51 -16 -45 -14 -44L-9 -50C-9 -40 -7 -34 -12 -30Z',k+'ear','red')+m('M-20 -34Q-22 -44 -19 -45Q-14 -42 -14 -35Z',k+'ei','pink'))+
 m('M-38 -25C-31 -39 -12 -41 -3 -26C6 -12 -6 1 -24 0C-37 -2 -45 -8 -45 -15Z',k+'h2','red','face')+
 m('M-44 -16C-36 -19 -25 -13 -22 -5C-27 2 -42 -2 -46 -10Z',k+'mu','white','face')+g(l('M-35 -30Q-24 -39 -12 -30M-36 -10Q-26 -5 -20 -8','#f2c386',.8),.55)+eye(-28,-24,3.8)+nose(-45,-14)+whiskers(-41,-10))+
 part('paw','-12 -1',m('M-14 -5C-5 -8 -4 0 -11 7L-25 15C-30 15 -31 10 -27 6Z',k+'p','red')+
 m('M-30 6C-40 10 -37 24 -28 25C-18 25 -17 14 -20 9Z',k+'nut','gold','down',.7)+p('M-37 8Q-29 -1 -21 5L-18 10Q-29 15 -37 8Z','#826244')+
 g(l('M-35 8l5 -4m-1 7l5 -5m-1 6l5 -4','#c6a574',.8),.8)+l('M-26 4Q-23 0 -22 -2','#79533b',1)+
 m('M-19 9Q-14 8 -15 14L-23 21Q-29 23 -30 19Z',k+'p2','red'));
}
function hedgehog(k){
 const shape='M-23 -9C-20 -29 -2 -40 22 -36C43 -33 54 -15 53 5C52 27 37 39 11 38C-8 37 -24 22 -23 -9Z';
 let sp=['','',''],tips='';for(let i=0;i<660;i++){const u=hash(i,8)*2-1,v=hash(i,9)*2-1;if(u*u+v*v>.96)continue;const x=15+37*u,y=1+35*v,a=-.8+u*.65+v*.85+(hash(i,12)-.5)*.65,len=3+hash(i,10)*6;const dx=Math.cos(a)*len,dy=Math.sin(a)*len;sp[i%3]+='M'+n(x)+' '+n(y)+'q'+n(dx*.43-dy*.13)+' '+n(dy*.43+dx*.13)+' '+n(dx)+' '+n(dy);tips+='M'+n(x+dx*.68)+' '+n(y+dy*.68)+'l'+n(dx*.32)+' '+n(dy*.32);}
 const id=k+'-quills';let fringe='';for(let i=0;i<58;i++){const a=3.37+i/57*3.05,x=15+37*Math.cos(a),y=1+35*Math.sin(a);fringe+='M'+n(x)+' '+n(y)+'l'+n(3*Math.cos(a)+2)+' '+n(5*Math.sin(a));}
 return m('M-23 23Q-11 20 -7 31Q-9 40 -24 40Q-32 39 -30 34Z',k+'foot','gray')+m('M22 24Q36 24 38 35Q35 41 25 40Z',k+'foot2','gray')+
 '<defs><clipPath id="'+id+'"><path d="'+shape+'"/></clipPath></defs>'+m(shape,k+'shell','black','tail',.25)+
 '<g clip-path="url(#'+id+')">'+l(sp[0],'#4e382b',1.25)+l(sp[1],'#ac8b65',1.05)+l(sp[2],'#c6a47c',.8)+g(l(tips,'#f0dcb4',.52),.82)+'</g>'+g(l(fringe,'#967957',.75),.8)+
 m('M-25 -11C-16 -11 -9 2 -9 15C-11 28 -23 35 -34 29C-44 23 -45 18 -55 14C-58 11 -54 7 -49 5C-37 -2 -38 -10 -25 -11Z',k+'face','gray','face')+
 m('M-22 -5C-31 -13 -37 -3 -31 6Q-25 10 -22 4Z',k+'ear','rabbit','face')+e(-28,-1,3.5,4.3,'#af877b')+
 m('M-47 7Q-37 5 -30 13Q-29 24 -40 22Q-47 17 -55 13Z',k+'m','white','face')+
 eye(-37,6,3.3)+part('nose','-55 12',nose(-55,12))+whiskers(-48,13);
}
function dormouse(k){
 return part('tail','25 22',m('M20 23C40 34 60 20 58 1C56 -14 41 -24 30 -19C23 -15 24 -6 33 -5C44 -2 46 10 37 16Q29 20 20 14Z',k+'t','gold','tail'))+
 m('M-20 -2C-6 -17 19 -14 31 1C45 18 31 39 9 41C-14 43 -28 27 -20 -2Z',k+'b','gold')+
 m('M-20 5C-9 -5 4 4 9 17C12 32 2 42 -13 37C-27 30 -27 13 -20 5Z',k+'bel','white')+
 m('M-6 30Q9 28 17 36Q19 42 5 43Q-8 43 -6 30Z',k+'ft','gold')+pawLines(5,39)+
 part('head','-20 -5',m('M-35 -20C-48 -37 -24 -43 -17 -27Z',k+'earf','gold')+m('M-14 -26C-12 -43 8 -38 7 -23Q4 -15 -8 -16Z',k+'ear','gold')+e(0,-27,5.5,6.5,'#c39a85')+
 m('M-42 -19C-34 -34 -14 -36 -2 -22C11 -7 0 9 -18 13C-33 17 -47 6 -49 -5Z',k+'h','gold','face')+
 m('M-47 -7C-35 -14 -23 -5 -24 4C-27 13 -40 10 -47 4Z',k+'m','white','face')+
 g(l('M-39 -21Q-30 -30 -19 -24M-36 5Q-23 12 -13 4','#ffe2ae',.9),.55)+eye(-29,-16,4.4)+nose(-49,-3)+whiskers(-44,1))+
 part('paw','-18 18',m('M-18 15Q-11 11 -9 20L-19 32Q-28 36 -28 30Z',k+'p','gold')+pawLines(-24,29));
}
function robin(k){
 let feathers='';for(let i=0;i<9;i++){const x=1+i*2.3,y=1+i*.7;feathers+=p('M'+n(x)+' '+n(y)+'q14 3 20 17q-6 6 -15 -2Z',i%2?'#88785c':'#77694f','#b6a384',.4)+l('M'+n(x+2)+' '+n(y+2)+'q10 5 14 13','#cfb995',.45)+g(l('M'+n(x+5)+' '+n(y+5)+'l4 1m-2 2l5 1m-2 2l5 1','#e2cda9',.42),.72);}
 return part('tail','23 14',m('M18 12L48 13Q57 15 56 18L53 21L55 25L50 28L47 31L18 22Z',k+'t','olive','feather')+l('M25 17L52 18M25 20L52 24M24 23L48 29','#c4b798',.55))+
 part('feet','-2 29',l('M-9 28Q-10 35 -12 39L-19 41M-12 39L-7 42M-12 39L-14 43M5 28L6 39L-1 41M6 39L13 41M6 39L8 43','#8b6c55',1.2)+l('M-12 34L-9 35M4 34L7 35','#dfbc94',.6))+
 m('M-28 -13C-12 -31 14 -25 28 -7C42 12 26 35 4 37C-16 39 -35 28 -36 9C-37 -1 -34 -8 -28 -13Z',k+'b','olive','feather')+
 m('M-31 -1C-20 -10 0 -6 9 6C17 19 4 34 -9 34C-29 32 -40 15 -31 -1Z',k+'bel','white','feather')+
 m('M-32 -14C-21 -20 -8 -16 -3 -4C3 7 -2 22 -16 25C-33 28 -42 7 -32 -14Z',k+'bib','rust','feather')+
 part('wing','10 -4',m('M0 -12C13 -19 29 -8 31 7C29 20 21 27 10 23C0 19 -6 0 0 -12Z',k+'w','olive','feather') +feathers+Array.from({length:13},(_,i)=>l('M'+n(-1+i%5*4)+' '+n(-8+Math.floor(i/5)*4)+'q2 3 5 0','#d1bb93',.48)).join('')+
 g(l('M0 -7Q11 -12 23 -3M0 -3Q12 -7 26 1M1 1Q12 -3 26 5','#dcc6a0',.75),.7))+
 part('head','-23 -11',m('M-41 -21C-36 -36 -19 -42 -5 -33C7 -23 5 -10 -7 -3C-19 4 -35 -1 -42 -11Z',k+'h','olive','feather')+
 m('M-40 -20C-34 -27 -24 -28 -16 -20C-8 -10 -20 3 -33 -2C-42 -5 -45 -13 -40 -20Z',k+'mask','rust','feather')+
 p('M-42 -19L-54 -15L-43 -11Q-39 -15 -42 -19Z','#675345')+l('M-53 -15L-43 -15','#b99a78',.55)+eye(-30,-22,3.3)+g(l('M-37 -27Q-26 -36 -16 -28M-35 -13Q-27 -7 -19 -12','#eab986',.7),.60));
}
function fawn(k){
 const legsFar=m('M-17 4Q-10 3 -8 12L-13 25L-12 39L-18 43L-20 39L-17 25Z',k+'lf','gray')+m('M20 4Q33 8 29 19L24 27L28 40L21 43L18 39L18 25Z',k+'rf','gray');
 const legsNear=m('M-21 8Q-12 11 -12 20L-16 32L-15 41Q-20 45 -25 42L-23 36L-23 25Z',k+'ln','fawn')+m('M27 7Q38 12 32 23L26 29L32 39Q32 44 25 44L20 38L21 26Z',k+'rn','fawn');
 const spots=[[-8,-12,2.6],[-1,-14,2.1],[8,-14,2.8],[18,-11,2.3],[28,-7,2.4],[-12,-4,2],[-3,-3,2.2],[7,-4,2.8],[15,-2,2],[26,1,2.5],[-6,5,1.8],[4,6,2],[15,8,2.1],[25,8,1.7]];
 return part('feet','2 13','<g transform="translate(0 -10) scale(1 1.24)">'+legsFar+'</g>')+part('tail','34 -4',m('M30 -9Q46 -13 46 -6Q43 3 34 4Z',k+'t','fawn')+p('M38 -8Q47 -12 46 -6L40 -3Z','#f4e4c7'))+
 m('M-23 -15C-7 -22 14 -21 29 -14C45 -6 44 11 34 19C20 28 -8 23 -24 15C-33 9 -32 -7 -23 -15Z',k+'b','fawn')+
 m('M-15 12Q5 17 18 13Q26 10 33 15Q25 25 7 22Q-8 21 -15 12Z',k+'bel','white')+
 spots.map(([x,y,a],i)=>g(e(x,y,a*(.9+i%3*.09),a*.66,'#fff0ce')+l('M'+n(x-a*.6)+' '+n(y)+'q'+n(a*.65)+' '+n(-a*.8)+' '+n(a*1.3)+' '+n(-a*.2),'#fff4da',.4),.88)).join('')+
 part('feet','2 14','<g transform="translate(0 -10) scale(1 1.24)">'+legsNear+p('M-24 39L-15 40L-15 44L-26 44Z','#5f4c40')+p('M25 39L32 39L33 44L23 44Z','#5f4c40')+'</g>')+
 m('M-24 16C-33 4 -40 -12 -39 -30L-21 -38C-12 -30 -14 -13 -9 -2Q-4 10 -9 17Q-17 23 -24 16Z',k+'n','fawn')+
 m('M-35 -26C-26 -19 -22 -4 -19 9Q-22 18 -27 10C-34 -3 -40 -17 -35 -26Z',k+'th','white')+
 part('head','-29 -28','<g transform="translate(-29 -28) scale(.91) translate(29 28)">'+
 part('ear','-22 -45',m('M-25 -44C-22 -57 -11 -69 -4 -64C0 -55 -12 -42 -22 -40Z',k+'ef','fawn')+m('M-20 -45Q-12 -60 -7 -60Q-6 -52 -17 -45Z',k+'efi','pink'))+
 part('ear','-36 -43',m('M-37 -41C-55 -43 -65 -60 -59 -64C-47 -66 -36 -54 -31 -44Z',k+'en','fawn')+m('M-39 -46Q-54 -50 -56 -60Q-45 -58 -37 -47Z',k+'eni','pink'))+
 m('M-46 -36C-45 -49 -32 -55 -20 -48C-8 -41 -10 -25 -21 -19C-30 -15 -40 -21 -50 -25C-56 -28 -53 -33 -46 -36Z',k+'h','fawn','face')+
 m('M-50 -32Q-37 -33 -32 -24Q-38 -18 -50 -24Q-56 -27 -50 -32Z',k+'mu','white','face')+g(l('M-43 -40Q-34 -49 -24 -42M-40 -30Q-34 -26 -28 -29','#f7e5bf',.85),.65)+eye(-33,-38,4.1)+nose(-53,-28)+l('M-51 -25Q-45 -22 -42 -24','#8b6c52',.6)+'</g>');
}
function fox(k){
 return m('M-28 11C-23 -17 -1 -32 26 -24C54 -16 59 11 45 30C29 48 -6 45 -26 30Z',k+'b','red')+
 m('M-6 22C3 6 22 5 31 20Q34 36 18 40Q-5 42 -6 22Z',k+'h','darkRed')+
 part('head','-25 4',
 part('ear','-33 -15',m('M-41 -13C-46 -26 -45 -41 -41 -43C-31 -39 -23 -27 -23 -17Z',k+'ef','darkRed')+m('M-39 -21Q-42 -32 -40 -36Q-32 -29 -29 -20Z',k+'efi','pink'))+
 part('ear','-12 -15',m('M-22 -17C-17 -29 -7 -40 -4 -39Q2 -30 -1 -12Z',k+'en','red')+m('M-16 -19Q-9 -32 -6 -33Q-3 -25 -8 -19Z',k+'eni','pink'))+
 m('M-44 -16C-30 -27 -9 -25 1 -12C6 -4 3 3 -4 10Q-11 17 -23 24Q-31 27 -38 17L-47 7Q-56 -3 -44 -16Z',k+'face','red','face')+
 m('M-48 -7C-37 -9 -33 2 -28 12L-23 20Q-34 24 -43 12Q-51 3 -48 -7Z',k+'mu','white','face')+
 m('M-1 -5Q-11 -8 -18 8L-23 20Q-9 17 -2 5Z',k+'mu2','white','face')+
 g(l('M-45 -10Q-35 -14 -26 -8M-24 -13Q-17 -12 -11 -7M-43 4L-31 12M-5 4L-17 13','#f4c58b',.85),.58)+l('M-39 -4Q-34 2 -27 -2M-17 -2Q-11 0 -8 -5','#51362c',1.1)+nose(-23,20))+
 part('tail','39 19',m('M40 -1C58 5 63 25 47 39C30 54 -3 50 -26 39C-40 32 -51 25 -45 18C-38 10 -23 20 -7 24C13 31 30 23 40 -1Z',k+'t','red','tail',.63)+
 m('M-45 19C-39 11 -29 18 -18 22L-24 24L-16 28L-25 30L-19 35L-29 37C-40 32 -50 26 -45 19Z',k+'tip','white','tail',.65)+
 g(l('M-8 37Q20 46 42 28M-5 32Q21 39 37 23','#e9be88',1),.55));
}
function frog(k){
 // Three-quarter tree frog; folded hind limbs, lateral stripe, tympanum and digital pads.
 const pad=(x,y)=>e(x,y,2.8,2.1,'#a8bd7d','#658254',.4);
 return m('M18 -5C35 -20 51 -6 51 8C51 19 39 25 31 28L39 33L49 30L52 34L39 40L23 34Z',k+'far','green','skin',.22)+
 m('M-13 -18C4 -28 28 -17 36 2C43 20 28 33 8 32C-12 31 -28 19 -26 0Z',k+'b','green','skin',.35)+
 m('M-23 3Q-7 15 16 16Q25 20 20 29Q3 38 -16 26Q-26 18 -23 3Z',k+'bel','belly','skin',.3)+Array.from({length:15},(_,i)=>g(e(-7+i*17%31,-11+i*7%20,1.1+i%3*.3,.65,'#58783d'),.46)).join('')+
 part('head','-15 -8',m('M-42 -8C-44 -16 -36 -25 -28 -28C-22 -39 -9 -34 -5 -26C9 -29 17 -18 12 -7C9 4 -5 10 -21 9C-31 8 -42 1 -42 -8Z',k+'h','green','skin',.3)+
 p('M-42 -9Q-28 -12 -17 -4Q0 6 12 -1L10 4Q-7 12 -23 7Q-37 3 -42 -9Z','#536c46')+
 p('M-40 -6Q-24 4 -9 8Q-23 13 -35 4Z','#dce0b0')+e(-5,-10,4.6,5.3,'#79915c','#5d7349',.5)+
 e(-23,-24,8.7,8.5,'#b5ce7e','#48673a',.65)+e(-23,-24,6.7,6.1,'#cba65d','#a77d39')+g(l('M-28 -27l2 -1m1 -2l1 2m4 -1l1 2M-29 -22l2 1m3 2l2 -1m2 -1l1 -1','#f2d893',.75),.85)+e(-23,-24,5.4,2.3,'#282c20')+e(-25,-26,1.7,1.1,'#fff2c0')+e(-38,-13,1.1,.8,'#607a4b'))+
 part('feet','15 13',m('M13 -1C33 -11 45 5 35 20Q25 30 11 25L24 33L37 32L42 35L31 39L16 37L3 25Z',k+'hind','green','skin',.28)+
 l('M24 33L35 27M29 36L44 32M29 38L40 41','#658254',1.35)+pad(35,27)+pad(44,32)+pad(40,41))+
 part('paw','-16 7',m('M-18 7C-8 6 -5 13 -11 23L-23 34L-31 34L-30 29L-22 24Z',k+'front','green','skin',.3)+
 l('M-25 31L-39 29M-26 33L-40 36M-25 34L-33 42','#658254',1.3)+pad(-39,29)+pad(-40,36)+pad(-33,42));
}
function duck(k){
 return part('feet','0 27',p('M-11 26L-10 35Q-19 37 -23 40Q-17 43 -5 42L0 38L-3 26Z','#b98b56','#8e6847',.5)+p('M6 26L9 35Q2 37 -2 41L15 43L21 40L15 36L13 25Z','#c99a5d','#8e6847',.5)+l('M-11 36L-16 40M-9 37L-7 40M11 36L9 41M13 37L17 40','#936e4b',.5))+
 m('M-26 -4C-12 -18 6 -15 21 -11L35 -14Q42 -17 40 -10L35 -4C47 9 40 26 24 34C4 43 -21 35 -29 22C-36 12 -32 2 -26 -4Z',k+'b','duck','feather',.65)+
 m('M-12 -12C1 -18 21 -11 33 -11L41 -13L36 -3Q38 4 34 10C21 4 9 7 0 1Z',k+'back','gold','feather',.7)+
 part('wing','8 5',m('M-5 0C7 -6 26 1 28 13C30 25 11 29 1 22C-7 18 -10 8 -5 0Z',k+'w','duck','feather',.65)+g(l('M1 7Q11 5 22 12M1 11Q11 10 24 16M4 15Q13 15 22 20','#b7955b',.65),.5))+
 part('head','-22 -10',m('M-43 -20C-44 -34 -35 -44 -25 -45L-20 -49L-17 -46L-12 -49L-9 -45C3 -43 10 -27 3 -11C-2 1 -17 7 -32 0C-41 -3 -46 -11 -43 -20Z',k+'h','duck','feather',.75)+
 m('M-42 -27C-38 -43 -25 -49 -13 -44C-1 -42 5 -35 6 -26C-9 -33 -19 -25 -30 -27Z',k+'cap','gold','feather',.65)+
 g(p('M-41 -24Q-31 -30 -20 -27Q-9 -24 -3 -19Q-10 -18 -18 -22Q-28 -25 -41 -20Z','#9b784c'),.65)+
 p('M-43 -21Q-49 -16 -57 -14Q-62 -9 -56 -5Q-47 -2 -38 -9L-35 -15Z','#d49a50','#986433',.65)+l('M-57 -9Q-47 -10 -38 -13','#896748',.65)+e(-47,-15,1.1,.65,'#8a6949')+eye(-29,-25,3.7)+g(l('M-38 -32Q-31 -40 -22 -41M-35 -36l-1 -5M-26 -41l1 -4M-17 -40l2 -3','#fff1be',.78),.75));
}
const art={bunny:k=>rabbit(k),lopBunny:k=>rabbit(k,true),squirrel,hedgehog,dormouse,robin,fawn,fox,frog,duckling:duck};
export const woodlandSpecies=Object.freeze(Object.keys(art));
export const woodlandNames=Object.freeze({bunny:'Baby bunny',lopBunny:'Lop-eared bunny',squirrel:'Red squirrel',hedgehog:'Hedgehog',dormouse:'Hazel dormouse',robin:'Robin',fawn:'Fawn',fox:'Sleeping fox',frog:'Tree frog',duckling:'Duckling'});
export function woodlandArt(kind,key=kind){return Object.hasOwn(art,kind)?art[kind]('wood-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'')):null;}
