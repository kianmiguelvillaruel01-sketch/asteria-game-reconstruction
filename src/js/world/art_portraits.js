// RPG Maker-style face graphics drawn from the same "look" data as the walkers.
// Expressions: n neutral, h happy, w worried, s surprised, d sad, t tired, x stern.
import { shade, mix, rgba, canvas } from './art_core.js';
import { SKIN, normLook } from './art_characters.js';

export const EXPR = { n: 'neutral', h: 'happy', w: 'worried', s: 'surprised', d: 'sad', t: 'tired', x: 'stern' };
// Fringe tips from the left side lock to the right side lock, plus back-hair type.
const P = {
  messy: { t: [[27, 62], [35, 51], [42, 57], [50, 49], [58, 56], [66, 50], [73, 62]], v: 38, back: 'short' },
  swept: { t: [[27, 62], [33, 57], [42, 58], [52, 52], [63, 44], [73, 58]], v: 35, back: 'short', skew: -3 },
  bob: { t: [[25, 74], [35, 48], [42, 49], [50, 48.5], [58, 49], [65, 48], [75, 74]], v: 42, back: 'bob' },
  long: { t: [[25, 82], [35, 50], [43, 47], [51, 52], [59, 47], [66, 50], [75, 82]], v: 38, back: 'long' },
  pony: { t: [[27, 64], [36, 49], [46, 43], [57, 49], [66, 45], [73, 64]], v: 34, back: 'pony' },
  twin: { t: [[27, 66], [35, 50], [43, 46], [50, 52], [57, 46], [65, 50], [73, 66]], v: 37, back: 'twin' },
  bun: { t: [[27, 66], [34, 45], [48, 33], [62, 40], [68, 46], [73, 64]], v: 30, back: 'bun' },
  spiky: { t: [[27, 58], [34, 48], [41, 54], [48, 44], [55, 52], [63, 44], [73, 58]], v: 34, back: 'short', spike: 1 },
  curly: { t: [[24, 72], [34, 52], [42, 50], [50, 53], [58, 50], [66, 52], [76, 72]], v: 42, back: 'curly', curl: 1 },
  afro: { t: [[25, 58], [35, 40], [45, 37], [55, 37], [65, 40], [75, 58]], v: 35, back: 'afro', curl: 1 },
  braid: { t: [[27, 66], [36, 50], [44, 53], [52, 47], [60, 52], [67, 48], [73, 66]], v: 37, back: 'braid' },
  wavy: { t: [[23, 86], [33, 56], [44, 40], [56, 40], [67, 56], [77, 86]], v: 32, back: 'wavy', curl: 1 },
  crop: { t: [[28, 50], [37, 37], [46, 35], [55, 36], [64, 37], [72, 50]], v: 32, back: 'short' },
  parted: { t: [[27, 62], [34, 55], [43, 45], [57, 45], [66, 55], [73, 62]], v: 27, back: 'short' },
  thin: { t: [[28, 48], [38, 30], [50, 27], [62, 30], [72, 48]], v: 26, back: 'none' }, bald: { t: null, back: 'none' },
};
const OPEN = { n: 1, h: 0, w: 0.95, s: 1.2, d: 0.8, t: 0.55, x: 0.76 };
const BROW = { n: [0, 0.4], h: [-1.2, -0.6], w: [-2.4, 1.6], s: [-3.2, -3], d: [-2.6, 2], t: [0.6, 1.5], x: [2.6, -1.8] };

