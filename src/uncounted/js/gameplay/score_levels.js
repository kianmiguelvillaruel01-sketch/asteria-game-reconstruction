// Global score, student level curve and high-score tables. Score feeds the level; levels raise max Composure.
import { G } from '../core/context.js';
import { Store, K } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';

export const need = (l) => 150 * l * (l - 1); // total score required for level l
export const levelOf = (sc) => { let l = 1; while (l < 99 && sc >= need(l + 1)) l++; return l; };
export const RANK_NAMES = ['New Arrival', 'Transfer Student', 'Lantern Bearer', 'Name on the Register', 'Counting Friend', 'Bell Listener', 'Keeper of the Line', 'Harbour Regular', 'Lamp Lighter', 'Ward of Halden', 'Thirteenth Ringer'];
export const Score = {
  get: () => (G.s ? G.s.score || 0 : 0),
  level() { return levelOf(this.get()); },
  title() { return RANK_NAMES[Math.min(RANK_NAMES.length - 1, this.level() - 1)]; },
  maxComp() { return 100 + (this.level() - 1) * 8; },
  progress() { const l = this.level(), a = need(l), b = need(l + 1); return (this.get() - a) / (b - a); },
  add(n, why) {
    if (!G.s || !n) return;
    n = Math.round(n);
    const a = this.level(); G.s.score = (G.s.score || 0) + n;
    if (why && G.UI) G.UI.scorePop(n, why);
    const b = this.level();
    if (b > a) { G.s.comp = this.maxComp(); AudioEngine.sfx('level'); if (G.UI) G.UI.toast(`<b>Level up!</b> Lv ${b} · ${this.title()} · Max Composure ${this.maxComp()}`, 'star', 4200); }
  },
};
export const Records = {
  all: () => Store.get(K.scores, {}) || {},
  best(id) { return id === 'snake' ? +(Store.get(K.snake, 0)) || 0 : (this.all()[id] || {}).s || 0; },
  level(id) { return (this.all()[id] || {}).l || 0; },
  // Returns true on a new best.
  submit(id, score, level = 1) {
    const t = this.all(), o = t[id] || { s: 0, l: 0 }, nb = score > this.best(id);
    t[id] = { s: Math.max(o.s, score), l: Math.max(o.l, level) }; Store.set(K.scores, t);
    if (id === 'snake' && nb) Store.setRaw(K.snake, String(score));
    return nb;
  },
};
