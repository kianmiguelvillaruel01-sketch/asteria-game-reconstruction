// The reporter's notebook: clues, open leads and conclusions, plus the deduction panel and the wall register.
import { G, esc } from '../core/context.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Score } from '../gameplay/score_levels.js';
import { UI, el } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { NPC } from '../narrative/npc_roster.js';
import { Story } from '../narrative/story_chapters.js';
import { mapDef } from '../world/map_data.js';
import { CLUES, CLUE_IDS, DEDUCTIONS, Notebook } from './evidence.js';

const KIND = { school: 'Asteria School', record: 'Paper and records', town: 'What the town says', witness: 'Witnesses' };

export const NotebookUI = {
  open(tab = 'leads') {
    const nb = Notebook.nb(), p = UI.panel('Notebook', '', { name: 'notebook', cls: 'nbk' });
    const draw = (t) => {
      const E = G.Engine, objs = E.objectives(), cur = E.objective(), fresh = nb.clues.filter((c) => !nb.seen.includes(c)).length;
      const tabs = [['leads', 'Leads'], ['clues', `Clues ${nb.clues.length}/${CLUE_IDS.length}${fresh ? ' •' : ''}`], ['page2', 'Page two']];
      let h = `<div class="chips">${tabs.map(([k, n]) => `<button class="sel chip ${k === t ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>`;
      if (t === 'leads') {
        h += `<p class="lead">${esc(Story.text(G.s))}</p><div class="qlist">${objs.map((o) => `<button class="sel row" data-k="${o.key}">${ic(o === cur || o.key === (cur && cur.key) ? 'quest' : o.side ? 'moon' : 'paper')}<span>${esc(o.label)}<small>${o.side ? 'Side case · ' : ''}${esc(mapDef(o.map).name)}</small></span><em>${cur && o.key === cur.key ? 'Tracking' : 'Track'}</em></button>`).join('') || '<p class="dim">Nothing is waiting. That\'s allowed.</p>'}</div>`;
      } else if (t === 'clues') {
        h += nb.clues.length ? Object.keys(KIND).map((k) => { const L = nb.clues.filter((c) => CLUES[c].k === k); return L.length ? `<h4>${KIND[k]}</h4><div class="qlist">${L.map((c) => `<button class="sel row" data-c="${c}">${ic(nb.seen.includes(c) ? 'paper' : 'star')}<span>${esc(CLUES[c].t)}<small>${esc(CLUES[c].src)}</small></span></button>`).join('')}</div>` : ''; }).join('') : '<p class="dim">Write down what they said, who said it, and where. Nothing yet.</p>';
      } else {
        const D = Object.keys(DEDUCTIONS).filter((d) => Notebook.solved(d));
        h += `<p class="dim">Rule one: what you think it means goes on page two.</p>${D.map((d) => `<div class="p2"><b>${esc(DEDUCTIONS[d].t)}</b><p>${esc(DEDUCTIONS[d].out)}</p></div>`).join('') || '<p class="dim">Page two is blank.</p>'}`;
      }
      p.body.innerHTML = h;
      p.body.querySelectorAll('[data-t]').forEach((b) => { b.onclick = () => { draw(b.dataset.t); UI.focus(p.body.querySelector('.chip.on'), true); }; });
      p.body.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { nb.track = b.dataset.k; E.placeNpcs(true); E.drawHud(true); draw('leads'); UI.focus(p.body.querySelector(`[data-k="${b.dataset.k}"]`), true); }; });
      p.body.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => this.clue(b.dataset.c, () => draw('clues')); });
    };
    draw(tab); UI.refocus();
  },
  clue(id, done) {
    const c = CLUES[id], nb = Notebook.nb(); if (!nb.seen.includes(id)) nb.seen.push(id);
    UI.panel(esc(c.t), `<p class="nbd">${esc(c.d)}</p><p class="dim">${esc(c.src)} · note ${c.n}</p>`, { name: 'clue', onClose: done });
  },
};

