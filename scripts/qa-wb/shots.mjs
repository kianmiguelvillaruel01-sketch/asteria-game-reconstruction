// Screens a person would judge: title, film, story scenes, notebook, deduction, wall, Count, computer. arg: phone
import { open } from '../qa/lib.mjs';
const ph = process.argv[2] === 'phone', T = ph ? 'ph-' : 'dt-', { p, G, wait, shot, errors, done } = await open(ph ? { phone: 1 } : { w: 1280, h: 720 });
await wait(900); await shot(T + 'title');
await G(() => document.querySelector('[data-a="opening"]').click()); await wait(700);
for (const [t, n] of [[5.9, 'film2'], [12.6, 'film4'], [21.9, 'film7'], [26.2, 'film8']]) { await G((t) => { const b = document.querySelector('.film-controls input'); b.value = t; b.oninput(); }, t); await wait(260); if (!ph || n === 'film8') await shot(T + n); }
await p.click('.film-skip'); await wait(300);
await p.click('[data-a="new"]'); await wait(250); await p.click('.begin'); await wait(500); if (await p.locator('.film-skip').isVisible().catch(() => false)) await p.click('.film-skip'); await wait(900);
for (let i = 0; i < 40 && await G(() => !!__asteria.UI.top() || __asteria.Engine.busy); i++) { await G(() => { const t = __asteria.UI.top(); if (t && t.name === 'msg') __asteria.Msg.act('a'); }); await wait(80); }
const jump = async (m, map, x, y) => { await G(([m, map, x, y]) => { const g = __asteria; g.UI.closeAll(); g.Engine.busy = false; g.s.f.main = m; g.s.f.nb = 1; g.s.key.phone = 1; g.Quiet.director.graceUntil = 1e15; g.Settings.textSpeed = 4; if (map) g.Engine.load(map, x, y, 'up'); g.Engine.drawHud(); }, [m, map, x, y]); await wait(500); };
await jump(20, 'hm2', 14, 8); await shot(T + 'home');
await G(() => { __asteria.Engine.runStep(__asteria.Engine.objectives()[0]); }); await wait(1500); await G(() => __asteria.Msg.act('a')); await wait(500); await shot(T + 'supper');
await jump(41, 'stn', 31, 18); await G(() => ['roll', 'andone', 'card6', 'book', 'bus', 'score', 'loaf', 'chess'].forEach((c) => __asteria.Notebook.add(c))); await G(() => __asteria.Engine.drawHud()); await wait(300); await shot(T + 'leads');
await G(() => __asteria.NotebookUI.open('leads')); await wait(250); await shot(T + 'notebook'); await G(() => { __asteria.UI.closeAll(); __asteria.NotebookUI.open('clues'); }); await wait(250); await shot(T + 'clues');
await G(() => { __asteria.UI.closeAll(); __asteria.Deduce.run('d1'); }); await wait(300); await G(() => document.querySelector('.deduce [data-i="2"]').click()); await G(() => [...document.querySelectorAll('.deduce [data-c]')].slice(0, 2).forEach((b) => document.querySelector(`.deduce [data-c="${b.dataset.c}"]`).click())); await G(() => document.querySelector('.deduce .go').click()); await wait(400); await shot(T + 'deduce'); await G(() => __asteria.UI.closeAll());
await jump(120, 'arc', 9, 9); await G(() => { __asteria.Computer.open('archive'); __asteria.Computer.launch('browser'); __asteria.Computer.visit('board'); }); await wait(300); await shot(T + 'board'); await G(() => __asteria.UI.closeAll());
await jump(204, 'grot', 9, 6); await G(() => { __asteria.s.sec.grot = 1; __asteria.Engine.rebuild(); __asteria.UI.cg(document.querySelector('x') || null); }); await wait(300); await shot(T + 'grot');
await G(() => { __asteria.Engine.runStep(__asteria.Engine.objectives()[0]); }); for (let i = 0; i < 30; i++) { if (await G(() => (__asteria.UI.top() || {}).name === 'wall')) break; await G(() => __asteria.Msg.act('a')); await wait(160); } await wait(7600); await shot(T + 'wall'); await G(() => __asteria.UI.closeAll()); await wait(200);
await G(() => __asteria.UI.cg(null)); await jump(222, 'cam', 23, 29); await G(() => __asteria.AsteriaTime.advanceTo(19, 0)); await wait(900); await shot(T + 'count-crowd');
await jump(184, 'nl91', 9, 11); await wait(400); await shot(T + 'loft91');
await jump(203, 'sew', 34, 6); await G(() => { __asteria.WardTrials_run; }); await shot(T + 'gate');
await G(() => { __asteria.UI.closeAll(); __asteria.Puzzles.run('belfry', { story: true }); }); await wait(300); await shot(T + 'knock');
await done();