export function drawPortrait(c, look, ex = 'n', S = 3) {
  const L = normLook(look), sk = SKIN[L.skin] || L.skin, hair = L.hair, st = P[L.style] || P.messy, acc = (a) => L.acc.includes(a);
  const fem = L.fem !== undefined ? L.fem : L.legs === 'skirt', age = L.age || (L.elder ? 2 : 0);
  const sl = shade(sk, -0.58), hd = shade(hair, -0.34), hl = shade(hair, 0.42), ln = shade(hair, -0.62), T = L.top;
  const path = (f, fill, stroke, w = 0.9) => { c.beginPath(); f(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } };
  const M = (x, y) => c.moveTo(x, y), Q = (a, b, x, y) => c.quadraticCurveTo(a, b, x, y), B = (...a) => c.bezierCurveTo(...a), Z = () => c.closePath();
  const poly = (pts) => () => { pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : M(p[0], p[1]))); Z(); };
  const grad = (y0, y1, a, b) => { const g = c.createLinearGradient(38, y0, 60, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  c.save(); c.scale(S, S); c.lineJoin = c.lineCap = 'round';
  const tilt = () => { c.translate(50, 84); c.rotate(-0.05); c.translate(-50, -84); };

  // back hair
  c.save(); tilt();
  const hg = grad(10, 90, hair, hd), bumps = (pts, r) => { path(() => pts.forEach(([x, y]) => { M(x + r, y); c.arc(x, y, r, 0, 7); }), null, ln, 2); path(() => pts.forEach(([x, y]) => { M(x + r, y); c.arc(x, y, r, 0, 7); }), hd); };
  if (st.back === 'long' || st.back === 'braid') path(() => { M(50, 8); B(18, 8, 20, 40, 18, 104); c.lineTo(82, 104); B(80, 40, 82, 8, 50, 8); }, hd, ln);
  else if (st.back === 'bob') path(() => { M(50, 8); B(16, 8, 18, 44, 20, 74); Q(24, 86, 36, 82); c.lineTo(64, 82); Q(76, 86, 80, 74); B(82, 44, 84, 8, 50, 8); }, hd, ln);
  else if (st.back === 'short') path(() => { M(28, 40); Q(24, 66, 36, 76); c.lineTo(64, 76); Q(76, 66, 72, 40); Z(); }, hd, ln);
  else if (st.back === 'curly') { const a = []; for (let i = 0; i < 8; i++) a.push([20 - Math.sin(i) * 2, 30 + i * 8], [80 + Math.sin(i) * 2, 30 + i * 8]); bumps(a, 8); }
  else if (st.back === 'wavy') { const a = []; for (let i = 0; i < 9; i++) a.push([20 - (i % 2) * 3, 34 + i * 8], [80 + (i % 2) * 3, 34 + i * 8]); bumps(a, 7.5); path(() => { M(20, 40); c.lineTo(20, 104); c.lineTo(80, 104); c.lineTo(80, 40); }, hd); }
  else if (st.back === 'afro') { const a = []; for (let i = 0; i < 15; i++) { const t = Math.PI * (0.82 + (i / 14) * 1.36); a.push([50 + Math.cos(t) * 30, 38 + Math.sin(t) * 27]); } bumps(a, 9); path(() => c.arc(50, 38, 30, 0, 7), hd); }
  if (st.back === 'pony') path(() => { M(64, 18); B(98, 14, 98, 52, 86, 92); Q(82, 72, 74, 52); Z(); }, hg, ln);
  if (st.back === 'twin') for (const s of [-1, 1]) { path(() => { M(50 + s * 22, 30); B(50 + s * 50, 26, 50 + s * 48, 70, 50 + s * 38, 98); Q(50 + s * 34, 78, 50 + s * 24, 56); Z(); }, hg, ln); path(() => c.ellipse(50 + s * 25, 32, 3.4, 5, s * 0.4, 0, 7), L.tie, shade(L.tie, -0.5)); }
  if (st.back === 'bun') { path(() => c.arc(56, 9, 10, 0, 7), hg, ln); path(() => { M(50, 7); Q(56, 13, 63, 6); M(52, 13); Q(58, 17, 64, 12); }, null, hd, 0.8); }
  if (acc('veil') || acc('hijab')) path(() => { M(50, 5); B(12, 5, 16, 50, 12, 104); c.lineTo(88, 104); B(84, 50, 88, 5, 50, 5); }, L.hat || T, shade(L.hat || T, -0.55));
  c.restore();

  // neck + clothes
  path(() => { M(42.5, 72); c.lineTo(42, 92); c.lineTo(58, 92); c.lineTo(57.5, 72); Z(); }, shade(sk, -0.22), sl, 0.7);
  const cloth = (col) => path(() => { M(42, 85); Q(38, 90, 24, 92); Q(11, 95, 8, 106); c.lineTo(92, 106); Q(89, 95, 76, 92); Q(62, 90, 58, 85); Q(50, 94, 42, 85); }, grad(84, 104, shade(col, 0.1), shade(col, -0.2)), shade(col, -0.6));
  if (L.fit === 'hoodie') path(() => { M(33, 90); Q(30, 78, 42, 80); c.lineTo(58, 80); Q(70, 78, 67, 90); Z(); }, shade(T, -0.18), shade(T, -0.6));
  cloth(T);
  const sh = L.shirt, dT = shade(T, -0.3);
  if (['uni', 'suit', 'vest', 'cardigan'].includes(L.fit)) {
    path(poly([[41, 86], [50, 104], [59, 86], [50, 92]]), sh, null); path(poly([[41, 84], [36, 91], [45, 97], [50, 91]]), sh, shade(sh, -0.4), 0.6); path(poly([[59, 84], [64, 91], [55, 97], [50, 91]]), sh, shade(sh, -0.4), 0.6);
    if (L.fit !== 'cardigan') {
      path(poly([[47.4, 92], [52.6, 92], [51.6, 96], [48.4, 96]]), L.tie, shade(L.tie, -0.5), 0.5);
      if (fem && L.fit === 'uni') { path(poly([[48, 94], [39, 90.5], [40, 99]]), L.tie, shade(L.tie, -0.5), 0.6); path(poly([[52, 94], [61, 90.5], [60, 99]]), L.tie, shade(L.tie, -0.5), 0.6); path(poly([[48, 96], [45, 106], [50, 104]]), shade(L.tie, -0.12), null); path(poly([[52, 96], [55, 106], [50, 104]]), shade(L.tie, -0.12), null); }
      else path(poly([[48.4, 96], [46, 106], [54, 106], [51.6, 96]]), L.tie, shade(L.tie, -0.5), 0.5);
    }
    path(poly([[36, 90], [31, 95], [38, 97], [36, 100], [46, 108], [40, 96]]), dT, shade(T, -0.65), 0.6); path(poly([[64, 90], [69, 95], [62, 97], [64, 100], [54, 108], [60, 96]]), dT, shade(T, -0.65), 0.6);
    if (L.fit === 'uni') { path(() => c.arc(72, 99, 2, 0, 7), '#e8c56a', '#7a5a20', 0.5); }
  } else if (L.fit === 'coat' || L.fit === 'track') { path(poly([[41, 83], [33, 90], [44, 100], [50, 94]]), shade(T, 0.14), shade(T, -0.6), 0.7); path(poly([[59, 83], [67, 90], [56, 100], [50, 94]]), shade(T, 0.14), shade(T, -0.6), 0.7); path(() => { M(50, 95); c.lineTo(50, 106); }, null, L.fit === 'track' ? '#f4f0e4' : shade(T, -0.6), 1); }
  else if (L.fit === 'hoodie') { path(() => { M(44, 91); c.lineTo(43.4, 103); M(56, 91); c.lineTo(56.6, 103); }, null, '#f4f0e4', 1.3); }
  else if (L.fit === 'tee') path(() => { M(42, 84); Q(50, 97, 58, 84); Q(50, 91, 42, 84); }, shade(T, 0.25), null);
  if (acc('apron')) { const a = L.apron || '#f5f0e2'; path(poly([[30, 92], [35, 91], [36, 106], [31, 106]]), a, shade(a, -0.4), 0.5); path(poly([[70, 92], [65, 91], [64, 106], [69, 106]]), a, shade(a, -0.4), 0.5); path(poly([[32, 100], [68, 100], [70, 107], [30, 107]]), a, shade(a, -0.4), 0.5); }
  if (acc('scarf')) { const s = L.scarf || '#c9483b'; path(() => { M(35, 85); Q(50, 95, 65, 85); Q(70, 92, 62, 97); Q(50, 102, 38, 97); Q(30, 92, 35, 85); }, s, shade(s, -0.5)); path(() => { M(40, 91); Q(50, 97, 60, 91); }, null, shade(s, -0.3), 0.8); }
  if (acc('camera')) path(() => { M(32, 91); c.lineTo(44, 106); M(68, 91); c.lineTo(56, 106); }, null, '#2a2230', 1.6);

  // head
  c.save(); tilt();
  for (const s of [-1, 1]) if (!acc('hijab') && !acc('veil')) { path(() => c.ellipse(50 + s * 21, 57, 3.6, 5.4, s * 0.15, 0, 7), sk, sl, 0.8); path(() => c.ellipse(50 + s * 21, 57.4, 1.6, 3, s * 0.15, 0, 7), shade(sk, -0.2)); }
  const jaw = age ? (fem ? 1 : 3) : fem ? 0 : 1, face = () => { M(29, 40); B(28, 56, 30 - jaw * 0.2, 66, 38 - jaw * 1.6, 74); Q(45 - jaw * 0.6, 80.6, 50, 81); Q(55 + jaw * 0.6, 80.6, 62 + jaw * 1.6, 74); B(70 + jaw * 0.2, 66, 72, 56, 71, 40); B(70, 14, 30, 14, 29, 40); };
  path(face, grad(40, 82, shade(sk, 0.14), sk), sl, 0.9);
  c.save(); c.beginPath(); face(); c.clip();
  path(() => { M(72, 40); B(70, 62, 62, 76, 48, 82); c.lineTo(76, 84); Z(); }, rgba(shade(sk, -0.3), 0.3));
  if (st.t && !acc('hijab')) { c.save(); c.translate(1, 4); fringe(); c.fillStyle = rgba(shade(sk, -0.45), 0.42); c.fill(); c.restore(); }
  const blush = ex === 'h' ? 0.5 : ex === 's' || ex === 'w' ? 0.34 : 0.24;
  if (!age || fem) for (const s of [-1, 1]) { const g = c.createRadialGradient(50 + s * 14, 65, 0, 50 + s * 14, 65, 6.4); g.addColorStop(0, rgba(mix(sk, '#f0585e', 0.7), blush)); g.addColorStop(1, rgba(sk, 0)); c.fillStyle = g; c.fillRect(30, 56, 40, 18); }
  c.restore();
  if (L.freckles) for (const [x, y] of [[37, 63], [40, 65], [35, 66], [60, 65], [63, 63], [65, 66]]) path(() => c.arc(x, y, 0.55, 0, 7), rgba(shade(sk, -0.4), 0.7));

  // eyes
  const op = OPEN[ex] * (age === 2 ? 0.74 : age ? 0.86 : 1), W = fem ? 6.5 : 6, Hh = (fem ? 7.4 : 6.5) * op, cy = 57, dk = '#22162a';
  for (const s of [-1, 1]) {
    const x = 50 + s * 10.6;
    if (ex === 'h') { path(() => { M(x - W * 0.95, cy + 2); Q(x, cy - 7, x + W * 0.95, cy + 2); }, null, dk, 1.7); if (fem) path(() => { M(x + s * W * 0.9, cy + 1.6); c.lineTo(x + s * (W + 1.8), cy - 0.4); }, null, dk, 1.1); continue; }
    const lid = () => { M(x - s * W, cy + 1); B(x - s * W * 0.7, cy - Hh * 1.05, x + s * W * 0.55, cy - Hh * 1.15, x + s * W, cy - Hh * 0.08); }, low = () => B(x + s * W * 0.7, cy + Hh * 0.92, x - s * W * 0.5, cy + Hh * 0.95, x - s * W, cy + 1);
    c.save(); c.beginPath(); lid(); low(); c.fillStyle = '#fdfbf8'; c.fill(); c.clip();
    const gy = cy - 0.2, rx = W * 0.62 * (ex === 's' ? 0.84 : 1), ry = (fem ? 6.6 : 5.9) * (ex === 's' ? 0.88 : 1) * (age ? 0.86 : 1), g = c.createLinearGradient(0, gy - ry, 0, gy + ry);
    g.addColorStop(0, shade(L.eye, -0.62)); g.addColorStop(0.5, L.eye); g.addColorStop(1, shade(L.eye, 0.5));
    path(() => c.ellipse(x, gy, rx, ry, 0, 0, 7), g, shade(L.eye, -0.7), 0.7); path(() => c.ellipse(x, gy + 0.2, rx * 0.42, ry * 0.48, 0, 0, 7), dk);
    path(() => c.rect(x - 9, cy - Hh * 1.2, 18, Hh * 0.55 + 1), 'rgba(50,30,80,.22)');
    path(() => c.ellipse(x - 1.7, gy - ry * 0.42, 1.55, 1.9, 0, 0, 7), '#fff'); path(() => c.arc(x + 1.7, gy + ry * 0.4, 0.85, 0, 7), 'rgba(255,255,255,.85)');
    if (ex === 'd') path(() => c.ellipse(x, gy + ry * 0.8, rx * 0.9, 1.2, 0, 0, 7), 'rgba(220,240,255,.85)');
    c.restore();
    path(lid, null, dk, fem ? 1.9 : 1.55); path(() => { M(x + s * W, cy - Hh * 0.08); low(); }, null, rgba(shade(sk, -0.7), 0.55), 0.55);
    if (fem) path(() => { M(x + s * W * 0.95, cy - Hh * 0.12); c.lineTo(x + s * (W + 2), cy - Hh * 0.5); M(x + s * W * 0.75, cy - Hh * 0.5); c.lineTo(x + s * (W + 0.8), cy - Hh * 0.95); }, null, dk, 0.9);
    path(() => { M(x - s * W * 0.6, cy - Hh * 0.98); Q(x + s * 1, cy - Hh * 1.42, x + s * W * 0.85, cy - Hh * 0.75); }, null, rgba(shade(sk, -0.6), 0.45), 0.5);
    if (ex === 't' || age === 2) path(() => { M(x - 4, cy + 5.4); Q(x, cy + 7.4, x + 4.4, cy + 5); }, null, rgba(shade(sk, -0.5), 0.45), 0.7);
  }
  // nose, mouth, age lines
  path(() => { M(50.6, 63); Q(51.8, 65.4, 50, 66 + (age && !fem ? 0.8 : 0)); }, null, rgba(sl, 0.75), age && !fem ? 1 : 0.75);
  if (age === 2) path(() => { M(41, 67); Q(39.4, 70, 40.6, 73); M(59, 67); Q(60.6, 70, 59.4, 73); }, null, rgba(sl, 0.42), 0.6);
  const my = 72;
  if (ex === 'h') { path(() => { M(44, my - 1.8); Q(50, my - 0.2, 56, my - 1.8); Q(55, my + 5.2, 50, my + 5.2); Q(45, my + 5.2, 44, my - 1.8); }, '#8e3140', shade(sk, -0.7), 0.7); path(() => c.ellipse(50, my + 3.7, 3, 1.5, 0, 0, 7), '#e8808a'); path(() => { M(45.4, my - 1.2); Q(50, my + 0.4, 54.6, my - 1.2); c.lineTo(54, my + 0.2); Q(50, my + 1.6, 46, my + 0.2); Z(); }, '#fff'); }
  else if (ex === 's') path(() => c.ellipse(50, my + 0.8, 2.1, 2.9, 0, 0, 7), '#8e3140', shade(sk, -0.7), 0.7);
  else path(() => { if (ex === 'n') { M(46.4, my - 0.7); Q(50, my + 1.4, 53.6, my - 0.9); } else if (ex === 'w') { M(45.8, my + 0.6); B(47.6, my - 1.6, 49.8, my + 2, 54, my - 0.4); } else if (ex === 'd') { M(46.4, my + 1.2); Q(50, my - 1.6, 53.6, my + 1.2); } else if (ex === 't') { M(47, my); c.lineTo(53, my + 0.4); } else { M(46, my + 0.6); Q(50, my - 0.8, 54, my + 0.6); } }, null, shade(sk, -0.72), 1.1);
  if (acc('beard')) { path(() => { M(29.5, 58); Q(33, 70, 42, 67.6); Q(50, 65.6, 58, 67.6); Q(67, 70, 70.5, 58); Q(72, 80, 50, 88); Q(28, 80, 29.5, 58); }, grad(60, 90, hair, hd), ln, 0.7); path(() => { M(45, my + 1.4); Q(50, my + 3, 55, my + 1.4); }, null, shade(sk, -0.75), 1.1); }
  if (acc('stache')) path(() => { M(50, 67); Q(42, 66, 38, 71.6); Q(45, 72.4, 50, 69.6); Q(55, 72.4, 62, 71.6); Q(58, 66, 50, 67); }, hair, ln, 0.6);

  // front hair
  function fringe() {
    const t = st.t, n = t.length - 1; c.beginPath(); M(t[0][0], t[0][1]);
    const top = st.back === 'afro' ? 5 : 8, w = st.back === 'afro' ? 4 : 0;
    B(20 - w, 44, 21 - w, top, 50, top); B(79 + w, top, 80 + w, 44, t[n][0], t[n][1]);
    for (let i = n; i > 0; i--) { const a = t[i], b = t[i - 1], e = i === n || i === 1, vx = (a[0] + b[0]) / 2 + (st.skew || 0), vy = e ? Math.min(st.v + 6, a[1], b[1]) : st.v; Q(a[0] - (e ? 0 : 0.8), (a[1] + vy) / 2, vx, vy); Q(b[0] + 0.6, (b[1] + vy) / 2, b[0], b[1]); }
  }
  if (st.t && !acc('hijab')) {
    if (st.spike) path(() => { for (let i = 0; i < 7; i++) { const a = -2.75 + i * 0.41, x = 50 + Math.cos(a) * 24, y = 33 + Math.sin(a) * 23; M(x - 6, y + 5); c.lineTo(50 + Math.cos(a) * 34, 33 + Math.sin(a) * 33); c.lineTo(x + 6, y + 6); } }, hair, ln, 0.9);
    fringe(); c.fillStyle = grad(10, 66, shade(hair, 0.1), hd); c.fill(); c.strokeStyle = ln; c.lineWidth = 1; c.stroke();
    c.save(); fringe(); c.clip();
    path(() => { for (let i = 1; i < st.t.length; i++) { const vx = (st.t[i][0] + st.t[i - 1][0]) / 2; M(50 + (vx - 50) * 0.15, 11); Q(vx - (50 - vx) * 0.25, 22, vx + (st.skew || 0), st.v + 1); } }, null, rgba(ln, 0.4), 0.8);
    if (st.curl) path(() => { for (let i = 0; i < 16; i++) { const x = 26 + ((i * 17) % 50), y = 13 + ((i * 11) % 24); M(x + 3, y); c.arc(x, y, 3, 0, 4.2); } }, null, rgba(hl, 0.35), 0.9);
    else path(() => { M(29, 33); for (let i = 0; i <= 10; i++) { const x = 29 + i * 4.2, y = 26 + ((x - 50) / 21) ** 2 * 6; c.lineTo(x, y - (i % 2 ? 2.6 : 0.8)); } for (let i = 10; i >= 0; i--) { const x = 29 + i * 4.2, y = 26 + ((x - 50) / 21) ** 2 * 6; c.lineTo(x, y + (i % 2 ? 1 : 4.4)); } Z(); }, rgba(hl, 0.62));
    c.restore();
  }
  if (st.back === 'braid') { for (let i = 0; i < 6; i++) path(() => c.ellipse(74 + (i % 2) * 1.6, 68 + i * 6.4, 5, 4.2, i % 2 ? 0.5 : -0.5, 0, 7), i % 2 ? hair : hd, ln, 0.7); path(() => c.rect(71, 103, 8, 2), L.tie); }
  // brows sit over the fringe so every expression reads
  const by = 46.5 - (ex === 's' ? 1 : 0), bw = BROW[ex];
  if (!acc('blindbrow')) for (const s of [-1, 1]) path(() => { const x = 50 + s * 10.6; M(x - s * 5, by + bw[0]); Q(x + s * 1, by - 1.8 + (bw[0] + bw[1]) / 2, x + s * 6, by + bw[1]); }, null, rgba(shade(hair, -0.45), st.t ? 0.72 : 0.9), fem ? 1.2 : 1.8);

  // accessories
  if (acc('glasses')) { const g = L.frame || '#3a3040'; for (const s of [-1, 1]) { path(() => c.roundRect(50 + s * 10.8 - 8.4, 49.5, 16.8, 14.6, 5.6), 'rgba(210,235,255,.13)', g, 1.3); path(() => { M(50 + s * 10.8 - 5, 60); c.lineTo(50 + s * 10.8 - 1, 52); }, null, 'rgba(255,255,255,.4)', 1.1); } path(() => { M(47.8, 55); Q(50, 53.6, 52.2, 55); }, null, g, 1.3); }
  const hat = L.hat || '#2c3a63', hln = shade(hat, -0.6);
  if (acc('cap')) { path(() => { M(23, 32); B(16, 8, 34, 2, 50, 2); B(66, 2, 84, 8, 77, 32); Q(50, 24, 23, 32); }, grad(2, 30, shade(hat, 0.14), hat), hln); path(() => { M(23, 32); Q(50, 23, 77, 32); c.lineTo(76, 37); Q(50, 28, 24, 37); Z(); }, '#e0b650', '#6e5118', 0.6); path(() => { M(25, 37); Q(50, 27, 75, 37); Q(70, 47, 50, 45); Q(30, 47, 25, 37); }, shade(hat, -0.45), '#0e0a18'); path(() => c.arc(50, 17, 4.6, 0, 7), '#ffe28a', '#8a6a24', 0.8); }
  if (acc('chef')) { path(() => { M(26, 34); B(12, 20, 20, 0, 38, 4); B(44, -4, 60, -4, 64, 4); B(82, 0, 88, 20, 74, 34); Q(50, 26, 26, 34); }, '#f7f3ea', '#8d8474'); path(() => { M(38, 14); Q(40, 22, 38, 28); M(60, 12); Q(60, 22, 62, 28); }, null, '#c9c0ae', 0.9); }
  if (acc('beanie')) { path(() => { M(23, 36); B(18, 6, 36, 2, 50, 2); B(64, 2, 82, 6, 77, 36); Z(); }, grad(2, 36, shade(hat, 0.12), hat), hln); path(() => { M(22, 30); Q(50, 21, 78, 30); c.lineTo(78, 40); Q(50, 31, 22, 40); Z(); }, shade(hat, 0.24), hln); path(() => { for (let x = 28; x < 76; x += 6) { M(x, 28 - Math.abs(50 - x) * -0.03); c.lineTo(x, 36); } }, null, rgba(hln, 0.5), 0.7); }
  if (acc('veil')) { path(() => { M(50, 4); B(18, 4, 18, 40, 20, 88); Q(28, 70, 28, 44); Q(50, 24, 72, 44); Q(72, 70, 80, 88); B(82, 40, 82, 4, 50, 4); }, grad(4, 80, shade(hat, 0.14), hat), hln); path(() => { M(27, 46); Q(50, 24, 73, 46); c.lineTo(72, 40); Q(50, 18, 28, 40); Z(); }, '#f7f3ea', '#b8b0a0', 0.6); }
  if (acc('hijab')) { path(() => { M(50, 5); B(14, 5, 18, 50, 24, 82); Q(36, 96, 50, 96); Q(64, 96, 76, 82); B(82, 50, 86, 5, 50, 5); M(50, 31); B(66, 31, 71, 42, 70, 56); Q(68, 76, 50, 81.5); Q(32, 76, 30, 56); B(29, 42, 34, 31, 50, 31); }, null); c.fillStyle = grad(6, 96, shade(hat, 0.14), shade(hat, -0.14)); c.fill('evenodd'); c.strokeStyle = hln; c.lineWidth = 0.9; c.stroke(); path(() => { M(26, 70); Q(46, 92, 72, 82); M(30, 82); Q(48, 95, 68, 89); M(38, 12); Q(28, 24, 27, 44); }, null, rgba(hln, 0.45), 0.9); }
  if (acc('phones')) { const p = L.phones || '#e4573d'; path(() => { M(27, 48); B(18, 2, 82, 2, 73, 48); }, null, '#322c40', 3.4); for (const s of [-1, 1]) path(() => c.ellipse(50 + s * 24, 56, 5, 8, 0, 0, 7), p, shade(p, -0.6), 1); }
  if (acc('bow')) { const b = L.bow || '#e0465a'; for (const s of [-1, 1]) path(() => { M(69, 17); Q(69 + s * 6, 6, 69 + s * 13, 12); Q(69 + s * 14, 22, 69, 17); }, b, shade(b, -0.5)); path(() => c.arc(69, 17, 2.6, 0, 7), shade(b, 0.2), shade(b, -0.5)); }
  if (acc('pin')) path(() => { c.save(); c.translate(66, 40); c.rotate(-0.5); c.rect(-4.4, -1.3, 8.8, 2.6); c.restore(); }, L.pin || '#ffd25e', '#7a5a20', 0.6);
  if (acc('band')) path(() => { M(24, 32); Q(50, 12, 76, 32); c.lineTo(75, 27); Q(50, 7, 25, 27); Z(); }, L.band || '#f4f0e4', 'rgba(60,40,60,.6)', 0.7);
  // emote marks
  if (ex === 'w') path(() => { M(76, 36); Q(81.6, 45, 76, 47); Q(70.4, 45, 76, 36); }, '#a9dcf5', '#3f7fa8', 0.7);
  if (ex === 's') path(() => { M(80, 22); c.lineTo(87, 15); M(83, 30); c.lineTo(92, 27); }, null, '#fff3c4', 1.6);
  if (ex === 't') path(() => { M(78, 30); Q(83, 33, 78, 37); Q(74, 41, 80, 43); }, null, 'rgba(200,215,240,.8)', 1.2);
  c.restore(); c.restore();
}

const cache = new Map();
export const PortraitHooks = { images: {}, register(id, ex, img) { this.images[`${id}.${ex}`] = img; } };
// Returns a cached canvas; painted portraits registered through PortraitHooks take priority.
export function portraitFor(id, look, ex = 'n', size = 288) {
  const hook = PortraitHooks.images[`${id}.${ex}`] || PortraitHooks.images[`${id}.n`];
  if (hook) return hook;
  const k = `${id}.${ex}.${size}`;
  let v = cache.get(k);
  if (!v) { v = canvas(size, size); drawPortrait(v.getContext('2d'), look, ex, size / 100); cache.set(k, v); if (cache.size > 60) cache.delete(cache.keys().next().value); }
  return v;
}
export const dropPortrait = (id) => { for (const k of [...cache.keys()]) if (k.startsWith(`${id}.`)) cache.delete(k); };
