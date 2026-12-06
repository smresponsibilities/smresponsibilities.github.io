import {makeupItems,giftItems,makeupArt,makeupPaletteOptions} from './makeup-art.js?v=12';
import {lycheeArt} from './lychee-art.js?v=4';
import {reliefFlowerArt} from './relief-flower-art.js?v=2';
import {expandedReliefArt,legacyRelief} from './relief-library.js?v=6';
// Original deterministic vector artwork. All dimensions are local to an editable stem.
// The catalog deliberately uses different botanical silhouettes, not one generic flower icon.
export const catalog = {};
const add=(id,name,family,colors,size=126,category='Flowers')=>catalog[id]={name,family,colors,size,category};
[
['tulip','Tulip','cup',['#a73961','#ea82a4','#ffcfdb'],112],
['peony','Peony','ruffle',['#a94d78','#e899b6','#ffe4e5'],150],
['ranunculus','Ranunculus','rosette',['#b65c38','#f2a768','#ffebba'],126],
['hydrangea','Hydrangea','cluster',['#526ca7','#98addb','#e8e8ff'],148],
['daisy','Daisy','ray',['#afa992','#f6f1dd','#fffef6'],112],
['lavender','Lavender','spike',['#54407c','#9374ba','#dfc8ef'],160],
['orchid','Orchid','orchid',['#83246f','#d680bc','#ffdef1'],148],
['anemone','Anemone','anemone',['#583b89','#a994d4','#eee2ff'],132],
['dahlia','Dahlia','dahlia',['#8e244d','#d45d81','#f8b3b8'],148],
['cherryBlossom','Cherry blossom','branch',['#a65d80','#efb4ca','#fff2f1'],170],
['forgetMeNot','Forget-me-not','spray',['#375d9e','#83b9ee','#d2eaff'],116],
['lilyValley','Lily of the valley','bells',['#a6ad8a','#eeeede','#fffff3'],150],
['lotus','Lotus','lotus',['#a7477e','#eea6c6','#fff0ec'],150],
['gardenia','Gardenia','rosette',['#a8aa85','#e8e9cb','#fffff2'],130],
['camellia','Camellia','camellia',['#9f375d','#e47e9b','#ffd5da'],132],
['hibiscus','Hibiscus','hibiscus',['#b03950','#ef7d77','#ffd4a4'],146],
['magnolia','Magnolia','magnolia',['#a98b80','#f0d4cc','#fff7e9'],145],
['snapdragon','Snapdragon','spikeCup',['#a43c65','#e38bad','#ffdadb'],180],
['delphinium','Delphinium','spikeStar',['#3c5392','#738acf','#c9ddff'],182],
['gladiolus','Gladiolus','spikeTrumpet',['#af5942','#eb9a79','#ffe0ba'],180],
['foxglove','Foxglove','foxglove',['#915277','#d793b9','#f9dcec'],180],
['stock','Stock','spikeRuffle',['#735a91','#bca4d3','#f1e5f9'],165],
['sweetPea','Sweet pea','sweetPea',['#a65a8b','#efafd4','#fff0f4'],150],
['cosmos','Cosmos','cosmos',['#b82e68','#e883b1','#ffd6e8'],130],
['jasmine','Jasmine','spray',['#b9bc99','#f6f3df','#fffef4'],135],
['snowdrop','Snowdrop','bells',['#9aaa8b','#e9eddd','#fffef5'],128],
['yellowFreesia','Yellow freesia','spikeTrumpet',['#b57c31','#f5c45e','#fff0b0'],144],
['zinnia','Zinnia','zinnia',['#a92f55','#df6684','#f9b0ad'],132],
['marigold','Marigold','ruffle',['#b76313','#f5ac30','#ffe589'],122],
['pomDahlia','Pom-pom dahlia','dahlia',['#894668','#c97a9c','#f3b8cf'],114],
['scabiosa','Scabiosa','pincushion',['#735080','#ac8bc0','#e7cde9'],116],
['calla','Calla lily','calla',['#99a175','#e7e6bd','#fffceb'],132],
['protea','Protea','protea',['#98485e','#d58d9c','#f5d6bf'],164],
['anthurium','Anthurium','anthurium',['#9d293c','#dd5869','#ffa4a4'],142],
['birdParadise','Bird of paradise','bird',['#bd6422','#f5a52f','#ffe08a'],180],
['waxflower','Waxflower','spray',['#a66591','#e4a8c9','#ffdfec'],146],
['chamomile','Chamomile','sprayRay',['#b2a78c','#f4eed6','#fffdf6'],142],
['queenAnne','Queen Anne’s lace','umbel',['#a3a97a','#e9e8c7','#fffbed'],154],
['goldenrod','Goldenrod','spikeStar',['#b88b26','#e9bb42','#fff0a0'],158],
['astrantia','Astrantia','pincushion',['#86556f','#d2a5b3','#f8e0d9'],116],
['strawflower','Strawflower','dahlia',['#bb6b32','#edaa61','#ffe2a0'],122],
['driedLavender','Dried lavender','spike',['#74677a','#a99baa','#d7c5bf'],150],
['driedRose','Dried rose','rosette',['#85564c','#ba8a7b','#e4b8a2'],124],
['craspedia','Craspedia','pincushion',['#a47b24','#dfb737','#ffeb88'],90],
].forEach(v=>add(...v));
[
['fern','Fern','fern',['#2b4e32','#66864a','#a9bc75'],184],
['ruscus','Ruscus','leafSpray',['#254a36','#658b53','#b1c694'],174],
['olive','Olive branch','leafSpray',['#536448','#87966e','#c2c5a3'],168],
['bunnyTail','Bunny tails','grass',['#a58d69','#d3c09c','#f4e8c8'],156],
['pampas','Pampas grass','plume',['#a48b65','#d7c3a1','#f8eed5'],188],
['berry','Berry sprig','berry',['#7d273d','#bd5262','#f2a7a5'],148],
['lychee','Lychee','lychee',['#762d36','#bf5358','#f2b39a'],58],
['watermelon','Watermelon slice','watermelon',['#ae3649','#e86b76','#ffb5a0'],112],
['dustyMiller','Dusty miller','fern',['#667d78','#9daea3','#dae0cf'],154],
['ivy','Trailing ivy','ivy',['#284d39','#6d905b','#b7ca8c'],180],
['monstera','Monstera','monstera',['#214e38','#588c51','#a8ba74'],164],
['silverEucalyptus','Silver dollar eucalyptus','roundLeaf',['#486c60','#89aba0','#c6d4bb'],168],
['wheat','Wheat','wheat',['#a98746','#d6b66d','#f4df9c'],172],
['seedPods','Seed pods','pods',['#806844','#b49d6e','#e1c89a'],138],
['trailingVine','Trailing vine','vine',['#365c37','#759c60','#c3d4a3'],190],
].forEach(v=>add(...v,'Greenery'));
[
['giftTag','Gift tag','tag',['#9e784b','#e5cba0','#fff0ce'],102],
['butterfly','Butterfly','butterfly',['#9c567e','#dc93b9','#fff0e8'],120],
['pearls','Pearl strands','pearls',['#a8a194','#e9e2d6','#fffdf3'],160],
['loveLetter','Love letter','letter',['#b58780','#e5bfb3','#fff0e1'],120],
['heartPick','Heart pick','heart',['#9f385b','#e27b94','#ffd0d8'],110],
['waxSeal','Wax seal','seal',['#7e263e','#c6586b','#ed9b9e'],90],
['teddy','Mini teddy bear','teddy',['#986b4c','#d4a67d','#f0d7b6'],122],
['laceOverlay','Lace ornament','lace',['#b7a48e','#e7dbc4','#fff9ee'],142],
['charm','Gold charm','charm',['#936b2c','#d4ad56','#fff0ae'],100],
['chocolate','Mini chocolates','chocolate',['#57322a','#956353','#e6b89a'],112],
['tissue','Printed tissue accent','tissue',['#b781a1','#e7b9d1','#ffecf3'],148],
['messageCard','Message card','card',['#a38a72','#e3d4b8','#fff7e2'],130],
['hangingStars','Hanging stars','stars',['#9e7331','#e4bf68','#fff2ad'],144],
].forEach(v=>add(...v,'Accessories'));
[
['reliefRose','3D rose','relief',['#541426','#c54b65','#f5c0ac'],110],
['reliefDahlia','3D dahlia','relief',['#54233f','#b8649a','#f5d0df'],112],
['reliefAnemone','3D anemone','relief',['#65273b','#df657a','#ffe3d1'],110],
].forEach(v=>add(...v,'3D flowers'));
// Separate IDs keep old saved bouquets and 2D artwork unchanged.
export const reliefFor={rose:'reliefRose',dahlia:'reliefDahlia',anemone:'reliefAnemone',lychee:'lychee',watermelon:'watermelon'};
const originals=[...Object.entries(catalog).filter(([,a])=>!a.category.startsWith('3D')).map(([id,a])=>[id,a.name,a.category,a.colors,a.size]),...legacyRelief];
for(const [source,name,category,colors,size] of originals){
 if(reliefFor[source])continue;
 const id='relief'+source[0].toUpperCase()+source.slice(1),group=category==='Flowers'?'3D flowers':category==='Greenery'?'3D greenery':'3D accessories';
 add(id,'3D '+name,'relief',colors,Math.max(95,size),group);catalog[id].source=source;reliefFor[source]=id;
}

// Product collection is separate from the paired botanical inventories.
for(const [id,[name,size]] of Object.entries(makeupItems))add(id,name,'makeup',['#743348','#c46d82','#f4bdbe'],size,'Makeup & beauty');
for(const [id,[name,size]] of Object.entries(giftItems))add(id,name,'makeup',['#743348','#c46d82','#f4bdbe'],size,'Sweet & keepsake gifts');

const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const ellipse=(x,y,rx,ry,fill,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+extra+'/>';
const circle=(x,y,r,fill,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const g=(markup,tr='')=>'<g transform="'+tr+'">'+markup+'</g>';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rnd=(i,s=1)=>((Math.sin(i*127.1+s*311.7)*43758.5453)%1+1)%1;
const line=(d,c,w=1,opacity=1)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+opacity+'" stroke-linecap="round" stroke-linejoin="round"');
const grad=(id,c,radial=false)=>radial?'<radialGradient id="'+id+'" cx=".42" cy=".33" r=".76"><stop stop-color="'+c[2]+'"/><stop offset=".58" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></radialGradient>':'<linearGradient id="'+id+'" x1=".12" y1="1" x2=".82" y2="0"><stop stop-color="'+c[0]+'"/><stop offset=".48" stop-color="'+c[1]+'"/><stop offset=".84" stop-color="'+c[2]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient>';
const star=(r,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,rr=i%2?r*.43:r;return (i?'L':'M')+(Math.cos(a)*rr).toFixed(2)+' '+(Math.sin(a)*rr).toFixed(2);}).join('')+'Z';
// Engraved contour strokes follow the petal/leaf surface, not a global texture.
const q=n=>Math.round(n*1000)/1000;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
function engravedPetal(shape,r,fill,stroke,light,seed=0){
 const w=r*.54,offset=(rnd(seed+1,12)-.5)*w*.28, asym=(rnd(seed+4,15)-.5)*.18;
 const left=-w*(1+asym), right=w*(1-asym),tip=offset;
 const n=v=>q(v);
 const point=shape==='point',ruffle=shape==='ruffle',rolled=shape==='rolled',spoon=shape==='spoon';
 const cap=point?'Q'+n(tip-w*.13)+' '+n(-r*.92)+' '+n(tip)+' '+n(-r*1.04)+'Q'+n(tip+w*.15)+' '+n(-r*.9)+' '+n(right*.62)+' '+n(-r*.76):
 ruffle?'Q'+n(left*.88)+' '+n(-r*.99)+' '+n(left*.48)+' '+n(-r*.91)+'Q'+n(left*.18)+' '+n(-r*1.08)+' '+n(tip)+' '+n(-r*.98)+'Q'+n(right*.37)+' '+n(-r*1.1)+' '+n(right*.55)+' '+n(-r*.94)+'Q'+n(right*.95)+' '+n(-r*1.02)+' '+n(right*.79)+' '+n(-r*.79):
 rolled?'C'+n(left*.43)+' '+n(-r*1.08)+' '+n(right*.65)+' '+n(-r*1.06)+' '+n(right*.8)+' '+n(-r*.78):
 'Q'+n(tip)+' '+n(-r*(spoon?1.10:1.04))+' '+n(right*.65)+' '+n(-r*.83);
 const d='M0 '+n(r*.10)+'C'+n(left*.84)+' '+n(-r*.15)+' '+n(left*(spoon?.68:1.1))+' '+n(-r*.61)+' '+n(left*.63)+' '+n(-r*.84)+cap+'C'+n(right*(spoon?.75:1.14))+' '+n(-r*.63)+' '+n(right*.76)+' '+n(-r*.19)+' 0 '+n(r*.10)+'Z';
 const ink=mix(stroke,'#382d29',.18),rim=mix(light,'#ead1a2',.19);
 let out=path(d,fill,'stroke="'+ink+'" stroke-opacity=".72" stroke-width="'+n(Math.max(.35,r*.014))+'" stroke-linejoin="round"');
 // A curved basal shadow under the overlap, and a thin turned petal margin.
 out+=path('M0 '+n(r*.06)+'Q'+n(left*.52)+' '+n(-r*.17)+' '+n(left*.57)+' '+n(-r*.46)+'Q'+n(tip*.4)+' '+n(-r*.18)+' '+n(right*.45)+' '+n(-r*.43)+'Q'+n(right*.37)+' '+n(-r*.05)+' 0 '+n(r*.06)+'Z',ink,'opacity=".14"');
 if(!point)out+=path('M'+n(left*.61)+' '+n(-r*.84)+'Q'+n(tip)+' '+n(-r*(ruffle?.95:.98))+' '+n(right*.65)+' '+n(-r*.83)+'Q'+n(tip+right*.07)+' '+n(-r*.72)+' '+n(left*.61)+' '+n(-r*.84)+'Z',rim,'opacity="'+(rolled?.57:.27)+'"');
 const count=r>25?13:r>13?9:5;
 // Single compound paths keep DOM cost bounded while preserving every ink stroke.
 let dark='',bright='',creases='';
 for(let i=0;i<count;i++){
  const t=(i+.5)/count*2-1,edge=t<0?left:right,x=Math.abs(t)*edge*.58, y=-r*(.71+.13*(1-Math.abs(t)))+(rnd(i,seed+17)-.5)*r*.04;
  dark+='M'+n(t*r*.037)+' '+n(r*.025)+'C'+n(x*.25)+' '+n(-r*.26)+' '+n(x*.88+tip*.18)+' '+n(-r*.55)+' '+n(x+tip*.43)+' '+n(y);
  if(i%2===0)bright+='M'+n(x*.15)+' '+n(-r*.17)+'Q'+n(x*.63+tip*.11)+' '+n(-r*.42)+' '+n(x*.83+tip*.28)+' '+n(y+r*.12);
 }
 for(let i=0;i<5;i++){const t=(i+1)/6;creases+='M'+n(left*.41*t)+' '+n(-r*(.12+t*.25))+'q'+n(w*.12)+' '+n(-r*.05)+' '+n(w*.26)+' '+n(-r*.03);}
 out+=line(dark,ink,Math.max(.27,r*.007),.28)+line(bright,rim,Math.max(.28,r*.009),.52)+line(creases,ink,Math.max(.24,r*.006),.25);
 out+=line('M'+n(left*.48)+' '+n(-r*.77)+'Q'+n(tip)+' '+n(-r*.88)+' '+n(right*.48)+' '+n(-r*.77),rim,Math.max(.38,r*.012),.73);
 return out;
}
// Blade geometry and vein endpoints share the same parametric surface.
// The petiole starts at (0,0); no detached strokes or duplicate clip IDs.
function engravedLeaf(len,width,fill,vein='#bac49a',serrated=false,form='lance'){
 const l=len,w=width,shape=serrated&&form==='lance'?'serrate':form;
 const mid=t=>w*(.17*Math.sin(Math.PI*t)-.16*t*t);
 const breadth=t=>{
  const power=shape==='round'?.65:shape==='strap'? .42:shape==='ovate'?.88:1.05;
  const bias=shape==='ovate'?1.20-.48*t:shape==='strap'?1.03-.26*t:1.05-.15*t;
  return w*Math.pow(Math.max(0,Math.sin(Math.PI*t)),power)*bias;
 };
 const edge=(t,side)=>{
  let r=breadth(t);
  if(shape==='serrate')r*=1-.16*(.5+.5*Math.cos(t*26*Math.PI));
  if(shape==='lobed')r*=.77+.23*Math.cos(t*10*Math.PI);
  if(shape==='fern')r*=.88+.12*Math.sin(t*18*Math.PI);
  return mid(t)+side*r*(side<0?1.04:.94);
 };
 const xy=(x,t)=>q(x)+' '+q(-l*t);
 const pt=(t,side)=>[edge(t,side),-l*t];
 const n=shape==='serrate'?38:shape==='lobed'?32:22;
 let d='M0 0';
 // Short quadratic segments produce rounded organic margins even on teeth.
 for(const side of [-1,1]){
  for(let i=1;i<=n;i++){
   const t=side===-1?i/n:1-i/n, prev=side===-1?(i-1)/n:1-(i-1)/n;
   const p=pt((t+prev)/2,side),e=pt(t,side);
   d+='Q'+q(p[0])+' '+q(p[1])+' '+q(e[0])+' '+q(e[1]);
  }
 }
 d+='Z';
 let shade='M0 0',rim='',midrib='M0 0',primary='',secondary='',hatch='',glint='';
 for(let i=1;i<=18;i++){const t=i/18;shade+='L'+xy(mid(t),t);midrib+='L'+xy(mid(t),t);}
 for(let i=17;i>=0;i--){const t=i/18;shade+='L'+xy(mid(t)+(edge(t,-1)-mid(t))*.94,t);}
 shade+='Z';
 for(let i=2;i<=18;i++){const t=i/20;rim+=(i===2?'M':'L')+xy(mid(t)+(edge(t,1)-mid(t))*.91,t);}
 const count=Math.max(3,Math.min(12,Math.round(l/4)));
 for(let i=0;i<count;i++){
  const t=.12+i*.69/(count-1),end=Math.min(.96,t+(shape==='strap'?.14:.105));
  for(const side of [-1,1]){
   const origin=mid(t),tip=mid(end)+(edge(end,side)-mid(end))*.79;
   const ct=t+(end-t)*.38,cx=origin+(tip-origin)*.47;
   // Quadratic vein, then secondary veins start ON that exact curve.
   primary+='M'+xy(origin,t)+'Q'+xy(cx,ct)+' '+xy(tip,end);
   if(w>=4)for(let j=1;j<=3;j++){
    const u=j/4,v=1-u,bt=v*v*t+2*v*u*ct+u*u*end,bx=v*v*origin+2*v*u*cx+u*u*tip,et=Math.min(.97,bt+.065);
    const ex=mid(et)+(edge(et,side)-mid(et))*(.38+u*.45);
    secondary+='M'+xy(bx,bt)+'Q'+xy((bx+ex)/2,bt+.035)+' '+xy(ex,et);
   }
  }
 }
 for(let i=0;i<19;i++){
  const t=.10+i*.043,et=Math.min(.96,t+.025);
  const x=mid(t)+(edge(t,-1)-mid(t))*.72,ex=mid(et)+(edge(et,-1)-mid(et))*.38;
  hatch+='M'+xy(x,t)+'Q'+xy((x+ex)/2,t+.014)+' '+xy(ex,et);
  if(i%2===0){const a=mid(t)+(edge(t,1)-mid(t))*.35,b=mid(et)+(edge(et,1)-mid(et))*.64;glint+='M'+xy(a,t)+'L'+xy(b,et);}
 }
 const sw=Math.max(.22,Math.min(.62,w*.07));
 return '<g data-leaf-form="'+shape+'">'+path(d,fill,'stroke="#354b35" stroke-opacity=".78" stroke-width="'+sw+'" stroke-linejoin="round"')+
 path(shade,'#243d2a','opacity=".16"')+line(primary,vein,Math.max(.25,sw*.78),.78)+line(secondary,vein,Math.max(.16,sw*.43),.56)+line(hatch,'#2d422c',Math.max(.18,sw*.48),.42)+line(glint,'#e1e9b5',Math.max(.16,sw*.44),.30)+line(midrib,'#405b36',Math.max(.5,sw*1.55),.82)+line(midrib,vein,Math.max(.24,sw*.66),.96)+line(rim,vein,Math.max(.2,sw*.62),.64)+'</g>';
}

