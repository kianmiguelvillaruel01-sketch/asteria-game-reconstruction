// 1. At every beat, can you get there? Walks the door graph with the locks as they stand at that moment, starting from home, on foot or by bus.
// 2. Do the puzzles accept their real solutions, through their real buttons?
import { open } from '../qa/lib.mjs';
const { p, G, wait, errors, done } = await open({ w: 1000, h: 560 }); let fail = 0;
const say = (n, ok, x = '') => { if (!ok) fail++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${x ? '  ' + x : ''}`); };
await p.click('[data-a="new"]'); await wait(200); await p.click('.begin'); await wait(400); if (await p.locator('.film-skip').isVisible().catch(() => false)) await p.click('.film-skip'); await wait(700);
for (let i = 0; i < 80 && await G(() => __asteria.Engine.busy || !!__asteria.UI.top()); i++) { await G(() => { const t = __asteria.UI.top(); if (t && t.name === 'msg') __asteria.Msg.act('a'); }); await wait(60); }
const r = await G(() => {
  const g = __asteria, bad = [], sec = {}, stops = [...new Set(g.LINES.flatMap((l) => l.stops.map((q) => q[1])))]; let n = 0, bus = 0;
  const reach = (s, foot) => { const seen = new Set(['hm2']), q = ['hm2']; while (q.length) { const id = q.pop(), m = g.mapDef(id), nx = m.doors.filter((d) => d.to && (!d.if || d.if(s)) && !(d.lock && d.lock(s))).map((d) => d.to); if (!foot && m.props.some((x) => x.n === 'busstop')) nx.push(...stops); nx.forEach((t) => { if (!seen.has(t)) { seen.add(t); q.push(t); } }); } return seen; };
  const walk = (L) => { for (const l of L || []) if (typeof l === 'object') { if (l.sec) sec[l.sec] = 1; if (l.c) l.c.forEach((c) => walk(c[2])); walk(l.then); walk(l.else); } };
  for (const st of g.STEPS) { const s = { ...g.s, f: { ...g.s.f, main: st.m }, sec: { ...sec } }, all = reach(s), foot = reach(s, 1); for (const t of st.leads || (st.at ? [st] : [])) { if (st.past) continue; n++; if (!all.has(t.at[0])) bad.push(`${st.m} ${t.at[0]}`); else if (!foot.has(t.at[0])) bus++; } walk(st.s); (st.leads || []).forEach((l) => walk(l.s)); }
  for (const c of g.CASES) { const s = { ...g.s, f: { ...g.s.f, main: c.gate }, sec: { ...sec, tok: c.gate >= 80 ? 1 : 0 } }, all = reach(s); c.steps.forEach((t) => { n++; if (!all.has(t.at[0])) bad.push(`case ${c.id} ${t.at[0]}`); }); }
  return { n, bus, bad };
}); say(`${r.n} story and side-case destinations can be reached from home at the moment they are asked for (${r.bus} need the bus)`, !r.bad.length, r.bad.join('; '));
const pz = await G(async () => {
  const g = __asteria, z = (ms) => new Promise((q) => setTimeout(q, ms)), out = {};
  const run = async (id, f) => { let res = 'open'; g.Puzzles.st.solved = {}; g.Puzzles.run(id, { story: true }).then((v) => { res = v; }); await z(120); const el = g.UI.top().el, $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)]; await f($, $$, el); await z(700); const solved = !!$('.solved'), label = solved && $('.solved').textContent; if ($('.s')) $('.s').click(); await z(120); out[id] = solved && res === true && !/undefined/.test(label) ? 'ok' : `solved=${solved} res=${res} ${label}`; };
  await run('lantern', async ($) => { for (const n of ['Crane', 'Fox', 'Owl', 'Cat']) { $(`[data-n="${n}"]`).click(); await z(40); } });
  await run('locker', async ($, $$) => { [1, 9, 9, 1].forEach((v, i) => { for (let k = 0; k < v; k++) $(`[data-i="${i}"][data-d="1"]`).click(); }); $('.try').click(); });
  await run('fuse', async ($) => { $('.lever[data-i="0"]').click(); $('.lever[data-i="2"]').click(); });
  await run('belfry', async ($) => { $('[data-k="1"]').click(); $('[data-k="0"]').click(); for (let i = 0; i < 5; i++) $('[data-k="1"]').click(); $('[data-k="0"]').click(); });
  await run('candle', async ($) => { [0, 2, 6, 8, 4].forEach((i) => $(`.cndl[data-i="${i}"]`).click()); });
  await run('mirror', async ($, $$, el) => { $('[data-i="0"]').click(); await z(60); $('[data-i="1"]').click(); await z(60); for (const c of 'NICO') { $(`[data-c="${c}"]`).click(); await z(30); } });
  return out;
}); say('all six puzzles accept their real solutions', Object.values(pz).every((v) => v === 'ok'), Object.entries(pz).filter(([, v]) => v !== 'ok').map((e) => e.join(': ')).join(' | '));
await done(); process.exit(fail ? 1 : 0);
