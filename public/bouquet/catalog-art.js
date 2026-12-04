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
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const ellipse=(x,y,rx,ry,fill,extra='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+extra+'/>';
const circle=(x,y,r,fill,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+extra+'/>';
const g=(markup,tr='')=>'<g transform="'+tr+'">'+markup+'</g>';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rnd=(i,s=1)=>((Math.sin(i*127.1+s*311.7)*43758.5453)%1+1)%1;
const line=(d,c,w=1,opacity=1)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+opacity+'" stroke-linecap="round" stroke-linejoin="round"');
const grad=(id,c,radial=false)=>radial?'<radialGradient id="'+id+'" cx=".42" cy=".33" r=".76"><stop stop-color="'+c[2]+'"/><stop offset=".58" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+c[0]+'"/></radialGradient>':'<linearGradient id="'+id+'" x1=".12" y1="1" x2=".82" y2="0"><stop stop-color="'+c[0]+'"/><stop offset=".48" stop-color="'+c[1]+'"/><stop offset=".84" stop-color="'+c[2]+'"/><stop offset="1" stop-color="'+c[1]+'"/></linearGradient>';
const star=(r,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n-Math.PI/2,rr=i%2?r*.43:r;return (i?'L':'M')+(Math.cos(a)*rr).toFixed(2)+' '+(Math.sin(a)*rr).toFixed(2);}).join('')+'Z';
const leaf=(len,width,fill,vein='#bac49a',cut=false)=>path('M0 0C'+(-width*.8)+' '+(-len*.22)+' '+(-width)+' '+(-len*.66)+' 0 '+(-len)+'C'+width+' '+(-len*.62)+' '+(width*.8)+' '+(-len*.2)+' 0 0Z',fill)+line('M0 0Q-2 '+(-len*.45)+' 0 '+(-len),vein,.9,.8)+seq(4,i=>{const y=-len*(.22+i*.15);return line('M0 '+y+'q'+(-width*.3)+' -2 '+(-width*.55)+' '+(-len*.12)+'M0 '+y+'q'+width*.3+' -2 '+width*.55+' '+(-len*.12),vein,.65,.55);});
function petal(shape,r,fill,stroke,light){
 const w=r*.54;
 const d=shape==='point'?'M0 5C'+(-w)+' '+(-r*.22)+' '+(-w*.72)+' '+(-r*.76)+' 0 '+(-r)+'C'+(w*.72)+' '+(-r*.76)+' '+w+' '+(-r*.22)+' 0 5Z':shape==='ruffle'?'M0 5C'+(-w)+' '+(-r*.21)+' '+(-w*1.2)+' '+(-r*.72)+' '+(-w*.65)+' '+(-r*.88)+'Q'+(-w*.4)+' '+(-r*1.04)+' 0 '+(-r*.95)+'Q'+(w*.42)+' '+(-r*1.06)+' '+(w*.7)+' '+(-r*.88)+'C'+(w*1.25)+' '+(-r*.62)+' '+w+' '+(-r*.18)+' 0 5Z':'M0 5C'+(-w)+' '+(-r*.2)+' '+(-w*1.1)+' '+(-r*.66)+' '+(-w*.58)+' '+(-r*.88)+'Q0 '+(-r*1.08)+' '+(w*.58)+' '+(-r*.88)+'C'+(w*1.1)+' '+(-r*.66)+' '+w+' '+(-r*.2)+' 0 5Z';
 return path(d,fill,'stroke="'+stroke+'" stroke-opacity=".45" stroke-width=".7"')+line('M0 1Q'+(-w*.13)+' '+(-r*.48)+' '+(-w*.14)+' '+(-r*.83),light,.8,.65)+line('M1 0Q'+w*.26+' '+(-r*.37)+' '+w*.4+' '+(-r*.66),stroke,.6,.24);
}
function radial(f,c,fill,stage='open'){
 const isRay=['ray','cosmos','anemone','zinnia'].includes(f), narrow=f==='dahlia', ruffle=f==='ruffle', lotus=f==='lotus', camellia=f==='camellia';
 const rings=stage==='half'?3:isRay?(f==='zinnia'?3:1):f==='rosette'?6:ruffle?5:narrow?5:lotus?3:camellia?4:3;
 let out='';
 for(let l=0;l<rings;l++){
  const n=isRay?(f==='ray'?19:f==='cosmos'?8:f==='anemone'?9:14-l*2):narrow?18-l*2:Math.max(5,12-l);
  const radius=(f==='ray'?46:51)*(stage==='half'?.78:1)*(1-l/(rings+1)*.88);
  out+=seq(n,i=>{const a=i*360/n+l*19+(rnd(i,l+3)-.5)*8;const shape=narrow||lotus?'point':ruffle||f==='cosmos'?'ruffle':'round';return g(petal(shape,radius,fill,c[0],c[2]),'rotate('+a+') scale('+(narrow?.61:isRay&&f==='ray'?.45:.9+rnd(i,l)*.16)+' '+(.88+rnd(i,l+8)*.14)+')');});
 }
 if(f==='rosette'||ruffle||camellia||narrow){out+=seq(5,i=>g(petal('ruffle',9,fill,c[0],c[2]),'rotate('+i*72+')'));return out;}
 const core=f==='anemone'?'#3c3047':f==='lotus'?'#c9a646':'#b8933f';out+=circle(0,0,f==='anemone'?13:10,core)+seq(38,i=>{const a=i*2.399,r= Math.sqrt(i/38)*10;return circle(Math.cos(a)*r,Math.sin(a)*r,.8+(i%3)*.2,i%3?'#f0cb65':'#76613c');});return out;
}
function smallFlower(c,fill,ray=false){
 return seq(ray?10:5,i=>g(petal('round',ray?13:10,fill,c[0],c[2]),'rotate('+i*360/(ray?10:5)+') scale('+(ray?.48:.85)+' 1)'))+circle(0,0,3.2,'#d9b658')+circle(-.8,-.9,1,'#fff2b3');
}
function spray(f,c,fill){
 const points=f==='cluster'?[[0,-38],[-22,-26],[22,-26],[-39,-8],[-15,-6],[12,-8],[36,-6],[-27,15],[1,17],[27,17],[-9,37]]:f==='branch'?[[-39,-40],[9,-53],[39,-30],[-26,-10],[23,4],[-7,22]]:[[-28,-39],[0,-48],[28,-34],[-39,-5],[-11,-14],[18,-3],[39,14],[-14,22]];
 let out=f==='cluster'?'':seq(points.length,i=>line('M0 54Q'+points[i][0]*.55+' 17 '+points[i][0]+' '+points[i][1],'#71845a',1.5,.9));
 if(f==='branch')out+=line('M-20 54Q-8 2 10 -60','#8e6951',3,1);
 return out+points.map(([x,y],i)=>g(smallFlower(c,fill,f==='sprayRay'),'translate('+x+' '+y+') rotate('+(i*37)+') scale('+(f==='cluster'?1.35:f==='branch'?1.24:.68+rnd(i)*.4)+')')).join('');
}
function spike(f,c,fill){
 let out=line('M0 60Q-6 0 3 -72','#647a48',2.5);
 const n=f==='spike'?11:8;
 for(let i=0;i<n;i++){
  const y=40-i*104/(n-1),w=1-i/n*.48;
  for(const side of [-1,1]){
   const x=side*(f==='spike'?8:14)*w;
   let flower=f==='spike'?ellipse(0,0,4.2,10,fill,'stroke="'+c[0]+'" stroke-width=".6"')+line('M-1 -6Q2 0 0 6',c[2],.7,.8):f==='foxglove'?path('M-9 -8Q0 -16 9 -8L13 7Q0 17 -13 7Z',fill,'stroke="'+c[0]+'" stroke-width=".7"')+ellipse(0,7,9,3,c[0])+seq(4,j=>circle(-5+j*3,4+(j%2)*3,.8,c[2])):f==='spikeTrumpet'?g(petal('ruffle',18,fill,c[0],c[2]),'rotate(-30)')+g(petal('round',17,fill,c[0],c[2]),'rotate(30)')+ellipse(0,0,5,3,'#eed287'):smallFlower(c,fill,f==='spikeStar');
   out+=g(flower,'translate('+x+' '+y+') rotate('+(side*(f==='spike'?30:16))+') scale('+w+')');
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
function foliage(f,c,fill){
 const base=line('M-5 61Q8 4 0 -72',c[0],2.3,.9);
 if(f==='fern'||f==='leafSpray'||f==='roundLeaf'||f==='ivy'||f==='vine'){
 const n=f==='fern'?13:f==='vine'?9:6;
 return base+seq(n,i=>{const y=45-i*105/(n-1),scale=1-i/n*.58;return [-1,1].map((side,j)=>g(f==='roundLeaf'?ellipse(0,-16,13,17,fill,'stroke="'+c[0]+'" stroke-width=".7"')+line('M0 0V-30',c[2],.7,.6):f==='ivy'?path('M0 0Q-24 -6 -27 -22L-13 -20 -18 -42 -3 -33 0 -49 9 -32 22 -40 15 -19 28 -20Q21 -3 0 0Z',fill)+line('M0 0V-43',c[2],1,.6):leaf(f==='fern'?43:45,f==='fern'?5:12,fill,c[2]),'translate('+((i%2)*2)+' '+(y+j*3)+') rotate('+(side*(f==='fern'?67:43))+') scale('+scale+')')).join('');});
 }
 if(f==='monstera')return path('M0 52Q-10 30 -28 14Q-63 4 -57 -28Q-51 -55 -19 -53L-12 -37 -5 -62Q23 -70 44 -49L28 -28 53 -36Q66 -5 40 12L21 7Q18 29 0 52Z',fill,'stroke="'+c[0]+'" stroke-width="1"')+line('M0 52Q-6 -6 1 -59',c[2],1.8,.8)+seq(5,i=>line('M-2 '+(30-i*17)+'Q-22 '+(22-i*17)+' -38 '+(11-i*17)+'M1 '+(29-i*17)+'Q23 '+(20-i*17)+' 41 '+(6-i*17),c[2],1,.7))+seq(3,i=>ellipse(-20+i*16,-15-i*9,3,11,'#143527','opacity=".8" transform="rotate(30 '+(-20+i*16)+' '+(-15-i*9)+')"'));
 if(f==='berry'||f==='pods')return base+seq(8,i=>{const a=i*2.4,x=Math.sin(a)*(18+i%3*8),y=29-i*12;return line('M0 '+(y+12)+'Q'+x*.4+' '+(y+4)+' '+x+' '+y,'#75844f',1.3)+ellipse(x,y,f==='berry'?7:8,f==='berry'?7:11,fill,'stroke="'+c[0]+'" stroke-width=".7"')+ellipse(x-2,y-3,2,3,c[2],'opacity=".8"')+line('M'+(x-3)+' '+(y-8)+'l6 0',c[0],1);});
 if(f==='wheat')return base+seq(12,i=>g(leaf(21,5,fill,c[2])+line('M0 -18L0 -34',c[1],.7),'translate(0 '+(19-i*6)+') rotate('+(i%2?38:-38)+') scale('+(1-i*.035)+')'));
 return base+seq(f==='plume'?80:38,i=>{const y=-65+rnd(i,4)*(f==='plume'?98:42),x=(rnd(i,8)-.5)*(f==='plume'?48:22)*(1-Math.abs(y+30)/100);return line('M0 '+(y+9)+'Q'+x*.55+' '+(y-4)+' '+x+' '+(y-15),i%3===0?c[2]:c[1],.8+rnd(i)*1.2,.7)+ellipse(x,y-9,1.3,4,fill,'transform="rotate('+(x*1.5)+' '+x+' '+(y-9)+')"');});
}
function accessory(f,c,fill){
 const heart='M0 19C-48 -12 -23 -39 0 -17C23 -39 48 -12 0 19Z';
 if(f==='tag'||f==='card'||f==='letter'){
 let out=f==='tag'?path('M-36 -24L-18 -43H22L38 -24V44H-36Z',fill,'stroke="'+c[0]+'" stroke-width="1.2"')+circle(0,-32,4,c[0])+line('M0 -32Q-30 -60 -2 -55',c[0],2):'<rect x="-49" y="-33" width="98" height="66" rx="5" fill="'+fill+'" stroke="'+c[0]+'" stroke-width="1.2"/>';
 if(f==='letter')out+=line('M-49 -33L0 8 49 -33M-49 33L-12 -3M49 33L12 -3',c[0],1,.7)+g(path(heart,'#bc546c'),'translate(0 7) scale(.38)');
 else out+=seq(4,i=>line('M-24 '+(-12+i*10)+'Q0 '+(-13+i*10)+' '+(24-i*5)+' '+(-12+i*10),c[0],1,.55))+g(path(heart,'#c76b87'),'translate(23 24) scale(.2)');
 return g(out,'rotate(-8)');
 }
 if(f==='butterfly')return seq(2,i=>g(path('M0 0C-12 -52 -62 -59 -51 -22Q-48 -5 -18 3C-53 13 -46 46 -20 36Q-5 24 0 0Z',fill,'stroke="'+c[0]+'" stroke-width="1.2"')+seq(5,j=>line('M-2 2Q-22 '+(-12+j*8)+' '+(-42+j*4)+' '+(-28+j*13),c[0],.9,.65))+seq(4,j=>circle(-35+j*5,-24+j*4,2.1,c[2])),'scale('+(i?-1:1)+' 1)'))+ellipse(0,0,3.5,21,c[0])+line('M0 -17Q-4 -30 -11 -31M0 -17Q4 -30 11 -31',c[0],1.4);
 if(f==='pearls')return seq(21,i=>{const x=-63+i*6.3,y=-20+49*Math.sin(i*Math.PI/20);return circle(x,y,4.8,fill,'stroke="'+c[0]+'" stroke-width=".55"')+circle(x-1.5,y-1.7,1.35,c[2]);});
 if(f==='heart')return line('M0 16V52','#a18858',2)+path(heart,fill,'stroke="'+c[0]+'" stroke-width="1.1"')+line('M-26 -12Q-25 -26 -12 -25',c[2],2,.8);
 if(f==='seal')return path('M0 -37Q18 -41 28 -25Q43 -18 35 2Q42 23 19 30Q8 44 -10 35Q-31 40 -37 17Q-48 4 -35 -15Q-33 -38 0 -37Z',fill,'stroke="'+c[0]+'" stroke-width="1.3"')+circle(0,0,26,'none','stroke="'+c[2]+'" stroke-opacity=".6" stroke-width="2"')+g(path(heart,'none','stroke="'+c[2]+'" stroke-width="2"'),'scale(.55)');
 if(f==='teddy')return ellipse(0,20,27,32,fill)+ellipse(-24,-31,13,13,fill)+ellipse(24,-31,13,13,fill)+ellipse(0,-11,32,28,fill,'stroke="'+c[0]+'" stroke-width="1"')+ellipse(0,0,15,11,c[2])+circle(-11,-13,3,'#49352b')+circle(11,-13,3,'#49352b')+ellipse(0,-4,5,3,'#49352b')+line('M0 -1V4Q-5 8 -9 4M0 4Q5 8 9 4','#49352b',1)+ellipse(-25,20,11,19,fill)+ellipse(25,20,11,19,fill)+ellipse(-15,44,13,10,c[1])+ellipse(15,44,13,10,c[1])+seq(23,i=>{const a=i*2.399,r=14+rnd(i)*10;return line('M'+Math.cos(a)*r+' '+(-10+Math.sin(a)*r)+'l2 -2',c[0],.65,.36);});
 if(f==='lace')return seq(12,i=>g(ellipse(0,-27,9,20,'none','stroke="'+c[1]+'" stroke-width="2"')+ellipse(0,-28,4,12,'none','stroke="'+c[2]+'" stroke-width="1.5"')+circle(0,-45,2,c[1]),'rotate('+i*30+')'))+circle(0,0,14,'none','stroke="'+c[1]+'" stroke-width="2"');
 if(f==='charm'||f==='stars')return seq(f==='stars'?3:1,i=>{const x=f==='stars'?i*34-34:0,y=f==='stars'?i%2*16:0;return line('M'+x+' -50V'+(y-21),c[0],1.5)+g(path(star(f==='stars'?19:31),fill,'stroke="'+c[0]+'" stroke-width="1"')+path(star(f==='stars'?12:21),'none','stroke="'+c[2]+'" stroke-width=".9"'),'translate('+x+' '+y+')');});
 if(f==='chocolate')return seq(3,i=>g('<rect x="-17" y="-25" width="34" height="50" rx="6" fill="'+fill+'" stroke="'+c[0]+'" stroke-width="1.2"/>'+seq(3,j=>line('M-13 '+(-14+j*12)+'H13',c[2],1,.6))+line('M0 -21V21',c[0],1,.6),'translate('+((i-1)*30)+' '+(i%2*-9)+') rotate('+((i-1)*12)+')'));
 return path('M-58 -34Q-25 -51 0 -27Q28 -52 58 -34L35 45Q0 58 -35 45Z',fill,'stroke="'+c[0]+'" stroke-width=".8"')+seq(12,i=>g(path(heart,c[0],'opacity=".25"'),'translate('+(-41+i%4*26)+' '+(-24+Math.floor(i/4)*26)+') scale(.18)'));
}
export function assetMarkup(id,options={}){
 const a=catalog[id];if(!a)throw Error('Unknown catalog asset '+id);
 const c=options.colors??a.colors, key=options.key??id, gradient='floral-'+key, fill='url(#'+gradient+')', f=a.family;
 let art;
 if(a.category==='Accessories')art=accessory(f,c,fill);
 else if(a.category==='Greenery')art=foliage(f,c,fill);
 else if(['cluster','branch','spray','sprayRay','umbel'].includes(f))art=spray(f,c,fill);
 else if(f.startsWith('spike')||f==='foxglove')art=spike(f,c,fill);
 else if(f==='bells')art=bells(c,fill);
 else if(f==='pincushion')art=circle(0,0,34,fill)+seq(83,i=>{const r=Math.sqrt(i/83)*32,a=i*2.399,x=Math.cos(a)*r,y=Math.sin(a)*r;return line('M'+x+' '+y+'l-1 -4',c[0],.8,.55)+circle(x-1,y-4,1.3+(i%3)*.2,c[2]);});
 else if(['cup','anthurium','calla','bird','protea','hibiscus','magnolia','orchid','sweetPea'].includes(f))art=cup(f,c,fill);
 else art=radial(f,c,fill,options.stage);
 if(options.stage==='bud'&&stageable(id))art=path('M0 39C-25 23 -29 -17 -12 -36Q0 -45 12 -36C29 -17 25 23 0 39Z',fill,'stroke="'+c[0]+'" stroke-width="1"')+line('M0 37Q-16 7 -9 -30',c[2],1.6,.8)+line('M0 37Q17 6 10 -30',c[0],.9,.55)+path('M0 42Q-22 28 -18 9Q-7 18 0 34Q9 16 18 10Q20 30 0 42Z','#71874e');
 else if(options.stage==='half'&&f==='cup')art=g(art,'scale(.8 .95)');
 return grad(gradient,c,true)+'<g id="'+key+'-art">'+art+'</g>';
}
export const jointFor=id=>{const a=catalog[id];if(!a||a.category==='Accessories')return null;return a.category==='Greenery'||a.family.startsWith('spike')||a.family==='foxglove'||a.family==='bells'||['spray','sprayRay','branch','umbel'].includes(a.family)?[0,54,0,1]:null;};

export const stageable=id=>['cup','ruffle','rosette','camellia','lotus','dahlia'].includes(catalog[id]?.family);
const pink=['#9c345f','#e67ba3','#ffd5e2'], white=['#b3ae8b','#e9e6cc','#fffdf4'], yellow=['#ac741f','#edbe53','#fff0a8'], lavender=['#59428c','#9e8acb','#e5d5fb'], red=['#7f263d','#c64e60','#f9a7ab'], peach=['#a35f43','#e9a47e','#ffe0be'], blue=['#3c659b','#8cb5df','#e3efff'];
export function paletteOptions(id){
 const a=catalog[id];if(!a||a.category!=='Flowers')return {};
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
