// Small lives: pigeons and gulls that scatter, one black cat with a schedule of her own, and Mrs. Aldous's dog.
import { G, TILE as T, hash, clamp } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { PB, shade } from './art_core.js';
import { Traffic } from './traffic.js';
import { Weather } from './weather.js';

const FLOCK = { cam: ['pigeon', 23, 22, 6], lane: ['pigeon', 34, 18, 4], stn: ['pigeon', 24, 13, 6], mu: ['pigeon', 21, 21, 7], old: ['pigeon', 20, 17, 5], hrb: ['gull', 30, 12, 5], bh: ['gull', 27, 9, 4], slt: ['gull', 24, 12, 3] };
const CAT = [['cam', 30, 21], ['lane', 34, 17], ['old', 30, 18], ['hrb', 16, 12], ['riv', 24, 11], ['stn', 23, 14], ['mu', 25, 20], ['gh', 23, 14], ['chpl', 22, 21], ['bh', 26, 13], ['lib', 12, 12], ['caf', 14, 5], ['main', 24, 4]];
const S = {};
const art = (k, w, h, f) => S[k] || (S[k] = [1, 0].map((flip) => { const p = new PB(w, h); f(p); p.outline(0.85, '#0d0a14'); return p.toCanvas(!!flip); }));
const bird = (kind, f) => art(kind + f, 18, 14, (p) => {
  const b = kind === 'gull' ? '#f2efe8' : '#8b8fa3', w = kind === 'gull' ? '#a9b2c0' : '#6d7188', n = kind === 'gull' ? '#f2efe8' : '#4f7f78';
  if (f > 1) { p.ell(9, 8, 4, 2, b, 1); p.ell(13, 6, 2, 2, n, 2); p.set(15, 6, '#e8a03f', 3); if (f === 2) p.poly([[4, 0], [8, 1], [10, 7], [6, 7]], w, 4); else p.poly([[6, 8], [10, 8], [7, 13], [3, 13]], w, 4); p.rect(4, 8, 2, 1, w, 4); }
  else { p.ell(8, 8, 4, 3, b, 1); p.rect(3, 7, 4, 2, w, 4); if (f) { p.ell(12, 10, 2, 2, n, 2); p.set(14, 11, '#e8a03f', 3); } else { p.rect(11, 4, 2, 4, n, 2); p.ell(12, 4, 2, 2, n, 2); p.set(14, 4, '#e8a03f', 3); p.set(12, 3, '#1a1420', 5); } p.rect(7, 11, 1, 2, '#d9785a', 6); p.rect(9, 11, 1, 2, '#d9785a', 6); } p.rim(1, 0.3, 0.3);
});
const catArt = (f) => art('cat' + f, 26, 24, (p) => {
  const k = '#2c2838', e = '#ffd84f'; if (f === 3) { p.ell(13, 17, 9, 5, k, 1); p.ell(20, 16, 4, 4, k, 2); p.tri(18, 10, 4, 4, 1, k, 2); p.tri(22, 10, 4, 4, 1, k, 2); p.rect(19, 16, 2, 1, '#8a84a0', 3); p.rect(4, 19, 9, 2, k, 4); }
  else { p.ell(11, 16, 6, 6, k, 1); p.rect(13, 14, 4, 8, k, 1); p.ell(16, 8, 5, 4.4, k, 2); p.tri(13, 1, 4, 5, 1, k, 2); p.tri(20, 1, 4, 5, 1, k, 2); p.rect(15, 7, 2, 2, f === 2 ? '#8a84a0' : e, 3); p.rect(19, 7, 2, 2, f === 2 ? '#8a84a0' : e, 3); p.set(18, 10, '#d98a96', 3); p.rect(15, 20, 3, 2, '#f4efe4', 5); p.line(6, 19, 2, f === 1 ? 10 : 14, k, 4); p.line(5, 19, 1, f === 1 ? 10 : 14, k, 4); p.rect(13, 12, 5, 1, '#c9443f', 6); p.set(16, 13, '#ffd36b', 6); } p.rim(1, 0.16, 0.3); p.rim(2, 0.16, 0.3);
});
const dogArt = (f) => art('dog' + f, 32, 26, (p) => { const k = '#c98f52', d = '#8a5a34'; p.ell(13, 15, 8, 5, k, 1); p.rect(6, 17, 3, 7, k, 1); p.rect(17, 17, 3, 7, k, 1); p.rect(10, 18, 2, 6, d, 5); p.ell(23, 10, 5, 4.6, k, 2); p.rect(26, 11, 4, 3, '#f0dcc0', 3); p.rect(29, 11, 1, 1, '#241c2a', 3); p.rect(19, 7, 3, 7, d, 4); p.rect(24, 9, 2, 2, '#241c2a', 3); p.line(6, 13, 2, f ? 6 : 9, k, 1); p.line(5, 13, 1, f ? 6 : 9, k, 1); p.rect(18, 15, 4, 2, '#3f7fa0', 6); p.rim(1); p.rim(2); });

