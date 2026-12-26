// The Quiet Hour: entity-only stealth levels that get harder forever. This is the ONLY module allowed to scare the player.
import { G, TILE as T, DIR, rng, ri, clamp, lerp, shuffle, wait } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { Settings } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { Renderer } from '../world/sprites_renderer.js';
import { instance, MB } from '../world/map_data.js';
import { propSprite, PROPS } from '../world/art_props.js';
import { entitySheet } from '../world/art_characters.js';
import { UI, el } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { Score, Records } from './score_levels.js';
import { Eco } from './cafe_shops.js';
import { WardTrials } from './ward_trials.js';
import { prepareContact, intensity, contact } from '../cinema/contact.js';

const THEMES = [{ n: 'The Longer Hallway', wall: 'dark', f: 'i', fur: ['desk', 'desk', 'case', 'table'] }, { n: 'Rows of Lockers', wall: 'dark', f: 'L', fur: ['shelf', 'desk', 'cabinet', 'desk'] }, { n: 'Under the Water Line', wall: 'sewer', f: 'U', fur: ['barrel', 'crate', 'barrel', 'sacks'] }, { n: 'The Other Manor', wall: 'manor', f: 'D', fur: ['table', 'shelf', 'crate', 'cabinet'] }, { n: 'A Chapel With No Door', wall: 'chapel', f: 'S', fur: ['table', 'crate', 'plant', 'cabinet'] }];
const STORY_THEME = { 1: 0, 3: 3, 5: 2 };
const TIPS = { hollow: 'The *Hollow* is somebody looking away. It only sees what is in front of it. Stay behind it, or hide in a locker before it spots you.', listener: 'The *Listener* heard, and did nothing about it. It is blind. It hunts running feet. Walk, or stand perfectly still.', mirror: 'The *Pale One* only moves while your back is turned. Look at her, and back away.', warden: 'The *Bell Warden* is still counting. It walks through walls. It is slow. Keep moving.' };
const NAME = { hollow: 'Hollow', listener: 'Listener', mirror: 'Pale One', warden: 'Bell Warden' };

export function levelPlan(lv) {
  const e = []; for (let i = 0; i < 1 + Math.floor((lv - 1) / 2); i++) e.push('hollow');
  if (lv >= 3) e.push('listener'); if (lv >= 5) e.push('mirror'); if (lv >= 7) e.push('warden'); if (lv >= 9) e.push('listener'); if (lv >= 12) e.push('mirror');
  return { ents: e.slice(0, 12), cols: Math.min(6, 3 + Math.floor(lv / 4)), rows: Math.min(5, 2 + Math.floor(lv / 3)), lamps: Math.min(8, 2 + Math.floor(lv / 2)), chase: Math.min(6.15, 3.9 + lv * 0.22), patrol: Math.min(3.4, 1.7 + lv * 0.09), sight: Math.min(9, 4.6 + lv * 0.3), dmg: Math.min(50, 20 + lv * 2), dark: clamp(lv / 14, 0, 1), par: 55 + lv * 14 };
}

