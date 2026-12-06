// Original garden natural-history studies. Each creature has distinct anatomical geometry.
const ink='#39372e';
const p=(d,f='none',s=ink,w=.8)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const l=(d,s=ink,w=.7)=>p(d,'none',s,w);
const el=(x,y,rx,ry,f,s='none')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width=".7"/>';
const legs=d=>'<g data-insect-legs="">'+l(d,ink,1.2)+l(d,'#aa906b',.38)+'</g>';
const wings=a=>'<g data-wing="left" transform="scale(-1 1)">'+a+'</g><g data-wing="right">'+a+'</g>';
const glass=(d,v,tip='')=>'<g opacity=".78">'+p(d,'#d9e3d5','#778e85',.53)+l(v,'#7f9c8e',.46)+l(v,'#eef1d9',.19)+gWing(d)+tip+'</g>';
const gWing=d=>'<g opacity=".42">'+l(d,'#fff7dc',.32)+'</g>';
const beeAntennae=l('M-3 -27Q-8 -35 -13 -32M3 -27Q8 -35 13 -32',ink,.8);
function bumblebee(){
 const a=glass('M1 -7Q10 -24 25 -30Q39 -34 40 -21Q39 -7 20 0L1 4Z','M3 -5Q21 -11 37 -23M13 -9L20 -26M23 -14L31 -29M22 -13L35 -9')+glass('M2 0Q20 -5 28 2Q35 11 19 16L4 6Z','M3 1Q18 4 29 7M13 3L21 12');
 return wings(a)+legs('M-7 -4L-15 -5L-18 2M7 -4L15 -5L18 2M-10 4L-17 12L-16 19M10 4L17 12L16 19M-8 13L-14 24L-10 31M8 13L14 24L10 31')+
 p('M-10 -11C-19 -7 -22 4 -17 15Q-17 23 -10 33L-5 36L0 38L5 36L10 33Q17 23 17 15C22 4 19 -7 10 -11Z','#554639')+
 p('M-15 4Q-20 14 -12 20Q0 24 12 20Q20 13 15 4Q0 9 -15 4Z','#ce9c49','none')+
 p('M-11 26Q0 30 11 26Q8 37 0 38Q-8 37 -11 26Z','#d4c6a2','none')+
 p('M-13 -9Q-14 -20 0 -21Q14 -20 13 -9L10 1Q0 5 -10 1Z','#b68842')+
 p('M-7 -18Q-10 -26 0 -29Q10 -26 7 -18Q0 -14 -7 -18Z','#4b4439')+
 el(-5,-23,3,4,'#252727')+el(5,-23,3,4,'#252727')+beeAntennae+
 l('M-12 -14L-16 -18M-9 -18L-12 -23M-5 -19L-7 -24M0 -19L0 -24M5 -19L7 -24M9 -18L12 -23M12 -14L16 -18M-10 -10L-14 -8M-6 -10L-8 -5M-2 -12L-4 -5M3 -11L5 -4M7 -11L10 -6M10 -7L15 -4M-14 5L-18 9M-10 7L-13 13M-5 9L-8 15M0 9L-2 16M5 9L7 16M10 7L13 13M14 5L18 9M-12 23L-15 28M-7 25L-9 31M0 26L0 34M7 25L9 31M12 23L15 28','#e9c480',.7)+
 l('M-15 -1L-19 -4M-17 15L-21 17M-12 20L-15 25M13 19L16 24M17 14L21 16M14 -1L19 -3','#927957')+Array.from({length:90},(_,i)=>{const t=i*2.399963,r=Math.sqrt((i+.5)/90),x=Math.cos(t)*r*12,y=-8+Math.sin(t)*r*10;return l('M'+x.toFixed(2)+' '+y.toFixed(2)+'q'+(x*.11).toFixed(2)+' -1.3 '+(x*.20).toFixed(2)+' -3.2',i%4?'#d8b16b':'#72533a',.32);}).join('')+el(-14,24,3.8,6.2,'#c9a253',ink)+el(14,24,3.8,6.2,'#c9a253',ink);
}
function honeybee(){
 const a=glass('M2 -8Q14 -30 36 -35Q48 -35 44 -24Q35 -8 13 0L2 3Z','M4 -7Q24 -16 43 -29M13 -10L21 -26M22 -17L32 -33M23 -16L36 -12M33 -23L44 -21')+glass('M3 0Q19 -4 31 4Q33 13 16 15L3 6Z','M4 2Q18 4 29 7M13 4L21 12');
 return wings(a)+legs('M-5 -9L-12 -10L-18 -6M5 -9L12 -10L18 -6M-7 -1L-14 6L-16 13M7 -1L14 6L16 13M-7 6L-14 15L-10 26M7 6L14 15L10 26')+
 p('M-8 -7Q-14 4 -11 17Q-8 28 0 35Q8 28 11 17Q14 4 8 -7Z','#be9250')+
 p('M-12 4Q0 10 12 4L12 9Q0 16 -12 9Z','#524537','none')+p('M-11 16Q0 22 11 16L8 21Q0 26 -8 21Z','#524537','none')+p('M-6 26Q0 29 6 26L0 35Z','#524537','none')+
 p('M-8 -15Q-12 -23 0 -26Q12 -23 8 -15L8 -5Q0 0 -8 -5Z','#a57942')+p('M-5 -24Q-9 -29 0 -32Q9 -29 5 -24Z','#554536')+el(-4,-28,2.6,3.6,'#242b29')+el(4,-28,2.6,3.6,'#242b29')+
 l('M-2 -31Q-6 -38 -12 -36M2 -31Q6 -38 12 -36')+l('M-7 -18L-11 -22M-4 -19L-6 -25M0 -20L0 -25M4 -19L6 -25M7 -18L11 -22M-6 -9L-10 -7M-3 -9L-5 -4M2 -9L4 -4M6 -9L9 -6M-8 1L-11 4M-5 12L-7 15M0 13V16M5 12L7 15','#e6c18a')+
 p('M-13 14Q-18 19 -12 23L-8 20Z','#d4a345')+p('M13 14Q18 19 12 23L8 20Z','#d4a345')+Array.from({length:56},(_,i)=>{const a=i*2.399963,r=Math.sqrt((i+.5)/56),x=Math.cos(a)*r*6,y=-15+Math.sin(a)*r*8;return l('M'+x.toFixed(2)+' '+y.toFixed(2)+'l'+(x*.14).toFixed(2)+' -2.5',i%3?'#e6c18a':'#84613f',.29);}).join('');
}
function ladybird(){
 const a=glass('M2 -2Q22 -15 28 -4Q34 13 18 20L2 8Z','M4 0Q16 5 27 6M12 3L19 -8M17 7L22 16');
 return wings(a)+legs('M-8 -6L-18 -11L-22 -6M8 -6L18 -11L22 -6M-13 3L-23 5L-25 11M13 3L23 5L25 11M-10 13L-17 20L-18 26M10 13L17 20L18 26')+
 p('M-14 -10Q-15 -24 0 -27Q15 -24 14 -10L12 10Q0 22 -12 10Z','#3d3632')+p('M-8 -24Q-7 -29 0 -30Q7 -29 8 -24Z','#2b2b28')+l('M-3 -28Q-8 -35 -12 -32M3 -28Q8 -35 12 -32')+
 '<g data-shell="left">'+p('M0 -11Q-21 -18 -23 6Q-23 27 -2 31L0 -11Z','#aa5143','#4b322c',1.1)+p('M-2 -9Q-17 -13 -19 5Q-18 21 -8 23Q-17 10 -12 -4Z','#d07b61','none')+el(-11,-4,3.1,3,'#48302c')+el(-15,9,3.4,3.2,'#48302c')+el(-7,20,3,2.8,'#48302c')+l('M-18 2Q-21 14 -12 24','#e7a48a')+l('M-20 2Q-21 10 -19 15M-18 18Q-15 24 -11 26','#e6a28b',.46)+'</g>'+
 '<g data-shell="right">'+p('M0 -11Q21 -18 23 6Q23 27 2 31L0 -11Z','#a94b3f','#4b322c',1.1)+p('M2 -9Q17 -13 19 5Q18 21 8 23Q17 10 12 -4Z','#d17a61','none')+el(11,-4,3.1,3,'#48302c')+el(15,9,3.4,3.2,'#48302c')+el(7,20,3,2.8,'#48302c')+l('M18 2Q21 14 12 24','#d9947e')+l('M20 2Q21 10 19 15M18 18Q15 24 11 26','#e6a28b',.46)+'</g>'+
 el(0,-9,2.2,2.2,'#48302c')+p('M-11 -18Q-9 -23 -5 -22L-3 -17Z','#e7dbb7','none')+p('M11 -18Q9 -23 5 -22L3 -17Z','#e7dbb7','none');
}
function dragonfly(){
 const fore=glass('M2 -7Q24 -23 53 -20Q73 -18 78 -11Q68 -4 46 -4L2 -3Z','M3 -6Q36 -14 72 -12M15 -8L23 -18M27 -11L35 -20M38 -12L47 -20M49 -12L59 -18M60 -12L67 -15M15 -8L27 -5L35 -11L46 -4L49 -12L59 -5L60 -12M23 -18L27 -11L35 -20L38 -12L47 -20L49 -12',p('M64 -16L73 -14L72 -11L64 -12Z','#816f58','none'));
 const hind=glass('M2 -1Q20 -3 49 1Q70 3 73 11Q65 20 43 18Q18 15 2 3Z','M3 1Q38 7 69 10M15 3L24 1M26 5L36 1M40 7L50 2M52 8L62 5M15 3L25 12L26 5L40 17L40 7L52 18L52 8L64 14',p('M63 7L71 9L68 12L61 10Z','#816f58','none'));
 let tail=p('M-5 5Q-6 26 -3 52L0 62L3 52Q6 26 5 5Z','#719a88');
 for(let i=0;i<8;i++){const y=11+i*5.8,w=4.5-i*.27;tail+=l('M-'+w+' '+y+'Q0 '+(y+2)+' '+w+' '+y,'#435b54',.8)+l('M-1.4 '+(y-2)+'V'+(y+2),'#c4d5a4',.65)+l('M'+(-w*.7).toFixed(2)+' '+(y+.8).toFixed(2)+'Q0 '+(y+2.9).toFixed(2)+' '+(w*.7).toFixed(2)+' '+(y+.8).toFixed(2),'#aec6a0',.31);}
 return wings(fore+'<g data-hind-wing="">'+hind+'</g>')+legs('M-4 -7L-12 -11L-15 -5M4 -7L12 -11L15 -5M-5 -3L-14 1L-13 8M5 -3L14 1L13 8M-4 1L-10 9M4 1L10 9')+tail+
 p('M-7 -11Q-12 -3 -6 8Q0 12 6 8Q12 -3 7 -11Z','#658a76')+p('M-10 -17Q-10 -24 0 -24Q10 -24 10 -17L7 -10Q0 -7 -7 -10Z','#83a994')+
 el(-6,-17,5.5,6,'#405b56',ink)+el(6,-17,5.5,6,'#405b56',ink)+el(-7,-19,1.8,1.5,'#b3c5a5')+el(7,-19,1.8,1.5,'#b3c5a5')+l('M-4 -10L-2 4M4 -10L2 4M-1 -8V5','#b1bf94');
}
function damselfly(){
 const a=glass('M1 -5Q19 -16 44 -20Q58 -20 61 -16Q56 -10 42 -7L2 0Z','M2 -4Q26 -10 57 -16M12 -6L22 -15M23 -9L34 -18M35 -11L44 -20M46 -14L53 -19M12 -6L23 -3L23 -9L35 -6L35 -11L46 -8L46 -14',p('M51 -18L59 -17L57 -14L50 -15Z','#816f58','none'))+
 '<g data-hind-wing="">'+glass('M1 -1Q24 -4 48 -5Q59 -5 62 0Q55 7 40 7L2 2Z','M2 0Q29 1 59 0M13 0L23 -4M25 1L36 -5M38 1L48 -5M13 0L25 5L25 1L38 7L38 1L50 5',p('M53 -3L61 -2L60 1L53 1Z','#816f58','none'))+'</g>';
 let tail=p('M-2.5 4L-2.5 48L0 59L2.5 48L2.5 4Z','#438d8c');
 for(let i=0;i<8;i++){const y=10+i*5.4;tail+=l('M-2.5 '+y+'Q0 '+(y+.7)+' 2.5 '+y,'#314f50',.9)+l('M-1 '+(y+1)+'V'+(y+3),'#97c7b7',.65)+l('M1.3 '+(y+1)+'v2.2','#326a68',.37);}
 return wings(a)+legs('M-2 -6L-9 -11L-11 -7M2 -6L9 -11L11 -7M-3 -2L-10 4M3 -2L10 4M-2 2L-7 10M2 2L7 10')+tail+p('M-4 -8Q-6 -1 -3 7L3 7Q6 -1 4 -8Z','#468f88')+
 p('M-7 -12Q-7 -18 0 -18Q7 -18 7 -12L4 -8L-4 -8Z','#6bb2a3')+el(-7,-13,4.2,4.6,'#3b6966',ink)+el(7,-13,4.2,4.6,'#3b6966',ink)+el(-8,-15,1.2,1.2,'#b1d7c3')+el(8,-15,1.2,1.2,'#b1d7c3')+l('M0 -6V6','#bfd1a5');
}
function beetle(){
 return wings(glass('M2 -4Q18 -13 30 -3Q33 10 14 19L2 8Z','M3 -2Q19 4 28 0M14 2L23 -7M16 5L21 14'))+legs('M-8 -6L-16 -13L-20 -9M8 -6L16 -13L20 -9M-9 1L-19 5L-23 11M9 1L19 5L23 11M-8 11L-16 18L-13 26M8 11L16 18L13 26')+
 p('M-8 -15Q-13 -23 0 -26Q13 -23 8 -15L10 5Q0 22 -10 5Z','#425449')+p('M-6 -25Q-6 -32 0 -32Q6 -32 6 -25Z','#3a4940')+l('M-3 -30Q-10 -37 -17 -35M3 -30Q10 -37 17 -35')+
 '<g data-shell="left">'+p('M0 -10Q-15 -17 -16 7Q-15 25 -2 30L0 -10Z','#607e64')+p('M-3 -9Q-12 -13 -13 5Q-12 15 -8 20L-9 4Z','#a0ac7b','none')+l('M-4 -8Q-9 8 -5 25M-8 -7Q-14 7 -9 21M-12 -4Q-15 9 -12 16','#354e42',.85)+l('M-5 -7Q-10 8 -6 23M-9 -5Q-13 7 -10 19','#b5c38c',.42)+'</g>'+
 '<g data-shell="right">'+p('M0 -10Q15 -17 16 7Q15 25 2 30L0 -10Z','#4f7366')+p('M3 -9Q12 -13 13 5Q12 15 8 20L9 4Z','#8ca879','none')+l('M4 -8Q9 8 5 25M8 -7Q14 7 9 21M12 -4Q15 9 12 16','#354e42',.85)+l('M5 -7Q10 8 6 23M9 -5Q13 7 10 19','#b5c38c',.42)+'</g>'+p('M-8 -18Q0 -22 8 -18L6 -12Q0 -10 -6 -12Z','#a4a474');
}
function hummingbird(key='hummingbird'){
 const id='bird-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'');
 const pigment=(suffix,colors)=>'<linearGradient id="'+id+suffix+'" x1=".15" y1="0" x2=".85" y2="1">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const defs='<defs>'+pigment('-back',['#c1cb86','#688b62','#315a4b','#244139'])+pigment('-wing',['#b5ac97','#7c8274','#3c534b'])+pigment('-bib',['#efb28c','#b94e59','#6f3243','#4c3540'])+pigment('-belly',['#f2e7ca','#c5c5a9','#858e77'])+'</defs>';
 const U=suffix=>'url(#'+id+suffix+')';
 // Wing root stays at x=0 for the existing flight animation.
 const wing=p('M0 0C12-10 28-28 54-39Q66-45 66-40C64-32 54-20 43-12Q45-9 39-5Q34 1 27 2Q22 8 15 7Q8 10 0 4Z',U('-wing'),'#44554b',.65)+
 Array.from({length:10},(_,i)=>{const x=65-i*5.1,y=-40+i*4.6;return p('M'+(3+i*.75)+' '+(1-i*.3)+'Q'+(25+i*.45)+' '+(-13+i*.8)+' '+x+' '+y+'Q'+(x+2)+' '+(y+4)+' '+(x-4)+' '+(y+8)+'Q'+(22+i*.65)+' '+(-1+i*.38)+' '+(3+i*.75)+' 4Z',i%2?'#858f80':'#a1a18e','#53665b',.32);}).join('')+
 l('M2 0Q24-17 57-36M7 1Q26-11 45-23','#d2c7ab',.55);
 const body='M-22-26C-26-36-20-47-8-49Q5-52 13-43Q20-35 14-25C22-14 23-1 19 10Q16 20 9 25C1 29-8 20-13 11Q-24-6-22-26Z';
 const bib='M-23-28Q-13-25-6-22Q1-15-7-7Q-20-9-22-20Z';
 const belly='M-21-19Q-14-7-5-5Q-4 12 9 25Q1 29-8 20Q-23 6-21-19Z';
 let flecks='';for(let i=0;i<130;i++){const x=-20+i*19%40,y=-43+i*23%65;flecks+=p('M'+x+' '+y+'q1.3-1 2.5 .2q-.4 1.5-1.2 2Z',i%5===0?'#d8ce8d':i%3===0?'#a4b57e':'#5d8963','none');}
 let throat='';for(let i=0;i<48;i++){const x=-22+i*7%18,y=-29+i*11%20;throat+=p('M'+x+' '+y+'q1.2-1 2.3 .4l-.9 1.6Z',i%4===0?'#f2b39a':i%3===0?'#9c3a50':'#ce6470');}
 return defs+'<defs><clipPath id="'+id+'-body"><path d="'+body+'"/></clipPath><clipPath id="'+id+'-bibclip"><path d="'+bib+'"/></clipPath></defs>'+
 '<g data-wing="left" transform="scale(-.75 .9)">'+wing+'</g>'+
 p('M1 20C4 32 11 43 20 48L17 36Q25 47 30 45Q24 31 14 18Z','#344a42','#293b35',.6)+l('M8 24L19 43M13 22L25 40','#a2ad90',.65)+
 p(body,U('-back'),'#3c5c4b',.65)+'<g clip-path="url(#'+id+'-body)" opacity=".54">'+flecks+'</g>'+
 p(belly,U('-belly'),'none')+
 p('M-22-36C-34-37-46-40-57-41Q-62-42-60-43L-22-41Z','#3d3a35','#302f2c',.5)+l('M-55-42L-24-39','#aeaa94',.45)+
 p(bib,U('-bib'),'#6e3e48',.4)+'<g clip-path="url(#'+id+'-bibclip)" opacity=".84">'+throat+'</g>'+
 el(-11,-37,4.1,3.8,'#8b9670','#485641',.6)+el(-11,-37,2.9,2.9,'#202822')+el(-12,-38,1, .8,'#f5edda')+
 l('M-16-32Q-10-30-5-33','#cad0a7',.62)+
 '<g data-wing="right">'+wing+'</g>'+
 p('M-9 16Q-12 18-10 22Q-6 24-5 21L-8 20L-6 18Z','#685d4a','#453e36',.45)+l('M-9 22q-3 2-5-1M-7 22q-3 4-5 1','#51483d',.7);
}

