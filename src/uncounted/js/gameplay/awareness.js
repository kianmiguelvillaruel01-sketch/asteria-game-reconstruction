// NPC awareness: perception (distance, line of sight, hearing, busyness),
// explicit states, context reactions with cooldowns, bounded memory, weather
// gear, crossing safety, school routines and crowd separation.
// Nothing here is omniscient: reactions only fire for witnesses.
import { G, TILE as T, DIR, pick, clamp } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { rankOf } from '../narrative/npc_roster.js';
import { Traffic } from '../world/traffic.js';
import { Weather } from '../world/weather.js';

const UMBRELLA = new Set(['bea', 'lotte', 'hana', 'marit', 'halloran', 'nora', 'tessa', 'sable', 'aldous', 'claire', 'ines', 'noor']);
const RAINCOAT = new Set(['obi', 'yusuf', 'grange', 'pell', 'frye', 'ivo', 'hattie', 'piet', 'caz', 'bram', 'milo', 'idris', 'peg']);
const IMPATIENT = new Set(['lotte', 'pryce', 'brannagh', 'caz', 'devon', 'peg']);
const SHY = new Set(['hana', 'nikhil', 'meiling', 'orla', 'juno']);

const BUMP_LINES = {
  calm: ['Excuse me — coming through?', 'Oh! Sorry, I\'ll go around.', 'Pardon me a moment.'],
  brisk: ['Excuse me! In a hurry!', 'Coming through — mind the books!'],
  warm: ['Oh, it\'s you! No rush.', 'Take your time. I like standing here.'],
};
const FOLLOW_LINES = {
  low: ['Do you need something?', '...Are you following me?', 'I\'ll just be over here, then.'],
  high: ['Walking together? Nice.', 'You always find me. It\'s a talent.'],
};
const NOISE_LINES = ['Hm? What was that?', 'Did you hear that?', '...Probably the pipes.'];
const THUNDER_LINES = ['Whoa — that one was close!', 'Eep! ...I mean. Noted.', 'The sky is showing off again.'];

