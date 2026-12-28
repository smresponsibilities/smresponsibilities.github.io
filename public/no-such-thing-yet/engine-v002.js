// No Such Thing Yet v0.0.2 — synced from smresponsibilities/no-such-thing-yet dist/core.js + dist/main.js
const DEFAULT_WORLD = { gravity: 900, temperatureC: 20, wind: 0, airDensity: 1, oxygen: 1 };
const NAMESPACE = 'core';
function objectId(word) { return NAMESPACE + '.' + word; }
const OBJECTS = {
    'core.wood': { emoji: '🪵', mass: 2, flammable: true }, 'core.crate': { emoji: '📦', mass: 2, flammable: true }, 'core.stone': { emoji: '🪨', mass: 5 },
    'core.rubber ball': { emoji: '🔴', mass: 1, buoyant: true }, 'core.anvil': { emoji: '⚒️', mass: 12, magnetic: true }, 'core.iron ball': { emoji: '⚫', mass: 9, magnetic: true },
    'core.balloon': { emoji: '🎈', mass: .2, buoyant: true, flammable: true }, 'core.rope': { emoji: '🪢', mass: .5, flammable: true }, 'core.ladder': { emoji: '🪜', mass: 3, flammable: true },
    'core.bridge plank': { emoji: '🟫', mass: 4, flammable: true }, 'core.magnet': { emoji: '🧲', mass: 4 }, 'core.fire': { emoji: '🔥', mass: .1, heat: 1 },
    'core.water': { emoji: '💧', mass: 1, liquid: true, buoyant: true }, 'core.ice': { emoji: '🧊', mass: 2, buoyant: true }, 'core.rain': { emoji: '🌧️', mass: .5, liquid: true },
    'core.chai': { emoji: '☕', mass: 1, liquid: true }, 'core.tree': { emoji: '🌳', mass: 6, flammable: true }, 'core.fan': { emoji: '🌀', mass: 3 },
    'core.cat': { emoji: '🐱', mass: 3, creature: true }, 'core.duck': { emoji: '🦆', mass: 2, buoyant: true, creature: true }
};
const ADJECTIVES = {
    giant: t => { t.size *= 2; t.mass *= 3; }, tiny: t => { t.size *= .5; t.mass *= .4; }, flaming: t => { t.heat = 1; t.flammable = true; },
    heavy: t => { t.mass *= 4; t.buoyant = false; }, flying: t => { t.buoyant = true; t.mass *= .3; }
};
function hash(s) { let h = 2166136261; for (const c of s)
    h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; }
