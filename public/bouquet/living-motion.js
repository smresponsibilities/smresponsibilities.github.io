// Periodic, deliberately time-compressed natural-history animation. Pure functions,
// no frame-history state: editor and export sample exactly the same pose.
const TAU=2*Math.PI,wrap=t=>((t%1)+1)%1,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=t=>{t=clamp(t);return clamp(t*t*t*(t*(t*6-15)+10));};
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
 const cycles=Math.max(1,Math.round(duration*Math.min(7,rate*wingbeat))),theta=TAU*(phase*cycles+offset);
 const stroke=.12+.88*Math.pow(.5+.5*Math.cos(theta),.74),restOpen=kind==='dragonfly'?.98:kind==='damselfly'?.13:kind==='luna'||kind==='rosyMaple'?.72:kind==='bumblebee'||kind==='honeybee'?.30:.20+.12*Math.sin(TAU*u)**2;
 const open=wingbeat===0?.85:clamp(stroke*(1-(hover?0:landing))+(hover?0:landing)*restOpen+.55*glide*(1-landing)*(1-stroke),.08,1);
 const hind=wingbeat===0?1:.18+.82*(.5+.5*Math.cos(theta+(kind==='dragonfly'?Math.PI*.65:Math.PI*.32)));
 const flash=band(wrap(phase*2+offset),.09,.15,.21,.36)+.67*band(wrap(phase*2+offset),.47,.51,.55,.65);
 return {rest,landing,open,hind,flash,wingAngle:wingbeat===0?0:(Math.sin(theta)*12+Math.sin(theta*2)*2)*(1-(hover?0:landing)),stage:crawl?'crawl':landing>.96?(hover?'feeding':'perched'):rest>.03?'approach':'flight'};
}
const places=[[76,540],[403,518],[132,470],[355,558],[68,452],[410,430],[180,552],[300,548],[90,390],[390,388],[180,465],[305,455]];
export function woodlandMotion(kind,phase,slot,behavior='mixed',speed=1){
 phase=wrap(phase);const u=wrap(phase+slot*.137+.17),q=TAU*u,still=behavior==='resting';
 const hops={bunny:[10,16,.22,.67],lopBunny:[7,10,.25,.69],robin:[7,12,.32,.59],frog:[17,22,.19,.72]};
 const hop=hops[kind],walk=['hedgehog','duckling','fawn'].includes(kind),moving=!still&&(!!hop||walk);
 const step=wrap(u*2),first=u<.5,base=places[slot%places.length];
 const lift=hop?.[2]??.2,touch=hop?.[3]??.7,flight=interval(step,lift,touch);
 const air=moving&&hop&&flight>0&&flight<1?Math.sin(Math.PI*flight)**2:0;
 const crouch=moving&&hop?band(step,.04,.13,lift-.015,lift+.015):0,land=moving&&hop?band(step,touch-.04,touch+.035,touch+.09,touch+.19):0;
 const travel=hop?flight:walk?interval(step,.12,.88):0,reach=hop?.[1]??(kind==='fawn'?10:kind==='duckling'?8:5);
 const dx=moving?(first?-travel:travel-1)*reach:0,gait=moving&&walk?band(step,.08,.18,.82,.92)*Math.sin(TAU*step*2):0;
 const breath=(.5+.5*Math.sin(q*(kind==='fox'?2:3)))*.009;
 // Keep a readable profile throughout the loop. Do not collapse a flat illustration to zero width.
 const facingScale=1;
 return {x:base[0]+dx,y:base[1]-(hop?.[0]??0)*air,stretch:1+air*.055-crouch*.055-land*.035+breath,tilt:hop?-3*crouch+2*air-2*land:walk?1.4*gait:0,air,crouch,land,walk:gait,step,flight,facingScale,stage:air>.02?'hop':crouch>.02?'crouch':land>.02?'land':moving&&walk&&Math.abs(gait)>.01?'walk':'idle',u};
}
export function partPose(kind,name,phase,slot,pose,index=0){
 const q=TAU*pose.u,slow=Math.sin(q*2),quick=Math.sin(q*5),sniff=band(pose.u,.11,.16,.29,.34);
 const nibble=band(pose.u,.22,.28,.61,.69)*Math.sin(q*7);
 let a=0;
 if(name==='ear')a=(kind==='bunny'||kind==='lopBunny'?5:3)*Math.sin(q*2+index*.8)+4*sniff;
 if(name==='nose')a=kind==='fox'?0:2*quick*sniff;
 if(name==='head')a=kind==='fox'?1.1*slow:kind==='squirrel'?-3*nibble:kind==='robin'?9*band(pose.u,.12,.19,.29,.37):kind==='duckling'?4*pose.walk:kind==='dormouse'?3*sniff:2*slow;
 if(name==='tail')a=kind==='fox'?1.5*slow:kind==='squirrel'?6*slow+3*pose.air:4*slow;
 if(name==='paw')a=kind==='squirrel'?5*nibble:kind==='frog'?(-9*pose.air+16*pose.land+8*band(pose.flight,.55,.72,.93,1)):kind==='dormouse'?2*nibble:4*pose.walk;
 if(name==='feet'||name==='frontFeet'||name==='hindFeet'){a=kind==='frog'?18*pose.air-7*pose.crouch:kind==='robin'?10*pose.air:kind==='bunny'||kind==='lopBunny'?(name==='frontFeet'?-12*pose.air+9*pose.land:16*pose.air-7*pose.crouch):(kind==='fawn'?([1,-1,-1,1][index%4]):(index%2?-1:1))*7*pose.walk;}
 if(name==='wing')a=kind==='robin'?8*pose.air:2*slow;
 return a;
}

// Pure shared role-index calculation. Inserting a head, tail or decorative
// part no longer changes the gait phase of unrelated feet.
export function woodlandPartAngles(kind,phase,slot,pose,roles){
 const counts=new Map();
 return roles.map(role=>{const index=counts.get(role)||0;counts.set(role,index+1);return partPose(kind,role,phase,slot,pose,index);});
}
