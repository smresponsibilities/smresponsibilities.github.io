function rules(o={}){const {length=15,colors=5,bestOf=1,balanced=true,visible=true,silent=false}=o;if(![10,15,20,30].includes(length)||!Number.isInteger(colors)||colors<3||colors>6||![1,3,5,7,9].includes(bestOf)||typeof balanced!=='boolean'||typeof visible!=='boolean'||typeof silent!=='boolean')throw Error('Invalid settings');return {length,colors,bestOf,balanced,visible:silent?false:visible,silent}}

function distribution(o){return Array.from({length:o.colors},(_,i)=>Math.floor(o.length/o.colors)+(i<o.length%o.colors?1:0))}

function randomRow(o,rng=Math.random){const a=o.balanced?distribution(o).flatMap((n,i)=>Array(n).fill(i)):Array.from({length:o.length},()=>Math.floor(rng()*o.colors));for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

function fillRow(partial,o,rng=Math.random){if(!Array.isArray(partial)||partial.length>o.length||partial.some(c=>!Number.isInteger(c)||c<0||c>=o.colors))throw Error('Invalid partial arrangement');const quota=distribution(o);let rest=[];if(o.balanced){for(let c=0;c<o.colors;c++){const left=quota[c]-partial.filter(x=>x===c).length;if(left<0)throw Error('Invalid quota');rest.push(...Array(left).fill(c))}}else rest=Array.from({length:o.length-partial.length},()=>Math.floor(rng()*o.colors));for(let i=rest.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]]}return [...partial,...rest]}

function validRow(a,o){return Array.isArray(a)&&a.length===o.length&&a.every(c=>Number.isInteger(c)&&c>=0&&c<o.colors)&&(!o.balanced||distribution(o).every((n,c)=>a.filter(x=>x===c).length===n))}

function newMatch(options={},starter=0){if(![0,1].includes(starter))throw Error('Invalid starter');return {options:rules(options),starter,round:0,wins:[0,0],results:[],revision:0,phase:'setup',ready:[false,false],rows:[null,null],original:[null,null],misses:[[],[]],history:[],turn:starter,winner:null}}

function setRow(s,seat,row){if(![0,1].includes(seat)||s.phase!=='setup'||s.ready[seat]||!validRow(row,s.options))throw Error('Invalid arrangement');s.rows[seat]=row.slice();s.original[seat]=row.slice();s.ready[seat]=true;s.revision++;if(s.ready.every(Boolean))s.phase='playing'}

function unavailable(s,seat){return s.options.silent?[]:s.misses[seat].slice()}

function seriesComplete(s){return s.phase==='reveal'&&(Math.max(...s.wins)>Math.floor(s.options.bestOf/2)||s.round+1>=s.options.bestOf)}

// Towers are stored top-first. Deeper matches remain for later calls.
const firstClear=(row,color)=>row.indexOf(color)+1;

function call(s,seat,color,revision=s.revision){if(s.phase!=='playing'||seat!==s.turn||revision!==s.revision||!Number.isInteger(color)||color<0||color>=s.options.colors||unavailable(s,seat).includes(color))throw Error('Invalid or stale call');const target=1-seat,row=s.rows[target],removed=firstClear(row,color);if(!removed){if(!s.misses[seat].includes(color))s.misses[seat].push(color)}else s.rows[target]=row.slice(removed);s.history.push({seat,color,removed,hit:removed>0});s.revision++;if(!s.rows[target].length||(s.options.silent&&s.history.length>=2*s.options.length*s.options.colors)){s.winner=s.rows[target].length?null:seat;if(s.winner!==null)s.wins[seat]++;s.phase='reveal';s.results.push({winner:s.winner});}else s.turn=target;return removed}

function nextRound(s){if(s.phase!=='reveal'||seriesComplete(s))throw Error('Match complete or not ready');s.round++;s.revision++;s.phase='setup';s.ready=[false,false];s.rows=[null,null];s.original=[null,null];s.misses=[[],[]];s.history=[];s.turn=((s.starter??0)+s.round)%2;s.winner=null}

function view(s,seat){if(![0,1].includes(seat))throw Error('Invalid seat');const reveal=s.phase==='reveal';return {options:{...s.options},round:s.round,wins:s.wins.slice(),revision:s.revision,phase:s.phase,ready:s.ready.slice(),turn:s.turn,winner:s.winner,own:s.rows[seat]?.slice()??null,opponentCount:reveal||s.options.visible?s.rows[1-seat]?.length??null:null,misses:unavailable(s,seat),history:s.history.map(h=>({seat:h.seat,color:h.color,hit:!reveal&&s.options.silent&&h.seat===seat?null:h.hit,removed:reveal||s.options.visible||h.seat!==seat?h.removed:null})),reveal:reveal?s.original.map(r=>r.slice()):null,results:s.results.map(r=>({winner:r.winner}))}}

function choose(v,difficulty='medium',rng=Math.random){const legal=Array.from({length:v.options.colors},(_,i)=>i).filter(c=>!v.misses.includes(c));if(!legal.length)throw Error('No legal colors');const pick=a=>a[Math.floor(rng()*a.length)];if(difficulty==='easy')return pick(legal);if(difficulty==='medium'){const prev=v.history.filter(h=>h.seat===v.turn).at(-1);return prev?.hit===true&&legal.includes(prev.color)&&rng()<0.5?prev.color:pick(legal)}const scores=legal.map(()=>0);let accepted=0;const observations=v.history.filter(h=>h.seat===v.turn);for(let k=0;k<192;k++){let row=randomRow(v.options,rng),ok=true;for(const h of observations){const n=firstClear(row,h.color);if((h.hit!==null&&Boolean(n)!==h.hit)||(h.removed!==null&&n!==h.removed)){ok=false;break}if(n)row=row.slice(n)}if(!ok||!row.length||(v.opponentCount!==null&&row.length!==v.opponentCount))continue;accepted++;legal.forEach((c,i)=>{const n=firstClear(row,c);scores[i]+=n+(n===row.length?row.length:0)})}if(!accepted)return choose(v,'medium',rng);const max=Math.max(...scores);return pick(legal.filter((_,i)=>scores[i]===max))}

function replayRows(original,history,step){const rows=original.map(r=>r.slice());for(let i=0;i<Math.min(history.length,Math.max(0,step));i++){const h=history[i];rows[1-h.seat]=rows[1-h.seat].slice(h.removed)}return rows}

function seeded(seed){let a=seed>>>0;return ()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296}}

export {replayRows,fillRow,seriesComplete,unavailable,rules,distribution,randomRow,validRow,newMatch,setRow,call,nextRound,view,choose,seeded};
