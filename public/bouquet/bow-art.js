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
 let defs='<linearGradient id="'+gid+'" x1=".1" y1="1" x2=".8" y2="0"><stop stop-color="'+dark+'"/><stop offset=".28" stop-color="'+c[1]+'"/><stop offset=".48" stop-color="'+light+'"/><stop offset=".72" stop-color="'+c[1]+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>';
 if(id==='gingham')defs+='<pattern id="ribbon-gingham-check" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#ffece9"/><path d="M0 2.5H10M2.5 0V10" stroke="#c45d7a" stroke-opacity=".48" stroke-width="5"/></pattern>';
 const surface=id==='gingham'?'url(#ribbon-gingham-check)':paint;
 const edge='stroke="'+dark+'" stroke-width=".9" stroke-linejoin="round"';
 const loop=p('M-4 0C-28 15 -64 9 -69 -12C-73 -33 -57 -40 -40 -30Q-17 -18 -4 0Z',surface,edge)+p('M-6 -2Q-37 -15 -58 -19Q-40 -7 -12 2Z',dark,'opacity=".58"')+l('M-64 -13Q-61 -31 -43 -27Q-22 -17 -7 -3',light,1.9,.76)+l('M-60 1Q-37 10 -12 2',light,.85,.6);
 const tail=(side,long=false)=>group(p(long?'M-8 1Q-22 34 -34 99L-48 86 -62 93Q-50 48 -19 1Z':'M-7 1Q-24 26 -40 74L-49 64 -65 72Q-50 27 -18 0Z',surface,edge)+l(long?'M-14 5Q-31 47 -43 88':'M-15 4Q-32 32 -49 64',light,2,.65)+l('M-19 7Q-37 26 -43 46',dark,1,.5),'scale('+side+' 1)');
 let art='';
 if(id==='frenchKnot'){
  const d='M0 0C-15 -17 -48 -19 -48 -1C-49 14 -15 12 0 0C17 -18 47 -20 48 -3C49 13 16 12 0 0Q-4 32 -30 60M4 1Q18 27 33 56';
  art=l(d,dark,8)+l(d,c[1],5)+l(d,light,1.4,.9)+p('M-8 -4Q0 -13 9 -4L8 7Q0 12 -8 6Z',paint,edge);
 }else if(id==='curled'){
  art=repeat(6,i=>{const x=-53+i*21;return l('M0 -1C'+x+' -44 '+x+' 15 0 4C'+x+' 24 '+(x-12)+' 36 '+x+' 45S'+(x+18)+' 67 '+x+' 80',dark,5,.8)+l('M0 -1C'+x+' -44 '+x+' 15 0 4C'+x+' 24 '+(x-12)+' 36 '+x+' 45S'+(x+18)+' 67 '+x+' 80',light,2.5,.9);});
 }else if(id==='pomPom'||id==='rosette'){
  art='<g data-bow-tails="true">'+tail(1)+tail(-1)+'</g>'+repeat(id==='pomPom'?9:12,i=>group(loop,'rotate('+(i*360/(id==='pomPom'?9:12))+') scale('+(id==='pomPom'?.58:.45)+')'))+repeat(5,i=>group(loop,'rotate('+(i*72+18)+') scale(.31)'));
 }else{
  art='<g data-bow-tails="true">'+tail(1,id==='longTail')+tail(-1,id==='longTail')+'</g>'+loop+group(loop,'scale(-1 1)');
  if(id==='doubleLoop'||id==='twoTone')art+=group(loop,'rotate(-12) scale(.7 .82)')+group(loop,'rotate(12) scale(-.7 .82)')+(id==='twoTone'?p('M-6 -1Q-32 -27 -52 -16Q-35 -4 -6 2M6 -1Q32 -27 52 -16Q35 -4 6 2','#e5bd82','opacity=".75"'):'');
  if(id==='lace')art+=repeat(11,i=>'<circle cx="'+(-60+i*12)+'" cy="'+(-18+Math.abs(i-5)*1.7)+'" r="3" fill="#fffdf1" stroke="'+dark+'" stroke-width=".5"/>')+l('M-61 -7Q-39 2 -13 1M13 1Q39 2 61 -7',light,2);
  if(id==='velvet')art+=l('M-65 -15Q-32 -10 -7 -1M65 -15Q32 -10 7 -1',c[1],4,.55);
 }
 art+='<rect x="-9" y="-9" width="18" height="19" rx="5" fill="'+paint+'" stroke="'+dark+'" stroke-width=".8"/>'+l('M-5 -7Q-3 0 -5 7',light,1.2,.75);
 if(id==='pearl')art+='<circle r="7" fill="#f6efe4" stroke="#b3a798" stroke-width=".8"/><circle cx="-2" cy="-2" r="2.5" fill="#fff"/>';
 if(id==='organza')art='<g opacity=".76">'+art+'</g>';
 return defs+'<g id="bow-art-'+id+'" transform="translate(238 492)">'+art+'</g>';
}
