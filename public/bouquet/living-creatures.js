import {woodlandArt,woodlandNames,woodlandSpecies} from './living-woodland-art.js?v=47';
import {gardenArt,gardenNames,gardenSpecies} from './living-garden-art.js?v=31';
// Original hand-authored geometry; no image files, external art or runtime randomness.
// Positive-x wing artwork. Both sides hinge on x=0; each species has independent fore/hind contours.
const p=(d,fill,stroke='none',w=.65)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
const lines=(d,c,w=.65)=>p(d,'none',c,w);
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const dots=(list,c)=>list.map(v=>dot(...v,c)).join('');
const eye=(x,y,r,colors)=>colors.map((c,i)=>dot(x,y,r*(1-i*.23),c)).join('');
const ink='#332b28';
const wings={
 monarch:{
  fore:'M1 -7C10 -29 29 -47 52 -47Q61 -40 57 -28C55 -14 43 -5 31 3L2 9Z',
  hind:'M2 5C18 -4 34 -2 45 9Q52 21 40 30Q26 42 12 29Q3 21 2 5Z',
  base:'#392a27',body:'#392b28',
  pigment:p('M5 -6Q24 -35 48 -42L51 -34Q42 -15 26 -4L6 3Z','#cf7138')+p('M8 8Q29 1 39 10Q47 19 34 28Q22 36 12 22Z','#e49a4e')+p('M8 -5Q25 -28 35 -31L24 -9L8 3Z','#f2b267')+p('M29 -8L42 -34L49 -38Q49 -22 36 -13Z','#d78843'),
  veins:'M4 3Q20 -12 49 -42M15 -9L25 -31M22 -15L40 -36M18 -10Q40 -5 54 -25M5 7Q24 12 43 9M7 10Q17 24 23 33M15 14Q29 17 39 25M21 17L36 12M30 -10L54 -13',
  marks:dots([[53,-39,1.7],[54,-33,1.4],[51,-26,1.5],[48,-20,1.2],[43,-14,1.2],[42,8,1.3],[45,14,1.4],[41,23,1.4],[34,29,1.3],[25,33,1.4],[17,28,1.1]],'#f5e6c9'),
  hatch:'M11 -3L18 -15M15 -2L22 -15M22 -2L31 -13M30 -4L38 -15M13 14L17 22M17 13L22 23M22 15L28 24'
 },
 morpho:{
  fore:'M1 -8Q7 -29 29 -44C44 -54 62 -47 66 -36C70 -24 55 -7 34 4L3 9Z',
  hind:'M2 7Q24 -2 44 5C58 10 63 23 49 36Q33 50 15 34Q3 24 2 7Z',
  base:'#202c3e',body:'#26333d',
  pigment:p('M5 -7Q14 -34 38 -45Q54 -49 60 -37C59 -20 37 -7 7 4Z','#3e81aa')+p('M6 8Q30 0 47 10Q57 19 44 31Q27 43 13 28Z','#427eab')+p('M8 -3Q27 -36 53 -40Q42 -16 8 -3Z','#87c1cc')+p('M9 10Q26 4 43 13L31 31Q19 26 9 10Z','#74aebf')+p('M36 -42Q51 -48 59 -38L50 -28Q45 -37 36 -42Z','#b8d4ce'),
  veins:'M4 3Q32 -19 60 -37M17 -8Q19 -25 32 -43M25 -14L46 -43M30 -13Q49 -13 58 -24M4 8Q26 15 51 17M11 11Q16 29 26 39M21 13Q37 23 42 34M26 14L47 9',
  marks:dots([[62,-36,1.3],[60,-29,1.2],[55,-20,1.1],[53,22,1.4],[48,29,1.3],[39,36,1.3]],'#b7c6bd'),
  hatch:'M13 -8L29 -31M19 -9L36 -34M25 -10L42 -34M31 -11L47 -33M13 13L24 29M18 12L31 30M24 12L38 26'
 },
 swallowtail:{
  fore:'M1 -6Q15 -31 56 -51L53 -35Q56 -20 40 -7L3 10Z',
  hind:'M2 7Q23 -3 42 4Q52 13 44 21L39 23L49 45Q42 47 33 30Q27 38 19 31L13 26Q3 20 2 7Z',
  base:'#3a3327',body:'#403b2c',
  pigment:p('M5 -5Q23 -32 49 -43Q48 -27 35 -11L7 3Z','#e7cc83')+p('M8 7Q29 -1 41 8Q48 18 33 24Q23 30 13 20Z','#e4c57a')+p('M22 -21L28 -28L25 -9L18 -5Z','#62543b')+p('M39 -34L44 -38L39 -16L33 -12Z','#61513c'),
  veins:'M4 3Q22 -13 50 -43M12 -5L17 -23M24 -13L36 -36M27 -11Q40 -6 48 -23M6 8Q25 12 43 10M11 13Q19 21 22 30M19 13Q32 19 37 26M35 25L46 43',
  marks:p('M22 27Q27 23 30 27L28 31Z','#8ab4b3')+p('M32 24Q37 19 40 21L37 27Z','#88adad')+eye(34,29,3.7,['#382e2b','#c27544','#e4ab58']),
  hatch:'M9 -5L18 -17M12 -4L21 -15M26 -9L33 -23M11 11L15 19M16 10L23 21M24 10L30 19'
 },
 paintedLady:{
  fore:'M1 -7Q16 -35 36 -42L48 -40Q58 -34 56 -24L52 -19L53 -13Q42 -4 28 1L2 9Z',
  hind:'M2 6Q20 -4 39 6L45 13L43 18L46 24Q33 40 17 30L11 27Q4 20 2 6Z',
  base:'#62413a',body:'#51443a',
  pigment:p('M5 -5Q17 -25 31 -32L40 -22L34 -15L44 -8L26 0L6 5Z','#c98957')+p('M7 7Q22 -1 37 9Q44 19 31 27Q18 33 11 21Z','#ce986b')+p('M9 -3L18 -16L24 -13L19 -4Z','#e5ad74')+p('M26 -27L35 -35L42 -28L35 -23Z','#dfaa76'),
  veins:'M4 3Q22 -12 49 -38M13 -6L21 -24M24 -12L35 -31M26 -11L48 -15M5 8Q22 11 40 9M10 12L18 28M19 12L30 28M26 13L42 19',
  marks:p('M39 -36L48 -33L46 -27L39 -29Z','#f3e9d6')+p('M49 -25L54 -24L51 -19L46 -19Z','#f3e9d6')+p('M43 -16L47 -14L43 -10L39 -12Z','#f4e4ce')+dots([[19,22,2.4],[25,25,2.6],[32,23,2.7],[37,17,2.3]],'#4a3831')+dots([[25,25,.8],[32,23,.8]],'#b2bac0'),
  hatch:'M10 -2L18 -12M15 -2L23 -11M28 -4L36 -9M12 12L17 20M17 12L23 21M24 12L29 19'
 },
 cabbageWhite:{
  fore:'M1 -6C7 -25 21 -39 40 -44Q56 -45 58 -33Q59 -20 44 -10L2 8Z',
  hind:'M2 6Q19 0 34 7C49 15 45 30 29 35Q11 38 5 22Z',
  base:'#827c68',body:'#6d6d58',
  pigment:p('M3 -6Q19 -39 40 -42Q54 -43 56 -32Q51 -17 30 -7L4 6Z','#eee6cd')+p('M4 7Q20 1 34 9Q44 17 37 28Q22 39 10 25Z','#e2ddbc')+p('M8 6Q19 5 30 9L17 27Z','#b9ba8e'),
  veins:'M4 2Q24 -13 53 -36M14 -6L22 -29M24 -13L37 -37M30 -13L52 -22M5 8Q21 13 40 17M10 10L18 31M19 13L29 31',
  marks:p('M40 -43Q56 -45 58 -33L52 -24L46 -30L42 -36Z','#57574e')+dots([[30,-17,3.2],[38,-9,2.6],[34,11,1.8]],'#817c66'),
  hatch:'M11 -5L17 -15M15 -5L22 -16M24 -7L32 -18M13 11L18 21M18 11L23 23M23 13L29 25'
 },
 peacock:{
  fore:'M1 -7Q11 -33 31 -41Q45 -49 55 -37L54 -30L59 -24L54 -17L56 -11Q43 -2 30 3L2 9Z',
  hind:'M2 6Q21 -2 39 5L48 11L46 18L49 23L41 32L32 35L24 33L18 35Q6 25 2 6Z',
  base:'#492e32',body:'#463632',
  pigment:p('M5 -6Q20 -35 38 -40Q49 -42 52 -33Q52 -14 28 -3L5 5Z','#ae563b')+p('M6 7Q28 0 42 10Q46 22 32 29Q17 35 9 22Z','#a45a43')+p('M8 -4L22 -22L31 -26L19 -4Z','#d08b52'),
  veins:'M4 3Q22 -10 49 -35M15 -6L22 -25M24 -12L35 -35M30 -12L50 -20M5 8Q23 13 43 12M11 12L19 29M19 12L32 28M29 13L43 24',
  marks:eye(39,-25,10,['#d2a365','#4e3a39','#7593a5','#302f3b'])+eye(33,18,10,['#b49b76','#41343a','#688596','#2e313d'])+p('M36 -29Q42 -31 45 -26L41 -25Z','#e9d9b3')+p('M30 14Q35 12 38 16L34 17Z','#d7c5a8'),
  hatch:'M10 -4L17 -16M15 -3L22 -15M21 -2L28 -12M11 11L16 21M16 11L23 25M21 11L26 22'
 },
 luna:{
  fore:'M1 -8Q17 -32 48 -39Q61 -41 67 -33Q57 -17 38 -10L2 7Z',
  hind:'M2 4Q24 -8 43 3Q51 11 41 20L31 23C43 38 33 45 44 55Q29 55 26 42Q23 27 15 25Q4 19 2 4Z',
  base:'#708768',body:'#b2b89a',moth:true,
  pigment:p('M4 -7Q27 -35 51 -37Q61 -37 63 -32Q46 -16 5 3Z','#c3d4a5')+p('M5 6Q24 -4 40 4Q47 11 34 20L28 22Q36 37 31 42L40 52Q29 46 25 35Q21 26 12 21Z','#b6c99c')+p('M12 -7Q29 -28 51 -32L41 -22L12 -4Z','#e3e5bb'),
  veins:'M4 2Q27 -17 62 -33M16 -8L24 -25M29 -14L43 -31M6 6Q25 9 42 9M11 9L20 22M20 10Q28 20 30 33M26 27Q30 42 39 51',
  marks:eye(37,-20,5.2,['#a27c69','#6d7761','#e6dfbd','#9baf9b'])+eye(28,10,5.5,['#977d65','#6d7761','#eadfbe','#a4b49c'])+lines('M2 -8Q29 -35 57 -39','#a16e79',2.2),
  hatch:'M11 -6L21 -17M16 -5L27 -18M22 -7L35 -21M10 10L17 19M15 10L22 20M22 13L26 21'
 },
 rosyMaple:{
  fore:'M1 -7Q10 -30 29 -36Q44 -39 50 -27Q55 -15 40 -5L2 9Z',
  hind:'M2 5Q20 -3 32 4Q45 12 37 25Q25 35 13 27Q4 20 2 5Z',
  base:'#a86f79',body:'#c9a36f',moth:true,
  pigment:p('M4 -6Q15 -28 29 -34L35 -25L24 -15L42 -11L34 -3L5 5Z','#e5c78c')+p('M5 6Q18 1 30 5L32 14Q23 25 13 23Z','#f0d59c')+p('M28 -35Q43 -40 50 -27L45 -17L38 -21L35 -25Z','#c78391')+p('M28 6Q43 11 37 25Q24 34 15 27L21 21L31 15Z','#cb8790'),
  veins:'M4 2Q23 -12 46 -27M14 -6L22 -24M22 -11L35 -28M24 -9L43 -13M5 8Q19 12 36 12M11 11L17 25M20 12L28 25',
  marks:lines('M8 -6Q18 -24 28 -31M8 9Q17 22 27 23','#f5d9a1',1.3),
  hatch:'M10 -5L16 -16M15 -4L22 -17M23 -4L31 -13M30 -4L38 -9M10 10L15 19M15 10L20 20M22 11L27 19'
 }
};
export const species=Object.freeze(Object.keys(wings));
export const creatureNames=Object.freeze({...gardenNames,...woodlandNames,monarch:'Monarch',morpho:'Blue morpho',swallowtail:'Swallowtail',paintedLady:'Painted lady',cabbageWhite:'Cabbage white',peacock:'Peacock',luna:'Luna moth',rosyMaple:'Rosy maple moth',firefly:'Firefly'});

