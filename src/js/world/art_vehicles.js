// Vehicle art: seven side-on vehicles drawn facing right, mirrored for the other lane (lettering is never mirrored).
import { PB, shade, mix, canvas, pixText, textW } from './art_core.js';

// len/h = sprite size; wh = wheel centres; wr = wheel radius; front/rear lamp heights measured from the wheel line
export const KIND = {
  hatch: { len: 82, h: 44, wh: [18, 63], wr: 8, lamp: 17, w: 5 }, sedan: { len: 96, h: 42, wh: [21, 75], wr: 8, lamp: 17, w: 5 }, taxi: { len: 96, h: 48, wh: [21, 75], wr: 8, lamp: 17, w: 1.4 },
  van: { len: 100, h: 58, wh: [22, 78], wr: 9, lamp: 18, w: 2 }, pickup: { len: 98, h: 46, wh: [22, 76], wr: 9, lamp: 19, w: 1.6 }, scooter: { len: 46, h: 50, wh: [9, 37], wr: 6, lamp: 22, w: 1.4 }, bus: { len: 164, h: 74, wh: [36, 128], wr: 11, lamp: 17, w: 0 },
};
export const PAINT = ['#b8433f', '#3f6f9f', '#d9a441', '#4f8263', '#7d6a99', '#d8d3c6', '#4b5566', '#c97f56', '#6fa3a8'];
const GLASS = '#5f8ca6', DARK = '#17121f';

function wheel(p, x, y, r, f) {
  p.ell(x, y, r, r, '#1b1722', 60); p.ell(x, y, r - 2.4, r - 2.4, '#8f8c9c', 61); p.ell(x, y, r - 4.2, r - 4.2, '#5c5969', 62);
  const n = r > 8 ? 6 : 5; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + (f ? Math.PI / n : 0); p.line(x, y, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), '#c9c6d2', 62); }
  p.rect(x - 1, y - 1, 2, 2, '#e9e6ee', 63); p.rim(60, 0.12, 0.3);
}
const arch = (p, x, y, r) => p.ell(x, y, r + 2, r + 2, DARK, 50);
function glassPane(p, pts, reg) { // window with a sky gradient and one diagonal reflection
  p.poly(pts, GLASS, reg); let x0 = 1e9, x1 = 0, y0 = 1e9, y1 = 0; pts.forEach(([x, y]) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) { if (p.r[y * p.w + x] !== reg) continue; const t = (y - y0) / (y1 - y0 || 1); p.tint(x, y, '#cfe8f2', 0.34 * (1 - t)); const d = (x - x0) + (y - y0) * 0.8 - (x1 - x0) * 0.42; if (d > 0 && d < 4) p.tint(x, y, '#ffffff', 0.34); }
}
const person = (p, x, y, hair = '#3a2a26', skin = '#d9a981', top = '#5a5470') => { p.rect(x - 4, y + 5, 9, 6, top, 40); p.ell(x, y + 2, 3.4, 3.8, skin, 41); p.rect(x - 4, y - 2, 7, 3, hair, 42); p.rect(x - 4, y, 2, 3, hair, 42); };

