// What lives on the wild maps: foes you can see coming, animals worth watching, things to pick up, lamps to light.
import { G, TILE as T, hash, clamp } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { UI } from '../ui/ui_kit.js';
import { Weather } from '../world/weather.js';
import { Score } from '../gameplay/score_levels.js';
import { foeArt, lifeArt, LIFE, LIFE_IDS } from './art.js';
import { GROUPS, FOES } from './rules.js';
import { Wb } from './state.js';
import { Battle } from './battle.js';
import { Fishing } from './fishing.js';
import { Magic } from './magic.js';

const night = () => { const h = AsteriaTime.hours; return h >= 19 || h < 5; }, day = () => !night(), dusk = () => { const h = AsteriaTime.hours; return h >= 17 && h < 22; }, edge = () => { const h = AsteriaTime.hours; return (h >= 5 && h < 10) || (h >= 16 && h < 21); };
// species, x, y, how many, when
const LIVES = {
  slt: [['heron', 10, 21, 1], ['frog', 5, 21, 2], ['firefly', 25, 20, 4, night]], flat: [['heron', 24, 10, 2], ['heron', 34, 19, 1], ['frog', 12, 21, 3], ['frog', 38, 24, 2], ['dragonfly', 27, 5, 3, day], ['dragonfly', 45, 25, 2, day], ['firefly', 31, 22, 6, night]],
  riv: [['hare', 34, 7, 2, edge], ['frog', 14, 13, 2]], bh: [['hare', 10, 20, 2, edge]], hrb: [['crab', 20, 14, 3], ['otter', 12, 17, 1, dusk]], gh: [['firefly', 12, 25, 6, night]],
  wood: [['deer', 14, 12, 1], ['deer', 40, 27, 1], ['squirrel', 24, 28, 2, day], ['squirrel', 36, 10, 2, day], ['firefly', 20, 20, 5, night]], cave: [['bat', 14, 8, 4], ['bat', 24, 12, 3]], fall: [['heron', 9, 12, 1], ['dragonfly', 15, 14, 3, day]],
  ridge: [['goat', 30, 8, 2], ['goat', 38, 14, 1], ['crow', 30, 30, 3], ['crow', 9, 16, 2]], cove: [['crab', 14, 12, 3], ['seal', 25, 24, 1], ['seal', 40, 17, 1]], glass: [['chimer', 15, 28, 2], ['chimer', 33, 14, 2], ['skyray', 24, 18, 2]],
  rem: [['lampmoth', 13, 34, 3], ['lampmoth', 27, 21, 3], ['papercrane', 24, 23, 2], ['papercrane', 44, 24, 1]], sky: [['skyray', 20, 47, 2], ['skyray', 27, 26, 2], ['skyray', 8, 14, 1]],
};
const on = () => G.s && G.s.f.main >= 73 && G.mode === 'play';

