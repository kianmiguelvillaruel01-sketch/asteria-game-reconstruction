// RPG Maker-style window layer: overlay stack, cursor navigation for keyboard / pad / touch, toasts, dialogs.
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { Scene } from '../core/scene.js';
import { ic } from '../world/art_icons.js';

export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
const DIRS = new Set(['up', 'down', 'left', 'right']);

export const UI = {
  root: null, layer: null, stack: [],
  init(root) {
    this.root = root;
    this.cgBox = el('<div class="cg"></div>'); this.layer = el('<div class="ui-layer"></div>'); this.toasts = el('<div class="toasts" role="status" aria-live="polite"></div>'); this.pops = el('<div class="pops"></div>');
    root.append(this.cgBox, this.layer, this.pops, this.toasts);
    this.layer.addEventListener('pointerover', (e) => { const s = e.target.closest('.sel'); if (s && e.pointerType === 'mouse' && this.top() && this.top().el.contains(s)) this.focus(s, true); });
    this.layer.addEventListener('click', (e) => { const s = e.target.closest('.sel'); if (s && !s.disabled) { this.focus(s, true); if (s.dataset.sfx !== 'none') AudioEngine.sfx(s.dataset.sfx || 'ok'); } }, true);
  },
  top() { return this.stack[this.stack.length - 1]; },
  open(o) { AudioEngine.stopDriver(); o.el.classList.add('ov'); this.layer.appendChild(o.el); this.stack.push(o); Input.clear(); this.sync(); const f = o.el.querySelector('.sel.cur') || this.items(o)[0]; if (f) this.focus(f, true); return o; },
  close(o = this.top()) { if (!o) return; const i = this.stack.indexOf(o); if (i < 0) return; this.stack.splice(i, 1); o.el.remove(); Input.clear(); this.sync(); if (o.onClose) o.onClose(); const t = this.top(); if (t && t.onReturn) { t.onReturn(); this.refocus(); } else if (t) { const c = this.cur(t); if (c) c.classList.remove('cur'); this.focus(this.items(t)[0], true); } },
  closeAll() { while (this.stack.length) this.close(); Scene.releaseAll(); },
  sync() { const t = this.top(); this.root.classList.toggle('has-ov', !!t); this.root.classList.toggle('ov-touch', !!(t && t.touch)); },
  items(o = this.top()) { return o ? [...o.el.querySelectorAll('.sel')].filter((e) => !e.disabled && e.offsetParent !== null) : []; },
  cur(o = this.top()) { return o && o.el.querySelector('.sel.cur'); },
  focus(n, quiet) {
    const o = this.top(); if (!o || !n) return;
    const c = this.cur(o); if (c === n) { if (quiet && n._focus) n._focus(); return; }
    if (c) c.classList.remove('cur'); n.classList.add('cur'); if (n._focus) n._focus();
    if (!quiet) { AudioEngine.sfx('cursor'); n.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  },
  refocus() { const c = this.cur(); if (!c || c.offsetParent === null) { if (c) c.classList.remove('cur'); this.focus(this.items()[0], true); } },
  nav(d) {
    const L = this.items(), c = this.cur(); if (!L.length) return;
    if (!c || !L.includes(c)) return this.focus(L[0]);
    if (c._step && (d === 'left' || d === 'right')) { c._step(d === 'right' ? 1 : -1); AudioEngine.sfx('cursor'); return; }
    const a = c.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9;
    const V = d === 'up' || d === 'down', sg = d === 'down' || d === 'right' ? 1 : -1;
    for (const n of L) { if (n === c) continue; const b = n.getBoundingClientRect(), dx = b.left + b.width / 2 - ax, dy = b.top + b.height / 2 - ay, p = (V ? dy : dx) * sg, q = Math.abs(V ? dx : dy); if (p < 3) continue; if (!V && q > a.height * 1.2) continue; const s = p + q * 2.2; if (s < bs) { bs = s; best = n; } }
    if (!best && V) { for (const n of L) { const b = n.getBoundingClientRect(), dx = Math.abs(b.left + b.width / 2 - ax), dy = (b.top + b.height / 2 - ay) * sg, s = dy + dx * 2; if (n !== c && s < bs) { bs = s; best = n; } } }
    if (best) this.focus(best);
  },
  handle(acts) {
    for (const a of acts) {
      const o = this.top(); if (!o) return;
      if (o.onAct && o.onAct(a)) continue;
      if (DIRS.has(a)) this.nav(a); else if (a === 'a') { const c = this.cur(); if (c) c.click(); } else if (a === 'b' || (a === 'menu' && !o.noMenu)) { if (o.onBack) o.onBack(); else { AudioEngine.sfx('cancel'); this.close(o); } }
    }
  },
  toast(html, icon = 'star', ms = 2800) { const n = el(`<div class="toast win">${ic(icon)}<span>${html}</span></div>`); this.toasts.appendChild(n); while (this.toasts.children.length > 3) this.toasts.firstChild.remove(); setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 400); }, ms); },
  scorePop(n, why) { const p = el(`<div class="pop">+${n} <small>${why}</small></div>`); this.pops.appendChild(p); while (this.pops.children.length > 4) this.pops.firstChild.remove(); setTimeout(() => p.remove(), 1700); },
  banner(name, sub = '') { if (this._ban) this._ban.remove(); const b = (this._ban = el(`<div class="mapname"><b>${name}</b><small>${sub}</small></div>`)); this.root.appendChild(b); setTimeout(() => b.remove(), 2700); },
  cg(url) {
    if (!url) {
      Scene.owners.delete('cg');
      const o = this.cgBox.firstChild;
      if (o) { o.classList.add('out'); setTimeout(() => o.remove(), 700); }
      this.root.classList.toggle('cg-on', false);
      return;
    }
    const n = el(`<div class="cgi"><img src="${url}" alt="" draggable="false"></div>`);
    this.cgBox.appendChild(n);
    this.root.classList.toggle('cg-on', true);
    Scene.own('cg', 'illustration', () => {
      this.cgBox.querySelectorAll('.cgi').forEach((x) => x.remove());
      this.root.classList.toggle('cg-on', false);
    });
  },
  confirm(text, opts = ['Yes', 'No'], o = {}) {
    return new Promise((res) => {
      const n = el(`<div class="scene dimmed"><div class="win panel ask"><p>${text}</p><div class="opts">${opts.map((x, i) => `<button class="sel btn" data-i="${i}">${x}</button>`).join('')}</div></div></div>`);
      const done = (i) => { this.close(ov); res(i); };
      n.querySelectorAll('.btn').forEach((b) => { b.onclick = () => done(+b.dataset.i); });
      const ov = this.open({ el: n, name: 'ask', onBack: () => { AudioEngine.sfx('cancel'); done(o.back ?? opts.length - 1); } });
    });
  },
  // Generic full-screen RPG window with a title bar and scrollable body.
  panel(title, html, o = {}) {
    const n = el(`<div class="scene"><div class="win panel big ${o.cls || ''}"><header><h2>${title}</h2><button class="sel x" data-sfx="cancel" aria-label="Close">✕</button></header><div class="body scroll">${html}</div></div></div>`);
    const ov = this.open({ el: n, name: o.name || 'panel', onClose: o.onClose, onAct: o.onAct }); n.querySelector('.x').onclick = () => this.close(ov);
    const f = n.querySelector('.body .sel'); if (f) this.focus(f, true);
    return { ov, node: n, body: n.querySelector('.body') };
  },
};
