import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const endpoint=process.env.POUR_DUEL_SOCKET||'';
assert.match(endpoint,/^wss:\/\/pour-duel-rooms\.[a-z0-9-]+\.workers\.dev$/,'Expected production Worker origin');
const path='public/water-pouring-game/index.html';
let html=readFileSync(path,'utf8');
const changes=[
  ['Fill the Cup Game for 2 Players | Pour Duel','Fill the Cup Game for 2 Players Online | Pour Duel',4],
  ['name="pour-duel-socket" content=""','name="pour-duel-socket" content="'+endpoint+'"',1],
  ['Play Pour Duel, a two-player fill the cup game for one phone or tablet. Take private turns, choose 3, 5, 7 or 9 rounds, and avoid spilling.',
   'Play Pour Duel, a two-player fill the cup game on one device or in a private online room. Take private turns in 3, 5, 7 or 9 rounds without spilling.',5],
  ['"Local multiplayer","Precision game"','"Local multiplayer","Online multiplayer","Precision game"',1],
  ['"Local pass-and-play on one phone with no download"','"Local pass-and-play on one phone with no download","Private two-device online rooms with an invite code"',1],
  ['Play a free blind water pouring challenge on one phone, tablet or computer.', 'Play a free blind water pouring challenge together on one device or from two devices in a private online room.',1],
  ['Online rooms (not configured) <span','Private online rooms <span',1],
  ["Create a private two-player room or enter a friend's code. Local play works without a server.",'Create a private room and send its code or invite link to a friend on another device.',1],
  ['Online server not configured in this build.','Create a room or enter a code to join.',1],
  ['Pass to the next player without revealing your amount.','Pass the device in local play, or wait for your friend’s turn in an online room. Your amount stays private.',1],
  ['Local games replay drawn rounds.','Local games replay drawn rounds. Online draws count toward the match length.',1],
  ['Local play uses 160 mL and a 120 mL glass.',
   'Local play uses 160 mL and a 120 mL glass. Online, choose 1,000 or 2,000 mL for the entire match; each glass holds 75% of an equal per-round share. The bottles do not refill until a new match.',1],
  ['Local games replay a drawn round.', 'Local games replay a drawn round; online draws count as completed rounds.',1],
  ['Open the game in a modern browser for free local pass-and-play. No account or app installation is needed.',
   'Open the game in a modern browser. Pass one device or invite a friend to a private online room on a second device. Neither mode requires an account or app installation.',1],
  [' Online rooms are disabled because no server endpoint is configured.','',1],
  ['Not available in this build. Play locally by passing one shared device.','Create a private online room and share its code or link. Your friend can join from a second phone, tablet or computer.',1],
  ['Online rooms are not configured in this build. You can play locally on one shared device.','Yes. Open Pour Duel on both devices. One player creates a private online room; the other joins using the room code or invitation link.',1],
];
for (const [before,after,count] of changes) {
  assert.equal(html.split(before).length-1,count,`Unexpected number of production copy markers for: ${before}`);
  html=html.replaceAll(before,()=>after);
}
writeFileSync(path,html);
console.log('Configured verified production WSS origin and matching game copy');