export const Field = {
  foes: [], lives: [], finds: [], grace: 0,
  init() {
    this.foes = []; this.lives = []; this.finds = []; this.grace = 1.4; this.gust = { t: 5, st: 0 }; if (!G.s || G.mode !== 'play' || !G.Engine.inst) return; const m = G.Engine.inst, w = Wb.s; Magic.init();
    if (on()) (m.foes || []).forEach(([g, x, y], i) => { const id = `${m.id}${i}`; if (w.down[id] === AsteriaTime.day) return; this.foes.push({ id, g, k: GROUPS[g][0], hx: x * T, hy: y * T, x: x * T, y: y * T, t: hash(i, 3) * 3, vx: 0, vy: 0, seen: 0 }); });
    if (on() || !m.wild) (m.finds || []).forEach(([id, x, y, n, d]) => { if (!w.got[id]) this.finds.push({ id, x, y, n, d }); });
    (LIVES[m.id] || []).forEach(([k, x, y, n, when], j) => { if ((when && !when()) || (m.outdoor && Weather.get() === 'storm')) return; for (let i = 0; i < n; i++) this.lives.push({ k, hx: x * T, hy: y * T, x: x * T + (hash(i, j, 4) - 0.5) * 110, y: y * T + (hash(i, j, 5) - 0.5) * 60, d: hash(i, j) > 0.5 ? 1 : -1, t: hash(i, j, 6) * 3, z: 0, away: 0, a: 1 }); });
  },
  // The wind on the Ridge: the crows go up, you have two seconds, and then it leans on you. Something solid to the west stops it.
  blow(dt) {
    const E = G.Engine, P = E.P, g = this.gust; if (E.busy || UI.top()) return; g.t -= dt; if (g.t > 0) { if (g.st === 2 && !P.moving && g.push > 0) { const y = P.y, x = P.x + 1; g.push--; g.t = 0.28; if (!E.solid(x, y) && !E.doorAt(x, y) && !E.npcAt(x, y)) { P.fx = P.x; P.fy = P.y; P.x = x; P.t = 0; P.spd = 5; P.moving = true; E.path = null; } } return; }
    if (g.st === 0) { g.st = 1; g.t = 2; AudioEngine.sfx('flap'); UI.toast('The crows go up. Get something solid between you and the west.', 'moon', 1900); }
    else if (g.st === 1) { g.st = 2; AudioEngine.sfx('wind'); const safe = E.solid(P.x - 1, P.y) || E.solid(P.x - 2, P.y) || Wb.s.worn.includes('scarf'); g.push = safe ? 0 : 3; g.t = 0.9; E.shake = Math.max(E.shake || 0, 3); if (safe) UI.toast('It goes past you.', 'check', 1200); }
    else { g.st = 0; g.t = 9 + Math.random() * 6; }
  },
  walk(px, py) { const E = G.Engine, x = Math.floor((px + 16) / T), y = Math.floor((py + 22) / T); return !E.solid(x, y) && !E.doorAt(x, y); },
  update(dt) {
    const E = G.Engine, P = E.P; if (!P) return; if (E.inst.gusts) this.blow(dt); const quiet = E.busy || !!UI.top(); if (this.grace > 0 && !quiet) this.grace -= dt;
    for (const f of this.foes) {
      f.t += dt; if (quiet) continue; const dx = P.px - f.x, dy = P.py - f.y, d = Math.hypot(dx, dy); f.seen = d < 150 && this.grace <= 0 ? Math.min(1.2, f.seen + dt) : Math.max(0, f.seen - dt);
      let vx, vy; if (f.seen > 0.35) { const v = 66; vx = dx / d * v; vy = dy / d * v; } else { const hx = f.hx + Math.cos(f.t * 0.5) * 46 - f.x, hy = f.hy + Math.sin(f.t * 0.37) * 34 - f.y, l = Math.hypot(hx, hy) || 1, v = Math.min(34, l); vx = hx / l * v; vy = hy / l * v; }
      if (this.walk(f.x + vx * dt, f.y)) f.x += vx * dt; if (this.walk(f.x, f.y + vy * dt)) f.y += vy * dt;
      if (d < 24 && this.grace <= 0 && !P.moving) { this.meet(f); return; } if (d < 17 && this.grace <= 0) { this.meet(f); return; }
    }
    const scare = E.running() ? 92 : P.moving ? 40 : 0;
    for (const a of this.lives) {
      a.t += dt; const b = LIFE[a.k].b, d = Math.hypot(P.px - a.x, P.py - a.y);
      if (a.away > 0) { a.away -= dt; if (a.away > 5) { a.x += a.d * 90 * dt; if (b !== 'hop' && b !== 'scuttle') a.z += 70 * dt; a.a = clamp(a.away - 5.4, 0, 1); } else if (d > 170) { a.away = 0; a.a = 1; a.z = 0; a.x = a.hx + (Math.random() - 0.5) * 110; a.y = a.hy + (Math.random() - 0.5) * 60; } else a.away = 1; continue; }
      if (d < scare && !quiet && b !== 'hover' && b !== 'drift') { a.away = 7; a.d = a.x > P.px ? 1 : -1; continue; }
      if (b === 'hover') { a.x += Math.cos(a.t * 1.7 + a.hx) * 26 * dt; a.y += Math.sin(a.t * 1.1 + a.hy) * 18 * dt; a.z = 12 + Math.sin(a.t * 3) * 5; if (Math.cos(a.t * 1.7 + a.hx) > 0 !== a.d > 0) a.d *= -1; }
      else if (b === 'drift') { a.x = a.hx + Math.cos(a.t * 0.35) * 120; a.y = a.hy + Math.sin(a.t * 0.5) * 34; a.d = Math.sin(a.t * 0.35) > 0 ? -1 : 1; a.z = 10; }
      else if (b !== 'sit' && a.t % 5 < (b === 'hop' ? 0.5 : 1.1)) { const x = a.x + a.d * (b === 'hop' ? 34 : 13) * dt; if (Math.abs(x - a.hx) < 80) a.x = x; else a.d *= -1; }
    }
  },
  async meet(f) {
    const E = G.Engine; if (Battle.on || E.busy) return; E.busy = true; E.path = null; E.P.step = 0; AudioEngine.sfx('alert'); E.flash = 0.7; const s = G.s, r = await Battle.start(f.g); if (G.s !== s) return;
    if (r.win) { Wb.s.down[f.id] = AsteriaTime.day; this.foes = this.foes.filter((q) => q !== f); } else { f.x = f.hx; f.y = f.hy; f.seen = 0; } this.grace = r.win ? 1.5 : 3; E.busy = false; E.autosave(); E.drawHud(true);
  },
  // Confirm button, before anything else on the tile. Returns true when something here answered.
  interact(x, y) {
    if (Magic.interact()) return true;
    const E = G.Engine, P = E.P, f = this.finds.find((q) => Math.abs(q.x - P.x) + Math.abs(q.y - P.y) <= 1); if (f) { this.take(f); return true; }
    let best = null, bd = 74; for (const a of this.lives) if (a.away <= 0) { const d = Math.hypot(P.px - a.x, P.py - a.y); if (d < bd) { bd = d; best = a; } } if (best && !E.npcAt(x, y)) { this.watch(best); return true; }
    if (Fishing.can() && E.inst.g[y] && E.inst.g[y][x] === 'w' && !E.npcAt(x, y) && !E.propAt(x, y)) { Fishing.start().then(() => { E.autosave(); E.drawHud(true); }); return true; }
    return false;
  },
  async take(f) { Wb.s.got[f.id] = 1; this.finds = this.finds.filter((q) => q !== f); AudioEngine.sfx('item'); Score.add(20, 'Found'); await G.Engine.scene([`- *${f.n}.* ${f.d}`]); G.Engine.autosave(); },
  async watch(a) { const w = Wb.s, k = LIFE[a.k], first = !w.life[a.k]; w.life[a.k] = (w.life[a.k] || 0) + 1; if (!first) return G.Engine.scene([`- ${k.n}. ${k.d}`]); AudioEngine.sfx('page'); Score.add(40, 'Field guide'); await G.Engine.scene([`- You keep very still. *${k.n}.*`, `- ${k.d}`]); UI.toast(`<b>Field guide</b> ${Object.keys(w.life).length}/${LIFE_IDS.length} · ${k.n}`, 'photo'); G.Engine.autosave(); },
  async lamp(p) {
    const E = G.Engine, w = Wb.s, id = p.o.wi; if (w.lit[id]) { Magic.warm(); return E.scene(['- It is burning nicely. You warm your hands on it. You feel your *glow* come back.']); }
    w.lit[id] = 1; AudioEngine.sfx('light'); E.rebuild(); E.flash = 0.5; const n = Object.keys(w.lit).filter((k) => k[0] === id[0]).length; await E.scene([n === 1 ? '- You turn up the wick. It takes a moment to believe you. Then it catches, and there is *a way across* where there was not one before.' : '- It catches. Out in the dark, planks of light lay themselves down, one after another.']); this.init(); E.autosave();
  },
  actors(cx, cy, w, h) {
    const o = [], see = (x, y) => x > cx - 90 && x < cx + w + 90 && y > cy - 90 && y < cy + h + 90;
    this.finds.forEach((f) => { if (see(f.x * T, f.y * T)) o.push({ fld: 'find', a: f, x: f.x * T, y: f.y * T - 8 }); }); this.foes.forEach((f) => { if (see(f.x, f.y)) o.push({ fld: 'foe', a: f, x: f.x, y: f.y }); }); this.lives.forEach((a) => { if (a.a > 0 && see(a.x, a.y)) o.push({ fld: 'life', a, x: a.x, y: a.y }); }); return o.concat(Magic.actors(see));
  },
  draw(c, o, cx, cy, ms) {
    const x = Math.round(o.x - cx), y = Math.round(o.y - cy), a = o.a, sh = (r) => { c.fillStyle = 'rgba(4,3,14,.35)'; c.beginPath(); c.ellipse(x + 16, y + 30, r, r * 0.24, 0, 0, 7); c.fill(); };
    if (o.fld === 'act' || o.fld === 'node' || o.fld === 'gate') return Magic.draw(c, o, x, y, ms);
    if (o.fld === 'find') { const k = (ms / 600 + a.x) % 1; c.fillStyle = '#ffe9a0'; c.globalAlpha = 0.5 + 0.5 * Math.sin(ms / 240 + a.x); for (const [i, j] of [[0, 0], [-5, 3], [6, -2], [2, 6]]) c.fillRect(x + 15 + i, y + 26 + j - k * 6, 2, 2); c.globalAlpha = 1; return; }
    if (o.fld === 'foe') { const im = foeArt(a.k, Math.floor(ms / 380) & 1)[G.Engine.P.px < a.x ? 1 : 0], s = im.height > 50 ? 0.8 : 1; sh(12); c.globalAlpha = 0.9; c.drawImage(im, x + 16 - im.width * s / 2, Math.round(y + 32 - im.height * s + Math.sin(ms / 300 + a.hx) * 2), im.width * s, im.height * s); c.globalAlpha = 1; if (a.seen > 0.1) { c.fillStyle = '#ff9c8a'; c.fillRect(x + 15, y - 22, 2, 6); c.fillRect(x + 15, y - 14, 2, 2); } return; }
    const L = LIFE[a.k], mv = a.away > 5 || L.b === 'hover' || L.b === 'drift', f = mv ? Math.floor(ms / 110) & 1 : Math.floor(a.t * 0.8 + a.hx) & 1, im = lifeArt(a.k, f)[a.d < 0 ? 1 : 0]; c.globalAlpha = a.a; if (a.z < 20) sh(L.w * 0.35);
    if (L.glow) { const g = c.createRadialGradient(x + 16, y + 22 - a.z, 1, x + 16, y + 22 - a.z, 18); g.addColorStop(0, L.glow); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a.a * (0.3 + 0.2 * Math.sin(a.t * 4)); c.fillStyle = g; c.fillRect(x - 4, y - a.z, 40, 44); c.globalAlpha = a.a; }
    c.drawImage(im, x + 16 - (L.w >> 1), Math.round(y + 31 - L.h - a.z)); c.globalAlpha = 1;
  },
};
export { FOES };
