// Generated from public/water-pouring-game/index.html. Run node server/pour-duel/generate-physics.mjs.
const DURATION=4, VOLUME=160, RATE=48, STEP=1/120, TOTAL_ROUNDS=3, CAPACITY=120, W=600,H=450, RIM=298, FLOOR=433;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const validRounds=n=>[3,5,7,9].includes(n);
export const STEP_SECONDS=STEP;
function mouth(t){return {x:t.x+24+t.tilt*13,y:146+t.tilt*6};}
function clipBelow(poly,y){
 const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ina=a.y>=y,inb=b.y>=y;if(ina)out.push(a);if(ina!==inb){const q=(y-a.y)/(b.y-a.y);out.push({x:a.x+(b.x-a.x)*q,y});}}return out;
}
function area(poly){let a=0;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];a+=p.x*q.y-q.x*p.y;}return Math.abs(a)/2;}
function fillPlane(poly,ratio){let lo=Math.min(...poly.map(p=>p.y)),hi=Math.max(...poly.map(p=>p.y));const total=area(poly);for(let i=0;i<20;i++){const mid=(lo+hi)/2;if(area(clipBelow(poly,mid))>total*clamp(ratio,0,1))lo=mid;else hi=mid;}return (lo+hi)/2;}
const GLASS_PROFILES={
 cylinder:{h:112,top:.075,scale:1,ellipse:6,profile:[[2,.46],[38,.45],[78,.43],[91,.39],[99,.28]]},
 tapered:{h:112,top:.075,scale:1,ellipse:6,profile:[[2,.46],[38,.39],[78,.30],[91,.27],[98,.19]]},
 faceted:{h:112,top:.075,scale:1,ellipse:6,profile:[[2,.46],[38,.42],[78,.34],[91,.31],[99,.22]]},
 fluted:{h:126,top:.065,scale:1,ellipse:6,profile:[[2,.46],[44,.42],[90,.37],[106,.32],[113,.22]]},
 coupe:{h:118,top:.065,scale:1,ellipse:5,profile:[[2,.46],[14,.42],[26,.33],[37,.20],[43,.07]]},
 round:{h:118,top:.075,scale:1.24,ellipse:6,profile:[[2,.46],[25,.56],[53,.59],[82,.48],[98,.28]]}
};
function profileFor(g){return GLASS_PROFILES[g.style]||null;}
function glassShape(g){const w=g.width,x=g.x,p=profileFor(g)?.profile||[[2,.45],[64,.36],[89,.31],[96,.20]];return p.map(([y,r])=>({x:x+w*r,y:RIM+y})).concat(p.slice().reverse().map(([y,r])=>({x:x-w*r,y:RIM+y})));}
const glassPlanes=new Map();
function glassPlane(g,caught){const key=(g.style||'legacy')+':'+g.width+':'+caught;if(!glassPlanes.has(key))glassPlanes.set(key,fillPlane(glassShape({x:0,width:g.width,style:g.style}),caught/VOLUME));return glassPlanes.get(key);}
function glassHalfWidth(g,y){const p=profileFor(g)?.profile||[[2,.45],[64,.36],[89,.31],[96,.20]];const yy=y-RIM;for(let i=1;i<p.length;i++){if(yy<=p[i][0]){const a=p[i-1],b=p[i],k=clamp((yy-a[0])/(b[0]-a[0]),0,1);return g.width*(a[1]+(b[1]-a[1])*k);}}return g.width*p.at(-1)[1];}

