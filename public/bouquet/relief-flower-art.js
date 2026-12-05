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
 reliefRose:{palette:['#541426','#c54b65','#f5c0ac'],rings:[[9,14,37,19,0,12,-8],[8,10,29,15,5,19,-5],[7,6,21,11,11,22,-2],[5,2,14,7,17,21,2],[3,0,8,4,23,18,0]],form:'rose'},
 reliefDahlia:{palette:['#54233f','#b8649a','#f5d0df'],rings:[[13,13,37,9,0,8,-5],[11,9,30,7.6,5,12,-3],[9,6,23,6.1,11,13,0],[7,3,16,4.5,15,12,1],[5,0,9,3.1,20,8,0]],form:'dahlia'},
 reliefAnemone:{palette:['#65273b','#df657a','#ffe3d1'],rings:[[8,8,40,17,0,5,-3],[7,7,31,14,3,8,-2]],form:'anemone'}
};
function petal(key,form,c,ring,a,index){
 const [,base,len,width,z0,lift,curl]=ring,cs=Math.cos(a),sn=Math.sin(a),variation=1+.075*Math.sin(index*4.17+a*2.2);
 function surface(t,v){
  const profile=form==='dahlia'?Math.pow(Math.sin(Math.PI*t),.66)*(1-.40*t):Math.pow(Math.sin(Math.PI*t*(form==='rose'?.82:1)),form==='rose'?.68:.63)*(.76+.28*t);
  const w=width*profile*variation,side=v*w,rad=base+len*t*variation+(form==='rose'?2.5*Math.sin(Math.PI*t)*v-5*t**4*v*v:0);
  const fold=(form==='dahlia'?7:form==='rose'?5:3.3)*v*v*Math.sin(Math.PI*t);
  const z=z0+lift*Math.sin(t*Math.PI/2)+curl*t**5+fold+1.1*Math.sin(t*TAU+index)*v*Math.sin(Math.PI*t);
  return [rad*cs-side*sn,rad*sn+side*cs,z];
 }
 const at=(t,v)=>project(surface(t,v)),steps=form==='dahlia'?9:12,across=form==='dahlia'?6:7;
 const edge=[...Array.from({length:steps+1},(_,i)=>at(i/steps,-1)),...Array.from({length:steps+1},(_,i)=>at(1-i/steps,1))];
 const outline=poly(edge),buckets=new Map();
 for(let j=0;j<steps;j++)for(let k=0;k<across;k++){
  const t=(j+.5)/steps,v=(k+.5)*2/across-1,du=sub(surface(t+.001,v),surface(t-.001,v)),dv=sub(surface(t,v+.001),surface(t,v-.001)),normal=cross(du,dv),mag=Math.hypot(...normal)||1;
  const light=clamp(dot(normal.map(x=>x/mag),[-.42,-.56,.71]));
  const baseTone=.17+.57*light+.18*t+.055*Math.sin(v*7+t*5+index)-.11*Math.pow(Math.abs(v),4);
  const tone=Math.round(clamp(baseTone)*32)/32,color=tone<.50?mix(c[0],c[1],tone*2):mix(c[1],c[2],(tone-.50)*2);
  const d=poly([at(j/steps,k*2/across-1),at((j+1)/steps,k*2/across-1),at((j+1)/steps,(k+1)*2/across-1),at(j/steps,(k+1)*2/across-1)]);
  buckets.set(color,(buckets.get(color)||'')+d);
 }
 let veins='',sheen='';for(let i=0;i<11;i++){
  const v=(i-5)/6,pts=Array.from({length:12},(_,j)=>{const t=.13+j*.061;return at(t,v*(.65+.35*t)+.025*Math.sin(j*.9+index));});
  const d=pts.map((x,j)=>(j?'L':'M')+xy(x)).join('');if(i%2)veins+=d;else sheen+=d;
 }
 return p(outline,c[1],mix(c[0],c[1],.25),.35)+[...buckets].map(([color,d])=>p(d,color,color,.17)).join('')+p(veins,'none',c[0],.18,.15)+p(sheen,'none',c[2],.23,.25)+p(edge.slice(0,steps+1).map((v,i)=>(i?'L':'M')+xy(v)).join(''),'none',c[2],.32,.45);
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
  const ring=d.rings[r],angles=Array.from({length:ring[0]},(_,i)=>TAU*i/ring[0]+r*.39+.035*Math.sin(i*5.9));
  angles.sort((a,b)=>Math.sin(a)-Math.sin(b));
  for(let i=0;i<angles.length;i++)art+=petal(key,d.form,c,ring,angles[i],i+r*19);
 }
 return art+center(d.form)+'</g>';
}
