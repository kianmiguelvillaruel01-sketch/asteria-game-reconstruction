// Does every line fit its box? Renders all campaign, side-case, hangout and resident text at desktop and phone sizes.
import { open } from '../qa/lib.mjs';
for (const o of [{ w: 1280, h: 720 }, { phone: 1 }, { w: 640, h: 360 }]) {
  const { p, G, wait, errors, done } = await open(o);
  await p.click('[data-a="new"]'); await wait(250); await p.click('.begin'); await wait(400); if (await p.locator('.film-skip').isVisible().catch(() => false)) await p.click('.film-skip'); await wait(900);
  for (let i = 0; i < 150 && await G(() => __asteria.Engine.busy || !!__asteria.UI.top()); i++) { await G(() => { const t = __asteria.UI.top(); if (t && t.name === 'msg') __asteria.Msg.act('a'); }); await wait(60); }
  const r = await G(async () => {
    const g = __asteria, bad = []; let n = 0, tall = 0; const lines = [];
    const walk = (s) => { for (const l of s || []) { if (typeof l === 'string') lines.push(l); else if (l.c) l.c.forEach((c) => { lines.push('me.n ' + c[0]); walk(c[2]); }); else if (l.if) { walk(l.then); walk(l.else); } } };
    for (const st of g.STEPS) { walk(st.s); (st.leads || []).forEach((l) => walk(l.s)); }
    g.CASES.forEach((c) => c.steps.forEach((s) => walk(s.s))); Object.values(g.HANGOUTS).forEach((L) => L.forEach(walk));
    g.NPCS.forEach((q) => { for (const k in q.lines) q.lines[k].forEach((l) => lines.push(l[0] === '-' ? l : `${q.id}.${l}`)); lines.push('- ' + (q.secret || '')); });
    g.MAP_IDS.forEach((id) => g.mapDef(id).notes.forEach((x) => lines.push('- ' + x.text)));
    while (g.UI.top()) g.UI.close(); g.Msg.show(); const node = g.Msg.node, box = node.querySelector('.txt'), msg = node.querySelector('.msg'), face = node.querySelector('.face'), name = node.querySelector('.name');
    for (const l of lines) { const m = /^(-|\w+)(?:\.(\w))? ([\s\S]*)$/.exec(l); if (!m) { bad.push('unparsed: ' + l.slice(0, 60)); continue; } const who = m[1] !== '-'; if (who && m[1] !== 'me' && !g.NPC[m[1]]) { bad.push('unknown speaker ' + m[1]); continue; } msg.classList.toggle('narr', !who); msg.classList.toggle('me', m[1] === 'me'); face.hidden = name.hidden = !who; if (!n) await new Promise((q) => setTimeout(q, 400)); g.Msg.render(box, m[3]); n++; const b = msg.getBoundingClientRect(), t = box.getBoundingClientRect(); tall = Math.max(tall, b.height); if (!b.height || b.height > innerHeight * 0.42 || t.bottom > b.bottom + 1) bad.push(`${Math.round(b.height)}px of ${innerHeight} ${m[3].length}ch ${m[1]}: ${m[3].slice(0, 60)}`); }
    g.Msg.hide(); return { n, bad, tall: Math.round(tall) };
  });
  console.log(`${r.bad.length ? 'FAIL' : 'PASS'}  ${o.phone ? 'phone 800x360' : o.w + 'x' + o.h}: ${r.n} lines, ${r.bad.length} do not fit, tallest box ${r.tall}px`); console.log(r.bad.slice(0, 12).join('\n')); await done();
}
