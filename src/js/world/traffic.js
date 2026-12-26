// Road traffic. Every driver follows the same rules: keep right, hold the limit, keep a safe gap, stop on red,
// give way on the zebra, never block a crossing, and brake for anyone in the road. All units are pixels and seconds.
import { G, TILE as T, clamp, hash, pick } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { Weather } from './weather.js';
import { vehicle, KIND, PAINT, drawSignal } from './art_vehicles.js';
import { DRIVER_LINES, BACK_LINES, CLEAN_LINES } from './drivers.js';

const ACC = 62, BRAKE = 110, HARD = 620, GAP = 16, HEAD = 1.05;
const GRIP = { rain: 0.86, storm: 0.78, snow: 0.68, fog: 0.78 };
const PHASE = { go: 24, amber: 2.2, clear: 1.2, walk: 8, flash: 2.6 };
let uid = 0;

export const Traffic = {
  cars: [], road: null, sig: null, t: 0, still: 0,

  // Builds lanes for the current map and lets traffic settle before the player sees it.
  init() {
    const m = G.Engine.inst, r = m && m.road; this.cars = []; this.road = null; this.sig = null;
    this.still = 0; this.nextHorn = this.nextVoice = 0; AudioEngine.stopDriver();
    if (!r || !m.outdoor || !Settings.traffic || !G.s) return;
    this.road = { ...r, w: m.w * T, lanes: r.lanes.map((l) => ({ ...l, wait: Math.random() * 3 })) };
    if (r.cross.some((c) => c.kind === 'signal')) this.sig = { st: 'go', t: PHASE.go * Math.random(), ask: false };
    for (let i = 0; i < 220; i++) this.update(0.1, true);
  },
  // Rows of asphalt: residents and arrivals keep off them.
  isRoad(x, y) { const r = this.road || (G.Engine.inst && G.Engine.inst.road); return !!r && y >= r.y0 && y <= r.y1; },
  // Crossing (if any) covering tile x, so walkers may use the stripes.
  crossingAt(x, y) {
    const r = this.road || (G.Engine.inst && G.Engine.inst.road);
    if (!r || y < r.y0 || y > r.y1) return null;
    return r.cross.find((c) => x * T + 16 >= c.x0 - 8 && x * T + 16 <= c.x1 + 8) || null;
  },
  density() { const h = AsteriaTime.hours; return h >= 7 && h < 9 ? 1.25 : h >= 9 && h < 16 ? 0.9 : h < 19 && h >= 16 ? 1.3 : h >= 19 && h < 22 ? 0.65 : 0.3; },
  dark() { const h = AsteriaTime.dayFloat(); return h > 17.6 || h < 6.6; },
  lampsOn() { return this.dark() || ['rain', 'storm', 'fog', 'snow'].includes(Weather.get()); },
  limit() { return this.road.limit * T * (GRIP[Weather.get()] || 1); },

  walkers() { // everyone on foot, in pixels
    const E = G.Engine, o = [{ x: E.P.px + 16, y: E.P.py + 26, player: true }];
    for (const n of E.npcs) if (!n.leave) o.push({ x: n.px + 16, y: n.py + 26 }); return o;
  },
  request() { if (!this.sig || this.sig.st !== 'go') return false; if (!this.sig.ask) { this.sig.ask = true; this.sig.t = Math.max(this.sig.t, PHASE.go - 1.6); } return true; },
  signalStep(dt, ped, quiet) {
    const s = this.sig, c = this.road.cross.find((q) => q.kind === 'signal'); s.t += dt; if (s.t < PHASE[s.st]) return;
    const busy = ped.some((p) => p.x > c.x0 - 6 && p.x < c.x1 + 6 && p.y > this.road.y0 * T && p.y < (this.road.y1 + 1) * T);
    if (s.st === 'flash' && busy) return; // nobody is ever hurried off the crossing
    s.st = { go: 'amber', amber: 'clear', clear: 'walk', walk: 'flash', flash: 'go' }[s.st]; s.t = 0; if (s.st === 'walk') s.ask = false; if (!quiet && s.st === 'walk') s.beep = 0;
  },
  aspect() { const s = this.sig; return !s ? 'g' : s.st === 'go' ? 'g' : s.st === 'amber' ? 'a' : 'r'; },

  spawn(l) {
    const h = AsteriaTime.hours, r = Math.random(), bus = h >= 6 && h < 22 && l.stop && this.t - (l.lastBus ?? -30) > 48;
    const kind = bus ? 'bus' : r < 0.3 ? 'hatch' : r < 0.6 ? 'sedan' : r < 0.72 ? 'taxi' : r < 0.84 ? (h >= 5 && h < 18 ? 'van' : 'sedan') : r < 0.93 ? 'pickup' : Weather.get() === 'clear' || Weather.get() === 'petals' ? 'scooter' : 'hatch';
    const K = KIND[kind], seed = (uid * 7 + Math.floor(Math.random() * 97)) | 0;
    // never spawn on top of a walker: wait half a second and try again
    const x0 = l.dir > 0 ? -K.len : this.road.w - 40, x1 = l.dir > 0 ? 40 : this.road.w + K.len;
    const clear = this.walkers().every((p) => p.x < Math.min(x0, x1) - 20 || p.x > Math.max(x0, x1) + 20 || p.y < l.top - 10 || p.y > l.bot + 14);
    if (!clear) { l.wait = 0.5; return false; }
    if (bus) l.lastBus = this.t;
    this.cars.push({ id: ++uid, kind, len: K.len, seed, col: kind === 'bus' ? '#d9694f' : kind === 'taxi' ? '#e8b53c' : kind === 'van' ? '#efe3c8' : PAINT[seed % PAINT.length], lane: l, d: l.dir, u: -K.len, v: this.limit() * 0.9, tempo: 0.86 + hash(uid, 3) * 0.13, brake: 0, idle: 0, odo: 0, served: false, dwell: 0, st: 'approach', say: null, sayT: 0, stuckT: 0 });
    return true;
  },
  // u = distance of the rear bumper along the lane; x = left edge of the sprite in world pixels.
  x(c) { return c.d > 0 ? c.u : this.road.w - c.u - c.len; },

  update(dt, warm) {
    if (!this.road || !G.Engine.P) return; dt = Math.min(dt, 0.1); this.t += dt;
    this.still = warm || G.Engine.P.moving ? 0 : this.still + dt; const R = this.road, ped = this.walkers(); if (this.sig) this.signalStep(dt, ped, warm);
    for (const l of R.lanes) {
      const q = this.cars.filter((c) => c.lane === l).sort((a, b) => b.u - a.u);
      l.wait -= dt;
      if (l.wait <= 0) {
        const last = q[q.length - 1];
        if ((!last || last.u > 70 + Math.random() * 60) && this.spawn(l)) {
          q.push(this.cars[this.cars.length - 1]); l.wait = (3.2 + Math.random() * 7) / this.density();
        } else l.wait = .5;
      }
      // Always process front to back, even off screen. A long tail must still respect the car ahead.
      for (let i = 0; i < q.length; i++) this.drive(q[i], q[i - 1], ped, dt, warm);
    }
    this.cars = this.cars.filter((c) => c.u < R.w + 20);
    if (!warm && this.sig && (this.sig.st === 'walk' || this.sig.st === 'flash')) { const c = R.cross.find((q) => q.kind === 'signal'), P = ped[0]; if ((this.sig.beep = (this.sig.beep || 0) - dt) <= 0 && Math.hypot(P.x - c.x0, P.y - R.y0 * T) < 230) { this.sig.beep = this.sig.st === 'walk' ? 0.42 : 0.2; AudioEngine.sfx('walkbeep'); } }
  },
  drive(c, lead, ped, dt, warm) {
    const R = this.road, l = c.lane, front = c.u + c.len, along = (x) => (c.d > 0 ? x : R.w - x), v0 = this.limit() * c.tempo;
    let gap = 1e9, vo = 0, cause = null;
    const see = (g, why, v = 0) => { if (g < gap) { gap = g; vo = v; cause = why; } };
    if (lead) see(lead.u - front, 'lead', lead.v);
    const top = R.y0 * T, bot = (R.y1 + 1) * T;
    for (const z of R.cross) {
      const near = c.d > 0 ? z.x0 : R.w - z.x1, far = c.d > 0 ? z.x1 : R.w - z.x0, line = near - 12, room = line - front; if (front > near + 6 || room > 420) continue;
      const can = (c.v * c.v) / (2 * BRAKE * 1.25) < room + 3;
      const lineGap = Math.max(room, .5);
      if (z.kind === 'signal') {
        const a = this.aspect(), overtime = this.sig.st === 'flash' && this.sig.t >= PHASE.flash;
        // A legitimate walk phase never counts as blocking the road. Camping past it does.
        if (!overtime && (a === 'r' || (a === 'a' && (can || c.v < 8))) && (can || room > -4)) see(lineGap, 'light');
      }
      for (const p of ped) {
        if (p.x < z.x0 - 8 || p.x > z.x1 + 8) continue;
        if (p.y > top && p.y < bot) see(lineGap, p.player ? 'player' : 'walker');
        else if (can && p.player && this.still < 5 && z.kind === 'zebra' && p.y > top - 26 && p.y < bot + 30) see(lineGap, 'kerb');
      }
      if (lead && lead.v < 14 && lead.u - far < c.len + 14 && room > -2) see(lineGap, 'lead'); // keep the crossing clear
    }
    // Anyone actually in this lane, wherever they are.
    for (const p of ped) { if (p.y < l.top - 2 || p.y > l.bot + 8) continue; const g = along(p.x) - 15 - front; if (g > -c.len * 0.5 && g < 420) see(Math.max(g, 0.3), p.player ? 'player' : 'walker'); }
    if (c.kind === 'bus' && l.stop && !c.served) { const s = along(l.stop) + 40 - front; if (s > -8) { see(Math.max(s, 0.5), 'stop'); if (s < GAP + 9 && c.v < 5) { c.dwell += dt; if (c.dwell > 4.5) c.served = true; } } else c.served = true; }
    let a = ACC * (1 - Math.pow(c.v / Math.max(20, v0), 4)); // intelligent-driver model: free road term, then the gap term
    if (gap < 1e8) { const dv = c.v - vo, want = GAP + Math.max(0, c.v * HEAD + (c.v * dv) / (2 * Math.sqrt(ACC * BRAKE))); a -= ACC * Math.pow(want / Math.max(gap, 1), 2); }
    const must = gap < 1e8 ? Math.max(0, (c.v * c.v - vo * vo) / (2 * Math.max(1, gap - 5))) : 0; a = Math.max(a, must > BRAKE * 1.6 ? -HARD : -BRAKE * 1.7);
    if (a < -HARD * 0.6 && c.v > 60 && !c.skid && !warm) { c.skid = 1.2; if (this.heard(c)) AudioEngine.sfx('skid'); } if (c.skid > 0) c.skid -= dt;
    c.v = clamp(c.v + a * dt, 0, v0); if (c.v < 2 && a < 0) c.v = 0; const step = Math.min(c.v * dt, Math.max(0, gap - 4)); if (step < c.v * dt - 0.01) c.v = Math.min(c.v, vo); // bumpers never touch
    c.u += step; c.odo += step; c.brake = a < -14 || c.v < 3 ? 1 : 0;
    // readable states for the debug overlay and driver logic
    const human = cause === 'player' || cause === 'walker' || cause === 'kerb';
    c.st = c.v < 3 ? (human ? 'stopped' : cause === 'light' ? 'light' : cause === 'lead' ? 'queue' : cause === 'stop' ? 'bus-stop' : 'idle') : a < -14 ? (human ? 'yield' : 'slow') : 'cruise';
    // stale stop with no visible cause: nudge, never freeze forever
    if (c.v < 1 && gap > 220) { c.stuckT += dt; if (c.stuckT > 5) { c.stuckT = 0; c.u += 4; } } else c.stuckT = 0;
    c.idle = c.v < 3 ? c.idle + dt : 0;
    const blocked = cause === 'player' || (cause === 'lead' && lead.blockedFor > 0);
    if (!warm && blocked && c.v < 4 && gap < 48 && !G.UI.top() && !G.Engine.busy) this.react(c, cause === 'player' ? null : lead, dt);
    else if (c.blockedFor) {
      AudioEngine.stopDriver(c);
      c.blockedFor = c.delay = c.sayT = c.depth = 0; c.honked = false; c.say = null; c.anger = 0;
    }
  },
  react(c, lead, dt) {
    c.depth = lead ? lead.depth + 1 : 0;
    c.blockedFor = lead ? lead.blockedFor : (c.blockedFor || 0) + dt;
    c.delay = (c.delay || 0) + dt;
    if (c.sayT > 0 && (c.sayT -= dt) <= 0) { c.say = null; AudioEngine.stopDriver(c); }
    const age = c.blockedFor;
    const mood = age >= 9 ? 2 : age >= 4.7 || lead ? 1 : 0;
    // Queue voices inherit the bottleneck's age, but wait their turn instead of firing in unison.
    if (c.delay < (lead ? .85 + (c.depth % 4) * .55 : 1.05) || (lead && age < 3)) return;
    if (c.honked && mood <= c.anger && this.t < c.speakAt) return;
    if (c.sayT > .4) return;
    const audible = this.heard(c);
    if (audible && this.t < this.nextHorn) return;
    const lines = mood === 2 && !Settings.strongLanguage ? CLEAN_LINES : (lead && mood === 1 ? BACK_LINES : DRIVER_LINES[c.kind][mood]);
    const fresh = lines.filter((s) => s !== c.previous && !this.cars.some((q) => q.say === s));
    c.say = pick(fresh.length ? fresh : lines); c.previous = c.say; c.sayT = 2.75;
    c.anger = mood; c.honked = true; c.speakAt = this.t + 4.1 + Math.random() * 1.6;
    if (audible) {
      this.nextHorn = this.t + (mood === 2 ? .68 : 1.1);
      AudioEngine.sfx('horn', c);
      if (this.t >= this.nextVoice) { this.nextVoice = this.t + 2.2; AudioEngine.driver(c); }
      if (G.Aware) G.Aware.noise(Math.floor((this.x(c) + c.len / 2) / T), Math.floor(c.lane.base / T), 6, 'horn');
    }
  },
  heard(c) { return Math.abs(this.x(c) + c.len / 2 - G.Engine.P.px) < 380; },
  // Solid to walk into: the bodywork plus a short stretch the driver could no longer stop in.
  blocks(tx, ty) {
    if (!this.road) return false; const x0 = tx * T + 5, x1 = tx * T + 27, y = ty * T + 26;
    return this.cars.some((c) => { if (y < c.lane.top - 2 || y > c.lane.bot + 8) return false; const x = this.x(c), m = (c.v * c.v) / (2 * HARD) + (c.v > 8 ? 9 : 0); return x1 > x - (c.d < 0 ? m : 0) && x0 < x + c.len + (c.d > 0 ? m : 0); });
  },

  // ---------------------------------------------------------------- drawing
  actors(cx, w) { if (!this.road) { const r = G.Engine.inst.road; return r ? r.poles.map((p) => ({ pole: p, x: p.x * T, y: (p.y + 1) * T - 29 })) : []; } const o = []; for (const c of this.cars) { const x = this.x(c); if (x < cx + w + 20 && x + c.len > cx - 20) o.push({ car: c, x, y: c.lane.base - 29 }); } if (this.sig) for (const p of this.road.poles) o.push({ pole: p, x: p.x * T, y: (p.y + 1) * T - 29 }); return o; },
  shadow(g, c, cx, cy) { const x = this.x(c) - cx, y = c.lane.base - cy; g.fillStyle = 'rgba(4,3,12,.4)'; g.beginPath(); g.ellipse(x + c.len / 2, y - 1, c.len / 2 - 1, 5, 0, 0, 7); g.fill(); },
  draw(g, a, cx, cy, ms) {
    if (a.pole) { const s = this.sig || { st: 'go' }, w = s.st === 'walk' || (s.st === 'flash' && (ms / 260) & 1); drawSignal(g, a.x + 16 - cx, (a.pole.y + 1) * T - 1 - cy, this.aspect(), w, s.ask); return; }
    const c = a.car, x = Math.round(a.x) - cx, W = Weather.get(), v = vehicle(c.kind, c.col, c.d, Math.floor(c.odo / 5) & 1, c.seed, Weather.snowy()), y = Math.round(c.lane.base) - v.height - cy + (c.v > 20 && Math.sin(c.odo / 17) > 0.72 ? -1 : 0);
    g.drawImage(v, x, y); const back = c.d > 0 ? x : x + c.len, nose = c.d > 0 ? x + c.len : x, ly = y + v.height - 1 - KIND[c.kind].lamp;
    if (c.brake) { g.fillStyle = '#ff5a4a'; g.fillRect(c.d > 0 ? back + 1 : back - 4, ly, 3, 6); }
    if (c.kind === 'bus' && c.dwell > 0 && !c.served) { g.fillStyle = (ms / 380) & 1 ? '#ffb43c' : '#8a5a1c'; g.fillRect(c.d > 0 ? nose - 6 : nose + 2, ly + 5, 4, 2); g.fillStyle = 'rgba(255,240,200,.5)'; g.fillRect(c.d > 0 ? x + 120 : x + c.len - 136, y + 14, 16, 42); }
    if ((W === 'rain' || W === 'storm') && c.v > 60) { g.fillStyle = 'rgba(214,230,246,.5)'; for (let i = 0; i < 5; i++) { const k = (ms / 40 + i * 5) % 14; g.fillRect(back - c.d * (3 + k), y + v.height - 2 - ((i * 3 + k) % 7), 2, 1); } }
    else if (c.v < 3 && c.kind !== 'scooter') { const k = (ms / 900 + c.id * 0.3) % 1; g.fillStyle = `rgba(210,208,222,${0.24 * (1 - k)})`; g.beginPath(); g.arc(back - c.d * (3 + k * 9), y + v.height - 8 - k * 5, 2 + k * 3, 0, 7); g.fill(); }
  },
  // Lamp glow and headlight beams for the light pass; daylight costs nothing.
  lights(cx, w) {
    const o = [], b = []; if (!this.road) return { lights: o, beams: b }; const on = this.lampsOn();
    for (const c of this.cars) { const x = this.x(c); if (x > cx + w + 40 || x + c.len < cx - 40) continue; const y = c.lane.base - KIND[c.kind].lamp, nose = c.d > 0 ? x + c.len : x, back = c.d > 0 ? x : x + c.len; if (on) { b.push({ x: nose, y: y + 3, dir: c.d > 0 ? 'right' : 'left', len: 150, a: 0.62, thin: 1 }); o.push({ x: nose, y, r: 20, k: '#fff0c0' }); if (c.kind === 'bus') o.push({ x: x + c.len / 2, y: y - 30, r: 74, k: '#ffe3a8', a: 0.5 }); } if (on || c.brake) o.push({ x: back, y: y + 2, r: c.brake ? 26 : 13, k: '#ff5a48', a: c.brake ? 1 : 0.6 }); }
    if (this.sig) for (const p of this.road.poles) o.push({ x: p.x * T + 16, y: (p.y + 1) * T - 60, r: 26, k: { g: '#58e07c', a: '#ffb43c', r: '#ff5148' }[this.aspect()], a: 0.8 });
    return { lights: o, beams: b };
  },
};