export const Aware = {
  cool: new Map(), follow: new Map(), lastThunder: -99,

  mem(id) {
    const s = G.s;
    s.npcMem = s.npcMem || {};
    if (!s.npcMem[id]) s.npcMem[id] = { trust: 0, mood: 'calm', events: [], helped: 0, upset: 0 };
    return s.npcMem[id];
  },
  // Log a witnessed event for one NPC only. Bounded to the last 8.
  remember(id, kind, detail) {
    const m = this.mem(id);
    m.events.push({ k: kind, d: detail || '', day: AsteriaTime.day });
    if (m.events.length > 8) m.events = m.events.slice(-8);
    if (kind === 'helped') m.helped++;
    if (kind === 'upset') m.upset++;
  },
  cooldown(id, kind, secs) {
    const k = `${id}:${kind}`, now = performance.now() / 1000, last = this.cool.get(k) || -1e9;
    if (now - last < secs) return false;
    this.cool.set(k, now);
    return true;
  },

  // --- perception ------------------------------------------------------------
  dist(n, x, y) { return Math.hypot(n.px + 16 - x, n.py + 16 - y) / T; },
  los(x0, y0, x1, y1) {
    const E = G.Engine, m = E.inst, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 1; i < n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
      if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid[y * m.w + x]) return false;
    }
    return true;
  },
  sees(n, x, y, range = 7) {
    if (n.mode === 'talk' || n.mode === 'sleep') return false;
    if (Math.abs(n.x - x) + Math.abs(n.y - y) > range) return false;
    return this.los(n.x, n.y, x, y);
  },
  hears(n, x, y, range = 9) {
    if (n.mode === 'sleep') return false;
    return Math.abs(n.x - x) + Math.abs(n.y - y) <= range;
  },
  busy(n) { return n.mode === 'talk' || n.sit && n.mode === 'class'; },

  gear(id) { return UMBRELLA.has(id) ? 'umbrella' : RAINCOAT.has(id) ? 'raincoat' : null; },
  heavy() { const w = Weather.get(); return w === 'storm' || (w === 'rain' && Weather.heavy()); },

  // --- per-frame NPC detail (distance-gated for performance) ------------------
  tick(n, dt) {
    const E = G.Engine, P = E.P;
    if (!P) return;
    const far = Math.abs(n.x - P.x) + Math.abs(n.y - P.y) > 16;
    if (n.stateT > 0) n.stateT -= dt;
    else if (n.mode === 'react' || n.mode === 'shelter' || n.mode === 'wait') n.mode = 'idle';
    if (far) return; // off-screen residents keep schedules, not reactions
    // crossing safety: wait for a gap instead of stepping into traffic
    if (E.inst.outdoor && n.wander && !n.sit && n.t >= 1 && Traffic.road) {
      const nx = n.x + (Math.random() < 0.5 ? 1 : -1);
      if (Traffic.isRoad(nx, n.y) && Traffic.cars.some((c) => Math.abs(Traffic.x(c) + c.len / 2 - (n.px + 16)) < 190 && c.v > 25)) {
        n.waitT = 0.8;
        if (!n.warned || performance.now() - n.warned > 30000) { n.warned = performance.now(); n.balloon = { k: '!', t: 0.9, d: 0.9 }; }
      }
    }
    if (n.waitT > 0) { n.waitT -= dt; return; }
    // heavy rain: unprotected residents head for the nearest door, then wait it out
    if (E.inst.outdoor && this.heavy() && !this.gear(n.id) && !n.obj && !n.sit && n.mode !== 'shelter' && n.mode !== 'talk') {
      const door = E.inst.doors.find((d) => d.to && Math.abs(d.x - n.x) + Math.abs(d.y - n.y) < 13);
      if (door) {
        n.mode = 'shelter';
        n.sx = door.x; n.sy = door.y + (door.side === 'u' ? 1 : -1);
        n.say = n.id === 'juno' ? 'Gerald is NOT allowed out.' : 'I\'m waiting this out.';
        n.sayT = 2.6;
      } else if (!n.obj) { n.mode = 'shelter'; n.stateT = 6; }
    }
    if (n.mode === 'shelter' && n.sx !== undefined && n.t >= 1) {
      const dx = Math.sign(n.sx - n.x), dy = Math.sign(n.sy - n.y);
      const tx = dx ? n.x + dx : n.x, ty = dx ? n.y : n.y + dy;
      if ((tx !== n.x || ty !== n.y) && !E.solid(tx, ty) && !E.npcAt(tx, ty) && !Traffic.isRoad(tx, ty)) {
        n.dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
        n.fx = n.x; n.fy = n.y; n.x = tx; n.y = ty; n.t = 0;
      } else if (tx === n.x && ty === n.y) { n.sx = undefined; n.stateT = 8; }
    }
  },

  // --- global per-frame: following, thunder, noise decay ----------------------
  global(dt) {
    const E = G.Engine, P = E.P;
    if (!P || !E.npcs) return;
    for (const n of E.npcs) {
      if (n.leave) continue;
      const d = Math.abs(n.x - P.x) + Math.abs(n.y - P.y);
      const k = `f:${n.id}`, cur = this.follow.get(k) || 0;
      if (d <= 2 && P.moving) this.follow.set(k, cur + dt);
      else this.follow.set(k, Math.max(0, cur - dt * 2));
      if (this.follow.get(k) > 7 && this.cooldown(n.id, 'follow', 90)) {
        this.follow.set(k, 0);
        const close = rankOf((G.s.bond || {})[n.id]) >= 4;
        n.say = pick(close ? FOLLOW_LINES.high : SHY.has(n.id) ? FOLLOW_LINES.low.slice(1) : FOLLOW_LINES.low);
        n.sayT = 3;
        if (!close && !SHY.has(n.id)) { n.wt = 0.1; n.stepAway = 1; }
      }
    }
    if (Weather.flash > 0.5 && this.lastThunder !== Weather.flash) {
      this.lastThunder = Weather.flash;
      this.thunder();
    }
  },
  thunder() {
    const E = G.Engine, P = E.P;
    if (!E.inst.outdoor || !this.cooldown('world', 'thunder-react', 20)) return;
    let n = 0;
    for (const q of E.npcs) {
      if (n >= 3 || q.leave || Math.abs(q.x - P.x) + Math.abs(q.y - P.y) > 10) continue;
      q.balloon = { k: '!', t: 1, d: 1 };
      if (this.cooldown(q.id, 'thunder-line', 120)) { q.say = pick(THUNDER_LINES); q.sayT = 2.6; }
      n++;
    }
  },
  noise(x, y, range, label) {
    const E = G.Engine;
    let n = 0;
    for (const q of E.npcs) {
      if (n >= 2 || !this.hears(q, x, y, range) || !this.los(q.x, q.y, x, y)) continue;
      q.dir = Math.abs(x - q.x) > Math.abs(y - q.y) ? (x > q.x ? 'right' : 'left') : y > q.y ? 'down' : 'up';
      q.sayT = Math.max(q.sayT || 0, 1.2);
      if (this.cooldown(q.id, `noise:${label}`, 60)) { q.say = pick(NOISE_LINES); q.sayT = 2.4; }
      n++;
    }
  },

  // --- player blocks an NPC's path --------------------------------------------
  bump(n) {
    if (!this.cooldown(n.id, 'bump', 18)) return;
    const close = rankOf((G.s.bond || {})[n.id]) >= 4;
    n.say = pick(close ? BUMP_LINES.warm : IMPATIENT.has(n.id) ? BUMP_LINES.brisk : BUMP_LINES.calm);
    n.sayT = 2.2;
    n.dir = { up: 'down', down: 'up', left: 'right', right: 'left' }[G.Engine.P.dir] || n.dir;
  },

  // --- school routines ---------------------------------------------------------
  bell(slot) {
    const names = ['Morning', 'Lunch / Club', 'After School', 'Evening / Curfew', 'Late Night'];
    const E = G.Engine;
    if (E.inst && ['nl91', 'sew', 'grot', 'study'].includes(E.inst.id)) return; // no school bell down here, or back then
    AudioEngine.sfx('bell');
    const notes = [
      'PA: Morning classes begin. Walk, please — the floors were polished by someone with feelings.',
      'PA: Lunch break. The cafeteria line is open, and the soup is confident.',
      'PA: Clubs and free period. Lantern orders to the courtyard.',
      'PA: Evening. Head home when you\'re ready — the stair lamp is on.',
      'PA: Quiet hours. The town turns its lamps down, not off.',
    ];
    if (G.s && slot <= 4) E.root && G.UI.toast(notes[slot] || `PA: ${names[slot]}.`, 'bell', 3600);
    for (const n of E.npcs || []) {
      if (n.leave) continue;
      n.mode = 'idle'; n.stateT = 0;
      // students sit down when class is in session
      if (slot === 0 && /^(c1b|c2a|c2b|c2c|c3a)$/.test(E.inst.id) && !n.obj && !/halloran|pryce|aldine|grange/.test(n.id)) {
        if (Math.abs(n.x - n.hx) + Math.abs(n.y - n.hy) < 6) { n.mode = 'class'; }
      }
      if (slot === 1 && E.inst.id === 'can' && !n.obj) { n.mode = 'eat'; n.stateT = 40; }
    }
    this.noise(E.P.x, E.P.y, 30, 'bell');
  },
  // teacher attendance line, once per day per classroom
  attendance(map) {
    const E = G.Engine, key = `att:${map}:${AsteriaTime.day}`;
    if (!E.inst || E.inst.id !== map || this.cool.has(key)) return null;
    this.cool.set(key, performance.now() / 1000);
    const teacher = E.npcs.find((n) => /halloran|pryce/.test(n.id) && !n.leave);
    return teacher ? { id: teacher.id, text: 'Roll call. ...Everyone who should be here is here. Good.' } : null;
  },
  chatter() {
    const m = (G.s.f && G.s.f.main) || 0;
    if (m >= 240) return 'I said all their names on the way here. Just to practise.';
    if (m >= 200) return 'They went down to the gate. Four of them. It was open when they came back.';
    if (m >= 160) return 'My gran won\'t talk about it. She just keeps wiping the table.';
    if (m >= 120) return 'Somebody asked me who the “one” was. I said, it\'s just what you say. ...Isn\'t it?';
    if (m >= 60) return 'I left it a biscuit. On the nail. In case.';
    return null;
  },
};
