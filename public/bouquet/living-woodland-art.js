// Original, illustrated woodland studies. No external media, random clocks or filters.
const ink='#594b40';
const p=(d,fill,stroke=ink,w=.75)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const l=(d,c=ink,w=.65)=>p(d,'none',c,w);
const e=(x,y,rx,ry,c,s='none')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'" stroke-width=".65"/>';
const part=(name,origin,art)=>'<g data-woodland-part="'+name+'" data-origin="'+origin+'">'+art+'</g>';
const eye=(x,y,r=3)=>e(x,y,r,r*1.1,'#392e28')+e(x-.8,y-1,r*.3,r*.33,'#fff3dd')+l('M'+(x-r)+' '+(y-.5)+'q'+r+' -'+(r+1)+' '+(r*2)+' 0','#6e5141',.55);
const fur=(d,c,key,shine='#f7e4be',shade='#785c48')=>{
 const id=key+'-fur';let strokes='';
 for(let i=0;i<160;i++){const x=-65+(i*37%131),y=-75+(i*53%125),len=2+(i%5)*.6;strokes+='M'+x+' '+y+'q1 '+(len*.4)+' 2 '+len;}
 return '<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath><linearGradient id="'+id+'-tone" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="'+shine+'"/><stop offset=".44" stop-color="'+c+'"/><stop offset="1" stop-color="'+shade+'"/></linearGradient></defs>'+p(d,'url(#'+id+'-tone)')+'<g clip-path="url(#'+id+')" opacity=".43">'+l(strokes,shine,.45)+'</g>';
};
const whiskers=(x,y)=>l('M'+x+' '+y+'q-8 -3 -15 -1m15 3q-9 0 -14 5m14 -2q-6 4 -10 7','#8c7560',.45);
const ground=()=>e(0,40,36,3,'#79664b','none').replace('/>',' opacity=".14"/>');
function rabbit(key,lop=false){
 const c=lop?'#e4d4bd':'#b99370',light=lop?'#fff4df':'#e8c9a0',dark=lop?'#a69b86':'#806047';
 return ground()+part('tail','28 22',fur('M24 15Q35 4 42 16Q46 25 33 29L25 26Z',light,key+'t',light,dark))+
 fur('M-12 -12Q7 -27 27 -7Q44 11 29 34Q18 43 -8 36Q-24 30 -22 11Z',c,key+'b',light,dark)+
 fur('M-2 9Q22 0 27 23Q30 39 7 39Q-7 34 -2 9Z',c,key+'h',light,dark)+
 p('M-13 15Q-3 22 -6 36L-22 38Q-28 32 -19 30L-22 20Z',light)+p('M9 34Q28 30 33 36Q34 42 15 42L4 40Z',light)+
 part('head','-21 -10',
 part('ear','-23 -31',fur(lop?'M-23 -32Q-43 -43 -46 -21Q-49 0 -40 6Q-30 1 -30 -22Z':'M-26 -32Q-40 -58 -33 -69Q-24 -75 -16 -37Z',c,key+'e1',light,dark)+p(lop?'M-32 -30Q-42 -28 -42 -9L-39 -1Z':'M-28 -38Q-36 -61 -31 -64Q-25 -62 -21 -37Z','#c5988d','none'))+
 part('ear','-12 -30',fur(lop?'M-12 -31Q4 -40 6 -20Q7 0 -4 5Q-13 0 -13 -19Z':'M-14 -31Q-18 -61 -7 -72Q2 -75 -2 -47L-5 -30Z',c,key+'e2',light,dark)+p(lop?'M-8 -29Q1 -29 1 -11L-4 -3Z':'M-10 -37Q-10 -58 -5 -65L-6 -39Z','#cb9f92','none'))+
 fur('M-38 -20Q-34 -38 -17 -38Q4 -35 2 -15Q0 -2 -14 4Q-37 7 -43 -7Q-46 -16 -38 -20Z',c,key+'face',light,dark)+
 p('M-41 -11Q-30 -20 -22 -9Q-19 0 -31 1Q-42 -1 -44 -8Z',light,'none')+eye(-24,-22,3.3)+part('nose','-42 -11',p('M-45 -12Q-41 -15 -37 -12Q-41 -7 -45 -12Z','#9b726d')+l('M-41 -10v4q3 3 6 0'))+whiskers(-37,-8));
}
function squirrel(k){
 return ground()+part('tail','17 22',fur('M19 26Q55 35 59 1Q66 -35 41 -49Q17 -60 12 -38Q8 -23 32 -19Q48 -12 35 6Q28 15 17 13Z','#b96e44',k+'t','#efbf84','#864a36')+l('M28 21Q59 8 49 -19Q43 -37 26 -39M32 16Q48 0 38 -17','#f4c791',1.2))+
 fur('M-16 -17Q3 -25 15 -7Q36 13 16 35Q4 43 -19 33Q-25 15 -16 -17Z','#b9754b',k+'b','#eac497','#81503c')+p('M-21 -10Q-1 -14 3 4Q6 24 -10 35Q-24 27 -21 -10Z','#f3dfbd','none')+
 p('M-1 24Q18 18 19 31L25 38Q12 43 -5 39Z','#be855d')+
 part('head','-19 -14',part('ear','-23 -35',p('M-30 -30L-31 -50L-25 -45L-22 -53L-15 -33Z','#ad704d')+p('M-26 -34L-26 -44L-20 -34Z','#d8a78b','none'))+fur('M-37 -25Q-26 -42 -9 -33Q8 -22 -4 -8Q-19 5 -37 -8Q-46 -13 -37 -25Z','#bf7d50',k+'h','#e8bd8e','#8b5139')+p('M-40 -15Q-30 -20 -23 -11L-31 -5Q-40 -6 -40 -15Z','#e9c9a1','none')+eye(-24,-24)+e(-41,-14,2.6,2,'#46342c')+whiskers(-37,-12))+
 part('paw','-13 2',p('M-14 -4Q-8 -7 -6 1L-18 13Q-24 14 -26 8Z','#bc855e')+p('M-29 6Q-36 12 -27 22Q-18 23 -17 13Z','#9b6946')+p('M-33 8Q-27 0 -20 8L-18 12Q-25 16 -33 12Z','#76573b')+l('M-32 9l10 3m-8 -6l6 4','#b48e61'));
}
function hedgehog(k){
 let spines='';for(let i=0;i<105;i++){const a=(i*2.39996),rad=Math.sqrt((i+.5)/105),x=8+rad*35*Math.cos(a),y=5+rad*24*Math.sin(a);spines+=l('M'+x.toFixed(2)+' '+y.toFixed(2)+'l'+(4+rad*5).toFixed(2)+' '+(-4-rad*5).toFixed(2),i%3===0?'#dfc39a':'#705640',i%3===0?.9:.7);}
 return ground()+p('M-13 -15Q-8 -28 5 -24L13 -31L17 -25L24 -29L28 -22L36 -24L39 -16L47 -12L44 -5L49 2L43 9L47 16L39 20L36 28Q13 39 -11 28Z','#a58a65')+spines+
 fur('M-15 -12Q-31 -17 -34 -2L-49 12Q-50 21 -33 24Q-26 36 -10 31Q5 14 -15 -12Z','#cdb18b',k+'h','#f2dfbe','#9c8063')+e(-14,-8,6,8,'#b29172',ink)+e(-15,-8,3,5,'#cfa69a')+eye(-30,4,2.8)+part('nose','-47 13',e(-48,13,4,3,'#47382f'))+p('M-23 28L-31 36L-13 38L-8 31Z','#a9886b')+p('M21 28L25 37L39 36L33 29Z','#a9886b');
}
function dormouse(k){
 return ground()+part('tail','22 23',fur('M19 23Q39 32 49 12Q59 -8 43 -18Q29 -22 31 -10Q41 -5 35 9Q30 16 21 14Z','#b68b59',k+'t','#eed2a3','#8e684a'))+fur('M-20 7Q-12 -15 12 -12Q36 -5 33 20Q28 42 0 39Q-22 37 -20 7Z','#c29864',k+'b','#edd5a9','#956a4b')+p('M-13 14Q-4 6 13 17Q19 36 1 37Q-13 36 -13 14Z','#f0dcbc','none')+part('head','-21 0',e(-29,-23,10,11,'#c19b73',ink)+e(-30,-24,6,7,'#d5aca0')+e(-9,-25,9,10,'#c19b73',ink)+fur('M-41 -12Q-36 -30 -19 -28Q1 -28 4 -9Q6 10 -15 16Q-37 17 -43 4Z','#c29b68',k+'h','#edcf9e','#96714e')+p('M-41 -2Q-31 -10 -20 0Q-16 13 -29 13Q-42 12 -44 3Z','#f1dfc0','none')+eye(-25,-10,4.1)+e(-44,1,3,2,'#77534b')+whiskers(-39,2))+p('M-13 30Q-23 29 -25 36Q-18 43 -5 37Z','#e7cda6');
}
function robin(k){
 return ground()+part('tail','20 9',p('M15 0L50 -5L40 9L49 13L18 18Z','#8d8067')+l('M21 7L43 0M22 11L40 10','#c4b28e'))+
 fur('M-28 -7Q-11 -32 13 -17Q36 -3 27 19Q20 37 -2 35Q-30 31 -33 11Z','#a69a78',k+'b','#e1d4b0','#746a55')+p('M-30 -4Q-18 -17 -6 -8Q6 6 1 23Q-6 35 -23 26Q-35 17 -30 -4Z','#ce8055','none')+
 part('wing','7 0',p('M-3 -7Q10 -18 26 -1L21 24Q5 27 -3 13Z','#8c8067')+l('M1 -1Q8 7 23 10M2 4Q9 13 22 16M4 10Q12 19 20 21','#c9b99b',1))+
 part('head','-23 -9',fur('M-37 -19Q-29 -37 -12 -32Q4 -26 -3 -9Q-12 4 -30 -2Q-42 -6 -37 -19Z','#b5a580',k+'h','#dfcba4','#867254')+p('M-38 -17Q-26 -27 -19 -17Q-13 -5 -27 -1Q-40 -4 -38 -17Z','#ce8055','none')+eye(-28,-19,2.7)+p('M-37 -16L-50 -12L-38 -10Z','#665342'))+part('feet','-1 31',l('M-8 28L-10 40L-17 42M-10 40L-4 42M4 28L5 40L-1 42M5 40L12 41','#88694e',1.3));
}
function fawn(k){
 return ground()+part('tail','29 0',p('M28 1Q42 -11 41 0Q38 10 29 9Z','#b2855b')+p('M35 -2L40 -5L39 1Z','#f3dfbd','none'))+
 part('feet','5 12',p('M-12 8L-9 32L-13 40L-5 42L0 32L-1 10Z','#b78c66')+p('M21 8L24 34L21 41L29 42L32 32L31 5Z','#bd926b')+p('M-13 39L-5 39L-5 43L-14 43Z','#685346')+p('M21 39L29 39L29 43L20 43Z','#685346'))+
 fur('M-21 -14Q-3 -27 22 -14Q39 -7 34 13Q22 28 -3 20Q-23 17 -21 -14Z','#c1966c',k+'b','#edcba0','#92684f')+
 Array.from({length:13},(_,i)=>e(-13+(i%5)*9+(i%2)*2,-10+Math.floor(i/5)*7,2.4,1.65,'#f1dfbd')).join('')+
 fur('M-19 9Q-31 -5 -32 -26L-15 -32Q-6 -12 -3 12Z','#bf966d',k+'n','#edcea5','#9a7155')+
 part('head','-26 -27',part('ear','-23 -44',p('M-27 -40Q-20 -65 -7 -58Q-5 -43 -22 -37Z','#b78c67')+p('M-22 -42Q-15 -56 -10 -54L-13 -44Z','#d0a299','none'))+p('M-34 -40Q-56 -49 -54 -61Q-35 -59 -28 -43Z','#bb926d')+p('M-36 -45L-49 -56Q-48 -48 -37 -42Z','#d3aaa0','none')+fur('M-43 -34Q-40 -51 -23 -49Q-6 -44 -12 -27Q-19 -17 -40 -20Q-52 -23 -43 -34Z','#c49c73',k+'h','#f0d7b2','#9a7355')+p('M-45 -30Q-37 -34 -29 -26L-36 -20Q-48 -19 -49 -26Z','#f0dbbb','none')+eye(-29,-36,3.7)+e(-48,-28,3,2.4,'#574237'));
}
function fox(k){
 return ground()+fur('M-22 4Q-14 -25 15 -25Q43 -24 43 7Q40 36 14 39Q-13 40 -29 22Z','#c5824f',k+'b','#e7b583','#9b583b')+
 part('head','-20 0',p('M-42 -13L-43 -39L-23 -21L-10 -39L-3 -13Z','#b86b42')+p('M-39 -19L-39 -31L-29 -19ZM-17 -20L-10 -31L-9 -17Z','#dfb09a','none')+fur('M-45 -13Q-24 -29 -5 -13Q0 1 -22 19L-39 15Q-50 6 -45 -13Z','#c9834d',k+'h','#efbc8b','#9d593c')+p('M-44 -4Q-30 -1 -22 17Q-38 22 -48 7Z','#f1dec0','none')+p('M-9 -4Q-18 1 -22 17L-11 11Z','#f1dec0','none')+l('M-37 -5Q-32 -1 -27 -5M-17 -5Q-13 -1 -9 -5','#594037',1.2)+e(-23,17,3.6,2.5,'#49342d'))+
 part('tail','24 17',fur('M30 6Q57 8 48 26Q39 47 5 41Q-20 39 -32 25Q-21 12 -2 23Q18 35 30 6Z','#ca8751',k+'t','#edbd89','#98573c')+p('M-32 25Q-21 12 -7 22L-13 25L-6 30L-12 33L-8 38Q-24 35 -32 25Z','#f4e3c7','none'));
}
function frog(k){
 return ground()+part('feet','0 17',p('M-17 3Q-41 7 -41 27L-28 28L-36 34L-23 31L-19 37L-15 21Z','#7b9562')+p('M17 3Q41 7 41 27L28 28L36 34L23 31L19 37L15 21Z','#7b9562'))+
 fur('M-24 -5Q-24 -29 0 -30Q24 -29 24 -5Q32 16 17 26Q0 34 -17 26Q-32 16 -24 -5Z','#8da66c',k+'b','#c9d39b','#5b7958')+p('M-19 4Q0 12 19 4Q20 28 0 30Q-20 28 -19 4Z','#e1ddae','none')+
 part('head','0 -8',e(-18,-19,12,12,'#9fb77c',ink)+e(18,-19,12,12,'#9fb77c',ink)+e(-18,-19,7,6,'#d9bd75',ink)+e(18,-19,7,6,'#d9bd75',ink)+e(-18,-19,5,2.5,'#3f4937')+e(18,-19,5,2.5,'#3f4937')+l('M-19 -3Q0 5 19 -3','#64724b',.9)+e(-6,-10,1,.7,'#5c754b')+e(6,-10,1,.7,'#5c754b'))+
 p('M-16 14L-21 27L-27 29L-16 30L-10 22Z','#8da66c')+p('M16 14L21 27L27 29L16 30L10 22Z','#8da66c');
}
function duck(k){
 return ground()+part('feet','0 28',p('M-9 25L-11 36L-23 40L-4 41L-2 37L-3 25Z','#cb9254')+p('M7 25L9 36L21 40L2 41L1 37L2 25Z','#cb9254'))+
 fur('M-23 -4Q-10 -23 10 -12L32 -15L27 -5Q43 12 23 29Q0 40 -22 27Q-35 14 -23 -4Z','#e0be73',k+'b','#f8e5aa','#b99456')+part('wing','8 8',fur('M-5 1Q12 -4 24 9Q24 24 8 25Q-7 20 -5 1Z','#e4c77d',k+'w','#f6e2a6','#c09a58'))+
 part('head','-23 -10',fur('M-42 -22Q-38 -42 -18 -41Q4 -40 3 -18Q1 2 -21 4Q-44 3 -42 -22Z','#e9ce87',k+'h','#fff0bb','#c4a05c')+p('M-40 -16L-55 -10Q-55 -3 -40 -5L-33 -11Z','#ce9455')+l('M-54 -9L-38 -9','#98653c')+eye(-27,-23,3.1));
}
const art={bunny:k=>rabbit(k),lopBunny:k=>rabbit(k,true),squirrel,hedgehog,dormouse,robin,fawn,fox,frog,duckling:duck};
export const woodlandSpecies=Object.freeze(Object.keys(art));
export const woodlandNames=Object.freeze({bunny:'Baby bunny',lopBunny:'Lop-eared bunny',squirrel:'Red squirrel',hedgehog:'Hedgehog',dormouse:'Hazel dormouse',robin:'Robin',fawn:'Fawn',fox:'Sleeping fox',frog:'Tree frog',duckling:'Duckling'});
export function woodlandArt(kind,key){return Object.hasOwn(art,kind)?art[kind]('wood-'+String(key).replace(/[^a-zA-Z0-9_-]/g,'')):null;}
