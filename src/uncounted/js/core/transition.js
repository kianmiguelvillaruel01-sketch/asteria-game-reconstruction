// Transition lifecycle & watchdog.
// Every map transition validates its destination, holds a checkpoint of the last
// good scene, and verifies the new scene can render before releasing input.
// If anything fails (missing map, bad spawn, exception, stuck fade), it recovers
// automatically without destroying unsaved progress.
import { G } from './context.js';
import { AsteriaTime } from './asteria_time.js';

export const Transition = {
  checkpoint: null, active: null, timer: null,

  remember(id, x, y, dir) {
    if (id && G.Engine && G.Engine.inst) this.checkpoint = { id: G.Engine.inst.id, x: G.Engine.P.x, y: G.Engine.P.y, dir: G.Engine.P.dir, clock: AsteriaTime.dump() };
  },
  validate(id, x, y) {
    const E = G.Engine;
    if (!G.Engine || !G.s || !id) return false;
    if (!G.MAP_IDS.includes(id)) return false;
    const m = E.makeInstance(id);
    if (!m || !m.w || !m.h) return false;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return false;
    return true;
  },
  begin(from, to, x, y, dir) {
    this.remember(from, x, y, dir);
    const id = `${performance.now()}:${to}`;
    this.active = { id, to, x, y, dir };
    clearTimeout(this.timer);
    // watchdog: never allow a stuck fade or unresolved promise to lock the game
    this.timer = setTimeout(() => this.recover('timeout'), 9000);
    return id;
  },
  complete(id) {
    if (!this.active || this.active.id !== id) return;
    clearTimeout(this.timer); this.timer = null; this.active = null;
    const E = G.Engine;
    E.busy = false; E.fade = 0;
    G.UI.layer.classList.remove('stuck');
    if (G.Input) G.Input.clear();
  },
  recover(why) {
    const E = G.Engine, a = this.active;
    clearTimeout(this.timer); this.timer = null; this.active = null;
    if (!E || !G.s) return;
    try { localStorage.setItem('asteria.wb.last.transition.error', JSON.stringify({ why, to: a && a.to, at: Date.now(), build: 18 })); } catch { /* storage blocked */ }
    E.busy = false; E.fade = 0;
    G.UI.closeAll();
    if (G.Scene) G.Scene.enter('recovery');
    const cp = this.checkpoint;
    if (cp && G.MAP_IDS.includes(cp.id)) {
      try { E.load(cp.id, cp.x, cp.y, cp.dir); } catch { /* last resort below */ }
    }
    if (!E.inst || !E.P) {
      E.load('hm2', 4, 10, 'down');
    }
    G.UI.toast('The transition did not finish. You are back somewhere safe — nothing was lost.', 'door', 5200);
  },
};
