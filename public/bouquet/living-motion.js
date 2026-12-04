// Periodic, deliberately time-compressed natural-history animation. Pure functions,
// no frame-history state: editor and export sample exactly the same pose.
const TAU=2*Math.PI,wrap=t=>((t%1)+1)%1,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10);};
const interval=(t,a,b)=>ease((t-a)/(b-a));
const band=(t,a,b,c,d)=>interval(t,a,b)*(1-interval(t,c,d));
const profiles={
 monarch:[2.8,0.08,.20,.24,.54,.67],morpho:[2.0,.08,.20,.24,.54,.67],swallowtail:[3.2,.12,.23,.28,.54,.67],
 paintedLady:[3.7,.07,.20,.24,.55,.68],cabbageWhite:[3.6,.08,.19,.23,.52,.66],peacock:[2.7,.12,.25,.29,.57,.70],
 luna:[2.2,.12,.24,.28,.59,.72],rosyMaple:[3,.10,.22,.28,.62,.75],
 firefly:[3.8,.06,.20,.24,.48,.62],bumblebee:[5.2,.08,.24,.29,.57,.70],honeybee:[5.8,.06,.22,.27,.52,.65],
 dragonfly:[4.1,.08,.18,.24,.64,.75],damselfly:[3.6,.12,.24,.29,.68,.78],hummingbird:[5.5,.08,.24,.30,.49,.66],
 ladybird:[2.1,.08,.22,.27,.68,.78],beetle:[2.5,.08,.22,.27,.68,.78],snail:[0,.1,.2,.3,.6,.7]
};
export function insectMotion(kind,phase,offset,duration,wingbeat,behavior){
 phase=wrap(phase);const [rate,a,b,c,d,e]=profiles[kind]||profiles.monarch;
 const u=wrap(phase+offset),approach=band(u,a,b,d,e),contact=band(u,b,c,d,e);
 const crawl=['ladybird','beetle','snail'].includes(kind);
 const rest=crawl?1:behavior==='resting'?1:behavior==='flight'?0:approach;
 const landing=crawl?1:behavior==='resting'?1:behavior==='flight'?0:contact;
 const hover=kind==='hummingbird',glide=kind==='morpho'||kind==='swallowtail'||kind==='monarch'?band(u,.78,.84,.91,.97):0;
 // Integer cycles guarantee exact loop closure. Wing frequencies are slowed for readable artwork.
 const cycles=Math.max(1,Math.round(duration*rate*wingbeat)),theta=TAU*(phase*cycles+offset);
 const stroke=.12+.88*Math.pow(.5+.5*Math.cos(theta),.74),restOpen=kind==='dragonfly'?.98:kind==='damselfly'?.13:kind==='luna'||kind==='rosyMaple'?.72:kind==='bumblebee'||kind==='honeybee'?.30:.20+.12*Math.sin(TAU*u)**2;
 const open=wingbeat===0?.85:clamp(stroke*(1-(hover?0:landing))+(hover?0:landing)*restOpen+.55*glide*(1-landing)*(1-stroke),.08,1);
 const hind=.18+.82*(.5+.5*Math.cos(theta+(kind==='dragonfly'?Math.PI*.65:Math.PI*.32)));
 const flash=band(wrap(phase*2+offset),.09,.15,.21,.36)+.67*band(wrap(phase*2+offset),.47,.51,.55,.65);
 return {rest,landing,open,hind,flash,wingAngle:(Math.sin(theta)*12+Math.sin(theta*2)*2)*(1-(hover?0:landing)),stage:crawl?'crawl':landing>.96?(hover?'feeding':'perched'):rest>.03?'approach':'flight'};
}
const places=[[76,540],[403,518],[132,470],[355,558],[68,452],[410,430],[180,552],[300,548],[90,390],[390,388],[180,465],[305,455]];
export function woodlandMotion(kind,phase,slot,behavior='mixed',speed=1){
 phase=wrap(phase);const u=wrap(phase+slot*.137),q=TAU*u,still=behavior==='resting';
 const hops={bunny:12,lopBunny:8,robin:10,frog:19},height=hops[kind]||0;
 const step=wrap(u*2),air=still?0:band(step,.25,.43,.51,.70),crouch=still?0:band(step,.08,.21,.26,.32),land=still?0:band(step,.66,.72,.78,.87);
 // Short excursions with a distinct stance, lift, landing and recovery. Return during a second hop.
 const travel=still?0:(u<.5?interval(u,.125,.35):1-interval(u,.625,.85));
 const walk=['hedgehog','duckling','fawn'].includes(kind);
 const walking=walk&&!still?Math.sin(q)*6:0,base=places[slot%places.length];
 const dx=height?travel*(slot%2?-1:1)*height*1.25:walking;
 const breath=(.5+.5*Math.sin(q*(kind==='fox'?2:3)))*.014;
 return {x:base[0]+dx,y:base[1]-height*air,stretch:1+air*.045-crouch*.07-land*.045+breath,tilt:height?(-3*crouch+2*air-2*land):walk?1.8*Math.sin(q*4):0,air,crouch,land,walk:walk&&!still?Math.sin(q*4):0,stage:air>.02?'hop':crouch>.02?'crouch':land>.02?'land':walk&&!still?'walk':'idle',u};
}
export function partPose(kind,name,phase,slot,pose,index=0){
 const q=TAU*pose.u,slow=Math.sin(q*2),quick=Math.sin(q*5),sniff=band(pose.u,.11,.16,.29,.34);
 const nibble=band(pose.u,.22,.28,.61,.69)*Math.sin(q*7);
 let a=0;
 if(name==='ear')a=(kind==='bunny'||kind==='lopBunny'?5:3)*Math.sin(q*2+index*.8)+4*sniff;
 if(name==='nose')a=kind==='fox'?0:2*quick*sniff;
 if(name==='head')a=kind==='fox'?1.1*slow:kind==='squirrel'?-3*nibble:kind==='robin'?9*band(pose.u,.12,.19,.29,.37):kind==='duckling'?4*pose.walk:kind==='dormouse'?3*sniff:2*slow;
 if(name==='tail')a=kind==='fox'?1.5*slow:kind==='squirrel'?6*slow+3*pose.air:4*slow;
 if(name==='paw')a=kind==='squirrel'?5*nibble:kind==='frog'?12*pose.air:kind==='dormouse'?2*nibble:4*pose.walk;
 if(name==='feet')a=(index%2?-1:1)*(kind==='frog'?18*pose.air-7*pose.crouch:kind==='robin'?10*pose.air:kind==='bunny'||kind==='lopBunny'?12*pose.air-5*pose.crouch:5*pose.walk);
 if(name==='wing')a=kind==='robin'?8*pose.air:2*slow;
 return a;
}
