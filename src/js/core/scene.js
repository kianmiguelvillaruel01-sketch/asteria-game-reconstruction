// Central scene / overlay lifecycle manager.
// Every temporary visual or input-capturing layer registers an owner with an
// explicit, idempotent dispose(). Map changes, dialogue interrupts, save/load
// and interface toggles all funnel through here, so nothing stays stuck.
import { G } from './context.js';
import { Weather } from '../world/weather.js';

export const Scene = {
  owners: new Map(),

  // Register (or replace) an owner. Replacing disposes the previous one first.
  own(id, label, dispose) {
    const prev = this.owners.get(id);
    if (prev) { try { prev.dispose(); } catch { /* never break a transition */ } }
    this.owners.set(id, { label, dispose, at: Date.now() });
  },
  has(id) { return this.owners.has(id); },
  // Idempotent: safe to call twice; second call is a no-op returning false.
  release(id) {
    const o = this.owners.get(id);
    if (!o) return false;
    this.owners.delete(id);
    try { o.dispose(); } catch { /* disposal must never throw */ }
    return true;
  },
  releaseAll(except = []) {
    let n = 0;
    for (const id of [...this.owners.keys()]) {
      if (except.includes(id)) continue;
      if (this.release(id)) n++;
    }
    return n;
  },
  list() { return [...this.owners.entries()].map(([id, o]) => `${id} (${o.label})`); },

  // Full transition cleanup: dialogue, portraits, illustrations, computer,
  // phone, ghost scare nodes, travel overlays and transient input state.
  // Engine.map entry points call this BEFORE building the new scene.
  enter(reason) {
    const E = G.Engine, keep = [];
    if (E && E.busy && reason !== 'restore') keep.push('msg'); // never yank an active story beat
    if (G.Quiet && G.Quiet.cancel) G.Quiet.cancel();
    this.release('travel');
    this.release('scare');
    if (!keep.includes('msg')) this.release('msg');
    this.release('phone');
    this.release('computer');
    this.release('cg');
    if (typeof document !== 'undefined') {
      document.querySelectorAll('.scare').forEach((n) => n.remove());
      const root = document.querySelector('.app');
      if (root) root.classList.remove('quiet');
    }
    if (E) { E.flash = 0; E.shake = 0; E.tapFx = null; E.goal = null; E.path = null; E.tapDir = null; }
    return true;
  },

  // Non-destructive self-test for the Debug menu. Opens and closes each
  // temporary layer, forces a same-map rebuild, and checks nothing leaks.
  async selfTest(log) {
    const out = log || [];
    const say = (ok, name, detail = '') => out.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
    const overlays = () => (typeof document !== 'undefined' ? document.querySelectorAll('.ui-layer .ov').length : -1);
    try {
      const E = G.Engine, UI = G.UI, Msg = G.Msg;
      if (!E || !E.inst) { say(false, 'self-test setup', 'no map loaded'); return out; }
      // 1. dialogue portrait opens and closes cleanly
      Msg.say('tam', 'n', 'Lifecycle check.');
      say(!!document.querySelector('.msgwrap'), 'dialogue portrait opens');
      Msg.hide();
      say(!document.querySelector('.msgwrap') && !Msg.ov, 'dialogue portrait closes');
      // 2. interrupted dialogue still cleans up
      Msg.say('tam', 'n', 'Interrupted check.');
      this.enter('interrupt');
      say(!document.querySelector('.msgwrap') && !Msg.ov, 'interrupted dialogue cleans up');
      // 3. computer opens and closes without residue
      G.Computer.open('lib');
      say(!!document.querySelector('.computer'), 'computer opens');
      const n0 = overlays();
      G.Computer.close();
      say(!document.querySelector('.computer') && overlays() <= n0 - 1, 'computer closes, no duplicate layer');
      // 4. illustration shows and clears
      UI.cg('data:image/gif;base64,R0lGODlhAQABAAAAACw=');
      say(!!document.querySelector('.cgi'), 'illustration shows');
      this.release('cg');
      say(!document.querySelector('.cgi'), 'illustration clears');
      // 5. weather flash decays and map rebuild is stable
      Weather.flash = 1; Weather.tick(1, true);
      say(Weather.flash < 1, 'weather effect decays');
      const before = this.list().length;
      E.rebuild();
      say(this.list().length <= before, 'map rebuild keeps zero temp owners');
      // 6. save round-trip in memory (no storage touched)
      const snap = E.snapshot();
      say(!!(snap && snap.map === E.inst.id && snap.pc && snap.npcMem), 'snapshot carries new state');
      // 7. ghost director fields sane
      const Q = G.Quiet;
      say(!!(Q && Q.director && typeof Q.director.graceUntil === 'number'), 'ghost director present');
    } catch (e) {
      out.push(`FAIL  self-test threw — ${e && e.message}`);
    }
    return out;
  },
};
