import assert from 'node:assert/strict';
import { randomBytes, randomInt } from 'node:crypto';
import { WebSocket, ProxyAgent } from 'undici';
import { applyFrame } from '../public/candy-elimination-game/transport.mjs';

const publicOrigin = 'https://shivammahajan.com';
const production = 'wss://gem-bluff-rooms.peetal.workers.dev';
const local = process.env.GEM_BLUFF_LOCAL_SMOKE;
assert.ok(!local || /^ws:\/\/127\.0\.0\.1:\d+$/.test(local), 'Local fixture must bind loopback');
const target = local || production;
const dispatcher = !local && process.env.HTTPS_PROXY ? new ProxyAgent(process.env.HTTPS_PROXY) : null;
const uniqueRoom = () => Array.from({ length: 10 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[randomInt(32)]).join('');
const options = { length: 10, colors: 6, bestOf: 1, balanced: false, visible: false, silent: true };
const sockets = new Set();
const checks = {};
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function connect(room, action, token = randomBytes(32).toString('base64url')) {
  const ws = new WebSocket(target + '/room/' + room, {
    headers: { Origin: publicOrigin }, ...(dispatcher ? { dispatcher } : {}),
  });
  sockets.add(ws);
  let state = null;
  const frames = [];
  ws.addEventListener('message', ({ data }) => {
    try {
      const frame = JSON.parse(data);
      frames.push(frame);
      if (frame.type === 'state' || frame.type === 'delta') state = applyFrame(state, frame) || state;
    } catch {}
  });
  await new Promise((resolve, reject) => {
    const finish = callback => () => { clearTimeout(timer); callback(); };
    const timer = setTimeout(() => reject(new Error('Opening WebSocket timed out')), 10_000);
    ws.addEventListener('open', finish(resolve), { once: true });
    ws.addEventListener('error', finish(() => reject(new Error('WebSocket opening failed'))), { once: true });
  });
  ws.send(JSON.stringify({ type: 'hello', protocol: 1, action, token, options }));
  return { ws, token, frames, state: () => state };
}
async function until(label, predicate, timeout = 7000) {
  const end = Date.now() + timeout;
  for (;;) {
    const result = predicate();
    if (result) return result;
    if (Date.now() >= end) throw new Error(label + ' timed out');
    await delay(40);
  }
}
function command(peer, type, extra = {}) {
  const s = peer.state();
  peer.ws.send(JSON.stringify({ type, epoch: s.epoch, round: s.game.round,
    seq: s.seq + 1, revision: s.game.revision, ...extra }));
}
function reaction(peer, extra) {
  const s = peer.state();
  peer.ws.send(JSON.stringify({ type: 'reaction', epoch: s.epoch, round: s.game.round, ...extra }));
}
async function setUp(row) {
  const room = uniqueRoom();
  const a = await connect(room, 'create');
  await until('host seat', () => a.state()?.seat === 0);
  const b = await connect(room, 'join');
  await until('two peers', () => a.state()?.connected.every(Boolean) && b.state()?.connected.every(Boolean));
  command(a, 'ready', { row: Array(10).fill(0) });
  await until('host tower', () => b.state()?.game.ready[0]);
  command(b, 'ready', { row });
  await until('both towers sealed', () => a.state()?.game.phase === 'playing' && b.state()?.game.phase === 'playing');
  return { room, a, b };
}

try {
  const first = await setUp([1, ...Array(8).fill(3), 2]);
  command(first.a, 'call', { color: 3 });
  await until('rival turn', () => first.b.state()?.game.turn === 1);
  checks.firstMatchExpected = 8;
  checks.firstMatchObserved = first.b.state().game.own.length;
  assert.deepEqual(first.b.state().game.own, [...Array(7).fill(3), 2], 'Deeper matches must remain');
  first.a.ws.close(); first.b.ws.close();

  const reveal = await setUp([...Array(9).fill(3), 1]);
  command(reveal.a, 'call', { color: 1 });
  await until('round reveal', () => reveal.a.state()?.game.phase === 'reveal' && reveal.b.state()?.game.phase === 'reveal');
  assert.equal(reveal.a.state().game.winner, 0, 'Expected host to win on bottom color');

  reaction(reveal.a, { emoji: '🎉' });
  reaction(reveal.b, { comment: 'Well played!' });
  checks.emojiRelay = await until('emoji relay', () => reveal.b.frames.some(f => f.type === 'reaction' && f.emoji === '🎉' && f.seat === 0), 3500).catch(() => false);
  checks.commentRelay = await until('comment relay', () => reveal.a.frames.some(f => f.type === 'reaction' && f.comment === 'Well played!' && f.seat === 1), 3500).catch(() => false);
  checks.commandRejections = [...reveal.a.frames, ...reveal.b.frames].filter(f => f.type === 'error').length;

  reveal.b.ws.close();
  await until('rival disconnected', () => reveal.a.state()?.connected[1] === false);
  const resumed = await connect(reveal.room, 'resume', reveal.b.token);
  await until('same seat restored on reconnect', () => resumed.state()?.seat === 1 && resumed.state()?.game.phase === 'reveal' && reveal.a.state()?.connected[1]);
  checks.reconnect = true;

  command(reveal.a, 'next');
  await until('host ready', () => resumed.state()?.readyNext[0]);
  command(resumed, 'next');
  await until('round reset', () => reveal.a.state()?.epoch === 1 && reveal.a.state()?.game.phase === 'setup' && resumed.state()?.epoch === 1);
  checks.rematch = true;
  assert.deepEqual(checks, {
    firstMatchExpected: 8, firstMatchObserved: 8, emojiRelay: true,
    commentRelay: true, commandRejections: 0, reconnect: true, rematch: true,
  }, 'Worker does not match the current frontend');
} finally {
  for (const ws of sockets) ws.close();
  await dispatcher?.destroy();
  console.log(JSON.stringify(checks, null, 2));
}