const leaf=engravedLeaf;
const petal=engravedPetal;
// Botanical plates: separate organ silhouettes and local light fields. No global radial wash.
function specimenBloom(id,c,key,stage){
 const ink=mix(c[0],'#42312c',.28), light=mix(c[2],'#fff4df',.28), mid=c[1];
 const shade=mix(c[0],mid,.28); let serial=0,defs='',body='';
 const forms={
  guard:['M0 8C-11 2 -31 -8 -35 -27C-38 -42 -28 -50 -19 -46Q-13 -55 -4 -50Q5 -59 15 -49Q30 -54 35 -38C44 -20 21 5 0 8Z','M-30 -37Q-15 -50 -4 -45Q12 -54 29 -38','M0 5Q-14 -13 -26 -36M0 5Q5 -21 15 -44M1 5Q24 -11 30 -29'],
  peony:['M0 9C-11 5 -25 -4 -29 -21Q-33 -33 -25 -36Q-30 -48 -17 -43Q-10 -52 -4 -42Q5 -50 13 -41Q25 -48 30 -34C39 -20 18 5 0 9Z','M-25 -36Q-20 -31 -14 -40Q-5 -35 2 -40Q14 -30 25 -36','M0 6Q-12 -9 -19 -34M0 6Q-3 -13 1 -38M2 4Q19 -10 23 -29'],
  paper:['M0 4C-10 3 -24 -4 -28 -16C-32 -29 -22 -37 -7 -38C9 -41 24 -34 28 -23C34 -12 16 1 0 4Z','M-25 -22C-15 -34 8 -41 24 -24','M0 2Q-17 -10 -22 -22M0 2Q-3 -18 -4 -34M1 1Q17 -13 23 -24'],
  camellia:['M0 8C-15 5 -35 -13 -36 -29C-38 -47 -25 -52 -13 -48C-3 -55 9 -54 19 -49C35 -51 42 -37 35 -20Q25 1 0 8Z','M-31 -39Q-21 -47 -13 -43Q3 -50 15 -44Q26 -46 34 -32','M0 6Q-16 -13 -27 -35M0 6Q-3 -20 -8 -44M0 6Q20 -15 27 -35'],
  gardenia:['M0 7C-15 5 -29 -6 -31 -23C-33 -39 -17 -49 0 -46C21 -51 39 -39 37 -26C30 -15 14 -21 12 -9Q8 2 0 7Z','M-26 -32Q-8 -48 14 -41Q31 -38 32 -27','M0 4Q-11 -10 -18 -34M2 3Q-2 -17 11 -40M3 2Q10 -11 25 -30'],
  ray:['M0 6C-9 -5 -15 -21 -12 -39C-10 -49 -3 -54 3 -58Q9 -51 12 -43C20 -27 12 -4 0 6Z','M-10 -40Q-5 -49 3 -58Q7 -49 10 -43','M0 4Q-6 -17 -6 -40M0 4Q5 -19 5 -45'],
  pom:['M0 4C-11 0 -18 -12 -16 -25C-14 -39 -2 -43 7 -37Q22 -32 18 -18C17 -7 8 2 0 4Z','M-15 -27Q-3 -43 13 -30','M0 2Q-12 -13 -10 -28M0 2Q10 -13 11 -29'],
  marigold:['M0 6C-10 4 -22 -8 -23 -23Q-30 -27 -20 -34Q-24 -44 -13 -40Q-8 -47 -3 -40Q6 -48 11 -39Q22 -45 20 -34Q31 -34 25 -24C23 -7 10 4 0 6Z','M-20 -34Q-15 -27 -9 -36Q-4 -28 2 -35Q10 -28 17 -35Q21 -28 25 -27','M0 3Q-11 -12 -14 -29M0 3Q2 -15 2 -34M0 3Q15 -10 19 -28']
 };
 function organ(type,x,y,angle,sx,sy,tone,fold=false){
  const [d,rim,veins]=forms[type],uid='specimen-'+key+'-'+serial++, bright=mix(mid,light,.34+tone*.40), base=mix(shade,ink,.30+(.8-tone)*.30);
  const gloss={guard:.71,peony:.79,paper:.88,camellia:.65,gardenia:.60,ray:.74,pom:.68,marigold:.82}[type],side=.30+(rnd(serial,21)-.5)*.16;
  defs+='<linearGradient id="'+uid+'" x1="'+q(side)+'" y1="1" x2="'+q(1-side)+'" y2="0"><stop stop-color="'+base+'"/><stop offset=".28" stop-color="'+mix(base,mid,.38)+'"/><stop offset="'+gloss+'" stop-color="'+bright+'"/><stop offset="1" stop-color="'+mix(bright,light,type==='paper'?.63:.42)+'"/></linearGradient><clipPath id="'+uid+'-clip"><path d="'+d+'"/></clipPath>';
  let h='';const wide=['ray','pom'].includes(type)?10:25;
  for(let i=0;i<17;i++){const t=(i-8)/8,xx=t*wide,bend=type==='gardenia'?6: type==='paper'?2:0,a=2.2+(i%3)*.8;const end=type==='ray'?-48:type==='pom'?-30:type==='camellia'?-39:type==='paper'?-30:-32;h+='M'+q(t*2)+' 5Q'+q(xx*.38+bend)+' '+q(end*.42)+' '+q(xx+bend*.7)+' '+q(end-a+Math.abs(t)*7);}
  let p=path(d,'url(#'+uid+')','stroke="'+mix(ink,mid,.28)+'" stroke-width=".43"')+'<g clip-path="url(#'+uid+'-clip)">'+line(h,ink,type==='paper'?.25:.34,type==='camellia'?.19:.28)+line(veins,ink,.58,.26)+line(rim,light,type==='paper'?.55:.82,type==='marigold'?.81:.70);
  if(fold){const f=type==='ray'?'M0 6Q-12 -18 3 -58Q-1 -23 0 6Z':type==='pom'?'M0 4Q-19 -16 -9 -33Q-6 -9 0 4Q12 -13 13 -30Q23 -13 0 4Z':type==='gardenia'?'M0 7Q14 -21 37 -26Q27 -13 12 -9Q8 2 0 7Z':'M0 8Q-17 -6 -24 -28Q-9 -12 0 8Z';p+=path(f,base,'opacity="'+(type==='pom'?.50:type==='gardenia'?.38:type==='paper'?.31:.43)+'"')+line(veins,light,.40,.42);}
  return g(p+'</g>','translate('+q(x)+' '+q(y)+') rotate('+q(angle)+') scale('+q(sx)+' '+q(sy)+')');
 }
 // These are displaced overlapping organs on an oblique receptacle, not stacked flat disks.
 function row(type,n,rx,ry,scaleX,scaleY,offset,cy,tone,fold=false){
  const slots=Array.from({length:n},(_,i)=>{const a=(i*360/n+offset+(rnd(i,n)-.5)*16)*Math.PI/180;return {a,i,y:Math.sin(a)*ry};}).sort((a,b)=>a.y-b.y);
  for(const {a,i,y} of slots){const x=Math.cos(a)*rx;body+=organ(type,x,y+cy,a*180/Math.PI+90,(.84+rnd(i,n+5)*.30)*scaleX,(.82+rnd(i,n+9)*.31)*scaleY,tone+(rnd(i,n+13)-.5)*.23,fold);}
 }
 if(id==='peony'){
  row('guard',8,14,8,1.09,.94,12,1,.65);row('peony',10,15,11,.93,.83,35,-5,.52,true);row('peony',11,10,8,.73,.66,9,-10,.72,true);row('peony',8,6,5,.56,.56,44,-13,.62,true);row('peony',5,3,3,.38,.42,7,-15,.8,true);
  body+=organ('guard',-9,11,152,.92,.49,.85,true)+organ('peony',13,12,207,.82,.49,.79,true);
 }else if(id==='ranunculus'){
  for(let j=0;j<7;j++)row('paper',14-j,21-j*2.65,13-j*1.65,1-j*.108,.66-j*.07,j*23+8,-4-j*1.45,.48+j*.045,j%2===0);
  body+=organ('paper',-3,-12,20,.29,.27,.75)+organ('paper',2,-14,155,.24,.25,.8);
 }else if(id==='camellia'){
  row('camellia',6,14,9,1.03,.92,17,0,.62);row('camellia',5,9,5,.83,.78,49,-3,.74);row('camellia',4,5,3,.61,.58,21,-6,.82);
  body+=ellipse(0,-6,12,8,'#9a673b');for(let i=0;i<37;i++){const a=i*2.399,r=Math.sqrt((i+.5)/37),x=q(Math.cos(a)*r*11),y=q(-8+Math.sin(a)*r*7);body+=line('M'+q(x*.5)+' -2Q'+q(x*.7)+' '+(y+4)+' '+x+' '+y,'#d6ae59',.65,.93)+ellipse(x,y,1.25,.75,i%3?'#eac66b':'#f4e0a3');}
  body+=organ('camellia',-2,14,178,.76,.39,.72);
 }else if(id==='gardenia'){
  row('gardenia',6,13,8,1.03,.94,9,0,.72,true);row('gardenia',5,9,5,.86,.75,49,-5,.84,true);row('gardenia',4,4,3,.62,.51,14,-9,.93,true);row('gardenia',3,2,2,.37,.31,75,-10,.7,true);
 }else if(id==='dahlia'||id==='pomDahlia'){
  const pom=id==='pomDahlia',kind=pom?'pom':'ray';for(let j=0;j<(pom?7:5);j++)row(kind,(pom?20:18)-j*2,18-j*2,12-j*1.4,(pom?.76:.81)-j*.075,(pom?.94:.77)-j*.075,11+j*(pom?26:16),-3-j*(pom?1.4:1.0),.57+j*.04,true);
  body+=ellipse(0,-8,6,5,shade);for(let i=0;i<7;i++)body+=organ(kind,Math.cos(i*2.4)*2.8,-8+Math.sin(i*2.4)*2.8,i*137.5,.19,.18,.63,true);
 }else if(id==='marigold'){
  for(let j=0;j<5;j++)row('marigold',14-j*2,24-j*5,16-j*3.2,1-j*.14,.86-j*.10,18+j*23,-3-j*1.8,.55+j*.045,true);
  row('marigold',7,5,4,.42,.41,36,-13,.66,true);for(let i=0;i<6;i++)body+=organ('marigold',Math.cos(i*2.4)*3,-12+Math.sin(i*2.4)*3,i*137.5,.26,.24,.62+(i%3)*.09,true);
 }
 return '<defs>'+defs+'</defs><g data-botanical-profile="'+id+'">'+(stage==='half'?g(body,'translate(0 6) scale(.76 .83)'):body)+'</g>';
}

function radial(f,c,fill,stage='open',id=''){
 const profiles={
 peony:[6,[10,12,13,11,9,7],'ruffle',1.06,.94],ranunculus:[8,[14,15,15,14,12,10,8,6],'rolled',.88,.98],gardenia:[4,[7,7,6,4],'rolled',1.12,.87],driedRose:[6,[7,9,9,8,6,5],'rolled',.92,.83],camellia:[5,[9,10,9,7,5],'round',1.03,.96],
 marigold:[7,[14,16,17,15,12,9,6],'ruffle',.70,.91],dahlia:[6,[18,18,16,14,12,8],'point',.60,1],pomDahlia:[7,[20,20,18,16,12,9,6],'spoon',.58,.93],strawflower:[6,[20,18,16,14,10,7],'point',.48,.98],lotus:[3,[10,8,6],'point',.95,.94],
 daisy:[2,[19,17],'spoon',.38,1],cosmos:[1,[8],'ruffle',.88,.96],anemone:[1,[8],'round',1.13,.91],zinnia:[4,[15,13,11,8],'spoon',.76,.98]
 };
 if(id==='daisy'){
  const ray=path('M0 4C-5-3-7-16-6-30Q-6-43 0-46Q5-45 6-34C8-19 5-3 0 4Z',fill,'stroke="'+c[0]+'" stroke-width=".45"')+line('M0 0Q-1-21 0-42',c[2],.9,.8);
  let face=seq(24,i=>g(ray,'rotate('+q(i*15+Math.sin(i*2)*3)+') scale('+q(.83+rnd(i,2)*.22)+' '+q(.86+rnd(i,9)*.19)+')'))+seq(13,i=>g(ray,'rotate('+(i*360/13+9)+') scale(.7 .68)'));
  return face+ellipse(0,0,12,10.9,'#b29648','stroke="#94753d" stroke-width=".65"')+seq(71,i=>{const a=i*2.39996,R=10.7*Math.sqrt((i+.5)/71),x=q(R*Math.cos(a)),y=q(R*.9*Math.sin(a));return circle(x,y,1.05,i%3?'#e1bc5e':'#94753d')+circle(x-.3,y-.35,.36,'#f4df9c');});
 }
 const [rings,counts,shape,wide,aspect]=profiles[id]??[4,[10,10,8,6],f==='dahlia'?'point':'round',.9,.96];
 const max=stage==='half'?Math.min(3,rings):rings,seed=Array.from(id).reduce((a,c)=>a+c.charCodeAt(0),0);
 let out='';
 for(let l=0;l<max;l++){
  const n=counts[l],r=(id==='daisy'?47:52)*(stage==='half'?.81:1)*(1-l/(rings+1)*.86);
  const outer= l===0 && ['lotus','gardenia','driedRose','camellia'].includes(id);
  if(outer)out+=seq(5,i=>g(leaf(43,8,'#668051','#b5c18d'), 'rotate('+(i*72+25)+') scale(.85 1)'));
  // Overlap order and local scale vary by petal, not by random screen noise.
  out+=seq(n,i=>{const a=i*360/n+l*23+(rnd(i+seed,l+3)-.5)*12, dx=(rnd(l+seed,8)-.5)*3,dy=(rnd(l+seed,13)-.5)*3;const local=wide*(.83+rnd(i+seed,l+2)*.28),h=aspect*(.89+rnd(i+seed,l+9)*.19);
   return g(petal(shape,r,fill,c[0],c[2],seed+i+l*37),'translate('+q(dx)+' '+q(dy)+') rotate('+q(a)+') scale('+q(local)+' '+q(h)+')');});
 }
 const closed=['peony','ranunculus','gardenia','driedRose','camellia','marigold','dahlia','pomDahlia'].includes(id);
 if(closed){
  if(id==='driedRose'){
   const curled=path('M0 5C-14 3-27-8-29-23Q-30-36-21-39Q-10-46 0-41Q11-47 23-39C36-26 23-7 0 5Z',fill,'stroke="'+c[0]+'" stroke-width=".6"')+path('M-28-23Q-14-35 0-31Q13-36 28-27L23-39Q11-47 0-41Q-10-46-21-39Z',c[0],'opacity=".42"')+line('M-24-36Q-10-42 0-36Q12-41 22-35M0 3Q-12-12-16-29',c[2],.65,.7);
   let face='';for(let k=0;k<5;k++){const count=[7,7,6,5,4][k];for(let i=0;i<count;i++){const a=i*360/count+k*49+(rnd(i,k+15)-.5)*12;face+=g(curled,'translate('+q(Math.sin(a*Math.PI/180)*3)+' '+q(-k*2)+') rotate('+q(a)+') scale('+q(1.08-k*.17)+' '+q(.95-k*.13)+')');}}
   return face+g(curled,'translate(0 -7) rotate(-31) scale(.28 .31)')+g(curled,'translate(0 -7) rotate(154) scale(.22 .3)');
  }
  if(id==='marigold')return out+seq(13,i=>g(petal('ruffle',9+i%3*2,fill,c[0],c[2],seed+i),'rotate('+(i*137.5)+') scale(.72 .94)'));
  if(id==='camellia'||id==='gardenia'||id==='driedRose')return out+seq(id==='gardenia'?5:7,i=>g(petal('rolled',13-i*.85,fill,c[0],c[2],seed+i),'rotate('+(i*137.5+12)+') scale(.85 1)'));
  return out+seq(5,i=>g(petal(shape,11,fill,c[0],c[2],seed+i),'rotate('+(i*72+12)+') scale(.83 1)'));
 }
 const radius=id==='anemone'?14:id==='lotus'?13:id==='cosmos'?7:id==='zinnia'?10:id==='strawflower'?8:11,core=id==='anemone'?'#3f314e':id==='lotus'?'#b39e49':'#aa8037';
 out+=circle(0,0,radius,core,'stroke="#6e533e" stroke-width=".75"');
 if(id==='lotus')out+=seq(13,i=>{const a=i*2.399,r=Math.sqrt(i/13)*10;return circle(q(Math.cos(a)*r),q(Math.sin(a)*r),1.65,'#6e753d')+circle(q(Math.cos(a)*r-.4),q(Math.sin(a)*r-.5),.55,'#eadb8d');});
 else out+=seq(id==='anemone'?48:73,i=>{const a=i*2.399,r=Math.sqrt(i/73)*radius,x=q(Math.cos(a)*r),y=q(Math.sin(a)*r);return line('M'+x+' '+y+'l-.35 -1.4','#765236',.55,.8)+circle(x,y,.64+(i%3)*.15,i%3?'#f1ce74':'#92703f');});
 if(id==='cosmos'||id==='zinnia'||id==='strawflower')out+=seq(id==='cosmos'?13:22,i=>{const n=id==='cosmos'?13:22,a=i*2*Math.PI/n,x=q(Math.cos(a)*radius),y=q(Math.sin(a)*radius);return g(path('M-1.5 2L-2 -3L0 -5L2 -3L1.5 2Z','#dfb956','stroke="#987139" stroke-width=".35"'),'translate('+x+' '+y+') rotate('+i*360/n+')');});
 if(id==='anemone'||id==='lotus')out+=seq(31,i=>{const a=i*Math.PI*2/31,x=q(Math.cos(a)*(radius+2)),y=q(Math.sin(a)*(radius+2));return line('M'+q(x*.76)+' '+q(y*.76)+'L'+x+' '+y,id==='anemone'?'#b7a5bf':'#d2aa58',.7,.9)+ellipse(x,y,1.1,.65,id==='anemone'?'#54475e':'#e1c56f');});
 return out;
}
function smallFlower(c,fill,ray=false){
 return seq(ray?10:5,i=>g(petal('round',ray?13:10,fill,c[0],c[2]),'rotate('+i*360/(ray?10:5)+') scale('+(ray?.48:.85)+' 1)'))+circle(0,0,3.2,'#d9b658')+circle(-.8,-.9,1,'#fff2b3');
}
function spray(f,c,fill){
 const cherry=seq(5,i=>g(path('M0 1C-7-3-11-12-6-17Q-3-21 0-16Q4-21 8-16C13-10 7-2 0 1Z',fill,'stroke="'+c[0]+'" stroke-width=".45"')+line('M0 0L0-13',c[2],.5,.75),'rotate('+i*72+')'))+seq(17,i=>{const a=i*2.39996,r=2.4+i%4;return line('M0 0L'+q(r*Math.cos(a))+' '+q(r*Math.sin(a)),c[0],.32,.8)+circle(q(r*Math.cos(a)),q(r*Math.sin(a)),.66,'#e6c67e');});
 const chamomile=seq(15,i=>g(path('M0 2C-3-1-5-9-3-15Q0-20 3-15C5-9 3-1 0 2Z',fill,'stroke="'+c[0]+'" stroke-width=".35"')+line('M0 0L0-14',c[2],.45,.76),'rotate('+(i*24+Math.sin(i)*2)+')'))+ellipse(0,0,5.4,4.5,'#c8a54f','stroke="#9e803f" stroke-width=".3"')+seq(21,i=>{const a=i*2.39996,r=4*Math.sqrt((i+.5)/21);return circle(q(r*Math.cos(a)),q(r*.8*Math.sin(a)),.65,i%3?'#f0cf6e':'#a9853d');});
 const points=f==='cluster'?[[0,-38],[-22,-26],[22,-26],[-39,-8],[-15,-6],[12,-8],[36,-6],[-27,15],[1,17],[27,17],[-9,37]]:f==='branch'?[[-39,-40],[9,-53],[39,-30],[-26,-10],[23,4],[-7,22]]:[[-28,-39],[0,-48],[28,-34],[-39,-5],[-11,-14],[18,-3],[39,14],[-14,22]];
 let out='';
 if(f==='branch'){
  out=woodStem('M-20 54L-12 26L-4 -2L4 -31L10 -60',3);
  const nodes=[[-4,-2],[4,-31],[4,-31],[-12,26],[-4,-2],[-12,26]];
  points.forEach(([x,y],i)=>{const [sx,sy]=nodes[i];out+=woodStem('M'+sx+' '+sy+'Q'+q((sx+x)/2)+' '+q((sy+y)/2+5)+' '+x+' '+y,1.7)+g(greenLeaf(19,5,true),'translate('+sx+' '+sy+') rotate('+(x<sx?-65:59)+')');});
  out+=woodStem('M-12 26Q-35 23 -39 9',1.4)+g(petal('rolled',11,fill,c[0],c[2],11),'translate(-39 9) rotate(-32) scale(.7 1)')+woodStem('M4 -31Q22 -47 27 -61',1.35)+g(petal('rolled',10,fill,c[0],c[2],14),'translate(27 -61) rotate(20) scale(.65 1)');
 }else{out=greenStem('M0 54L0 -48',2.4);points.forEach(([x,y],i)=>{out+=greenStem('M0 '+q(y+16)+'Q'+q(x*.45)+' '+q(y+9)+' '+x+' '+y,1.45);if(f==='sprayRay'){const sy=q(y+16);out+=g(greenLeaf(17,1.2),'translate(0 '+sy+') rotate('+(x<0?58:-58)+')')+g(greenLeaf(13,1),'translate(0 '+sy+') rotate('+(x<0?-58:58)+')');}});}
 return out+points.map(([x,y],i)=>g(f==='branch'?cherry:f==='sprayRay'?chamomile:smallFlower(c,fill,false),'translate('+x+' '+y+') rotate('+(i*37)+') scale('+(f==='cluster'?1.35:f==='branch'?.95:.68+rnd(i)*.4)+')')).join('');
}
function goldenrodArt(c,fill,key){
 const symbol='goldenrod-floret-'+key;
 let out='<defs><g id="'+symbol+'">'+seq(7,i=>g(petal('spoon',5,fill,c[0],c[2],i+9),'rotate('+(i*360/7)+') scale(.4 1)'))+circle(0,0,1.9,c[0])+circle(-.4,-.5,.9,c[2])+'</g></defs>'+greenStem('M0 54L0 -65',2.1);
 for(let i=0;i<11;i++){
  const side=i%2?1:-1,t=i/10,x=q(side*(34-26*t)*( .82+rnd(i,28)*.29)),y=q(32-i*8.1);
  out+=greenStem('M0 '+q(y+11)+'L'+x+' '+q(y-19),1.15);
  out+=g(leaf(19,3,'#748b4f','#bdc88a'),'translate(0 '+q(y+11)+') rotate('+(side*53)+')');
  for(let j=0;j<8;j++){const u=(j+.5)/8,bx=q(x*u),by=q(y+11-u*30),xx=q(bx+(j%2?1:-1)*(2+rnd(i*9+j,13)*3)*(1-u*.4)),yy=q(by-3-rnd(i*8+j,19)*4);out+=greenStem('M'+bx+' '+by+'Q'+q((bx+xx)/2)+' '+q(by-1)+' '+xx+' '+yy,.65)+g('<use href="#'+symbol+'"/>','translate('+xx+' '+yy+') rotate('+(i*17+j*29)+') scale('+q(.66+rnd(i*8+j,17)*.43)+')');}
 }
 return out;
}

