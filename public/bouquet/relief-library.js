// Dimensional botanical studies. Original SVG geometry, no raster or runtime 3D dependency.
// Small projected meshes for petal/leaf surfaces, plus shaded solid primitives.
const TAU=Math.PI*2,n=x=>Math.round(x*100)/100,clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-clamp(t))+parseInt(b.slice(i,i+2),16)*clamp(t)).toString(16).padStart(2,'0')).join('');
const p=(d,f='none',s='none',w=.5,o=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linejoin="round" stroke-linecap="round"/>';
const line=(d,s,w=1,o=1)=>p(d,'none',s,w,o);
const el=(x,y,rx,ry,f,s='none',w=.4)=>'<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+n(rx)+'" ry="'+n(ry)+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const g=(a,x=0,y=0,angle=0,sx=1,sy=sx)=>'<g transform="translate('+n(x)+' '+n(y)+') rotate('+n(angle)+') scale('+n(sx)+' '+n(sy)+')">'+a+'</g>';
const seq=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('');
const xy=a=>n(a[0])+' '+n(a[1]),poly=a=>a.map((v,i)=>(i?'L':'M')+xy(v)).join('')+'Z';
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sub=(a,b)=>a.map((v,i)=>v-b[i]);
const tint=(c,t)=>t<.5?mix(c[0],c[1],t*2):mix(c[1],c[2],(t-.5)*2);
const green=['#263c2c','#65834d','#c3cc8b'],gold=['#62431f','#b58a43','#f3dda0'];
const wood=(d,w=2.5)=>line(d,'#3b4830',w)+line(d,'#89985f',w*.42,.85);
const mount=(d,w=2.4)=>line(d,'#69543e',w)+line(d,'#b59a6f',w*.42,.85);
// Shared quadratic for the visible axis and every branch origin.
export function reliefAxis(t,curved=false){const u=1-t,cx=curved?-43:-5,cy=curved?20:14,ex=curved?5:3,ey=curved?-60:-65;return [2*u*t*cx+t*t*ex,u*u*76+2*u*t*cy+t*t*ey];}
function gradients(k,c){return '<defs><radialGradient id="'+k+'s" cx=".30" cy=".24" r=".82"><stop stop-color="'+c[2]+'"/><stop offset=".48" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></radialGradient><linearGradient id="'+k+'f" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+c[2]+'"/><stop offset=".42" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></linearGradient></defs>';}
const url=k=>'url(#'+k+')';
function surface(c,a,len,width,base,lift,fold,shape,seed=0,shadeKey=''){
 const cs=Math.cos(a),sn=Math.sin(a);
 function model(t,v){
  const wave=Math.sin(Math.PI*t),profile=shape==='round'?Math.pow(Math.max(0,wave),.48):shape==='cup'?Math.pow(Math.max(0,Math.sin(Math.PI*t*.83)),.76):shape==='strap'?Math.pow(Math.max(0,wave),.65):Math.pow(Math.max(0,wave),.87);
  const w=width*profile*(shape==='point'?1-.28*t:1),side=w*v,rad=base+len*t+(shape==='cup'?-3*t**4*v*v:0);
  const frill=shape==='ruffle'?2.5*Math.sin(v*11+seed)*t**3:0;
  // Distinct petal margins, evaluated along the same projected surface as the lighting.
  const special=['carnation-edge','peony-fold','chrysanthemum-quill','dahlia-roll','marigold-crinkle','strawflower-bract','rose-roll','camellia-rounded','lisianthus-cup','dried-rose'].includes(shape);
  const scallop=shape==='carnation-edge'?1.7:shape==='marigold-crinkle'?1.5:shape==='peony-fold'?1.2:shape==='dried-rose'?.8:0;
  const edgeRuffle=scallop*Math.sin(t*49+seed+v*2)*Math.abs(v)**3*Math.max(0,wave);
  const bend=shape==='chrysanthemum-quill'?6*t*t:shape==='dahlia-roll'?4*t*t:shape==='rose-roll'?3*t*t:shape==='lisianthus-cup'?4*t*t:0;
  const z=lift*Math.sin(t*Math.PI*.68)+fold*v*v*wave+frill+.6*Math.sin(seed+v*6)*wave;
  const W=special?(shape==='camellia-rounded'?width*Math.pow(Math.max(0,wave),.48):shape==='rose-roll'||shape==='lisianthus-cup'?width*Math.pow(Math.max(0,Math.sin(Math.PI*t*.85)),.68):shape==='dahlia-roll'?width*Math.pow(Math.max(0,wave),.5)*(1-.48*t):shape==='chrysanthemum-quill'?width*Math.pow(Math.max(0,wave),.55)*(1-.42*t):w):w;
  const S=W*v+edgeRuffle,R=rad+bend;
  return [R*cs-S*sn,R*sn+S*cs,z+(special?bend*Math.abs(v)**2:0)];
 }
 const at=(t,v)=>{const [x,y,z]=model(t,v);return [x,y*.88-z*.52];};
 if(shadeKey){
  const axis0=at(0,0),axis1=at(1,0),left=at(.55,-1),right=at(.55,1);
  const lighting=(t,v)=>{const N=cross(sub(model(t+.001,v),model(t-.001,v)),sub(model(t,v+.001),model(t,v-.001))),m=Math.hypot(...N)||1;return clamp(.19+.62*clamp((-N[0]*.42-N[1]*.51+N[2]*.75)/m)+.13*t-.06*Math.abs(v)**3);};
  const stops=seq(9,i=>{const t=.02+i*.96/8,tone=lighting(t,0),baseShadow=.19*(1-t)**4;return '<stop offset="'+n(i/8)+'" stop-color="'+tint(c,tone-baseShadow)+'"/>';});
  const lateral=seq(7,i=>{const v=-.96+i*1.92/6,tone=lighting(.55,v),mid=lighting(.55,0),d=tone-mid;return '<stop offset="'+n(i/6)+'" stop-color="'+(d<0?c[0]:c[2])+'" stop-opacity="'+n(Math.min(.40,Math.abs(d)*.85+.10*Math.abs(v)**3))+'"/>';});
  const grad=(id,A,B,stops)=>'<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+n(A[0])+'" y1="'+n(A[1])+'" x2="'+n(B[0])+'" y2="'+n(B[1])+'">'+stops+'</linearGradient>';
  const edge=[...Array.from({length:21},(_,i)=>at(i/20,-1)),...Array.from({length:21},(_,i)=>at(1-i/20,1))];
  // Midpoint quadratic contour removes polygon corners while preserving the projected profile.
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
  const outline='M'+xy(mid(edge.at(-1),edge[0]))+edge.map((v,i)=>'Q'+xy(v)+' '+xy(mid(v,edge[(i+1)%edge.length]))).join('')+'Z';
  return '<defs>'+grad(shadeKey+'-long',axis0,axis1,stops)+grad(shadeKey+'-side',left,right,lateral)+'</defs>'+p(outline,url(shadeKey+'-long'),c[0],.22)+p(outline,url(shadeKey+'-side'));
 }
 const rows=8,cols=5,edge=[...Array.from({length:rows+1},(_,i)=>at(i/rows,-1)),...Array.from({length:rows+1},(_,i)=>at(1-i/rows,1))],buckets=new Map();
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const t=(i+.5)/rows,v=(j+.5)*2/cols-1,N=cross(sub(model(t+.001,v),model(t-.001,v)),sub(model(t,v+.001),model(t,v-.001))),m=Math.hypot(...N)||1;
  const lit=clamp((-N[0]*.42-N[1]*.51+N[2]*.75)/m),tone=Math.round(clamp(.16+.66*lit+.11*t-.08*Math.abs(v)**3+.045*Math.sin(seed+t*7))*20)/20,color=tint(c,tone);
  const d=poly([at(i/rows,j*2/cols-1),at((i+1)/rows,j*2/cols-1),at((i+1)/rows,(j+1)*2/cols-1),at(i/rows,(j+1)*2/cols-1)]);
  buckets.set(color,(buckets.get(color)||'')+d);
 }
 let veins='';for(let j=-2;j<=2;j++){const pts=Array.from({length:7},(_,i)=>at(.12+i*.12,j*.32));veins+=pts.map((v,i)=>(i?'L':'M')+xy(v)).join('');}
 return p(poly(edge),c[1],c[0],.31)+[...buckets].map(([color,d])=>p(d,color,color,.18)).join('')+line(veins,c[2],.27,.31);
}
function petals(c,count,len,w,base,lift,fold,form,offset=0,shadeKey=''){
 const angles=Array.from({length:count},(_,i)=>i*TAU/count+offset+.035*Math.sin(i*5.3));
 angles.sort((a,b)=>Math.sin(a)-Math.sin(b));
 return angles.map((a,i)=>surface(c,a,len*(1+.035*Math.sin(i*4.2)),w,base,lift,fold,form,i+offset,shadeKey?shadeKey+'-'+i:'')).join('');
}
function disk(k,r,c,count=48){let a=el(0,0,r,r*.86,url(k+'s'),c[0]);for(let i=0;i<count;i++){const t=i*2.399963,R=r*.91*Math.sqrt((i+.5)/count),x=R*Math.cos(t),y=R*Math.sin(t)*.86,sz=Math.max(.65,r/9);a+=el(x,y,sz,sz*.72,tint(c,.28+.48*(1-R/r)+.12*Math.sin(i*2.1)),c[0],.19)+el(x-.25,y-.25,sz*.33,sz*.27,c[2]);}return a;}
const flowerProfiles={
 tulip:['cup',6,37,17,23],peony:['full',11,40,16,15],ranunculus:['full',10,36,13,19],hydrangea:['cluster',13,12,5,4],daisy:['ray',18,32,5,5],lavender:['spike',14,9,4,6],orchid:['orchid',5,29,13,8],cherryBlossom:['branch',5,13,6,6],forgetMeNot:['spray',5,9,4,4],lilyValley:['bells',7,12,5,9],lotus:['full',9,43,13,22],gardenia:['full',8,36,15,14],camellia:['full',8,38,16,13],hibiscus:['ray',5,41,20,8],magnolia:['full',6,38,16,18],snapdragon:['spike',9,15,8,10],delphinium:['spike',12,12,6,7],gladiolus:['spike',7,20,11,11],foxglove:['bells',9,15,7,12],stock:['spike',12,11,7,9],sweetPea:['orchid',4,26,15,13],cosmos:['ray',8,40,10,6],jasmine:['spray',5,12,4,5],snowdrop:['bells',3,16,5,12],yellowFreesia:['spike',6,15,8,12],zinnia:['full',13,35,8,7],marigold:['full',12,31,12,13],pomDahlia:['full',12,28,7,14],scabiosa:['pincushion',18,30,5,4],calla:['calla',1,39,21,30],protea:['full',12,41,7,23],anthurium:['anthurium',1,38,25,6],birdParadise:['bird',5,40,6,25],waxflower:['spray',5,10,5,5],chamomile:['spray',12,12,3,3],queenAnne:['umbel',16,6,2,3],goldenrod:['spike',17,7,3,4],astrantia:['pincushion',12,29,5,6],strawflower:['full',12,34,8,8],driedLavender:['spike',13,9,3,4],driedRose:['full',8,32,13,11],craspedia:['sphere',1,23,9,9],
 lily:['lily',6,44,11,12],bud:['bud',3,26,11,19],breath:['spray',5,6,3,3],whiteRose:['full',9,36,16,16],carnation:['full',13,35,13,15],chrysanthemum:['full',15,38,6,9],gerbera:['ray',21,37,6,5],iris:['iris',6,38,13,16],sunflower:['ray',22,40,8,5],lilySpray:['lilySpray',6,34,9,10],pinkLily:['lily',6,43,12,12],lisianthus:['full',7,35,13,15],statice:['branch',5,8,4,5],freesia:['spike',7,15,7,10],aster:['ray',20,29,4,4]
};
function bloom(c,key,kind,count,len,w,lift,small=false,speciesId=''){
 if(speciesId==='craspedia'){
  const id=key+'-globe',shape='M0-31C18-31 29-19 30-3C32 14 18 28 0 28C-19 28-32 13-30-4C-29-20-17-31 0-31Z';
  const defs='<defs><radialGradient id="'+id+'" cx=".31" cy=".22" r=".79"><stop stop-color="'+c[2]+'"/><stop offset=".52" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></radialGradient><clipPath id="'+id+'-clip"><path d="'+shape+'"/></clipPath></defs>';
  let texture='';for(let i=0;i<265;i++){const t=i*2.399963,R=29*Math.sqrt((i+.5)/265),x=R*Math.cos(t),y=-1+R*Math.sin(t),r=1.45+.6*Math.sqrt(Math.max(0,1-(R/30)**2)),tone=.55+.24*(-x-y)/60+.14*Math.sin(i*2.7);
   texture+=g(seq(4,j=>g(el(0,-r*.52,r*.44,r*.66,tint(c,tone+.08),c[0],.17),0,0,j*90))+el(0,0,.55,.55,tint(c,tone-.16)),x,y,i*19);
  }
  return defs+p(shape,url(id),c[0],.5)+'<g clip-path="url(#'+id+'-clip)">'+texture+'</g>'+line('M-18-24Q-28-10-25 3',c[2],.65,.45);
 }
 if(speciesId==='protea'){
  const bract=p('M0 9C-11 4-18-9-15-24Q-12-42 0-55Q13-42 15-24C18-9 11 4 0 9Z',url(key+'f'),c[0],.6)+p('M0 8Q-10-8-9-26Q-5-44 0-55Q-1-24 0 8Z',c[2],'none',0,.55)+line('M0 5Q0-23 0-50',c[0],.48,.65)+seq(5,i=>line('M0 '+(-5-i*7)+'q-5 -2 -8 -8',c[2],.48,.7));
  let face=p('M-42-4Q-48 20 0 34Q48 20 42-4Q20-20 0-13Q-20-20-42-4Z',c[0],c[0],.6);
  face+=seq(9,i=>g(bract,-30+i*7.5,9-13*Math.sin(i*Math.PI/8),-71+i*17,.77+.12*Math.sin(i),.84));
  const core='M-27 2C-30-22-17-39 0-39C18-39 30-21 27 2Q24 19 0 20Q-23 19-27 2Z';
  face+=p(core,'#dec6b1',c[0],.55);
  face+=seq(132,i=>{const a=i*2.399963,R=Math.sqrt((i+.5)/132),x=25*R*Math.cos(a),y=-8+25*R*Math.sin(a),h=4+4*(1-R);return line('M'+n(x)+' '+n(y+h/2)+'q'+n(x*.10)+' '+n(-h*.55)+' '+n(x*.06)+' '+n(-h),'#916e6b',.58,.78)+el(x+x*.06,y-h/2,1.35,.8,i%3?'#f2e5ce':'#bd8d93');});
  face+=seq(7,i=>g(bract,-33+i*11,18+5*Math.sin(i*Math.PI/6),-70+i*22,.65,.73));
  return face;
 }
 if(speciesId==='lotus'){
  const pet=p('M0 7C-13 3-23-15-19-31Q-13-47 0-54Q13-48 20-31C25-14 13 4 0 7Z',url(key+'f'),c[0],.45)+p('M0 5Q-11-15-7-32Q-3-45 0-54Q1-26 7-12Z',c[2],'none',0,.56)+line('M0 3Q-4-21 0-48M0 3Q8-20 10-35',c[2],.62,.8);
  let face=seq(9,i=>g(pet,0,2,i*40+13,.92+.1*Math.sin(i*2),.97))+seq(7,i=>g(pet,0,-3,i*360/7+23,.67,.74));
  face+=seq(43,i=>{const a=i*2.39996,R=11+6*(i%5)/4,x=R*Math.cos(a),y=-5+.72*R*Math.sin(a);return line('M'+n(x*.85)+' '+n(y+5)+'L'+n(x)+' '+n(y-2),'#ba8f45',.8)+el(x,y-2,1.4,.85,'#f0cd72','#aa803c',.2);});
  face+=p('M-10-10Q0-15 10-10L7 4Q0 10-7 4Z','#a8b66b','#77894d',.55)+el(0,-10,10,5.2,'#d5d58e','#8a9c56',.5)+seq(7,i=>{const a=i*TAU/7;return el(6*Math.cos(a),-10+2.8*Math.sin(a),1.1,.8,'#7f914f');});
  return face;
 }
 if(speciesId==='daisy'){
  const ray=p('M0 4C-4-8-7-21-5-35Q-4-40 0-40Q4-40 5-35C7-21 4-8 0 4Z',url(key+'f'),c[0],.3)+line('M0 1L0-35',c[2],.55,.8);
  return seq(23,i=>g(ray,0,0,i*360/23+3*Math.sin(i*2),.87+.12*Math.sin(i*4)))+seq(17,i=>g(ray,0,0,i*360/17+7,.69))+el(0,0,11,9.7,'#bb934a','#947441',.5)+seq(65,i=>{const a=i*2.39996,R=10*Math.sqrt((i+.5)/65);return el(R*Math.cos(a),R*.85*Math.sin(a),.94,.78,i%3?'#eac866':'#ae8540','#ad8540',.16);});
 }
 if(speciesId==='zinnia'){
  const ray=p('M0 5C-9-1-14-15-11-29Q-10-37-4-34Q0-39 5-34Q13-37 13-28C15-14 8-1 0 5Z',url(key+'f'),c[0],.4)+line('M0 1Q-5-15-5-32M0 1Q5-16 6-31',c[2],.55,.65);
  return seq(13,i=>g(ray,0,1,i*360/13,.96+.07*Math.sin(i)))+seq(11,i=>g(ray,0,-1,i*360/11+12,.75))+seq(8,i=>g(ray,0,-2,i*45+8,.52))+el(0,-3,9,7.7,c[0])+seq(11,i=>{const a=i*TAU/11,x=7*Math.cos(a),y=-3+5.7*Math.sin(a);return g(seq(5,j=>g(el(0,-1.9, .9,1.6,'#efd169','#b48640',.2),0,0,j*72))+el(0,0,1,1,'#a46f37'),x,y,i*13);});
 }
 if(kind==='sphere')return disk(key,23,c,100);
 if(kind==='calla')return p('M0 19C-23 10-39-13-31-34Q-24-47-5-41Q19-58 39-46Q26-32 27-16C27 4 10 15 0 19Z',url(key+'f'),c[0],.6)+p('M0 18Q-20-8-16-26Q-9-40 19-45Q8-29 14-17Q22 1 0 18Z',c[2],c[0],.4)+p('M-3 10Q-8-14-2-35Q3-39 5-34Q7-12 3 9Z','#d5af58','#977940',.5)+seq(20,i=>el(-.4+Math.sin(i*2.2)*2,-31+i*1.8,1.1,.65,i%2?'#f3d995':'#b88d44'))+p('M0 19Q-22 8-29-17Q-16-4 0-1Q12-5 19-15Q16 8 0 19Z',url(key+'f'),c[0],.5)+line('M0 17Q-17 8-25-9',c[2],.85,.8);
 if(kind==='anthurium')return p('M0 33C-9 14-42 2-43-24C-44-45-17-53 0-31C15-51 42-46 44-24C47-2 17 19 0 33Z',url(key+'f'),c[0],.7)+p('M0 33Q-17 0 0-31Q-22-49-34-30Q-40-12-20 7Z',c[0],'none',0,.28)+seq(7,i=>{const y=-28+i*8;return line('M0 '+n(y+10)+'Q-12 '+n(y)+' -'+n(33-i*3)+' '+n(y-3)+'M0 '+n(y+10)+'Q15 '+n(y)+' '+n(35-i*3)+' '+n(y-5),c[2],.55,.6);})+line('M0 32Q-4 4 0-29',c[2],1.2,.7)+p('M-1 7Q5-7 13-32Q18-35 18-30Q11-5 4 9Z','#d3a950','#9d7943',.5)+seq(23,i=>{const t=i/22;return el(2+14*t+Math.sin(i*2.2)*1.2,5-36*t,1.1,.7,i%2?'#f8db92':'#b68b46');});
 if(kind==='bird')return p('M-45 15Q-14-4 41 5L56 1Q38 22 4 25Q-20 27-45 15Z','#657e45','#3f5939',.7)+p('M-44 14Q5 4 52 2Q15 16-44 14Z','#b49257','#677348',.5)+seq(3,i=>g(p('M0 5C-6-9-9-34-2-54Q1-58 4-52Q11-28 5-6Z',url(key+'f'),c[0],.55)+line('M0 3Q0-25 0-49',c[2],.8,.82),-14+i*13,9-i*3,-29+i*21,1-i*.08))+g(p('M-4 5Q-7-22 1-44Q5-48 8-42Q13-29 6-10L2 8Z','#4055a2','#314277',.65)+line('M0 2Q1-24 5-40','#a2b7e0',.75),8,9,65)+p('M11 5Q27-6 43 2L21 13Z','#475397','#303d74',.5);
 if(kind==='bud')return p('M0 10Q-16-7-13-29Q-9-45 2-54Q18-43 18-25Q18-5 0 10Z',url(key+'f'),c[0],.55)+p('M0 9Q-7-14 2-54Q11-31 9-11Q6 2 0 9Z',c[2],c[0],.42)+line('M0 8Q-12-14-5-41M3 6Q15-13 11-34',c[1],.75,.8)+p('M0 13Q-15 3-18-15Q-10-11 0 5Q8-11 18-17Q17 3 0 13Z','#7d955d','#4f6a42',.6);
 if(speciesId==='sweetPea'){
  const banner=p('M0 3C-12-6-30-17-29-34Q-27-49-13-43Q-2-50 9-43Q25-49 31-34C34-15 16-4 0 3Z',url(key+'f'),c[0],.5)+line('M0 2Q-15-15-17-36M0 2Q13-16 19-36',c[2],.75,.75);
  const wing=p('M0 2Q-24-5-24 12Q-25 24-12 26Q-2 23 0 2Z',url(key+'s'),c[0],.5)+line('M-3 5Q-17 8-17 19',c[2],.7,.7);
  return banner+g(wing,-1,0,-18)+g(wing,1,0,15,-.86,.96)+p('M-9 7Q0-3 11 7Q15 17 1 21Q-12 18-9 7Z',c[2],c[0],.5)+p('M-3 8Q6 10 5 16Q0 20-3 8Z',c[1])+line('M0 19Q-6 29 3 33','#718b59',1.25);
 }
 if(kind==='orchid'||kind==='iris'){const lip=kind==='iris'?['#6c477b','#b982ad','#fff2cb']:[mix(c[0],'#79384f',.42),c[1],c[2]];return petals(c,kind==='iris'?3:5,len,w,4,lift,6,'round',0,key+'-sepal')+g(surface(lip,Math.PI/2,len*.76,w*.85,0,16,11,'cup',4,key+'-lip'),0,0)+seq(7,i=>line('M0 1Q'+n((i-3)*1.1)+' 8 '+n((i-3)*2.1)+' '+n(14+Math.sin(i)*2),lip[0],.45,.6))+el(0,-2,4,3,c[2],c[0]);}
 if(speciesId==='gardenia'){
  const outer=petals(c,7,43,18,4,15,8,'round',.28,key+'-outer');
  return outer+petals(c,6,34,14,3,19,12,'cup',.83,key+'-middle')+petals(c,5,22,11,1,23,10,'cup',1.15,key+'-inner')+petals(c,3,12,6,0,24,7,'cup',.65,key+'-center');
 }
 if(speciesId==='magnolia'){
  return petals(c,3,47,18,1,18,7,'round',.37,key+'-outer')+petals(c,3,43,16,0,24,11,'round',1.4,key+'-middle')+petals(c,3,30,11,0,28,10,'cup',.65,key+'-inner')+el(0,-5,7,11,'#ccb28d','#9d8768',.4)+seq(18,i=>el((i%3-1)*3,-13+Math.floor(i/3)*3,1.45,1,'#e3c8a4','#b5a083',.24));
 }
 // Distinct overlapping tiers rather than one rosette for every double flower.
 const tierProfiles={
  ranunculus:[[9,37,15,5,9,4,'rose-roll',.13],[10,31,14,4,13,5,'rose-roll',.49],[9,25,12,3,17,6,'camellia-rounded',.31],[8,18,9,2,20,6,'rose-roll',.8],[6,11,6,1,24,5,'rose-roll',.45],[4,6,3,0,26,4,'cup',.9]],
  camellia:[[6,39,20,4,12,5,'camellia-rounded',.17],[6,31,16,3,16,6,'camellia-rounded',.65],[5,21,11,1,19,6,'camellia-rounded',.2],[3,11,6,0,19,4,'cup',.9]],
  carnation:[[13,36,12,5,12,7,'carnation-edge',.15],[11,30,12,3,15,8,'carnation-edge',.65],[9,22,10,1,18,7,'carnation-edge',.4],[6,13,7,0,20,6,'carnation-edge',.9]],
  chrysanthemum:[[18,40,5.3,8,7,5,'chrysanthemum-quill',.15],[16,33,5,6,12,6,'chrysanthemum-quill',.4],[13,24,4.4,3,17,7,'chrysanthemum-quill',.1],[9,14,3.5,0,20,7,'chrysanthemum-quill',.7]],
  driedRose:[[7,36,16,3,16,9,'dried-rose',.12],[7,27,12,2,20,10,'rose-roll',.72],[5,18,9,1,23,9,'dried-rose',.45],[4,9,5,0,24,6,'rose-roll',.92]],
  lisianthus:[[5,42,19,2,13,8,'lisianthus-cup',.15],[5,33,15,1,19,10,'lisianthus-cup',.76],[4,23,11,0,23,9,'peony-fold',.35],[3,12,7,0,22,7,'cup',1]],
  marigold:[[14,32,11,4,12,6,'marigold-crinkle',.15],[12,25,11,3,17,7,'marigold-crinkle',.52],[10,18,8,1,21,7,'marigold-crinkle',.2],[7,10,5,0,24,6,'marigold-crinkle',.8]],
  peony:[[8,44,21,5,11,6,'peony-fold',.08],[9,35,17,4,16,8,'peony-fold',.5],[7,25,13,2,20,10,'peony-fold',.2],[5,15,8,0,23,7,'cup',.8]],
  pomDahlia:[[15,33,8,7,13,11,'dahlia-roll',.15],[13,26,7,5,18,12,'dahlia-roll',.45],[10,19,5.5,2,22,10,'dahlia-roll',.15],[7,12,4,0,24,8,'dahlia-roll',.7]],
  strawflower:[[17,39,6,7,6,3,'strawflower-bract',.1],[15,32,5.5,5,10,4,'strawflower-bract',.5],[12,25,5,3,13,4,'strawflower-bract',.15],[8,14,3.5,0,15,3,'point',.7]],
  whiteRose:[[6,40,19,3,16,10,'rose-roll',.25],[6,31,15,2,20,12,'rose-roll',.85],[5,23,11,1,24,11,'rose-roll',.35],[4,12,7,0,26,8,'rose-roll',1.05]]
 };
 if(tierProfiles[speciesId]){
  const tiers=tierProfiles[speciesId],names=['outer','middle','inner','center','core','bud'];
  let face=el(0,-3,tiers[0][1]*.55,tiers[0][1]*.46,c[0]);
  for(let i=0;i<tiers.length;i++)face+=petals(c,...tiers[i],key+'-'+names[i]);
  if(speciesId==='camellia')face+=seq(16,i=>{const a=i*2.39996,r=2+3*(i%5)/4;return el(r*Math.cos(a),-8+r*Math.sin(a),.9,.8,'#e9c66b','#ae8744',.2);});
  if(speciesId==='strawflower')face+=disk(key,6,['#916632','#d9a94f','#f5d483'],32);
  return face;
 }
 if(kind==='full'){const form=({peony:'ruffle',ranunculus:'round',gardenia:'cup',camellia:'round',magnolia:'round',lotus:'point',zinnia:'strap',marigold:'ruffle',pomDahlia:'cup',protea:'point',strawflower:'point',driedRose:'ruffle',whiteRose:'cup',carnation:'ruffle',chrysanthemum:'strap',lisianthus:'cup'})[speciesId]||(count>11?'point':'ruffle');return el(0,-3,len*.65,len*.53,c[0])+petals(c,count,len,w,10,lift,6,form,0,key+'-outer')+petals(c,Math.max(5,count-3),len*.75,w*.82,5,lift+4,7,form,.28,key+'-middle')+petals(c,Math.max(4,count-6),len*.48,w*.58,2,lift+7,5,'cup',.64,key+'-inner')+petals(c,4,len*.25,w*.35,0,lift+10,3,'cup',.91,key+'-center');}
 if(kind==='cup')return petals(c,count,len,w,1,lift,10,'cup',0,key+'-cupOuter')+petals(c,3,len*.83,w*.88,0,lift+6,8,'cup',.46,key+'-cupInner');
 if(speciesId==='pinkLily'){
  const pet=p('M0 2C-8-7-16-25-11-39Q-5-49 0-51Q8-42 14-30C17-16 9-5 0 2Z',url(key+'f'),c[0],.5)+p('M0 1Q-6-19 0-47Q7-23 0 1Z',c[2],'none',0,.63)+line('M0-2Q-2-25 0-47',c[0],.5,.65)+seq(14,i=>el((i%5-2)*2.1,-7-Math.floor(i/5)*4, .6+(i%2)*.2,.95,c[0]));
  return seq(3,i=>g(pet,0,0,i*120+15,.98))+seq(3,i=>g(pet,0,0,i*120+75,.84))+seq(6,i=>{const a=i*TAU/6,x=Math.cos(a)*15,y=Math.sin(a)*13-5;return line('M0 2Q'+n(x*.5)+' '+n(y-6)+' '+n(x)+' '+n(y),'#b8a461',.8)+g(el(0,0,3.4,1.3,'#8f4b31'),x,y,i*60);})+el(0,-8,2.3,2.5,'#b4aa73');
 }
 if(kind==='lily')return petals(c,3,len*1.06,w*1.15,1,lift+3,9,'point',-.22,key+'-lilyOuter')+petals(c,3,len*.93,w*.9,1,lift+5,8,'point',Math.PI/3-.22,key+'-lilyInner')+seq(24,i=>{const a=i*2.39996,R=8+13*(i%7)/6;return el(R*Math.cos(a),R*Math.sin(a)-4,.7,.95,c[0]);})+seq(6,i=>{const a=i*TAU/6,x=Math.cos(a)*13,y=Math.sin(a)*12-6;return line('M0 2Q'+n(x*.6)+' '+n(y-5)+' '+n(x)+' '+n(y),'#b5a65d',.8)+el(x,y,2.6,1.2,'#945a36');})+el(0,-9,2.4,2.1,'#c6ad68');
 if(speciesId==='aster'){
  const ray=p('M0 0Q-4-9-3-22Q-3-34 0-37Q4-34 4-23Q4-9 0 0Z',url(key+'f'),c[0],.32)+line('M0-3L0-32',c[2],.5,.68);
  return seq(25,i=>g(ray,0,0,i*14.4,.91+.1*Math.sin(i*4)))+seq(19,i=>g(ray,0,0,i*360/19+8,.72+.04*Math.sin(i)))+disk(key,9,['#8a6f33','#d2ad57','#f6df94'],58);
 }
 if(speciesId==='scabiosa'){
  const ray=p('M0 1Q-8-5-10-17Q-15-25-9-28Q-4-33 0-28Q6-33 10-27Q15-23 10-16Q7-5 0 1Z',url(key+'f'),c[0],.45);
  return seq(15,i=>g(ray,0,-1,i*24,.93+.08*Math.sin(i*3)))+el(0,0,23,20,c[0],c[0])+seq(66,i=>{const a=i*2.39996,R=20*Math.sqrt((i+.5)/66),x=R*Math.cos(a),y=R*Math.sin(a)*.86;return g(seq(4,j=>g(el(0,-1.6,1.25,1.9,i%3?c[1]:c[2],c[0],.2),0,0,j*90))+line('M0 0q-1-2 0-4',c[2],.55),x,y,i*21);});
 }
 if(speciesId==='astrantia'){
  const bract=p('M0 2Q-7-10-8-28Q-3-42 0-48Q8-33 8-23Q5-7 0 2Z',url(key+'f'),c[0],.4)+line('M0 0Q-2-23 0-43',c[2],.6,.9);
  return seq(17,i=>g(bract,0,0,i*360/17+Math.sin(i)*4,.86+.12*Math.sin(i*4)))+el(0,0,19,16,c[0])+seq(61,i=>{const a=i*2.39996,r=17*Math.sqrt((i+.5)/61),x=r*Math.cos(a),y=r*Math.sin(a)*.84;return line('M'+n(x)+' '+n(y)+'q-.4 -2 0 -3',c[1],.6)+g(seq(5,j=>g(el(0,-1, .75,1.25,c[2],c[0],.16),0,0,j*72))+el(0,0,.6,.6,c[1]),x,y-3,i*17);});
 }
 if(speciesId==='gerbera'||speciesId==='sunflower'){
  const sun=speciesId==='sunflower',ray=p(sun?'M0 1C-8-9-14-25-6-41Q0-49 6-41C14-25 8-9 0 1Z':'M0 1C-5-7-8-28-3-39Q0-42 3-39C8-28 5-7 0 1Z',url(key+'f'),c[0],.35)+line('M0-1Q-1-20 0-38',c[2],.7,.73);
  const center=sun?19:12;
  let face=seq(sun?24:28,i=>g(ray,0,0,i*360/(sun?24:28)+Math.sin(i)*2,.84+.12*Math.sin(i*4)));
  face+=seq(sun?16:23,i=>g(ray,0,0,i*360/(sun?16:23)+7,sun?.67:.68));
  const diskColors=sun?['#583b29','#8e5d36','#c39652']:['#867342','#cab078','#f0d89d'];
  face+=el(0,0,center,center*.87,diskColors[0],diskColors[0],.5);
  face+=seq(sun?123:75,i=>{const a=i*2.39996,R=(center-1)*Math.sqrt((i+.5)/(sun?123:75)),x=R*Math.cos(a),y=R*Math.sin(a)*.87;return g(el(0,0,sun?1.35:1.2,sun?1.05:1.4,diskColors[1],diskColors[0],.2)+el(-.4,-.4,.45,.45,diskColors[2]),x,y,i*17);});
  return face;
 }
 const core=kind==='pincushion'?12:kind==='ray'?len*.31:5;
 const diskColors=kind==='pincushion'?c:kind==='ray'?['#55351f','#b3883c','#eed493']:c;
 return petals(c,count,len,w,core*.65,lift,kind==='ray'?2.5:4,kind==='ray'&&count>9?'strap':'round',0,key+'-ray')+disk(key,core,diskColors,small?12:kind==='pincushion'?65:48);
}
// Species-specific silhouettes; all heads are connected to the existing (0,76) joint.
function specimenFlower(id,K,c){
 const ink=c[0],mid=c[1],hi=c[2],fill=url(K+'f'),shade=url(K+'s'),leaf=(d)=>p(d,'#718a54','#465f3d',.55);
 const blade=(x,y,a,l=38,w=5)=>g(surface(green,-Math.PI/2,l,w,0,5,3,'point',2),x,y,a);
 const stalk=(d,w=2.5)=>wood(d,w);
 const wrap=(tag,stem,face)=>{
  const tones='<defs><linearGradient id="'+K+'specimen-face" gradientUnits="userSpaceOnUse" x1="-35" y1="22" x2="28" y2="-48"><stop stop-color="'+ink+'"/><stop offset=".48" stop-color="'+mid+'"/><stop offset="1" stop-color="'+hi+'"/></linearGradient></defs>';
  // Every specimen face uses the same local light direction within its own coordinate space.
  return gradients(K,c)+tones+'<g data-anatomy="'+tag+'"><g data-local-support="">'+stem+'</g>'+face.replaceAll(fill,url(K+'specimen-face'))+'</g>';
 };
 const ve=(d,w=.65,o=.6)=>line(d,hi,w,o);
 if(id==='iris'){
  // Oblique side view: upright standards form an open cup; falls emerge from
  // the same throat and bend under their own weight. Beard stays at the haft.
  const pigment=(suffix,stops,x1,y1,x2,y2)=>'<linearGradient id="'+K+suffix+'" gradientUnits="userSpaceOnUse" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'">'+stops.map(([o,v])=>'<stop offset="'+o+'" stop-color="'+v+'"/>').join('')+'</linearGradient>';
  const defs='<defs>'+pigment('iris-upright',[[0,'#393e86'],[.44,'#777bc3'],[.78,'#b3b9ed'],[1,'#7074b6']],0,5,-22,-57)+pigment('iris-falling',[[0,'#eee9f3'],[.18,'#a6a7dc'],[.5,'#5357a1'],[.83,'#6666b4'],[1,'#343578']],0,-6,4,53)+'</defs>';
  const up='M0 4C-6-7-19-12-27-26Q-35-40-25-48Q-26-58-15-54Q-8-64-1-56Q9-64 19-53Q29-56 30-42C35-22 16-7 0 4Z';
  const standard=p(up,url(K+'iris-upright'),'#555a99',.52)+p('M0 3Q-8-18-26-35Q-33-43-25-48Q-24-34-13-28Q-2-16 0 3Z','#bfc4ee','none',0,.62)+seq(11,i=>{const x=(i-5)*4;return line('M0 2Q'+n(x*.4)+' -17 '+n(x)+' '+(-34-Math.floor(16*Math.cos(i*.19))),'#d8d9fa',.48,.6);});
  const down='M0 -5C-8-5-21 0-24 10C-29 20-18 30-22 41Q-19 53-7 49Q0 58 10 50Q24 52 25 39C28 23 17 8 0 -5Z';
  const fall=p(down,url(K+'iris-falling'),'#393f87',.6)+p('M0-4C-12 0-19 10-14 17Q-8 23 1 22Q14 20 15 12Q11 3 0-4Z','#ece7f5','none',0,.88)+seq(13,i=>{const x=(i-6)*3.1;return line('M0 -3Q'+n(x*.9)+' 12 '+n(x*.85)+' '+n(27+14*Math.cos(i*.24)),'#6665af',.52,.8);})+p('M-17 43Q-5 47 3 43Q15 45 23 35L25 41Q17 52 10 50Q0 58-7 49Q-14 51-17 43Z','#a3a8e0','none',0,.78)+seq(24,i=>{const t=i/23,y=-2+t*15,x=Math.sin(i*2.4)*(1.6+2*Math.sin(t*Math.PI));return line('M'+n(x)+' '+n(y)+'l'+n(x*.6)+' -2.6',i%3?'#f8d666':'#f9edb4',.8,.98);});
  const spathe=p('M0 14Q-12 3-8-3Q-3 3 0 5Q6-6 9-3Q9 8 0 14Z','#87916b','#5d704d',.6);
  return wrap('iris-standards-falls',stalk('M0 76Q-5 39 0 7')+blade(0,55,-27,53)+blade(0,59,33,47),defs+g(standard,0,-4,-13,.94)+g(standard,0,-2,25,.89,.95)+g(standard,0,0,-3,.73,.84)+spathe+g(fall,0,0,72,.83,.72)+g(fall,0,0,-64,.76,.84)+g(fall,0,0,-7,.93,1.02)+p('M-8 1Q0-8 8 0L5 8Q0 2-5 8Z','#c7c3e9','#7d83b6',.45));
 }
 if(id==='hibiscus'){
  const pet=p('M0 8C-16-3-29-20-23-37Q-21-47-12-43Q-2-53 7-45Q19-49 26-36C32-18 16-3 0 8Z',fill,ink,.5)+p('M0 6Q-12-9-13-19Q0-9 12-20Q13-7 0 6Z',ink,'none',0,.38)+ve('M0 3Q-18-23-15-37M0 3Q3-25 0-39M0 3Q19-22 18-32',.8);
  return wrap('hibiscus-five-petals-column',stalk('M0 76Q-3 40 0 0')+blade(0,46,-40,34,9),seq(5,i=>g(pet,0,-3,i*72+9,.91+i%2*.08))+line('M0 2Q9-9 23-24','#b26447',4)+line('M0 2Q9-9 23-24','#ffe1aa',1.5)+seq(11,i=>{const t=i/10,x=12+11*t,y=-12-12*t;return el(x+(i%2?3:-2),y,1.5,1.2,'#e9bf67','#98633b',.3);})+seq(5,i=>el(23+3*Math.cos(i*TAU/5),-25+3*Math.sin(i*TAU/5),1.65,1.5,ink)));
 }
 if(id==='tulip'){
  return wrap('tulip-six-tepal-cup',stalk('M0 76Q-5 31 0-5')+leaf('M0 67Q-27 41-30 7Q-9 15 0 67Z')+leaf('M0 54Q18 24 24 3Q27 37 0 54Z'),
  p('M0 5C-25-2-33-34-22-48Q-8-59 0-39Q15-59 24-47C36-26 23-1 0 5Z',shade,ink,.55)+p('M0 5C-21 4-32-14-28-37Q-22-52-12-42Q2-28 0 5Z',fill,ink,.55)+p('M0 5C20 4 34-15 27-36Q20-49 11-42Q-1-27 0 5Z',fill,ink,.55)+p('M0 7C-18-1-22-20-12-38Q0-50 13-36C25-18 16-1 0 7Z',shade,ink,.6)+ve('M-8-31Q-11-12-1 3M9-30Q13-11 3 2',.8));
 }
 if(id==='orchid'){
  const pet=p('M0 2C-20 4-34-11-30-28Q-21-43-10-32Q7-22 0 2Z',fill,ink,.65)+ve('M0 0Q-13-17-23-27',.85);
  return wrap('orchid-sepals-labellum',stalk('M0 76Q-3 40 0 0')+blade(0,57,-43,36,8),g(pet,0,-2,43,.83)+g(pet,0,-2,-118,.78)+g(pet,0,-2,135,.86)+g(pet,0,-2,-20,1.1)+g(pet,0,-2,158,1.05)+p('M0-2C-13-10-21 0-15 10Q-10 15-5 9Q-9 24 0 28Q9 24 5 9Q13 17 17 8Q22-3 0-2Z',shade,ink,.7)+p('M-4 1Q-9 9 0 17Q9 9 4 1Z','#f7d1a1',ink,.35)+seq(9,i=>el((i%3-1)*2.4,5+Math.floor(i/3)*3,1,.7,ink))+el(0,-3,4,3,hi,ink));
 }
 if(id==='cosmos'){
  const pet=p('M0 0C-8-6-19-24-16-35Q-15-42-9-39L-5-43Q0-39 4-43L9-39Q16-42 17-34C19-24 8-6 0 0Z',fill,ink,.45)+ve('M0-2Q-7-22-10-33M0-2L0-36M0-2Q8-22 11-34',.55);
  return wrap('cosmos-notched-rays',stalk('M0 76Q-2 38 0 0')+seq(5,i=>blade(0,45+i*4,i%2?-62:57,24-i*2,1.8)),seq(8,i=>g(pet,0,0,i*45+Math.sin(i*3)*4,.91+.08*Math.sin(i*5)))+disk(K,9,['#80502c','#d8a143','#f6df86'],52));
 }
 if(id==='snowdrop'){
  const outer=p('M0 0C-10 8-13 24-8 36Q-4 43 0 43Q8 36 10 25C13 10 4 3 0 0Z',fill,ink,.55)+ve('M0 4Q-3 22 0 38',.65,.9);
  return wrap('snowdrop-solitary-three-tepals','<g data-rachis="">'+stalk('M0 76Q-15 18 -6 -32Q0 -50 13 -38Q20 -31 18 -20')+'</g>'+leaf('M0 76Q-23 24-32-11Q-14 4 0 76Z')+leaf('M0 70Q22 23 30 0Q29 38 0 70Z'),
  g(p('M0-2Q-10 8-8 22Q0 29 8 22Q10 8 0-2Z',shade,ink,.55)+p('M-6 20L0 14L6 20L0 24Z','#7c9b62')+g(outer,-1,0,25,.76)+g(outer,1,0,-25,.76)+g(outer,0,1,0,.64,.92)+el(0,-1,4,5,'#7c965a','#4b653e'),18,-20,9));
 }
 if(id==='lilyValley'){
  const bell=p('M0-3C-12-3-13 9-13 16Q-14 21-18 24Q-13 27-8 24Q-3 30 0 25Q5 30 9 24Q14 28 18 24Q13 20 13 15C13 4 8-3 0-3Z',fill,ink,.5)+p('M-16 24Q0 18 16 24Q0 30-16 24Z',mid,ink,.45)+ve('M-8 1Q-12 13-10 20M4 0Q9 12 8 20',.7,.85);
  const nodes=Array.from({length:7},(_,i)=>[n(-9-5*Math.sin(i*.46)),-41+i*12]);
  let st='<g data-rachis="">'+stalk('M0 76'+[...nodes].reverse().map(([x,y])=>'L'+x+' '+y).join(''))+'</g>'+leaf('M0 76Q-50 37-48-14Q-19-3 0 76Z')+leaf('M0 74Q28 22 36-5Q47 39 0 74Z'),heads='';
  for(let i=0;i<7;i++){const [fromX,fromY]=nodes[i],y=fromY-2,x=13+i*2;st+='<g data-pedicel="">'+stalk('M'+fromX+' '+fromY+'Q'+x+' '+(y-13)+' '+x+' '+y,.95)+'</g>';heads+=g(bell,x,y,-12+i*2,.44+i*.055);}
  return wrap('convallaria-one-sided-bells',st,heads);
 }
 if(['statice','chamomile','cherryBlossom','forgetMeNot'].includes(id)){
  const isCherry=id==='cherryBlossom',isCham=id==='chamomile',isForget=id==='forgetMeNot';
  const blossom=isCham?seq(13,i=>g(p('M0 0C-4-4-4-15 0-16Q4-15 4-9L0 0Z',hi,ink,.25),0,0,i*360/13))+disk(K,5,['#a48736','#d6b346','#ffdf77'],25):
   isCherry?seq(5,i=>g(p('M0 0C-9-5-12-15-6-18Q-2-22 0-17Q3-22 8-17C12-12 8-3 0 0Z',fill,ink,.42)+ve('M0-1L0-12',.5),0,0,i*72))+seq(18,i=>{const a=i*2.4,r=3+i%4;return line('M0 0L'+n(r*Math.cos(a))+' '+n(r*Math.sin(a)),ink,.36)+el(r*Math.cos(a),r*Math.sin(a),.7,.7,'#e8c575');}):
   isForget?seq(5,i=>g(el(0,-4,3.8,4.2,fill,ink,.35),0,0,i*72))+el(0,0,2.2,2.2,'#e7c45e',ink,.25)+el(0,0,.8,.8,'#fff4bd'):
   seq(5,i=>g(p('M0 2Q-4-2-2-5Q0-7 2-5Q4-2 0 2Z',fill,ink,.3),0,0,i*72))+el(0,0,1.1,1.1,'#f6e7c3');
  let st='',heads='';
  const nodes=isCherry?[[-5,26,-29,9],[-7,3,28,-13],[-3,-19,-35,-37],[1,-42,23,-53]]:
   isCham?[[0,43,-36,-5],[-2,19,31,-29],[-1,-4,-5,-50]]:
   isForget?[[0,36,-24,13],[-2,13,23,-9],[-1,-9,-22,-31],[0,-37,17,-52]]:
   [[0,40,-37,9],[-2,24,38,-8],[-2,1,-33,-32],[0,-17,26,-51]];
  const rachis='M0 76'+nodes.map(([x,y])=>'L'+x+' '+y).join('');st='<g data-rachis="">'+stalk(rachis)+'</g>';
  const symbol=K+'head';heads='<defs><g id="'+symbol+'">'+blossom+'</g></defs>';
  for(let i=0;i<nodes.length;i++){const [sx,sy,x,y]=nodes[i];st+='<g data-pedicel="">'+stalk('M'+sx+' '+sy+'Q'+n(x*.54)+' '+(y+15)+' '+x+' '+y,1.2)+'</g>';const cnt=isCham?2:isCherry?3:isForget?9:6;
   for(let j=0;j<cnt;j++){const a=(j*2.4+i*.6),radius=(isCham?9:isCherry?13:isForget?10:11)*(isForget&&j>5?.48:1),dx=n(Math.cos(a)*radius),dy=n(Math.sin(a)*radius*.72),ex=n(x+dx),ey=n(y+dy);st+='<g data-floret-pedicel="">'+stalk('M'+x+' '+y+'Q'+n(x+dx*.48)+' '+n(y+dy*.4)+' '+ex+' '+ey,.6)+'</g>';heads+=g('<use href="#'+symbol+'"/>',ex,ey,j*28,(isCham?.82:isCherry?.68:isForget?.69:.72)*(1+.17*Math.sin(i*4+j*2)));}
   if(isCherry)heads+=g(el(0,0,3,5,mid,ink,.4),x+7,y-7,-24);
  }
  if(!isCherry)st+=blade(0,53,-40,32,isCham?2:4)+blade(0,61,42,27,isCham?2:4);
  return wrap(id+'-compound-branch-study',st,heads);
 }
 return null;
}
function flowerArt(id,key,c){
 const specimen=specimenFlower(id,'rel-'+key,c);if(specimen)return specimen;
 const [kind,count,len,w,lift]=flowerProfiles[id]||['full',8,32,12,12],K='rel-'+key;
 let art=gradients(K,c),stem=wood('M0 76Q-3 43 0 0'),face='';
 const multi=['cluster','spike','branch','spray','bells','umbel','lilySpray'].includes(kind);
 if(multi){
  // All pedicels join this continuous rachis, including heads above y=0.
  // Umbel and cluster roots are lower than the heads; avoid an exposed straight tip.
  const tip=kind==='umbel'?27:kind==='cluster'?15:kind==='lilySpray'?-28:-65;
  stem=wood('M0 76Q0 '+n((76+tip)/2)+' 0 '+tip,2.5);
  const countHeads=kind==='cluster'?13:kind==='umbel'?16:kind==='lilySpray'?3:kind==='spray'?9:count;
  const floretKind=kind==='bells'?'cup':kind==='lilySpray'?'lily':kind==='spike'?(id==='goldenrod'?'ray':'cup'):'ray';
  const petalCount=kind==='bells'?4:kind==='lilySpray'?6:kind==='spike'?5:kind==='cluster'?4:kind==='umbel'?5:Math.min(12,count);
  const symbol=K+'head';
  // Species-specific floret morphology without changing the existing rachis contract.
  let headArt;
  if(id==='breath'){
   const tiny=p('M0 1C-4-1-6-5-3-7Q0-10 3-7C6-5 4-1 0 1Z',url(K+'f'),c[0],.22);
   headArt=seq(5,j=>g(tiny,0,0,j*72,.88))+el(0,0,1.5,1.4,'#a5a174',c[0],.28);
  }else if(id==='jasmine'){
   const star=p('M0 1C-3-2-4-8-1-13Q1-16 3-10Q5-5 0 1Z',url(K+'f'),c[0],.3);
   headArt=seq(5,j=>g(star,0,0,j*72+9,.95))+el(0,0,2,2,'#e1cd8b',c[0],.25);
  }else if(id==='waxflower'){
   const cupped=p('M0 0C-5-2-9-7-5-11Q0-14 5-11C9-7 5-2 0 0Z',url(K+'f'),c[0],.4);
   headArt=seq(5,j=>g(cupped,0,0,j*72,.95))+el(0,0,3.2,2.8,c[0])+seq(9,j=>el(2.7*Math.cos(j*TAU/9),2.4*Math.sin(j*TAU/9),.65,.65,'#efda91'));
  }else if(id==='hydrangea'){
   const tepal=p('M0 1C-8 0-14-8-10-14Q-4-19 0-14Q8-19 12-12C16-5 7 1 0 1Z',url(K+'f'),c[0],.32)+line('M0 0Q-3-7-1-12',c[2],.45,.7);
   headArt=seq(4,j=>g(tepal,0,0,j*90+10,.9))+el(0,0,2,1.8,'#a4a47c',c[0],.2);
  }else if(id==='lavender'){
   headArt=p('M0 4Q-6 2-6-4Q-7-9-2-13Q1-16 4-12Q9-10 7-4Q6 2 0 4Z',url(K+'f'),c[0],.3)+p('M-4-6Q-5-12 0-11Q4-14 6-8Q4-3 0-5Q-4-3-4-6Z',c[2],c[0],.25)+p('M0 5L-4 1L-2-3L2 0L4-2L3 2Z','#6d8758','#526746',.2);
  }else if(id==='freesia'){
   headArt=p('M0 5C-3-3-7-9-13-14Q-19-22-10-26Q-5-29 0-24Q8-30 13-24Q20-19 14-13C8-8 4 0 0 5Z',url(K+'f'),c[0],.45)+p('M-12-17Q-15-24-8-24Q-2-26 1-19Q6-26 12-21Q17-15 8-11Q0-7-8-12Z',c[2],c[0],.32)+line('M0 0Q0-12-5-18M0-9L6-18','#edcf8b',.8,.9);
  }else if(id==='delphinium'){
   const tepal=p('M0 0Q-6-2-6-7Q-2-13 3-9Q7-5 0 0Z',url(K+'f'),c[0],.3);
   headArt=p('M0 2Q-5-5-15-11Q-8-12-1-8L5-5Z',c[0],c[0],.3)+seq(5,j=>g(tepal,0,0,j*72,1.15))+el(0,-1,2.5,2.1,'#f0e8c6',c[0],.2)+el(0,0,1,1,c[0]);
  }else if(id==='driedLavender'){
   headArt=seq(5,j=>g(p('M0 2Q-4-2-3-7Q-2-11 1-10Q4-5 0 2Z',url(K+'f'),c[0],.3)+line('M0 1L0-7',c[2],.35,.6),(j%2?2:-2),-Math.floor(j/2)*3,j%2?-25:25,.8))+p('M-4 3Q0-3 4 3L0 6Z','#968c66',c[0],.25);
  }else if(id==='foxglove'){
   headArt=p('M0-4C-10-4-12 3-10 13Q-13 23-16 27Q-11 32-5 29Q0 35 7 29Q15 32 17 27Q11 18 11 10C11 0 5-4 0-4Z',url(K+'f'),c[0],.45)+p('M-13 26Q0 17 13 26Q0 34-13 26Z',c[2],c[0],.4)+seq(9,j=>el((j%3-1)*3.5,18+Math.floor(j/3)*3,.85,1.1,c[0]))+p('M0-3L-5 2L0 5L5 2Z','#718857','#4b623d',.3);
  }else if(id==='gladiolus'){
   const lobe=p('M0 2C-10-2-16-14-11-22Q-5-29 0-24Q6-30 12-22C17-13 10-2 0 2Z',url(K+'f'),c[0],.4)+line('M0 0Q-3-12 0-22',c[2],.65,.85);
   headArt=seq(3,j=>g(lobe,0,0,j*120+10,.93))+seq(3,j=>g(lobe,0,0,j*120+70,.8))+p('M-5 3Q-8-6 0-10Q8-6 5 3Z',c[2],c[0],.3)+line('M0 0Q-3-8-5-10M0 0Q3-8 5-10','#c89e5b',.7);
  }else if(id==='goldenrod'){
   const floret=seq(5,j=>g(el(0,-2,1,2.3,c[2],c[0],.2),0,0,j*72))+el(0,0,1.25,1.25,c[1],c[0],.25);
   headArt=seq(5,j=>{const x=(j%2?-1:1)*(2+j*.8),y=-j*2;return wood('M0 2Q0 '+n(y)+' '+x+' '+y,.5)+g(floret,x,y,j*12,.85);});
  }else if(id==='queenAnne'){
   const floret=seq(5,j=>g(el(0,-1.9,1.15,1.7,c[2],c[0],.18),0,0,j*72))+el(0,0,.85,.85,'#b9b28a');
   headArt=seq(4,j=>{const a=j*TAU/4,x=3.3*Math.cos(a),y=2.5*Math.sin(a);return wood('M0 2L'+n(x)+' '+n(y),.45)+g(floret,x,y,j*20,.84);});
  }else if(id==='snapdragon'){
   headArt=p('M0 5C-4-2-9-6-13-12Q-16-23-7-25Q0-24 5-22Q12-25 16-15Q17-7 7-2L3 5Z',url(K+'f'),c[0],.45)+p('M-11-10Q-2-17 9-12Q18-6 8-2Q0 3-8-2Z',c[2],c[0],.4)+p('M-7-11Q0-16 7-11Q4-5-3-6Z',c[0],'none',0,.8)+line('M-10-14Q0-21 10-14',c[2],.65,.85);
  }else if(id==='stock'){
   const lobe=p('M0 2C-5 1-12-6-9-12Q-6-17 0-12Q6-17 10-11C13-6 5 1 0 2Z',url(K+'f'),c[0],.35)+line('M0 0L0-11',c[2],.45,.7);
   headArt=seq(4,j=>g(lobe,0,0,j*90+15,.92))+el(0,0,2.4,2.1,'#e4d19a',c[0],.2);
  }else if(id==='yellowFreesia'){
   headArt=p('M0 5C-4-5-10-11-16-16Q-19-24-10-26Q-4-31 1-25Q8-31 14-24Q21-19 14-13C8-8 4-2 0 5Z',url(K+'f'),c[0],.45)+p('M-13-18Q-16-24-8-25Q0-28 2-19Q9-25 15-19Q17-12 8-10Q0-7-9-12Z',c[2],c[0],.35)+p('M0-7Q-6-14 0-19Q6-14 0-7Z','#e9ab4b')+line('M0 0Q1-9 0-17','#f8e5a0',.9);
  }else if(id==='lilySpray'){
   const pet=p('M0 2C-8-7-14-19-10-30Q-4-40 0-42Q8-37 12-28C15-17 8-5 0 2Z',url(K+'f'),c[0],.35)+line('M0-2L0-37',c[2],.6,.8);
   headArt=seq(3,j=>g(pet,0,0,j*120,.91))+seq(3,j=>g(pet,0,0,j*120+60,.78))+seq(6,j=>{const a=j*TAU/6,x=10*Math.cos(a),y=10*Math.sin(a)-3;return line('M0 0L'+n(x)+' '+n(y),'#b4a55e',.65)+el(x,y,2.3,1.15,'#9c673d');});
  }else headArt=bloom(c,K,floretKind,petalCount,len,w,lift,true);
  // Keep real continuous local-space shading for the new hydrangea/lavender heads.
  if(['hydrangea','lavender'].includes(id)){
   const shade=K+'-floret-face';
   art+='<defs><linearGradient id="'+shade+'" gradientUnits="userSpaceOnUse" x1="-8" y1="2" x2="6" y2="-18"><stop stop-color="'+c[0]+'"/><stop offset=".55" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[2]+'"/></linearGradient></defs>';
   headArt=headArt.replaceAll(url(K+'f'),url(shade));
  }
  art+='<defs><g id="'+symbol+'">'+headArt+'</g></defs>';
  const nodes=[];
  for(let i=0;i<countHeads;i++){
   let x,y,s,a;
   if(kind==='cluster'){const R=34*Math.sqrt((i+.5)/countHeads),t=i*2.39996;x=R*Math.cos(t);y=-15+R*Math.sin(t)*.73;s=.9+.13*Math.sin(i);a=i*23;}
   else if(id==='freesia'||id==='yellowFreesia'){const t=i/(countHeads-1||1);x=12+19*Math.sin(t*Math.PI);y=36-96*t;s=1-.55*t;a=28-t*32;}
   else if(id==='goldenrod'){const t=i/(countHeads-1);x=(i%2?-1:1)*(12+18*Math.sin(t*Math.PI))*(1-.7*t);y=40-104*t;s=.93-.45*t;a=i%2?-30:30;}
   else if(id==='driedLavender'){const t=i/(countHeads-1);x=(i%2?-1:1)*(5+4*Math.sin(t*Math.PI));y=27-86*t;s=1-.33*t;a=i%2?-16:16;}
   else if(id==='gladiolus'){const t=i/(countHeads-1);x=(i%2?-1:1)*(9+8*Math.sin(t*Math.PI));y=38-100*t;s=1-.50*t;a=i%2?-22:22;}
   else if(id==='foxglove'){const t=i/(countHeads-1);x=9+12*Math.sin(t*Math.PI);y=35-99*t;s=1-.48*t;a=12+t*9;}else if(kind==='spike'||kind==='bells'){const t=i/(countHeads-1||1);x=(i%2?-1:1)*(10+7*Math.sin(t*Math.PI))*(1-.5*t);y=37-100*t;s=1-.40*t;a=kind==='bells'?145+(i%2?-27:27):(i%2?-40:40);}
   else if(kind==='umbel'){const t=i/(countHeads-1);x=-43+86*t;y=-34-17*Math.sin(t*Math.PI)+3*Math.sin(i*2.4);s=.62+.12*Math.sin(i*2);a=i*29;}
   else if(kind==='lilySpray'){x=[-32,28,0][i];y=[-6,-30,-52][i];s=[.76,.84,.76][i];a=[-31,26,8][i];}
   else{const t=i/(countHeads-1);x=(i%2?-1:1)*(17+22*Math.sin(t*Math.PI));y=27-84*t;s=.62+.20*Math.sin(i*2);a=i*31;}
   nodes.push({x,y,s,a});
   const from=kind==='umbel'?'0 27':kind==='cluster'?'0 15':'0 '+n(Math.max(tip,Math.min(56,y+24)));
   stem+=wood('M'+from+'Q'+n(x*.35)+' '+n(y+10)+' '+n(x)+' '+n(y),1.35);
  }
  face=nodes.sort((a,b)=>a.y-b.y).map(({x,y,s,a},i)=>{
   const head='<use href="#'+symbol+'"/>';
   if(!['breath','queenAnne','forgetMeNot','statice','waxflower'].includes(id))return g(head,x,y,a,s);
   const r=id==='queenAnne'?5.5:id==='breath'?6.8:id==='waxflower'?10:6.4;
   let cluster='';for(let j=0;j<3;j++){const q=(j*TAU/3+i*.41),dx=r*Math.cos(q),dy=r*Math.sin(q)*.72;cluster+=wood('M0 0Q'+n(dx*.48)+' '+n(dy*.64)+' '+n(dx)+' '+n(dy),.55)+g(head,dx,dy,17*j,.72+(j%2)*.06);}
   return g(cluster+head,x,y,a,s);
  }).join('');
 }else{
  const shape=kind==='pincushion'?'point':'point';
  stem+=g(surface(green,-Math.PI/2,37,7,0,3,3,shape,2),0,48,-38)+g(surface(green,-Math.PI/2,29,6,0,3,3,shape,4),0,40,46);
  face=bloom(c,K,kind,count,len,w,lift,false,id);
 }
 return art+'<g data-local-support="">'+stem+'</g>'+face;
}
function refinedGreen(id,K,c){
 const n=x=>Math.round(x*100)/100,xy=(x,y)=>n(x)+' '+n(y),mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join(''),r=(i,s)=>((Math.sin(i*127.1+s*311.7)*43758.5453)%1+1)%1;
 const p=(d,f='none',s='none',w=.5,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`,l=(d,s,w,o=1)=>p(d,'none',s,w,o),g=(a,x,y,angle=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${a}</g>`,url=id=>`url(#${K}-${id})`;
 const grad=(id,stops,attrs)=>`<linearGradient id="${K}-${id}" ${attrs}>${stops.map(([v,f])=>`<stop offset="${v}" stop-color="${f}"/>`).join('')}</linearGradient>`;
 const stem=(d,w=2.5)=>l(d,id==='monstera'?'#405b37':'#968460',w)+l(d,id==='monstera'?'#91a760':'#e1d3a7',w*.43,.9);
 let defs='',support='',body='';
 if(id==='monstera'){
  const d='M0 32C-17 30-31 23-40 12Q-43 7-39 5Q-20 10-12 7Q-35 1-49-8Q-54-17-47-20Q-25-9-15-12Q-37-23-48-34Q-49-43-39-47Q-24-30-11-28Q-29-43-26-52Q-20-62-8-57Q-2-53 0-44Q12-63 26-53Q33-48 27-40Q17-31 11-27Q26-32 39-45Q50-45 49-35Q39-22 16-13Q30-13 50-23Q55-18 50-8Q36 2 14 7Q29 9 43 4Q48 9 40 17Q25 30 0 32Z M-8-22C-13-29-22-32-24-25Q-23-19-14-16Q-8-15-8-22Z M8-5Q13-13 22-12Q28-10 24-4Q15 2 10 1Q7-1 8-5Z M-9 13Q-14 7-22 9Q-26 14-20 17Q-13 19-9 13Z';
  defs+=grad('leaf',[[0,c[2]],[.38,c[1]],[.65,mix(c[1],c[0],.35)],[1,c[0]]],'x1=".12" y1="0" x2=".9" y2="1"')+`<clipPath id="${K}-blade"><path d="${d}" clip-rule="evenodd"/></clipPath>`;
  support=stem('M0 76Q-5 49 0 32',3.1);
  body=`<path d="${d}" fill="${url('leaf')}" fill-rule="evenodd" stroke="${c[0]}" stroke-width=".8"/>`;
  let veins='M0 32Q-3-7 0-44',fine='';for(const [x,y,ex,ey] of [[-1,19,-36,15],[-2,5,-46,-12],[-2,-12,-40,-36],[-1,-26,-18,-53],[-1,19,38,14],[-2,5,45,-15],[-2,-12,43,-36],[-1,-26,20,-51]]){veins+=`M${xy(x,y)}Q${xy(ex*.52,(y+ey)/2+3)} ${xy(ex,ey)}`;for(let j=1;j<5;j++){const t=j/5,a=x+(ex-x)*t,b=y+(ey-y)*t;fine+=`M${xy(a,b)}q${xy(ex*.10,-3)} ${xy(ex*.13,-7)}`;}}
  body+=`<g clip-path="url(#${K}-blade)">`+l(veins,c[0],1.5,.42)+l(veins,c[2],.65,.85)+l(fine,c[2],.37,.48)+l(d,c[2],.35,.62)+'</g>';
 }else if(id==='bunnyTail'||id==='pampas'){
  const bunny=id==='bunnyTail';defs+=grad('head',[[0,c[0]],[.3,c[1]],[.65,c[2]],[1,mix(c[1],c[2],.55)]],'x1=".12" y1=".8" x2=".78" y2=".1"');
  const heads=bunny?[[-26,-24,-13,.88],[0,-44,4,1],[24,-16,16,.83]]:[[-26,-12,-15,.82],[0,-8,3,1],[23,3,18,.72]];
  for(let i=0;i<heads.length;i++){const [x,y,a,s]=heads[i];support+=stem(`M0 76Q${xy(x*.28,34)} ${xy(x,y)}`,bunny?1.8:2.3);let h='',dark='',mid='',light='';
   if(bunny){h=p('M0 1C-10-1-15-13-13-24Q-11-41 0-44Q10-43 13-26C17-12 10-1 0 1Z',url('head'),c[0],.45);for(let j=0;j<230;j++){const t=r(j,9),v=r(j,13)*2-1,w=13*Math.sin(Math.PI*t)**.62,xx=w*v,yy=-44*t,dx=3*v+(r(j,4)-.5)*3,dy=3+r(j,2)*6;const d=`M${xy(xx*.81,yy+3)}Q${xy(xx,yy)} ${xy(xx+dx,yy-dy)}`;if(j%4===0)dark+=d;else if(j%3===0)mid+=d;else light+=d;}}
   else{h=p('M0 1C-7-7-16-20-16-37Q-16-57-3-78Q6-65 12-48Q20-27 11-10Q5-2 0 1Z',url('head'),'none',.1,.73);for(let j=0;j<370;j++){const t=r(j,19),side=j%2?1:-1,w=18*Math.sin(Math.PI*t)**.76,xx=side*w*(.2+.8*r(j,8)),yy=-78*t,dx=side*(3+r(j,2)*8)*(1-t*.45),dy=5+r(j,3)*10;const d=`M${xy(xx*.22,yy+5)}Q${xy(xx*.65,yy+1)} ${xy(xx+dx,yy-dy)}`;if(j%5===0)dark+=d;else if(j%3===0)mid+=d;else light+=d;}}
   h+=l(dark,c[0],bunny?.43:.37,.51)+l(mid,c[1],.48,.78)+l(light,c[2],.52,.87);body+=g(h,x,y,a,s);
  }
  support+=p('M0 76Q-21 60-37 43Q-14 53 0 76Z',mix(c[0],'#889264',.48))+p('M0 76Q16 60 28 35Q21 61 0 76Z',mix(c[0],'#889264',.54));
 }else throw Error('Unknown refined greenery '+id);
 return `<defs>${defs}</defs><g data-greenery-profile="${id}">${support}${body}</g>`;
}
function foliage(id,key,c){
 if(['monstera','bunnyTail','pampas'].includes(id))return refinedGreen(id,'rel-'+key,c);
 const K='rel-'+key;let a=gradients(K,c),stems=wood('M0 76Q-5 29 3 -65',2.7),blades='';
 const leaf=(len,w,i,form='point')=>surface(c,-Math.PI/2,len,w,0,5,4,form,i);
 const botanicalLeaf=(L,W,i,kind)=>{
  const N=n,point=(x,y)=>N(x)+' '+N(y),profile=kind==='silverEucalyptus'?'coin':kind==='eucalyptus'?'sickle':kind==='ivy'?'ivy':kind==='dustyMiller'?'lobed':kind==='fern'?'pinna':kind==='olive'?'lance':'blade';
  const revised=['foliageArc','ivy','ruscus','trailingVine','fern'].includes(kind),tip=profile==='sickle'?W*1.9:kind==='trailingVine'?W*.27:0;
  let d;
  if(profile==='coin')d='M0 0C'+point(-W*.95,-L*.15)+' '+point(-W*1.18,-L*.55)+' '+point(-W*.56,-L*.82)+'Q'+point(0,-L*1.10)+' '+point(W*.63,-L*.82)+'C'+point(W*1.14,-L*.55)+' '+point(W*.93,-L*.15)+' 0 0Z';
  else if(profile==='ivy')d='M0 0Q'+point(-W*.6,-L*.09)+' '+point(-W,-L*.30)+'L'+point(-W*.52,-L*.44)+'L'+point(-W*.9,-L*.78)+'L'+point(-W*.30,-L*.68)+'L0 '+N(-L)+'L'+point(W*.31,-L*.66)+'L'+point(W*.87,-L*.77)+'L'+point(W*.51,-L*.42)+'L'+point(W,-L*.28)+'Q'+point(W*.46,-L*.06)+' 0 0Z';
  else if(profile==='lobed'||profile==='pinna'){
   const steps=profile==='lobed'?18:24,points=[];for(let j=0;j<=steps;j++){const t=j/steps,w=W*Math.sin(Math.PI*t)**.72*(j%2?(profile==='lobed'?.3:.46):1)*(1+.08*Math.sin(j*2));points.push([-w,-L*t]);}
   for(let j=steps-1;j>=0;j--){const t=j/steps,w=W*Math.sin(Math.PI*t)**.72*(j%2?(profile==='lobed'?.3:.46):1)*(1+.08*Math.sin(j*2+1));points.push([w,-L*t]);}
   const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];d='M'+xy(mid(points.at(-1),points[0]))+points.map((a,j)=>'Q'+xy(a)+' '+xy(mid(a,points[(j+1)%points.length]))).join('')+'Z';
  }else d='M0 0C'+point(-W*(kind==='ruscus'?.78:.94),-L*.29)+' '+point(tip-W,-L*.65)+' '+point(tip,-L)+'C'+point(tip+W*.73,-L*.64)+' '+point(W*.91,-L*.27)+' 0 0Z';
  let veins='';for(let j=1;j<=5;j++){const t=j/7,ww=W*Math.sin(Math.PI*t)*(profile==='lobed'?.55:.75),x=tip*t*t,y=-L*t;veins+='M'+point(x,y)+'Q'+point(x-ww*.44,y-L*.07)+' '+point(x-ww,y-L*.15)+'M'+point(x,y)+'Q'+point(x+ww*.42,y-L*.07)+' '+point(x+ww,y-L*.15);}
  if(profile==='ivy')veins+='M0 0L'+point(-W*.64,-L*.28)+'M0 0L'+point(W*.64,-L*.28)+'M0 0L'+point(-W*.52,-L*.65)+'M0 0L'+point(W*.52,-L*.65);
  const mid='M0 0Q'+point(tip*.25,-L*.54)+' '+point(tip,-L);
  let detail='';if(profile==='lobed'){for(let j=1;j<17;j++){const t=j/18,x=W*Math.sin(t*Math.PI)*.22*Math.sin(j*4),y=-L*t;detail+=line('M'+point(x,y)+'l.65 -.9',c[2],.5,.8);}}else if(profile==='sickle'){for(let j=1;j<9;j++){const t=j/10,x=tip*t*t,y=-L*t;detail+=line('M'+point(x,y)+'q'+N(-W*.35)+' -2 '+N(-W*.6)+' -4',c[2],.5,.7);}}
  if(revised){let fine='';for(let j=1;j<=7;j++){const t=j/9,y=-L*t,x=tip*t*t,ww=W*Math.sin(Math.PI*t)*(kind==='fern'?.54:.65);fine+='M'+point(x,y)+'Q'+point(x-ww*.42,y-L*.05)+' '+point(x-ww,y-L*.10)+'M'+point(x,y)+'Q'+point(x+ww*.42,y-L*.05)+' '+point(x+ww,y-L*.10);}const fold='M0 0Q'+point(-W*.14,-L*.50)+' '+point(tip,-L)+'Q'+point(W*.31,-L*.53)+' 0 0Z';detail+=p(fold,c[0],'none',.1,.16)+line(fine,c[2],.28,.55);if(kind==='ivy')detail+=line('M0 0Q'+point(-W*.4,-L*.30)+' '+point(-W*.52,-L*.44)+'M0 0Q'+point(W*.4,-L*.30)+' '+point(W*.51,-L*.42),c[0],.52,.42);}
  return '<g data-leaf-profile="'+profile+'">'+p(d,url(K+'f'),c[0],.48)+p(d,url(K+'s'),'none',.1,.24)+line(mid,c[0],.80,.52)+line(mid,c[2],.34,.85)+line(veins,c[2],.32,.67)+line(d,c[2],.28,.48)+detail+'</g>';
 };
 if(id==='monstera'){
  const d='M0 32C-46 20 -62 -31 -29 -54Q-10 -62 0 -43Q10 -62 29 -54C62 -31 46 20 0 32Z M-15 -30Q-27 -34 -31 -21Q-25 -9 -15 -17Z M15 -30Q27 -34 31 -21Q25 -9 15 -17Z M-13 -6Q-31 -9 -31 4Q-20 14 -13 4Z M13 -6Q31 -9 31 4Q20 14 13 4Z';
  return a+wood('M0 76Q-4 50 0 32',3.1)+ '<path d="'+d+'" fill="'+url(K+'f')+'" fill-rule="evenodd" stroke="'+c[0]+'" stroke-width=".8"/>'+line('M0 32Q-2 -7 0 -43M0 14Q-22 7 -39 -5M0 1Q22 -6 40 -19M0 -19Q-20 -27 -30 -42M0 -18Q15 -27 28 -41',c[2],.95,.7);
 }
 if(['berry','seedPods','wheat','bunnyTail','pampas'].includes(id)){
  const count=id==='pampas'?3:id==='bunnyTail'?5:id==='wheat'?17:9;
  stems=wood('M0 76Q0 8 0 -65',2.7);
  for(let i=0;i<count;i++){const t=i/(count-1),x=(i%2?-1:1)*(id==='pampas'?21:13+8*Math.sin(i)),y=37-92*t;
   stems+=wood('M0 '+n(y+17)+'Q'+n(x*.35)+' '+n(y+10)+' '+n(x)+' '+n(y),1.3);
   if(id==='berry'||id==='seedPods'){blades+=el(x,y,id==='berry'?8:7,id==='berry'?8:12,url(K+'s'),c[0],.6)+el(x-2,y-3,1.3,1,c[2]);}
   else if(id==='wheat')blades+=g(leaf(16,4.5,i,'round'),x,y,i%2?-40:40)+line('M'+n(x)+' '+n(y-8)+'l'+(i%2?-5:5)+' -12',c[2],.55);
   else{const h=id==='pampas'?40:22,w=id==='pampas'?12:8;blades+=g(el(0,-h*.36,w,h*.63,url(K+'s'),c[0]),x,y);let hairs='';for(let j=0;j<90;j++){const t=j/90,yy=-h*t,xx=Math.sin(j*2.399)*w*Math.sin(Math.PI*t);hairs+='M'+n(xx*.45)+' '+n(yy+5)+'Q'+n(xx)+' '+n(yy)+' '+n(xx+Math.sign(xx)*3)+' '+n(yy-5);}blades+=g(line(hairs,c[2],.43,.73),x,y);}
  }return a+stems+blades;
 }
 const count=id==='fern'?10:id==='eucalyptus'||id==='silverEucalyptus'?7:id==='foliageArc'?8:7;
 const curved=['ivy','trailingVine','foliageArc'].includes(id),paired=['fern','olive','eucalyptus','silverEucalyptus','ruscus'].includes(id);
 stems=wood('M0 76Q'+(curved?' -43 20 5 -60':'-5 14 3 -65'),2.7);
 for(let i=0;i<count;i++){
  const t=i/(count-1),[x,y]=reliefAxis(.20+.77*t,curved);
  for(const side of (paired?[-1,1]:[i%2?-1:1])){
   const L=(id==='fern'?42:id==='olive'?35:id==='silverEucalyptus'?27:id==='eucalyptus'?46:id==='ruscus'?46:id==='foliageArc'?38:id==='trailingVine'?43:42)*(1-.55*t),W=(id==='fern'?6:id==='olive'?5:id==='silverEucalyptus'?14:id==='eucalyptus'?7:id==='ivy'?18:id==='dustyMiller'?14:id==='ruscus'?6.4:id==='trailingVine'?10.2:id==='foliageArc'?7.1:9)*(1-.36*t),angle=side*(id==='fern'?72-17*t:id==='ruscus'?48:id==='foliageArc'?58:id==='trailingVine'?46:51)+8*Math.sin(i);
   stems+=wood('M'+n(x)+' '+n(y)+'l'+(side*3)+' -3',1.05);
   blades+=g(botanicalLeaf(L,W,i,id),x+side*3,y-3,angle);
  }
 }
 return a+stems+blades;
}
function accessory(id,key,c){
 const K='rel-'+key,fill=url(K+'f'),ball=url(K+'s');
 const support=id==='chocolate'?'M0 76Q0 53 0 12M0 66Q-18 45-29 9M0 66Q17 45 26 10':id==='hangingStars'?'M0 76Q-4 18 0-40':id==='charm'?'M0 76Q-6 20 0-34':id==='pearls'?'M0 76Q-3 48 0 30':id==='tissue'?'M0 76Q-3 48 0 36':'M0 76Q-3 45 0 19';
 let art=gradients(K,c)+'<g data-local-support="">'+mount(support,2.4)+'</g>',face='';
 const paper=(d,dx=3,dy=4)=>g(p(d,c[0],c[0],.5),dx,dy)+p(d,fill,c[0],.7);
 if(id==='giftTag'||id==='messageCard'||id==='loveLetter'){
  const d=id==='giftTag'?'M-35 -25L-18 -43H21L36 -25V37H-35Z':id==='messageCard'?'M-43-31H34L43-22V31H-43Z':'M-43 -31H43V31H-43Z';
  face=paper(d)+(id==='loveLetter'?p('M-43 -31L0 7 43 -31M-43 31L-11 -1M43 31L11 -1','none',c[0],1)+el(0,7,8,7,ball,c[0]):seq(4,i=>line('M-24 '+(-10+i*9)+'H'+(24-i*4),c[0],.8,.65)));
  if(id==='messageCard')face+=p('M34-31V-22H43Z',c[1],c[0],.45)+p('M-37-25H29V25H-37Z','none',c[0],.65)+line('M-32 18Q-25 11-19 17Q-12 23-5 17',c[0],.8)+el(29,18,3,3,c[1],c[0],.4);
  if(id==='giftTag')face+=p('M-29-23L-15-37H17L30-23V31H-29Z','none',c[0],.55)+el(0,-33,4.2,3.5,c[0])+el(0,-33,2.5,2.1,'#66563e')+line('M0-34C-16-44-13-57 0-56C13-57 16-44 0-34','#9b8251',1.6)+line('M-1-35Q-8-46-4-52','#f4d9a1',.65)+line('M-23 23Q-17 18-12 23Q-6 28 1 22',c[0],.65,.8);
  if(id==='loveLetter')face+=p('M-43 31L-13 2Q0 13 13 2L43 31Z',fill,c[0],.55)+p('M-43-31L0 11L43-31Z',url(K+'f'),c[0],.65)+line('M-40-28L0 8L40-28',c[2],.75,.85)+el(0,9,8.8,8,ball,c[0],.55)+el(0,9,5.8,5.1,'none',c[2],.6)+p('M-3 9Q-5 4 0 6Q5 4 3 9L0 12Z',c[2]);
 }else if(id==='pearls'){
  const curve=t=>[-47+94*t,-25+55*Math.sin(Math.PI*t)];
  face=line(Array.from({length:49},(_,i)=>{const [x,y]=curve(i/48);return (i?'L':'M')+n(x)+' '+n(y);}).join(''),'#9a805b',1.2)+seq(21,i=>{const t=i/20,[x,y]=curve(t),r=3.1+1.35*Math.sin(Math.PI*t);return el(x,y,r,r*.94,ball,c[0],.36)+el(x-r*.28,y-r*.33,r*.28,r*.18,c[2])+el(x+r*.28,y+r*.3,r*.19,r*.12,c[1]);})+el(-47,-26,3,2,'none','#9a805b',1)+el(47,-26,3,2,'none','#9a805b',1);
 }
 else if(id==='teddy'){
  const fur=(d)=>p(d,ball,c[0],.55);
  const body='M-20-2C-35 2-40 16-32 28Q-28 34-21 27Q-31 41-20 46Q-9 51 0 40Q11 51 21 46Q33 41 24 27Q34 35 39 23C43 11 30 1 20-2Z';
  const head='M-23-27Q-27-36-34-33Q-43-30-38-19Q-36-12-26-13C-35 8-17 16 0 14Q26 17 30-4Q32-12 25-18Q38-16 40-27Q38-38 28-34Q23-32 22-27Q0-39-23-27Z';
  face=fur(body)+el(-17,40,10,6,c[1],c[0],.45)+el(17,40,10,6,c[1],c[0],.45)+fur(head)+el(-31,-26,5.8,6.2,c[1],c[0],.4)+el(32,-26,5.8,6.1,c[1],c[0],.4)+el(0,3,13,9,c[2],c[0],.35)+el(-9,-11,2.5,2.9,'#342924')+el(9,-11,2.5,2.9,'#342924')+el(-9.6,-12,.75,.8,'#f7e5c5')+el(8.4,-12,.75,.8,'#f7e5c5')+p('M-5-1Q0-5 5-1Q4 4 0 5Q-4 4-5-1Z','#664233')+line('M0 5V7Q-4 11-7 8M0 7Q5 11 7 8',c[0],.8)+seq(30,i=>{const t=i*2.39996,R=17*Math.sqrt((i+.5)/30);return line('M'+n(R*Math.cos(t))+' '+n(-14+R*.72*Math.sin(t))+'q1 0 1.8 2',c[2],.55,.65);})+seq(32,i=>{const t=i*2.39996,R=15*Math.sqrt((i+.5)/32);return line('M'+n(R*Math.cos(t))+' '+n(25+R*.8*Math.sin(t))+'q1.3 0 2 1.8',c[2],.5,.6);});
 }
 else if(id==='chocolate'){
  const praline=p('M-19-9Q-16-21 0-22Q17-22 20-10L20 10Q14 21 0 21Q-15 21-20 10Z',c[0],c[0],.7)+p('M-19-9Q-15-21 0-22Q17-22 20-10Q15 0 0 1Q-15 0-19-9Z',fill,c[0],.55)+p('M-17 1Q0 11 17 1V9Q0 17-17 9Z',c[1],'none',0,.45)+seq(5,i=>line('M-14 '+(-13+i*3)+'Q0 '+(-19+i*3)+' 13 '+(-11+i*3),'#e0aa82',.95,.76));
  face=g(praline,-29,9,-18,.9)+g(praline,26,10,16,.91)+g(praline,0,-15,3,1.02);
 }
 else if(id==='butterfly'){
  const fore='M0 0C6-23 23-49 47-45Q54-38 49-25Q44-8 18 3Z',hind='M2 1Q29-10 40 9Q51 26 29 33Q10 34 2 1Z';
  const wings=p(fore,fill,c[0],.65)+p(hind,ball,c[0],.65)+p('M5-4Q25-35 43-40Q47-20 27-7Z',c[2],c[0],.38)+p('M6 4Q25 1 35 12Q38 26 22 28Z',c[2],c[0],.35)+line('M2 0Q23-19 44-39M17-14L24-34M25-10L44-20M3 3Q19 10 32 27M15 10L32 10',c[0],.65,.85)+seq(7,i=>el(45-i*3.3,-32+i*4.5,1.5,1.1,c[2]));
  face=g(wings,0,0,6)+g(wings,0,0,-6,-1,1)+el(0,1,2.6,17,'#574735')+el(0,-15,3,3,'#574735')+line('M-1-16Q-6-25-12-27M1-16Q6-25 12-27','#574735',.85);
 }
 else if(id==='heartPick'){
  const d='M0 38C-12 26-43 3-41-16Q-39-37-21-38Q-5-39 0-22Q8-41 25-38Q44-35 42-15C40 5 13 29 0 38Z';
  face=g(p(d,c[0],c[0],.6),2,3)+p(d,ball,c[0],.75)+p('M-33-15Q-30-32-18-32Q-10-32-6-23Q-17-25-24-13Z',c[2],'none',0,.55)+line('M-31-10Q-20 9 0 30Q21 9 32-9',c[2],.6,.65)+line('M0 38Q12 29 22 19',c[0],1.1);
 }
 else if(id==='waxSeal'){
  const rim='M-29-4Q-36-15-24-20Q-24-32-11-28Q1-37 12-29Q29-34 27-18Q37-8 30 4Q36 21 23 23Q20 34 6 30Q-8 37-17 27Q-34 28-30 10Z';
  face=g(p(rim,c[0]),1.8,2.5)+p(rim,ball,c[0],.55)+el(0,0,25,24,c[1],c[0],1)+el(0,0,22,21,ball,c[2],.75)+el(0,0,19.5,18.8,'none',c[0],.65)+p('M0 13C-8 7-19-4-12-11Q-6-16 0-8Q7-17 13-10C19-2 8 7 0 13Z',c[0],c[2],.7)+line('M-27-6Q-28-17-19-22M10-27Q21-26 25-17',c[2],1,.76)+seq(18,i=>{const t=i*TAU/18;return el(20*Math.cos(t),19*Math.sin(t),.7,.65,c[0]);});
 }
 else if(id==='charm'||id==='hangingStars'){
  const star=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?10:23;return [r*Math.cos(a),r*Math.sin(a)];});
  const metal=p(poly(star),fill,c[0],.8)+p('M0 0L0-23 6-8Z',c[2])+p('M0 0L22-7 10 4Z',c[0])+p('M0 0L-13 19-6 8Z',c[1])+el(0,0,3,2.8,ball,c[0],.35);
  const xs=id==='charm'?[0]:[-31,0,31],scale=id==='charm'?1:.7;
  face=seq(xs.length,i=>{const x=xs[i],y=id==='charm'?0:i%2*11,top=y-23*scale,ringY=top-2.4;
   return line('M0 -40Q'+n(x*.65)+' -42 '+x+' '+n(ringY-2.2),'#a28a51',.9)+el(x,ringY,2.4,3,'none','#9f783b',.9)+g(metal,x,y,0,scale);});
 }
 else if(id==='tissue'){face='<g data-anatomy="folded-tissue">'+seq(5,i=>{const x=-42+i*20;return p('M0 36Q'+n(x*.55)+' 0 '+x+' -43Q'+n(x+10)+' -35 '+n(x+21)+' -47L'+n(x+29)+' -19Q'+n(x*.43)+' 10 0 36Z',i%2?fill:c[1],c[0],.42,.91)+line('M0 36Q'+n(x*.6)+' 0 '+n(x+9)+' -34',c[2],1,.8);})+line('M-32 -29Q-17-23-8-12M9-19Q22-25 34-25',c[0],.55,.45)+'</g>';}
 else if(id==='laceOverlay'){face='<g data-anatomy="openwork-folded-lace">'+seq(6,i=>{const angle=-65+i*26;return g(p('M0 32Q-22-3-21-33Q-17-45-8-37Q0-49 8-37Q17-45 21-33Q22-3 0 32Z',c[1],c[0],.5,.23)+line('M0 32Q-22-3-21-33Q-17-45-8-37Q0-49 8-37Q17-45 21-33Q22-3 0 32Z',c[0],.8)+seq(5,j=>g(line('M0-6Q-7-5-5 0Q-8 5 0 7Q8 5 5 0Q7-5 0-6ZM-5 0L5 0M0-6V7',c[2],.85)+el(0,0,1,1,c[0]),(j%2?3:-3),-31+j*11,0,1-j*.09)),0,25,angle,.9);})+'</g>';}
 return art+face;
}
export function expandedReliefArt(source,key,colors,category){
 const K='rel-'+key,body=category==='3D flowers'?flowerArt(source,K,colors):category==='3D greenery'?foliage(source,K,colors):accessory(source,K,colors);
 return '<g data-attachment="botanical" data-joint="0 76" data-relief-source="'+source+'">'+body+'</g>';
}
export const legacyRelief=[
 ['lily','White lily','Flowers',['#a7a589','#eee8d1','#fffdf2'],162],['bud','Lily bud','Flowers',['#657853','#b9c797','#f4edcc'],78],['breath','Baby’s breath','Flowers',['#a7a88c','#f0ead4','#fffef6'],82],['eucalyptus','Eucalyptus','Greenery',['#3d6252','#86a393','#d0d9ba'],100],['rose','Red rose','Flowers',['#541426','#c54b65','#f5c0ac'],110],['aster','White aster','Flowers',['#a7a589','#eee8d1','#fffdf2'],90],['whiteRose','Ivory rose','Flowers',['#9e957b','#e8dec4','#fff9e8'],108],['carnation','Blush carnation','Flowers',['#a04a6d','#e5a0b9','#ffe0dc'],110],['chrysanthemum','Cream chrysanthemum','Flowers',['#aa955d','#e9d99b','#fff8db'],110],['gerbera','White gerbera','Flowers',['#ada38f','#e8e2cf','#fff9eb'],110],['iris','Blue iris','Flowers',['#494583','#8784c3','#d8ccf1'],119],['sunflower','Sunflower','Flowers',['#a46b22','#ecb743','#ffe5a0'],134],['lilySpray','Branched lily','Flowers',['#969c78','#e9e6c9','#fffef0'],190],['foliageArc','Arching foliage','Greenery',['#2d4632','#6b8b50','#b7c991'],172],['pinkLily','Pink lily','Flowers',['#a65072','#e7a0b7','#ffe0d9'],162],['lisianthus','Lisianthus','Flowers',['#78658e','#c4abd9','#efe1f5'],117],['statice','Purple statice','Flowers',['#5d497b','#9373b4','#ddc6e9'],100],['freesia','Red freesia','Flowers',['#9b3c48','#d76c73','#ffd1b8'],115]
];