function rng(seed) { let a = seed >>> 0; return () => ((a = Math.imul(a, 1664525) + 1013904223) >>> 0) / 4294967296; }
function traitsFor(base, h) {
    return { mass: base?.mass ?? 1 + (h % 5), size: 1, flammable: !!base?.flammable, magnetic: !!base?.magnetic, buoyant: !!base?.buoyant, liquid: !!base?.liquid, heat: base?.heat ?? 0, creature: !!base?.creature };
}
class World {
    objs = [];
    queue = [];
    next = 1;
    rand;
    W = 800;
    H = 450;
    waterY = 390;
    static CAP = 300;
    tick = 0;
    config;
    constructor(seed = 42, config = { ...DEFAULT_WORLD }) { this.rand = rng(seed); this.config = config; }
    requestSpawn(prompt) { if (this.queue.length < 600)
        this.queue.push(prompt); }
    spawn(prompt, x, y) {
        if (this.objs.length >= World.CAP) {
            const old = this.objs.find(o => Math.abs(o.vx) + Math.abs(o.vy) < 1) ?? this.objs[0];
            this.objs = this.objs.filter(o => o !== old);
        }
        const words = prompt.toLowerCase().trim().split(/\s+/).filter(Boolean);
        const adjs = words.filter(w => w in ADJECTIVES);
        const rest = words.filter(w => !(w in ADJECTIVES));
        let key = rest.join(' ');
        if (!(objectId(key) in OBJECTS))
            key = rest.find(w => objectId(w) in OBJECTS) ?? key;
        const wordId = objectId(key);
        const known = wordId in OBJECTS;
        const base = OBJECTS[wordId];
        const h = hash(key || 'thing');
        const traits = traitsFor(base, h);
        adjs.forEach(a => ADJECTIVES[a](traits));
        traits.mass = Math.max(.05, Math.min(100, traits.mass));
        traits.size = Math.max(.25, Math.min(4, traits.size));
        const o = { id: this.next++, word: key, wordId: known ? wordId : '', label: (known ? key : key + ' (unknown)'), x: x ?? 100 + this.rand() * 600, y: y ?? 60 + this.rand() * 80, vx: 0, vy: 0, r: 22 * traits.size, traits, burning: traits.heat > 0 ? 999 : 0, unknown: !known, melt: 0, hop: h % 60 };
        this.objs.push(o);
        return o;
    }
    melt(o) { const water = this.traitsCopy('core.water', o); o.word = 'water'; o.wordId = 'core.water'; o.label = 'water'; o.traits = water; o.burning = 0; o.unknown = false; o.melt = 0; }
    traitsCopy(wordId, from) { const t = traitsFor(OBJECTS[wordId], 0); t.size = from.traits.size; t.mass = Math.max(.05, t.mass * from.traits.size); return t; }
    step(dt = 1 / 60) {
        this.tick++;
        for (let i = 0; i < 6 && this.queue.length; i++)
            this.spawn(this.queue.shift());
        this.objs = this.objs.filter(o => Number.isFinite(o.x + o.y + o.vx + o.vy));
        for (const o of this.objs) {
            o.vx = Math.max(-1200, Math.min(1200, o.vx));
            o.vy = Math.max(-1200, Math.min(1200, o.vy));
        }
        for (const o of this.objs) {
            o.vy += this.config.gravity * dt * (this.config.airDensity) * (o.traits.buoyant && o.y > this.waterY ? -0.6 : 1);
            if (o.traits.buoyant && o.word === 'balloon')
                o.vy -= 500 * dt;
            o.vx += this.config.wind * dt;
        }
        // fan: directional air impulse in a cone to the right
        for (const o of this.objs) {
            if (o.wordId !== 'core.fan')
                continue;
            for (const p of this.objs) {
                if (p === o)
                    continue;
                const dx = p.x - o.x, dy = p.y - o.y;
                if (dx > -o.r && dx < 260 && Math.abs(dy) < 160) {
                    const falloff = 1 - Math.min(1, Math.max(0, dx) / 260);
                    p.vx += (320 * falloff + 80) * dt * this.config.airDensity;
                }
            }
        }
        // rope: soft multi-segment links to nearby objects
        for (const o of this.objs) {
            if (o.wordId !== 'core.rope')
                continue;
            for (const p of this.objs) {
                if (p === o)
                    continue;
                const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy);
                if (d > 1 && d < 180) {
                    const rest = 90, k = 8, f = k * (d - rest) / d;
                    p.vx -= dx * f * dt;
                    p.vy -= dy * f * dt;
                    o.vx += dx * f * dt;
                    o.vy += dy * f * dt;
                }
            }
        }
        // creatures: flee nearby fire/heat, else idle hop
        for (const o of this.objs) {
            if (!o.traits.creature)
                continue;
            let threat, best = 1e9;
            for (const p of this.objs) {
                if (p === o)
                    continue;
                if (p.burning > 0 || p.wordId === 'core.fire' || p.traits.heat > 0) {
                    const d = Math.hypot(p.x - o.x, p.y - o.y);
                    if (d < 180 && d < best) {
                        best = d;
                        threat = p;
                    }
                }
            }
            if (threat) {
                const dir = o.x === threat.x ? ((o.id % 2) ? 1 : -1) : Math.sign(o.x - threat.x);
                o.vx += dir * 1500 * dt;
                if (o.y >= this.H - o.r - 2)
                    o.vy -= 420 * dt;
            }
            else {
                o.hop++;
                if (o.hop >= 90) {
                    o.hop = 0;
                    if (o.y >= this.H - o.r - 2)
                        o.vy -= 300;
                }
            }
        }
        // ice: melt to water near heat
        for (const o of this.objs) {
            if (o.wordId !== 'core.ice')
                continue;
            let heated = false;
            for (const p of this.objs) {
                if (p === o)
                    continue;
                if ((p.burning > 0 || p.traits.heat > 0) && Math.hypot(p.x - o.x, p.y - o.y) < o.r + p.r + 40) {
                    heated = true;
                    break;
                }
            }
            if (heated) {
                o.melt++;
                if (o.melt >= 30)
                    this.melt(o);
            }
            else if (o.melt > 0)
                o.melt--;
        }
        // rain: droplet emitter that extinguishes burning objects in the column below
        for (const o of this.objs) {
            if (o.wordId !== 'core.rain')
                continue;
            for (const p of this.objs) {
                if (p === o || p.burning <= 0)
                    continue;
                const dx = Math.abs(p.x - o.x), dy = p.y - o.y;
                if (dx < 90 && dy > -30 && dy < 260) {
                    if (p.wordId === 'core.fire') {
                        p.burning = 0;
                        p.dead = true;
                    }
                    else
                        p.burning = Math.max(0, p.burning - 12);
                }
            }
        }
        for (const o of this.objs) {
            for (const p of this.objs) {
                if (p === o)
                    continue;
                if (o.wordId === 'core.magnet' && p.traits.magnetic) {
                    const dx = o.x - p.x, dy = o.y - p.y, d = Math.max(40, Math.hypot(dx, dy));
                    p.vx += dx / d * 300 * dt;
                    p.vy += dy / d * 300 * dt;
                }
                const dx = p.x - o.x, dy = p.y - o.y, d = Math.hypot(dx, dy), min = o.r + p.r;
                if (d > 0 && d < min) {
                    const push = (min - d) / 2, nx = dx / d, ny = dy / d;
                    o.x -= nx * push;
                    o.y -= ny * push;
                    p.x += nx * push;
                    p.y += ny * push;
                    if (o.burning > 0 && p.traits.flammable && this.config.oxygen > 0.2)
                        p.burning = Math.max(p.burning, 180);
                    if ((o.traits.liquid || o.wordId === 'core.water' || o.wordId === 'core.rain') && p.burning > 0 && p.wordId !== 'core.fire')
                        p.burning = 0;
                }
            }
            o.vx = Math.max(-1200, Math.min(1200, o.vx));
            o.vy = Math.max(-1200, Math.min(1200, o.vy));
            if (!Number.isFinite(o.x + o.y + o.vx + o.vy))
                continue;
            o.x += o.vx * dt;
            o.y += o.vy * dt;
            o.vx *= .99;
            o.vy *= .99;
            if (o.y > this.H - o.r) {
                o.y = this.H - o.r;
                o.vy *= -.35;
                o.vx *= .8;
            }
            if (o.x < o.r) {
                o.x = o.r;
                o.vx *= -.5;
            }
            if (o.x > this.W - o.r) {
                o.x = this.W - o.r;
                o.vx *= -.5;
            }
            if (o.y < o.r) {
                o.y = o.r;
                o.vy *= -.3;
            }
            if (o.burning > 0 && o.burning < 900)
                o.burning--;
        }
        this.objs = this.objs.filter(o => !o.dead);
    }
}
// Portfolio landing controls. The game rules above are the upstream v0.0.2 engine.
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
const input = document.getElementById('prompt'), status = document.getElementById('status');
const spawnButton = document.getElementById('spawn'), clearButton = document.getElementById('clear');
let world = new World(42), drag = null, keyboardHeld = null, last = performance.now(), acc = 0;
window.__nsty = { get world() { return world; }, step(n) { for (let i = 0; i < n; i++)
        world.step(); } };