export function createPhysics(initial){
let state,accumulator=0,last=0,dragging=null,keys=new Set(),lastUi=0;
const sync=()=>{};
function splash(t,x,y,kind){t.splashes.push({x,y,age:0,kind,u:kind==='catch'?(x-glass(t.t+t.settle).x)/glass(t.t+t.settle).width:0});if(t.splashes.length>36)t.splashes.shift();}
function newTurn(round,player){return {round,player,phase:'ready',t:0,settle:0,water:VOLUME,caught:0,missed:0,drops:[],inside:[],splashes:[],burst:0,aim:300,x:300,pouring:false,credit:0,tilt:0};}
function fresh(moving=state?.moving??false,glassStyle=state?.glassStyle??'tapered',bottleStyle=state?.bottleStyle??'slender',totalRounds=state?.totalRounds??TOTAL_ROUNDS){if(!validRounds(totalRounds))throw Error('Invalid round count');state={blind:4,totalRounds,pours:Array.from({length:totalRounds},()=>[null,null]),bottleStyle:["slender","bulb","angular","teardrop","prism","flask"].includes(bottleStyle)?bottleStyle:'slender',glassStyle:Object.hasOwn(GLASS_PROFILES,glassStyle)?glassStyle:'tapered',moving:false,scores:[0,0],wins:[0,0],roundResults:Array.from({length:totalRounds},()=>[null,null]),round:0,order:0,turn:newTurn(0,0),finished:false};keys.clear();dragging=null;accumulator=0;last=0;lastUi=0;sync();}
function glass(t){const style=state.glassStyle||'tapered';if(!state.moving)return {x:300,width:110,style};const r=state.turn.round;return {x:300+(92+r*25)*Math.sin(t*(1.75+r*.42)+r*.6),width:110-Math.min(r,2)*14,style};}
function start(){const t=state.turn;if(t.phase!=='ready')return;t.phase='playing';keys.clear();sync();}
function setPour(v){const t=state.turn;const on=t.phase==='playing'&&v;if(on&&!t.pouring)t.burst++;t.pouring=on;sync();}
function next(){if(state.finished){fresh();return;}const t=state.turn;if(t.phase==='ready'){start();return;}if(t.phase!=='result')return;if(state.order===1&&blindWinner(state.pours[t.round])===null){for(let i=0;i<2;i++)state.scores[i]-=state.roundResults[t.round][i];state.pours[t.round]=[null,null];state.roundResults[t.round]=[null,null];state.order=0;state.turn=newTurn(t.round,t.round%2);sync();return;}state.order++;if(state.order===2){state.order=0;state.round++;}if(state.round===state.totalRounds){state.finished=true;sync();return;}const first=state.round%2;state.turn=newTurn(state.round,state.order===0?first:1-first);sync();}
function winner(values){return values[0]===values[1]?null:values[0]>values[1]?0:1;}
function blindWinner(amounts){
 const valid=amounts.map(v=>v<=CAPACITY);if(!valid[0]&&!valid[1])return null;
 if(valid[0]!==valid[1])return valid[0]?0:1;return winner(amounts);
}
function complete(){
 const t=state.turn;if(t.phase!=='settling')return;t.phase='result';t.pouring=false;
 const amount=VOLUME-t.water,score=amount>CAPACITY?0:amount;
 state.pours[t.round][t.player]=amount;state.roundResults[t.round][t.player]=score;state.scores[t.player]+=score;
 const p=state.pours[t.round];if(p.every(v=>v!==null)){const w=blindWinner(p);if(w!==null)state.wins[w]++;}
 keys.clear();sync();
}
function confirmPour(){const t=state.turn;if(t.phase!=='playing')return;t.pouring=false;t.phase='settling';complete();}
function step(dt){
 const t=state.turn;if(t.phase!=='playing')return;
 t.t+=dt;t.tilt+=((t.pouring?1:0)-t.tilt)*Math.min(1,dt*12);
 if(t.pouring&&t.water>0){t.credit+=RATE*dt;while(t.credit>=1-1e-9&&t.water>0){t.credit=Math.max(0,t.credit-1);t.water--;if(t.caught<CAPACITY)t.caught++;else t.missed++;}}
}
function publicGame(g,seat=null){
 const copy=JSON.parse(JSON.stringify(g));
 for(let r=0;r<g.totalRounds;r++)if(!g.pours[r].every(v=>v!==null)){copy.pours[r]=[null,null];copy.roundResults[r]=[null,null];}
 copy.scores=[0,0];for(const pair of copy.roundResults)for(let i=0;i<2;i++)copy.scores[i]+=pair[i]??0;
 const t=copy.turn;if(!g.pours[t.round].every(v=>v!==null)&&seat!==t.player){
  Object.assign(t,{water:VOLUME,caught:0,missed:0,credit:0,t:0,settle:0,tilt:0,x:300,aim:300,drops:[],inside:[],splashes:[],burst:0,pouring:false});
 }
 copy.privatePour=Number.isInteger(seat)&&[0,1].includes(seat)?g.pours[t.round][seat]:null;
 return copy;
}
function formatPour(amount){return amount>CAPACITY?amount+' mL · overflow':amount+' mL';}

fresh();if(initial&&(initial.blind!==4||!validRounds(initial.totalRounds??TOTAL_ROUNDS)||initial.roundResults?.length!==(initial.totalRounds??TOTAL_ROUNDS)||initial.pours?.length!==(initial.totalRounds??TOTAL_ROUNDS))){fresh(initial.moving,initial.glassStyle,initial.bottleStyle);}else if(initial){state=structuredClone(initial);state.totalRounds=initial.totalRounds??TOTAL_ROUNDS;state.moving=false;state.glassStyle=Object.hasOwn(GLASS_PROFILES,state.glassStyle)?state.glassStyle:"tapered";state.bottleStyle=["slender","bulb","angular","teardrop","prism","flask"].includes(state.bottleStyle)?state.bottleStyle:"slender";}
return {get state(){return state},fresh,next,step,setPour,confirmPour,publicGame(seat){return publicGame(state,seat)},setAim(n){}};
}
