// Plays the whole campaign through the real UI. Usage: node scripts/qa-wb/story.mjs <choice policy 0|1|2>
// Every beat: the target must exist, stand on open ground and be reachable on foot from the map's own doors.
// Quiet Hour and the gate encounter are stubbed here (see quiet.mjs for the real ones); everything else is real.
import { open } from '../qa/lib.mjs';
const pol = +(process.argv[2] || 0), { p, G, wait, shot, errors, done } = await open({ w: 1000, h: 560 });
await p.click('[data-a="new"]'); await wait(200); await p.click('.begin'); await wait(300);
if (await p.locator('.film-skip').isVisible().catch(() => false)) await p.click('.film-skip'); await wait(400);
await G((pol) => {
  const g = __asteria; g.Settings.textSpeed = 4; window.__log = []; window.__warn = []; const cw = console.warn; console.warn = (...a) => { __warn.push(a.map((x) => (x && x.stack) || String(x)).join(' ').slice(0, 500)); cw(...a); }; window.__choices = 0; window.__qh = [];
  g.Quiet.director.graceUntil = 1e15; g.Quiet.start = async (lv) => { __qh.push(lv); return { win: true }; };
  const seen = new Set(); window.__ov = seen;
  window.__drv = setInterval(() => {
    const t = g.UI.top(); if (!t) return; seen.add(t.name);
    const el = t.el, click = (s) => { const b = el.querySelector(s); if (b && !b.disabled) { b.click(); return true; } };
    if (t.name === 'msg') { if (g.Msg.choosing) { const r = [...el.querySelectorAll('.choices .row')]; __choices++; r[Math.min(pol, r.length - 1)].click(); } else g.Msg.act('a'); }
    else if (t.name === 'deduce') {
      if (click('.ok')) return; const id = window.__ded, D = window.__D[id]; if (!D) return;
      if (pol === 1 && !window['__w' + id]) { window['__w' + id] = 1; click(`[data-i="${(D.a + 1) % 3}"]`); const c = [...el.querySelectorAll('[data-c]')].slice(0, 2); c.forEach((x) => click(`[data-c="${x.dataset.c}"]`)); click('.go'); return; }
      if (!el.querySelector(`[data-i="${D.a}"].on`)) return void click(`[data-i="${D.a}"]`);
      const have = [...el.querySelectorAll('[data-c]')].map((x) => x.dataset.c).filter((c) => D.sup.includes(c)); const need = have.slice(0, D.need);
      if (need.length < D.need) { __log.push('DEDUCE ' + id + ' not provable with ' + have); clearInterval(__drv); return; }
      for (const c of need) if (!el.querySelector(`[data-c="${c}"].on`)) return void click(`[data-c="${c}"]`);
      click('.go');
    } else if (t.name === 'ward') { // play the gate for real: stand for heavy hits, repeat when there is light, breathe when low
      if (click('.ward-result:not([hidden]) .done') || click('.ward-result:not([hidden]) .retry')) { __qh.push('trial'); return; }
      const hit = +((el.querySelector('.ward-intent').textContent.match(/-(\d+)/) || [])[1] || 0), hp = +el.querySelector('.hp').textContent.match(/(\d+)\//)[1];
      if (hit >= 5) click('[data-spell="ward"]'); else if (hp < 6 && click('[data-spell="mend"]')) return; else if (!click('[data-spell="echo"]')) click('[data-spell="spark"]');
    } else if (t.name === 'puzzle') click('.s'); else if (t.name === 'ask') click('.btn'); else if (t.name === 'credits') click('.btn'); else if (t.name === 'wall') t.onAct('a'); else if (t.name === 'chapter') t.onAct('a');
    else if (t.onAct && t.name !== 'travel') { if (!click('.skip') && !click('.done') && !click('.ok')) { const b = [...el.querySelectorAll('button')].find((x) => /skip|continue|leave/i.test(x.textContent)); if (b) b.click(); else __log.push('stuck overlay ' + t.name), g.UI.close(t); } }
  }, 45);
}, pol);
// Track which deduction is on screen by wrapping the module.
await G(() => { const g = __asteria, D = g.Deduce, r = D.run.bind(D); window.__D = g.DEDUCTIONS; D.run = (id) => { window.__ded = id; return r(id); }; });
const until = async (ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await G(() => !__asteria.Engine.busy && !__asteria.UI.top())) return true; await wait(40); } return false; };
await until();
let n = 0, bad = 0; const chapters = [];
for (let guard = 0; guard < 160; guard++) {
  const r = await G(async () => {
    const g = __asteria, E = g.Engine; if (g.Story.finished(g.s)) return { end: 1 };
    const L = E.objectives().filter((o) => !o.side), o = L[0]; if (!o) return { bad: 'no objective at ' + g.s.f.main };
    const m = g.instanceOf(o.map), out = { m: g.s.f.main, key: o.key, map: o.map, who: o.npc || '@' + o.spot, label: o.label };
    // reachability from every open door on that map
    const W = m.w, start = m.doors.filter((d) => d.to).map((d) => { const a = g.arrivalOf(d.to, o.map); return [a.x, a.y]; }); if (!start.length) start.push([7 + m.ox, 7 + m.oy]);
    const seen = new Set(start.map(([x, y]) => y * W + x)), q = start.slice();
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * W + X; if (X < 0 || Y < 0 || X >= m.w || Y >= m.h || seen.has(k) || m.solid[k]) continue; seen.add(k); q.push([X, Y]); } }
    if (o.spot) { const s = m.spots[o.spot]; if (!s) out.bad = 'missing spot ' + o.spot; else if (m.solid[s[1] * W + s[0]]) out.bad = 'spot is solid ' + s; else if (!seen.has(s[1] * W + s[0])) out.bad = 'spot unreachable ' + s; }
    else { const x = o.pos[0] + m.ox, y = o.pos[1] + m.oy; let ok = 0; for (let d = 1; d <= 2; d++) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) if (seen.has((y + b) * W + x + a)) ok = 1; if (!ok) out.bad = `npc ${o.npc} unreachable at ${x},${y}`; }
    // stand next to the target for real, then act
    const a = o.spot ? (m.spots[o.spot] || [2, 2]) : [o.pos[0] + m.ox, o.pos[1] + m.oy + 1];
    if (E.inst.id !== o.map || 1) E.load(o.map, a[0], a[1], 'up');
    if (o.npc && !E.npcs.find((n) => n.id === o.npc)) out.bad = 'npc not on map: ' + o.npc;
    E.runStep(E.objectives().find((x) => x.key === o.key));
    return out;
  });
  if (r.end) break; if (r.bad) { bad++; console.log('BAD', JSON.stringify(r)); }
  n++; if (!(await until())) { console.log('STUCK at', JSON.stringify(r), await G(() => JSON.stringify({ top: (__asteria.UI.top() || {}).name, busy: __asteria.Engine.busy, log: __log.slice(-3) }))); await shot('stuck' + pol); break; }
  const after = await G(() => ({ m: __asteria.s.f.main, log: __log.splice(0) })); if (after.log.length) console.log('LOG', r.key, after.log.join(' | '));
  if (after.m === r.m && r.key === 'main') { console.log('NO ADVANCE', JSON.stringify(r)); break; }
}
const f = await G(() => { const g = __asteria; return { main: g.s.f.main, ch: g.s.log.length, clues: g.s.nb.clues.length, ded: Object.keys(g.s.nb.ded).length, flags: Object.keys(g.s.f).filter((k) => g.s.f[k]).join(','), qh: __qh, choices: __choices, items: Object.keys(g.s.key).join(','), day: g.AsteriaTime.day, season: g.AsteriaTime.season, struck: g.s.f.struck, sec: Object.keys(g.s.sec).join(','), ov: [...__ov].join(','), name: g.NPC.grange.name }; });
console.log(`policy ${pol}: beats run ${n}, bad ${bad}`, JSON.stringify(f));
// Save, reload, and confirm that the finished state survives.
const rl = await G(async () => { clearInterval(__drv); const g = __asteria, E = g.Engine, z = (ms) => new Promise((q) => setTimeout(q, ms)), k = JSON.stringify([g.s.nb, g.s.f]), out = { ok: 0, bad: [] };
  for (let i = 0; i < 6; i++) { E.autosave(); E.toTitle(); await z(40 + i * 90); const pre = { busy: E.busy, loading: E.loading, mode: g.mode, top: (g.UI.top() || {}).name }; const r = await E.loadGame('auto'); if (g.s && JSON.stringify([g.s.nb, g.s.f]) === k) out.ok++; else { out.bad.push({ i, r, pre, s: !!g.s, mode: g.mode, top: (g.UI.top() || {}).name, warn: window.__warn }); if (!g.s) break; } await z(150); }
  out.legacy = Object.keys(localStorage).filter((q) => /^asteria\.(?!wb\.)/.test(q)); return out; });
console.log('reload', JSON.stringify(rl)); await shot('end' + pol); await done();
