// Slow-phone reload: 6x CPU throttle, touch screen, ten save/title/continue rounds at different story points.
import { open } from '../qa/lib.mjs';
const { p, G, wait, shot, errors, done } = await open({ phone: 1 });
const cdp = await p.context().newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });
await p.tap('[data-a="new"]'); await wait(500); await p.tap('.begin'); await wait(900); if (await p.locator('.film-skip').isVisible().catch(() => false)) await p.tap('.film-skip');
for (let i = 0; i < 120 && await G(() => __asteria.Engine.busy || !!__asteria.UI.top()); i++) { await G(() => { const t = __asteria.UI.top(); if (t && t.name === 'msg') __asteria.Msg.act('a'); }); await wait(60); }
let ok = 0; const bad = [];
for (const [m, map, x, y] of [[20, 'hm2', 8, 10], [41, 'lane', 30, 18], [62, 'main', 16, 10], [103, 'cam', 23, 26], [122, 'hrb', 30, 12], [146, 'mni', 10, 12], [184, 'nl91', 9, 11], [201, 'sew', 20, 14], [222, 'cam', 23, 28], [260, 'grot', 9, 9]]) {
  const r = await G(async ([m, map, x, y]) => { const g = __asteria, E = g.Engine; g.s.f.main = m; E.load(map, x, y, 'up'); E.autosave(); const at = [E.inst.id, E.P.x, E.P.y].join(); E.toTitle(); await new Promise((q) => setTimeout(q, 60)); const t0 = performance.now(); const pr = E.loadGame('auto'); const r = await Promise.race([pr, new Promise((q) => setTimeout(() => q('timeout'), 15000))]); const top = g.UI.top(); return { r, ms: Math.round(performance.now() - t0), same: g.s && [E.inst.id, E.P.x, E.P.y].join() === at, top: top && (top.name + ': ' + top.el.textContent.slice(0, 80)), log: g.s ? '' : JSON.stringify(localStorage.getItem('asteria.wb.errors.v1')) }; }, [m, map, x, y]);
  if (r.same && r.r !== false && r.r !== 'timeout') ok++; else bad.push(map + ' ' + JSON.stringify(r)); console.log(map, r.ms + 'ms');
}
console.log(`${ok === 10 ? 'PASS' : 'FAIL'}  save, title, Continue on a 6x slower CPU: ${ok}/10`, bad.join(' | ').slice(0, 900)); await done();
