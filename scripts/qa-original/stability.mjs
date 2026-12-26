// M1: stability regression for the preserved v17 build. Usage: GAME_URL=file:///... node scripts/qa-wb/m1-legacy.mjs
import { open } from '../qa/lib.mjs';
const { G, wait, play, errors, done } = await open();
await play(30);
await G(() => { __asteria.Quiet.director.graceUntil = 1e15; });
const path = ['lane', 'hm2', 'lane', 'bk1', 'lane', 'cam', 'main', 'lib', 'main', 'cam', 'gym', 'cam', 'lane', 'hrb', 'lane', 'riv', 'gl', 'gli', 'gl', 'riv', 'lane', 'old', 'arc', 'old'];
let ok = 0, out = 0;
for (let i = 0; i < path.length; i++) {
  if (i === 6 || i === 14) await G((w) => __asteria.Weather.set(w, 600), i === 6 ? 'rain' : 'storm');
  const r = await G(async (to) => {
    const g = __asteria, E = g.Engine, a = g.arrivalOf(E.inst.id, to); await E.goto(to, a.x, a.y, a.dir);
    await new Promise((q) => setTimeout(q, 60));
    const c = E.cv, x = c.getContext('2d') || c.getContext('webgl'); let lit = -1;
    try { const t = document.createElement('canvas'); t.width = 40; t.height = 24; const y = t.getContext('2d'); y.drawImage(c, 0, 0, 40, 24); const d = y.getImageData(0, 0, 40, 24).data; lit = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 36) lit++; } catch { /* tainted */ }
    return { id: E.inst.id, fade: E.fade, busy: E.busy, out: E.inst.outdoor, lit, cars: E.inst.outdoor ? 0 : g.Traffic.actors(0, 9999).length };
  }, path[i]);
  const good = r.id === path[i] && r.fade === 0 && !r.busy && r.lit > 200 && r.cars === 0; if (good) { ok++; if (r.out) out++; } else console.log('BAD', path[i], JSON.stringify(r));
}
console.log(`transfers ${ok}/${path.length}, outdoors ${out}`);
// Save, return to title, reload the same slot.
const sv = await G(async () => { const g = __asteria, E = g.Engine; const at = { m: E.inst.id, x: E.P.x, y: E.P.y }; E.autosave(); E.toTitle(); await new Promise((q) => setTimeout(q, 400)); await E.loadGame('auto'); return { at, now: { m: E.inst.id, x: E.P.x, y: E.P.y } }; });
console.log('save/reload', JSON.stringify(sv.at) === JSON.stringify(sv.now) ? 'OK' : 'BAD ' + JSON.stringify(sv));
// Quiet Hour cancel race: leave to the title while the level is still fading in.
const race = await G(async () => {
  const g = __asteria, E = g.Engine, bad = [];
  for (const ms of [30, 140, 260, 420, 700, 1100]) {
    g.Quiet.start(1, {}); await new Promise((q) => setTimeout(q, ms));
    try { E.toTitle(); } catch (e) { bad.push(ms + ':' + e.message); }
    await new Promise((q) => setTimeout(q, 1900));
    if (g.mode !== 'title' || g.Quiet.on) bad.push(`${ms}ms mode=${g.mode} on=${g.Quiet.on}`);
    await E.loadGame('auto'); await new Promise((q) => setTimeout(q, 250));
    if (g.mode !== 'play' || E.busy) bad.push(`${ms}ms after load mode=${g.mode} busy=${E.busy}`);
  }
  return bad;
});
console.log('quiet cancel race:', race.length ? 'BAD ' + race.join(' | ') : 'OK 6/6');
await wait(200); await done();