function paint(kind, col, f, seed) {
  const K = KIND[kind], p = new PB(K.len, K.h), g = K.h - 1, wy = g - K.wr, L = K.len, hi = shade(col, 0.26), lo = shade(col, -0.24), skin = ['#e0b08a', '#b97f57', '#7c5238', '#f0c9a8'][seed % 4], hair = ['#2b2028', '#7a4a2e', '#b9a489', '#4a3a55'][(seed >> 2) % 4];
  if (kind === 'scooter') {
    p.poly([[4, 32], [16, 29], [17, 37], [6, 38]], col, 1); p.poly([[16, 36], [30, 37], [30, 40], [16, 40]], lo, 2); p.poly([[29, 24], [33, 23], [37, 38], [31, 40]], col, 3); p.rect(5, 28, 13, 3, '#2a2230', 4); p.line(33, 23, 30, 18, '#3a3444', 5); p.rect(26, 17, 5, 2, '#2a2230', 5);
    p.poly([[9, 15], [18, 15], [20, 29], [8, 29]], '#5b6a8a', 6); p.poly([[10, 27], [25, 28], [26, 32], [10, 31]], '#3a3f58', 7); p.rect(23, 30, 4, 8, '#3a3f58', 7); p.rect(23, 37, 6, 2, '#2a2020', 8); p.line(17, 18, 27, 18, '#5b6a8a', 6); p.line(17, 19, 27, 19, '#5b6a8a', 6);
    p.ell(14, 8, 7, 7, '#e9dfc8', 9); p.rect(15, 7, 6, 5, '#33506a', 10); p.rect(8, 8, 13, 1, col, 9); [1, 2, 3, 6, 7, 9].forEach((r) => p.rim(r, 0.3, 0.3));
  } else if (kind === 'bus') {
    p.poly([[6, 2], [152, 2], [160, 8], [163, 34], [163, 62], [2, 62], [2, 8]], col, 1); p.rect(2, 2 + 2, 158, 5, hi, 1); p.poly([[2, 46], [163, 46], [163, 52], [2, 52]], '#f4ead4', 2); p.rect(2, 58, 161, 4, '#33303e', 3); p.rect(4, 11, 140, 27, '#241f2e', 4);
    for (let i = 0; i < 5; i++) { const x = 7 + i * 25; glassPane(p, [[x, 13], [x + 21, 13], [x + 21, 35], [x, 35]], 10 + i); if ((seed >> i) & 1 || i === 2) person(p, x + 10, 22, [hair, '#8a5a3a', '#cfc7ba'][i % 3], skin, ['#7a5a6a', '#4f6f7a', '#8a7a4a'][i % 3]); }
    p.rect(118, 12, 20, 48, '#2a2634', 5); glassPane(p, [[120, 14], [127, 14], [127, 56], [120, 56]], 16); glassPane(p, [[129, 14], [136, 14], [136, 56], [129, 56]], 17); glassPane(p, [[143, 11], [158, 11], [161, 36], [143, 36]], 18); person(p, 149, 22, '#2a2020', '#b97f57', '#b5473f'); p.rect(142, 17, 9, 3, '#3a3150', 43);
    p.rect(110, 5, 42, 6, '#181420', 6); p.rect(162, 40, 2, 7, '#3a3444', 7); p.rect(2, 40, 116, 1, lo, 1); for (let x = 30; x < 116; x += 25) p.rect(x, 53, 1, 5, lo, 1); [1, 2].forEach((r) => p.rim(r, 0.24, 0.3));
  } else if (kind === 'van') {
    p.poly([[3, 6], [6, 3], [66, 3], [74, 6], [88, 26], [97, 30], [99, 36], [99, 49], [2, 49], [2, 10]], col, 1); p.rect(2, 45, 97, 4, '#3a3644', 2); p.rect(4, 5, 62, 2, hi, 1); glassPane(p, [[68, 9], [74, 9], [84, 25], [68, 25]], 10); person(p, 73, 15, hair, skin, '#f0e6d0'); p.rect(65, 8, 1, 37, lo, 1); p.rect(38, 8, 1, 37, lo, 1); p.rect(60, 27, 4, 2, '#4a4454', 3); p.rect(70, 28, 4, 2, '#4a4454', 3); p.rect(88, 27, 6, 1, hi, 1); p.rect(85, 22, 3, 5, '#2a2634', 4); p.rim(1, 0.26, 0.3);
  } else if (kind === 'pickup') {
    p.poly([[2, 20], [46, 20], [46, 18], [52, 5], [70, 5], [80, 19], [94, 22], [97, 27], [97, 37], [2, 37]], col, 1); p.rect(2, 34, 95, 3, '#3a3644', 2); p.rect(4, 17, 41, 3, '#241f2e', 3); [['#8a6a3a', 8], ['#c9a04a', 19], ['#6a8a4a', 31]].forEach(([k, x], i) => { p.rect(x, 10 + (i % 2) * 2, 10, 9 - (i % 2) * 2, k, 20 + i); p.rim(20 + i); });
    glassPane(p, [[54, 8], [62, 8], [62, 18], [50, 18]], 10); glassPane(p, [[64, 8], [69, 8], [77, 18], [64, 18]], 11); person(p, 67, 11, hair, skin, '#6a7a4a'); p.rect(63, 19, 1, 15, lo, 1); p.rect(48, 19, 1, 15, lo, 1); p.rect(52, 22, 4, 2, '#4a4454', 4); p.rect(4, 24, 42, 1, lo, 1); p.rim(1, 0.26, 0.3);
  } else {
    const hb = kind === 'hatch', t = kind === 'taxi' ? 6 : 0;
    if (hb) p.poly([[3, 20], [8, 8], [14, 4], [46, 4], [58, 18], [75, 21], [80, 26], [81, 36], [2, 36]], col, 1); else p.poly([[2, 21 + t], [18, 17 + t], [30, 5 + t], [58, 5 + t], [70, 17 + t], [89, 20 + t], [94, 24 + t], [95, 34 + t], [2, 34 + t]], col, 1);
    const b = hb ? 36 : 34 + t, a = hb ? 18 : 17 + t; p.rect(3, b - 3, L - 5, 3, '#3a3644', 2);
    if (hb) { glassPane(p, [[15, 8], [29, 8], [29, 18], [10, 18]], 10); glassPane(p, [[32, 8], [44, 8], [53, 18], [32, 18]], 11); person(p, 40, 11, hair, skin); if (seed & 1) person(p, 21, 11, '#6a4a3a', '#e0b08a', '#a86a6a'); } else { glassPane(p, [[31, 8 + t], [43, 8 + t], [43, 17 + t], [23, 17 + t]], 10); glassPane(p, [[46, 8 + t], [57, 8 + t], [66, 17 + t], [46, 17 + t]], 11); person(p, 53, 10 + t, hair, skin); if (seed & 1) person(p, 35, 10 + t, '#cfc7ba', '#f0c9a8', '#6a7a9a'); }
    const seams = hb ? [30, 56] : [22, 44, 68]; seams.forEach((x) => p.rect(x, a + 1, 1, b - a - 4, lo, 1)); (hb ? [34] : [26, 48]).forEach((x) => p.rect(x, a + 4, 4, 1, '#2f2a38', 3)); p.rect(4, a + 8, L - 9, 1, lo, 1); p.rect(6, a + 7, L - 14, 1, hi, 1); p.rect(hb ? 53 : 66, a - 3, 4, 3, shade(col, -0.35), 4); // mirror
    if (kind === 'taxi') { for (let x = 6; x < 90; x += 4) p.rect(x, a + 10 + ((x / 4) % 2) * 2, 4, 2, '#2a2430', 5); p.rect(38, 5, 13, 6, '#fff3c4', 6); p.rim(6, 0.3, 0.3); } p.rim(1, 0.3, 0.3);
  }
  if (kind !== 'scooter') K.wh.forEach((x) => arch(p, x, wy, K.wr)); K.wh.forEach((x) => wheel(p, x, wy, K.wr, f));
  const ly = g - K.lamp; if (kind === 'scooter') { p.rect(34, 25, 3, 4, '#fff1c0', 30); p.rect(3, 33, 2, 3, '#d8433f', 31); } else { p.rect(L - 5, ly, 4, 5, '#fff1c0', 30); p.rect(L - 6, ly + 5, 4, 2, '#e89a3c', 32); p.rect(1, ly, 3, 6, '#c93a38', 31); p.rect(1, ly + 6, 3, 2, '#e89a3c', 32); p.rect(L - 3, g - 11, 3, 2, '#d9d6de', 33); }
  p.outline(0.86, '#120d1c'); return p;
}

