// Field arts, crafting, standing doors, and the small daily things you can pick up. All of it reads places.js.
import { G, TILE as T } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { UI } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { Score } from '../gameplay/score_levels.js';
import { Eco } from '../gameplay/cafe_shops.js';
import { ARTS, ACTS, NODES, MATS, RECIPES, GATES } from './places.js';
import { Wb } from './state.js';

export const MAX_GLOW = 6;
const open = (a) => !(a.if && !a.if(G.s)) && (a.always || !Wb.s.got[a.id]);
export const Magic = {
  coolUntil: 0, nodes: [],
  known: (k) => ARTS[k].known(G.s), any() { return !!G.s && Object.keys(ARTS).some((k) => this.known(k)); },
  acts() { return (ACTS[G.Engine.inst.id] || []).filter(open); },
  near(a, r = 2) { const P = G.Engine.P; return Math.abs(a.x - P.x) + Math.abs(a.y - P.y) <= r; },
  gatesOpen: () => G.s.f.main >= 81,
  gate() { const m = G.Engine.inst.id, g = GATES[m]; if (!this.gatesOpen()) return null; if (m === 'btw') return Object.keys(GATES).filter((k) => this.reached(k)).map((k) => ({ x: GATES[k][3], y: GATES[k][4], to: k, n: GATES[k][2] })); return g ? [{ x: g[0], y: g[1], to: 'btw', n: 'The Between' }] : null; },
  reached: (k) => !!Wb.s.got[`v.${k}`],
  init() { const m = G.Engine.inst.id, w = Wb.s; if (GATES[m]) w.got[`v.${m}`] = 1; this.nodes = (G.s.f.main >= 73 ? NODES[m] || [] : []).map(([k, x, y], i) => ({ k, x, y, id: `n${m}${i}` })).filter((n) => w.down[n.id] !== AsteriaTime.day); },
  // Confirm button. Returns true when something here answered.
  interact() {
    const E = G.Engine, a = this.acts().find((q) => !q.art && this.near(q, 1)); if (a) { this.run(a); return true; }
    const n = this.nodes.find((q) => this.near(q, 1)); if (n) { const w = Wb.s; w.down[n.id] = AsteriaTime.day; w.mats[n.k] = Math.min(99, (w.mats[n.k] || 0) + 1); this.nodes = this.nodes.filter((q) => q !== n); AudioEngine.sfx('item'); const first = !w.got[`mat.${n.k}`]; w.got[`mat.${n.k}`] = 1; if (first) E.scene([`- *${MATS[n.k][0]}.* ${MATS[n.k][1]}`]); else UI.toast(`${MATS[n.k][0]} ×${w.mats[n.k]}`, 'bag'); return true; }
    const g = (this.gate() || []).find((q) => this.near(q, 1)); if (g) { this.pass(g); return true; }
    return false;
  },
  async run(a) {
    const E = G.Engine, s = G.s; E.busy = true; const ok = await G.Msg.run(a.s, (o) => E.stage(o)); G.Msg.hide(); if (G.s !== s) return;
    if (ok !== false && !a.always) { Wb.s.got[a.id] = 1; if (a.art) { Wb.s.oil += 1; Wb.xp(5); Score.add(40, ARTS[a.art].n); } else Score.add(25, 'Found'); if (E.inst.id === s.map) E.rebuild(); }
    E.busy = false; E.autosave(); E.drawHud(true);
  },
  async cast(k) {
    const E = G.Engine, A = ARTS[k], w = Wb.s; UI.closeAll(); if (!this.known(k) || E.busy) return; if (performance.now() < this.coolUntil) return UI.toast('Give it a moment.', 'moon');
    if (w.glow < A.c) { AudioEngine.sfx('buzzer'); return UI.toast('You are out of glow. Sleep, or warm your hands at a lamp.', A.i); }
    const a = this.acts().find((q) => q.art === k && this.near(q, 2)); if (!a) { const other = this.acts().find((q) => q.art && this.near(q, 2)); AudioEngine.sfx('cancel'); return UI.toast(other ? `Something here wants help, but not that sort.` : 'Nothing here needs it.', A.i); }
    w.glow -= A.c; this.coolUntil = performance.now() + A.cd * 1000; AudioEngine.sfx(k === 'spark' ? 'light' : k === 'mend' ? 'good' : k === 'door' ? 'unlock' : k === 'echo' ? 'chime' : 'secret'); E.flash = 0.45; this.fx = { x: a.x * T + 16, y: a.y * T + 8, t: performance.now(), k: A.k }; this.run(a);
  },
  warm(n = MAX_GLOW) { const w = Wb.s; if (w.glow >= MAX_GLOW) return false; w.glow = Math.min(MAX_GLOW, w.glow + n); return true; },
  panel() {
    const w = Wb.s, here = this.acts().filter((q) => q.art && this.near(q, 2)), done = Object.keys(w.got).filter((k) => k.startsWith('m.')).length, all = Object.values(ACTS).reduce((a, l) => a + l.filter((q) => q.art).length, 0);
    const p = UI.panel('Field Arts', `<p class="lead">Glow ${'●'.repeat(w.glow)}${'○'.repeat(MAX_GLOW - w.glow)} &nbsp; ${here.length ? 'There is something here that would like some help.' : 'Look for a coloured glimmer, and stand next to it.'}</p><div class="qlist">${Object.entries(ARTS).map(([k, a]) => { const ok = this.known(k); return `<button class="sel row" data-k="${k}" ${ok ? '' : 'disabled'}>${ic(a.i)}<span>${ok ? `<i class="dot" style="background:${a.k}"></i>${a.n} <small class="sch">${a.school} · ${a.c} glow</small>` : `? <small class="sch">${a.school}</small>`}<small>${ok ? `${a.d} ${a.no}` : a.how}</small></span><em>${ok ? 'Use' : ''}</em></button>`; }).join('')}</div><p class="dim">Places helped: ${done}/${all}. Glow comes back when you sleep, and beside a lit lamp, a stove or a fire.</p>`, { name: 'arts' });
    p.body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => this.cast(b.dataset.k); });
  },
  craft() {
    const w = Wb.s, p = UI.panel('Workbench', '', { name: 'craft' }), draw = (f) => {
      p.body.innerHTML = `<p class="lead">${Object.keys(MATS).filter((k) => w.mats[k]).map((k) => `${MATS[k][0]} ×${w.mats[k]}`).join(' &nbsp; ') || 'You have nothing to work with yet. Look for green glints on the marsh, in the woods and up on the Ridge.'}</p><div class="qlist">${RECIPES.map((r) => { const ok = Object.entries(r.need).every(([k, n]) => (w.mats[k] || 0) >= n), own = r.charm && w.charms[r.id]; return `<button class="sel row" data-r="${r.id}" ${ok && !own ? '' : 'disabled'}>${ic(r.id === 'flare' ? 'torch' : r.id === 'salve' ? 'heart' : r.id === 'scarf' ? 'charm' : 'lantern')}<span>${r.n}<small>${r.d}</small><small class="tip">${Object.entries(r.need).map(([k, n]) => `${MATS[k][0]} ${Math.min(n, w.mats[k] || 0)}/${n}`).join(', ')}</small></span><em>${own ? 'Made' : ok ? 'Make' : ''}</em></button>`; }).join('')}</div>`;
      p.body.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { const r = RECIPES.find((q) => q.id === b.dataset.r); for (const k in r.need) w.mats[k] -= r.need[k]; if (r.charm) w.charms[r.id] = 1; else if (r.oil) w.oil += r.oil; else Eco.give(r.id, 1); AsteriaTime.advanceMinutes(20); AudioEngine.sfx('good'); Score.add(15, 'Made'); draw(`[data-r="${r.id}"]`); }; });
      const q = f && p.body.querySelector(f); if (q && !q.disabled) UI.focus(q, true); else UI.refocus();
    }; draw();
  },
  async pass(g) { const E = G.Engine, to = g.to === 'btw' ? [GATES[E.inst.id][3], GATES[E.inst.id][4] + 1] : [GATES[g.to][0], GATES[g.to][1] + 1]; AudioEngine.sfx('ward'); await E.goto(g.to, to[0], to[1], 'down'); },
  // Telescope: where shall we go?
  async expedition() { const w = Wb.s, L = [['The High Dark', ['sky', 20, 57, 'up'], 'Up the light. You know the way.'], ['The Glass Garden', ['glass', 24, 36, 'up'], 'A long way off. Somebody waved.']]; const i = await UI.confirm(`<b>Where shall we go?</b><br>${L.map((q) => `${q[0]}: ${q[2]}`).join('<br>')}<br><small>There is a standing door at the other end, and you can come home whenever you like.</small>`, [...L.map((q) => q[0]), 'Stay here']); if (i > 1) return false; w.got.trip = 1; return G.Engine.stage({ go: L[i][1] }); },
  actors(see) {
    const o = [], P = G.Engine.P; for (const a of this.acts()) { const d = Math.abs(a.x - P.x) + Math.abs(a.y - P.y); if (a.art ? this.known(a.art) && d < 7 : true) if (see(a.x * T, a.y * T)) o.push({ fld: 'act', a, x: a.x * T, y: a.y * T - 7 }); }
    for (const n of this.nodes) if (see(n.x * T, n.y * T)) o.push({ fld: 'node', a: n, x: n.x * T, y: n.y * T - 6 }); for (const g of this.gate() || []) if (see(g.x * T, g.y * T)) o.push({ fld: 'gate', a: g, x: g.x * T, y: g.y * T }); return o;
  },
  draw(c, o, x, y, ms) {
    if (o.fld === 'gate') { // a standing door with nothing behind it but somewhere else
      const t = ms / 1000; c.fillStyle = 'rgba(4,3,14,.4)'; c.beginPath(); c.ellipse(x + 16, y + 30, 16, 4, 0, 0, 7); c.fill(); c.fillStyle = '#3a2f5a'; c.fillRect(x - 1, y - 32, 34, 62); c.fillStyle = '#c9b0ff'; c.fillRect(x, y - 31, 32, 2); c.fillRect(x, y - 31, 2, 60); c.fillRect(x + 30, y - 31, 2, 60); const g = c.createLinearGradient(0, y - 28, 0, y + 28); g.addColorStop(0, '#1a1440'); g.addColorStop(1, '#5a4aa0'); c.fillStyle = g; c.fillRect(x + 3, y - 28, 26, 57);
      for (let i = 0; i < 9; i++) { const p = (t * 0.35 + i / 9) % 1; c.fillStyle = `rgba(230,215,255,${0.8 * Math.sin(p * 3.14)})`; c.fillRect(x + 5 + ((i * 37) % 22), Math.round(y + 26 - p * 52), 2, 2); }
      if (G.Engine.inst.id === 'btw') { c.font = "10px 'Asteria Pixel', monospace"; c.textAlign = 'center'; c.fillStyle = '#0c0a1c'; c.fillText(o.a.n, x + 17, y - 37); c.fillStyle = '#efe6ff'; c.fillText(o.a.n, x + 16, y - 38); c.textAlign = 'left'; } return; }
    const k = o.fld === 'node' ? '#a5f0a0' : o.a.art ? ARTS[o.a.art].k : '#ffe9a0', q = 0.5 + 0.5 * Math.sin(ms / 260 + o.a.x * 2); c.globalAlpha = 0.35 + q * 0.6; c.fillStyle = k; if (o.fld === 'act' && o.a.art) { for (let i = 0; i < 5; i++) { const a = ms / 700 + i * 1.257; c.fillRect(Math.round(x + 15 + Math.cos(a) * 10), Math.round(y + 24 + Math.sin(a) * 5 - q * 3), 2, 2); } c.fillRect(x + 14, y + 22, 4, 4); } else for (const [i, j] of [[0, 0], [-5, 3], [6, -2], [2, 6]]) c.fillRect(x + 15 + i, y + 24 + j, 2, 2); c.globalAlpha = 1;
  },
  drawFx(c, cx, cy, ms) { const f = this.fx; if (!f) return; const p = (performance.now() - f.t) / 900; if (p > 1) { this.fx = null; return; } c.save(); c.globalAlpha = 1 - p; c.strokeStyle = f.k; c.lineWidth = 2; for (const r of [1, 0.6]) { c.beginPath(); c.ellipse(f.x - cx, f.y - cy, p * 60 * r, p * 34 * r, 0, 0, 7); c.stroke(); } c.restore(); },
};