export const Deduce = {
  // Resolves true once the thought is finished, or false when the player wants to go and look again.
  run(id) {
    const D = DEDUCTIONS[id]; if (!D || Notebook.solved(id)) return Promise.resolve(true);
    return new Promise((res) => {
      let claim = -1, picks = [], said = '', done = false;
      const nb = Notebook.nb(), n = el(`<div class="scene dimmed"><section class="win panel big deduce" role="dialog" aria-label="${esc(D.t)}"><header><h2>${esc(D.t)}</h2><button class="sel x" data-sfx="cancel" aria-label="Come back to it">✕</button></header><div class="body scroll"></div></section></div>`);
      const body = n.querySelector('.body');
      const finish = (v) => { if (done) return; done = true; UI.close(ov); res(v); };
      const later = () => finish(false);
      const draw = (focus) => {
        const tries = (nb.ded[id] || {}).tries || 0, ready = claim >= 0 && picks.length === D.need, top = body.scrollTop;
        body.innerHTML = `<p class="lead">${esc(D.q)}</p>
          <h4>What I think</h4><div class="qlist">${D.claims.map((c, i) => `<button class="sel row ${claim === i ? 'on' : ''}" data-i="${i}" aria-pressed="${claim === i}">${ic(claim === i ? 'check' : 'paper')}<span>${esc(c[0])}</span></button>`).join('')}</div>
          <h4>Because (choose ${D.need})</h4><div class="qlist picks">${nb.clues.slice().reverse().map((c) => { const on = picks.includes(c), hint = tries >= 2 && D.sup.includes(c); return `<button class="sel row ${on ? 'on' : ''} ${hint ? 'hint' : ''}" data-c="${c}" aria-pressed="${on}">${ic(on ? 'check' : hint ? 'star' : 'paper')}<span>${esc(CLUES[c].t)}<small>${esc(CLUES[c].d)}</small></span></button>`; }).join('')}</div>
          <p class="said" role="status">${esc(said) || (tries >= 2 ? 'The starred notes are the ones that matter.' : '')}</p>
          <div class="opts"><button class="sel btn go" ${ready ? '' : 'disabled'}>That\'s it</button>${tries >= 3 ? '<button class="sel btn help">Talk it through</button>' : ''}<button class="sel btn later">Come back to it</button></div>`;
        body.scrollTop = top;
        body.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { claim = +b.dataset.i; said = ''; draw(`[data-i="${claim}"]`); }; });
        body.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { const c = b.dataset.c; picks = picks.includes(c) ? picks.filter((q) => q !== c) : picks.concat(c).slice(-D.need); said = ''; draw(`[data-c="${c}"]`); }; });
        body.querySelector('.go').onclick = () => {
          const r = Notebook.judge(id, claim, picks);
          if (r.ok) { if (r.first) Score.add(120, 'Clear thinking'); return end(r.why); }
          AudioEngine.sfx('bad'); said = r.why; draw('.go'); body.querySelector('.said').scrollIntoView({ block: 'center' });
        };
        const help = body.querySelector('.help'); if (help) help.onclick = () => end(Notebook.assist(id));
        body.querySelector('.later').onclick = later;
        if (focus) UI.focus(body.querySelector(focus), true); else UI.refocus();
      };
      const end = (why) => {
        AudioEngine.sfx('secret');
        body.innerHTML = `<p class="nbd out">${esc(why)}</p><div class="opts"><button class="sel btn ok">Write it on page two</button></div>`;
        body.scrollTop = 0; body.querySelector('.ok').onclick = () => finish(true); UI.focus(body.querySelector('.ok'), true); solved = true;
      };
      let solved = false;
      const ov = UI.open({ el: n, name: 'deduce', noMenu: true, onBack: () => (solved ? finish(true) : later()), onClose: () => { if (!done) { done = true; res(solved); } } });
      n.querySelector('.x').onclick = () => (solved ? finish(true) : later());
      draw();
    });
  },
};

// The register on the wall. Real text over the painting, so it is readable and can be translated.
const ROWS = [['T. Mazur', 1], ['Ama Osei', 1], ['M. Voss', 1], ['Pilar', 1], ['Nico Duarte', 1], ['Stefan H.', 0, 'gone for help. back in 10 min.'], ['and one', 1]];
export function wallRegister() {
  return new Promise((res) => {
    const n = el(`<div class="wallreg" role="img" aria-label="A register in a child's handwriting. Everybody is present."><div class="chalk"><h3>REGISTER</h3><small>Sat. 23 Nov. 1991</small>
      ${ROWS.map(([name, ok, note], i) => `<p style="animation-delay:${0.7 + i * 0.75}s"><b>${name}</b><span>${note || 'present'}</span><i>${ok ? '✓' : ''}</i></p>`).join('')}<h4 style="animation-delay:6.4s">ALL HERE</h4></div></div>`);
    const t0 = performance.now(); let gone = false;
    const done = () => { if (gone) return; gone = true; UI.close(ov); res(true); };
    const ov = UI.open({ el: n, name: 'wall', noMenu: true, onBack: () => {}, onAct: (a) => { if ((a === 'a' || a === 'b') && performance.now() - t0 > 2600) done(); return true; }, onClose: () => { if (!gone) { gone = true; res(true); } } });
    n.onclick = () => { if (performance.now() - t0 > 2600) done(); };
  });
}
export const whoIs = (id) => (NPC[id] ? NPC[id].name : id);