export const Quiet = {
  on: false, lv: 1, ents: [], fails: 0,
  // Encounter director: grace after load/story/interfaces, cooldown between
  // runs, and a telegraph so no encounter ever starts unfairly.
  director: { graceUntil: 0, coolUntil: 0 },
  applyFreq() { return Settings.ghostFreq; }, // speeds/damage read the setting live
  requestStart(level, o = {}) {
    if (o.story || o.force) return 'ok';
    if (UI.top() || G.Engine.busy) return 'busy'; // never interrupt dialogue, cutscenes or screens
    const now = performance.now();
    if (now < this.director.graceUntil) return 'grace';
    if (now < this.director.coolUntil) return 'cooldown';
    return 'ok';
  },
  async telegraph() {
    UI.banner('The air goes still…', 'Something is counting. Walk, don\'t run.');
    AudioEngine.sfx('whisper');
    await wait(1600);
  },
  init(root) {
    this.root = root; this.hud = el(`<div class="qhud"><div class="win qtop"><b class="ql"></b><span class="qs"></span><span class="qlamps"></span></div><div class="win qbars"><label>Composure<div class="g cp"><i></i></div></label><label>Breath<div class="g br"><i></i></div></label><label>Light<div class="g lt"><i></i></div></label></div><button class="tb2 lightb" aria-label="Toggle flashlight">${ic('torch')}</button><button class="tb2 wardb" aria-label="Use the wedge">${ic('charm')}<b></b></button></div>`); root.appendChild(this.hud);
    const tap = (s, f) => this.hud.querySelector(s).addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (this.on && !UI.top()) f(); }); tap('.lightb', () => this.toggleLight()); tap('.wardb', () => this.ward());
  },

  // ---------------------------------------------------------------- level generator
  build(lv, seed) {
    const p = (this.plan = levelPlan(lv)), r = rng(seed), CW = 11, CH = 10, th = THEMES[this.story && STORY_THEME[lv] !== undefined ? STORY_THEME[lv] : (lv - 1) % THEMES.length], m = new MB('quiet', th.n, p.cols * CW + 3, p.rows * CH + 5, { outdoor: false, base: ' ', wall: th.wall, bgm: 'quiet', amb: 'dread' }), at = (c, w) => rooms[w * p.cols + c], rooms = [];
    this.theme = th; const R = (a, b) => a + Math.floor(r() * (b - a + 1));
    for (let w = 0; w < p.rows; w++) for (let c = 0; c < p.cols; c++) { const rw = R(6, 9), rh = R(4, 6); rooms.push({ c, w, x: c * CW + 1 + R(0, CW - rw - 1), y: w * CH + 4 + R(0, 6 - rh), rw, rh, seen: false, nb: [], keep: new Set() }); }
    rooms.forEach((q) => m.f(q.x, q.y, q.rw, q.rh, th.f));
    const link = (a, b) => {
      a.nb.push(b); b.nb.push(a);
      if (a.w === b.w) { const [L, Q] = a.c < b.c ? [a, b] : [b, a], y = Math.max(L.y, Q.y) + R(0, Math.max(0, Math.min(L.y + L.rh, Q.y + Q.rh) - Math.max(L.y, Q.y) - 2)); m.f(L.x + L.rw, y, Q.x - L.x - L.rw, 2, th.f); }
      else { const [U, D] = a.w < b.w ? [a, b] : [b, a], lo = Math.max(U.x, D.x), hi = Math.min(U.x + U.rw, D.x + D.rw) - 2, x = R(lo, Math.max(lo, hi)); m.f(x, U.y + U.rh, 2, D.y - U.y - U.rh, th.f); D.keep.add(x); D.keep.add(x + 1); }
    };
    const st = [rooms[0]]; rooms[0].seen = true; while (st.length) { const q = st[st.length - 1], o = shuffle([[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => q.c + dx >= 0 && q.c + dx < p.cols && q.w + dy >= 0 && q.w + dy < p.rows ? at(q.c + dx, q.w + dy) : null).filter((z) => z && !z.seen), r)[0]; if (!o) { st.pop(); continue; } o.seen = true; link(q, o); st.push(o); }
    rooms.forEach((q) => { for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = q.c + dx < p.cols && q.w + dy < p.rows ? at(q.c + dx, q.w + dy) : null; if (o && !q.nb.includes(o) && r() < 0.42) link(q, o); } });
    for (let y = m.h - 2; y > 0; y--) for (let x = 0; x < m.w; x++) if (m.g[y][x] === ' ' && m.g[y + 1][x] === th.f) { m.g[y][x] = '#'; if (m.g[y - 1][x] === ' ') m.g[y - 1][x] = '#'; }
    // distances from the first room decide where the exit clock, lamps and entities go
    const dist = new Map([[rooms[0], 0]]), bq = [rooms[0]]; while (bq.length) { const q = bq.shift(); q.nb.forEach((n) => { if (!dist.has(n)) { dist.set(n, dist.get(q) + 1); bq.push(n); } }); }
    const far = [...rooms].sort((a, b) => dist.get(b) - dist.get(a)), exit = far[0], used = new Set(), put = (n, x, y, o) => { m.p(n, x, y, o); const d = PROPS[n]; for (let i = 0; i < d.fw; i++) used.add(`${x + i},${y}`); return m.props[m.props.length - 1]; };
    const top = (q, tries = 12) => { for (let i = 0; i < tries; i++) { const x = q.x + R(0, q.rw - 1); if (!q.keep.has(x) && !used.has(`${x},${q.y}`) && m.g[q.y - 1][x] === '#') return x; } return -1; };
    const ex = Math.max(0, top(exit)) || exit.x + 1; this.clock = put('clock', ex, exit.y, { frozen: 1 });
    this.lamps = []; const lampRooms = shuffle(rooms.filter((q) => q !== rooms[0]), r); for (let i = 0; i < p.lamps; i++) { const q = lampRooms[i % lampRooms.length]; for (let k = 0; k < 20; k++) { const x = q.x + R(1, q.rw - 2), y = q.y + R(1, q.rh - 2); if (used.has(`${x},${y}`) || used.has(`${x},${y - 1}`)) continue; this.lamps.push(put('lanternf', x, y, { off: 1, col: '#e8a03f' })); break; } }
    this.lockers = []; rooms.forEach((q, i) => { for (let k = 0; k < (i ? R(1, 2) : 1); k++) { const x = top(q); if (x >= 0) this.lockers.push(put('locker2', x, q.y)); } if (!i) return; for (let k = 0; k < R(0, 3); k++) { const n = th.fur[R(0, th.fur.length - 1)], x = q.x + R(1, q.rw - 2 - PROPS[n].fw), y = q.y + R(2, Math.max(2, q.rh - 2)); let ok = y < q.y + q.rh - 1; for (let a = -1; a <= PROPS[n].fw; a++) if (used.has(`${x + a},${y}`)) ok = false; if (ok) put(n, x, y); } const wx = q.x + R(0, q.rw - 1); if (m.g[q.y - 2] && m.g[q.y - 2][wx] === '#' && m.g[q.y - 1][wx] === '#' && !used.has(`${wx},${q.y}`)) m.p(th.wall === 'dark' ? 'window' : th.wall === 'sewer' ? 'pipes' : 'poster', wx, q.y - 2); });
    const inst = instance(m, G.s); this.rooms = rooms; this.exitRoom = exit;
    this.ents = p.ents.map((k, i) => { const q = far[Math.min(far.length - 2, 1 + (i % Math.max(1, far.length - 2)))] || exit, c = this.freeIn(inst, q); return { kind: k, x: c[0], y: c[1], px: c[0] * T, py: c[1] * T, fx: c[0], fy: c[1], t: 1, dir: 'down', st: 'patrol', path: [], sus: 0, lost: 0, stun: 2 + i * 0.4, step: 0, foot: 0, home: q, sheet: entitySheet(k) }; });
    return { inst, start: [rooms[0].x + (rooms[0].rw >> 1), rooms[0].y + rooms[0].rh - 2] };
  },
  valid({ inst, start }) {
    const W = inst.w, seen = new Uint8Array(W * inst.h), q = [start[1] * W + start[0]]; if (inst.solid[q[0]]) return false; seen[q[0]] = 1;
    for (let i = 0; i < q.length; i++) { const x = q[i] % W, y = (q[i] / W) | 0; for (const k in DIR) { const X = x + DIR[k][0], Y = y + DIR[k][1], n = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < inst.h && !seen[n] && !inst.solid[n]) { seen[n] = 1; q.push(n); } } }
    const near = (p) => Object.values(DIR).some(([a, b]) => seen[(p.y + b) * W + p.x + a]);
    return this.lamps.length === this.plan.lamps && [...this.lamps, ...this.lockers, this.clock].every(near) && this.rooms.every((r) => { for (let y = r.y; y < r.y + r.rh; y++) for (let x = r.x; x < r.x + r.rw; x++) if (seen[y * W + x]) return true; return false; });
  },
  freeIn(inst, q) { for (let i = 0; i < 40; i++) { const x = q.x + ri(0, q.rw - 1), y = q.y + ri(1, q.rh - 1); if (!inst.solid[y * inst.w + x]) return [x, y]; } return [q.x + 1, q.y + 1]; },

  // ---------------------------------------------------------------- session
  start(level, o = {}) {
    if (!G.s || !G.Engine.inst || G.Engine.dead) return Promise.resolve({ win: false });
    if (this.on || this.pending) return this.promise || Promise.resolve({ win: false });
    this.token = (this.token || 0) + 1;
    const E = G.Engine; this.opt = o; this.story = !!o.story; this.fails = 0; E.back = { map: E.inst.id, x: E.P.x, y: E.P.y, dir: E.P.dir };
    this.pending = true;
    this.promise = new Promise((res) => { this.res = res; this.begin(level, this.token); });
    return this.promise;
  },
  validSession(token) {
    return token === this.token && this.pending && !G.Engine.dead && !!G.s && (this.on || (G.mode === 'play' && G.UI.top()?.name !== 'saves'));
  },
  releaseInput() {
    this.wantA = 0; this.hideT = 0;
    const P = G.Engine.P;
    if (P) { P.hide = false; P.moving = false; P.blink = false; P.step = 0; }
  },
  cancel() {
    if (!this.pending && !this.on) return false;
    const E = G.Engine, wasQuiet = G.mode === 'quiet';
    this.token = (this.token || 0) + 1; this.on = this.over = this.pending = false;
    G.Msg.hide(); AudioEngine.endContact(); this.releaseInput(); E.fade = 0; E.busy = false; E.follow(null);
    this.root.classList.remove('quiet');
    if (wasQuiet) {
      G.mode = 'play'; E.P = null; E.inst = null; E.npcs = [];
    }
    if (G.s && wasQuiet && E.back && G.MAP_IDS.includes(E.back.map)) {
      E.load(E.back.map, E.back.x, E.back.y, E.back.dir);
      if (!this.story) E.music();
    }
    const done = this.res; this.res = null; this.promise = null;
    if (done) done({ win: false, cancelled: true });
    return true;
  },
  async begin(level, token = this.token) {
    prepareContact();
    const E = G.Engine; this.lv = level; E.busy = true; await E.fadeTo(1, 420);
    if (!this.validSession(token)) return this.cancel();
    if (this.story) await this.telegraph(); // story encounters always warn first
    if (!this.validSession(token)) return this.cancel();
    this.director.graceUntil = 0; // deliberate entry clears the grace period
    this.seed = (level * 7919 + (Date.now() & 0xffff)) >>> 0;
    // Every lantern, locker and the clock must be reachable: regenerate until the layout passes.
    let b = this.build(level, this.seed); for (let i = 1; i < 20 && !this.valid(b); i++) b = this.build(level, this.seed + i * 131);
    if (!this.validSession(token)) return this.cancel();
    G.mode = 'quiet'; this.on = true; E.inst = b.inst; E.npcs = []; E.bikeOn = false; Renderer.setMap(b.inst); E.P = { x: b.start[0], y: b.start[1], px: b.start[0] * T, py: b.start[1] * T, dir: 'down', t: 1, foot: 0, step: 0, moving: false }; E.path = null; E.follow(this.opt.tam ? 'tam' : null); E.snapCam();
    G.s.comp = Score.maxComp(); this.breath = 100; this.winded = false; this.bat = 100; this.light = true; this.t = 0; this.hits = 0; this.spotted = 0; this.inv = 0; this.tam = this.opt.tam ? 1 : 0; this.charges = G.s.f.ward ? 2 + (Eco.has('ward') ? 1 : 0) : 0; this.fx = []; this.beat = 0; this.over = false; this.hideT = 0; this.earn = 0;
    if (G.s.f.ward && Eco.has('thread')) this.charges++;
    this.root.classList.add('quiet'); AudioEngine.bgm('quiet'); AudioEngine.ambient('dread'); this.drawHud(); await E.fadeTo(0, 500); if (!this.validSession(token)) return this.cancel(); UI.banner(`Quiet Hour · Level ${level}`, this.theme.n);
    const met = (G.s.qh.met = G.s.qh.met || {}), fresh = [...new Set(this.plan.ents)].filter((k) => !met[k]);
    if (fresh.length || level === 1) { const L = level === 1 && !met.intro ? ['- *Light every lantern, then reach the stopped clock.*', '- Walk to stay quiet. *Hold RUN* only when you must. Press *A* at a tall locker to hide.'] : []; met.intro = 1; fresh.forEach((k) => { met[k] = 1; L.push(`- ${TIPS[k]}`); }); if (L.length) { await G.Msg.run(L); G.Msg.hide(); } }
    if (!this.validSession(token)) return this.cancel();
    E.fade = 0; E.busy = false;
  },
  async leave(win) {
    if (!this.pending) return;
    const token = this.token, E = G.Engine; this.over = true; E.busy = true;
    await E.fadeTo(1, 500); if (token !== this.token) return;
    this.on = this.pending = false; G.mode = 'play'; this.root.classList.remove('quiet'); E.follow(null);
    this.releaseInput(); const b = E.back; E.load(b.map, b.x, b.y, b.dir);
    await E.fadeTo(0, 500); if (token !== this.token) return;
    E.fade = 0; E.busy = false; E.music();
    if (!this.story) E.autosave();
    const done = this.res; this.res = null; this.promise = null;
    if (done) done({ win });
  },

  speed(run) { return run && !this.winded ? 6.6 : 4.3; },
  update(dt, acts) {
    const E = G.Engine, P = E.P; if (this.over) return; this.t += dt; if (this.inv > 0) { this.inv -= dt; P.blink = this.inv > 0; }
    for (const a of acts) { if (a === 'a') { if (P.moving) this.wantA = 0.25; else this.act(); } else if (a === 'b' || a === 'menu') return this.pause(); else if (a === 'light') this.toggleLight(); else if (a === 'ward') this.ward(); }
    if (this.wantA > 0) { this.wantA -= dt; if (!P.moving) { this.wantA = 0; this.act(); if (this.over) return; } }
    if (P.hide) { this.hideT += dt; if ((Input.dir() || acts.some((a) => DIR[a])) && this.hideT > 0.4) this.unhide(); } else { for (const a of acts) if (DIR[a]) E.tapDir = a; E.stepPlayer(dt, () => this.onStep()); }
    const run = E.running() && !P.hide; this.breath = clamp(this.breath + dt * (run ? -21 : P.moving ? 13 : 22), 0, 100); if (this.breath <= 0 && !this.winded) { this.winded = true; AudioEngine.sfx('breath'); } if (this.winded && this.breath > 34) this.winded = false;
    if (this.light && !P.hide) { this.bat = Math.max(0, this.bat - dt * (Eco.has('flashlight') ? 0.75 : 1.15)); if (this.bat <= 0) { this.light = false; UI.toast('Your light has run out. Lit lanterns recharge it.', 'torch'); } }
    let near = 99, hunt = false; for (const e of this.ents) {
      this.think(e, dt); const d = Math.hypot(e.px - P.px, e.py - P.py) / T; near = Math.min(near, d); if (e.st === 'chase') hunt = true;
      const passes = e.kind === 'listener' && e.st !== 'chase' && !P.moving; // stand perfectly still and it brushes past
      if (!P.hide && this.inv <= 0 && e.stun <= 0 && d < 0.74 && !passes) { this.caught(e); if (this.over) return; break; }
    }
    this.hunt = lerp(this.hunt || 0, hunt ? 1 : 0, dt * 3); this.beat -= dt; if (near < 7 && this.beat <= 0) { AudioEngine.sfx('heart'); this.beat = clamp(near * 0.16, 0.42, 1.2); }
    for (const f of this.fx) f.t -= dt; this.fx = this.fx.filter((f) => f.t > 0); E.followCam(dt); this.hT = (this.hT || 0) + dt; if (this.hT > 0.12) { this.hT = 0; this.drawHud(); }
  },
  onStep() { const P = G.Engine.P, c = this.clock; if (this.lit() === this.lamps.length && Math.abs(P.x - c.x) + Math.abs(P.y - c.y) <= 1) { this.win(); return true; } return false; },
  lit() { return this.lamps.filter((l) => l.lit).length; },
  act() {
    const E = G.Engine, P = E.P; if (P.hide) return this.unhide(); if (P.moving) return; const [dx, dy] = DIR[P.dir], x = P.x + dx, y = P.y + dy;
    const l = this.lamps.find((q) => !q.lit && ((q.x === x && q.y === y) || Math.abs(q.x - P.x) + Math.abs(q.y - P.y) === 1)); if (l) return this.lightLamp(l);
    const k = this.lockers.find((q) => q.x === x && q.y === y); if (k) return this.hide(k);
    if (this.clock.x === x && this.clock.y === y) { if (this.lit() === this.lamps.length) this.win(); else { AudioEngine.sfx('tick'); UI.toast(`The hands will not move yet. ${this.lamps.length - this.lit()} lantern${this.lamps.length - this.lit() > 1 ? 's' : ''} still dark.`, 'lantern'); } }
  },
  lightLamp(l) {
    l.lit = true; AudioEngine.sfx('light'); const s = Renderer.sprites.find((q) => q.p === l); if (s) s.img = propSprite('lanternf', { col: '#e8a03f' }); Renderer.lights.push({ x: l.x * T + 16, y: l.y * T + 14, r: 118, k: '#ffb45a' }); this.fx.push({ x: l.x * T + 16, y: l.y * T + 14, t: 0.9, d: 0.9, k: '255,190,96', r: 90 });
    this.bat = Math.min(100, this.bat + 30); const n = 30 + this.lv * 10; this.earn += n; Score.add(n, 'Lantern lit'); if (this.lit() === this.lamps.length) { AudioEngine.sfx('bell'); UI.toast('Every lantern is lit. <b>Reach the clock.</b>', 'clock'); } this.drawHud();
  },
  hide(k) { const P = G.Engine.P; P.hide = true; this.hideT = 0; this.den = k; AudioEngine.sfx('hide'); G.Engine.path = null; for (const e of this.ents) { const d = Math.hypot(e.px - P.px, e.py - P.py) / T; if (e.st === 'chase' && d < 4.2 && this.los(e.x, e.y, P.x, P.y)) e.knows = 1.1; else if (e.st === 'chase') { e.st = 'search'; e.lost = 3.6; e.path = []; } } },
  unhide() { G.Engine.P.hide = false; this.den = null; AudioEngine.sfx('hide'); this.inv = Math.max(this.inv, 0.35); },
  toggleLight() { if (this.bat <= 0 && !this.light) { AudioEngine.sfx('buzzer'); if (Eco.count('battery')) Eco.use('battery'); return; } this.light = !this.light; AudioEngine.sfx('click'); },
  recharge() { this.bat = 100; this.light = true; },
  ward() {
    if (G.s.f.ward && this.charges > 0 && Eco.has('thread')) this.bat = Math.min(100, this.bat + 10);
    if (!G.s.f.ward) return; if (this.charges < 1) { AudioEngine.sfx('buzzer'); return; } this.charges--; AudioEngine.sfx('ward'); const P = G.Engine.P; this.fx.push({ x: P.px + 16, y: P.py + 12, t: 1.1, d: 1.1, k: '170,215,255', r: 190 }); Renderer.lights.push({ x: P.px + 16, y: P.py + 12, r: 90, k: '#a9d6ff' });
    for (const e of this.ents) { const dx = e.px - P.px, dy = e.py - P.py, d = Math.hypot(dx, dy) / T; if (d > 5.6) continue; e.stun = 5; e.st = 'patrol'; e.sus = 0; e.knows = 0; e.path = []; if (e.kind === 'warden') { e.px += (dx / (d * T || 1)) * T * 4; e.py += (dy / (d * T || 1)) * T * 4; continue; } for (let i = 0; i < 3; i++) { const sx = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, sy = sx ? 0 : Math.sign(dy) || 1; if (this.block(e.x + sx, e.y + sy)) break; e.x += sx; e.y += sy; } e.t = 1; e.px = e.x * T; e.py = e.y * T; } this.drawHud();
  },

  // ---------------------------------------------------------------- entity brains
  block(x, y) { const m = G.Engine.inst; return x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x] === 1; },
  wall(x, y) { const g = G.Engine.inst.g[y]; return !g || g[x] === ' ' || g[x] === '#' || g[x] === undefined; },
  los(x0, y0, x1, y1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 1; i < n; i++) if (this.wall(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n))) return false; return true; },
  faces(a, dir, b, w = 0.5) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; return (dx * DIR[dir][0] + dy * DIR[dir][1]) / d >= w; },
  route(e, tx, ty) { const m = G.Engine.inst, W = m.w, s = e.y * W + e.x, g = ty * W + tx, prev = new Int32Array(W * m.h).fill(-1), q = [s]; prev[s] = s; for (let i = 0; i < q.length; i++) { const c = q[i]; if (c === g) { const r = []; for (let k = c; k !== s; k = prev[k]) r.unshift([k % W, (k / W) | 0]); return r; } const x = c % W, y = (c / W) | 0; for (const k in DIR) { const X = x + DIR[k][0], Y = y + DIR[k][1], n = Y * W + X; if (this.block(X, Y) || prev[n] >= 0) continue; prev[n] = c; q.push(n); } } return []; },
  think(e, dt) {
    const E = G.Engine, P = E.P, p = this.plan, F = Settings.ghostFreq === 'relaxed' ? 0.85 : 1, d = Math.hypot(e.px - P.px, e.py - P.py) / T; if (e.balloon && (e.balloon.t -= dt) <= 0) e.balloon = null;
    if (e.stun > 0) { e.stun -= dt; e.step = 0; return; }
    if (e.kind === 'warden') { // drifts straight through walls, slowly and forever
      const sp = (1.15 + this.lv * 0.045) * (P.hide ? 0.35 : 1) * T * dt, dx = P.px - e.px, dy = P.py - e.py, l = Math.hypot(dx, dy) || 1; e.px += (dx / l) * sp; e.py += (dy / l) * sp; e.x = Math.round(e.px / T); e.y = Math.round(e.py / T); e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'; e.tone = (e.tone || 3) - dt; if (e.tone <= 0 && d < 12) { e.tone = 4.5; AudioEngine.sfx('chime', 0); } return;
    }
    if (e.knows > 0) { e.knows -= dt; if (P.hide && e.knows <= 0) { this.unhide(); this.inv = 0; this.caught(e); } if (P.hide) { if (d > 1.4 && e.t >= 1) e.path = this.route(e, P.x, P.y); } else e.knows = 0; }
    const sees = !P.hide && d <= p.sight * F * (this.light ? 1 : 0.72) && (this.faces(e, e.dir, P, 0.42) || d < 1.5) && this.los(e.x, e.y, P.x, P.y), run = E.running();
    if (e.kind === 'hollow') {
      if (sees) e.sus += dt * (2.5 - (d / p.sight) * 1.7) * (run ? 1.35 : 1) * (1 - this.fails * 0.14); else e.sus = Math.max(0, e.sus - dt * 0.55);
      if (e.st !== 'chase' && e.sus >= 1) { e.st = 'chase'; this.spotted++; e.balloon = { k: '!', t: 1, d: 1 }; AudioEngine.sfx('alert'); } else if (e.st !== 'chase' && e.sus > 0.35 && !e.balloon) e.balloon = { k: '?', t: 0.8, d: 0.8 };
      if (e.st === 'chase') { if (sees) e.lost = 3.4; else if ((e.lost -= dt) <= 0) { e.st = 'search'; e.lost = 4; e.sus = 0.3; e.balloon = { k: '…', t: 1.4, d: 1.4 }; } }
    } else if (e.kind === 'listener') { const hear = !P.hide && ((run && d < 8.5 + this.lv * 0.2) || (P.moving && d < 2.3)); if (hear) { if (e.st !== 'chase') { this.spotted++; AudioEngine.sfx('whisper'); e.balloon = { k: '!', t: 0.9, d: 0.9 }; } e.st = 'chase'; e.lost = 2; e.aim = [P.x, P.y]; } else if (e.st === 'chase' && (e.lost -= dt) <= 0) { e.st = 'search'; e.lost = 3; } }
    else { const looked = !P.hide && d < 9.5 && this.faces(P, P.dir, e, 0.35) && this.los(P.x, P.y, e.x, e.y); e.frozen = looked; if (looked && e.t >= 1) { e.step = 0; return; } e.st = !P.hide && d < 13 ? 'chase' : 'patrol'; if (e.st === 'chase' && !e.said) { e.said = 1; AudioEngine.sfx('whisper'); } }
    // grid movement
    if (e.st === 'chase') e.wait = 0;
    const sp = (e.st === 'chase' ? (e.kind === 'mirror' ? p.chase * 0.78 : p.chase) * (1 - this.fails * 0.05) : e.st === 'search' ? p.patrol * 1.4 : p.patrol) * F;
    if (e.t < 1) { e.t = Math.min(1, e.t + dt * sp); e.px = lerp(e.fx, e.x, e.t) * T; e.py = lerp(e.fy, e.y, e.t) * T; e.step = e.t < 0.5 ? (e.foot ? 1 : 3) : 0; if (e.t < 1) return; e.foot ^= 1; }
    if (e.wait > 0) { e.wait -= dt; e.step = 0; if (Math.random() < dt * 0.9) e.dir = ['up', 'down', 'left', 'right'][ri(0, 3)]; return; }
    if (e.st === 'chase') e.path = this.route(e, ...(e.kind === 'listener' && e.aim ? e.aim : [P.x, P.y])); else if (e.st === 'search') { e.lost -= dt * 2; if (e.lost <= 0) { e.st = 'patrol'; e.path = []; } else if (!e.path.length) e.path = this.route(e, clamp(P.x + ri(-3, 3), 1, E.inst.w - 2), clamp(P.y + ri(-2, 2), 1, E.inst.h - 2)).slice(0, 5); }
    if (e.st === 'patrol' && !e.path.length) { const q = Math.random() < 0.3 + this.lv * 0.01 ? this.rooms.reduce((a, b) => (Math.hypot(b.x + 3 - P.x, b.y + 2 - P.y) < Math.hypot(a.x + 3 - P.x, a.y + 2 - P.y) ? b : a)) : this.rooms[ri(0, this.rooms.length - 1)]; e.path = this.route(e, ...this.freeIn(E.inst, q)); e.wait = 0.5 + Math.random() * 1.4; if (!e.path.length) return; }
    const n = e.path.shift(); if (!n) { e.step = 0; return; } if (this.block(n[0], n[1])) { e.path = []; return; } e.dir = n[0] > e.x ? 'right' : n[0] < e.x ? 'left' : n[1] > e.y ? 'down' : 'up'; e.fx = e.x; e.fy = e.y; e.x = n[0]; e.y = n[1]; e.t = 0;
  },

  // Entity contact: the only jumpscare in the game. Intensity follows the accessibility setting.
  caught(e) {
    const E = G.Engine, P = E.P; if (G.debug.god) { e.stun = 3; return; }
    if (this.tam > 0) { this.tam = 0; if (intensity() === 'full') E.flash = 1; AudioEngine.sfx('shutter'); this.ents.forEach((q) => { if (Math.hypot(q.px - P.px, q.py - P.py) < T * 6) { q.stun = 5; q.st = 'patrol'; q.sus = 0; } }); this.inv = 2.4; UI.toast('Tam\'s camera flash drives it back!', 'eye'); return; }
    this.hits++; this.inv = 2.6; this.wantA = 0; E.path = null;
    G.s.comp = Math.max(0, G.s.comp - Math.round(this.plan.dmg * (Settings.ghostFreq === 'relaxed' ? 0.7 : 1)));
    const away = [...this.rooms].sort((a, b) => Math.hypot(b.x - P.x, b.y - P.y) - Math.hypot(a.x - P.x, a.y - P.y))[ri(0, 1)], c = this.freeIn(E.inst, away);
    Object.assign(e, { x: c[0], y: c[1], px: c[0] * T, py: c[1] * T, t: 1, st: 'patrol', sus: 0, path: [], stun: 4, knows: 0, aim: null });
    this.ents.forEach((q) => { if (q.st === 'chase') { q.st = 'search'; q.lost = 3; } }); this.drawHud();
    const attack = contact(e.kind);
    if (G.s.comp <= 0) {
      this.over = true; E.busy = true;
      attack.then((ended) => { if (ended && this.on && G.mode === 'quiet' && E.P === P) this.fail(); });
    }
  },

  // ---------------------------------------------------------------- results
  async win() {
    if (this.over || !this.on) return; this.over = true; const token = this.token, E = G.Engine, S = G.s; E.busy = true; AudioEngine.sfx('bell'); await wait(420); if (!this.on || token !== this.token) return; AudioEngine.sfx('chapter');
    const base = 100 * this.lv, time = Math.max(0, Math.round((this.plan.par - this.t) * 2)), calm = Math.round(S.comp), clean = this.hits ? 0 : 120, ghost = this.spotted ? 0 : 150, sum = base + time + calm + clean + ghost, rank = !this.hits && !this.spotted ? 'S' : !this.hits ? 'A' : S.comp > Score.maxComp() / 2 ? 'B' : 'C';
    S.qh.best = Math.max(S.qh.best || 0, this.lv); S.qh.rank = S.qh.rank || {}; const old = S.qh.rank[this.lv]; if (!old || 'SABC'.indexOf(rank) < 'SABC'.indexOf(old)) S.qh.rank[this.lv] = rank; S.stats.quiet = (S.stats.quiet || 0) + 1; Score.add(sum, `Level ${this.lv} clear`); Records.submit('quiet', this.earn + sum, this.lv);
    const rows = [['Level clear', base], ['Time bonus', time], ['Composure kept', calm], ['Never touched', clean], ['Never seen', ghost]], n = el(`<div class="scene dimmed"><div class="win panel result"><h2>Quiet Hour · Level ${this.lv} clear</h2><div class="rank r${rank}">${rank}</div><table class="tally">${rows.map(([a, b]) => `<tr class="${b ? '' : 'dim'}"><td>${a}</td><td>${b ? `+${b}` : '—'}</td></tr>`).join('')}<tr class="sum"><td>Total</td><td>+${sum}</td></tr></table><div class="opts">${this.story ? '<button class="sel btn" data-a="out">Continue</button>' : `<button class="sel btn" data-a="next">Level ${this.lv + 1}</button><button class="sel btn" data-a="out">${S.practice ? 'Return to title' : 'Return to Halden'}</button>`}</div></div></div>`), ov = UI.open({ el: n, name: 'result', onBack: () => {} });
    n.querySelectorAll('.btn').forEach((b) => { b.onclick = () => { UI.close(ov); if (b.dataset.a === 'next') this.begin(this.lv + 1, token); else this.leave(true); }; });
  },
  async fail() {
    const token = this.token; this.over = true; const E = G.Engine; E.busy = true;
    this.fails = Math.min(4, this.fails + 1); AudioEngine.sfx('over'); await wait(700); await E.fadeTo(0.7, 400);
    if (!this.on || token !== this.token) return;
    const i = await UI.confirm(`<b>The dark folded over you.</b><br>You wake by the clock with a headache. Nobody has ever been kept.${this.fails > 1 ? '<br><small>The halls feel a little slower this time.</small>' : ''}`, this.story ? ['Try again', 'Let a friend walk you out (continue the story)'] : ['Try again', 'Return to Halden'], { back: 0 });
    if (!this.on || token !== this.token) return;
    if (i === 0) this.begin(this.lv, token); else this.leave(false);
  },
  async pause() { if (this.over) return; const token = this.token; const i = await UI.confirm(`<b>Quiet Hour · Level ${this.lv}</b><br>${this.lit()} of ${this.lamps.length} lanterns lit.`, ['Resume', 'Restart level', this.story ? 'Skip (continue the story)' : 'Give up'], { back: 0 }); if (!this.on || token !== this.token) return; if (i === 1) this.begin(this.lv, token); else if (i === 2) this.leave(false); },

  // ---------------------------------------------------------------- presentation
  tap(x, y) { const E = G.Engine, P = E.P; if (P.hide) return this.unhide(); const hit = (q) => q.x === x && (q.y === y || q.y === y + 1), t = this.lamps.find((q) => !q.lit && hit(q)) || this.lockers.find(hit) || (hit(this.clock) && this.clock); E.tapFx = { x, y, t: 1 }; E.goal = null; if (t) { E.path = E.findPath(t.x, t.y, true); if (E.path) E.goal = { x: t.x, y: t.y, fn: () => this.act() }; } else E.path = E.findPath(x, y, false); },
  drawHud() {
    const q = (s) => this.hud.querySelector(s); q('.ql').textContent = `Level ${this.lv}`; q('.qs').textContent = String(Score.get()).padStart(6, '0'); q('.qlamps').innerHTML = this.lamps.map((l) => `<i class="${l.lit ? 'on' : ''}"></i>`).join(''); q('.cp i').style.width = `${(G.s.comp / Score.maxComp()) * 100}%`; q('.br i').style.width = `${this.breath}%`; q('.br').classList.toggle('low', this.winded); q('.lt i').style.width = `${this.bat}%`; const w = q('.wardb'); w.hidden = !G.s.f.ward; w.querySelector('b').textContent = this.charges;
  },
  view(v) {
    const E = G.Engine, P = E.P, p = this.plan; v.quiet = true; v.hour = 0; v.wet = false; v.fog = 0.16 + p.dark * 0.14; v.amb = ['#5d68a8', '#475090', '#363e74', '#2a305c'][Math.min(3, Math.floor(p.dark * 4))]; v.markers = null; const u = this.lamps.filter((l) => !l.lit).sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0] || this.clock; v.arrow = UI.top() || this.over ? null : { x: u.x * T + 16, y: u.y * T - (u === this.clock ? 66 : 18) };
    v.hero = { x: P.px + 16, y: P.py + 10, r: 78, a: 0.62, k: '#aab4e6' }; if (this.light && !P.hide) v.cone = { x: P.px + 16, y: P.py + 8, dir: P.dir, len: Eco.has('flashlight') ? 250 : 190, a: 0.72 + Math.sin(v.ms / 70) * 0.02 };
    for (const e of this.ents) v.actors.push({ x: e.px, y: e.py, z: 4 + Math.sin(v.ms / 420 + e.home.x) * 2.5, dir: e.dir, step: e.kind === 'hollow' ? e.step : 0, sheet: e.sheet, ghost: true, balloon: e.balloon, alpha: e.stun > 0 ? 0.35 + 0.15 * Math.sin(v.ms / 60) : e.kind === 'warden' ? 0.82 : 0.95 });
    v.worldFx = (c, cx, cy) => { for (const f of this.fx) { const k = 1 - f.t / f.d; c.strokeStyle = `rgba(${f.k},${1 - k})`; c.lineWidth = 3 * (1 - k) + 1; c.beginPath(); c.ellipse(f.x - cx, f.y - cy, f.r * k, f.r * k * 0.72, 0, 0, 7); c.stroke(); } for (const e of this.ents) if (e.kind === 'hollow' && e.stun <= 0) { const X = e.px + 16 - cx, Y = e.py + 16 - cy, a = Math.atan2(DIR[e.dir][1], DIR[e.dir][0]), R = p.sight * T * (this.light ? 1 : 0.72); c.fillStyle = e.st === 'chase' ? 'rgba(255,80,90,.11)' : `rgba(190,205,255,${0.05 + e.sus * 0.08})`; c.beginPath(); c.moveTo(X, Y); c.arc(X, Y, R, a - 1.05, a + 1.05); c.fill(); } };
    v.post = (c, W, H, S) => { if (this.hunt > 0.03) { const g = c.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95); g.addColorStop(0, 'rgba(120,0,20,0)'); g.addColorStop(1, `rgba(130,6,26,${this.hunt * (0.42 + 0.14 * Math.sin(v.ms / 170))})`); c.fillStyle = g; c.fillRect(0, 0, W, H); } if (P.hide) { c.fillStyle = 'rgba(4,4,12,.62)'; c.fillRect(0, 0, W, H * 0.16); c.fillRect(0, H * 0.86, W, H * 0.14); for (let i = 0; i < 7; i++) c.fillRect(0, H * (0.16 + i * 0.1), W, H * 0.045); c.fillStyle = 'rgba(4,4,12,.8)'; c.fillRect(0, 0, W * 0.1, H); c.fillRect(W * 0.9, 0, W * 0.1, H); } if (S && E.flash > 0) { c.fillStyle = `rgba(255,255,255,${E.flash})`; c.fillRect(0, 0, W, H); } };
  },
  // Level select from the Pause Menu. Any cleared level can be replayed; the next one is always open.
  menu() {
    const best = Math.max(G.s.qh.best || 0, 0), top = best + 1, rk = G.s.qh.rank || {}, L = []; for (let l = Math.max(1, top - 14); l <= top; l++) L.unshift(l);
    const u = UI.panel('Quiet Hour Patrol', `<p class="lead">Light every lantern, reach the stopped clock, and do not be seen. Each level adds rooms, lanterns, darkness and faster entities.</p><p class="dim">High score ${Records.best('quiet')} · Deepest level ${best}</p><div class="qlist">${L.map((l) => { const p = levelPlan(l), c = {}; p.ents.forEach((e) => { c[e] = (c[e] || 0) + 1; }); return `<button class="sel row" data-l="${l}"><b>Level ${l}</b><span>${THEMES[(l - 1) % THEMES.length].n}<small>${p.lamps} lanterns · ${Object.keys(c).map((e) => `${c[e]} ${NAME[e]}`).join(', ')}</small></span><em class="r${rk[l] || ''}">${rk[l] || (l === top ? 'NEW' : '—')}</em></button>`; }).join('')}</div>`, { name: 'quiet' });
    const learn = el(`<button class="sel row">${ic('charm')}<span>Practise standing your ground</span><small>${Eco.has('thread') ? 'Your own wedge equipped' : 'Try the four actions'}</small></button>`);
    u.body.insertBefore(learn, u.body.querySelector('.qlist')); learn.onclick = () => WardTrials.practice();
    u.body.querySelectorAll('[data-l]').forEach((b) => { b.onclick = async () => { const l = +b.dataset.l; UI.closeAll(); await this.start(l); AsteriaTime.advanceMinutes(1); }; });
  },
};