function snail(key='snail'){
 const id='shell-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'');
 const shell='M-17 5C-30 -3 -30 -20 -22 -30C-13 -41 5 -40 17 -31C28 -21 29 -8 21 2C12 14 -5 15 -17 5Z';
 let rings='';for(let i=0;i<105;i++){const a=i*.060-2.8,r=22+1.2*Math.sin(i*.8),x=-1+Math.cos(a)*r,y=-12+Math.sin(a)*r;const x2=-1+Math.cos(a+.09)*(r-5),y2=-12+Math.sin(a+.09)*(r-5);rings+='M'+x.toFixed(2)+' '+y.toFixed(2)+'Q'+((x+x2)/2+1).toFixed(2)+' '+((y+y2)/2).toFixed(2)+' '+x2.toFixed(2)+' '+y2.toFixed(2);}
 const defs='<defs><radialGradient id="'+id+'" cx=".35" cy=".28" r=".75"><stop stop-color="#e4ca98"/><stop offset=".55" stop-color="#ae8055"/><stop offset="1" stop-color="#715440"/></radialGradient><clipPath id="'+id+'-clip"><path d="'+shell+'"/></clipPath></defs>';
 return defs+'<g data-snail-foot="">'+p('M-32 10Q-19 13 -9 7Q5 0 15 -1Q23 -2 27 -15Q33 -22 38 -14Q39 -6 34 2Q29 11 17 14L-28 15Q-35 14 -32 10Z','#ac9c70')+
 p('M-29 12Q-3 12 17 9Q31 7 35 -3Q33 8 24 12Q8 17 -27 16Z','#d5c59e','none')+Array.from({length:9},(_,i)=>'<g data-pedal-wave="">'+l('M'+(-26+i*5)+' 13q2 -2 4 -.5','#e1cba0',.7)+'</g>').join('')+'</g>'+
 p(shell,'url(#'+id+')',ink,.75)+
 p('M-20 -4Q-27 -18 -15 -29Q-4 -36 8 -29Q20 -20 17 -8Q12 5 -2 5Q-14 4 -17 -5Q-20 -13 -11 -21Q-2 -27 6 -20Q13 -13 6 -7Q-2 -2 -5 -10Q-8 -15 -2 -16Q3 -17 4 -13','#c6a174','#765942',1.2)+
 l('M-23 -17Q-19 -29 -7 -32M-22 -10Q-20 -20 -14 -24M-17 1Q-6 10 9 5M11 -28Q21 -17 18 -9M-15 -14Q-13 -20 -7 -21M-7 -9Q-5 -5 0 -5','#e2c39a')+
 l('M-23 -20L-20 -17M-19 -26L-16 -23M-14 -30L-11 -26M-7 -33L-5 -29M1 -33L2 -29M9 -30L9 -26M16 -25L13 -22M21 -18L17 -17M21 -10L17 -10M17 -2L14 -5M10 5L8 1','#795d45')+
 '<g clip-path="url(#'+id+'-clip)" opacity=".5">'+l(rings,'#e6c89d',.39)+l('M-21 -6C-29 -25 -7 -39 11 -26C27 -13 15 7 -2 6C-17 5 -21 -12 -11 -21C0 -30 14 -14 6 -7','#8f6246',.5)+'</g>'+'<g data-tentacle="">'+l('M31 -14Q31 -24 27 -29M35 -14Q39 -23 44 -26','#76694e',1.1)+el(27,-29,1.5,1.5,'#4c4938')+el(44,-26,1.5,1.5,'#4c4938')+'</g>'+l('M32 -9L28 -14M36 -9L42 -13M-15 11L-12 9M-7 11L-4 9M2 10L5 8M11 8L13 6','#826e51');
}
const art={bumblebee,honeybee,ladybird,dragonfly,damselfly,beetle,hummingbird,snail};
export const gardenSpecies=Object.freeze(Object.keys(art));
export const gardenNames=Object.freeze({bumblebee:'Bumblebee',honeybee:'Honeybee',ladybird:'Ladybird',dragonfly:'Dragonfly',damselfly:'Damselfly',beetle:'Garden beetle',hummingbird:'Hummingbird',snail:'Garden snail'});
export function gardenArt(kind,key=kind){
 if(!Object.hasOwn(art,kind))return null;
 const id='garden-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'');
 const grad='<defs><linearGradient id="'+id+'-tone" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#f8e6c1" stop-opacity=".25"/><stop offset=".5" stop-color="#f8e6c1" stop-opacity="0"/><stop offset="1" stop-color="#302d28" stop-opacity=".23"/></linearGradient></defs>';
 // Directional micro-hatching follows each species' body, avoiding the transparent wings.
 const ranges={bumblebee:[12,-17,31],honeybee:[8,-20,27],ladybird:[17,-9,26],dragonfly:[3,6,52],damselfly:[1.5,6,48],beetle:[12,-8,24],hummingbird:[10,-16,23],snail:[0,0,0]};
 const [w,top,bottom]=ranges[kind];let hatch='';
 if(w)for(let i=0;i<58;i++){const y=top+(bottom-top)*(i*17%59)/59,x=(i*31%59/59-.5)*w*1.5;hatch+='M'+x.toFixed(2)+' '+y.toFixed(2)+'q.6 .8 1.1 2.1';}
 const shade=kind==='snail'?p('M-24 -18Q-12 -38 6 -28Q-6 -29 -19 -13Z','url(#'+id+'-tone)','none'):kind==='hummingbird'?p('M-9 -17Q-19 3 -9 22Q-3 28 4 26Q-8 14 -9 -17Z','url(#'+id+'-tone)','none'):'';
 const accents={bumblebee:l('M-13 -13Q-18 -21 -15 -25M-10 -15L-12 -26M-6 -17L-7 -28M1 -17L1 -28M7 -16L9 -26M13 -13L17 -21M-16 10L-22 12M16 10L22 12M-12 23L-17 28M12 23L17 28','#bc9b61',.55),honeybee:l('M-10 -17L-14 -22M-7 -20L-10 -27M-3 -21L-4 -29M3 -21L4 -29M8 -20L10 -27M10 -17L14 -22','#d5b27d',.6),ladybird:l('M-17 -5Q-23 9 -15 21M17 -5Q23 9 15 21','#efbb9c',.8),beetle:l('M-12 -6Q-15 10 -8 24M12 -6Q15 10 8 24','#c7d1a0',.65),dragonfly:l('M-4 -13Q-9 -9 -5 -4M4 -13Q9 -9 5 -4','#c2d3a6',.7),damselfly:l('M-2 7L-1 50M2 7L1 50','#c1e1c5',.4)};
 // Material gradients are scoped per instance; membrane remains translucent and
 // body color is varied in lightness rather than merely adding another line overlay.
 let anatomy=art[kind](key),defs='',i=0;
 const palette=new Map(),rgb=hex=>[1,3,5].map(j=>parseInt(hex.slice(j,j+2),16)),mix=(a,b,t)=>'#'+a.map((v,j)=>Math.round(v+(b[j]-v)*t).toString(16).padStart(2,'0')).join('');
 anatomy=anatomy.replace(/fill="(#[0-9a-f]{6})"/gi,(all,color)=>{
  if(!palette.has(color)){const v=rgb(color),lum=v[0]*.21+v[1]*.72+v[2]*.07,name=id+'-material-'+i++,membrane=['#d9e3d5'].includes(color);
   const light=mix(v,[255,247,220],membrane?.45:lum<90?.20:.35),dark=mix(v,[36,26,24],membrane?.12:.29);
   defs+='<radialGradient id="'+name+'" cx=".27" cy=".18" r=".95"><stop stop-color="'+light+'"/><stop offset=".55" stop-color="'+color+'"/><stop offset="1" stop-color="'+dark+'"/></radialGradient>';palette.set(color,name);}
  return 'fill="url(#'+palette.get(color)+')"';
 });
 return grad+'<defs>'+defs+'</defs>'+anatomy+shade+(accents[kind]||'')+'<g opacity=".32">'+l(hatch,kind==='ladybird'||kind==='beetle'?'#e5c4a0':'#efe0b8',.38)+'</g>';
}