function spike(f,c,fill,id=''){
 let out=greenStem('M0 60L0 -72',2.6);
 const n=id==='goldenrod'?15:id==='stock'?10:f==='spike'?13:8;
 for(let i=0;i<n;i++){
  const y=40-i*104/(n-1),w=1-i/n*.48;
  for(const side of [-1,1]){
   const x=side*(f==='spike'?8:14)*w;
   let flower=f==='spike'?path('M0 9Q-6 4 -4 -4Q-3 -11 0 -10Q5 -10 5 -3Q6 4 0 9Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+line('M-2 -7Q-4 0 0 6M1 -8Q4 0 1 5',c[2],.52,.8)+g(petal('round',5,fill,c[0],c[2],i+7),'translate(0 -4) scale(.78 1)'):f==='foxglove'?path('M-9 -8Q0 -16 9 -8L13 7Q0 17 -13 7Z',fill,'stroke="'+c[0]+'" stroke-width=".7"')+ellipse(0,7,9,3,c[0])+seq(4,j=>circle(-5+j*3,4+(j%2)*3,.8,c[2])):f==='spikeTrumpet'?g(petal('ruffle',18,fill,c[0],c[2]),'rotate(-30)')+g(petal('round',17,fill,c[0],c[2]),'rotate(30)')+ellipse(0,0,5,3,'#eed287'):f==='spikeCup'?g(petal('rolled',14,fill,c[0],c[2],i+3),'rotate(-25)')+g(petal('ruffle',11,fill,c[0],c[2],i+12),'rotate(155)')+path('M-7 0Q0 -5 7 0Q5 6 0 6Q-5 6 -7 0Z',c[2],'stroke="'+c[0]+'" stroke-width=".45"'):f==='spikeRuffle'?seq(4,j=>g(petal('ruffle',13,fill,c[0],c[2],i*4+j),'rotate('+(j*90)+')')):smallFlower(c,fill,f==='spikeStar');
   out+=greenStem('M0 '+q(y+5)+'Q'+q(x*.58)+' '+q(y+4)+' '+q(x)+' '+q(y),1.25)+g(flower,'translate('+x+' '+y+') rotate('+(side*(f==='spike'?30:16))+') scale('+w+')');
  }
 }
 return out;
}
function cup(f,c,fill){
 if(f==='anthurium')return path('M0 48C-18 21 -65 1 -49 -30C-38 -49 -12 -42 0 -22C19 -53 50 -46 55 -18C61 14 18 37 0 48Z',fill,'stroke="'+c[0]+'" stroke-width="1.2"')+line('M0 39Q-5 -10 0 -23',c[2],1.7,.8)+seq(7,i=>line('M-2 '+(i*7-13)+'Q-22 '+(i*4-10)+' -42 '+(i*4-17),c[2],.8,.5))+path('M0 25Q4 -5 12 -37Q20 -39 17 -31L5 27Z','#e8c56f')+seq(14,i=>circle(12-i*.7,-33+i*4,.95,'#ad8546'));
 if(f==='calla')return path('M-4 48C-18 22 -52 -14 -44 -40Q-12 -65 30 -51C58 -35 48 -12 21 1Q0 16 -4 48Z',fill,'stroke="'+c[0]+'" stroke-width="1"')+path('M-4 48Q-12 9 30 -51Q13 -14 8 15Z',c[1])+path('M-3 20Q1 -1 7 -25Q13 -29 15 -23L3 23Z','#dfbb55')+line('M-43 -37Q-10 -56 30 -51',c[2],2,.9);
 if(f==='bird')return g(path('M-47 19Q-7 10 49 4L18 28Q-18 36 -47 19Z','#607b43')+seq(5,i=>g(petal('point',66-i*6,fill,c[0],c[2]),'translate('+(-12+i*6)+' 12) rotate('+(-32+i*18)+') scale(.55 1)'))+path('M0 13L33 -20 59 -7 23 3Z','#505eac'),'rotate(-13)');
 if(f==='protea')return seq(13,i=>g(petal('point',53,fill,c[0],c[2]),'rotate('+i*360/13+') scale(.65 1)'))+seq(10,i=>g(petal('point',38,fill,c[0],c[2]),'rotate('+(i*36+13)+') scale(.7 1)'))+circle(0,0,24,'#ead4ad')+seq(56,i=>{const a=i*2.399,r=Math.sqrt(i/56)*22;return line('M'+Math.cos(a)*r+' '+Math.sin(a)*r+'l-1 -5','#97765d',1.3,.75);});
 if(f==='hibiscus')return seq(5,i=>g(petal('ruffle',53,fill,c[0],c[2]),'rotate('+i*72+') scale(1.2 1)'))+circle(0,0,11,c[0])+line('M0 0Q10 -18 23 -36','#ebcc73',4)+seq(7,i=>circle(23+Math.cos(i*.9)*6,-36+Math.sin(i*.9)*5,2.3,'#bb6d35'));
 if(f==='magnolia')return seq(8,i=>g(petal('point',52,fill,c[0],c[2]),'rotate('+i*45+') scale(.85 1)'))+seq(6,i=>g(petal('round',27,fill,c[0],c[2]),'rotate('+(i*60+17)+')'))+ellipse(0,0,6,10,'#b8a16a');
 if(f==='orchid'||f==='sweetPea')return seq(5,i=>g(petal(i%2?'round':'ruffle',f==='orchid'?47:36,fill,c[0],c[2]),'rotate('+[-70,-15,45,128,220][i]+') scale('+(i%2?.73:1.15)+' 1)'))+path('M0 -9Q-25 -12 -20 10Q-8 36 0 22Q8 36 20 10Q25 -12 0 -9Z',c[0])+path('M0 -5Q-11 0 -9 13L0 19 9 13Q11 0 0 -5Z',c[2])+ellipse(0,1,4,5,'#edce74')+seq(10,i=>circle(-8+(i%5)*4,5+Math.floor(i/5)*5,.8,c[0]));
 return path('M-2 38C-35 34 -50 -5 -33 -44Q-14 -47 1 -25Q17 -49 35 -42C47 -8 28 37 -2 38Z',fill,'stroke="'+c[0]+'" stroke-width="1.1"')+path('M-2 38C-30 16 -24 -22 -10 -40Q0 -47 17 -35C33 -8 22 26 -2 38Z',fill,'stroke="'+c[0]+'" stroke-opacity=".55" stroke-width=".8"')+line('M-2 35Q-12 9 -10 -32',c[2],1.8,.8)+line('M5 33Q17 1 14 -28',c[0],.8,.55);
}
function bells(c,fill){return line('M-8 60Q-17 -17 36 -62','#718955',2.4)+seq(5,i=>{const x=-4+i*9,y=28-i*20;return line('M'+x+' '+(y-13)+'q16 -5 17 8','#718955',1.3)+g(path('M-3 -12Q-15 -5 -12 9Q-6 15 0 10Q6 15 12 9Q15 -5 3 -12Z',fill,'stroke="'+c[0]+'" stroke-width=".75"')+ellipse(0,9,10,2.7,c[0])+line('M-5 -5L-6 6',c[2],1.2,.8),'translate('+(x+17)+' '+(y-4)+') rotate('+(-12+i*5)+') scale('+(1-i*.09)+')');});}
function grasses(id,c,fill){
 const bunny=id==='bunnyTail',heads=bunny?[[-19,-18,.85],[7,-48,1.05],[29,-22,.76]]:[[0,-42,1],[-20,-16,.69],[18,-5,.77]];
 let out='';
 for(let k=0;k<heads.length;k++){const [x,y,scale]=heads[k];out+=line('M0 62Q'+q(x*.52)+' 7 '+x+' '+y,'#a19066',1.45,.95);
  let plume='';
  if(bunny)plume+=ellipse(0,0,9,21,fill,'stroke="'+c[0]+'" stroke-width=".55"');
  for(let i=0;i<(bunny?97:115);i++){
   const t=rnd(i,5+k),yy=-31+t*(bunny?55:80),w=(bunny?11:20)*Math.sin(Math.PI*t),xx=(rnd(i,16+k)-.5)*2*w;
   plume+=line('M'+q(xx*.25)+' '+q(yy+6)+'Q'+q(xx*.8)+' '+q(yy-2)+' '+q(xx+(xx>0?3:-3))+' '+q(yy-(bunny?4:12)),i%3===0?c[0]:i%3===1?c[1]:c[2],bunny?.75:.66,.84);
   if(!bunny&&i%4===0)plume+=ellipse(q(xx),q(yy-7),.85,3.6,fill,'transform="rotate('+q(xx*2)+' '+q(xx)+' '+q(yy-7)+')"');
  }
  out+=g(plume,'translate('+x+' '+y+') rotate('+[-15,7,19][k]+') scale('+scale+')');
 }return out;
}

function foliage(f,c,fill,id=''){
 if(id==='bunnyTail'||id==='pampas')return grasses(id,c,fill);
 const base=line('M-5 61Q8 4 0 -72',c[0],2.3,.9);
 if(f==='fern'||f==='leafSpray'||f==='roundLeaf'||f==='ivy'||f==='vine'){
 const n=f==='fern'?13:f==='vine'?9:id==='olive'?9:6;
 return base+seq(n,i=>{const y=45-i*105/(n-1),scale=1-i/n*.58;return [-1,1].map((side,j)=>g(f==='roundLeaf'?ellipse(0,-16,13,17,fill,'stroke="'+c[0]+'" stroke-width=".7"')+line('M0 0V-30',c[2],.7,.6):f==='ivy'?path('M0 0Q-24 -6 -27 -22L-13 -20 -18 -42 -3 -33 0 -49 9 -32 22 -40 15 -19 28 -20Q21 -3 0 0Z',fill)+line('M0 0V-43',c[2],1,.6):leaf(f==='fern'?43:id==='olive'?48:45,f==='fern'?(id==='dustyMiller'?11:5):id==='olive'?6:12,fill,c[2],id==='dustyMiller'),'translate('+((i%2)*2)+' '+(y+j*3)+') rotate('+(side*(f==='fern'?67:43))+') scale('+scale+')')).join('');});
 }
 if(f==='monstera')return path('M0 52Q-10 30 -28 14Q-63 4 -57 -28Q-51 -55 -19 -53L-12 -37 -5 -62Q23 -70 44 -49L28 -28 53 -36Q66 -5 40 12L21 7Q18 29 0 52Z',fill,'stroke="'+c[0]+'" stroke-width="1"')+line('M0 52Q-6 -6 1 -59',c[2],1.8,.8)+seq(5,i=>line('M-2 '+(30-i*17)+'Q-22 '+(22-i*17)+' -38 '+(11-i*17)+'M1 '+(29-i*17)+'Q23 '+(20-i*17)+' 41 '+(6-i*17),c[2],1,.7))+seq(3,i=>ellipse(-20+i*16,-15-i*9,3,11,'#143527','opacity=".8" transform="rotate(30 '+(-20+i*16)+' '+(-15-i*9)+')"'));
 if(f==='berry'||f==='pods')return base+seq(8,i=>{const a=i*2.4,x=Math.sin(a)*(18+i%3*8),y=29-i*12;return line('M0 '+(y+12)+'Q'+x*.4+' '+(y+4)+' '+x+' '+y,'#75844f',1.3)+ellipse(x,y,f==='berry'?7:8,f==='berry'?7:11,fill,'stroke="'+c[0]+'" stroke-width=".7"')+ellipse(x-2,y-3,2,3,c[2],'opacity=".8"')+line('M'+(x-3)+' '+(y-8)+'l6 0',c[0],1);});
 if(f==='wheat')return base+seq(12,i=>g(leaf(21,5,fill,c[2])+line('M0 -18L0 -34',c[1],.7),'translate(0 '+(19-i*6)+') rotate('+(i%2?38:-38)+') scale('+(1-i*.035)+')'));
 return base+seq(f==='plume'?80:38,i=>{const y=-65+rnd(i,4)*(f==='plume'?98:42),x=(rnd(i,8)-.5)*(f==='plume'?48:22)*(1-Math.abs(y+30)/100);return line('M0 '+(y+9)+'Q'+x*.55+' '+(y-4)+' '+x+' '+(y-15),i%3===0?c[2]:c[1],.8+rnd(i)*1.2,.7)+ellipse(x,y-9,1.3,4,fill,'transform="rotate('+(x*1.5)+' '+x+' '+(y-9)+')"');});
}
function butterflyProfile(c){
 const ink=mix(c[0],'#50363b',.35),light=mix(c[2],'#fff2de',.24),mid=mix(c[1],c[0],.15);
 let a='';for(let i=0;i<2;i++){
  const upper='M0 1C-8-13-16-30-33-46C-45-57-60-57-59-43Q-63-35-55-30Q-60-21-49-16Q-48-8-35-6Q-18 3 0 1Z';
  const lower='M0 2C-15-4-35 2-42 14Q-48 23-41 28Q-44 34-35 35Q-32 42-23 37L-20 44Q-18 34-12 26Q-3 14 0 2Z';
  let wing=path(lower,mid,'stroke="'+ink+'" stroke-width=".7"')+path('M0 2Q-23 5 -38 17Q-43 30 -33 34Q-17 37 0 2Z',c[0],'opacity=".36"')+path(upper,c[1],'stroke="'+ink+'" stroke-width=".8"')+path('M0 1Q-21 -9 -34 -29Q-47 -48 -55 -37C-50 -12 -18 4 0 1Z',light,'opacity=".66"');
  wing+=path('M-32 -46C-48 -59 -62 -51 -57 -32Q-55 -21 -45 -14Q-52 -31 -48 -41Q-43 -47 -32 -46Z',ink,'opacity=".65"');
  wing+=line('M0 1Q-23 -6 -52 -38M0 1Q-15 -19 -31 -44M-18 -13Q-32 -16 -46 -28M-27 -23Q-27 -34 -34 -43M0 2Q-23 10 -39 21M0 2Q-12 21 -27 34M-16 11Q-23 12 -33 16M-18 19Q-25 22 -32 29',ink,.67,.78);
  for(let j=0;j<6;j++){const x=-50+j*3,y=-35-j*.7;wing+=ellipse(x,y,1.3,.8,light,'transform="rotate(30 '+x+' '+y+')"');}
  wing+=ellipse(-31,22,5,6,ink,'opacity=".64"')+ellipse(-31,22,3,3.7,c[2])+circle(-30.5,21.4,1.6,ink)+seq(22,j=>{const r=.3+j%3*.12,x=-18-j*.9,y=-7-j*.96;return line('M'+q(x)+' '+q(y)+'l-1.4 -1.1',j%2?light:ink,r,.5);})+line('M-42 14Q-30 16-20 28M-29 7Q-28 15-23 24',light,.5,.7);
  a+=g(wing,i?'rotate(9) scale(-.91 1.04)':'rotate(-5)');
 }
 return a+ellipse(0,1,2.8,17,ink)+ellipse(0,-13,3.6,5,ink)+line('M0 -15Q-6 -29 -13 -32M0 -15Q5 -28 12 -30',ink,1.05)+circle(-13,-32,1.15,ink)+circle(12,-30,1.15,ink)+line('M-1 -9L-1 13',light,.7,.68);
}

function accessory(f,c,fill){
 if(f==='butterfly')return butterflyProfile(c);
 const heart='M0 19C-48 -12 -23 -39 0 -17C23 -39 48 -12 0 19Z';
 if(f==='tag'||f==='card'||f==='letter'){
 let out=f==='tag'?path('M-36 -24L-18 -43H22L38 -24V44H-36Z',fill,'stroke="'+c[0]+'" stroke-width="1.2"')+circle(0,-32,4,c[0])+line('M0 -32Q-30 -60 -2 -55',c[0],2):'<rect x="-49" y="-33" width="98" height="66" rx="5" fill="'+fill+'" stroke="'+c[0]+'" stroke-width="1.2"/>';
 if(f==='letter')out+=path('M-49 33L-13-2Q0 8 13-2L49 33Z',fill,'stroke="'+c[0]+'" stroke-width=".7"')+path('M-49-33L0 9L49-33Z',c[2],'stroke="'+c[0]+'" stroke-width=".7"')+line('M-46-30L0 6L46-30',c[1],.8)+ellipse(0,9,8.8,7.7,'#a65361','stroke="#733745" stroke-width=".75"')+ellipse(0,9,6.1,5,'none','stroke="#e6acac" stroke-width=".65"')+g(path(heart,'#de9f9f'),'translate(0 9) scale(.15)');
 else out+=path('M-41-25H41V25H-41Z','none','stroke="'+c[0]+'" stroke-width=".55"')+seq(4,i=>line('M-24 '+(-12+i*10)+'Q0 '+(-13+i*10)+' '+(24-i*5)+' '+(-12+i*10),c[0],.9,.65))+g(path(heart,'#c76b87'),'translate(23 24) scale(.2)')+path('M-49-28Q-47-33-42-33H41L49-25L41-20V-25H-41Z',c[1],'opacity=".35"');
 return g(out,'rotate(-8)');
 }
 if(f==='butterfly')return seq(2,i=>g(path('M0 0C-12 -52 -62 -59 -51 -22Q-48 -5 -18 3C-53 13 -46 46 -20 36Q-5 24 0 0Z',fill,'stroke="'+c[0]+'" stroke-width="1.2"')+seq(5,j=>line('M-2 2Q-22 '+(-12+j*8)+' '+(-42+j*4)+' '+(-28+j*13),c[0],.9,.65))+seq(4,j=>circle(-35+j*5,-24+j*4,2.1,c[2])),'scale('+(i?-1:1)+' 1)'))+ellipse(0,0,3.5,21,c[0])+line('M0 -17Q-4 -30 -11 -31M0 -17Q4 -30 11 -31',c[0],1.4);
 if(f==='pearls')return seq(25,i=>{const t=i/24,x=-63+126*t,y=-20+49*Math.sin(Math.PI*t),r=3.1+1.7*Math.sin(Math.PI*t);return ellipse(x,y,r,r*.94,fill,'stroke="'+c[0]+'" stroke-width=".42"')+ellipse(x-r*.29,y-r*.31,r*.3,r*.2,c[2])+ellipse(x+r*.27,y+r*.29,r*.21,r*.13,c[1]);});
 if(f==='heart'){
  const shape='M0 32C-10 22-39 2-37-13Q-35-32-19-32Q-6-33 0-19Q8-35 22-32Q40-30 38-12C36 5 12 25 0 32Z';
  return line('M0 29V52','#a18858',2.2)+g(path(shape,c[0]),'translate(2 2)')+path(shape,fill,'stroke="'+c[0]+'" stroke-width=".9"')+path('M-29-13Q-28-26-17-27Q-8-28-5-20Q-16-21-22-11Z',c[2],'opacity=".64"')+line('M-25 0Q-17 15 0 27Q15 16 27 1',c[2],.7,.6);
 }
 if(f==='seal'){
  const rim='M0-36Q18-40 28-25Q43-18 35 2Q42 23 19 30Q8 44-10 35Q-31 40-37 17Q-48 4-35-15Q-33-38 0-36Z';
  return g(path(rim,c[0]),'translate(2 2)')+path(rim,fill,'stroke="'+c[0]+'" stroke-width="1"')+circle(0,0,27,c[1],'stroke="'+c[0]+'" stroke-width="1"')+circle(0,0,24,fill,'stroke="'+c[2]+'" stroke-width="1"')+g(path(heart,c[0],'stroke="'+c[2]+'" stroke-width="1"'),'scale(.58)')+line('M-31-6Q-33-19-20-25M8-32Q21-30 26-22',c[2],1,.75);
 }
 if(f==='teddy'){
  const body=path('M-19-2Q-34 0-39 17Q-42 31-28 35L-22 29Q-30 42-19 49Q-8 53 0 43Q10 53 22 49Q35 43 24 29Q34 37 40 25Q43 8 20-2Z',fill,'stroke="'+c[0]+'" stroke-width=".85"');
  const head=path('M-22-28Q-27-40-35-36Q-48-31-39-19Q-35-13-29-15Q-35 5-18 12Q0 20 20 12Q36 4 29-15Q39-12 42-24Q44-36 32-37Q24-37 22-28Q0-41-22-28Z',fill,'stroke="'+c[0]+'" stroke-width=".85"');
  return body+ellipse(-17,43,10,6,c[1])+ellipse(18,43,10,6,c[1])+head+ellipse(-33,-27,6,6,c[1])+ellipse(34,-27,6,6,c[1])+ellipse(0,2,14,10,c[2])+circle(-10,-12,3,'#3e3028')+circle(10,-12,3,'#3e3028')+circle(-11,-13,.95,'#f1dfc8')+circle(9,-13,.95,'#f1dfc8')+path('M-5-1Q0-5 5-1Q4 4 0 5Q-4 4-5-1Z','#533b2c')+line('M0 5V7Q-4 11-8 7M0 7Q4 11 8 7','#674735',.95)+path('M0 14Q-20 4-20 17Q-20 26 0 20Q20 26 20 17Q20 4 0 14Z','#a65367','stroke="#713b4c" stroke-width=".7"')+ellipse(0,17,4,4,'#cc8594')+seq(65,i=>{const a=i*2.39996,r=17*Math.sqrt((i%33+.5)/33),x=q(r*Math.cos(a)),y=q((i<33?-13:31)+r*.68*Math.sin(a));return line('M'+x+' '+y+'q1 0 1.8 1.9',i%3?c[2]:c[0],.55,.52);});
 }

 if(f==='lace'){
  const lace=path('M0 37C-15 5-32-8-39-35Q-31-49-21-39Q-9-54 0-40Q9-54 21-39Q31-49 39-35C32-8 15 5 0 37Z',c[1],'opacity=".17" stroke="'+c[0]+'" stroke-width=".8"')+
   line('M0 37C-15 5-32-8-39-35Q-31-49-21-39Q-9-54 0-40Q9-54 21-39Q31-49 39-35C32-8 15 5 0 37Z',c[0],1.1,.9)+
   seq(7,i=>{const t=(i-3)/3;return line('M0 37Q'+q(t*19)+' 4 '+q(t*34)+' -36',i%2?c[2]:c[0],.8,.74);})+
   seq(16,i=>{const row=Math.floor(i/4),x=(i%4-1.5)*(12-row*2),y=-31+row*14;return g(path('M0-6Q-7-8-7-1Q-10 4-3 4Q0 11 3 4Q10 4 7-1Q7-8 0-6Z','none','stroke="'+c[1]+'" stroke-width="1.1"')+line('M-6 0H6M0-6V6',c[0],.55,.75)+circle(0,0,1.25,c[2]),'translate('+x+' '+y+') scale('+q(1-row*.13)+')');});
  return '<g data-anatomy="folded-openwork-lace">'+g(lace,'rotate(-27) scale(.86)')+g(lace,'rotate(22) scale(.94)')+'</g>';
 }

 if(f==='charm')return circle(0,-29,4,'none','stroke="'+c[0]+'" stroke-width="1.6"')+path(star(30),fill,'stroke="'+c[0]+'" stroke-width="1.1"')+path(star(23),'none','stroke="'+c[2]+'" stroke-width=".85"')+path('M0-30L7-9L0 0L-7-9Z',c[2],'opacity=".7"')+path('M28-9L12 7L0 0L7-9Z',c[0],'opacity=".55"')+circle(0,0,4,c[1],'stroke="'+c[0]+'" stroke-width=".65"');
 if(f==='stars')return seq(3,i=>{const x=i*34-34,y=i%2*16,top=y-19;return line('M'+x+' -50Q'+(x+2)+' -38 '+x+' '+(top-5),c[0],.85)+ellipse(x,top-2.5,2.3,3,'none','stroke="'+c[0]+'" stroke-width=".85"')+g(path(star(19),fill,'stroke="'+c[0]+'" stroke-width=".8"')+path('M0-19L4-6L0 0L-4-6Z',c[2])+path('M18-6L7 4L0 0L4-6Z',c[0])+circle(0,0,2,c[1]),'translate('+x+' '+y+')');});
 if(f==='chocolate'){
  const piece=path('M-16-23Q-21-20-21-14V18Q-19 26-11 27H13Q20 26 20 19V-15Q19-23 12-23Z',fill,'stroke="'+c[0]+'" stroke-width=".8"')+path('M-15-20H12Q16-20 16-14V17Q16 23 11 23H-13Q-17 23-17 17V-14Q-17-20-15-20Z',c[0],'opacity=".28"')+seq(6,i=>{const x=i%2*14-14,y=-17+Math.floor(i/2)*13;return path('M'+x+' '+y+'h12v10h-12Z',fill,'stroke="'+c[0]+'" stroke-width=".5"')+line('M'+(x+1)+' '+(y+9)+'V'+(y+1)+'h10',c[2],.55,.8);});
  return g(piece,'translate(-29 8) rotate(-16) scale(.85)')+g(piece,'translate(28 9) rotate(14) scale(.85)')+g(piece,'translate(0 -10) rotate(-3)');
 }
 const tissue=seq(5,i=>{const x=-50+i*24;return path('M0 41C'+q(x*.56)+' 17 '+q(x*.85)+' -12 '+x+' -40Q'+(x+12)+' -34 '+(x+22)+' -46L'+(x+27)+' -22Q'+q(x*.36)+' 11 0 41Z',i%2?fill:c[1],'stroke="'+c[0]+'" stroke-width=".6" opacity=".92"')+line('M0 41Q'+q(x*.63)+' 2 '+(x+10)+' -34',c[2],1.1,.8);});
 return tissue+seq(12,i=>g(path(heart,c[0],'opacity=".28"'),'translate('+(-32+i%4*20)+' '+(-25+Math.floor(i/4)*15)+') scale(.11)'));

}
// Structural details for forms that cannot be represented by radial petal rings.
function tulipArt(c,fill,stage){
 const w=stage==='bud'?.57:stage==='half'?.79:1;
 let a=path('M0 44C-10 30 -39 2 -43 -31Q-40 -48 -24 -45Q-9 -44 2 -25Q19 -51 35 -43Q48 -35 39 -4Q25 31 0 44Z',fill,'stroke="'+c[0]+'" stroke-width=".82"')+path('M-31 -43Q-9 -47 2 -25Q19 -51 33 -43Q17 -25 8 -9Q-4 -24 -31 -43Z',mix(c[0],c[1],.34),'opacity=".66"');
 a+=g(petal('point',51,fill,c[0],c[2],23),'translate(-6 40) rotate(-22) scale(.68 1.52)')+g(petal('rolled',53,fill,c[0],c[2],9),'translate(2 40) rotate(18) scale(.72 1.45)');
 a+=path('M0 44C-29 26 -34 -14 -14 -43Q-4 -53 7 -37Q26 -48 30 -25Q33 16 0 44Z',fill,'stroke="'+c[0]+'" stroke-width=".75"')+path('M0 44C-29 26 -34 -14 -14 -43Q-20 -10 -12 10Q-8 27 0 44Z',mix(c[0],c[1],.40),'opacity=".35"')+path('M0 44Q22 13 22 -24Q18 -40 7 -37Q19 -47 27 -30Q38 3 0 44Z',c[2],'opacity=".25"');
 let veins='';for(let i=0;i<15;i++){const x=(i-7)*2.8;veins+='M'+q(x*.1)+' 42C'+q(x*.78)+' 24 '+q(x*1.38)+' -9 '+q(x*.68+4)+' '+q(-35+Math.abs(i-7)*1.6);}
 a+=line(veins,c[0],.38,.30)+line('M0 43Q-13 3 -10 -38M2 40Q16 6 13 -31',c[2],1.5,.78);
 a+=path('M0 48Q-14 33 -11 22Q-5 30 0 39Q7 31 12 25Q13 39 0 48Z','#71834b','stroke="#4e623b" stroke-width=".65"');
 return g(a,'scale('+w+' 1)');
}
function florets(id,c,fill){
 if(id==='forgetMeNot'){
  const tepal=path('M0 1C-3-1-6-5-3-8Q0-12 3-8C7-5 4-1 0 1Z',fill,'stroke="'+c[0]+'" stroke-width=".36"')+line('M0 0L0-7',c[2],.5,.8);
  return seq(5,i=>g(tepal,'rotate('+(i*72+9)+')'))+circle(0,0,2.7,'#dfbe55','stroke="#9a813e" stroke-width=".35"')+circle(0,0,1.15,'#fff3b7');
 }
 if(id==='waxflower'){
  const pet=path('M0 1C-4-1-8-7-4-11Q0-13 5-11C9-7 4-1 0 1Z',fill,'stroke="'+c[0]+'" stroke-width=".42"')+line('M0 0Q-2-4-1-9',c[2],.55,.8);
  return seq(5,i=>g(pet,'rotate('+i*72+')'))+circle(0,0,3.5,c[0],'opacity=".82"')+seq(9,i=>{const a=i*2*Math.PI/9;return circle(q(2.8*Math.cos(a)),q(2.8*Math.sin(a)),.7,'#f0d58e');})+circle(0,0,1.3,'#a8b274');
 }
 if(id==='jasmine'){
  const lobe=path('M0 1C-3-3-3-8-1-13Q1-17 4-12Q6-5 0 1Z',fill,'stroke="'+c[0]+'" stroke-width=".36"')+line('M0 0Q1-6 1-12',c[2],.55,.88);
  return seq(5,i=>g(lobe,'rotate('+(i*72+14)+')'))+circle(0,0,1.9,'#e8cf7d','stroke="#a4a06c" stroke-width=".3"');
 }
 const count=id==='hydrangea'?4:5;
 return seq(count,i=>g(petal(id==='jasmine'?'point':'round',id==='hydrangea'?12:10,fill,c[0],c[2],i+17),'rotate('+(i*360/count+(id==='jasmine'?16:0))+') scale('+(id==='jasmine'?.58:1)+' 1)'))+circle(0,0,2.6,'#dfc68e','stroke="#8d8155" stroke-width=".45"')+seq(5,i=>circle(q(Math.cos(i*1.26)*1.8),q(Math.sin(i*1.26)*1.8),.46,'#f7e8be'));
}
// Individual organs of Phalaenopsis, mophead hydrangea and English lavender.
function mothOrchid(c,key){
 const ink=mix(c[0],'#49323c',.25),white=mix(c[2],'#fff5e9',.43),mid=c[1];
 const uid='orchid-'+key;
 let defs='<radialGradient id="'+uid+'" cx=".50" cy=".87" r=".86"><stop stop-color="'+c[0]+'"/><stop offset=".38" stop-color="'+mid+'"/><stop offset=".92" stop-color="'+white+'"/></radialGradient>';
 const parts=[
 ['M0 3C-12 -6 -19 -30 -11 -49C-5 -64 7 -65 14 -51C25 -32 13 -9 0 3Z','M0 -2Q-2 -29 3 -57M-2 -2Q-11 -22 -8 -43M2 -1Q11 -24 10 -43',0,0,1,1,0],
 ['M0 1C-10 -5 -32 -4 -48 7C-61 18 -60 35 -43 37C-20 38 -4 18 0 1Z','M0 2Q-25 16 -52 29M-2 3Q-27 9 -47 12M-4 4Q-21 24 -37 31',0,0,1,1,0],
 ['M0 1C10 -7 32 -6 48 6C61 18 58 35 41 37C20 38 4 18 0 1Z','M0 2Q25 16 51 27M2 2Q27 7 46 12M3 4Q23 25 36 32',0,0,1,1,0],
 ['M0 3C-18 10 -41 5 -53 -12C-66 -32 -48 -52 -28 -50C-10 -49 -3 -19 0 3Z','M-2 1Q-17 -15 -44 -36M-2 0Q-10 -24 -25 -44M-4 2Q-25 -4 -50 -18',0,0,1,1,0],
 ['M0 3C18 9 41 4 53 -13C64 -34 45 -51 26 -48C9 -46 2 -19 0 3Z','M2 1Q17 -15 43 -34M2 0Q9 -24 25 -42M4 2Q25 -4 50 -18',0,0,1,1,0]
 ];
 let a='';parts.forEach(([d,v],i)=>{const clip=uid+'-clip-'+i,face=uid+'-face-'+i;defs+='<clipPath id="'+clip+'"><path d="'+d+'"/></clipPath><radialGradient id="'+face+'" cx="'+[.49,.91,.08,.9,.1][i]+'" cy="'+[.95,.12,.12,.91,.91][i]+'" r=".96"><stop stop-color="'+c[0]+'"/><stop offset=".28" stop-color="'+mid+'"/><stop offset=".86" stop-color="'+white+'"/><stop offset="1" stop-color="'+mix(white,mid,.13)+'"/></radialGradient>';let veining='';for(let j=0;j<12;j++){const t=(j-5.5)/5.5,side=i===1||i===3?-1:1;veining+='M0 3Q'+q(side*(12+t*8))+' '+q(-8+t*10)+' '+q(side*(39+t*13))+' '+q(-26+t*24);}a+=path(d,'url(#'+face+')','stroke="'+ink+'" stroke-opacity=".45" stroke-width=".55"')+'<g clip-path="url(#'+clip+')">'+line(v,ink,.65,.35)+line(veining,ink,.32,.22)+line(d,white,.31,.42)+'</g>';});
 a+=path('M-6 -3C-18 -12 -26 -5 -23 5Q-19 12 -9 11C-16 20 -11 35 0 29C10 38 18 20 9 10Q21 13 25 4C28 -6 17 -13 6 -3Z',c[0],'stroke="'+ink+'" stroke-width=".7"')+path('M-9 9Q0 3 9 9L13 22Q8 32 0 23Q-9 32 -13 22Z',mid)+path('M-6 8Q0 1 6 8L8 15Q0 19 -8 15Z','#f5d682','stroke="#9d6e42" stroke-width=".55"')+path('M-5 1Q-8 -9 0 -11Q8 -9 5 1Q0 7 -5 1Z',white,'stroke="'+c[0]+'" stroke-width=".65"');
 for(let i=0;i<25;i++){const x=(rnd(i,2)-.5)*14,y=12+rnd(i,5)*9;a+=ellipse(q(x),q(y),.44+(i%3)*.12,.8+(i%2)*.25,ink,'transform="rotate(24 '+q(x)+' '+q(y)+')"');}
 return '<defs>'+defs+'</defs>'+g(a,'rotate(-8)');
}
function mophead(c,key){
 const uid='mophead-'+key,ink=mix(c[0],'#41444f',.25);let defs='',heads='',stems=greenStem('M0 54Q-2 30 2 1',2.7)+greenStem('M-1 43Q-11 40 -19 31',1.8)+greenStem('M-1 43Q12 39 22 30',1.8);
 stems+=g(leaf(50,18,'#476746','#a2ba82',true),'translate(-19 31) rotate(-86)')+g(leaf(46,17,'#4b7149','#b6c98c',true),'translate(22 30) rotate(78)');
 const spots=[[0,-51],[-19,-48],[19,-46],[-34,-36],[35,-31],[-47,-17],[46,-13],[-49,3],[48,8],[-37,22],[34,25],[-20,35],[3,40],[20,35],[-16,-28],[5,-32],[22,-17],[-32,-10],[-12,-8],[7,-12],[32,6],[-28,10],[-4,12],[18,15],[-12,26],[9,28],[1,0]];
 for(let i=0;i<spots.length;i++){const [x,y]=spots[i],r=Math.hypot(x,(y+8)*.95),t=.20+.60*(1-Math.min(1,r/63)),s=.74+rnd(i,5)*.26;stems+=greenStem('M2 1Q'+q(x*.32)+' '+q((y+1)*.43)+' '+x+' '+y,.85);const id=uid+'-'+i;
  defs+='<radialGradient id="'+id+'" cx=".48" cy=".85" r=".87"><stop stop-color="'+mix(c[0],c[2],.47)+'"/><stop offset=".48" stop-color="'+mix(c[1],c[2],t)+'"/><stop offset="1" stop-color="'+mix(c[1],c[0],.23+(1-t)*.28)+'"/></radialGradient>';
  const d=i%3===0?'M0 1C-5 -2 -10 -8 -8 -13Q-6 -19 -1 -17Q6 -20 10 -13C12 -7 5 -1 0 1Z':'M0 1C-6 -1 -10 -8 -9 -12Q-8 -17 -3 -18Q2 -20 6 -16Q13 -14 10 -8C7 -3 4 0 0 1Z';let fl='';for(let j=0;j<4;j++)fl+=g(path(d,'url(#'+id+')','stroke="'+ink+'" stroke-opacity=".42" stroke-width=".45"')+line('M0 0Q-4 -7 -4 -14M0 0Q3 -7 5 -14',ink,.35,.28)+line('M-6 -12Q-3 -17 1 -16Q6 -17 8 -12',c[2],.48,.62),'rotate('+q(j*90+(rnd(j+i,8)-.5)*12)+') scale('+q(.86+rnd(i+j,12)*.23)+' '+q(.86+rnd(i+j,13)*.23)+')');
  fl+=circle(0,0,2.35,mix(c[0],'#8b9466',.43))+seq(4,k=>{const a=k*Math.PI/2;return ellipse(q(Math.cos(a)*1.25),q(Math.sin(a)*1.25),.67,.55,'#e6dfac');})+circle(0,0,.55,c[0]);heads+=g(fl,'translate('+x+' '+y+') rotate('+q(i*137.5)+' ) scale('+q(s)+')');
 }
 return '<defs>'+defs+'</defs>'+stems+heads;
}
function lavenderSpecimen(c,fill){
 const ink=mix(c[0],'#4b394c',.25);let a=greenStem('M0 60L0 -68',2);
 for(let k=0;k<9;k++){const y=26-k*11.5,scale=1-k*.058;for(let j=0;j<6;j++){const angle=(j-2.5)*24+(k%2?10:-8),x=q((j-2.5)*3.5*scale),yy=q(y+(j===2||j===3?3:0));let b=path('M0 4Q-5 1 -4 -7Q-2 -12 0 -12Q4 -9 4 -4Q5 2 0 4Z',mix(c[0],'#75816a',.27),'stroke="'+ink+'" stroke-width=".42"')+line('M-2 2Q-3 -5 -1 -9M1 2Q3 -6 2 -9',c[2],.38,.42);
   if(k<7&&j!==0){b+=path('M-2 -6C-3 -10 -5 -13 -5 -17Q-8 -21 -3 -23Q0 -25 2 -21Q6 -24 7 -20Q10 -18 6 -15Q4 -11 2 -6Z',fill,'stroke="'+ink+'" stroke-width=".4"')+path('M-3 -21Q0 -19 2 -21Q7 -22 6 -18Q3 -15 0 -16Q-5 -17 -3 -21Z',c[2],'opacity=".75"')+line('M0 -8Q0 -15 -1 -19',c[0],.5,.7);}
   a+=greenStem('M0 '+q(y+2)+'L'+x+' '+yy,.7)+g(b,'translate('+x+' '+yy+') rotate('+angle+') scale('+q(scale*(.84+rnd(k*5+j,8)*.22))+')');
 }}return a;
}

function structuralSpray(id,c,fill,key){
 if(id==='queenAnne'){
  const floretId='umbel-floret-'+key;
  let a='<defs><g id="'+floretId+'">'+florets(id,c,fill)+'</g></defs>'+greenStem('M0 54L0 -3',2.1)+g(greenLeaf(29,3,true),'translate(0 43) rotate(-49)')+g(greenLeaf(24,2.5,true),'translate(0 33) rotate(52)')+seq(7,i=>g(greenLeaf(13,1.7),'translate(0 4) rotate('+(-75+i*25)+')'));
  for(let i=0;i<12;i++){const t=(i-5.5)/5.5,x=q(t*51),y=q(-24+Math.abs(t)*12);
   a+=line('M0 4Q'+q(x*.22)+' -9 '+x+' '+y,'#718659',.9);
   for(let j=0;j<5;j++){const angle=(j-2)*.65,xx=q(x+Math.sin(angle)*8),yy=q(y-9-Math.cos(angle)*3);a+=line('M'+x+' '+y+'Q'+xx+' '+y+' '+xx+' '+yy,'#83936a',.6)+g('<use href="#'+floretId+'"/>','translate('+xx+' '+yy+') rotate('+(i*19+j*31)+') scale(.29)');}
  }return a;
 }
 if(id==='hydrangea'){
  let a=greenStem('M0 54L0 -48',2.7);const pts=[[0,-35],[-25,-30],[24,-25],[-38,-9],[-13,-10],[11,-9],[37,-3],[-30,14],[-4,17],[24,18],[-12,36],[15,37],[1,-52]];
  for(const [x,y] of pts){a+=greenStem('M0 '+q(Math.min(48,y+19))+'Q'+q(x*.5)+' '+q(y+8)+' '+x+' '+y,1.15);}
  a+=greenStem('M0 42L-18 34',1.8)+greenStem('M0 42L23 30',1.8);
  a+=g(leaf(38,15,'#527349','#a9bd83',true),'translate(-18 34) rotate(-85)')+g(leaf(37,15,'#527349','#a9bd83',true),'translate(23 30) rotate(78)');
  return a+pts.map(([x,y],i)=>g(florets(id,c,fill),'translate('+x+' '+y+') rotate('+q(i*37)+') scale('+q(.98+rnd(i,3)*.25)+')')).join('');
 }
 // Separate inflorescence structures instead of a generic spray grid.
 if(id==='forgetMeNot'){
  let a=greenStem('M0 54Q-13 9 -7 -25Q-2 -49 18 -48Q34 -46 29 -29',2.1);
  const sprays=[[[-7,-25],[-22,-35],[-29,-48],[-17,-54]],[[-9,-4],[10,-12],[25,-20],[30,-34]],[[-5,19],[-23,10],[-36,-1],[-33,-16]]];
  for(const [i,pts] of sprays.entries()){const [x,y]=pts[0];a+=greenStem('M'+x+' '+y+pts.slice(1).map(([x,y])=>'L'+x+' '+y).join(''),1.05);
   for(let j=1;j<pts.length;j++){const [px,py]=pts[j];a+=g(florets(id,c,fill),'translate('+px+' '+py+') rotate('+(i*23+j*17)+') scale('+q(.98-j*.13)+')');if(j===2){const dx=q(px+(i%2?7:-7)),dy=q(py-5);a+=greenStem('M'+px+' '+py+'Q'+dx+' '+py+' '+dx+' '+dy,.7)+g(florets(id,c,fill),'translate('+dx+' '+dy+') scale(.63)');}}
   a+=g(greenLeaf(23-i*3,4.3),'translate('+x+' '+y+') rotate('+(i%2?55:-55)+')');
  }return '<g data-anatomy="myosotis-scorpioid">'+a+g(florets(id,c,fill),'translate(18 -48) scale(.78)')+g(florets(id,c,fill),'translate(29 -29) scale(.56)')+'</g>';
 }
 if(id==='waxflower'){
  let a=woodStem('M0 54Q-4 5 8 -57',2.2),heads='';
  const branches=[[-3,32,-37,-2],[-4,14,32,-18],[0,-7,-33,-41],[4,-25,37,-47],[8,-45,13,-61]];
  for(let i=0;i<branches.length;i++){const [x,y,tx,ty]=branches[i];a+=woodStem('M'+x+' '+y+'Q'+q((x+tx)*.48)+' '+q(y-11)+' '+tx+' '+ty,1.15);
   for(let j=1;j<=4;j++){const t=j/5,px=q(x+(tx-x)*t),py=q(y+(ty-y)*t);a+=g(greenLeaf(13-j*.6,1.65),'translate('+px+' '+py+') rotate('+(tx<0?-55:52)+')')+g(greenLeaf(11-j*.6,1.5),'translate('+px+' '+py+') rotate('+(tx<0?51:-53)+')');}
   const hx=q(tx*.84+6),hy=q(ty+13);a+=woodStem('M'+tx+' '+ty+'Q'+hx+' '+ty+' '+hx+' '+hy,.72);heads+=g(florets(id,c,fill),'translate('+tx+' '+ty+') rotate('+(i*29)+') scale(.92)')+g(florets(id,c,fill),'translate('+hx+' '+hy+') scale(.69)');
  }return '<g data-anatomy="waxflower-woody-spray">'+a+heads+'</g>';
 }
 let a=greenStem('M0 54L0 -58',2.2);
 const points=id==='waxflower'?[[-31,-43],[4,-49],[29,-35],[-39,-12],[-10,-18],[23,-4],[37,15],[-17,26],[-37,22]]:id==='jasmine'?[[-25,-38],[5,-49],[31,-32],[-37,-7],[-7,-17],[24,-5],[35,18],[-13,25],[-38,24]]:[[-24,-35],[5,-47],[31,-31],[-34,-4],[-7,-18],[21,-5],[35,18],[-14,22],[-40,22]];
 for(let i=0;i<points.length;i++){const [x,y]=points[i];a+=line('M0 '+q(y+23)+'Q'+q(x*.45)+' '+q(y+10)+' '+x+' '+y,'#71854e',1.2);
  if(id==='jasmine'||id==='waxflower'){const sy=q(y+23);a+=g(leaf(id==='waxflower'?22:20,id==='waxflower'?2.5:5,'#52764d','#9eb67b'),'translate(0 '+sy+') rotate('+(x<0?-55:50)+')');if(id==='jasmine'&&i%2===0){const hx=q(x*.8),hy=q(y-12);a+=greenStem('M'+x+' '+y+'Q'+hx+' '+(y-3)+' '+hx+' '+hy,.65)+g(florets(id,c,fill),'translate('+hx+' '+hy+') scale(.62)');}}
  if(id==='forgetMeNot'){a+=g(greenLeaf(19,4),'translate(0 '+q(y+23)+') rotate('+(x<0?60:-58)+')');const bx=q(x*.66),by=q(y+12);a+=greenStem('M0 '+q(y+23)+'L'+bx+' '+by,1)+g(petal('rolled',7,fill,c[0],c[2],i+5),'translate('+bx+' '+by+') rotate('+(x<0?-22:19)+') scale(.6 1)');}
  a+=g(florets(id,c,fill),'translate('+x+' '+y+') rotate('+(i*39)+') scale('+q(.77+rnd(i,9)*.23)+')');
 }return a;
}
// Anemone coronaria: overlapping sepals and dense dark central boss.
function anemoneSpecimen(c,fill){
 const ink=mix(c[0],'#41303d',.33),rim=mix(c[2],'#fff0db',.35);
 let a=seq(8,i=>{const angle=i*45+[-6,3,-2,5,-5,2,-3,4][i],r=52+[2,-1,4,0,-3,2,-2,1][i];
  return g(petal('round',r,fill,ink,rim,31+i)+path('M0 1Q-14 -8 -21 -26Q-10 -15 0 -14Q11 -15 18 -29Q15 -10 0 1Z',ink,'opacity=".24"')+line('M-3 -8Q-12 -29 -14 -41M2 -8Q8 -27 11 -43',rim,.65,.48)+path('M0 1Q-8 -12 -5 -31Q-2 -44 1 -49Q-1 -23 4 -11Z',rim,'opacity=".18"'),'rotate('+angle+') scale('+[1.05,1.12,.96,1.07,1.12,.99,1.04,.98][i]+' 1)');});
 a+=ellipse(0,1,18,15,'#4b394f','stroke="#332b39" stroke-width=".7"')+ellipse(-2,-2,12,10,'#68516c','opacity=".75"');
 let stems='',tips='';
 for(let i=0;i<83;i++){const t=i*2.39996,r=Math.sqrt((i+.5)/83),x=q(Math.cos(t)*r*17),y=q(Math.sin(t)*r*14);stems+='M'+x+' '+(y+1.6)+'q-.7 -2.1 .25 -3';tips+='M'+q(x-.65)+' '+q(y-1.3)+'q.8 -1.4 1.35 0q-.6 1.1 -1.35 0Z';}
 a+=line(stems,'#322c3b',.62,.95)+path(tips,'#b5a6bb','opacity=".83"')+ellipse(-1.5,-2,5.6,4.1,'#79647b','opacity=".50"')+seq(25,i=>{const t=i*Math.PI*2/25,x=q(Math.cos(t)*19),y=q(Math.sin(t)*16);return line('M'+q(x*.76)+' '+q(y*.76)+'L'+x+' '+y,'#a799b5',.64,.9)+ellipse(x,y,.9,.55,'#4a3c56');});
 return '<g data-anatomy="anemone-sepals-stamens">'+a+'</g>';
}
function sweetPeaArt(c,fill){
 const standard=path('M0 4C-16-5-40-20-36-40Q-32-53-19-47Q-11-55-2-49Q9-58 20-48Q36-52 40-36C42-18 20-6 0 4Z',fill,'stroke="'+c[0]+'" stroke-width=".7"')+path('M0 3Q-18-11-25-34Q-28-43-19-47Q-8-26 0 3Z',c[2],'opacity=".6"')+line('M0 0Q-16-21-20-40M0 0Q0-24 4-44M0 0Q19-22 27-38',c[2],.8,.8);
 const wing=path('M0-3C-16-12-30-7-32 5Q-37 20-21 25Q-9 25 0-3Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+line('M-2 0Q-16-1-27 9M-4 1Q-14 8-22 18',c[2],.9,.85);
 const main=standard+g(wing,'translate(-2 0) rotate(-15) scale(1.04 .92)')+g(wing,'translate(2 0) rotate(17) scale(-.88 .98)')+path('M-15 5Q-2-7 14 4Q20 15 3 28Q-13 22-15 5Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+path('M-8 6Q-4 1 3 5Q14 8 9 17Q0 23-8 6Z',c[2],'opacity=".5"')+line('M-12 7Q0 20 11 8',c[0],.65,.6);
 const stem=greenStem('M0 58L0 33',2.4)+greenStem('M0 49Q-20 47 -31 25',1.35)+greenStem('M0 44Q23 42 34 15',1.4)+line('M0 50Q-14 42 -22 50C-34 63 -11 65 -15 54','#81985b',1.2);
 return stem+g(greenLeaf(22,5),'translate(0 49) rotate(55)')+g(greenLeaf(19,4),'translate(0 49) rotate(-58)')+line('M0 44Q17 36 25 45C32 55 18 57 20 48Q21 43 25 46','#82945d',.9,.9)+g(petal('rolled',20,fill,c[0],c[2],5),'translate(-31 25) rotate(-37) scale(.72 1)')+g(petal('ruffle',16,fill,c[0],c[2],15),'translate(34 15) rotate(36) scale(.7 1)')+main;
}
function snowdropArt(c,fill){
 let a=greenStem('M-10 57C-16 22 -20 -24 7 -47Q36 -56 40 -25',2.6);
 a+=g(leaf(66,5,'#67854c','#aabd85'),'translate(-10 57) rotate(-22)')+g(leaf(54,4,'#66844b','#aabd85'),'translate(-10 57) rotate(29)');
 a+=g(path('M-11 0Q0 -8 12 0L6 9H-5Z','#64874e')+seq(3,i=>g(path('M0 0C-7 8-11 18-7 29Q-4 35 0 37Q7 33 10 23C12 12 5 3 0 0Z',fill,'stroke="'+c[0]+'" stroke-width=".55"')+line('M0 4Q-4 21 0 33',c[2],.65,.85),'rotate('+[-24,0,23][i]+') scale(.76 '+(i===1?1:.9)+')'))+path('M-8 6Q0 1 8 6L8 23Q0 30 -8 23Z',fill,'stroke="'+c[0]+'" stroke-width=".7"')+path('M-5 20Q0 13 5 20L4 24H-4Z','#6d9a5c'),'translate(40 -25) rotate(14)');
 return a;
}
function pincushionArt(id,c,fill){
 let a='';const r=id==='craspedia'?30:34;
 if(id==='astrantia'){
  const bract=path('M0 4C-4-13-10-34-4-47L0-54Q8-42 9-28Q5-10 0 4Z',fill,'stroke="'+c[0]+'" stroke-width=".48"')+line('M0 1Q-2-25 0-48',c[2],.8,.85);
  a+=seq(19,i=>g(bract,'rotate('+q(i*360/19+Math.sin(i)*5)+') scale('+q(.9+.11*Math.sin(i*3))+')'));
  a+=ellipse(0,0,25,22,c[0],'stroke="'+c[0]+'" stroke-width=".6"');
  for(let i=0;i<78;i++){const t=i*2.39996,R=23*Math.sqrt((i+.5)/78),x=q(Math.cos(t)*R),y=q(Math.sin(t)*R*.85),h=3+(1-R/25)*5;a+=line('M'+x+' '+y+'q-1 -2 -.5 '+q(-h),c[1],.8,.95)+g(seq(5,j=>g(ellipse(0,-1.25,.85,1.25,c[2],'stroke="'+c[0]+'" stroke-width=".15"'),'rotate('+j*72+')')),'translate('+q(x-.5)+' '+q(y-h)+')')+circle(q(x-.5),q(y-h),.65,c[0]);}
  return '<g data-anatomy="astrantia-bracts-compound-umbel">'+a+'</g>';
 }
 if(id==='scabiosa'){
  const floret=path('M0 2Q-8-4-9-17Q-18-23-12-29Q-10-35-5-30Q0-37 5-31Q11-35 13-29Q20-23 10-16Q8-3 0 2Z',fill,'stroke="'+c[0]+'" stroke-width=".45"')+line('M0-1Q-4-15-7-25M0-1Q5-15 9-25',c[2],.65,.7);
  a+=seq(14,i=>g(floret,'rotate('+q(i*360/14)+') translate(0 -15) scale('+q(.86+.13*Math.sin(i*4))+')'));
  a+=ellipse(0,0,29,25,c[0],'stroke="'+c[0]+'" stroke-width=".6"');
  for(let i=0;i<87;i++){const t=i*2.39996,R=27*Math.sqrt((i+.5)/87),x=q(Math.cos(t)*R),y=q(Math.sin(t)*R*.88);a+=g(seq(4,j=>g(ellipse(0,-1.8,1.3,2.2,i%3?c[1]:c[2],'stroke="'+c[0]+'" stroke-width=".19"'),'rotate('+j*90+')'))+line('M0 0Q-2-3 0-5',c[2],.7,.95)+circle(0,-5,.85,c[2]),'translate('+x+' '+y+') rotate('+i*11+')');}
  return '<g data-anatomy="scabiosa-pincushion-florets">'+a+'</g>';
 }
 a+=circle(0,0,r,fill,'stroke="'+c[0]+'" stroke-width=".8"');
 if(id==='craspedia')a+=seq(75,i=>{const rr=Math.sqrt((i+.5)/75)*28,t=i*2.399,x=q(rr*Math.cos(t)),y=q(rr*Math.sin(t));return circle(x,y,2.5,fill,'stroke="'+c[0]+'" stroke-opacity=".55" stroke-width=".45"')+circle(x-.55,y-.8,.72,c[2]);});
 const count=id==='craspedia'?140:105;
 for(let i=0;i<count;i++){const theta=i*2.399,radius=Math.sqrt(i/count)*r,x=q(Math.cos(theta)*radius),y=q(Math.sin(theta)*radius);a+=line('M'+x+' '+y+'q-1.2 -2.4 -.4 -4',c[0],.68,.64)+circle(q(x-.4),q(y-4),id==='craspedia'?1.3:1.08,c[2],'stroke="'+c[0]+'" stroke-width=".28"');}
 return a;
}

// Contour-following ink for broad forms, metallic accessories and fabric.
function surfaceFinish(markup,key,c,category,family){
 let index=0;const ink=mix(c[0],'#352d28',.25),light=mix(c[2],'#f4e2b9',.22);
 return markup.replace(/<(path|ellipse|circle|rect)\b[^>]*\/>/g,(tag,shape)=>{
  if(!tag.includes('fill="url(#floral-'+key+')"'))return tag;
  const get=name=>tag.match(new RegExp('\\b'+name+'="([^"]+)"'))?.[1];
  // Only selected broad surfaces: the engraved petals already carry their own linework.
  if(shape==='path'&&get('d')?.startsWith('M0 ')&&tag.includes('stroke-opacity=".72"'))return tag;
  let x=0,y=0,w=62,h=72;
  if(shape==='ellipse'||shape==='circle'){x=Number(get('cx')??0);y=Number(get('cy')??0);w=Number(get('rx')??get('r')??0);h=Number(get('ry')??get('r')??0);if(Math.min(w,h)<3)return tag;}
  if(shape==='rect'){w=Number(get('width'))/2;h=Number(get('height'))/2;x=Number(get('x'))+w;y=Number(get('y'))+h;}
  const id='ink-'+key+'-'+index++,transform=get('transform');
  const geometry=tag.replace(/\s(?:fill|stroke(?:-[a-z-]+)?|opacity|transform)="[^"]*"/g,'');
  let shade='',shine='',grain='';
  const count=Math.min(22,Math.max(7,Math.round(h*.85)));
  for(let i=0;i<count;i++){
   const t=(i+.6)/count*2-1,xx=x+t*w*.93, bend=w*.12*Math.sin(i*.61), yy=y-h*.92;
   if(category==='Accessories'&&['tag','letter','card','tissue','chocolate'].includes(family)){
    const row=y+t*h*.91;shade+='M'+q(x-w)+' '+q(row)+'Q'+q(x)+' '+q(row+h*.03)+' '+q(x+w)+' '+q(row+h*.01);
   }else{
    shade+='M'+q(xx-w*.07)+' '+q(y+h*.95)+'C'+q(xx+bend)+' '+q(y+h*.35)+' '+q(xx-bend*.4)+' '+q(y-h*.45)+' '+q(xx+w*.04)+' '+q(yy);
    if(i%3===0)shine+='M'+q(xx+w*.045)+' '+q(y+h*.73)+'Q'+q(xx+bend*.6)+' '+q(y)+' '+q(xx+w*.065)+' '+q(y-h*.72);
   }
  }
  if(category==='Accessories'&&family==='teddy'){for(let i=0;i<54;i++){const a=i*2.399,r=Math.sqrt((i+.5)/54),xx=x+Math.cos(a)*w*r*.89,yy=y+Math.sin(a)*h*r*.9;grain+='M'+q(xx)+' '+q(yy)+'q-.5 -1.3 .6 -2.1';}}
  else if(category==='Accessories'||family==='anthurium'||family==='calla'||family==='monstera'){for(let i=0;i<35;i++){const a=i*2.399,r=Math.sqrt((i+.5)/35),xx=x+Math.cos(a)*w*r,yy=y+Math.sin(a)*h*r;grain+='M'+q(xx)+' '+q(yy)+'l.35 -.28';}}
  const clip='<defs><clipPath id="'+id+'">'+geometry+'</clipPath></defs>';
  const texture='<g clip-path="url(#'+id+')" pointer-events="none">'+line(shade,ink,.45,category==='Accessories'?.20:.24)+line(shine,light,.48,.42)+line(grain,ink,.62,.26)+'</g>';
  return tag+clip+(transform?g(texture,transform):texture);
 });
}

// Every new artwork has a real, visible local support terminating at the
// same coordinate used by the editor's world-space stalk. Keep flower heads
// centered so previously saved arrangements retain their placement.
const ATTACH_Y=76;
const greenStem=(d,w=3.1)=>line(d,'#405b37',w)+line(d,'#839b59',w*.49,.94);
const woodStem=(d,w=2.8)=>line(d,'#69563d',w)+line(d,'#b49c70',w*.42,.92);
const wireStem=(d,w=2)=>line(d,'#71694f',w)+line(d,'#d9c9a1',w*.42,.95);
const greenLeaf=(len,w,serrated=false,form='lance')=>leaf(len,w,'#617b49','#bac68e',serrated,form);
// Individual morphology for the remaining flower sheets. All coordinates
// are local to the bloom; support meets the actual receptacle or rachis.
function lateSpike(id,c,fill,key){
 const specs={snapdragon:[10,21,18,'snap'],delphinium:[9,23,16,'delph'],gladiolus:[7,28,22,'glad'],foxglove:[9,25,19,'fox'],stock:[10,17,14,'stock'],yellowFreesia:[6,24,17,'freesia'],driedLavender:[12,10,9,'dry']};
 const [n,width,sz,form]=specs[id];
 const points=Array.from({length:n},(_,i)=>{const t=i/(n-1);return [q(form==='freesia'?35*t*t:form==='fox'?12*Math.sin(t*2.7):7*Math.sin(t*2.7)),q(48-111*t)];});
 let spine='M0 60';for(const [x,y] of points)spine+='L'+x+' '+y;
 let support=greenStem(spine,2.7),flowers='';
 const symbol='spike-floret-'+key;
 let art='';
 if(form==='fox'){
  art=path('M-7 -14Q0 -19 8 -13C9 -5 14 1 15 10Q9 17 0 12Q-9 17 -15 10C-14 1 -9 -5 -7 -14Z',fill,'stroke="'+c[0]+'" stroke-width=".8"')+ellipse(0,10,12,4,c[0])+path('M-10 8Q0 2 10 8Q8 12 0 12Q-8 12 -10 8Z',c[2])+seq(9,i=>circle(-8+i%5*4,5+Math.floor(i/5)*3,.75,c[0]))+line('M-5 -11Q-8 -2 -9 6M3 -12Q6 -3 8 5',c[2],.8,.8);
 }else if(form==='snap'){
  art=path('M0 5C-7-3-15-6-15-16Q-15-25-6-25Q2-25 6-20Q14-25 17-15Q19-7 8-1L3 5Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+path('M-11-9Q-2-17 10-11Q17-5 8 2Q0 7-8 1Z',c[2],'stroke="'+c[0]+'" stroke-width=".45"')+path('M-7-10Q0-15 7-10Q2-5-3-6Z',c[0],'opacity=".72"')+line('M-11-16Q0-23 12-15',c[2],.9,.85);
 }else if(form==='delph'){
  art=seq(5,i=>g(petal('point',17,fill,c[0],c[2],i+5),'rotate('+i*72+') scale(.62 1)'))+g(petal('point',19,fill,c[0],c[2],19),'rotate(-60) scale(.28 1)')+seq(3,i=>ellipse(-4+i*4,0,2.3,3.4,c[2]))+circle(0,1,2,'#d6be7c');
 }else if(form==='freesia'){
  art=path('M0 7C-3 0-9-7-15-13Q-21-23-12-26Q-7-31 0-25Q7-31 15-25Q22-19 16-12C8-7 4 0 0 7Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+path('M-16-18Q-18-25-9-25Q-3-29 1-21Q9-27 15-21Q20-14 9-11Q0-7-9-12Z',c[2],'stroke="'+c[0]+'" stroke-width=".38"')+path('M-5-12Q0-20 6-13Q2-5-5-12Z','#e9b354')+line('M0 3Q0-8-3-17M0-8L5-17','#f7e7af',.85);
 }else if(form==='glad'){
  const pet=path('M0 1C-7-2-14-12-12-20Q-6-28 0-22Q7-28 12-21C18-11 8-2 0 1Z',fill,'stroke="'+c[0]+'" stroke-width=".5"')+line('M0-1Q-3-10 0-20',c[2],.65,.85);
  art=seq(3,i=>g(pet,'rotate('+(i*120+9)+') scale(.97 1.05)'))+seq(3,i=>g(pet,'rotate('+(i*120+69)+') scale(.8 .86)'))+path('M-7 0Q-9-9 0-12Q9-9 7 0Q0 8-7 0Z',c[2])+line('M0 4Q2-5 4-8M0 4Q-3-3-5-7','#b68a42',.8,.9);
 }else if(form==='stock'){
  art=seq(4,i=>g(petal('ruffle',15,fill,c[0],c[2],i+17),'rotate('+i*90+') scale(.95 1)'))+seq(4,i=>g(petal('rolled',7,fill,c[0],c[2],i+2),'rotate('+(i*90+35)+')'))+circle(0,0,1.6,'#d2b574');
 }else{
  art=seq(5,j=>g(path('M0 4Q-4 1-4-4Q-3-11 0-11Q5-8 4-3Q5 2 0 4Z',fill,'stroke="'+c[0]+'" stroke-width=".42"')+line('M0 2L0-8',c[2],.52,.7),'translate('+(j%2?2:-2)+' '+(-Math.floor(j/2)*3)+') rotate('+(j%2?-28:28)+') scale(.76)'))+path('M-5 3Q0-2 5 3L0 7Z','#8c8866','stroke="'+c[0]+'" stroke-width=".35"');
 }
 for(let i=0;i<n;i++){
  const [x,y]=points[i],t=i/(n-1),scale=q((1-.53*t)*(form==='dry'?.8:sz/18));
  const sides=form==='freesia'||form==='fox'?[1]:form==='glad'?[i%2?1:-1]:[-1,1];
  for(const side of sides){const dx=q(x+side*width*(1-.58*t)),dy=q(y-7-(side===1?3:0));
   support+=greenStem('M'+x+' '+y+'Q'+q((x+dx)/2)+' '+q(y+1)+' '+dx+' '+dy,1.45)+
    g(greenLeaf(form==='glad'?29:form==='dry'?13:16,form==='glad'?3:2.8),'translate('+x+' '+y+') rotate('+(side*-57)+')');
   flowers+=g('<use href="#'+symbol+'"/>','translate('+dx+' '+dy+') rotate('+(form==='fox'?side*12:form==='freesia'?-37+12*t:side*-22)+') scale('+scale+')');
  }
 }
 return '<defs><g id="'+symbol+'">'+art+'</g></defs>'+support+flowers;
}
function connectedBell(c,fill){
 const nodes=[[-8,60],[-8,37],[-5,12],[4,-12],[18,-36],[32,-53]];
 let d='M-8 60';for(const [x,y] of nodes.slice(1))d+='L'+x+' '+y;
 let support=greenStem(d,2.6),heads='';
 support+=g(greenLeaf(72,9),'translate(-8 60) rotate(-29)')+g(greenLeaf(61,7),'translate(-8 60) rotate(26)');
 for(let i=1;i<nodes.length;i++){const [x,y]=nodes[i],xx=x+15,yy=y+6,sc=q(1-i*.09);
  support+=greenStem('M'+x+' '+y+'Q'+(x+12)+' '+(y-10)+' '+xx+' '+yy,1.35);
  heads+=g(path('M0 0Q-5 0 -6 5Q-17 11 -12 24Q-7 22 -4 25Q0 21 4 25Q7 22 12 24Q17 11 6 5Q5 0 0 0Z',fill,'stroke="'+c[0]+'" stroke-width=".8"')+line('M-5 6Q-10 13 -8 20M3 5Q9 12 8 20',c[2],.8,.9)+ellipse(0,22,9,2.5,c[1]),'translate('+xx+' '+yy+') scale('+sc+')');
 }return support+heads;
}
// A lotus in three-quarter view: backs, seed receptacle and overlapping foreground tepals.
function lotusProfile(c,fill,stage){
 const ink=mix(c[0],'#594042',.25),rim=mix(c[2],'#fff5e6',.45);
 const pieces=[
 ['M-3 22C-26 5 -45 -26 -34 -51Q-13 -45 2 -10Q-1 8 -3 22Z',.38],
 ['M-2 22C-15 -5 -14 -45 1 -64Q19 -45 17 -17Q13 5 -2 22Z',.22],
 ['M6 23C17 -7 21 -39 40 -49Q48 -25 31 1Q19 16 6 23Z',.28],
 ['M-7 26C-36 20 -58 -2 -61 -32Q-30 -30 -17 -9Q-6 9 -7 26Z',.42],
 ['M7 26C38 20 59 -2 61 -31Q35 -28 19 -9Q7 10 7 26Z',.30],
 ['M-5 30C-41 28 -62 12 -65 -13Q-38 -14 -20 3Q-4 15 -5 30Z',.17],
 ['M4 30C34 29 60 12 65 -11Q42 -15 20 4Q3 15 4 30Z',.21],
 ['M-1 34C-25 29 -44 12 -43 -10Q-24 -5 -9 6Q1 20 -1 34Z',.10],
 ['M1 34C25 29 45 12 45 -9Q24 -6 10 7Q0 20 1 34Z',.12]
 ];
 let out='';const pet=(d,t)=>path(d,fill,'stroke="'+ink+'" stroke-width=".55"')+path(d,mix(c[0],c[1],.35),'opacity="'+t+'"')+line(d,rim,.28,.35);
 for(let i=0;i<5;i++)out+=pet(...pieces[i]);
 out+=line('M-3 20Q-21 -13 -33 -45M0 18Q1 -22 1 -59M7 20Q29 -14 39 -43M-8 24Q-34 1 -56 -26M7 24Q34 1 55 -25',rim,1.1,.78);
 out+=path('M-15 1Q-20 -13 -12 -20Q3 -29 16 -20Q24 -14 16 1Q1 10 -15 1Z','#b8a85a','stroke="#857b43" stroke-width=".8"')+ellipse(1,-17,17,8,'#d8c77a','stroke="#9a884d" stroke-width=".65"');
 for(let i=0;i<16;i++){const r=Math.sqrt((i+.5)/16),x=q(Math.cos(i*2.399)*r*13+1),y=q(-17+Math.sin(i*2.399)*r*5);out+=ellipse(x,y,1.65,1.12,'#b49f55','stroke="#9a884d" stroke-width=".28"')+ellipse(x,y-.15,1.14,.73,'#71653b')+circle(x-.4,y-.4,.37,'#e8d999');}
 for(let i=0;i<29;i++){const x=-25+i*1.8,y=q(-2-7*Math.sin(i/28*Math.PI));out+=line('M'+q(x*.64)+' 13Q'+x+' 4 '+x+' '+y,'#c0a650',.65,.92)+ellipse(x,y,1.2,2.2,'#e4c76a','stroke="#a18a47" stroke-width=".32"');}
 for(let i=5;i<pieces.length;i++)out+=pet(...pieces[i]);
 out+=pet('M0 39C-16 33 -32 15 -26 -7Q-10 -4 0 10Q14 -4 28 -7C30 14 15 35 0 39Z',.04);
 out+=line('M0 36Q-20 17 -24 -3M0 36Q18 18 25 -3M-1 33Q-13 20 -13 9M1 33Q12 19 14 9M-4 29Q-34 17 -59 -9M4 29Q32 18 59 -7',rim,1.05,.8)+line('M0 37Q-3 23 -1 13M-5 29Q-22 16 -37 -6M7 28Q24 15 37 -6M-4 32Q-11 23 -17 5M4 32Q11 24 18 5M-9 24Q-32 12 -49 -10M9 24Q33 12 49 -8',ink,.38,.36);
 return stage==='half'?g(out,'scale(.78 1)'):out;
}
// King protea: a deep cup of narrow bracts around a raised, densely packed floret dome.
function proteaProfile(c,fill){
 const ink=mix(c[0],'#60443c',.28),rim=mix(c[2],'#fff0d3',.4);
 const bract=(x,y,angle,sx,sy,i)=>g(path('M0 4C-9 -6 -13 -20 -7 -39Q-3 -50 0 -58Q7 -45 10 -34C15 -15 8 -2 0 4Z',fill,'stroke="'+ink+'" stroke-width=".68"')+path('M0 4Q-8 -18 0 -58Q5 -21 0 4Z',mix(c[0],c[1],.32),'opacity=".38"')+path('M0 -58Q13 -39 10 -26Q7 -36 0 -58Z',rim,'opacity=".45"')+line('M0 2Q-3 -24 0 -55M-2 -5Q-8 -23 -4 -39M3 -5Q9 -23 5 -40',rim,.65,.67)+line('M0 -55Q4 -46 6 -39',ink,.65,.7),'translate('+x+' '+y+') rotate('+angle+') scale('+sx+' '+sy+')');
 let a='';for(let i=0;i<11;i++)a+=bract(q((i-5)*3),24,-72+i*14.2,.85+(i%3)*.07,1.03+(i%2)*.06,i);
 a+=path('M-30 9C-37 -19 -22 -38 -2 -41C20 -43 37 -22 31 9Q2 31 -30 9Z','#bba487','stroke="#876b55" stroke-width=".9"')+path('M-28 8Q-30 -29 -2 -39Q20 -40 30 -18Q9 -32 -9 -21Q-23 -10 -28 8Z','#d9c3a0','opacity=".63"');
 for(let i=0;i<180;i++){const t=i*2.399,r=Math.sqrt((i+.5)/180),x=q(Math.cos(t)*r*28),y=q(-11+Math.sin(t)*r*25),h=4+rnd(i,23)*5,dx=q(x*.10);a+=line('M'+x+' '+y+'q'+q(dx*.5)+' -3 '+dx+' '+q(-h),'#8a6d54',.56,.75)+ellipse(q(x+dx),q(y-h),.84,1.58,i%4?'#e6d0a5':'#f6e6ca')+line('M'+q(x+dx-.24)+' '+q(y-h+1)+'l.3 -2','#fff0d1',.29,.7);}
 for(let i=0;i<7;i++){const x=(i-3)*8;a+=bract(x,35,-52+i*17,.84,.66+(i%2)*.06,20+i);}
 return a;
}

function exoticArt(id,c,fill){
 if(id==='protea')return proteaProfile(c,fill);
 if(id==='birdParadise'){
  const spathe='M-56 12C-32 1 5 3 43 3L59-3Q38 22 8 29Q-22 32-56 12Z';
  const orange=path('M0 4C-6-10-8-35-4-52Q0-60 3-54Q12-37 7-17L4 5Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+path('M0 3Q-3-25 0-53Q4-38 4-16Z',c[2],'opacity=".66"')+line('M0 2L0-48',c[0],.65,.65);
  return path(spathe,'#4e6f44','stroke="#374e36" stroke-width="1"')+g(orange,'translate(-21 11) rotate(-31) scale(1.12 1.04)')+g(orange,'translate(-3 12) rotate(-5) scale(.96 .99)')+g(orange,'translate(15 10) rotate(24) scale(.83 .82)')+path('M-5 12Q12-11 22-34Q26-40 31-33L39-19Q31-3 12 14Z','#475da4','stroke="#344680" stroke-width=".75"')+path('M8 12Q26-9 41-14L60-9L39 1 20 18Z','#526db4','stroke="#344680" stroke-width=".7"')+line('M12 11Q27-9 32-29M19 14Q35-3 52-8','#a9bade',1,.85)+path('M-56 12Q0 16 59-3Q38 22 8 29Q-22 32-56 12Z','#718c50','stroke="#465f3a" stroke-width=".7"')+line('M-51 12Q3 17 53 0','#b8c990',1.2,.85)+line('M-32 18Q5 28 35 15','#3f5938',.85,.8);
 }
 if(id==='calla'){
  return path('M-4 48C-23 22 -51 -10 -45 -38Q-37 -59 -14 -52Q12 -67 33 -51C60 -35 43 -8 20 4Q-2 19 -4 48Z',fill,'stroke="'+c[0]+'" stroke-width="1.1"')+path('M-4 48Q-13 10 33 -51Q24 -12 8 18Z',c[1],'stroke="'+c[0]+'" stroke-width=".6"')+path('M-4 27Q-4 0 5 -26Q10 -32 15 -26Q16 -8 5 29Z','#e0bd56','stroke="#aa853e" stroke-width=".8"')+seq(24,i=>circle(q(6+Math.sin(i*2.4)*2.5),q(-23+i*1.9),.7,i%2?'#a5843f':'#fff0a8'))+line('M-44 -37Q-20 -57 33 -51M-4 45Q-29 0 -25 -32',c[2],1.5,.85);
 }
 if(id==='anthurium'){
  let a=cup('anthurium',c,fill),v='';
  for(let i=0;i<10;i++){const y=-17+i*6,w=44-i*2.8;v+='M0 '+y+'Q'+q(-w*.47)+' '+q(y-5)+' '+q(-w)+' '+q(y-12)+'M0 '+y+'Q'+q(w*.5)+' '+q(y-5)+' '+q(w)+' '+q(y-12);}
  return a+line(v,c[2],.68,.5);
 }
 if(id==='protea'){
  let a=seq(16,i=>g(petal('point',54,fill,c[0],c[2],i+9),'rotate('+i*22.5+') scale(.66 1)'))+seq(12,i=>g(petal('point',38,fill,c[0],c[2],i+32),'rotate('+(i*30+14)+') scale(.58 1)'))+ellipse(0,0,25,27,'#cdb58d','stroke="#9c7e5d" stroke-width="1"');
  return a+seq(115,i=>{const r=Math.sqrt((i+.5)/115)*23,t=i*2.399,x=q(r*Math.cos(t)),y=q(r*Math.sin(t));return line('M'+x+' '+y+'q-2 -4 -.5 -8','#8e705d',.85,.8)+ellipse(q(x-.5),y-8,.85,1.8,'#f3dfb7');});
 }
 if(id==='magnolia'){
  const tepal=path('M0 6C-17 0-29-13-26-34Q-24-48-10-48Q6-55 19-44C39-27 25-9 0 6Z',fill,'stroke="'+c[0]+'" stroke-width=".65"')+path('M0 5Q-18-11-18-32Q-17-42-10-48Q-9-23 0 5Z',c[2],'opacity=".55"')+line('M0 3Q-6-22-10-43M0 3Q12-17 19-36',c[0],.55,.56);
  return g(tepal,'translate(0 -6) rotate(-5) scale(.94 1.04)')+g(tepal,'translate(-9 -2) rotate(-62) scale(1.05 .98)')+g(tepal,'translate(10 -1) rotate(53) scale(.94 1.01)')+g(tepal,'translate(-12 4) rotate(-110) scale(.91 .96)')+g(tepal,'translate(12 4) rotate(106) scale(.9 .98)')+g(tepal,'translate(-6 8) rotate(-155) scale(.85 .68)')+g(tepal,'translate(6 8) rotate(151) scale(.85 .66)')+ellipse(0,-2,7.5,13,'#b8a477','stroke="#99875d" stroke-width=".5"')+seq(26,i=>{const x=q(Math.sin(i*2.4)*5.8),y=q(-13+i*.87);return ellipse(x,y,1.2,1.65,'#e6d6a4','stroke="#ac9364" stroke-width=".23"');})+g(tepal,'translate(0 12) rotate(180) scale(.66 .51)');
 }
 if(id==='hibiscus'){
  return seq(5,i=>g(petal('ruffle',54,fill,c[0],c[2],i+11),'rotate('+(i*72+(i%2?4:-3))+') scale(1.22 .98)'))+circle(0,0,12,c[0],'opacity=".8"')+line('M0 0Q12 -18 27 -39','#ae6b46',5)+line('M0 0Q12 -18 27 -39','#f3d081',2.8)+seq(14,i=>{const x=9+i*1.2,y=-15-i*1.45;return line('M'+x+' '+y+'l'+(i%2?4:-4)+' -3','#d9a14c',.8)+circle(x+(i%2?4:-4),y-3,1.8,'#edbe61');})+seq(5,i=>circle(q(27+Math.cos(i*1.257)*4),q(-39+Math.sin(i*1.257)*4),2.1,'#b54b50'));
 }
 return null;
}

function mountedFlower(id,a,art,stage){
 const f=a.family;
 // Single-head blooms have a receptacle behind the petals. Their lower
 // stalk is deliberately exposed for visual continuity at any rotation.
 const existing={
  tulip:[0,48],sweetPea:[0,58],snowdrop:[-10,57],lilyValley:[-8,60],
  queenAnne:[0,54],goldenrod:[0,54],cherryBlossom:[-20,54],
  jasmine:[0,54],forgetMeNot:[0,54],waxflower:[0,54],chamomile:[0,54],hydrangea:[0,54]
 };
 const embedded=(stage==='bud'&&id!=='tulip')?null:existing[id]??(f.startsWith('spike')||f==='foxglove'?[0,60]:null);
 const x=embedded?.[0]??(f==='calla'?-4:0),y=embedded?.[1]??(f==='anthurium'?47:f==='calla'?47:f==='bird'?28:stage==='bud'?41:stage==='half'?22:25);
 const d='M0 '+ATTACH_Y+'Q'+q(x*.45)+' '+q((y+ATTACH_Y)/2)+' '+x+' '+y;
 let support=(id==='cherryBlossom'?woodStem(d):greenStem(d));
 if(id==='tulip')support+=g(greenLeaf(51,8,false,'strap'),'translate(0 67) rotate(-27)')+g(greenLeaf(38,6,false,'strap'),'translate(0 58) rotate(34)');
 if(id==='lavender'||id==='driedLavender')support+=g(greenLeaf(35,2.6,false,'strap'),'translate(0 69) rotate(-40)')+g(greenLeaf(31,2.3,false,'strap'),'translate(0 63) rotate(42)');
 if(id==='gladiolus'||id==='yellowFreesia')support+=g(greenLeaf(52,4.5,false,'strap'),'translate(0 70) rotate(-23)')+g(greenLeaf(43,3.8,false,'strap'),'translate(0 64) rotate(27)');
 if(!embedded&&id!=='orchid'){
  // Broad leaves and small sepals are behind the head, not painted over it.
  const yy=stage==='half'?28:stage==='bud'?37:Math.max(40,y-3);
  const profile={lotus:[32,12,43],gardenia:[30,12,49],camellia:[34,11,55],hibiscus:[34,10,55],magnolia:[36,9,41],cosmos:[29,3,65],zinnia:[28,9,49],marigold:[29,5,64],pomDahlia:[31,8,48],scabiosa:[31,4,60],calla:[42,8,26],protea:[35,7,38],anthurium:[30,9,33],birdParadise:[45,6,24],astrantia:[28,5,55],strawflower:[26,4,48],driedRose:[26,8,45],craspedia:[34,3,28]}[id]??[28,6,53];
  const form=['marigold','scabiosa','astrantia'].includes(id)?'lobed':['camellia','hibiscus','driedRose','zinnia'].includes(id)?'serrate':['lotus','gardenia','magnolia','anthurium'].includes(id)?'ovate':['calla','birdParadise','craspedia','cosmos'].includes(id)?'strap':'lance';
  support+=g(greenLeaf(profile[0],profile[1],false,form),'translate(0 66) rotate('+(-profile[2])+')')+
   g(greenLeaf(profile[0]*.84,profile[1]*.83,false,form),'translate(0 59) rotate('+(profile[2]+8)+')')+
   g(greenLeaf(24,5),'translate(0 '+yy+') rotate(-49)')+
   g(greenLeaf(22,5),'translate(0 '+yy+') rotate(47)');
  support+=path('M-9 '+(yy-8)+'Q-4 '+(yy+5)+' 0 '+(yy+7)+'Q4 '+(yy+5)+' 9 '+(yy-8)+'L0 '+(yy-2)+'Z','#657c42','stroke="#455c35" stroke-width=".65"');
 }
 return '<g data-attachment="botanical" data-joint="0 76" data-local-support="">'+support+'</g>'+art;
}
// Palmate leaves and split tropical blades require different vein topology.
function ivyBlade(c,fill){
 const d='M0 0C-8 -1 -19 -5 -29 -17Q-22 -17 -15 -20Q-24 -27 -23 -39Q-12 -37 -7 -31Q-6 -44 0 -52Q9 -42 11 -30Q18 -38 27 -37Q25 -25 16 -19Q24 -20 30 -16C20 -6 7 -1 0 0Z';
 const veins=[[0,-49],[-21,-35],[23,-33],[-26,-16],[26,-15]];
 let v='',branches='';
 for(const [x,y] of veins){v+='M0 0Q'+q(x*.36)+' '+q(y*.56)+' '+x+' '+y;
  for(let i=1;i<=3;i++){const t=i/4,bx=q(2*(1-t)*t*x*.36+t*t*x),by=q(2*(1-t)*t*y*.56+t*t*y);const ex=q(bx+(x<0?-1:1)*5*(1-t)),ey=q(by-5*(1-t));branches+='M'+bx+' '+by+'Q'+q((bx+ex)/2)+' '+q(by-1)+' '+ex+' '+ey;}}
 return '<g data-leaf-form="palmate">'+path(d,fill,'stroke="'+c[0]+'" stroke-width=".9"')+path('M0 0Q-18 -7 -25 -17Q-12 -16 -15 -29L0 -49Q-5 -15 0 0Z',c[0],'opacity=".32"')+path('M0 0Q7 -21 9 -30Q17 -37 25 -35Q15 -28 15 -20Q22 -20 28 -16Q15 -4 0 0Z',c[2],'opacity=".15"')+line(v,c[0],1.35,.72)+line(v,c[2],.72,.88)+line(branches,c[2],.35,.66)+line('M-25 -17Q-16 -8 -8 -7M-19 -34Q-11 -32 -7 -24M3 -47Q9 -38 9 -31M24 -34Q19 -27 14 -25M25 -16Q18 -10 9 -6',c[2],.38,.68)+line('M2 -4Q13 -7 24 -15M12 -22Q19 -26 23 -33',c[2],.85,.7)+'</g>';
}
function monsteraBlade(c,fill){
 const outline='M0 42C-11 39 -12 49 -25 51C-40 50 -51 39 -48 30Q-40 26 -23 23Q-17 19 -24 18L-54 21Q-64 12 -60 1Q-45 -1 -25 5Q-18 5 -22 -1L-61 -10Q-62 -24 -51 -32Q-39 -24 -21 -14Q-15 -12 -18 -19L-48 -40Q-39 -55 -27 -54Q-18 -38 -10 -30Q-4 -28 -8 -37L-19 -58Q-13 -65 -7 -70Q3 -60 9 -50Q17 -57 26 -51Q22 -35 11 -24Q7 -18 14 -20L36 -43Q51 -39 54 -26Q37 -14 19 -9Q14 -5 21 -3L60 -15Q66 -3 60 8Q43 14 24 10Q18 10 22 16L52 20Q54 35 41 44Q20 53 13 45Q8 38 0 42Z';
 const holes=['M-12 -36Q-17 -40 -19 -29Q-19 -21 -11 -18Q-7 -21 -12 -36Z','M9 -39Q15 -44 19 -35Q17 -24 10 -22Q5 -25 9 -39Z','M-13 -4Q-21 -12 -20 0Q-20 8 -12 11Q-7 5 -13 -4Z','M11 0Q18 -7 20 1Q18 12 11 14Q7 10 11 0Z','M-8 23Q-16 18 -17 26Q-17 33 -9 34Q-5 30 -8 23Z'];
 const d=outline+holes.join(''),ribs='M0 42Q-4 1 -7 -70M-1 34Q-18 40 -33 44M-2 23Q-23 18 -42 15M-3 7Q-24 -6 -50 -14M-4 -13Q-25 -28 -38 -41M-5 -32Q-15 -43 -22 -50M-1 34Q16 39 32 40M-2 22Q21 20 42 26M-3 5Q25 0 50 -4M-4 -14Q19 -24 43 -32M-5 -33Q6 -44 13 -51';
 return '<g data-leaf-form="fenestrated">'+path(d,fill,'fill-rule="evenodd" stroke="'+c[0]+'" stroke-width=".85" stroke-linejoin="round"')+line('M0 42Q-5 10 -7 -70',mix(c[0],'#27372c',.4),2.6,.5)+line('M-43 35Q-32 31 -26 32M-54 -8Q-39 -2 -29 4M-44 -31Q-33 -23 -27 -18M25 40Q35 31 42 32M32 5Q44 0 54 -2M23 -20Q34 -30 44 -33',c[0],.65,.48)+line(ribs,c[0],1.35,.45)+line(ribs,c[2],.63,.86)+line(outline,c[2],.36,.58)+line(holes.join(''),c[2],.36,.58)+line('M-29 39Q-25 35 -22 31M-38 -16Q-34 -12 -32 -7M-35 -36Q-31 -32 -27 -31M29 37Q32 32 34 29M39 -4Q35 2 30 5M34 -28Q30 -24 26 -22',c[2],.42,.58)+line('M-43 35Q-32 38 -25 35M-49 5Q-41 9 -35 8M36 -30Q44 -31 47 -28M43 28Q39 34 33 35',c[2],.65,.5)+'</g>';
}

// Fine divided fronds and individually folded leaves; all coordinates are local.
function frondPinna(length,width,c,seed){
 const rachis=t=>q(width*.21*Math.sin(Math.PI*t)), at=t=>q(-length*t);
 let body=line('M0 0Q'+q(width*.45)+' '+q(-length*.46)+' 0 '+(-length),c[0],.7,.86);
 const n=length>32?10:7;
 for(let j=0;j<n;j++)for(const side of [-1,1]){
  const t=.09+j*.82/n+(side>0?.018:0),x=rachis(t),y=at(t),r=width*(.95-.67*t)*( .85+.26*rnd(j+seed,side+4));
  const tx=q(x+side*r*1.35),ty=q(y-r*.7),mx=q(x+side*r*.64);
  const d='M'+x+' '+y+'Q'+q(x+side*r*.38)+' '+q(y-r*.88)+' '+tx+' '+ty+'Q'+q(tx+side*r*.12)+' '+q(ty+r*.55)+' '+mx+' '+q(y+r*.28)+'Q'+q(x+side*r*.23)+' '+q(y+r*.35)+' '+x+' '+y+'Z';
  body+=path(d,mix(c[1],j%3?c[0]:c[2],.12+rnd(j+seed,6)*.22),'stroke="'+c[0]+'" stroke-width=".28"')+line('M'+x+' '+y+'Q'+mx+' '+q(y-r*.25)+' '+tx+' '+ty,c[2],.3,.66)+line('M'+mx+' '+q(y-r*.25)+'l'+q(side*r*.25)+' '+q(-r*.28),c[0],.22,.52);
 }
 return '<g data-leaf-form="fern">'+body+path('M0 '+q(-length*.83)+'Q'+q(-width*.45)+' '+q(-length*.95)+' 0 '+q(-length*1.06)+'Q'+q(width*.35)+' '+q(-length*.97)+' 0 '+q(-length*.83)+'Z',c[1])+'</g>';
}
function foldedBlade(c,form,seed,profile=''){ 
 const round=form==='round', olive=form==='lance', dusty=form==='lobed',ruscus=profile==='ruscus',vine=profile==='trailingVine';
 const d=round?'M0 0C-9 -2 -21 -10 -20 -22C-21 -38 -8 -43 3 -41C18 -43 25 -29 21 -17C18 -6 8 -2 0 0Z':olive?'M0 0C-7 -8 -11 -23 -7 -36Q-4 -46 1 -57C4 -43 13 -29 9 -15Q6 -5 0 0Z':dusty?'M0 0C-3 -6 -9 -6 -15 -10Q-23 -15 -20 -20Q-16 -24 -8 -18L-6 -23Q-23 -30 -22 -36Q-20 -42 -14 -39L-6 -32Q-9 -43 -8 -49Q-4 -57 1 -53Q8 -49 6 -36L14 -43Q24 -45 20 -35L9 -26Q17 -32 21 -27Q25 -21 15 -14L7 -10Q14 -12 13 -6Q8 -1 0 0Z':'M0 0C-15 -7 -21 -22 -12 -38Q-5 -50 7 -55C12 -42 21 -31 15 -15Q10 -4 0 0Z';
 const tip=round?[3,-41]:olive?[1,-57]:dusty?[1,-53]:[7,-55], [tx,ty]=tip;
 const fill=mix(c[1],seed%3===0?c[2]:c[0],seed%3===0?.28:.13);
 const shade=round?'M0 0C-9 -2 -21 -10 -20 -22C-21 -38 -8 -43 3 -41Q-5 -22 0 0Z':olive?'M0 0C-7 -8 -11 -23 -7 -36Q-4 -46 1 -57Q-2 -24 0 0Z':dusty?'M0 0C-3 -6 -9 -6 -15 -10Q-23 -15 -20 -20Q-16 -24 -8 -18L-6 -23Q-23 -30 -22 -36Q-20 -42 -14 -39L-6 -32Q-9 -43 -8 -49Q-4 -57 1 -53Q-4 -23 0 0Z':'M0 0C-15 -7 -21 -22 -12 -38Q-5 -50 7 -55Q-5 -23 0 0Z';
 const veins=round?[[.24,-14,-10],[.43,-18,-23],[.62,-12,-34],[.25,15,-12],[.46,18,-26],[.65,10,-36]]:olive?[[.25,-6,-25],[.46,-6,-38],[.68,-3,-46],[.22,7,-22],[.44,8,-35],[.67,5,-44]]:dusty?[[.21,-16,-17],[.42,-19,-34],[.65,-5,-46],[.17,11,-9],[.38,17,-24],[.57,15,-37]]:[[.23,-10,-20],[.45,-14,-32],[.66,-7,-43],[.22,10,-18],[.43,15,-32],[.65,12,-43]];
 let v='',fine='';for(const [t,x,y] of veins){const sx=q(tx*t*t-2*t*(1-t)*2),sy=q(ty*t),cx=q((sx+x)*.52),cy=q(sy+(y-sy)*.35);v+='M'+sx+' '+sy+'Q'+cx+' '+cy+' '+x+' '+y;const bx=q(.25*sx+.5*cx+.25*x),by=q(.25*sy+.5*cy+.25*y);fine+='M'+bx+' '+by+'q'+q((x-bx)*.45)+' -2 '+q((x-bx)*.65)+' -4';}
 let grain='';if(dusty)for(let i=0;i<127;i++){const t=.1+rnd(i+seed,11)*.8,x=q((rnd(i+seed,21)-.5)*15*Math.sin(Math.PI*t)),y=q(ty*t);grain+='M'+x+' '+y+'l.6 -.8';}
 return '<g data-leaf-form="'+form+'">'+path(d,fill,'stroke="'+c[0]+'" stroke-width=".6"')+path(shade,mix(c[0],c[1],.5),'opacity=".30"')+line('M0 0Q-2 '+q(ty*.5)+' '+tx+' '+ty,c[2],.8,.88)+line(v,c[2],dusty?.6:.48,.70)+line(fine,c[0],.32,.32)+line(grain,c[2],dusty?.38:.55,dusty?.72:.64)+(profile==='olive'?line('M0 0Q-1 -29 1 -57M-2 -16Q-5 -28 -6 -33M1 -23Q4 -31 5 -40M0 -34Q-2 -43 -2 -48',c[2],.31,.56):ruscus?line('M0 0Q-4 -24 7 -55M-10 -18Q0 -32 7 -45',c[2],.56,.46):vine?line('M0 0Q10 -19 7 -55M-12 -32Q-9 -40 -4 -45',c[2],.40,.66):'')+'</g>';
}
function specimenFoliage(id,c){
 const fern=id==='fern',dust=id==='dustyMiller',round=id==='silverEucalyptus',olive=id==='olive',vine=id==='trailingVine';
 const nodes=fern?[[0,52],[-4,39],[-7,23],[-8,7],[-6,-9],[-1,-25],[6,-40],[14,-53],[20,-64]]:vine?[[0,52],[-10,36],[-13,18],[-7,-3],[9,-22],[21,-40],[18,-59],[6,-72]]:dust?[[0,49],[-4,26],[-8,4],[-4,-19],[2,-42],[9,-61]]:round?[[0,52],[3,31],[7,10],[8,-10],[5,-30],[-3,-49],[-9,-64]]:[[0,52],[-3,33],[-5,13],[-3,-8],[2,-28],[10,-47],[15,-64]];
 let d='M0 76';for(const [x,y] of nodes)d+='L'+x+' '+y;
 let stem=greenStem(d,fern?2.05:2.65),blades='';
 for(let i=0;i<nodes.length-1;i++){
  const [x,y]=nodes[i],t=i/(nodes.length-1),s=1-t*.57;
  const sides=fern||olive||round?[-1,1]:[i%2?-1:1];
  for(const side of sides){const px=q(x+side*(fern?1:round?6:5)),py=q(y-(side===1?3:0));stem+=greenStem('M'+x+' '+y+'Q'+q((x+px)/2)+' '+q(y-1)+' '+px+' '+py,fern?.8:1.05);
   const seed=i*5+(side===1?1:3),angle=side*(fern?72-t*27:round?64-t*17:olive?57-t*17:vine?53:51)+(rnd(seed,9)-.5)*16;
   const shape=fern?frondPinna((45-30*t)*(side===1?.92:1),7.5*s,c,seed):foldedBlade(c,dust?'lobed':round?'round':olive?'lance':'ovate',seed,id);
   const tr=fern?'':' scale('+q((round?.91:olive?.75:dust?.80:id==='ruscus'?.57:.73)*s*(side===1?.92:1))+' '+q((round?.91:olive?.85:dust?.80:id==='ruscus'?.91:.83)*s)+')';
   blades+=g(shape,'translate('+px+' '+py+') rotate('+q(angle)+')'+tr);
  }
 }
 const [x,y]=nodes.at(-1);return stem+blades+g(fern?frondPinna(18,3.4,c,19):foldedBlade(c,dust?'lobed':round?'round':olive?'lance':'ovate',21,id),'translate('+x+' '+y+') rotate(12) scale('+ (fern?'.85':'.48')+')');
}

function connectedGreenery(id,c,fill){
 if(['fern','dustyMiller','silverEucalyptus','olive','ruscus','trailingVine'].includes(id))return specimenFoliage(id,c);
 const leafOn=(x,y,angle,len,w,serr=false,form='lance')=>g(leaf(len,w,fill,c[2],serr,form),'translate('+q(x)+' '+q(y)+') rotate('+angle+')');
 if(id==='bunnyTail'||id==='pampas'){
  // Three independent culms converge at one binding point, each reaching
  // inside its own plume, rather than dangling from a decorative outline.
  const bunny=id==='bunnyTail',heads=bunny?[[-24,-15,.85],[5,-44,1.05],[29,-19,.76]]:[[0,-40,1],[-22,-10,.69],[22,0,.77]];
  let stems='',plumes='';
  for(let k=0;k<heads.length;k++){const [x,y,scale]=heads[k];
   stems+=woodStem('M0 76Q'+q(x*.18)+' 28 '+x+' '+y,1.85);
   let plume=bunny?path('M0 -27C-11 -23 -13 -7 -10 9Q-7 24 0 25Q10 20 12 7C15 -8 8 -24 0 -27Z',fill,'stroke="'+c[0]+'" stroke-opacity=".55" stroke-width=".45"'):line('M0 24Q-1 -9 0 -42',c[0],1,.64);
   for(let i=0;i<(bunny?205:115);i++){const t=rnd(i,5+k),yy=-31+t*(bunny?55:80),w=(bunny?11:20)*Math.sin(Math.PI*t),xx=(rnd(i,16+k)-.5)*2*w;
    plume+=line('M'+q(xx*.2)+' '+q(yy+6)+'Q'+q(xx*.8)+' '+q(yy-2)+' '+q(xx+(xx>0?3:-3))+' '+q(yy-(bunny?4:12)),i%3===0?c[0]:i%3===1?c[1]:c[2],bunny?.43:.66,.84);}
   plumes+=g(plume,'translate('+x+' '+y+') rotate('+[-15,7,19][k]+') scale('+scale+')');
  }
  return stems+g(greenLeaf(44,3,false,'strap'),'translate(0 76) rotate(-35)')+g(greenLeaf(36,2.5,false,'strap'),'translate(0 76) rotate(40)')+plumes;
 }
 if(id==='monstera'){
  // The petiole meets the lower tip; real slits are part of the leaf outline.
  return greenStem('M0 76Q-3 61 0 42',3.6)+monsteraBlade(c,fill);
 }
 if(id==='berry'||id==='seedPods'){
  let a=woodStem('M0 76Q0 27 0 -60',2.9),fruits='';
  for(let i=0;i<9;i++){const side=i%2?-1:1,y=35-i*10,x=side*(21+7*Math.sin(i*1.6)),ey=y-17;
   a+=woodStem('M0 '+y+'Q'+q(x*.58)+' '+q(y-4)+' '+q(x)+' '+ey,1.45);
   const pod=id==='seedPods',r=pod?7.5:7;
   fruits+=ellipse(q(x),ey-5,r,pod?11:7,fill,'stroke="'+c[0]+'" stroke-width=".8"')+
    (pod?line('M'+q(x)+' '+(ey-14)+'q-3 9 0 18',c[2],.85,.8):circle(q(x-2),ey-7,1.9,c[2]))+
    line('M'+q(x-3)+' '+(ey-12)+'h6',c[0],1);
   if(i%3===0)a+=leafOn(0,y,side*-65,24,5);
  }return a+fruits;
 }
 if(id==='wheat'){
  let a=woodStem('M0 76L0 -65',2.1)+g(greenLeaf(44,3,false,'strap'),'translate(0 68) rotate(-27)')+g(greenLeaf(32,2.4,false,'strap'),'translate(0 54) rotate(32)');
  for(let i=0;i<12;i++){const y=17-i*6.5,side=i%2?1:-1;
   a+=g(leaf(20-i*.55,4.8,fill,c[2])+line('M0 -16L0 -29',c[1],.75),'translate(0 '+q(y)+') rotate('+(side*35)+')');
  }return a;
 }
 const fern=id==='fern',dust=id==='dustyMiller',ivy=id==='ivy',vine=id==='trailingVine',round=id==='silverEucalyptus',olive=id==='olive';
 // An explicit node list is used for BOTH the rachis and petioles.
 // No approximated y-coordinate or free-floating leaflet.
 const n=fern?13:dust?8:ivy||vine?8:olive?9:7;
 const nodes=Array.from({length:n},(_,i)=>{const t=i/(n-1);return [q((ivy||vine?15:6)*Math.sin(t*Math.PI*1.5)),q(53-t*114)]});
 let d='M0 76';for(const [x,y] of nodes)d+='L'+x+' '+y;
 let a=greenStem(d,fern?2.6:3),blades='';
 for(let i=0;i<n;i++){
  const [x,y]=nodes[i],t=i/(n-1),s=1-t*.61;
  for(const side of (ivy||vine||dust?[i%2?1:-1]:[-1,1])){
   const px=q(x+side*(fern?3:round?9:8)),py=q(y-4-(i%2)*2);
   a+=greenStem('M'+x+' '+y+'Q'+q((x+px)/2)+' '+q(y-1)+' '+px+' '+py,fern?1.05:1.5);
   const ang=side*(fern?69:olive?53:ivy?42:round?55:46);
   if(round){
    blades+=leafOn(px,py,ang,34*s,15*s,false,'round');
   }else if(ivy){
    blades+=g(ivyBlade(c,fill),'translate('+px+' '+py+') rotate('+ang+') scale('+q(s)+')');
   }else blades+=leafOn(px,py,ang+(i%3-1)*6,(fern?44:olive?42:dust?40:39)*s,(fern?5:olive?5.5:dust?13:10)*s,dust,fern?'fern':dust?'lobed':olive?'lance':vine?'ovate':'lance');
  }
 }
 const [tx,ty]=nodes.at(-1);blades+=ivy?g(ivyBlade(c,fill),'translate('+tx+' '+ty+') scale(.47)'):leafOn(tx,ty,0,fern?19:olive?25:24,fern?3.5:6,dust,dust?'lobed':fern?'fern':round?'round':vine?'ovate':'lance');
 return a+blades;
}
function mountedAccessory(f,c,fill,art){
 // Supports are separate from the visible accessory face, so it remains
 // draggable, rotatable, recolorable and exportable as one SVG asset.
 const pick=(x=0,y=0)=>woodStem('M0 76Q'+q(x*.35)+' 50 '+x+' '+y,3.2);
 const wire=(x=0,y=0)=>wireStem('M0 76Q'+q(x*.5)+' 42 '+x+' '+y,2.05);
 let mount='',face=art;
 if(f==='tag'){
  mount=pick(-17,-43)+wireStem('M-17 -43Q-29 -57 -18 -59Q0 -62 0 -32',1.9);
  face=g(path('M-36 -24L-18 -43H22L38 -24V44H-36Z',c[0]),'translate(2 2)')+path('M-36 -24L-18 -43H22L38 -24V44H-36Z',fill,'stroke="'+c[0]+'" stroke-width="1"')+
   path('M-30 -20L-15 -37H19L32 -20V38H-30Z','none','stroke="'+c[0]+'" stroke-width=".65" stroke-dasharray="2 2"')+
   circle(0,-32,4,c[0])+circle(0,-32,2.3,'#503f2e')+wireStem('M-17 -43Q-22 -52 -13 -53Q-2 -54 0 -32',1.5)+
   seq(4,i=>line('M-23 '+(-9+i*9)+'H'+(23-i*4),c[0],.9,.65));
 }else if(f==='card'||f==='letter'){
  mount=pick(0,17);
  // Two folded corners plus a visible wire clip around the upper edge.
  face=art+wireStem('M-7 -37Q-7 -43 0 -43Q7 -43 7 -37V-20Q7 -16 3 -16V-30',1.4);
 }else if(f==='seal'){
  mount=pick(0,17);
  face=g(path('M-42 -25H42V29H-42Z','#f1dbc1','stroke="#ad876c" stroke-width="1.1"')+line('M-42 -25L0 8 42 -25M-42 29L-9 3M42 29L9 3','#b18e72',1,.8)+g(art,'translate(0 6) scale(.47)'),'rotate(-6)');
 }else if(f==='butterfly'){
  mount=wire(0,8);
  face=g(art,'rotate(-12)')+ellipse(0,12,3,6,'#7b614d');
 }else if(f==='pearls'){
  mount=wireStem('M0 76Q-3 48 0 28',1.15);
  let strand='M-63 -20';for(let i=1;i<=20;i++)strand+='L'+q(-63+i*6.3)+' '+q(-20+49*Math.sin(i*Math.PI/20));
  face=wireStem(strand,1.25)+art+circle(-63,-20,2.5,'none','stroke="#a38a58" stroke-width="1"')+circle(63,-20,2.5,'none','stroke="#a38a58" stroke-width="1"');
 }else if(f==='teddy'){
  mount=pick(0,40)+wireStem('M-15 40Q0 47 15 40',1.6);
 }else if(f==='chocolate'){
  mount=pick(0,18)+woodStem('M0 76Q-13 44 -30 4',1.7)+woodStem('M0 76Q13 44 30 4',1.7);
  face=art+path('M-39 21Q0 35 39 21L22 45 0 40 -22 45Z','#d5b37e','stroke="#8d6d4b" stroke-width=".8"')+line('M-19 32Q0 39 19 32','#f6deb0',1.1);
 }else if(f==='lace'){
  // The actual fan is the textile face; do not stamp tiny replicas into an opaque paper panel.
  mount=pick(0,32);
  face=g(art,'translate(0 -5) scale(1.05)')+
   path('M-9 27Q0 31 9 27L6 37Q0 41-6 37Z',c[1],'stroke="'+c[0]+'" stroke-width=".7"')+
   line('M-5 33Q0 36 5 33',c[2],1.1,.92);
 }else if(f==='charm'||f==='stars'){
  const xs=f==='stars'?[-34,0,34]:[0];
  mount=f==='charm'?wire(0,-33):pick(0,-51)+wireStem('M-40 -51Q0 -57 40 -51',1.7);
  face=f==='charm'?art:art+xs.map(x=>circle(x,-50,2.6,'none','stroke="#92703b" stroke-width="1.2"')).join('');
 }else if(f==='tissue'){
  mount=pick(0,37);
  face=art+path('M-23 33Q0 50 23 33L14 52H-14Z','#c595a8','stroke="#93657d" stroke-width=".75"')+line('M-13 45Q0 49 13 45','#f7d7e3',1.2);
 }else if(f==='heart'){mount=pick(0,40);}
 return '<g data-attachment="mounted" data-joint="0 76" data-local-support="">'+mount+'</g>'+face;
}

const round8Artwork=(()=>{
// Round 8 candidate SVG artwork. Deterministic, local attachment at (0,76).
const q=n=>+n.toFixed(2), mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const path=(d,f,s='none',w=.55)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ell=(x,y,rx,ry,f)=>`<ellipse cx="${q(x)}" cy="${q(y)}" rx="${q(rx)}" ry="${q(ry)}" fill="${f}"/>`;
const g=(s,t)=>`<g transform="${t}">${s}</g>`;
const line=(d,c,w=1)=>path(d,'none',c,w);
const rnd=(i,s)=>((Math.sin(i*127.1+s*311.7)*43758.5453)%1+1)%1;
const stem=d=>line(d,'#465e39',2.8)+line(d,'#91a76b',1.2);
const leaf=(x,y,a,l,w)=>g(path(`M0 0Q${-w} ${-l*.42} 0 ${-l}Q${w} ${-l*.44} 0 0Z`,'#667f4a','#526a3c')+line(`M0 0Q1 ${-l*.5} 0 ${-l+2}`,'#a6b67c',.65),`translate(${x} ${y}) rotate(${a})`);
const gradient=(id,stops,attrs='x1="0" y1="1" x2=".68" y2="0"')=>`<linearGradient id="${id}" ${attrs}>${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const radial=(id,stops)=>`<radialGradient id="${id}" cx=".32" cy=".25" r=".82">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</radialGradient>`;
const palettes={calla:['#99a175','#e7e6bd','#fffceb'],craspedia:['#a47b24','#dfb737','#ffeb88'],delphinium:['#3c5392','#738acf','#c9ddff'],stock:['#735a91','#bca4d3','#f1e5f9'],anthurium:['#9d293c','#dd5869','#ffa4a4'],cosmos:['#b82e68','#e883b1','#ffd6e8'],strawflower:['#bb6b32','#edaa61','#ffe2a0'],queenAnne:['#a3a97a','#e9e8c7','#fffbed']};
function originalR8(id,c,key){
 const uid='r8-'+key, ink=mix(c[0],'#493b2e',.19), pale=mix(c[2],'#fff9e9',.3);let defs='',out='',support='';
 const ref=s=>`url(#${uid}-${s})`;
 if(id==='calla'){
  defs+=gradient(uid+'-inside',[[0,c[0]],[.35,c[1]],[.85,pale],[1,c[2]]]);
  defs+=gradient(uid+'-front',[[0,c[0]],[.3,c[1]],[.68,pale],[1,'#fffdf5']], 'x1=".86" y1="1" x2=".15" y2=".1"');
  defs+=gradient(uid+'-turn',[[0,c[0]],[.55,c[1]],[1,pale]],'x1="0" y1=".85" x2="1" y2="0"');
  defs+=gradient(uid+'-spadix',[[0,'#94733a'],[.45,'#dfba56'],[1,'#f5d98a']]);
  support=stem('M0 76Q-3 57 -7 38')+leaf(0,70,-34,43,12)+leaf(-1,63,39,37,9);
  out+=path('M-7 40C-23 24-50-1-48-27C-46-44-23-46-9-43C10-41 23-48 40-61C48-42 50-18 33-2C13 17-4 17-7 40Z',ref('inside'),ink,.65);
  const spadix='M-14 13C-17 1-8-16-5-33C-3-41 6-43 9-36C12-28 6-9 5 10Z';defs+=`<clipPath id="${uid}-spadix-clip"><path d="${spadix}"/></clipPath>`;out+=path(spadix,ref('spadix'),'#ac8e48',.45)+`<g clip-path="${ref('spadix-clip')}">`;
  for(let i=0;i<86;i++){let t=rnd(i,9),v=rnd(i,13),x=-9+5*t+v*8,y=-34+t*42;out+=ell(x,y,.45,.53,i%3?'#e9ca72':'#b4974f');}out+='</g>';
  out+=path('M-48-27C-42-10-14-5 5-8C22-11 37-26 40-61C51-38 51-19 31-1C15 14-5 23-7 40C-23 24-45 5-48-27Z',ref('front'),ink,.6);
  out+=path('M-7 40C-10 19-4 7 12-4Q38-20 40-61Q53-26 31-1Q9 15-7 40Z',ref('turn'),'none');
  out+=line('M-46-25C-35-8-10-3 5-8C21-13 36-29 40-59',pale,1.25)+line('M-7 38Q-10 18 2 7',mix(c[0],c[1],.4),.6);
 }else if(id==='craspedia'){
  defs+=radial(uid+'-ball',[[0,pale],[.4,c[1]],[.78,c[0]],[1,mix(c[0],'#5b451f',.35)]]);
  support=stem('M0 76Q2 45 0 27')+leaf(1,69,-24,29,3.5)+leaf(1,56,33,23,2.8);out=ell(0,-9,37,36,ref('ball'));
  // Equal-area distribution on a sphere; projected points become compressed near the rim.
  const cells=[];for(let i=0;i<510;i++){const z=1-2*(i+.5)/510, a=i*2.3999632,rr=Math.sqrt(1-z*z),x=rr*Math.cos(a),y=rr*Math.sin(a);if(z<0)continue;cells.push({x,y,z,i});}
  cells.sort((a,b)=>a.z-b.z);
  for(const {x,y,z,i} of cells){const u=x*35.5+(rnd(i,5)-.5)*1.3,v=-9+y*34.6+(rnd(i,7)-.5)*1.3,r=1.6+rnd(i,2)*.72, light=Math.max(0,.27+.65*z-.28*x-.32*y),tone=mix(c[0],pale,Math.min(.97,light));let fl='';for(let j=0;j<5;j++){const a=j*1.256+i*.74;fl+=ell(Math.cos(a)*r*.66,Math.sin(a)*r*.66,r*.59,r*.52,tone);}fl+=ell(0,0,r*.43,r*.42,mix(tone,c[0],.42));out+=g(fl,`translate(${q(u)} ${q(v)}) rotate(${q(Math.atan2(y,x)*180/Math.PI)}) scale(${q(.45+.55*z)} 1)`);}
 }else if(id==='delphinium'||id==='stock'){
  const isDel=id==='delphinium';defs+=gradient(uid+'-petal',[[0,c[0]],[.43,c[1]],[.82,c[2]],[1,mix(c[2],c[1],.2)]]);
  support=stem('M0 76Q-1 68 0 60')+leaf(-.4,69,-50,34,isDel?6:8)+leaf(0,62,48,28,isDel?6:8);
  const budId='spike-floret-'+key;defs+=`<g id="${budId}">`+path('M0 4Q-7 1-6-8Q0-17 5-10Q8-2 0 4Z',ref('petal'),ink,.5)+'</g>';let rachis='M0 60';
  const florets=[];let supports='';
  const n=isDel?24:27;for(let i=0;i<n;i++){const t=i/(n-1),a=i*2.39996,side=Math.cos(a),depth=Math.sin(a),x=side*(isDel?23:14)*(1-(isDel?.71:.30)*t)+2*t,y=44-(isDel?110:104)*t+(rnd(i,11)-.5)*6,sz=(1-(isDel?.57:.29)*t)*(isDel?.78:.66);const nx=q(2*t),ny=q(y+5);rachis+=`L${nx} ${ny}`;supports+=line(`M${nx} ${ny}Q${q((nx+x)*.52)} ${q(y+6)} ${q(x)} ${q(y)}`,'#5d7848',1.4);florets.push({x,y,sz,depth,i,t});}
  out+=stem(rachis)+supports;florets.sort((a,b)=>a.depth-b.depth);
  for(const {x,y,sz,depth,i,t} of florets){let b='';if(t>.88){b=`<use href="#${budId}"/>`;}else if(isDel){if(depth<-.1)b+=path('M-7 3Q-16-3-19-12Q-14-18-10-10L2 0Z',ref('petal'),ink,.65);for(let j=0;j<5;j++){let a=j*72+8+(rnd(i,j+2)-.5)*14;b+=g(path('M0 3C-7 0-12-10-9-16Q-3-21 5-18C14-16 9-4 0 3Z',ref('petal'),ink,.42)+line('M0 0Q-1-8 1-15',c[2],.55),`rotate(${q(a)}) scale(${q(.8+rnd(i,j+8)*.27)} 1)`);}b+=path('M-6 2Q-11-8-3-8L0-3Q5-10 9-5Q12 2 2 7Z',pale,ink,.42)+ell(0,2,2.1,1.7,'#d3ba73');}else{for(let j=0;j<4;j++){b+=g(path('M0 2C-7 1-15-5-14-11Q-12-16-8-13Q-5-19 0-14Q4-19 8-13Q14-16 15-10Q16-5 9-1Q4 3 0 2Z',ref('petal'),ink,.45),`rotate(${q(j*90+11+(rnd(i,j+1)-.5)*15)})`);}for(let j=0;j<4;j++)b+=g(path('M0 2Q-10-2-8-9Q-3-14 0-11Q4-15 9-9Q10-3 0 2Z',ref('petal'),ink,.35),`rotate(${j*90+42}) scale(.6 .68)`);b+=ell(0,0,1.6,1.4,'#dbc185');}out+=g(b,`translate(${q(x)} ${q(y)}) rotate(${q(12*Math.cos(i*2.4))}) scale(${q(sz*(.63+.37*Math.abs(depth)))} ${q(sz)})`);}
 }else if(id==='anthurium'){
  defs+=radial(uid+'-red',[[0,mix(c[1],c[2],.35)],[.38,c[1]],[.87,mix(c[0],c[1],.34)],[1,c[0]]]);
  defs+=gradient(uid+'-lobe',[[0,c[0]],[.36,c[1]],[.78,mix(c[1],c[2],.64)],[1,c[1]]],'x1=".95" y1=".9" x2=".12" y2=".03"');
  defs+=gradient(uid+'-spike',[[0,'#947d3f'],[.27,'#cfae55'],[.72,'#edda96'],[1,'#faf0c6']]);
  support=stem('M0 76Q3 57 0 24')+leaf(0,68,-48,32,14)+leaf(0,60,51,29,13);
  const shape='M-5 43C-15 32-52 13-56-13C-60-33-46-48-28-47C-14-47-4-37 0-24C5-38 18-49 32-44C53-40 58-20 50-1C40 20 13 34-5 43Z';
  out+=path(shape,ref('red'),ink,.65)+`<g opacity=".22">`+path('M-5 43C-15 32-52 13-56-13C-60-33-46-48-28-47C-14-47-4-37 0-24Q-12-5-5 43Z',ref('lobe'))+'</g>';
  out+=line('M-5 41Q-10 5 0-24',mix(c[0],c[1],.5),.8);
  for(const side of [-1,1])for(let i=0;i<8;i++){const y=-19+i*6.9,x=side*(45-i*3.9);out+=line(`M${q(-2+(side===1?2:-2))} ${q(y+7)}Q${q(x*.58)} ${q(y-1)} ${q(x)} ${q(y-13+Math.sin(i)*3)}`,mix(c[1],c[2],.25),.55);}
  out+=path('M-2 16C1 1 7-15 13-31C15-35 20-35 21-30C20-12 12 8 6 18Q1 22-2 16Z',ref('spike'),'#a48a45',.6);
  for(let i=0;i<80;i++){const t=i/80,x=2+t*16+(rnd(i,41)-.5)*5,y=15-t*45;out+=ell(x,y,.53,.58,i%3?'#ead18a':'#b49b58');}
  out+=line('M-49-20Q-50-37-34-40Q-23-43-14-36',mix(c[2],'#fff3df',.25),1.3);
 }else if(id==='cosmos'){
  defs+=gradient(uid+'-ray',[[0,c[0]],[.26,c[1]],[.78,c[2]],[1,mix(c[1],c[2],.55)]]);
  support=stem('M0 76Q-3 51 0 4');
  for(const side of [-1,1]){const y=side===1?58:65;support+=line(`M0 ${y}Q${side*12} ${y-3} ${side*31} ${y-24}`,'#526a3a',1.1);for(let j=0;j<5;j++){const t=(j+1)/6,x=side*31*t,yy=y-24*t;support+=line(`M${q(x)} ${q(yy)}l${side*8} 3M${q(x)} ${q(yy)}l${side*2} -10`,'#6a824c',.85);}}
  for(let i=0;i<8;i++){const a=i*45+(rnd(i,1)-.5)*11;let b=path('M0 4C-9 0-24-19-26-37Q-26-46-21-48Q-16-46-12-51Q-7-47-2-52Q3-48 7-51Q13-45 18-48Q26-45 25-36C23-18 11 0 0 4Z',ref('ray'),ink,.45);for(let j=0;j<7;j++){const x=(j-3)*6;b+=line(`M${q(x*.13)} 0Q${q(x*.7)} -22 ${x} -44`,mix(c[0],c[1],.8),.3);}b+=line('M-21-43Q-14-45-12-47M5-47Q11-45 18-44',pale,.7);out+=g(b,`rotate(${q(a)}) scale(${q(.88+rnd(i,4)*.21)} ${q(.89+rnd(i,5)*.16)})`);}
  out+=ell(0,0,10,9,'#9f793a');for(let i=0;i<75;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/75);out+=ell(Math.cos(a)*r*9.2,Math.sin(a)*r*8.3,1,1.05,i%3?'#e8bd53':'#ae8b40');}
 }else if(id==='strawflower'){
  defs+=gradient(uid+'-bract',[[0,c[0]],[.36,c[1]],[.8,c[2]],[1,mix(c[2],c[1],.23)]]);
  support=stem('M0 76L0 4')+leaf(0,65,-53,30,5)+leaf(0,58,51,25,4);
  const rings=[[19,42,11],[17,34,10],[14,27,9],[12,20,7],[11,14,6]];
  for(let k=0;k<rings.length;k++){const [n,r,w]=rings[k];for(let i=0;i<n;i++){const a=i*360/n+k*17+(rnd(i,k+1)-.5)*8;const r2=r*(.94+rnd(i,k+3)*.12);let b=path(`M0 3C${-w} -7 ${-w} ${q(-r2*.64)} -2 ${q(-r2*.92)}Q1 ${q(-r2*1.09)} 5 ${q(-r2*.91)}C${w} ${q(-r2*.64)} ${w} -8 0 3Z`,ref('bract'),ink,.37)+path(`M0 3Q${q(-w*.6)} ${q(-r2*.5)} -2 ${q(-r2*.92)}Q2 ${q(-r2*.48)} 0 3Z`,mix(c[0],c[1],.42))+line(`M0 1Q3 ${q(-r2*.6)} 5 ${q(-r2*.91)}`,pale,.65);for(let z=-3;z<=3;z++){const x=z*w*.16;b+=line(`M${q(x*.22)} -2Q${q(x)} ${q(-r2*.45)} ${q(x*.5+2)} ${q(-r2*.81)}`,mix(c[0],c[1],.72),.23);}out+=g(b,`rotate(${q(a)}) translate(0 ${q(-k*.4)})`);}}
  out+=ell(0,0,9,8,'#9e6f30');for(let i=0;i<92;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/92);out+=ell(Math.cos(a)*r*8.5,Math.sin(a)*r*7.5,.76,.9,i%4?'#e7b44f':'#ac7530');}
 }else if(id==='queenAnne'){
  support=stem('M0 76Q-2 32 0 11');
  for(let j=0;j<4;j++){const side=j%2?1:-1,y=66-j*7,l=25-j*2;support+=line(`M0 ${y}Q${side*12} ${y-7} ${side*l} ${y-22}`,'#5c7542',1.15);for(let k=1;k<=4;k++){const t=k/5,x=side*l*t,yy=y-22*t;for(let n=0;n<3;n++)support+=line(`M${q(x)} ${q(yy)}l${side*(3+n*1.8)} ${-1+n*2}M${q(x)} ${q(yy)}l${side*(1+n*1.6)} ${-5-n*1.3}`,'#728b51',.75);}}
  let floret='';for(let k=0;k<5;k++){const a=k*1.256;floret+=ell(Math.cos(a)*1.2,Math.sin(a)*1.2,1.65,1.24,k%3?c[2]:c[1]);}floret+=ell(0,0,.58,.58,'#a8a26e');const flowerId=uid+'-umbel-floret';defs+=`<g id="${flowerId}">${floret}</g>`;let branches='',heads='';const umbels=[];for(let i=0;i<23;i++){const a=i*2.39996,r=Math.sqrt((i+.5)/23);umbels.push({x:Math.cos(a)*r*61,y:-40+Math.sin(a)*r*12,i});}umbels.sort((a,b)=>a.y-b.y);
  for(const {x,y,i} of umbels){branches+=line(`M0 11Q${q(x*.62)} ${q(y+31)} ${q(x)} ${q(y)}`,'#71884c',1.1);for(let j=0;j<11;j++){const a=j*2.39996,r=Math.sqrt((j+.5)/11),xx=x+Math.cos(a)*r*11,yy=y+Math.sin(a)*r*6;branches+=line(`M${q(x)} ${q(y)}Q${q(xx)} ${q(y-8)} ${q(xx)} ${q(yy-4)}`,'#9ba66d',.48);heads+=g(`<use href="#${flowerId}"/>`,`translate(${q(xx)} ${q(yy-4)}) rotate(${q(j*57.3)})`);}}
  out+=branches+heads;
 }else return null;
 return `<defs>${defs}</defs><g id="${key}-art" data-r8-profile="${id}"><g data-attachment="botanical" data-joint="0 76" data-local-support="">${support}</g>${out}</g>`;
}

return originalR8;
})();

function round11Artwork(id,c,key){
 const q=v=>+v.toFixed(2),r=(i,s)=>((Math.sin(i*127.1+s*311.7)*43758.5453)%1+1)%1,m=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const p=(d,f,s='none',w=.45)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,e=(x,y,rx,ry,f,s='none',w=.35)=>`<ellipse cx="${q(x)}" cy="${q(y)}" rx="${q(rx)}" ry="${q(ry)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`,g=(s,t)=>`<g transform="${t}">${s}</g>`,l=(d,s,w=.6,o=.6)=>`<g opacity="${o}">${p(d,'none',s,w)}</g>`;
 const uid='r11-'+key,ink=m(c[0],'#4a342a',.25),light=m(c[2],'#fff7e6',.28);let defs='',art='',support='';
 const grad=(name,stops,attrs='cx=".44" cy=".79" r=".89"',type='radial')=>{const k=uid+'-'+name;defs+=`<${type}Gradient id="${k}" ${attrs}>${stops.map(([t,f])=>`<stop offset="${t}" stop-color="${f}"/>`).join('')}</${type}Gradient>`;return `url(#${k})`;};
 const stem=(d,w=2.8)=>l(d,'#445d36',w,1)+l(d,'#91a565',w*.39,1);
 const leaf=(len,w)=>{let a=p(`M0 0C${-w*1.35} ${-len*.27} ${-w*1.24} ${-len*.62} 0 ${-len}C${w*1.25} ${-len*.64} ${w*1.23} ${-len*.25} 0 0Z`,'#66834c','#405d39',.55)+p(`M0 0Q${-w*.3} ${-len*.55} 0 ${-len}Q${w*.8} ${-len*.38} 0 0Z`,'#7e995a')+l(`M0 0Q${-w*.17} ${-len*.5} 0 ${-len}`,'#c5ce94',.68,.85);for(let i=1;i<=6;i++){const t=i/7,y=-len*t,x=w*Math.sin(t*Math.PI)*.76;a+=l(`M${q(-w*.13*Math.sin(t*Math.PI))} ${q(y)}Q${q(-x*.5)} ${q(y-len*.08)} ${q(-x)} ${q(y-len*.11)}M0 ${q(y)}Q${q(x*.6)} ${q(y-len*.07)} ${q(x)} ${q(y-len*.11)}`,'#b3c28c',.42,.7);}return a;};
 if(id==='lilyValley'){
  const white=m(c[2],'#fff9ed',.38),nodes=[[-8,60],[-10,37],[-9,16],[-4,-7],[5,-27],[17,-44],[30,-56]],bell=grad('bell',[[0,white],[.42,m(c[2],white,.45)],[.79,c[1]],[1,m(c[0],c[1],.35)]],'cx=".32" cy=".36" r=".77"');
  support=stem('M0 76Q-4 68 -8 60')+stem('M-8 60Q-11 48 -10 37Q-11 25 -9 16Q-8 4 -4 -7Q-1 -18 5 -27Q11 -38 17 -44Q23 -51 30 -56',2.6)+g(leaf(88,15),'translate(-8 60) rotate(-24)')+g(leaf(64,10),'translate(-8 60) rotate(23)');
  for(let i=1;i<nodes.length;i++){const [x,y]=nodes[i],xx=x+12+(i%2)*4,yy=y+3,sc=1.05-i*.105;support+=stem(`M${x} ${y}Q${x+12} ${y-12} ${xx} ${yy}`,1.15);art+=g(p('M0-1C-6-1-7 4-10 10Q-16 19-12 23Q-9 20-6 24Q-3 21 0 25Q4 20 7 24Q10 20 13 22C16 17 10 8 6 3Q4-1 0-1Z',bell,m(c[0],'#7e8667',.25),.45)+e(0,20,8,3,m(c[0],c[1],.24))+p('M-10 20Q-6 23-3 20Q0 24 4 20Q8 23 11 19L10 23Q5 21 2 25Q-3 22-6 24Z',white)+l('M-5 3Q-10 10-9 17M3 3Q8 11 9 17',white,.75,.85),`translate(${xx} ${yy}) rotate(${i%2?11:-8}) scale(${q(sc)})`);}
  art=`<g data-anatomy="convallaria-pendant-raceme">${art}</g>`;
 }else if(id==='hibiscus'){
  const shapes=['M0 7C-14 3-32-8-37-27Q-43-39-34-44Q-38-54-22-50Q-15-59-4-52Q9-58 20-49Q34-53 36-39Q46-29 30-13Q19 1 0 7Z','M0 7C-16 2-38-11-38-28Q-44-37-35-44Q-30-57-17-51Q-6-60 4-51Q15-55 22-48Q40-49 39-34Q44-19 25-7Q12 3 0 7Z'];
  for(let i=0;i<5;i++){const d=shapes[i%2],f=grad('petal-'+i,[[0,m(c[0],'#772a3b',.38)],[.25,c[0]],[.49,c[1]],[.85,m(c[1],light,.57)],[1,light]],'cx=".51" cy=".98" r=".98"'),clip=uid+'-clip-'+i;defs+=`<clipPath id="${clip}"><path d="${d}"/></clipPath>`;let veins='';for(let j=0;j<17;j++){const t=(j-8)/8;veins+=`M${q(t*2)} 4Q${q(t*22)} -15 ${q(t*30)} ${q(-43+Math.abs(t)*6)}`;}let a=p(d,f,ink,.5)+`<g clip-path="url(#${clip})">`+l(veins,c[0],.42,.28)+l('M-32-36Q-23-50-12-47Q1-54 13-48Q27-47 34-35',light,.75,.65)+'</g>';art+=g(a,`rotate(${i*72+[4,-2,7,-5,1][i]}) scale(${q(.95+r(i,5)*.15)} ${q(.91+r(i,8)*.16)})`);}
  art+=e(0,1,11,10,m(c[0],'#742638',.45));art+=l('M0 2Q7-18 31-43','#93533b',4.8,1)+l('M0 2Q7-18 31-43','#f0c97e',2.7,1);for(let i=0;i<19;i++){const t=(i+.5)/19,x=11*t+20*t*t,y=2-45*t,side=i%2?1:-1,dx=side*(2+r(i,3)*4),dy=-2-r(i,4)*3;art+=l(`M${q(x)} ${q(y)}q${q(dx*.6)} ${q(dy*.45)} ${q(dx)} ${q(dy)}`,'#c18c3d',.7,.95)+e(x+dx,y+dy,1.55,1.18,i%3?'#efc159':'#ffdf8a','#b9803d',.25);}for(let i=0;i<5;i++){const a=i*1.256,x=31+Math.cos(a)*4,y=-43+Math.sin(a)*4;art+=l(`M31 -43L${q(x)} ${q(y)}`,'#ba4b56',1.1,1)+e(x,y,1.95,1.6,'#c85868','#a4394e',.3);}
  support=stem('M0 76Q0 51 0 22')+g(leaf(31,11),'translate(0 67) rotate(-57)')+g(leaf(27,9),'translate(0 59) rotate(56)');
 }else if(id==='zinnia'){
  const count=[17,15,12];for(let k=0;k<3;k++)for(let i=0;i<count[k];i++){const a=i*360/count[k]+k*19+(r(i,k+5)-.5)*10,sz=.96-k*.16,d='M0 5C-8 2-19-6-21-20Q-25-37-15-43Q-8-46-3-42Q4-48 10-43Q20-44 23-33C30-18 17 1 0 5Z',f=grad('ray-'+k+'-'+i,[[0,m(c[0],ink,.2)],[.23,c[0]],[.5,m(c[1],c[0],.12)],[.82,m(c[1],light,.46+r(i,k+2)*.22)],[1,light]],'x1=".34" y1="1" x2=".67" y2="0"','linear');art+=g(p(d,f,ink,.38)+l('M0 2Q-12-13-13-36M1 2Q3-18 4-39M2 1Q16-15 17-34',c[0],.45,.37)+l('M-17-35Q-11-43-4-40Q6-45 16-37',light,.65,.64),`translate(${q(Math.sin(a*Math.PI/180)*5*(1-k*.24))} ${q(-Math.cos(a*Math.PI/180)*5*(1-k*.24))}) rotate(${q(a)}) scale(${q(sz*(.86+r(i,k+7)*.19))} ${q(sz*(.87+r(i,k+8)*.19))})`);}
  const rad=11,core=grad('disc',[[0,'#d5b760'],[.52,'#c69c45'],[1,'#8b6531']],'cx=".36" cy=".28" r=".81"');art+=e(0,0,rad,rad*.93,core);for(let i=0;i<50;i++){const t=i*2.39996,rr=Math.sqrt((i+.5)/50),x=Math.cos(t)*rr*(rad-1),y=Math.sin(t)*rr*(rad-1)*.93;art+=e(x,y,1.03,1.35,i%3?'#edd080':'#a47a35','#957339',.2);if(i%3===0)art+=e(x-.2,y-.4,.3,.34,'#fff0aa');}for(let i=0;i<16;i++){const a=i*360/16;art+=g(p('M-1.4 2Q-3-1-2-3L0-5L2-3Q3-1 1.4 2Z','#e4b84e','#a27a3b',.32)+e(0,-2,.48,.55,'#f7e8a0'),`rotate(${a}) translate(0 -10)`);}
  support=stem('M0 76Q0 49 0 24')+g(leaf(33,9),'translate(0 65) rotate(-54)')+g(leaf(29,8),'translate(0 58) rotate(51)');
 }else throw Error('Unsupported Round 11 flower '+id);
 return `<defs>${defs}</defs><g id="${key}-art" data-r11-profile="${id}"><g data-attachment="botanical" data-joint="0 76" data-local-support="">${support}</g>${art}</g>`;
}

function finishGreenery(id,c,key,dim=false){
 const n=v=>+v.toFixed(2),xy=(x,y)=>n(x)+' '+n(y),mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join(''),rnd=(i,s)=>((Math.sin(i*127.1+s*311.7)*43758.5453)%1+1)%1;
 const p=(d,f,s='none',w=.5,o=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`,l=(d,s,w,o=1)=>p(d,'none',s,w,o),g=(a,x,y,angle=0,s=1)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${n(s)})">${a}</g>`,e=(x,y,rx,ry,f,s='none',w=.4)=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const uid='r15-'+key;let defs='',support='',art='';
 const grad=(suffix,stops,rad=false,attrs)=>{const tag=rad?'radialGradient':'linearGradient',k=uid+'-'+suffix;defs+=`<${tag} id="${k}" ${attrs??(rad?'cx=".29" cy=".25" r=".82"':'x1=".12" y1=".85" x2=".88" y2=".08"')}>${stops.map(([t,f])=>`<stop offset="${t}" stop-color="${f}"/>`).join('')}</${tag}>`;return 'url(#'+k+')';};
 const stem=(d,w=2.6,green=true)=>l(d,green?'#405d37':'#796648',w)+l(d,green?'#94ad6d':'#cdb991',w*.42,.9);
 const blade=(L,W,form,angleSeed)=>{const coin=form==='coin',tip=coin?0:W*.12,d=coin?`M0 0C${xy(-W*.9,-L*.08)} ${xy(-W*1.2,-L*.42)} ${xy(-W*.88,-L*.7)}Q${xy(-W*.49,-L*.98)} ${xy(0,-L)}C${xy(W*.94,-L*.99)} ${xy(W*1.33,-L*.35)} ${xy(W*.65,-L*.12)}Q${xy(W*.32,0)} 0 0Z`:`M0 0C${xy(-W*.52,-L*.25)} ${xy(-W,-L*.64)} ${xy(tip,-L)}C${xy(W*.84,-L*.68)} ${xy(W*.72,-L*.28)} 0 0Z`;const fill=grad('leaf-'+angleSeed,[[0,c[0]],[.38,c[1]],[.68,mix(c[1],c[2],.35)],[1,c[2]]]);let b=p(d,fill,c[0],.45),v='';const mid=`M0 0Q${xy(-W*.12,-L*.5)} ${xy(tip,-L)}`;if(dim)b+=p(`M0 0Q${xy(-W*.12,-L*.5)} ${xy(tip,-L)}C${xy(W*.84,-L*.68)} ${xy(W*.72,-L*.28)} 0 0Z`,grad('fold-'+angleSeed,[[0,c[2]],[.43,c[1]],[1,c[0]]],false,'x1="0" y1="0" x2="1" y2=".4"'),'none',.1,.72);for(let j=1;j<=6;j++){const t=j/8,y=-L*t,x=W*Math.sin(Math.PI*t)*.72;v+=`M${xy(-W*.05,y)}Q${xy(-x*.4,y-L*.05)} ${xy(-x,y-L*.12)}M${xy(-W*.05,y)}Q${xy(x*.4,y-L*.05)} ${xy(x,y-L*.12)}`;}b+=l(mid,c[0],.85,.5)+l(mid,c[2],.42,.86)+l(v,c[2],.37,.68)+l(d,c[2],.32,.52);return `<g data-leaf-form="${coin?'round':'lance'}" data-leaf-profile="${form}">${b}</g>`;};
 if(id==='silverEucalyptus'||id==='olive'){
  const coin=id==='silverEucalyptus',count=7;
  const nodes=Array.from({length:count},(_,i)=>{const t=.2+.77*i/(count-1),u=1-t;return dim?[n(2*u*t*-5+t*t*3),n(u*u*76+2*u*t*14+t*t*-65)]:[n(5*Math.sin(i*.6)),n(57-i*19.3)];});
  support=stem(dim?'M0 76Q-5 14 3 -65':'M0 76'+nodes.map(([x,y])=>'L'+xy(x,y)).join(''),2.8);
  for(let i=0;i<count;i++){const [x,y]=nodes[i],t=i/(count-1);for(const side of [-1,1]){const px=n(x+side*(dim?3:5)),py=n(y-3);support+=stem(dim?`M${xy(x,y)}l${side*3} -3`:`M${xy(x,y)}Q${xy((x+px)/2,y-1)} ${xy(px,py)}`,1.15);const L=(coin?30:40)*(1-.54*t),W=(coin?15:5.2)*(1-.37*t);art+=g(blade(L,W,coin?'coin':'lance',i+'-'+side),px,py,side*(coin?57:54)+8*Math.sin(i*1.3),1);}}
 }else if(id==='berry'||id==='seedPods'){
  const pod=id==='seedPods',nodes=[[0,76],[-4,53],[-2,35],[4,17],[7,-1],[5,-19],[10,-38],[8,-58]];support=stem('M'+nodes.map(a=>xy(...a)).join('L'),2.8,false);
  let serial=0;
  const fruit=(x,y,scale,ang)=>{const fill=grad('fruit-'+serial++,[[0,mix(c[1],c[2],dim?.86:.62)],[.31,c[1]],[.73,mix(c[1],c[0],.36)],[1,c[0]]],true);let b='';if(pod){b=p('M0 1C-6 0-9-8-8-16Q-6-26 0-27Q7-27 9-17C12-6 6 1 0 1Z',fill,c[0],.5)+e(0,-25,5.9,2.6,c[0],c[1],.7)+e(0,-25,3.6,1.25,mix(c[0],'#332820',.3))+l('M0-23Q-2-12 1-1',c[2],.65,.75)+l('M-5-22Q-7-13-4-6',c[2],.55,.69);}
  else{b=e(0,-6,8.1,8.4,fill,c[0],.42)+p('M-2-13L-1-15L0-13L2-14L2-12L0-11Z',mix(c[0],'#594737',.37))+l('M-5-10Q-6-7-5-5',c[2],1.1,.65);}
  return g(b,x,y,ang,scale);};
  for(let i=1;i<nodes.length;i++){const [x,y]=nodes[i],t=(i-1)/(nodes.length-2),side=i%2?-1:1,xx=x+side*(22-8*t+(rnd(i,2)-.5)*5),yy=y-8-rnd(i,3)*6,scale=(1-.24*t)*(.88+rnd(i,8)*.22);support+=stem(`M${xy(x,y)}Q${xy(x+(xx-x)*.55,y-4)} ${xy(xx,yy)}`,1.3,false);art+=fruit(xx,yy,scale,pod?side*(25+i%3*6):side*12);if(!pod&&[2,4,5].includes(i)){const xx2=xx+side*10,yy2=yy-9;support+=stem(`M${xy(x,y)}Q${xy(xx,y-6)} ${xy(xx2,yy2)}`,.9,false);art+=fruit(xx2,yy2,scale*.79,0);}}
 }else if(id==='wheat'){
  const nodes=[[0,76],[-2,50],[0,26],[1,10],...Array.from({length:12},(_,i)=>[n(1+i*.23),n(10-i*5.25)])];support=stem('M'+nodes.map(a=>xy(...a)).join('L'),2.3,false);
  const strip='M0 0C-3-12-3-32 0-48Q4-30 0 0Z';art+=`<g data-leaf-form="strap">`+g(p(strip,mix(c[0],'#8b9561',.55))+l('M0 0L0 -44',c[2],.4,.55),0,65,-34)+g(p(strip,mix(c[0],'#8b9561',.47)),0,58,32,.8)+'</g>';
  for(let i=0;i<12;i++){const x=n(1+i*.23),y=n(10-i*5.25),t=i/11;for(const side of [-1,1]){const xx=x+side*(4.9-2.2*t),yy=y-2,s=1-.37*t;support+=stem(`M${xy(x,y)}L${xy(xx,yy)}`,.75,false);const f=grad('grain-'+i+'-'+side,[[0,c[0]],[.41,c[1]],[.7,mix(c[1],c[2],dim?.8:.58)],[1,c[2]]]);const h=p('M0 1C-5-2-6-10-2-15Q0-18 2-15C6-10 5-2 0 1Z',f,c[0],.48)+l('M0 0Q-1-9 0-15',c[0],.51,.62)+l('M-2-3Q-4-8-2-12',c[2],.6,.72)+l('M0 -15Q0-22 1-31',c[1],.61,.9);art+=g(h,xx,yy,side*29,s);}}
 }else if(id==='pampas'){
  const heads=[[-23,-10,-13,.76],[3,-5,3,.94],[24,5,17,.70]],f=grad('plume',[[0,c[0]],[.42,c[1]],[.84,c[2]],[1,mix(c[1],c[2],.6)]]);
  for(let k=0;k<heads.length;k++){const [x,y,a,s]=heads[k];support+=stem(`M0 76Q${xy(x*.35,35)} ${xy(x,y)}`,2,false);let h=p('M0 1C-9-8-17-26-15-42Q-14-61-2-77Q7-65 13-46C19-26 11-9 0 1Z',f,'none',.1,.72),parts=['','',''];for(let j=0;j<365;j++){const t=rnd(j,k+9),v=rnd(j,k+31)*2-1,w=17*Math.sin(Math.PI*t)**.72,xx=w*v,yy=-77*t,dx=Math.sign(v)*(4+rnd(j,15)*8)*(1-t*.43),dy=5+rnd(j,16)*10;parts[j%3]+=`M${xy(xx*.56,yy+4)}Q${xy(xx,yy)} ${xy(xx+dx,yy-dy)}`;}h+=l(parts[0],c[0],.41,.45)+l(parts[1],c[1],.52,.76)+l(parts[2],c[2],.5,.9);art+=g(h,x,y,a,s);}
  support+=`<g data-leaf-form="strap">`+p('M0 76Q-22 62-37 44Q-15 55 0 76Z',mix(c[0],'#889264',.48))+p('M0 76Q17 60 29 37Q20 65 0 76Z',mix(c[0],'#889264',.54))+'</g>';
 }else throw Error(id);
 return `<defs>${defs}</defs><g id="${key}-art"><g data-attachment="botanical" data-joint="0 76" data-greenery-refinement="${id}"${dim?` data-relief-source="${id}"`:""}>${support}${art}</g></g>`;
}


 // A cut red watermelon wedge, with a curved peel and a visible rear cut plane.
 // The support meets the established joint at (0,76); it is separated behind
 // the fruit in the editor just like the other rear-mounted botanical artwork.
 function watermelonArt(key){
  const K='melon-'+key, U=s=>'url(#'+K+'-'+s+')';
  const face='M-48 -19Q-2 -22 48 -16C44 10 24 34 -1 35C-26 35 -43 12 -48 -19Z';
  const peel='M-55 -23Q-3 -27 55 -20C51 15 28 43 -1 44C-30 43 -49 17 -55 -23Z';
  const pith='M-51 -21Q-2 -25 51 -18C47 13 26 39 -1 40C-29 39 -46 15 -51 -21Z';
  const gradient=(s,stops,rad=false)=>'<'+(rad?'radialGradient':'linearGradient')+' id="'+K+'-'+s+'" '+(rad?'cx=".36" cy=".15" r=".90"':'x1=".1" y1="0" x2=".86" y2="1"')+'>'+stops.map(([t,c])=>'<stop offset="'+t+'" stop-color="'+c+'"/>').join('')+'</'+(rad?'radialGradient':'linearGradient')+'>';
  const defs='<defs>'+gradient('peel',[[0,'#8cad54'],[.43,'#538343'],[1,'#254c34']])+gradient('pith',[[0,'#faf0c7'],[.59,'#e2e6b4'],[1,'#a9bd78']])+gradient('flesh',[[0,'#ffafa1'],[.27,'#ed7979'],[.62,'#d94b5a'],[1,'#ae3649']],true)+gradient('back',[[0,'#f69d8e'],[.68,'#d75a65'],[1,'#a93d4b']])+gradient('seed',[[0,'#88634c'],[.38,'#543631'],[1,'#2d2627']])+gradient('skin',[[0,'#467b43'],[.55,'#355f39'],[1,'#23452e']])+'<clipPath id="'+K+'-fleshclip"><path d="'+face+'"/></clipPath><clipPath id="'+K+'-peelclip"><path d="'+peel+'"/></clipPath></defs>';
  const support='<g data-attachment="botanical" data-joint="0 76" data-local-support="">'+path('M-1.3 76Q-1.9 54 -1.1 35L1.1 35Q1.8 55 1.3 76Z','#9f8058','stroke="#735b41" stroke-width=".45"')+line('M0 76Q-.4 54 0 35','#d2b58a',.52,.86)+'</g>';
  // A thin rear wedge is displaced upward and right, giving real thickness.
  let body=path('M-55 -23L-47 -29Q4 -33 62 -26C57 8 35 37 6 38L-1 44Q31 44 48 19Q60 0 62 -26L55 -20C51 15 28 43 -1 44C-30 43 -49 17 -55 -23Z',U('skin'),'stroke="#355739" stroke-width=".72"')+
    path('M-55 -23L-47 -29Q4 -33 62 -26L55 -20Q-3 -27 -55 -23Z',U('back'),'stroke="#aa4d50" stroke-width=".55"')+
    line('M-47 -29Q4 -32 60 -26','#ffd2ad',.65,.65)+
    path(peel,U('peel'),'stroke="#315539" stroke-width=".85"');
  let stripes='';
  for(let i=0;i<13;i++){const a=(i+.5)*Math.PI/13,x=q(-55*Math.cos(a)),y=q(-21+65*Math.sin(a)),x2=q(-46*Math.cos(a)),y2=q(-20+54*Math.sin(a));stripes+=path('M'+q(x-1.3)+' '+y+'Q'+q((x+x2)/2-1)+' '+q((y+y2)/2)+' '+q(x2-1)+' '+y2+'L'+q(x2+1)+' '+q(y2-.7)+'Q'+q((x+x2)/2+1.5)+' '+q((y+y2)/2)+' '+q(x+1.4)+' '+y+'Z','#315f3c','opacity=".72"');}
  body+='<g clip-path="url(#'+K+'-peelclip)">'+stripes+'</g>'+path(pith,U('pith'),'stroke="#8fa45e" stroke-width=".45"')+path(face,U('flesh'),'stroke="#ca5f63" stroke-width=".55"');
  let grain='',fibers='';
  for(let i=0;i<620;i++){const x=q(-50+100*rnd(i,31)),y=q(-23+62*rnd(i,32));grain+='M'+x+' '+y+'q'+q(.25+rnd(i,33)*.45)+' '+q(-.6-rnd(i,34)*.65)+' '+q(.62+rnd(i,35)*.85)+' '+q(-.3-rnd(i,36)*.45);}
  for(let i=0;i<23;i++){const a=Math.PI*(i+.5)/23,x=q(-44*Math.cos(a)),y=q(-18+50*Math.sin(a));fibers+='M'+q(x*.24)+' '+q(-16+((y+18)*.20))+'Q'+q(x*.64)+' '+q(-15+(y+18)*.55)+' '+x+' '+y;}
  body+='<g clip-path="url(#'+K+'-fleshclip)" data-watermelon-flesh="">'+line(grain,'#ffe0bd',.39,.44)+line(fibers,'#ffb2a0',.50,.37);
  // Two uneven radial seed rows, with tapered seeds oriented away from the core.
  const seeds=[[-31,-7,.79],[-19,-9,.93],[-6,-7,.86],[10,-8,.92],[24,-5,.85],[34,0,.74],[-26,8,.84],[-13,14,.95],[1,17,.96],[14,14,.87],[27,9,.86],[-14,25,.68],[0,28,.72],[13,23,.68]];
  for(let i=0;i<seeds.length;i++){const [x,y,s]=seeds[i],a=q(Math.atan2(-x,y+25)*180/Math.PI+(rnd(i,42)-.5)*16);body+=g(path('M0 -4C-2.6 -1.4 -3.1 1.7 -1.1 3.3Q1.2 4.7 2.3 1.7Q2.9 -.6 0 -4Z',U('seed'),'stroke="#5d3834" stroke-width=".35"')+line('M-.8 -1.9Q-1.6 .7 -.8 2.2','#c89976',.48,.67),'translate('+x+' '+y+') rotate('+a+') scale('+s+')').replace('<g ','<g data-watermelon-seed="" ');}
  body+=line('M-46 -18Q-2 -21 46 -15','#ffc7ae',.73,.66)+'</g>'+line('M-50 -19C-43 13 -26 37 -1 39Q25 38 43 12','#f5edc6',.53,.62);
  return defs+support+'<g data-watermelon-fruit="slice">'+body+'</g>';
 }

export function assetMarkup(id,options={}){
 const a=catalog[id];if(!a)throw Error('Unknown catalog asset '+id);
 const c=options.colors??a.colors, key=options.key??id, gradient='floral-'+key, fill='url(#'+gradient+')', f=a.family;
 if(id==='watermelon')return '<g id="'+key+'-art">'+watermelonArt(key)+'</g>';
 if(f==='makeup')return makeupArt(id,key,options.colors??(id==='makeupFoundation'||id==='makeupConcealer'?['#76523e','#bc9476','#f1d5b7']:c));
 if(options.stage!=='bud'&&options.stage!=='half'&&['calla','craspedia','delphinium','stock','anthurium','cosmos','strawflower','queenAnne'].includes(id))return round8Artwork(id,c,key);
 if(options.stage!=='bud'&&options.stage!=='half'&&['lilyValley','hibiscus','zinnia'].includes(id))return round11Artwork(id,c,key);
 if(["reliefBerry","reliefOlive","reliefSeedPods","reliefWheat","reliefSilverEucalyptus","berry","pampas","seedPods","silverEucalyptus","wheat"].includes(id))return finishGreenery(a.source??id,c,key,a.category==='3D greenery');
 let art;
 if(a.category==='Accessories')art=accessory(f,c,fill);
 else if(id==='tulip')art=tulipArt(c,fill,options.stage);
 else if(id==='lotus')art=lotusProfile(c,fill,options.stage);
 else if(['peony','ranunculus','camellia','gardenia','dahlia','pomDahlia','marigold'].includes(id))art=specimenBloom(id,c,key,options.stage);
 else if(id==='anemone')art=anemoneSpecimen(c,fill);
 else if(id==='sweetPea')art=sweetPeaArt(c,fill);
 else if(id==='orchid')art=mothOrchid(c,key);
 else if(id==='hydrangea')art=mophead(c,key);
 else if(id==='lavender')art=lavenderSpecimen(c,fill);
 else if(id==='goldenrod')art=goldenrodArt(c,fill,key);
 else if(['snapdragon','delphinium','gladiolus','foxglove','stock','yellowFreesia','driedLavender'].includes(id))art=lateSpike(id,c,fill,key);
 else if(['birdParadise','calla','anthurium','protea','magnolia','hibiscus'].includes(id))art=exoticArt(id,c,fill);
 else if(id==='lilyValley')art=connectedBell(c,fill);
 else if(id==='snowdrop')art=snowdropArt(c,fill);
 else if(['hydrangea','queenAnne','jasmine','forgetMeNot','waxflower'].includes(id))art=structuralSpray(id,c,fill,key);
 else if(id==='lychee')art=lycheeArt(key);
 else if(a.source)art=expandedReliefArt(a.source,key,c,a.category);
 else if(a.category==='3D flowers')art=reliefFlowerArt(id,key);
 else if(a.category==='Greenery')art=connectedGreenery(id,c,fill);
 else if(['cluster','branch','spray','sprayRay','umbel'].includes(f))art=spray(f,c,fill);
 else if(f.startsWith('spike')||f==='foxglove')art=spike(f,c,fill,id);
 else if(f==='bells')art=bells(c,fill);
 else if(f==='pincushion')art=pincushionArt(id,c,fill);
 else if(['cup','anthurium','calla','bird','protea','hibiscus','magnolia','orchid','sweetPea'].includes(f))art=cup(f,c,fill);
 else art=radial(f,c,fill,options.stage,id);
 if(id!=='tulip'&&options.stage==='bud'&&stageable(id))art=path('M0 39C-25 23 -29 -17 -12 -36Q0 -45 12 -36C29 -17 25 23 0 39Z',fill,'stroke="'+c[0]+'" stroke-width="1"')+line('M0 37Q-16 7 -9 -30',c[2],1.6,.8)+line('M0 37Q17 6 10 -30',c[0],.9,.55)+path('M0 42Q-22 28 -18 9Q-7 18 0 34Q9 16 18 10Q20 30 0 42Z','#71874e');
 else if(id!=='tulip'&&options.stage==='half'&&f==='cup')art=g(art,'scale(.8 .95)');
 if(a.category==='Flowers')art=mountedFlower(id,a,art,options.stage);
 if(a.category==='Accessories')art=mountedAccessory(f,c,fill,art);
 if(a.category==='Greenery')art='<g data-attachment="botanical" data-joint="0 76">'+art+'</g>';
 if(a.category==='Accessories'||['cup','anthurium','calla','bird','bells','foxglove','spike','spikeCup','berry','pods'].includes(f))art=surfaceFinish(art,key,c,a.category,f);
 return grad(gradient,[mix(c[0],'#46382e',.12),mix(c[1],'#b6a184',.09),mix(c[2],'#fff2d6',.12)],true)+'<g id="'+key+'-art">'+art+'</g>';
}
export const jointFor=id=>catalog[id]?[0,ATTACH_Y,0,1]:null;

export const stageable=id=>['cup','ruffle','rosette','camellia','lotus','dahlia'].includes(catalog[id]?.family);
const pink=['#9c345f','#e67ba3','#ffd5e2'], white=['#b3ae8b','#e9e6cc','#fffdf4'], yellow=['#ac741f','#edbe53','#fff0a8'], lavender=['#59428c','#9e8acb','#e5d5fb'], red=['#7f263d','#c64e60','#f9a7ab'], peach=['#a35f43','#e9a47e','#ffe0be'], blue=['#3c659b','#8cb5df','#e3efff'];
export function paletteOptions(id){
 const a=catalog[id];if(a?.family==='makeup')return makeupPaletteOptions(id);if(!a||a.category!=='Flowers')return {};
 const families={
  cup:{ivory:white,crimson:red,sunny:yellow,lavender},ruffle:{ivory:white,blush:pink,peach,crimson:red},rosette:{ivory:white,blush:pink,sunny:yellow,peach},
  cluster:{ivory:white,blush:pink,lavender,blue},ray:{blush:pink,sunny:yellow},anemone:{ivory:white,crimson:red,lavender},dahlia:{ivory:white,crimson:red,peach,sunny:yellow},
  orchid:{ivory:white,blush:pink,lavender},lotus:{ivory:white,blush:pink},camellia:{ivory:white,crimson:red,blush:pink},hibiscus:{sunny:yellow,blush:pink,crimson:red},
  magnolia:{ivory:white,blush:pink},spray:{ivory:white,blush:pink,lavender},spikeStar:{ivory:white,blue,lavender},spikeCup:{ivory:white,peach,crimson:red},
  spikeTrumpet:{ivory:white,sunny:yellow,blush:pink},foxglove:{ivory:white,blush:pink,lavender},sweetPea:{ivory:white,lavender,blush:pink},cosmos:{ivory:white,blush:pink,crimson:red},
  zinnia:{sunny:yellow,crimson:red,peach},calla:{ivory:white,crimson:red,sunny:yellow},anthurium:{ivory:white,blush:pink,crimson:red},branch:{ivory:white,blush:pink},
  pincushion:{ivory:white,lavender,blush:pink}
 };
 return families[a.family]??{};
}