const underside={
 monarch:['#9b744a','#d4af77','M5 -5Q20 -32 48 -41L52 -34Q37 -11 5 5Z M6 8Q24 0 41 10Q43 25 27 30Q14 32 6 8Z','#e8c99a'],
 morpho:['#6b4a37','#b28a63','M5 -6Q25 -40 54 -42Q67 -30 49 -15L6 5Z M6 8Q29 -1 51 14Q56 35 30 39Q13 33 6 8Z','#dbc09a'],
 swallowtail:['#82734a','#dccb8e','M5 -4Q25 -34 50 -43Q46 -18 5 6Z M6 8Q26 -2 41 8Q45 20 30 28Q16 29 6 8Z','#eee0b2'],
 paintedLady:['#796252','#c8ab86','M5 -4Q18 -32 37 -35L52 -24L42 -11L6 6Z M6 8Q24 -1 41 10L41 24Q25 36 13 24Z','#eee0b9'],
 cabbageWhite:['#a29e78','#dfd9b1','M4 -5Q22 -40 43 -41Q57 -37 54 -26Q38 -8 5 5Z M4 8Q24 2 36 10Q46 26 26 32Q12 34 4 8Z','#f4edd2'],
 peacock:['#352f2a','#655344','M4 -4Q24 -41 45 -39L52 -28L47 -14L6 6Z M5 7Q24 -1 43 10Q47 27 27 31Q14 29 5 7Z','#9b8060'],
 luna:['#7e906a','#c4d3a3','M5 -5Q27 -34 58 -36L62 -32Q44 -15 5 5Z M5 7Q28 -5 42 6L32 22Q31 43 40 51Q28 42 24 30L13 23Z','#e4e5b8'],
 rosyMaple:['#bc8582','#eed1a0','M4 -5Q19 -31 33 -33L43 -23Q40 -11 5 5Z M5 7Q24 -1 34 9Q39 24 17 27L5 7Z','#f4deb4']
};
function undersideWing(w,key,kind){
 const [base,inner,shape,light]=underside[kind];
 let marks='';
 if(kind==='morpho')for(const [x,y,r] of [[43,-30,6],[50,-19,7],[39,-9,4],[44,14,7],[33,26,7],[20,27,4]])marks+=eye(x,y,r,['#d6b482','#614a3d','#332c2a','#ddc3a1','#443832']);
 if(kind==='paintedLady')for(const [x,y,r] of [[15,22,3],[22,27,4],[30,25,4],[38,18,3]])marks+=eye(x,y,r,['#d7b68e','#69574a','#cbb7a0','#433d37']);
 if(kind==='peacock'||kind==='paintedLady'||kind==='morpho')marks+=lines('M8 -2Q18 -15 24 -8T42 -20M11 6Q21 18 32 8T42 20M10 14Q20 8 26 26M18 -22Q28 -12 40 -31',light,1.5);
 if(kind==='monarch')marks+=w.marks;
 if(kind==='swallowtail')marks+=lines('M13 -12L22 -25M28 -13L39 -35M23 12L35 23',base,3)+eye(32,27,3,['#725340','#be8150','#e8bd7d']);
 if(kind==='luna')marks+=w.marks;
 if(kind==='rosyMaple')marks+=p('M30 -35Q44 -39 49 -28L43 -17L35 -24Z','#cc9b9b')+p('M28 6Q43 12 36 24L23 29L25 22Z','#ca9994');
 let h='';for(let i=0;i<185;i++){const x=5+i*23%62,y=-49+i*41%103;h+='M'+x+' '+y+'q1 -1 2 -1.5';}
 return '<g clip-path="url(#'+key+'-clip)">'+p(w.hind,base)+p(w.fore,base)+p(shape,inner)+
 '<g opacity=".42">'+lines(h,light,.6)+'</g>'+lines(w.veins,kind==='morpho'?'#6b5141':'#8c7858',.8)+marks+'</g>';
}