const cache = new Map();
// Returns { img, K }. dir 1 = right, -1 = left; f = wheel frame; snow adds a settled layer on the roof.
export function vehicle(kind, col, dir, f, seed, snow) {
  const key = `${kind}${col}${dir}${f}${seed & 15}${snow ? 's' : ''}`; let v = cache.get(key);
  if (!v) {
    const p = paint(kind, col, f, seed), K = KIND[kind];
    if (snow && kind !== 'scooter') for (let x = 0; x < p.w; x++) for (let y = 0; y < p.h; y++) if (p.c[y * p.w + x]) { const d = 2 + ((x * 7) % 5 > 2 ? 1 : 0); if (y < p.h * 0.55) for (let k = 0; k < d; k++) p.set(x, y + k, k === d - 1 ? '#cddcf0' : '#f6faff', 70); break; }
    v = p.toCanvas(dir < 0); const c = v.getContext('2d'), at = (x, w) => (dir < 0 ? p.w - x - w : x);
    if (kind === 'van') { pixText(c, 'MORNING', at(12, 41), 13, '#8a4a32'); pixText(c, 'LOAF', at(12, 23), 23, '#8a4a32'); const e = at(39, 18); c.fillStyle = '#b8703a'; c.beginPath(); c.ellipse(e + 9, 27, 9, 4.6, 0, 0, 7); c.fill(); c.fillStyle = '#e0a357'; c.beginPath(); c.ellipse(e + 9, 26, 8, 3.6, 0, 0, 7); c.fill(); c.fillStyle = '#ffe0a0'; for (let i = 0; i < 3; i++) c.fillRect(e + 4 + i * 4, 24, 2, 3); }
    if (kind === 'bus') { pixText(c, '5 HALDEN', at(112, 48) + (dir < 0 ? 4 : 0), 4, '#ffc65a'); const t = 'HALDEN BUS', w = textW(t); pixText(c, t, at(53, w), 45, '#8a3a32'); }
    if (kind === 'taxi') pixText(c, 'T', at(42, 5), 5, '#2a2430');
    if (cache.size > 160) cache.delete(cache.keys().next().value); cache.set(key, v);
  }
  return v;
}
// Signal head: aspect g | a | r, walk = pedestrian lamp, lit "WAIT" panel after a request.
export function drawSignal(c, x, y, s, walk, wait) {
  c.fillStyle = '#17121f'; c.fillRect(x - 6, y - 74, 12, 30); c.fillStyle = '#332d40'; c.fillRect(x - 5, y - 73, 10, 28);
  [['r', '#ff5148', '#4a1f24'], ['a', '#ffb43c', '#4a3518'], ['g', '#58e07c', '#183c28']].forEach(([k, on, off], i) => { c.fillStyle = s === k ? on : off; c.beginPath(); c.arc(x, y - 68 + i * 9, 3.4, 0, 7); c.fill(); if (s === k) { c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(x - 2, y - 70 + i * 9, 2, 1); } });
  c.fillStyle = '#17121f'; c.fillRect(x - 5, y - 40, 10, 12); c.fillStyle = walk ? '#58e07c' : '#ff5148'; c.fillRect(x - 1, y - 38, 2, 2); c.fillRect(x - 2, y - 35, 4, 3); c.fillRect(x - (walk ? 3 : 1), y - 32, 1, 2); c.fillRect(x + (walk ? 2 : 0), y - 32, 1, 2);
  c.fillStyle = wait ? '#ffd36b' : '#6a6478'; c.fillRect(x - 3, y - 23, 6, 4);
}
export { mix, canvas };
