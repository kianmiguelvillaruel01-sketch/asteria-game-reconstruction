// Shared runtime context + tiny helpers used by every module.
// Modules register themselves on G at boot, so no module needs a circular import.
export const G = {
  s: null,          // active save-state (null while on the title screen)
  mode: 'title',    // title | play | quiet | closed
  debug: { on: false, god: false, noclip: false, build: false },
};

export const TILE = 32;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const DIR = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
export const OPP = { down: 'up', up: 'down', left: 'right', right: 'left' };

export function rng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(x, y, k = 0) {
  let h = (x * 374761393 + y * 668265263 + k * 1274126177) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function shuffle(a, r = Math.random) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
