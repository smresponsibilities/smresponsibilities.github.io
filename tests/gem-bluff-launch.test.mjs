import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isolateGemBluffHtml} from '../scripts/gem-bluff-test-html.mjs';
import {resultText} from '../public/candy-elimination-game/tower.mjs';
import {newMatch,setRow,call,view} from '../public/candy-elimination-game/engine.mjs';
const raw=readFileSync('public/candy-elimination-game/index.html','utf8');
const fake='wss://gem-bluff-rooms.invalid.workers.dev';
const production=raw.replace(/name="gem-bluff-worker"\s+content="[^"]*"/,'name="gem-bluff-worker"\n content="'+fake+'"').replace('</head>','<link rel="preconnect" href="https://gem-bluff-rooms.invalid.workers.dev"></head>');
for(const html of [raw,production])for(const ep of ['', 'wss://test.example']){
 const isolated=isolateGemBluffHtml(html,ep);
 assert.ok(isolated.includes('name="gem-bluff-worker" content="'+ep+'"'));
 assert.ok(!isolated.includes('gem-bluff-rooms.invalid.workers.dev'));
}
assert.throws(()=>isolateGemBluffHtml('<html></html>'),/exactly one/);
assert.throws(()=>isolateGemBluffHtml(raw+raw),/exactly one/);
assert.throws(()=>isolateGemBluffHtml(raw,fake),/Only offline/);
const m=newMatch({length:10,colors:3,balanced:false,silent:true});
setRow(m,0,Array(10).fill(0));setRow(m,1,Array(10).fill(1));
while(m.phase==='playing')call(m,m.turn,2,m.revision);
assert.equal(m.winner,null);
for(const seat of [0,1,null])assert.equal(resultText(view(m,0),seat),'Gem Bluff · Drew after 60 total calls (Free Bluff)\nChallenge a friend: https://shivammahajan.com/candy-elimination-game/');
const win=newMatch({length:10,colors:3,balanced:false,silent:true});setRow(win,0,Array(10).fill(0));setRow(win,1,Array(10).fill(1));while(win.phase==='playing')call(win,win.turn,win.turn===0?1:2,win.revision);
const v={...view(win,0),token:'NEVER_SHARE_TOKEN',room:'NEVER_SHARE_ROOM'};
assert.match(resultText(v,0),/Won in 19 total calls/);assert.match(resultText(v,1),/Lost in 19 total calls/);assert.match(resultText(v,null),/Player 1 won in 19 total calls/);
for(const seat of [0,1,null])assert.doesNotMatch(resultText(v,seat),/NEVER_SHARE|#room=|reveal|token/);
console.log('PASS endpoint isolation (empty + production + invalid), actual draw and win/loss result privacy');
