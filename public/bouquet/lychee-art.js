// Original Litchi chinensis single-fruit study. Deterministic vector pigment, no raster assets.
const n=x=>Math.round(x*100)/100;
const rnd=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const p=(d,f,s='none',w=.5,o=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
const line=(d,c,w,o=1)=>p(d,'none',c,w,o);
const group=(art,tr)=>'<g transform="'+tr+'">'+art+'</g>';
const radial=(id,a,b,c)=>'<radialGradient id="'+id+'" cx=".32" cy=".24" r=".84"><stop stop-color="'+a+'"/><stop offset=".53" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></radialGradient>';
function twig(d,w){return line(d,'#584c32',w)+line(d,'#968363',w*.64)+line(d,'#c5ae80',w*.20,.75);}
function fruit(key,rx,ry,seed,light){
 const outline=Array.from({length:100},(_,i)=>{const a=i*Math.PI*2/100,edge=1+(rnd(i,seed)-.48)*.033,sy=Math.sin(a),sx=Math.cos(a);return (i?'L':'M')+n(rx*sx*edge*(1-.10*sy))+' '+n(ry*sy*edge);}).join('')+'Z';
 let cells='',hatch='',spec='';
 const step=2.35;
 for(let row=-17;row<=17;row++)for(let col=-17;col<=17;col++){
  const i=(row+17)*35+col+17,x=(col+(row%2?.5:0))*step+(rnd(i,seed+2)-.5)*.8,y=row*step*.86+(rnd(i,seed+3)-.5)*.7,u=x/rx,v=y/ry;
  if(u*u+v*v>1.10)continue;
  const z=Math.sqrt(Math.max(0,1-u*u-v*v)),lit=Math.max(0,Math.min(1,.38+.66*z-.28*u-.28*v)),t=Math.max(0,Math.min(1,lit*.75+light*.18+(rnd(i,seed+5)-.5)*.24));
  const color=mix('#702632','#d96f60',t),ridge=mix('#983b45','#f4b29a',t);
  const r=1.31*(.72+.28*z),d=Array.from({length:6},(_,j)=>{const a=j*Math.PI/3+.2+(rnd(i*7+j,seed+8)-.5)*.31,rr=r*(.83+.27*rnd(i*7+j,seed+9));return (j?'L':'M')+n(x+rr*Math.cos(a))+' '+n(y+rr*Math.sin(a));}).join('')+'Z';
  cells+=p(d,color,'#813f43',.24,.94);
  hatch+='M'+n(x+r*.58)+' '+n(y+r*.15)+'q-.3 .65 -1 .83';
  spec+='M'+n(x-r*.63)+' '+n(y-.12)+'q.25 -.65 .92 -.84';
 }
 const c=mix('#a73543','#d67660',light);
 return '<defs>'+radial(key,'#e28b77',c,'#672330')+'<clipPath id="'+key+'c"><path d="'+outline+'"/></clipPath></defs>'+p(outline,'url(#'+key+')','#713b39',.65)+'<g clip-path="url(#'+key+'c)">'+cells+line(hatch,'#662f37',.35,.5)+line(spec,'#f3b39a',.42,.65)+'</g>'+p('M-3 '+n(-ry+1)+'Q0 '+n(-ry-2)+' 3 '+n(-ry+1)+'L2 '+n(-ry+3)+'Q0 '+n(-ry+4)+' -2 '+n(-ry+2)+'Z','#837454','#5c543c',.45);
}
export function lycheeArt(key='lychee'){
 const k='litchi-'+key;
 // A single independently placeable fruit. The florist's hidden support
 // reaches the standard catalog joint; no additional fruits or foliage.
 return twig('M0 76Q-3 52 -1 25Q1 6 0 -24',2.15)
  +'<g data-lychee-fruit="single">'+fruit(k+'f',25,27,29,.60)+'</g>';
}