function spawn() {
    const value = input.value.trim();
    if (!value) return;
    world.requestSpawn(value);
    status.textContent = 'Queued ' + value;
    input.value = '';
}
function releaseKeyboard() {
    if (!keyboardHeld) return;
    status.textContent = 'Released ' + keyboardHeld.label + '.';
    keyboardHeld = null;
}
function bindKeyboard(body) {
    keyboardHeld = body ?? null;
    status.textContent = body ? 'Holding ' + body.label + '.' : 'Spawn an object first.';
}
function releasePointer(pointerId) {
    if (drag?.id !== pointerId) return;
    drag = null;
    if (canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
}
function pos(event) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (event.clientX - rect.left - canvas.clientLeft) * canvas.width / canvas.clientWidth,
        y: (event.clientY - rect.top - canvas.clientTop) * canvas.height / canvas.clientHeight,
    };
}
const offsets = new Map([['ArrowLeft', [-12, 0]], ['ArrowRight', [12, 0]],
    ['ArrowUp', [0, -12]], ['ArrowDown', [0, 12]]]);

if (ctx) {
    spawnButton.addEventListener('click', spawn);
    input.addEventListener('keydown', event => { if (event.key === 'Enter' && !event.isComposing) spawn(); });
    clearButton.addEventListener('click', () => {
        if (drag) releasePointer(drag.id);
        keyboardHeld = null;
        world = new World(42);
        status.textContent = 'Cleared.';
    });
    canvas.addEventListener('pointerdown', event => {
        if (drag || event.button !== 0) return;
        const point = pos(event);
        const body = [...world.objs].reverse().find(o => Math.hypot(o.x - point.x, o.y - point.y) < o.r + 8);
        if (!body) return;
        releaseKeyboard();
        canvas.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, body };
    });
    canvas.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        const point = pos(event), body = drag.body;
        body.vx = (point.x - body.x) * 8;
        body.vy = (point.y - body.y) * 8;
        body.x = point.x;
        body.y = point.y;
        body.moved = true;
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
        canvas.addEventListener(event, pointer => releasePointer(pointer.pointerId));

    canvas.addEventListener('keydown', event => {
        if (drag || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
        if (keyboardHeld && !world.objs.includes(keyboardHeld)) releaseKeyboard();
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (!event.repeat) {
                if (keyboardHeld) releaseKeyboard();
                else bindKeyboard(world.objs.at(-1));
            }
        } else if (keyboardHeld && event.key === 'Escape') {
            event.preventDefault();
            releaseKeyboard();
        } else if (keyboardHeld && (event.key === 'PageUp' || event.key === 'PageDown')) {
            event.preventDefault();
            const index = world.objs.indexOf(keyboardHeld), count = world.objs.length;
            const direction = event.key === 'PageUp' ? -1 : 1;
            bindKeyboard(world.objs[(index + direction + count) % count]);
        } else if (keyboardHeld && offsets.has(event.key)) {
            event.preventDefault();
            const [dx, dy] = offsets.get(event.key);
            const body = keyboardHeld;
            body.x = Math.min(canvas.width - body.r, Math.max(body.r, body.x + dx));
            body.y = Math.min(canvas.height - body.r, Math.max(body.r, body.y + dy));
            body.vx = body.vy = 0;
            body.moved = true;
        }
    });
    canvas.addEventListener('blur', releaseKeyboard);
    input.disabled = spawnButton.disabled = clearButton.disabled = false;
    status.textContent = 'Ready to play.';
} else {
    status.textContent = 'This browser could not open the canvas. The word list below is still available.';
}
function frame(now) {
    acc += Math.min(100, now - last);
    last = now;
    while (acc >= 1000 / 60) {
        world.step();
        acc -= 1000 / 60;
    }
    ctx.clearRect(0, 0, 800, 450);
    ctx.fillStyle = '#bfe3ff';
    ctx.fillRect(0, 390, 800, 60);
    for (const o of world.objs) {
        ctx.beginPath();
        ctx.arc(o.x, o.y, o.r, 0, 7);
        ctx.fillStyle = o.burning > 0 ? '#ffb347' : o.unknown ? '#d8b4fe' : '#fff';
        ctx.fill();
        ctx.strokeStyle = keyboardHeld === o ? '#1449a5' : '#333';
        ctx.lineWidth = keyboardHeld === o ? 3 : 1;
        ctx.stroke();
        ctx.font = `${Math.max(18, o.r)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(OBJECTS[o.wordId]?.emoji ?? '❓', o.x, o.y);
        ctx.font = '11px sans-serif';
        ctx.fillStyle = '#222';
        ctx.fillText(o.label, o.x, o.y + o.r + 10);
    }
    requestAnimationFrame(frame);
}
if (ctx) requestAnimationFrame(frame);
