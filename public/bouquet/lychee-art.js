// Original vector lychee: projected rind cells, directional light and a jagged woody support.
const n=x=>Math.round(x*100)/100;
const rnd=(i,s)=>{const x=Math.sin(i*127.1+s*311.7)*43758.5453;return x-Math.floor(x);};
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const p=(d,f,s='none',w=.5,o=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
const line=(d,c,w,o=1)=>p(d,'none',c,w,o);
const xy=v=>n(v[0])+' '+n(v[1]);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function polygon(v){return v.map((x,i)=>(i?'L':'M')+xy(x)).join('')+'Z';}
function roundPolygon(v){return 'M'+xy(lerp(v.at(-1),v[0],.5))+v.map((a,i)=>'Q'+xy(a)+' '+xy(lerp(a,v[(i+1)%v.length],.5))).join('')+'Z';}
function clipCell(poly,x,y,other){
 const dx=other.x-x,dy=other.y-y,k=(dx*dx+dy*dy)/2;
 const result=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=(a[0]-x)*dx+(a[1]-y)*dy-k,db=(b[0]-x)*dx+(b[1]-y)*dy-k;
  if(da<=0)result.push(a);if((da<=0)!==(db<=0))result.push(lerp(a,b,da/(da-db)));
 }return result;
}
function fruit(key){
 const rx=25,ry=27,N=365;
 const outline=Array.from({length:144},(_,i)=>{const a=i*Math.PI*2/144,sy=Math.sin(a),edge=1+.013*Math.sin(a*37)+.009*Math.sin(a*53+.9)+.008*(rnd(i,29)-.5);return [rx*Math.cos(a)*edge*(1-.075*sy),ry*sy*edge];});
 const silhouette=polygon(outline),seeds=[];
 // Equal-area points on the visible hemisphere produce smaller, compressed
 // rind scales along the curved edge, rather than a flat screen-space grid.
 for(let i=0;i<N;i++){
  const z=(i+.5)/N,az=i*2.39996323+(rnd(i,4)-.5)*.075,r=Math.sqrt(1-z*z),u=r*Math.cos(az),v=r*Math.sin(az);
  seeds.push({x:rx*u*(1-.075*v),y:ry*v,z,u,v,i});
 }
 const fills=new Map(),shadows=new Map(),lights=new Map();
 const add=(map,c,d)=>map.set(c,(map.get(c)||'')+d);
 let grainDark='',grainLight='';
 for(const a of seeds){
  const {x,y,z,u,v,i}=a,center=[x,y];let cell=[[-31,-31],[31,-31],[31,31],[-31,31]];
  for(const b of seeds){if(a!==b&&Math.hypot(b.x-x,b.y-y)<9)cell=clipCell(cell,x,y,b);if(cell.length<3)break;}
  if(cell.length<3)continue;
  const lit=clamp(-.48*u-.52*v+.70*z),tone=clamp(.13+.78*lit+.065*Math.sin(x*.56+y*.19)+.09*(rnd(i,7)-.5));
  const t=Math.round(tone*31)/31,body=mix('#5a1627','#ea9276',t);
  const shadow=mix('#481322','#a74642',Math.round(t*24)/24),highlight=mix('#a23d43','#f5b29a',Math.round(t*24)/24);
  const inset=cell.map(q=>lerp(center,q,.93)),peak=[x-.29*z,y-.39*z];
  add(fills,body,roundPolygon(inset));
  // Two facets follow the actual irregular cell boundary. The raised peak
  // catches the upper-left light; lower-right valleys stay in shadow.
  for(let j=0;j<inset.length;j++){
   const a0=inset[j],a1=inset[(j+1)%inset.length],m=lerp(a0,a1,.5),edge=(m[0]-x)*.48+(m[1]-y)*.52;
   const facet='M'+xy(peak)+'L'+xy(lerp(peak,a0,.8))+'Q'+xy(a0)+' '+xy(m)+'Q'+xy(a1)+' '+xy(lerp(peak,a1,.8))+'Z';
   if(edge>.19)add(shadows,shadow,facet);else if(edge<-.24)add(lights,highlight,facet);
  }
  for(let j=0;j<3;j++){
   const b=inset[(i+j)%inset.length],q=lerp(peak,b,.23+rnd(i+j,11)*.37);
   const d='M'+xy(q)+'l'+n(.13+rnd(i+j,12)*.19)+' '+n(-.18-rnd(i+j,13)*.17);
   if(j%2)grainDark+=d;else grainLight+=d;
  }
 }
 const layers=(map,opacity)=>[...map].map(([c,d])=>p(d,c,'none',0,opacity)).join('');
 return '<defs><radialGradient id="'+key+'" cx=".29" cy=".23" r=".86"><stop stop-color="#dc8c70"/><stop offset=".48" stop-color="#b64b4b"/><stop offset=".78" stop-color="#7c2736"/><stop offset="1" stop-color="#481723"/></radialGradient><clipPath id="'+key+'c"><path d="'+silhouette+'"/></clipPath></defs>'+p(silhouette,'url(#'+key+')','#74303a',.36)+'<g clip-path="url(#'+key+'c)" data-rind-relief="projected">'+layers(fills,1)+layers(shadows,.47)+layers(lights,.55)+line(grainDark,'#4d1725',.19,.36)+line(grainLight,'#f1ac8a',.18,.48)+'</g>';
}
function twig(){
 // Uneven taper, branch collar, small snapped side shoot and bark grain.
 const shape='M-1.5 76L-2.2 69 -1.6 61 -3.1 54 -2.5 47 -3.8 42 -5.7 38 -6.8 34 -5.7 33 -3.1 37 -1.8 39 -.8 32 -1.2 25 0 0 1.7 23 1.5 32 2.5 38 1.6 43 2.3 51 1.4 59 2 65 1.1 72 1.5 76Z';
 return '<g data-lychee-support="hidden" data-bark="jagged" transform="scale(.58 1)">'+p(shape,'#795839','#493725',.42)+p('M-1.5 76L-1.1 64 -2.3 54 -1.6 46 -2.6 41 -.9 34 -.5 25 0 0 .5 31 .3 42 1.1 54 .2 67 .3 76Z','#b29467','none',0,.85)+line('M0 76Q-2 60 -1 49Q-3 39 0 25Q1 10 0 0','#8c6945',.7)+line('M-.7 72L-.9 65 -1.8 60M.9 54L.2 49 .8 44M-2.5 39L-5.4 35M.2 36L-.1 32M-1.6 48L.6 47M-1 60L1.1 59','#463322',.36,.85)+line('M-1 69L-.8 63M-1.8 56L-1.3 51M-1.7 43L-1.3 41M-5.8 34L-5.1 35','#d4b582',.4,.8)+p('M-2.4 47Q-1.2 45 .9 47Q-.3 49 -2.4 47Z','#58402b','none',0,.8)+'</g>';
}
export function lycheeArt(key='lychee'){
 return twig()+'<g data-lychee-fruit="single">'+fruit('litchi-'+key+'f')+'</g>';
}
