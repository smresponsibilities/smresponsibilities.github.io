// Original miniature stationery and metalwork, drawn in local SVG coordinates.
const p=(d,f='none',s='#8d744a',w=.8)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const el=(x,y,rx,ry,f,s='none')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width=".6"/>';
const gold='#c6a56a',pale='#e9d8a4',dark='#78613e';
const scroll=()=>p('M0 0Q15 -20 38 -13Q58 -7 52 10Q47 22 33 14Q25 9 32 3Q38 -2 42 5M0 0Q12 15 27 19Q40 25 34 36Q29 44 20 38Q15 34 21 30M14 -9Q14 -24 29 -29M23 -13Q32 -23 43 -24M11 10Q6 22 14 29','none',gold,1.2)+p('M18 -20Q8 -33 29 -36Q29 -24 18 -20ZM37 -20Q48 -33 58 -22Q48 -17 37 -20ZM13 28Q1 26 3 15Q13 18 13 28Z',dark,gold,.7)+p('M15 -21L25 -32M41 -22L53 -23M6 18L11 25','none',pale,.6);
const leaf=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+p('M0 0Q-12 -18 0 -32Q13 -16 0 0Z','#65745b',gold,.6)+p('M0 -1Q2 -16 0 -29M0 -9L-6 -15M1 -15L6 -20M0 -22L-3 -26','none','#b0b58b',.65)+'</g>';
const corner=()=>scroll()+ '<g transform="rotate(90)">'+scroll()+'</g>'+p('M0 0L13 13L0 26L-13 13Z',dark,gold,.9)+p('M0 4L8 13L0 22L-8 13Z',gold,pale,.6);
const braid=()=>Array.from({length:12},(_,i)=>'<g transform="translate('+i*8+' 0)">'+p('M0 0Q4 -9 8 0Q4 9 0 0Z','none',pale,.7)+p('M0 0L8 0','none',gold,.5)+'</g>').join('');
const botanical=()=>p('M0 23Q-3 8 1 -20M0 9Q-12 4 -17 -6M0 -4Q11 -10 14 -19','none','#7d7852',.9)+leaf(-5,8,-52)+leaf(3,-2,44)+leaf(1,-14,4)+el(1,-23,3,4,'#b87873',dark);
const crystal=()=>p('M0 -20L11 -4L7 13L0 23L-7 13L-11 -4Z','#a2b9b4',gold,1)+p('M0 -20L0 23L11 -4L0 -8L-11 -4L0 23','none','#e9f0dc',.8)+p('M0 -8L7 13L0 23Z','#6b8b8f','none')+p('M-8 -3L-2 13L0 -8Z','#e3f0da','none')+el(0,-25,2,3,'none',gold);
const pearl=(x,y,i)=>'<g transform="translate('+x+' '+y+')">'+el(0,0,4.5,4.5,'#a99888',dark)+el(-.6,-.8,3.6,3.6,i%2?'#e1d4b8':'#e8ddc7')+el(-1.6,-1.7,1.2,1.3,'#fff6df')+p('M-3 2Q0 5 3 1','none','#b1a18c',.5)+'</g>';
const laceUnit=()=>p('M0 1C-5-6-13-13-12-20Q-10-29-4-24Q0-32 4-24Q10-29 12-20C13-13 5-6 0 1Z','none','#a88c6f',1.5)+p('M0 1C-5-6-13-13-12-20Q-10-29-4-24Q0-32 4-24Q10-29 12-20C13-13 5-6 0 1Z','none','#f3e8cd',.85)+p('M0-5Q-7-12 0-22Q7-12 0-5M-11-18L11-18M-9-13L9-13M-6-8L6-8','none','#b49c80',.65)+el(0,-22,2,2,'none','#f7edda',.65)+[-8,0,8].map(x=>el(x,-17,1.6,2.2,'none','#e9d6b6',.6)).join('');
const art={
 filigree:()=>'<g transform="translate(-32 0)">'+scroll()+'</g><g transform="translate(32 0) scale(-1 1)">'+scroll()+'</g>'+p('M0 -22Q14 0 0 20Q-14 0 0 -22Z',dark,gold,1)+p('M0 -12Q8 0 0 11Q-8 0 0 -12Z',gold,pale,.6),
 frame:()=>p('M-68 -48H68V48H-68Z M-62 -42H62V42H-62Z','none',gold,1)+p('M-57 -37H57V37H-57Z','none',pale,.55)+[[-62,-42,0],[62,-42,90],[62,42,180],[-62,42,270]].map(([x,y,a])=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale(.42)">'+corner()+'</g>').join(''),
 nouveau:()=>'<g transform="rotate(-35)">'+corner()+'</g>'+p('M-4 1Q-29 -17 -39 -5Q-25 8 -4 1Z','#536c56',gold,.7)+p('M-35 -5L-5 1','none',pale,.6),
 lace:()=>p('M-61 5Q0 12 61 5L59 14Q0 24-59 14Z','#d8c7a9','#aa9479',.65)+[-48,-24,0,24,48].map((x,i)=>'<g transform="translate('+x+' '+(8+Math.cos(i*.9)*3)+') rotate('+((i-2)*3)+')">'+laceUnit()+'</g>').join('')+p('M-60 10Q0 19 60 10M-59 14Q0 23 59 14','none','#f8edda',.95),
 embroidery:()=>p('M-53 -15Q0 -5 53 -15L47 17Q0 27 -47 17Z','#815357',dark,1)+p('M-50 -11Q0 -1 50 -11M-48 13Q0 23 48 13','none',gold,1)+'<g transform="translate(-44 4) scale(.92)">'+braid()+'</g>'+[-28,0,28].map(x=>'<g transform="translate('+x+' 5) scale(.35)">'+botanical()+'</g>').join(''),
 organza:()=>p('M0 0Q-20 -35 -49 -22Q-65 -5 -31 10L0 3Q20 -35 49 -22Q65 -5 31 10L0 3Q-15 17 -25 45L-7 37L0 48L6 13L27 43L31 30L47 34Q21 8 0 0Z','#d3b8ad','#b69487',.8).replace('fill=','fill-opacity=".53" fill=')+p('M-49 -22Q-37 -5 0 3M49 -22Q37 -5 0 3M-23 40Q-6 15 0 4M39 32Q10 10 0 4','none','#f6e5d5',.9)+p('M-5 -5Q0 -8 5 -5L5 6Q0 9 -5 6Z','#d7b6a5',gold,.8),
 crystal:()=>p('M0 -46V-27M-2 -40L2 -36M2 -32L-2 -29','none',gold,1.1)+crystal(),
 pearls:()=>p('M-45 -23Q-37 28 0 34Q37 28 45 -23','none',dark,.8)+Array.from({length:17},(_,i)=>{const t=i/16,angle=Math.PI*t;return pearl(-45*Math.cos(angle),-23+57*Math.sin(angle),i);}).join('')+'<g transform="translate(0 52) scale(.5)">'+crystal()+'</g>',
 key:()=>p('M-10 -28Q-26 -40 -20 -13Q-15 -3 0 -9Q15 -3 20 -13Q26 -40 10 -28Q0 -47 -10 -28Z',gold,dark,1.3)+p('M-9 -23Q-18 -29 -15 -16Q-9 -9 -3 -16Q-10 -30 0 -33Q10 -30 3 -16Q9 -9 15 -16Q18 -29 9 -23','none',pale,1.2)+p('M-3 -8H3V31H17V24H23V38H3V44H-3Z',gold,dark,1.1)+p('M-1 -7V41M6 34H20','none',pale,.85)+el(0,-6,5,3,gold,dark),
 seal:()=>p('M-26 -4Q-30 -13 -21 -19Q-21 -30 -10 -27Q0 -33 9 -27Q22 -30 24 -19Q32 -13 27 -3Q33 9 24 16Q24 27 13 26Q2 33 -8 27Q-20 30 -23 19Q-32 10 -26 -4Z','#874b4c','#613b3c',1.1)+el(0,0,21,21,'#a35e5d','#d49b88')+'<g transform="scale(.63)">'+botanical()+'</g>'+p('M-17 14Q-23 -2 -11 -15M12 -16Q24 -5 18 12','none','#d6a08e',.75),
 letter:()=>p('M-50 -31L40 -34L49 31L-46 34Z','#efe0c0','#9b7b53',1)+p('M-50 -31L0 8L40 -34M-46 34L-15 -3M49 31L16 -5','none','#b79870',.85)+p('M-45 -26L0 3L35 -29','none','#fff5de',.8)+'<g transform="translate(0 8) scale(.28)">'+art.seal()+'</g>',
 bookmark:()=>p('M-18 -49H18V46L0 37L-18 46Z','#e9dbc0','#a68c61',1)+p('M-14 -45H14V38L0 32L-14 38Z','none','#bc9e6a',.6)+'<g transform="translate(0 -3) scale(.72)">'+botanical()+'</g>'+p('M0 -49Q-11 -58 1 -62Q11 -61 0 -49M0 -48V-65','none',gold,1),
 charm:()=>p('M0 -42V-25','none',gold,1)+el(0,-22,4,4,'none',gold)+p('M-1 -18A25 25 0 1 0 20 18A24 24 0 0 1 -1 -18Z',gold,dark,1)+p('M-7 -12Q-26 9 -6 24','none',pale,.9)+p('M11 -11L14 -3L23 0L14 3L11 12L8 3L0 0L8 -3Z',pale,dark,.7),
 tag:()=>p('M-25 -33L-10 -44H10L25 -33V40H-25Z','#e7d6b7','#a48a61',1)+p('M-21 -30L-8 -39H8L21 -30V36H-21Z','none',gold,.7)+el(0,-34,3,3,'#725d41',gold)+p('M0 -34Q-14 -52 -4 -59Q9 -63 0 -34','none','#ad9268',1.2)+'<g transform="translate(0 7) scale(.72)">'+botanical()+'</g>'
};
export const ornamentNames=Object.freeze({filigree:'Gold filigree',frame:'Victorian frame',nouveau:'Art Nouveau corner',lace:'Embroidered lace',embroidery:'Embroidered ribbon',organza:'Organza ribbon',crystal:'Crystal pendant',pearls:'Pearl strand',key:'Antique key',seal:'Botanical wax seal',letter:'Love letter',bookmark:'Pressed flower bookmark',charm:'Celestial charm',tag:'Botanical paper tag'});
export function ornamentArt(kind,key=kind){
 if(!Object.hasOwn(art,kind))return '';
 const id='ornament-'+String(key).replace(/[^a-zA-Z0-9_-]/g,''),palette=new Map();let defs='',i=0;
 const rgb=h=>[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)),blend=(a,b,t)=>'#'+a.map((v,j)=>Math.round(v+(b[j]-v)*t).toString(16).padStart(2,'0')).join('');
 let svg=art[kind]().replace(/(fill|stroke)="(#[0-9a-f]{6})"/gi,(all,attr,color)=>{
  // Preserve fine ink strokes; bevel only the warm gold metal paths.
  if(attr==='stroke'&&!['#c6a56a','#e9d8a4'].includes(color))return all;
  const token=attr+color;if(!palette.has(token)){const name=id+'-mat-'+i++,v=rgb(color),metal=['#c6a56a','#e9d8a4','#78613e'].includes(color),light=blend(v,[255,249,224],metal?.64:.32),dark=blend(v,[49,34,28],metal?.50:.24);
   defs+='<'+(metal?'linearGradient':'radialGradient')+' id="'+name+'" '+(metal?(attr==='stroke'?'gradientUnits="userSpaceOnUse" x1="-60" y1="-48" x2="60" y2="48"':'x1="0" y1="0" x2=".84" y2="1"'):'cx=".28" cy=".22" r=".86"')+'><stop stop-color="'+light+'"/><stop offset=".29" stop-color="'+color+'"/>'+(metal?'<stop offset=".43" stop-color="'+dark+'"/><stop offset=".64" stop-color="'+light+'"/>':'<stop offset=".64" stop-color="'+color+'"/>')+'<stop offset="1" stop-color="'+dark+'"/></'+(metal?'linearGradient':'radialGradient')+'>';palette.set(token,name);}
  return attr+'="url(#'+palette.get(token)+')"';
 });
 const details={
  filigree:p('M-35 -9Q-17 -32 0 -20Q17 -32 35 -9M-22 18Q0 31 22 18','none',pale,.45),
  frame:p('M-65 -45H65V45H-65ZM-59 -39H59V39H-59Z','none',pale,.35),
  nouveau:p('M-36 -5Q-19 -10 -7 -1','none','#e2cc95',.45),
  lace:Array.from({length:16},(_,j)=>el(-54+j*7.2,16,1.1,1.1,'#f7e8c7')).join(''),
  embroidery:p('M-46 -8Q0 2 46 -8M-43 10Q0 20 43 10','none','#e8c795',.5),
  organza:p('M-44 -21Q-27 -13 -6 1M44 -21Q27 -13 6 1M-15 32Q-3 18 0 9M16 16L29 36','none','#fff4df',.55),
  crystal:p('M-11 -4L0 -8L11 -4L0 23L-11 -4M0 -20L-4 -4L0 23L4 -4Z','none','#f3f7e6',.42),
  pearls:p('M-45 -23Q-37 28 0 34Q37 28 45 -23','none','#e5d3ad',.4),
  key:p('M-1 -6V40M6 32H15M-12 -26Q-20 -35 -21 -23M12 -26Q20 -35 21 -23','none','#ffedba',.5),
  seal:p('M-18 -10Q-22 -1 -18 9M-13 -15Q0 -24 13 -15M11 15Q19 9 20 0','none','#f0b49d',.52),
  letter:p('M-45 -25L0 10L37 -28M-41 29L-17 3M44 28L18 1','none','#d8ba8b',.48),
  bookmark:p('M-12 -43V35L0 29L12 35V-43Z','none','#f7e8ca',.48),
  charm:p('M-9 -14Q-28 8 -9 23M11 -9L11 9M2 0H20','none','#fff1ba',.48),
  tag:p('M-19 -28L-7 -37H7L19 -28V34H-19Z','none','#fff0d0',.48)
 };
 return '<defs>'+defs+'</defs>'+svg+(details[kind]||'');
}
