// Extract the existing canonical browser simulation; no rendering or DOM is imported on the server.
export function extractPhysics(html){
 const script=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
 const section=(a,b)=>{const i=script.indexOf(a),j=script.indexOf(b,i);if(i<0||j<0)throw Error('Missing physics anchors '+a+' / '+b);return script.slice(i,j);};
 const constants=script.match(/const DURATION=[^;]+;/)[0];
 const clamp=script.match(/const clamp=[^;]+;/)[0]+'\n'+script.match(/const validRounds=[^;]+;/)[0];
 const geometry=section('function mouth(t)','function polygon(poly)')+section('const GLASS_PROFILES=','// END_CANONICAL_GLASS_GEOMETRY');
 const splash=section('function splash(t,','// END_CANONICAL_SPLASH');
 let logic=section('function newTurn(','function sync(){');
 logic=logic.replaceAll("$('aim').value='300';",'');
 return '// Generated from public/water-pouring-game/index.html. Run node server/pour-duel/generate-physics.mjs.\\n'.replace('\\n','\n')+constants+'\n'+clamp+'\nexport const STEP_SECONDS=STEP;\n'+geometry+'\nexport function createPhysics(initial){\nlet state,accumulator=0,last=0,dragging=null,keys=new Set(),lastUi=0;\nconst sync=()=>{};\n'+splash+logic+'\nfresh();if(initial&&(initial.blind!==4||!validRounds(initial.totalRounds??TOTAL_ROUNDS)||initial.roundResults?.length!==(initial.totalRounds??TOTAL_ROUNDS)||initial.pours?.length!==(initial.totalRounds??TOTAL_ROUNDS))){fresh(initial.moving,initial.glassStyle,initial.bottleStyle);}else if(initial){state=structuredClone(initial);state.totalRounds=initial.totalRounds??TOTAL_ROUNDS;state.moving=false;state.glassStyle=Object.hasOwn(GLASS_PROFILES,state.glassStyle)?state.glassStyle:"tapered";state.bottleStyle=["slender","bulb","angular","teardrop","prism","flask"].includes(state.bottleStyle)?state.bottleStyle:"slender";}\nreturn {get state(){return state},fresh,next,step,setPour,confirmPour,publicGame(seat){return publicGame(state,seat)},setAim(n){}};\n}\n';
}
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const html=await readFile(new URL('../../public/water-pouring-game/index.html',import.meta.url),'utf8');
 await writeFile(new URL('./physics.mjs',import.meta.url),extractPhysics(html));
}
