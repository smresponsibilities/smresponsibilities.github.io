// Parametric petal surfaces, projected into editable SVG. No raster or WebGL.
const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),n=x=>Math.round(x*100)/100;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const p=(d,f,s='none',w=.4,o=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round" stroke-linejoin="round"/>';
const xy=a=>n(a[0])+' '+n(a[1]);
const poly=a=>a.map((v,i)=>(i?'L':'M')+xy(v)).join('')+'Z';
const project=([x,y,z])=>[x,y*.86-z*.48];
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const designs={
 reliefRose:{palette:['#541426','#c54b65','#f5c0ac'],rings:[[7,8,43,22,0,10,-4],[7,6,35,19,5,16,-2],[6,4,26,14,10,22,0],[5,2,17,9,16,25,2],[4,0,9,5,22,21,1]],form:'rose'},
 reliefDahlia:{palette:['#54233f','#b8649a','#f5d0df'],rings:[[14,9,42,12,0,9,-3],[12,7,34,10,4,13,-1],[10,5,25,8.1,9,18,0],[8,3,17,5.7,14,18,1],[5,0,9,3.7,19,12,0]],form:'dahlia'},
 reliefAnemone:{palette:['#65273b','#df657a','#ffe3d1'],rings:[[8,6,46,22,0,6,-1],[5,5,37,19,3,9,0]],form:'anemone'}
};
function petal(key,form,c,ring,a,index){
 const [,base,len,width,z0,lift,curl]=ring,cs=Math.cos(a),sn=Math.sin(a),variation=1+.075*Math.sin(index*4.17+a*2.2);
 function surface(t,v){
  const wave=Math.max(0,Math.sin(Math.PI*t));
  const profile=form==='dahlia'?Math.pow(Math.max(0,Math.sin(Math.PI*t*.94)),.58)*(1-.22*t):form==='rose'?Math.pow(Math.max(0,Math.sin(Math.PI*t*.80)),.59)*(.72+.28*t):Math.pow(Math.max(0,Math.sin(Math.PI*t*.96)),.45)*(.71+.32*t);
  const w=width*profile*variation,side=v*w+(form==='rose'?1.4*Math.sin(t*17+index)*Math.abs(v)**4*wave:0),rad=base+len*t*variation+(form==='rose'?4.5*wave*v-5.8*t**4*v*v:form==='dahlia'?3*t*t*(1-v*v):0);
  const fold=(form==='dahlia'?7.8:form==='rose'?6.3:2.8)*v*v*wave;
  const z=z0+lift*Math.sin(t*Math.PI/2)+curl*t**5+fold+1.3*Math.sin(t*TAU+index)*v*wave+(form==='rose'?4.3*t**6*(1-v*v):form==='anemone'?2.6*Math.sin(t*18+index)*Math.abs(v)**3*wave:0);
  return [rad*cs-side*sn,rad*sn+side*cs,z];
 }
 const at=(t,v)=>project(surface(t,v)),steps=form==='dahlia'?9:12,across=form==='dahlia'?6:7;
 const edge=[...Array.from({length:steps+1},(_,i)=>at(i/steps,-1)),...Array.from({length:steps+1},(_,i)=>at(1-i/steps,1))];
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const outline='M'+xy(mid(edge.at(-1),edge[0]))+edge.map((v,i)=>'Q'+xy(v)+' '+xy(mid(v,edge[(i+1)%edge.length]))).join('')+'Z',buckets=new Map();
 for(let j=0;j<steps;j++)for(let k=0;k<across;k++){
  const t=(j+.5)/steps,v=(k+.5)*2/across-1,du=sub(surface(t+.001,v),surface(t-.001,v)),dv=sub(surface(t,v+.001),surface(t,v-.001)),normal=cross(du,dv),mag=Math.hypot(...normal)||1;
  const light=clamp(dot(normal.map(x=>x/mag),[-.42,-.56,.71]));
  const baseTone=.17+.57*light+.18*t+.035*Math.sin(v*7+t*5+index)-.12*Math.pow(Math.abs(v),4)+(form==='rose'?.07*Math.sin(v*3)*t:form==='anemone'?-.16*(1-t)**4:0);
  const tone=Math.round(clamp(baseTone)*32)/32,color=tone<.50?mix(c[0],c[1],tone*2):mix(c[1],c[2],(tone-.50)*2);
  const d=poly([at(j/steps,k*2/across-1),at((j+1)/steps,k*2/across-1),at((j+1)/steps,(k+1)*2/across-1),at(j/steps,(k+1)*2/across-1)]);
  buckets.set(color,(buckets.get(color)||'')+d);
 }
 let veins='',sheen='';for(let i=0;i<11;i++){
  const v=(i-5)/6,pts=Array.from({length:12},(_,j)=>{const t=.13+j*.061;return at(t,v*(.65+.35*t)+.025*Math.sin(j*.9+index));});
  const d=pts.map((x,j)=>(j?'L':'M')+xy(x)).join('');if(i%2)veins+=d;else sheen+=d;
 }
 const clip=key+'-petal-'+index+'-clip';
 return '<defs><clipPath id="'+clip+'"><path d="'+outline+'"/></clipPath></defs>'+p(outline,c[1],mix(c[0],c[1],.25),.35)+'<g clip-path="url(#'+clip+')">'+[...buckets].map(([color,d])=>p(d,color,color,.17)).join('')+p(veins,'none',c[0],.18,.15)+p(sheen,'none',c[2],.23,.25)+'</g>'+p(outline,'none',c[2],.28,.36);
}
function center(form){
 const a=[];for(let i=0;i<(form==='anemone'?96:17);i++){
  const r=Math.sqrt((i+.5)/(form==='anemone'?96:17))*(form==='anemone'?12:3.8),t=i*2.39996,x=r*Math.cos(t),y=r*Math.sin(t)*.86-(form==='anemone'?4:18),size=form==='anemone'?.84:1.2;
  a.push('<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="'+size+'" ry="'+size*.85+'" fill="'+(form==='anemone'?['#312331','#594052','#8c6273','#bd9388'][i%4]:['#8e314b','#d26d80','#f1b4a5'][i%3])+'"/>');
 }return (form==='anemone'?'<ellipse cx="0" cy="-4" rx="12.5" ry="10.8" fill="#342330"/>':'')+a.join('');
}
export function reliefFlowerArt(id,key){
 const d=designs[id],c=d.palette;
 let art='<g data-attachment="botanical" data-joint="0 76" data-relief-flower="'+id+'">';
 art+='<g data-local-support="">'+p('M0 76Q-2 49 0 4','none','#405333',2.8)+p('M0 76Q-2 49 0 4','none','#8fa16a',.85)+'</g>'+p('M0 13Q-16 18 -22 5Q-10 9 0 4Q11 10 22 3Q13 19 0 13Z','#50663e','#354d34',.6);
 art+='<ellipse cx="0" cy="-8" rx="24" ry="23" fill="'+c[0]+'"/>';
 for(let r=0;r<d.rings.length;r++){
  const ring=d.rings[r],angles=Array.from({length:ring[0]},(_,i)=>TAU*i/ring[0]+r*(d.form==='rose'?.72:.39)+.06*Math.sin(i*5.9+r));
  angles.sort((a,b)=>Math.sin(a)-Math.sin(b));
  for(let i=0;i<angles.length;i++)art+=petal(key,d.form,c,ring,angles[i],i+r*19);
 }
 if(d.form==='anemone'){
  const corona=Array.from({length:38},(_,i)=>{const a=i*TAU/38,x=14*Math.cos(a),y=-4+11.7*Math.sin(a);return p('M'+n(x*.78)+' '+n((y+4)*.78-4)+'L'+n(x)+' '+n(y),'none','#604253',.75)+ '<ellipse cx="'+n(x)+'" cy="'+n(y)+'" rx="1.2" ry=".8" fill="#2e2733"/>';}).join('');
  art+=corona;
 }
 return art+center(d.form)+'</g>';
}
