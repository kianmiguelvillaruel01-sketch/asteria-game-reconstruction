// Every map, at eleven points in the story: doors, arrivals, spots, notes, residents, foes, finds, magic, materials, standing doors, overlapping buildings.
import { open } from '../qa/lib.mjs';
const { p, G, wait, errors, done } = await open({ w: 1000, h: 560 }); await p.click('[data-a="new"]'); await wait(250); await p.click('.begin'); await wait(700); if (await p.locator('.film-skip').isVisible().catch(() => false)) await p.click('.film-skip'); await wait(400);
const r = await G(() => {
  const g = __asteria, bad = new Set(), warn = new Set(); let checks = 0; const LIT = ['r0', 'r1', 'r2', 'r3', 'r4', 's0', 's1', 's2', 's3'], hourWas = g.AsteriaTime.hours;
  for (const main of [0, 15, 30, 45, 51, 62, 73, 81, 87, 93, 100]) {
    g.s.f.main = main; g.s.sec = main >= 45 ? { r2m: 1, loft: 1, study: 1, grot: 1, tok: 1 } : {}; g.s.wb.lit = Object.fromEntries(LIT.map((k) => [k, 1])); g.s.f.sgar = 1; g.AsteriaTime.hours = 14;
    for (const id of g.MAP_IDS) {
      const m = g.instanceOf(id), W = m.w, ok = (x, y) => x >= 0 && y >= 0 && x < W && y < m.h && !m.solid[y * W + x], out = m.doors.filter((d) => d.to), seen = new Set(), q = [], say = (t) => bad.add(`${id}: ${t}`);
      if (!out.length && !g.GATES[id] && id !== 'btw') { say('no way out'); continue; }
      const starts = out.map((d) => { const a = g.arrivalOf(d.to, id); checks++; if (!g.MAP_IDS.includes(d.to)) say('door to nowhere ' + d.to); else { const back = g.arrivalOf(id, d.to), t = g.instanceOf(d.to), td = t.doors.find((z) => z.to === id); if (td && t.solid[back.y * t.w + back.x]) say(`arriving in ${d.to} inside something`); } return [a.x, a.y]; }); if (g.GATES[id] && !starts.length) starts.push([g.GATES[id][0], g.GATES[id][1] + 1]); if (id === 'btw') starts.push([21, 15]);
      starts.slice(0, 1).forEach(([x, y]) => { if (!ok(x, y)) say(`first arrival is solid ${x},${y}`); seen.add(y * W + x); q.push([x, y]); });
      while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Y = y + b, k = Y * W + X; if (ok(X, Y) && !seen.has(k)) { seen.add(k); q.push([X, Y]); } } }
      const at = (x, y) => seen.has(y * W + x), near = (x, y, r = 1) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.abs(a) + Math.abs(b) <= r && at(x + a, y + b)) return true; return false; };
      for (const d of out) { checks++; let any = false; for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) if (near(d.x + i, d.y + j)) any = true; if (!any && !(d.to === 'h88' && main < 81)) say(`door to ${d.to} can not be reached`); }
      for (const k in m.spots) { checks++; if (!near(...m.spots[k], 1) && !(k === 'stile' && main < 81)) say('spot ' + k); }
      m.notes.filter((n) => !n.if || n.if(g.s)).forEach((n) => { checks++; if (!near(n.x, n.y, 3)) say(`note ${n.x},${n.y}`); });
      (m.finds || []).forEach((f) => { checks++; if (!near(f[1], f[2])) say('find ' + f[0]); }); (m.foes || []).forEach((f) => { checks++; if (!at(f[1], f[2])) say('foe ' + f.join()); });
      (g.ACTS[id] || []).filter((a) => !a.if || a.if(g.s) || /tin/.test(a.id)).forEach((a) => { checks++; if (!near(a.x, a.y, a.art ? 2 : 1)) say('act ' + a.id); }); if (main >= 73) (g.NODES[id] || []).forEach((n) => { checks++; if (!near(n[1], n[2])) say('node ' + n.join()); }); if (g.GATES[id]) { checks++; if (!near(g.GATES[id][0], g.GATES[id][1] + 1, 0)) say('standing door'); }
      for (let i = 0; i < m.blds.length; i++) for (let j = i + 1; j < m.blds.length; j++) { const a = m.blds[i], b = m.blds[j]; if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) say('buildings overlap'); }
      for (const n of g.NPCS) for (let s = 0; s < 5; s++) { const t = n.sch[s]; if (!t || !t.startsWith(id + ' ') || (n.from && main < n.from)) continue; checks++; const [, x, y] = t.split(' '), f = [+x + m.ox, +y + m.oy]; if (!near(f[0], f[1], 2)) say(`${n.id} (slot ${s}) can not be reached at ${x},${y}`); }
    }
  }
  if (g.instanceOf('btw')) for (const k in g.GATES) { const m = g.instanceOf('btw'), [, , , x, y] = g.GATES[k]; checks++; if (m.solid[(y + 1) * m.w + x]) bad.add('btw: gate ' + k); }
  // Low tide and high tide: nobody can be shut in, whatever the clock does.
  for (const h of [3, 9]) { g.AsteriaTime.hours = h; const m = g.instanceOf('cove'), a = g.arrivalOf('bh', 'cove'); checks++; if (m.solid[a.y * m.w + a.x]) bad.add('cove: arrival under water'); }
  g.AsteriaTime.hours = hourWas; return { maps: g.MAP_IDS.length, checks, bad: [...bad] };
});
console.log(`${r.bad.length ? 'FAIL' : 'PASS'}  ${r.maps} maps, 11 story states, ${r.checks} checks, ${r.bad.length} problems`); console.log(r.bad.join('\n')); await done();
