// Classic message window: face graphic, name box, typewriter text, choice list. Runs the story script DSL.
import { G, wait } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { NPC } from '../narrative/npc_roster.js';
import { portraitFor } from '../world/art_portraits.js';
import { speak } from '../narrative/npc_roster.js';
import { UI, el } from './ui_kit.js';
import { Scene } from '../core/scene.js';

const CPS = [0, 28, 52, 95, 9999];
export const Msg = {
  ov: null, choosing: false, typing: false, next: null,
  show() {
    if (this.ov && UI.stack.includes(this.ov)) return;
    this.choosing = false; this.typing = false; this.next = null;
    this.node = el('<div class="msgwrap"><div class="choices win" hidden></div><div class="msg win"><canvas class="face" width="288" height="288"></canvas><div class="name win"></div><div class="txt"></div><i class="cursor"></i></div></div>');
    this.node.addEventListener('pointerdown', (e) => { if (!e.target.closest('.choices')) { e.preventDefault(); this.act('a'); } });
    this.ov = UI.open({ el: this.node, name: 'msg', onAct: (a) => this.act(a), onBack: () => {}, noMenu: true });
    Scene.own('msg', 'dialogue', () => { try { this.hide(); } catch { /* already gone */ } });
  },
  hide() { if (this.ov) { UI.close(this.ov); this.ov = null; } Scene.owners.delete('msg'); },
  act(a) {
    if (this.choosing) return a === 'b' || a === 'menu';
    if (a === 'a' || a === 'b') { if (this.typing) this.fin = true; else if (this.next) { const n = this.next; this.next = null; AudioEngine.sfx('cursor'); n(); } }
    return true;
  },
  // "word" in *asterisks* is highlighted, {n} becomes the player's name.
  render(box, text) { box.textContent = ''; let em = false; const out = []; for (const w of text.replaceAll('{n}', G.s ? G.s.name : '').split(/(\*)/)) { if (w === '*') { em = !em; continue; } for (const word of w.split(/( )/)) { if (!word) continue; const g = document.createElement('span'); g.className = 'w'; for (const ch of word) { const s = document.createElement('span'); s.textContent = ch; s.className = em ? 'c em' : 'c'; g.appendChild(s); out.push(s); } box.appendChild(g); } } return out; },
  async say(who, ex, text) {
    if (!G.s) return; // the scene was cancelled while a script was still running
    this.show();
    const n = this.node, box = n.querySelector('.txt'), face = n.querySelector('.face'), name = n.querySelector('.name'), msg = n.querySelector('.msg'), me = who === 'me', p = me ? G.s : NPC[who];
    msg.classList.toggle('narr', !p); msg.classList.toggle('me', me); msg.classList.remove('wait'); face.hidden = !p; name.hidden = !p;
    if (p) { const c = face.getContext('2d'); c.clearRect(0, 0, 288, 288); if (me) { c.save(); c.translate(288, 0); c.scale(-1, 1); } c.drawImage(portraitFor(who, p.look, ex), 0, 0, 288, 288); if (me) c.restore(); name.textContent = p.name; if (G.Engine && G.Engine.speaking) G.Engine.speaking(who, ex); }
    const L = this.render(box, who && who !== 'me' ? speak(who, text) : text), cps = CPS[Settings.textSpeed] || 52; this.typing = true; this.fin = false; let i = 0, t0 = performance.now(), last = 0;
    while (i < L.length) { await new Promise((r) => requestAnimationFrame(r)); const k = this.fin || Input.down('run') ? L.length : Math.min(L.length, Math.floor(((performance.now() - t0) / 1000) * cps) + 1); for (; i < k; i++) L[i].classList.add('on'); if (!this.fin && performance.now() - last > 62) { last = performance.now(); AudioEngine.sfx('text'); } if (!this.ov) return; }
    this.typing = false; msg.classList.add('wait');
    if (Input.down('run')) { await wait(90); return; } // hold RUN to fast-forward
    await new Promise((r) => { this.next = r; });
  },
  choose(opts) {
    this.show(); const b = this.node.querySelector('.choices'); b.hidden = false; this.choosing = true;
    return new Promise((res) => { b.innerHTML = opts.map((o, i) => `<button class="sel row" data-i="${i}">${o.replaceAll('{n}', G.s ? G.s.name : '')}</button>`).join(''); b.querySelectorAll('.row').forEach((r) => { r.onclick = () => { this.choosing = false; b.hidden = true; res(+r.dataset.i); }; }); const c = UI.cur(this.ov); if (c) c.classList.remove('cur'); UI.focus(b.querySelector('.row'), true); });
  },
  async run(script, stage) {
    for (const l of script) {
      if (typeof l === 'string') { const m = /^(-|\w+)(?:\.(\w))? ([\s\S]*)$/.exec(l); await this.say(m[1] === '-' ? '' : m[1], m[2] || 'n', m[3]); }
      else if (l.if) { if (await this.run((G.s && l.if(G.s.f) ? l.then : l.else) || [], stage) === false) return false; }
      else if (l.c) { const i = await this.choose(l.c.map((c) => c[0])), c = l.c[i]; for (const k in c[1]) G.Engine.bond(k, c[1][k]); await this.say('me', 'n', c[0]); if (await this.run(c[2], stage) === false) return false; }
      // A retreated encounter must not grant the following rewards or advance the objective.
      else if (stage && await stage(l) === false) return false;
    }
  },
  // Short one-off scene with no story bookkeeping.
  async quick(...lines) { await this.run(lines); this.hide(); },
};
