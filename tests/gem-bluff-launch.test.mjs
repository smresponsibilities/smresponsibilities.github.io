import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isolateGemBluffHtml} from '../scripts/gem-bluff-test-html.mjs';
import {resultText,revealOutcome} from '../public/candy-elimination-game/tower.mjs';
import {newMatch,setRow,call,view,nextRound,seriesComplete} from '../public/candy-elimination-game/engine.mjs';
const raw=readFileSync('public/candy-elimination-game/index.html','utf8');
const fake='wss://gem-bluff-rooms.invalid.workers.dev';
assert.ok(raw.includes('name="gem-bluff-worker" content="wss://gem-bluff-rooms.peetal.workers.dev"'));
assert.ok(raw.includes('<link rel="preconnect" href="https://gem-bluff-rooms.peetal.workers.dev">'));
const empty=isolateGemBluffHtml(raw);
assert.ok(!empty.includes('gem-bluff-rooms.peetal.workers.dev'));
const production=raw.replace(/name="gem-bluff-worker"\s+content="[^"]*"/,'name="gem-bluff-worker"\n content="'+fake+'"').replace('</head>','<link rel="preconnect" href="https://gem-bluff-rooms.invalid.workers.dev"></head>');
for(const html of [empty,raw,production])for(const ep of ['', 'wss://test.example']){
 const isolated=isolateGemBluffHtml(html,ep);
 assert.ok(isolated.includes('name="gem-bluff-worker" content="'+ep+'"'));
 assert.ok(!isolated.includes('gem-bluff-rooms.invalid.workers.dev'));
 assert.ok(!isolated.includes('gem-bluff-rooms.peetal.workers.dev'));
}
assert.throws(()=>isolateGemBluffHtml('<html></html>'),/exactly one/);
assert.throws(()=>isolateGemBluffHtml(raw+raw),/exactly one/);
assert.throws(()=>isolateGemBluffHtml(raw,fake),/Only offline/);
const m=newMatch({length:10,colors:3,balanced:false,silent:true});
setRow(m,0,Array(10).fill(0));setRow(m,1,Array(10).fill(1));
while(m.phase==='playing')call(m,m.turn,2,m.revision);
assert.equal(m.winner,null);
for(const seat of [0,1,null])assert.equal(resultText(view(m,0),seat),'Gem Bluff · Drew after 60 total calls (Free Bluff)\nChallenge a friend: https://shivammahajan.com/candy-elimination-game/');
const win=newMatch({length:10,colors:3,balanced:false,silent:true});setRow(win,0,Array(10).fill(0));setRow(win,1,[...Array(9).fill(0),1]);while(win.phase==='playing')call(win,win.turn,win.turn===0?1:2,win.revision);
const v={...view(win,0),token:'NEVER_SHARE_TOKEN',room:'NEVER_SHARE_ROOM'};
assert.match(resultText(v,0),/Won in 1 total call/);assert.match(resultText(v,1),/Lost in 1 total call/);assert.match(resultText(v,null),/Player 1 won in 1 total call/);
for(const seat of [0,1,null])assert.doesNotMatch(resultText(v,seat),/NEVER_SHARE|#room=|reveal|token/);
console.log('PASS endpoint isolation (empty + production + invalid), actual draw and win/loss result privacy');

function series(roundWinners,bestOf=3,starter=0){
 const s=newMatch({length:10,colors:3,balanced:false,silent:true,bestOf},starter);
 for(const [i,winner] of roundWinners.entries()){
  setRow(s,0,Array(10).fill(0));setRow(s,1,Array(10).fill(1));
  while(s.phase==='playing')call(s,s.turn,s.turn===winner?1-s.turn:2,s.revision);
  assert.equal(s.winner,winner);
  if(i<roundWinners.length-1){assert.ok(!seriesComplete(s));nextRound(s)}
 }
 return view(s,0);
}
const narrow=series([0,null,null]),tie=series([0,null,1]),early=series([0,0]),partial=series([1]),reverse=series([1,null,null],3,1);
assert.deepEqual(narrow.wins,[1,0]);assert.deepEqual(tie.wins,[1,1]);assert.deepEqual(early.wins,[2,0]);
assert.deepEqual(revealOutcome(narrow),{series:true,winner:0,headline:'Player 1 wins the series.',detail:'Final round: Draw · Series score 1 – 0'});
assert.deepEqual(revealOutcome(tie),{series:true,winner:null,headline:'Series tied.',detail:'Final round: Player 2 wins · Series score 1 – 1'});
assert.equal(revealOutcome(early).winner,0);assert.equal(revealOutcome(reverse).winner,1);
assert.equal(revealOutcome(partial).series,false);assert.equal(revealOutcome(partial).headline,'Player 2 wins.');
assert.match(resultText(narrow,0),/Won the series · Series score 1 – 0/);
assert.match(resultText(narrow,1),/Lost the series · Series score 1 – 0/);
assert.match(resultText(narrow,null),/Player 1 won the series · Series score 1 – 0/);
assert.match(resultText(reverse,1),/Won the series · Series score 0 – 1/);
for(const seat of [0,1,null]){
 assert.match(resultText(tie,seat),/Series tied · Series score 1 – 1/);
 assert.doesNotMatch(resultText(tie,seat),/Won|Lost|total calls/);
 assert.doesNotMatch(resultText(narrow,seat),/total calls|#room=/);
}
assert.match(resultText(partial,0),/Lost in \d+ total calls/);
console.log('PASS actual series: 1–0 with last-round draw, 1–1 with last-round win, early majority, incomplete round, reverse winner and seat-aware sharing');