export const Critters = {
  list: [], cat: null, dog: null,
  init() {
    const m = G.Engine.inst, id = m.id; this.list = []; this.cat = this.dog = null; if (!G.s || G.mode !== 'play') return;
    const f = FLOCK[id], h = AsteriaTime.hours; if (f && h >= 6 && h < 20 && Weather.get() !== 'storm') for (let i = 0; i < f[3]; i++) this.list.push(this.bird(f, i));
    const c = CAT[Math.floor(hash(AsteriaTime.day, 13) * CAT.length)]; if (c[0] === id) { const [x, y] = G.Engine.freeNear(c[1] + (m.outdoor ? 0 : m.ox), c[2] + (m.outdoor ? 0 : m.oy)); this.cat = { x, y, t: 0, pet: 0 }; }
  },
  bird(f, i) { return { kind: f[0], hx: f[1] * T, hy: f[2] * T, x: f[1] * T + (hash(i, 1) - 0.5) * 150, y: f[2] * T + (hash(i, 2) - 0.5) * 70, z: 0, d: hash(i, 3) > 0.5 ? 1 : -1, t: hash(i, 4) * 3, st: 'peck', a: 1 }; },
  update(dt) {
    const E = G.Engine, P = E.P; if (!P) return; const scare = E.running() || E.bikeOn ? 108 : P.moving ? 58 : 34;
    for (const b of this.list) {
      b.t -= dt;
      if (b.st === 'fly') { b.x += b.vx * dt; b.z += 92 * dt; b.y -= 14 * dt; b.a = clamp(1.6 - b.z / 150, 0, 1); if (b.z > 240) { b.st = 'gone'; b.t = 9 + Math.random() * 14; } continue; }
      if (b.st === 'gone') { if (b.t <= 0 && Math.hypot(P.px - b.hx, P.py - b.hy) > 190) { b.st = 'land'; b.z = 130; b.a = 1; b.x = b.hx + (Math.random() - 0.5) * 150; b.y = b.hy + (Math.random() - 0.5) * 70; } continue; }
      if (b.st === 'land') { b.z -= 80 * dt; if (b.z <= 0) { b.z = 0; b.st = 'peck'; } continue; }
      const near = Math.hypot(P.px - b.x, P.py + 10 - b.y) < scare || Traffic.cars.some((c) => c.v > 20 && Math.abs(Traffic.x(c) + c.len / 2 - b.x) < 70 && Math.abs(c.lane.base - b.y - 10) < 34);
      if (near) { b.st = 'fly'; b.vx = (b.x < P.px ? -1 : 1) * (70 + Math.random() * 70); b.d = Math.sign(b.vx); if (!this.flapT || this.flapT < performance.now()) { this.flapT = performance.now() + 500; AudioEngine.sfx('flap'); } continue; }
      if (b.t <= 0) { b.t = 0.4 + Math.random() * 2; b.st = b.st === 'peck' ? 'walk' : 'peck'; if (Math.random() < 0.4) b.d *= -1; } if (b.st === 'walk') { const x = b.x + b.d * 13 * dt; if (Math.abs(x - b.hx) < 100 && !Traffic.isRoad(0, Math.floor((b.y + 12) / T))) b.x = x; else b.d *= -1; }
    }
    if (this.cat) { this.cat.t += dt; if (this.cat.pet > 0) this.cat.pet -= dt; }
    const n = E.npcs.find((q) => q.id === 'aldous' && !q.leave); if (!n) this.dog = null; else { const d = this.dog || (this.dog = { x: n.px + 30, y: n.py + 4, d: -1, t: 0 }), tx = n.px + (n.dir === 'left' ? 28 : -28), dx = tx - d.x, dy = n.py + 5 - d.y, l = Math.hypot(dx, dy); d.t += dt; d.mv = l > 7; if (d.mv) { d.x += (dx / l) * 62 * dt; d.y += (dy / l) * 62 * dt; d.d = Math.sign(dx) || d.d; } }
  },
  at(x, y) { const c = this.cat; if (c && Math.abs(c.x - x) + Math.abs(c.y - y) === 0) return 'cat'; const d = this.dog; if (d && Math.round(d.x / T) === x && Math.abs(d.y / T - y) < 0.8) return 'dog'; return null; },
  actors(cx, cy, w, h) { const o = [], see = (x, y) => x > cx - 60 && x < cx + w + 40 && y > cy - 60 && y < cy + h + 180; for (const b of this.list) if (b.st !== 'gone' && see(b.x, b.y)) o.push({ crit: b, x: b.x, y: b.y - 12 }); if (this.cat) o.push({ crit: this.cat, k: 'cat', x: this.cat.x * T, y: this.cat.y * T }); if (this.dog) o.push({ crit: this.dog, k: 'dog', x: this.dog.x, y: this.dog.y }); return o; },
  draw(g, a, cx, cy, ms) {
    const b = a.crit, sh = (x, y, w) => { g.fillStyle = 'rgba(4,3,12,.32)'; g.beginPath(); g.ellipse(x, y, w, 2.6, 0, 0, 7); g.fill(); };
    if (a.k === 'cat') { const x = a.x - cx, y = a.y - cy, sleepy = AsteriaTime.hours >= 21 || AsteriaTime.hours < 6, f = b.pet > 0 ? 2 : sleepy ? 3 : (b.t * 1.3) % 3 < 0.5 ? 1 : (b.t % 5) < 0.14 ? 2 : 0, left = G.Engine.P.px < a.x; sh(x + 16, y + 28, 10); g.drawImage(catArt(f)[left ? 0 : 1], x + 3, y + 5); if (b.pet > 0) { g.fillStyle = '#e0465a'; const k = 1 - b.pet / 1.8; g.globalAlpha = 1 - k; g.fillRect(x + 12, y - 4 - k * 14, 3, 3); g.fillRect(x + 16, y - 4 - k * 14, 3, 3); g.fillRect(x + 13, y - 2 - k * 14, 5, 3); g.fillRect(x + 15, y + 1 - k * 14, 1, 1); g.globalAlpha = 1; } return; }
    if (a.k === 'dog') { const x = a.x - cx, y = a.y - cy; sh(x + 16, y + 28, 12); g.drawImage(dogArt((b.t * 7) & 1)[b.d < 0 ? 0 : 1], x, y + 5 - (b.mv && (b.t * 8) & 1 ? 1 : 0)); return; }
    const x = b.x - cx, y = b.y - cy, f = b.z > 0 ? 2 + ((ms / 70) & 1) : b.st === 'peck' && (b.t * 5) % 2 < 1 ? 1 : 0; g.globalAlpha = 1; if (b.z < 60) sh(x + 9, y + 14, 6); g.globalAlpha = b.a; g.drawImage(bird(b.kind, f)[b.d < 0 ? 0 : 1], Math.round(x), Math.round(y - b.z)); g.globalAlpha = 1;
  },
};
export { shade };
