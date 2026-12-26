// Keyboard, touch D-pad, JoiPlay / Bluetooth gamepad. Everything becomes one small set of actions.
import keymap from '../../../config/keymap.json';
import { Store, K, Settings } from './save_manager.js';

const CODE = { 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 13: 'Enter', 27: 'Escape', 32: 'Space', 16: 'ShiftLeft', 17: 'ControlLeft', 8: 'Backspace', 9: 'Tab' };
// Android / JoiPlay virtual gamepad sends these key codes, often with an empty e.code.
const JOI = { 66: 'b', 111: 'b', 67: 'a', 29: 'a', 23: 'menu', 82: 'menu', 24: 'phone', 25: 'bike', 62: 'a' };
const DIRS = ['up', 'down', 'left', 'right'];
const PAD = { 0: 'a', 1: 'b', 2: 'run', 3: 'phone', 4: 'prev', 5: 'next', 6: 'light', 7: 'ward', 8: 'phone', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const LAYOUT = { dpad: [2, 48], a: [88, 62], b: [79, 76], run: [80, 48], spd: [71, 84] };
const PORTRAIT = { dpad: [5, 74], a: [82, 75], b: [70, 83], run: [83, 66], spd: [55, 86] };
const layout = () => ({ ...(innerHeight > innerWidth ? PORTRAIT : LAYOUT), ...(Store.get(K.layout, {}) || {}) });

export const Input = {
  held: new Map(), q: [], rq: [], rep: {}, padHeld: {}, el: null, editing: false, lastDevice: 'key', keyAt: 0,

  init(root) {
    window.addEventListener('keydown', (e) => this._key(e, true));
    window.addEventListener('keyup', (e) => this._key(e, false));
    window.addEventListener('blur', () => this.clear());
    this._buildTouch(root);
  },
  _key(e, on) {
    const t = e.target || {}, typing = t.tagName === 'TEXTAREA' || (t.tagName === 'INPUT' && !/^(range|checkbox|radio|button)$/i.test(t.type));
    if ((e.ctrlKey || e.metaKey || e.altKey) && !/^(Control|Alt|Meta|Shift)/.test(e.key || '')) return;
    // Android WebViews (and JoiPlay's virtual pad) often send an empty e.code, so fall back to keyCode / key.
    const kc = e.keyCode, code = e.code || CODE[kc] || (kc >= 65 && kc <= 90 ? `Key${String.fromCharCode(kc)}` : e.key && e.key.length === 1 ? `Key${e.key.toUpperCase()}` : e.key);
    if (typing && code !== 'Escape' && !(code === 'Enter' && e.target.dataset.enter)) return;
    const a = keymap[code] || (e.code ? null : JOI[kc]);
    if (!a) return;
    if (typing && on) { if (code === 'Escape' || kc === 111) e.target.blur(); else this.onEnter && this.onEnter(e.target); e.preventDefault(); return; }
    e.preventDefault();
    this.lastDevice = 'key';
    if (on) { const was = this.keyAt; this.keyAt = performance.now(); if (!was) this.sync(); }
    if (on) { if (!e.repeat) this.press(a); } else this.release(a);
    if (this.onGesture && on) this.onGesture();
  },
  press(a) { if (this.held.has(a)) return; const t = performance.now(); this.held.set(a, t); this.rep[a] = t + 340; this.q.push(a); },
  // Touching the screen brings the on-screen pad back after a spell of key / JoiPlay-pad play.
  touched() { if (this.keyAt && performance.now() - this.keyAt > 6000) { this.keyAt = 0; this.sync(); } },
  release(a) { this.held.delete(a); },
  tap(a) { this.q.push(a); },
  down(a) { return this.held.has(a); },
  clear() { this.held.clear(); this.q.length = 0; this.rq.length = 0; },
  dir() { let best = null, t = -1; for (const d of DIRS) { const v = this.held.get(d); if (v !== undefined && v > t) { t = v; best = d; } } return best; },
  // Fresh presses and held-key repeats are separate, so action games can ignore auto-repeat.
  drain() { const r = this.q; this.q = []; return r; },
  drainRepeats() { const r = this.rq; this.rq = []; return r; },

  update(now) {
    for (const d of DIRS) if (this.held.has(d) && now > this.rep[d]) { this.rep[d] = now + 95; this.rq.push(d); }
    // Embedded previews can expose getGamepads but deny access via Permissions Policy.
    // That should not interrupt keyboard, touch, world simulation or rendering.
    let pads = [];
    if (!this.padBlocked) {
      try { if (navigator.getGamepads) pads = navigator.getGamepads() || []; }
      catch { this.padBlocked = true; }
    }
    for (const p of pads) {
      if (!p) continue;
      const want = {};
      for (const i in PAD) if (p.buttons[i] && p.buttons[i].pressed) want[PAD[i]] = 1;
      const [x = 0, y = 0] = p.axes;
      if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) want[Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'] = 1;
      for (const a in want) if (!this.padHeld[a]) { this.padHeld[a] = 1; this.press(a); this.onGesture && this.onGesture(); }
      for (const a in this.padHeld) if (!want[a]) { delete this.padHeld[a]; this.release(a); }
      break;
    }
  },

  // --- Touch overlay ----------------------------------------------------------------------------
  _buildTouch(root) {
    const el = document.createElement('div');
    el.className = 'touch';
    el.innerHTML = `<div class="tc dpad" data-k="dpad" role="group" aria-label="Direction pad"><i class="u"></i><i class="d"></i><i class="l"></i><i class="r"></i><b></b></div>
      <button class="tc tb a" data-k="a" aria-label="Confirm">A</button><button class="tc tb b" data-k="b" aria-label="Cancel or menu">B</button>
      <button class="tc tb run" data-k="run" aria-label="Run">RUN</button><button class="tc tb spd" data-k="spd" aria-label="Game speed">1×</button>`;
    root.appendChild(el);
    this.el = el;
    this.pos = layout();
    addEventListener('resize', () => { if (!this.editing) { this.pos = layout(); this.place(); } });
    this.place();
    const pad = el.querySelector('.dpad');
    let dir = null;
    const aim = (e) => {
      const r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      const d = Math.hypot(x, y) < 0.09 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
      if (d !== dir) { if (dir) this.release(dir); dir = d; if (d) this.press(d); pad.dataset.on = d || ''; }
    };
    const stop = () => { if (dir) this.release(dir); dir = null; pad.dataset.on = ''; };
    this._hook(pad, aim, aim, stop);
    for (const k of ['a', 'b']) { const b = el.querySelector(`.${k}`); this._hook(b, () => { this.press(k); b.classList.add('on'); }, null, () => { this.release(k); b.classList.remove('on'); }); }
    const run = el.querySelector('.run'), spd = el.querySelector('.spd');
    this._hook(run, () => { Settings.set('runLock', !Settings.runLock); this.sync(); });
    this._hook(spd, () => { Settings.set('speed', Settings.speed === 1 ? 2 : 1); this.sync(); });
    this.sync();
  },
  _hook(node, down, move, up) {
    let drag = null;
    node.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      this.lastDevice = 'touch';
      if (this.onGesture) this.onGesture();
      try { node.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
      if (this.editing) { const r = node.getBoundingClientRect(); drag = [e.clientX - r.left, e.clientY - r.top]; return; }
      down(e);
    });
    node.addEventListener('pointermove', (e) => {
      if (drag) {
        this.pos[node.dataset.k] = [Math.max(0, Math.min(94, ((e.clientX - drag[0]) / innerWidth) * 100)), Math.max(0, Math.min(90, ((e.clientY - drag[1]) / innerHeight) * 100))];
        this.place();
      } else if (move && e.buttons) move(e);
    });
    const end = () => { if (drag) { drag = null; Store.set(K.layout, this.pos); } else if (up) up(); };
    node.addEventListener('pointerup', end); node.addEventListener('pointercancel', end);
    node.addEventListener('contextmenu', (e) => e.preventDefault());
  },
  place() { for (const k in LAYOUT) { const n = this.el.querySelector(`[data-k="${k}"]`), p = this.pos[k] || LAYOUT[k]; n.style.left = `${p[0]}%`; n.style.top = `${p[1]}%`; } },
  resetLayout() { Store.del(K.layout); this.pos = layout(); this.place(); },
  touchVisible() { return Settings.touch === 'on' || (Settings.touch === 'auto' && !this.keyAt && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window)); },
  sync() {
    if (!this.el) return;
    this.el.classList.toggle('hide', !this.editing && !this.touchVisible());
    this.el.classList.toggle('edit', this.editing);
    this.el.querySelector('.run').classList.toggle('on', Settings.runLock);
    const s = this.el.querySelector('.spd'); s.textContent = `${Settings.speed}×`; s.classList.toggle('on', Settings.speed === 2);
  },
};
