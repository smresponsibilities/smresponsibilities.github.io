// Bow artwork is anchored at (238,492), just like the existing paper wraps.
export const bowNames={doubleLoop:'Double-loop silk',organza:'Sheer organza',velvet:'Velvet',longTail:'Long-tail silk',pomPom:'Florist pom-pom',twoTone:'Two-tone ribbon',lace:'Lace bow',frenchKnot:'French knot',rosette:'Ribbon rosette',gingham:'Gingham bow',pearl:'Pearl-centred',curled:'Curled ribbon'};
const palettes={doubleLoop:['#8a4260','#d58da8','#ffd9e5'],organza:['#bca47c','#e6d2a5','#fff8e3'],velvet:['#391226','#76263e','#b45b6c'],longTail:['#466c59','#8dad92','#e0edcc'],pomPom:['#94662d','#d5a857','#ffdf9f'],twoTone:['#983e5b','#df85a1','#ffe0cf'],lace:['#b4a18b','#e0d0b8','#fff8e7'],frenchKnot:['#805e3e','#bf976c','#f2d7ac'],rosette:['#8c486b','#ce8ba9','#f8d4e1'],gingham:['#a84563','#e699af','#fff0ec'],pearl:['#594c79','#a79bc8','#e9ddf8'],curled:['#a77728','#d4a94e','#fff0a2']};
const p=(d,f,attrs='')=>'<path d="'+d+'" fill="'+f+'" '+attrs+'/>';
const l=(d,c,w=1,o=1)=>p(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-opacity="'+o+'" stroke-linecap="round"');
const group=(s,t='')=>'<g transform="'+t+'">'+s+'</g>';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function bowMarkup(id){
 const c=palettes[id];if(!c)throw Error('Unknown bow '+id);
 const gid='ribbon-'+id,paint='url(#'+gid+')',light=c[2],dark=c[0];
 let defs='<radialGradient id="'+gid+'-knot" cx=".28" cy=".21" r=".92"><stop stop-color="'+light+'"/><stop offset=".36" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient><linearGradient id="'+gid+'-fold" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+dark+'"/><stop offset=".35" stop-color="'+c[1]+'"/><stop offset=".52" stop-color="'+light+'"/><stop offset=".74" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><linearGradient id="'+gid+'" x1=".1" y1="1" x2=".8" y2="0"><stop stop-color="'+dark+'"/><stop offset=".28" stop-color="'+c[1]+'"/><stop offset=".48" stop-color="'+light+'"/><stop offset=".72" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>';
 if(id==='gingham')defs+='<pattern id="ribbon-gingham-check" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#ffece9"/><path d="M0 2.5H10M2.5 0V10" stroke="#c45d7a" stroke-opacity=".48" stroke-width="5"/></pattern>';
 const surface=id==='gingham'?'url(#ribbon-gingham-check)':paint;
 const edge='stroke="'+dark+'" stroke-width=".9" stroke-linejoin="round"';
 // Each ribbon silhouette has its own material-dependent edge and fold treatment.
 const q=n=>Math.round(n*100)/100;
 const profile={doubleLoop:[1,.91,1],organza:[1.04,1.08,.73],velvet:[.96,1.16,1],longTail:[.86,.72,1],pomPom:[.91,1.15,1],twoTone:[1,.94,1],lace:[1,.87,1],rosette:[.83,.92,1],gingham:[.91,1,1],pearl:[.89,1.06,1]}[id]??[1,1,1];
 const [loopX,loopY,materialOpacity]=profile;
 const face='M-3 1C-17 11 -37 17 -57 8C-72 1 -77 -16 -69 -29Q-63 -42 -49 -36C-30 -29 -16 -10 -3 1Z';
 const fold='M-4 0C-28 -3 -43 -9 -58 -21Q-63 -25 -64 -20Q-57 -5 -31 3Q-14 6 -4 0Z';
 const loopClip='ribbon-loop-clip-'+id;
 defs+='<clipPath id="'+loopClip+'">'+p(face,'white')+'</clipPath>';
 let fibers='',sheen='',stitch='';
 for(let i=0;i<24;i++){
  const t=(i+.5)/24, y=-32+t*48, x=-73+t*2;
  if(id==='velvet')fibers+='M'+q(x)+' '+q(y)+'Q-40 '+q(y*.5+4)+' -4 1';
  else if(id==='organza')fibers+='M'+q(x)+' '+q(y)+'Q-45 '+q(y*.75)+' -4 1';
  else fibers+='M'+q(x)+' '+q(y)+'C-48 '+q(y*.97)+' -22 '+q(y*.25)+' -4 1';
  if(i%3===0)sheen+='M'+q(x+3)+' '+q(y+1.8)+'Q-38 '+q(y*.6+1)+' -9 0';
  if(i%2===0)stitch+='M'+q(-70+i*2.85)+' '+q(-29+Math.sin(t*Math.PI)*-7)+'l.5 1.1';
 }
 const loop=p(face,surface,edge)+p(fold,'url(#'+gid+'-fold)','opacity="'+(id==='organza'?.37:.84)+'"')+
 '<g clip-path="url(#'+loopClip+')">'+l(fibers,dark,id==='velvet'?.58:.42,id==='organza'?.22:.32)+l(sheen,light,.52,id==='velvet'?.27:.64)+
 (id==='gingham'?l(stitch,dark,.6,.65):'')+'</g>'+
 l('M-69 -26Q-64 -37 -51 -33C-32 -27 -16 -11 -6 -1',light,id==='velvet'?1.25:2.1,.78)+
 l('M-58 7Q-40 15 -19 5M-48 -13Q-29 -3 -10 0',light,.85,.58)+
 l('M-63 -25Q-59 -10 -39 -5',dark,.8,.55);
 const tail=(side,long=false)=>{
  const shape=side===1?(long?'M-8 0C-17 30 -42 48 -31 100L-47 86 -64 94C-64 55 -38 18 -19 0Z':'M-7 0C-19 21 -40 44 -34 75L-49 65 -66 72C-60 38 -39 14 -18 0Z'):(long?'M-7 0C-16 25 -51 56 -45 106L-57 94 -70 102C-72 60 -44 17 -19 0Z':'M-7 0C-15 24 -46 36 -41 70L-54 60 -66 67C-63 40 -38 15 -18 0Z');
  const clip='ribbon-tail-'+id+'-'+(side===1?'l':'r');defs+='<clipPath id="'+clip+'">'+p(shape,'white')+'</clipPath>';
  let grain='';for(let i=0;i<18;i++){const t=i/17;grain+='M'+q(-7-13*t)+' 0C'+q(-19-16*t)+' 25 '+q(-35-20*t)+' 48 '+q(-30-36*t)+' '+(long?105:75);}
  return '<g data-ribbon-tail-side="'+side+'">'+group(p(shape,surface,edge)+p('M-18 0Q-44 23 -49 52Q-37 32 -10 0Z',dark,'opacity=".22"')+
  '<g clip-path="url(#'+clip+')">'+l(grain,dark,.4,.28)+l(long?'M-13 5C-23 39 -50 56 -43 89':'M-13 5C-23 27 -48 42 -44 65',light,1.8,.74)+'</g>'+
  l(long?'M-19 8Q-35 31 -44 50':'M-19 8Q-37 26 -43 46',dark,.85,.54),'scale('+side+' 1)')+'</g>';
 };
 const shaped=(markup,t='')=>group(group(markup,'scale('+loopX+' '+loopY+')'),t);
 let art='';
 if(id==='frenchKnot'){
  const d='M0 0C-15 -17 -48 -19 -48 -1C-49 14 -15 12 0 0C17 -18 47 -20 48 -3C49 13 16 12 0 0Q-4 32 -30 60M4 1Q18 27 33 56';
  art=l(d,dark,8)+l(d,c[1],5)+l(d,light,1.4,.9)+p('M-8 -4Q0 -13 9 -4L8 7Q0 12 -8 6Z',paint,edge);
 }else if(id==='curled'){
  const strands=[[-42,-32,-52,80],[-23,-20,-29,98],[12,-28,20,90],[42,-23,53,70]];
  art=strands.map(([x,top,tip,bottom],i)=>{
   const a='M'+(i-2)*2+' 2C'+x+' '+top+' '+(x*1.42)+' -1 '+(x*.6)+' 11Q'+(x*.3)+' 19 '+(x*.66)+' 30C'+(tip*1.42)+' 47 '+(tip*.45)+' 56 '+tip+' '+bottom;
   const b='M'+(x*.66)+' 30C'+(tip*1.42)+' 47 '+(tip*.45)+' 56 '+tip+' '+bottom;
   return l(a,dark,9,.95)+l(a,c[1],7,1)+l(b,light,4.8,.92)+l(a,light,1.05,.84)+p('M'+(tip-4)+' '+(bottom-2)+'l7 -3 1 8 -7 1Z',c[1],edge);
  }).join('')+p('M-5 2C-29 -6 -40 -30 -23 -35Q-7 -36 1 -6C14 -32 38 -37 42 -20Q44 -5 6 5Z',paint,edge)+l('M-5 0Q-19 -9 -24 -30M6 0Q23 -15 38 -20',light,1.2,.82);
 }else if(id==='pomPom'||id==='rosette'){
  art='<g data-bow-tails="true">'+tail(1)+tail(-1)+'</g>'+repeat(id==='pomPom'?9:12,i=>group(loop,'rotate('+(i*360/(id==='pomPom'?9:12))+') scale('+(id==='pomPom'?.58:.45)+')'))+repeat(5,i=>group(loop,'rotate('+(i*72+18)+') scale(.31)'));
 }else{
  art='<g data-bow-tails="true">'+tail(1,id==='longTail')+tail(-1,id==='longTail')+'</g>'+shaped(loop,'rotate(-5)')+shaped(loop,'rotate(7) scale(-.93 .96)');
  if(id==='doubleLoop'||id==='twoTone')art+=shaped(loop,'rotate(-18) scale(.72 .88)')+shaped(loop,'rotate(15) scale(-.62 .80)')+(id==='twoTone'?p('M-6 -1Q-32 -27 -52 -16Q-35 -4 -6 2M6 -1Q32 -27 52 -16Q35 -4 6 2','#e5bd82','opacity=".75"'):'');
  if(id==='lace')art+=repeat(17,i=>'<circle cx="'+(-64+i*8)+'" cy="'+(-18+Math.abs(i-8)*1.2)+'" r="3" fill="#fffdf1" stroke="'+dark+'" stroke-width=".5"/>')+l('M-61 -7Q-39 2 -13 1M13 1Q39 2 61 -7',light,2);
  if(id==='velvet')art+=l('M-65 -15Q-32 -10 -7 -1M65 -15Q32 -10 7 -1',c[1],4,.55);
 }
 art+=p('M-15 3Q-7 0 0 4Q8 0 16 4Q12 17 1 18Q-11 17 -15 3Z',dark,'opacity=".28"')+p('M-10 -7Q0 -11 9 -7Q15 2 8 12Q0 16 -10 9Z',dark,'opacity=".4"')+p('M-9 -8Q-2 -13 7 -9Q12 -2 8 10Q0 13 -9 7Q-13 0 -9 -8Z','url(#'+gid+'-knot)',edge)+l('M-6 -7Q-3 0 -6 7M-2 -9Q1 -2 -1 9M3 -9Q6 -2 4 8',light,.95,.68)+l('M-8 7Q0 12 8 10',dark,.7,.8)+l('M-8 -6Q-4 -8 0 -7M4 -7Q8 -5 9 -1',light,1.4,.85)+l('M-7 2Q0 5 7 2',dark,.6,.55);
 if(id==='pearl'){defs+='<radialGradient id="'+gid+'-pearl" cx=".3" cy=".25" r=".8"><stop stop-color="#fffef3"/><stop offset=".5" stop-color="#e8d9c8"/><stop offset="1" stop-color="#96869b"/></radialGradient>';art+='<circle r="7" fill="url(#'+gid+'-pearl)" stroke="#b3a798" stroke-width=".8"/><circle cx="-2" cy="-2" r="2.5" fill="#fff"/>';}
 if(id==='organza')art='<g opacity="'+materialOpacity+'">'+art+'</g>';
 return defs+'<g id="bow-art-'+id+'" transform="translate(238 492)">'+art+'</g>';
}