function butterflyWing(w,key,kind){
 // Fine curved scale striations follow the outward growth of the wing, clipped to its actual contour.
 const fine=Array.from({length:19},(_,i)=>{const t=i/18,x=8+t*48,y=-9-t*36;return 'M'+(4+t*3)+' '+(2-t*7)+'Q'+(x*.56)+' '+(y*.72)+' '+x+' '+y+'M'+(5+t*2)+' '+(8+t*2)+'Q'+(x*.6)+' '+(12+t*8)+' '+(x*.85)+' '+(13+t*25);}).join('');
 const texture='<g clip-path="url(#'+key+'-clip)" opacity=".24">'+lines(fine,'#f7e9ca',.42)+'</g>';
 const tone='<g clip-path="url(#'+key+'-clip)" opacity=".14"><path d="M0 -12Q38 -33 68 -45L74 54L0 28Z" fill="url(#'+key+'-shade)"/></g>';
 const pigment={monarch:'#e7a45f',morpho:'#a9e1e4',swallowtail:'#f5e2a5',paintedLady:'#f2c28e',cabbageWhite:'#faf2db',peacock:'#d98e69',luna:'#e3ebc7',rosyMaple:'#f5d5b9'}[kind];
 let grain='';for(let i=0;i<310;i++){const x=4+(i*37%67),y=-50+(i*29%107),len=1.3+(i%5)*.28,a=Math.atan2(y-2,x+4),dx=Math.cos(a)*len,dy=Math.sin(a)*len;grain+='M'+x+' '+y+'q'+(dx*.4-dy*.17).toFixed(2)+' '+(dy*.4+dx*.17).toFixed(2)+' '+dx.toFixed(2)+' '+dy.toFixed(2);}
 const wash='<g clip-path="url(#'+key+'-clip)" opacity=".30"><path d="'+w.fore+' '+w.hind+'" fill="url(#'+key+'-pigment)"/></g>';
 const scales='<g clip-path="url(#'+key+'-clip)" opacity=".32">'+lines(grain,pigment,.55)+'</g>';
 const sector={monarch:'M8 0Q17 -19 27 -27M15 12Q21 20 23 28M26 12Q33 18 38 25',morpho:'M6 -2Q24 -26 44 -40M8 2Q28 -11 52 -24M9 10Q27 11 43 17M12 17Q24 27 34 31',swallowtail:'M6 2Q20 -20 39 -37M11 9Q23 4 39 9M32 25Q39 34 44 41',paintedLady:'M10 -3Q18 -16 24 -17M28 -23Q33 -29 40 -31M12 13Q21 18 25 25',cabbageWhite:'M7 0Q21 -22 37 -37M10 8Q21 10 36 15M13 14Q18 22 24 27',peacock:'M8 0Q20 -16 28 -23M13 10Q20 15 22 24',luna:'M6 0Q27 -20 49 -34M8 8Q22 8 37 8M25 25Q28 39 37 49',rosyMaple:'M7 -3Q15 -20 29 -30M8 8Q19 17 24 22M34 -30Q42 -25 44 -18'}[kind];
 const wingRibs='<g clip-path="url(#'+key+'-clip)" opacity="'+(kind==='morpho'?.56:.39)+'">'+lines(sector,pigment,.72)+'</g>';
 const extra=kind==='monarch'?dots([[49,-37,1],[51,-30,.9],[47,-23,1],[44,-17,.8],[39,12,.9],[38,21,1],[29,29,.9]],'#f8e9cc'):kind==='paintedLady'?p('M20 -18L28 -23L31 -18L26 -12L19 -12Z','#735044')+p('M32 8L36 13L31 18L26 13Z','#8e5846'):kind==='peacock'?lines('M32 -32Q44 -39 48 -27M26 10Q38 5 43 18','#e5b480',1.2):kind==='luna'?lines('M26 26Q28 39 38 50','#e8ebc8',1.1):'';
 const hue=kind==='morpho'?'#55d0ef':kind==='luna'?'#dceba8':kind==='rosyMaple'?'#f2a6b7':kind==='monarch'?'#f7b74e':kind==='swallowtail'?'#f6d46f':kind==='peacock'?'#e78652':kind==='paintedLady'?'#e6a36b':'#f6f1dc';
 const sheen='<g clip-path="url(#'+key+'-clip)" opacity="'+(kind==='morpho'?.48:.21)+'">'+p(w.fore+' '+w.hind,'url(#'+key+'-sheen)')+'</g>';
 const rim='<g clip-path="url(#'+key+'-clip)" opacity=".42">'+lines(w.fore,hue,1.1)+lines(w.hind,hue,.9)+'</g>';
 return p(w.hind,w.base,ink,.9)+p(w.fore,w.base,ink,.9)+w.pigment+wash+extra+sheen+scales+rim+
 tone+texture+wingRibs+lines(w.veins,ink,.67)+ '<g opacity=".42">'+lines(w.hatch,'#f4e2b7',.5)+'</g>'+w.marks+
 '<g opacity=".34">'+lines(w.fore,'#f6e3c5',.42)+lines(w.hind,'#f6e3c5',.42)+'</g>';
}
function body(w){
 const antenna=w.moth?'M-1 -12Q-7 -25 -14 -25M1 -12Q7 -25 14 -25M-5 -18l-5 0m7 -3l-5 -1m12 1l5 -1m-3 4l5 0':'M-1 -12Q-3 -23 -10 -26M1 -12Q4 -22 10 -25';
 return lines('M-2 -3L-8 3L-10 9M2 -3L8 2L11 8M-2 1L-7 9L-6 14M2 1L7 8L6 14M-1 5L-4 14M1 5L4 14',ink,.85)+
 p('M-3 -8Q-7 -2 -4 5L-2 17Q0 21 2 17L4 5Q7 -2 3 -8Z',w.body,ink,.8)+
 p('M-3 -9Q-5 -14 0 -15Q5 -14 3 -9Q0 -6 -3 -9Z',w.body,ink,.7)+
 lines('M-3 4Q0 6 3 4M-2.6 8Q0 10 2.6 8M-2 12Q0 14 2 12M-1 -7L-2 0M1 -7L2 0','#d4c5a3',.6)+
 lines(antenna,ink,.65)+(w.moth?lines('M-3 -14l-5 -1m4 -1l-6 -2m4 -1l-6 -2m4 -1l-5 -2M3 -14l5 -1m-4 -1l6 -2m-4 -1l6 -2m-4 -1l5 -2','#8d785d',.65):'')+lines('M-4 -6l-2 -2m2 4l-3 -1m3 4l-3 1M4 -6l2 -2m-2 4l3 -1m-3 4l3 1',w.moth?'#ede0bc':'#a18a6e',.65)+(w.moth?'':dots([[-10,-26,1],[10,-25,1]],ink))+
 dots([[-2.6,-12,.8],[2.6,-12,.8]],'#171b1b');
}
export {gardenSpecies,woodlandSpecies};
export function creatureArt(kind,key=kind){
 const woodland=woodlandArt(kind,key);if(woodland!==null)return woodland;
 const garden=gardenArt(kind,key);if(garden!==null)return garden;
 if(kind==='firefly'){
  // Lampyrid beetle: dark striated elytra, warm pronotum, translucent flight
  // membrane and distinct abdominal lantern. Keep the original rig hooks.
  const id='firefly-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'');
  const paint=name=>'url(#'+id+'-'+name+')';
  const gradient=(name,colors)=>'<radialGradient id="'+id+'-'+name+'" cx=".28" cy=".18" r=".96">'+colors.map((color,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+color+'"/>').join('')+'</radialGradient>';
  const defs='<defs>'+gradient('wing',['#f3f1d5','#c5d4bc','#759387'])+gradient('shell',['#b0a274','#675b42','#302a25'])+gradient('neck',['#e2bd71','#b97d45','#654333'])+gradient('body',['#d8bc83','#7a6644','#4b4134'])+gradient('lamp',['#fffcd2','#f8ea89','#b7bb54'])+'</defs>';
  const wing=p('M1 -6C9 -18 24 -16 27 -5C29 8 16 15 2 7Z',paint('wing'),'#697d6c',.48)+lines('M2 -4Q12 -7 25 -4M7 -7L15 -14M10 -6L20 -10M14 -6L24 0M6 1Q14 5 21 10M11 4L17 0M16 7L24 5','#849e88',.45)+lines('M2 -4Q12 -7 25 -4M6 1Q14 5 21 10','#fff0cf',.22);
  const shell=p('M0 -9C6 -12 8 -7 7 1L5 9Q2 12 0 7Z',paint('shell'),ink,.48)+lines('M1 -7Q4 -8 4 0L3 7M3 -7Q6 -6 6 0L5 5','#c1ae7b',.36)+lines('M2 -5L3 5M5 -4L5 4','#433c2d',.28)+Array.from({length:12},(_,i)=>{const y=-6+i*.95;return lines('M1.2 '+y.toFixed(2)+'q1.6 -.5 2.3 -.2','#d0bd89',.22);}).join('');
  return defs+'<g data-halo="" opacity="0"><circle cy="9" r="24" fill="url(#living-firefly-halo)"/></g>'+
   '<g data-wing="left"><g transform="scale(-1 1)">'+wing+'</g></g><g data-wing="right">'+wing+'</g>'+
   lines('M-4 -5L-10 -7L-13 -2M4 -5L10 -7L13 -2M-5 0L-13 5L-14 9M5 0L13 5L14 9M-4 5L-9 11L-7 15M4 5L9 11L7 15',ink,.82)+
   p('M-5 -7C-8 -1 -6 9 -4 13Q0 17 4 13C6 9 8 -1 5 -7Z',paint('body'),ink,.65)+
   lines('M-5 2Q0 4 5 2M-5 6Q0 8 5 6M-4 10Q0 12 4 10','#9f9362',.5)+
   '<g data-lantern="">'+p('M-4 7Q0 9 4 7L4 12Q0 16 -4 12Z',paint('lamp'),'#a1a457',.35)+lines('M-3 11Q0 13 3 11M-3.1 8.4Q0 10 3.1 8.4','#fff9b8',.38)+'</g>'+
   '<g transform="scale(-1 1)">'+shell+'</g>'+shell+
   p('M-6 -8C-7 -13 -3 -15 0 -15C4 -15 7 -12 6 -8Q0 -5 -6 -8Z',paint('neck'),ink,.55)+
   p('M-3 -13Q0 -14 3 -13L2 -9L-2 -9Z','#594335','none')+dots([[-2.6,-14,.8],[2.6,-14,.8]],'#24241f')+
   lines('M-2 -14Q-5 -18 -8 -18L-11 -21M2 -14Q5 -18 8 -18L11 -21',ink,.65)+
   lines('M-4 -12Q0 -15 4 -12','#f1d39a',.43);
 }
 const w=wings[kind];if(!w)throw new RangeError('Unknown creature');
 const safe='living-wing-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'');
 const hue=({morpho:'#80e8fa',monarch:'#ffd27a',luna:'#dceba8',rosyMaple:'#f9c6ca',swallowtail:'#ffe6a0',paintedLady:'#f9ba81',peacock:'#ec9a65',cabbageWhite:'#fff9e7'})[kind];
 const defs='<defs><linearGradient id="'+safe+'-sheen" x1="0" y1="1" x2=".8" y2="0"><stop stop-color="#273240" stop-opacity=".6"/><stop offset=".25" stop-color="'+hue+'" stop-opacity="0"/><stop offset=".54" stop-color="'+hue+'" stop-opacity=".95"/><stop offset=".78" stop-color="'+hue+'" stop-opacity=".08"/><stop offset="1" stop-color="#291f2b" stop-opacity=".45"/></linearGradient><clipPath id="'+safe+'-clip"><path d="'+w.fore+'"/><path d="'+w.hind+'"/></clipPath><linearGradient id="'+safe+'-shade" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#332c29"/><stop offset=".5" stop-color="#fff3d1" stop-opacity=".2"/><stop offset="1" stop-color="#342b32"/></linearGradient><radialGradient id="'+safe+'-pigment" cx=".24" cy=".54" r=".86"><stop stop-color="#fff6d5" stop-opacity=".65"/><stop offset=".55" stop-color="#f6c88a" stop-opacity="0"/><stop offset="1" stop-color="#241e2d" stop-opacity=".6"/></radialGradient></defs>';
 const wing=butterflyWing(w,safe,kind),reverse=undersideWing(w,safe,kind);
 const faces='<g data-dorsal="">'+wing+'</g><g data-ventral="" opacity="0">'+reverse+'</g>';
 return defs+'<g data-wing="left" transform="scale(-1 1)">'+faces+'</g><g data-wing="right">'+faces+'</g>'+body(w);
}
export const creatureDefs='<radialGradient id="living-firefly-halo"><stop stop-color="#fff7ad" stop-opacity=".56"/><stop offset=".35" stop-color="#e0d984" stop-opacity=".18"/><stop offset="1" stop-color="#c5d887" stop-opacity="0"/></radialGradient>';
