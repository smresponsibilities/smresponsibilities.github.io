// Original Litchi chinensis fruiting study. Deterministic vector pigment, no raster assets.
const n=x=>Math.round(x*100)/100;
const rnd=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const p=(d,f,s='none',w=.5,o=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
const line=(d,c,w,o=1)=>p(d,'none',c,w,o);
const group=(art,tr)=>'<g transform="'+tr+'">'+art+'</g>';
const radial=(id,a,b,c)=>'<radialGradient id="'+id+'" cx=".32" cy=".24" r=".84"><stop stop-color="'+a+'"/><stop offset=".53" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>';
function twig(d,w){return line(d,'#584c32',w)+line(d,'#968363',w*.64)+line(d,'#c5ae80',w*.20,.75);}
function blade(key,len,w,seed,pale=false){
 const d='M0 0C'+n(-w*.63)+' '+n(-len*.14)+' '+n(-w*1.2)+' '+n(-len*.56)+' '+n(-w*.56)+' '+n(-len*.77)+'Q'+n(-w*.22)+' '+n(-len*.92)+' '+n(w*.18)+' '+(-len)+'C'+n(w*.3)+' '+n(-len*.78)+' '+n(w*1.15)+' '+n(-len*.43)+' '+n(w*.6)+' '+n(-len*.19)+'Q'+n(w*.22)+' '+n(-len*.05)+' 0 0Z';
 let veins='',grain='',glints='';
 for(let i=1;i<=11;i++){const t=i/13,y=-len*t,x=w*.14*t,r=w*Math.sin(Math.PI*t)*.76;
  veins+='M'+n(x)+' '+n(y)+'Q'+n(x-r*.52)+' '+n(y-len*.07)+' '+n(x-r)+' '+n(y-len*.15)+'M'+n(x)+' '+n(y)+'Q'+n(x+r*.48)+' '+n(y-len*.065)+' '+n(x+r*.83)+' '+n(y-len*.13);
 }
 for(let i=0;i<240;i++){const t=.06+.87*rnd(i,seed),x=(rnd(i,seed+7)-.5)*w*1.9*Math.sin(Math.PI*t),y=-len*t;
  const mark='M'+n(x)+' '+n(y)+'q'+n(x*.045)+' -1.4 '+n(x*.08+.2)+' -2.9';if(i%3)grain+=mark;else glints+=mark;}
 return '<defs>'+radial(key,pale?'#bdc398':'#a7b27b',pale?'#89966e':'#526b43',pale?'#55644a':'#263f32')+'<clipPath id="'+key+'c"><path d="'+d+'"/></clipPath></defs>'+p(d,'url(#'+key+')','#3e4c37',.54)+'<g clip-path="url(#'+key+'c)">'+p('M0 0Q'+n(w*.12)+' '+n(-len*.52)+' '+n(w*.18)+' '+(-len)+'Q'+n(w*1.65)+' '+n(-len*.49)+' 0 0Z','#233e30','none',0,.20)+line(grain,'#293f31',.33,.35)+line(glints,'#d4d6a5',.4,.43)+line(veins,'#c1c398',.48,.64)+'</g>'+line('M0 0Q'+n(w*.05)+' '+n(-len*.47)+' '+n(w*.18)+' '+(-len),'#d0c89c',.8,.85);
}
function fruit(key,rx,ry,seed,light){
 const outline=Array.from({length:100},(_,i)=>{const a=i*Math.PI*2/100,edge=1+(rnd(i,seed)-.48)*.033,sy=Math.sin(a),sx=Math.cos(a);return (i?'L':'M')+n(rx*sx*edge*(1-.10*sy))+' '+n(ry*sy*edge);}).join('')+'Z';
 let cells='',hatch='',spec='';
 const step=2.65;
 for(let row=-12;row<=12;row++)for(let col=-12;col<=12;col++){
  const i=(row+12)*25+col+12,x=(col+(row%2?.5:0))*step+(rnd(i,seed+2)-.5)*.8,y=row*step*.86+(rnd(i,seed+3)-.5)*.7,u=x/rx,v=y/ry;
  if(u*u+v*v>1.10)continue;
  const z=Math.sqrt(Math.max(0,1-u*u-v*v)),lit=Math.max(0,Math.min(1,.38+.66*z-.28*u-.28*v)),t=Math.max(0,Math.min(1,lit*.75+light*.18+(rnd(i,seed+5)-.5)*.24));
  const color=mix('#762d36','#e7a17f',t),ridge=mix('#983b45','#f4b29a',t);
  const r=1.48*(.72+.28*z),d=Array.from({length:6},(_,j)=>{const a=j*Math.PI/3+.2+(rnd(i*7+j,seed+8)-.5)*.31,rr=r*(.83+.27*rnd(i*7+j,seed+9));return (j?'L':'M')+n(x+rr*Math.cos(a))+' '+n(y+rr*Math.sin(a));}).join('')+'Z';
  cells+=p(d,color,'#813f43',.24,.94);
  hatch+='M'+n(x+r*.58)+' '+n(y+r*.15)+'q-.3 .65 -1 .83';
  spec+='M'+n(x-r*.63)+' '+n(y-.12)+'q.25 -.65 .92 -.84';
 }
 const c=mix('#b84951','#e38b75',light);
 return '<defs>'+radial(key,'#f2b39a',c,'#6e2837')+'<clipPath id="'+key+'c"><path d="'+outline+'"/></clipPath></defs>'+p(outline,'url(#'+key+')','#713b39',.65)+'<g clip-path="url(#'+key+'c)">'+cells+line(hatch,'#662f37',.35,.5)+line(spec,'#f3b39a',.42,.65)+'</g>'+p('M-3 '+n(-ry+1)+'Q0 '+n(-ry-2)+' 3 '+n(-ry+1)+'L2 '+n(-ry+3)+'Q0 '+n(-ry+4)+' -2 '+n(-ry+2)+'Z','#837454','#5c543c',.45);
}
export function lycheeArt(key='lychee'){
 const k='litchi-'+key,leaves=[
 [-7,-26,-62,59,10,1],[-9,-36,59,61,10.5,2],[-11,-46,-35,57,9,3],[-9,-10,-94,48,8,4],[-8,-12,102,47,8.5,5],[-10,-48,25,43,7.5,6]
 ];
 let art=twig('M0 76Q-12 35 -9 1Q-6 -24 -11 -48Q-12 -56 -7 -64',3.3);
 for(const [x,y,a,len,w,i] of leaves)art+=group(twig('M0 0L0 -6',1.35)+group(blade(k+'l'+i,len,w,i,i===4),'translate(0 -6)'),'translate('+x+' '+y+') rotate('+a+')');
 const fruits=[[23,-17,15,19,7,.63],[40,12,16,20,11,.40],[-3,13,16,20,19,.76],[19,39,17,21,29,.84]];
 for(const [x,y,rx,ry] of fruits)art+=twig('M-10 -42Q'+n(x*.53)+' '+n(-42+(y-ry+42)*.37)+' '+x+' '+n(y-ry+1),1.65);
 for(const [x,y,rx,ry,i,light] of fruits)art+=group(fruit(k+'f'+i,rx,ry,i,light),'translate('+x+' '+y+') rotate('+[-7,8,-13,5][fruits.findIndex(f=>f[4]===i)]+')');
 return art;
}
