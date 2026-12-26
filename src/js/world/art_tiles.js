// Ground tiles, organic autotile borders, interior wall faces and 2.5D building facades.
// Everything is painted once per map into an offscreen canvas, so the per-frame cost is one blit.
import { shade, mix, int, mixInt, canvas, pixText, textW, rgba } from './art_core.js';
import { hash, rng, TILE } from '../core/context.js';

const T = TILE;
let c, R;
const r = (x, y, w, h, k) => { c.fillStyle = k; c.fillRect(x, y, w, h); };
const jit = (k, a) => shade(k, (R() - 0.5) * a);
const specks = (k, n, a = 0.24) => { for (let i = 0; i < n; i++) r((R() * 31) | 0, (R() * 31) | 0, 1 + ((R() * 2) | 0), 1, jit(k, a)); };
const planks = (k, h, vertical) => {
  for (let i = 0; i < T; i += h) {
    const p = jit(k, 0.13), put = (a, b, w, d, col) => (vertical ? r(b, a, d, w, col) : r(a, b, w, d, col));
    put(0, i, T, h, p); put(0, i, T, 1, shade(p, 0.16)); put(0, i + h - 1, T, 1, shade(p, -0.42));
    for (let j = 0; j < 3; j++) put((R() * 24) | 0, i + 2 + ((R() * (h - 4)) | 0), 4 + ((R() * 8) | 0), 1, shade(p, -0.1));
    if (R() < 0.34) { const s = ((R() * 26) | 0) + 2; put(s, i, 1, h - 1, shade(p, -0.32)); put(s + 1, i + 1, 1, h - 2, shade(p, 0.1)); }
  }
};
const blocks = (k, w, h, gap, a = 0.16) => { r(0, 0, T, T, gap); for (let y = 0, i = 0; y < T; y += h, i++) for (let x = i % 2 ? -w / 2 : 0; x < T; x += w) { const p = jit(k, a); r(x, y, w - 1, h - 1, p); r(x, y, w - 1, 1, shade(p, 0.2)); r(x, y + h - 2, w - 1, 1, shade(p, -0.14)); } };
const grass = (k) => {
  r(0, 0, T, T, k); specks(k, 34, 0.2);
  for (let i = 0; i < 6; i++) { const x = 2 + ((R() * 26) | 0), y = 3 + ((R() * 24) | 0), d = shade(k, -0.2 - R() * 0.12), l = shade(k, 0.2); r(x, y, 1, 3, d); r(x + 2, y, 1, 3, d); r(x + 1, y + 2, 1, 2, d); r(x + 1, y, 1, 2, l); }
};
const GROUND = {
  h: () => { r(0, 0, T, T, '#9a948c'); specks('#9a948c', 46, 0.34); for (let i = 0; i < 5; i++) { const x = (R() * 27) | 0, y = (R() * 27) | 0, k = jit('#857f78', 0.2); r(x, y, 5, 3, k); r(x, y, 4, 1, shade(k, 0.35)); r(x, y + 3, 5, 1, '#68625e'); } },
  j: () => { r(0, 0, T, T, '#e6ecf6'); specks('#e6ecf6', 26, 0.07); for (let i = 0; i < 3; i++) r((R() * 24) | 0, (R() * 30) | 0, 6 + ((R() * 6) | 0), 1, '#ccd6ea'); if (R() < 0.35) r((R() * 28) | 0, (R() * 28) | 0, 3, 2, '#a7a5ae'); },
  H: () => { r(0, 0, T, T, '#5f5b66'); for (let y = 0; y < T; y += 6) { const k = jit('#6b6672', 0.2); r(0, y, T, 5, k); r(0, y, T, 1, shade(k, 0.28)); r(0, y + 5, T, 1, '#3c3943'); for (let i = 0; i < 3; i++) r((R() * 30) | 0, y, 1, 5, '#45414d'); } },
  y: () => { r(0, 0, T, T, '#7f9cc4'); for (let i = 0; i < 7; i++) { const x = (R() * 26) | 0, y = (R() * 26) | 0, k = jit(['#96b4dc', '#8aa6d0', '#a8a0dc'][(R() * 3) | 0], 0.12); r(x, y, 6, 5, k); r(x, y, 6, 1, shade(k, 0.35)); r(x, y, 1, 5, shade(k, 0.22)); } r(0, 31, T, 1, '#64809f'); r(31, 0, 1, T, '#64809f'); },
  N: () => { planks('#ffd070', 8); for (let i = 0; i < 5; i++) r((R() * 28) | 0, (R() * 31) | 0, 3, 1, '#fff6d0'); c.fillStyle = 'rgba(255,240,190,.28)'; c.fillRect(0, 0, T, T); },
  g: () => grass('#74aa55'), G: () => { grass('#6ba04e'); for (let i = 0; i < 7; i++) { const x = (R() * 29) | 0, y = 4 + ((R() * 24) | 0); r(x, y, 1, 4, '#8fc266'); r(x + 1, y + 1, 1, 3, '#548a42'); } },
  f: () => { grass('#74aa55'); for (let i = 0; i < 6; i++) { const x = 2 + ((R() * 27) | 0), y = 3 + ((R() * 25) | 0), k = ['#fff4e6', '#ffd36b', '#f59bb5', '#b8a2f2'][(R() * 4) | 0]; r(x, y + 1, 3, 1, k); r(x + 1, y, 1, 3, k); r(x + 1, y + 1, 1, 1, '#e8953c'); r(x + 1, y + 3, 1, 2, '#4d7f3c'); } },
  a: () => { grass('#5f7d5a'); specks('#4d6450', 20); }, d: () => { r(0, 0, T, T, '#bf9b73'); specks('#bf9b73', 40, 0.26); for (let i = 0; i < 3; i++) { const x = (R() * 28) | 0, y = (R() * 28) | 0; r(x, y, 3, 2, '#a3835f'); r(x, y, 2, 1, '#d9bd96'); } },
  n: () => { r(0, 0, T, T, '#dfca9b'); specks('#dfca9b', 36, 0.16); for (let y = 5; y < T; y += 9) for (let x = 0; x < T; x++) if (Math.sin(x * 0.4 + y) > 0.2) r(x, y + (Math.sin(x * 0.2) > 0 ? 1 : 0), 1, 1, '#cdb584'); },
  b: () => blocks('#b5836b', 16, 8, '#8a6153', 0.2), s: () => { blocks('#c6bfb2', 32, 16, '#9a9388', 0.07); specks('#c6bfb2', 14, 0.12); },
  c: () => { r(0, 0, T, T, '#67627a'); for (let y = 0, i = 0; y < T; y += 8, i++) for (let x = i % 2 ? -4 : 0; x < T; x += 8) { const p = jit('#9c95a6', 0.2); r(x + 1, y, 6, 7, p); r(x, y + 1, 7, 5, p); r(x + 1, y, 5, 1, shade(p, 0.26)); r(x + 1, y + 6, 5, 1, shade(p, -0.22)); } },
  r: () => { r(0, 0, T, T, '#646776'); specks('#646776', 60, 0.16); }, p: () => planks('#a37d58', 8), k: () => { blocks('#a19fa9', 32, 16, '#706d7b', 0.1); specks('#a19fa9', 12, 0.16); },
  w: () => { r(0, 0, T, T, '#3d7ba3'); for (let i = 0; i < 5; i++) r((R() * 24) | 0, (R() * 31) | 0, 6 + ((R() * 9) | 0), 1, jit('#3d7ba3', 0.12)); }, e: () => { r(0, 0, T, T, '#2f5450'); for (let i = 0; i < 5; i++) r((R() * 24) | 0, (R() * 31) | 0, 6 + ((R() * 9) | 0), 1, jit('#2f5450', 0.16)); },
  m: () => { grass('#8a9562'); for (let i = 0; i < 2; i++) { const x = 3 + ((R() * 18) | 0), y = 4 + ((R() * 20) | 0); r(x, y, 9, 4, '#6f8f98'); r(x + 1, y - 1, 7, 6, '#6f8f98'); r(x + 2, y, 4, 1, '#a9c4c8'); } },
  t: () => { r(0, 0, T, T, '#8b8590'); specks('#8b8590', 60, 0.4); for (let x = 2; x < T; x += 11) { r(x, 3, 6, 26, '#4f3b34'); r(x, 3, 6, 1, '#7a5e50'); } for (const y of [8, 21]) { r(0, y, T, 3, '#5a5666'); r(0, y, T, 1, '#d5d6e2'); } },
  o: () => { r(0, 0, T, T, '#a6a3b2'); specks('#a6a3b2', 24, 0.12); r(0, 31, T, 1, '#827f91'); r(31, 0, 1, T, '#827f91'); r(0, 0, T, 1, '#bdbbc8'); },
  W: () => planks('#cf9c68', 8), D: () => planks('#6d4a3c', 8), Z: () => planks('#94613f', 8), Y: () => planks('#dcb074', 8, true),
  T: () => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const p = jit((x + y) % 2 ? '#e9dfc8' : '#b9c7b0', 0.05); r(x * 16, y * 16, 16, 16, p); r(x * 16, y * 16, 16, 1, shade(p, 0.3)); r(x * 16, y * 16 + 15, 16, 1, shade(p, -0.14)); r(x * 16 + 15, y * 16, 1, 16, shade(p, -0.1)); } },
  L: () => { r(0, 0, T, T, '#d8cfbd'); specks('#d8cfbd', 26, 0.1); r(0, 31, T, 1, '#bdb39f'); r(31, 0, 1, T, '#c4baa7'); r(0, 0, T, 1, '#ebe4d6'); },
  q: () => { for (let y = 0; y < T; y += 16) for (let x = 0; x < T; x += 16) { const p = jit('#dfe7e6', 0.05); r(x, y, 16, 16, p); r(x, y + 15, 16, 1, '#b9c7c8'); r(x + 15, y, 1, 16, '#c3d0d0'); r(x + 2, y + 2, 4, 1, '#f7fbfb'); } },
  R: () => { r(0, 0, T, T, '#9c3a45'); for (let y = 0; y < T; y += 8) for (let x = 0; x < T; x += 8) { r(x + 3, y + 2, 2, 4, '#b65560'); r(x + 2, y + 3, 4, 2, '#b65560'); r(x + 7, y + 7, 1, 1, '#d9a45e'); } }, B: () => { r(0, 0, T, T, '#40527f'); for (let y = 0; y < T; y += 8) for (let x = 0; x < T; x += 8) r(x + ((y / 8) % 2 ? 4 : 0), y + 3, 3, 1, '#5a6fa0'); },
  S: () => { blocks('#7f7b8d', 16, 16, '#565266', 0.14); specks('#7f7b8d', 14, 0.2); }, U: () => { blocks('#66706b', 16, 8, '#3d4644', 0.18); for (let i = 0; i < 3; i++) r((R() * 26) | 0, (R() * 28) | 0, 5, 2, '#5f7d52'); },
  i: () => { blocks('#626a86', 32, 32, '#40465f', 0.07); specks('#626a86', 10, 0.14); },
};
const SOFT = new Set('gGfadnwemhj'), GRASS = new Set('gGfam'), WATER = new Set('we'), VOID = new Set(' #~');
const vars = {};
function tileVars(t) {
  if (vars[t]) return vars[t];
  const out = [];
  for (let v = 0; v < 5; v++) {
    const cv = canvas(T, T); c = cv.getContext('2d'); R = rng(t.charCodeAt(0) * 91 + v * 17 + 3); (GROUND[t] || GROUND.L)();
    out.push(new Uint32Array(c.getImageData(0, 0, T, T).data.buffer.slice(0)));
  }
  return (vars[t] = out);
}
// Tileable value noise used to wobble borders between soft materials.
const N = 128, NX = new Float32Array(N * N), NY = new Float32Array(N * N);
(() => {
  const vn = (x, y, s, k) => { const m = N / s, gx = x / s, gy = y / s, x0 = Math.floor(gx), y0 = Math.floor(gy), f = (t) => t * t * (3 - 2 * t), u = f(gx - x0), v = f(gy - y0), h = (a, b) => hash(a % m, b % m, k); return (h(x0, y0) * (1 - u) + h(x0 + 1, y0) * u) * (1 - v) + (h(x0, y0 + 1) * (1 - u) + h(x0 + 1, y0 + 1) * u) * v; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { NX[y * N + x] = (vn(x, y, 8, 1) - 0.5) * 9 + (vn(x, y, 4, 3) - 0.5) * 4; NY[y * N + x] = (vn(x, y, 8, 2) - 0.5) * 9 + (vn(x, y, 4, 4) - 0.5) * 4; }
})();

// Yield at tile boundaries so loading a large outdoor save need not block a whole frame.
export function* paintGround(map) {
  const { w, h } = map, W = w * T, out = new Uint32Array(W * h * T), cv = canvas(W, h * T), ctx = cv.getContext('2d');
  const at = (x, y) => map.g[y < 0 ? 0 : y >= h ? h - 1 : y][x < 0 ? 0 : x >= w ? w - 1 : x];
  // Soft materials meet in organic wobbly borders; quays, piers and paving keep a straight waterline.
  const pickT = (px, py) => {
    const raw = at(px >> 5, py >> 5), i = (((py % N) + N) % N) * N + (((px % N) + N) % N), t = at((px + NX[i]) >> 5, (py + NY[i]) >> 5);
    if (t === raw || VOID.has(t) || (!SOFT.has(t) && !SOFT.has(raw)) || (WATER.has(t) !== WATER.has(raw) && (!SOFT.has(t) || !SOFT.has(raw)))) return raw;
    return t;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!(x % 16)) yield .56 * (y * w + x) / (w * h);
    const t = at(x, y);
    if (t === '~') continue;
    if (VOID.has(t)) { const k = int(t === '#' ? '#cfc4ae' : map.outdoor ? '#0c0a18' : '#100d1c'); for (let j = 0; j < T; j++) out.fill(k, (y * T + j) * W + x * T, (y * T + j) * W + x * T + T); continue; }
    const v = tileVars(t)[(hash(x, y, 5) * 5) | 0];
    let mixed = false;
    for (let j = -1; j < 2 && !mixed; j++) for (let i = -1; i < 2; i++) { const o = at(x + i, y + j); if (o !== t && !VOID.has(o) && (SOFT.has(o) || SOFT.has(t))) { mixed = true; break; } }
    if (!mixed) { for (let j = 0; j < T; j++) out.set(v.subarray(j * T, j * T + T), (y * T + j) * W + x * T); continue; }
    for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) {
      const px = x * T + i, py = y * T + j, k = pickT(px, py, t); let col = tileVars(k)[(hash(x, y, 5) * 5) | 0][j * T + i];
      const G = GRASS.has(k);
      if (WATER.has(k)) {
        let d = 0; for (let q = 1; q < 11; q++) { const u = pickT(px, py - q, t); if (!WATER.has(u)) { d = q; if (u === 'n' || u === 'm') d += 20; break; } }
        if (d && d < 8) { const u = pickT(px, py - d, t); col = int(d === 1 ? '#3a2f35' : GRASS.has(u) || u === 'd' ? (d < 5 ? '#7d6048' : '#5f4a3b') : d < 5 ? '#77727f' : '#57535f'); if ((px + py * 3) % 7 === 0) col = mixInt(col, '#1a1236', 0.2); } else if (d && d < 10) col = mixInt(col, '#dff3f6', 0.6); else if (d > 20) col = d < 25 ? int('#b79f72') : mixInt(col, '#dff3f6', d < 28 ? 0.5 : 0.15);
        else if (!WATER.has(pickT(px - 2, py, t)) || !WATER.has(pickT(px + 2, py, t))) col = mixInt(col, '#dff3f6', 0.3);
      } else if (G) { if (!GRASS.has(pickT(px, py + 2, t))) col = mixInt(col, '#1f3a26', 0.42); else if (!GRASS.has(pickT(px, py - 1, t))) col = mixInt(col, '#e8ffb0', 0.3); }
      else if (GRASS.has(pickT(px, py - 3, t))) col = mixInt(col, '#2a1c36', 0.34);
      out[py * W + px] = col;
    }
  }
  const im = ctx.createImageData(W, h * T); new Uint32Array(im.data.buffer).set(out); ctx.putImageData(im, 0, 0);
  if (map.view === 'mist' || map.view === 'stars') { // islands have an underside: torn earth in the mist, falling light in the sky
    const sky = map.view === 'stars', land = (x, y) => x >= 0 && y >= 0 && x < w && y < h && map.g[y][x] !== '~';
    for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) if (!land(x, y) && land(x, y - 1)) {
      const beam = sky || map.g[y - 1][x] === 'N', X = x * T, Y = y * T;
      for (let i = 0; i < T; i += 2) { const n = hash(x * 16 + (i >> 1), y, 9), d = beam ? 16 + n * 46 : 12 + n * 22 + (hash(x, y, 4) > 0.6 ? 10 : 0), g = ctx.createLinearGradient(0, Y, 0, Y + d); if (beam) { g.addColorStop(0, `rgba(255,222,140,${0.2 + n * 0.25})`); g.addColorStop(1, 'rgba(255,222,140,0)'); } else { g.addColorStop(0, n > 0.5 ? '#4a3a5e' : '#3e3052'); g.addColorStop(0.7, '#2a2040'); g.addColorStop(1, 'rgba(30,22,52,0)'); } ctx.fillStyle = g; ctx.fillRect(X + i, Y, 2, d); }
      if (!beam) { ctx.fillStyle = '#15102a'; ctx.fillRect(X, Y, T, 2); }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (land(x, y)) { ctx.fillStyle = sky || map.g[y][x] === 'N' ? 'rgba(255,240,190,.75)' : 'rgba(220,205,255,.3)'; if (!land(x, y - 1)) ctx.fillRect(x * T, y * T, T, 1); if (!land(x - 1, y)) ctx.fillRect(x * T, y * T, 1, T); if (!land(x + 1, y)) ctx.fillRect(x * T + T - 1, y * T, 1, T); }
  }
  { // cliffs: a lit lip along the top, a dark foot, and a shadow on whatever is below
    const rock = (x, y) => y >= 0 && y < h && x >= 0 && x < w && map.g[y][x] === 'H';
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x * T, Y = y * T;
      if (rock(x, y)) {
        if (!rock(x, y - 1) && y) { const snow = map.g[y - 1][x] === 'j'; for (let i = 0; i < T; i += 2) { const n = hash(x * 16 + (i >> 1), y, 3) * 5; ctx.fillStyle = snow ? '#f2f6ff' : '#b8b0a6'; ctx.fillRect(X + i, Y, 2, 4 + n); ctx.fillStyle = 'rgba(30,24,44,.35)'; ctx.fillRect(X + i, Y + 4 + n, 2, 2); } }
        for (const s of [-1, 1]) if (!rock(x + s, y)) { ctx.fillStyle = s < 0 ? 'rgba(255,244,220,.22)' : 'rgba(20,14,34,.4)'; ctx.fillRect(s < 0 ? X : X + T - 4, Y, 4, T); }
        if (hash(x, y, 8) > 0.72) { ctx.fillStyle = 'rgba(24,18,38,.4)'; ctx.fillRect(X + 6 + hash(x, y, 1) * 16, Y, 2, T); ctx.fillStyle = 'rgba(255,248,230,.16)'; ctx.fillRect(X + 8 + hash(x, y, 1) * 16, Y, 1, T); }
        if (!rock(x, y + 1)) { const g = ctx.createLinearGradient(0, Y + 8, 0, Y + T); g.addColorStop(0, 'rgba(20,14,34,0)'); g.addColorStop(1, 'rgba(20,14,34,.6)'); ctx.fillStyle = g; ctx.fillRect(X, Y + 8, T, T - 8); }
      } else if (rock(x, y - 1)) { const g = ctx.createLinearGradient(0, Y, 0, Y + 16); g.addColorStop(0, 'rgba(20,14,34,.42)'); g.addColorStop(1, 'rgba(20,14,34,0)'); ctx.fillStyle = g; ctx.fillRect(X, Y, T, 16); }
    }
  }
  if (map.outdoor) { // broad painterly light variation
    const n = canvas(24, 18), nx = n.getContext('2d'); for (let y = 0; y < 18; y++) for (let x = 0; x < 24; x++) { nx.fillStyle = hash(x, y, map.id.length) > 0.5 ? 'rgba(255,236,170,.5)' : 'rgba(30,24,90,.5)'; nx.fillRect(x, y, 1, 1); }
    ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.5; ctx.drawImage(n, 0, 0, W, h * T); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  } else paintWalls(ctx, map);
  return cv;
}

// --- Interior walls ---------------------------------------------------------------------------
const WALLS = {
  school: ['#eee4cf', '#7f9a88', '#58453a', 'panel'], blue: ['#e6e3da', '#6f86a8', '#4a4438', 'panel'], wood: ['#a9764f', '#7d5238', '#4b3024', 'wood'], brick: ['#a5644f', '#8b5243', '#4b3024', 'brick'], stone: ['#8a8699', '#747085', '#4a4658', 'stone'],
  plaster: ['#ecd9b4', '#b98456', '#5e4030', 'beam'], manor: ['#66465e', '#48303a', '#2a1a22', 'damask'], sewer: ['#4f5b58', '#434d4b', '#2c3432', 'brick'], clinic: ['#e4eff0', '#8fbcc0', '#54787e', 'panel'], shop: ['#f2e3c4', '#d08a5e', '#6a4432', 'panel'], cafe: ['#5d4238', '#8a5f42', '#3a2620', 'wood'],
  pink: ['#f6dfe0', '#cf8f9f', '#7a4a5a', 'panel'], tech: ['#5a6478', '#434c60', '#2a3040', 'stone'], chapel: ['#c9c3d4', '#a49db4', '#6a6480', 'stone'], dark: ['#2b3052', '#1f2342', '#0f1126', 'panel'], archive: ['#c9b58e', '#8c7350', '#54422e', 'panel'],
  glass: ['#a8ccc4', '#7ea8a0', '#3f6a62', 'panel'],
};
function paintWalls(ctx, map) {
  c = ctx; const { w, h, g } = map, [up, lo, base, kind] = WALLS[map.wall] || WALLS.school;
  const is = (x, y, t) => y >= 0 && y < h && x >= 0 && x < w && g[y][x] === t, floor = (x, y) => y >= 0 && y < h && x >= 0 && x < w && !VOID.has(g[y][x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = x * T, Y = y * T; R = rng(x * 7 + y * 131 + 9);
    if (is(x, y, '#') && !is(x, y - 1, '#')) {
      const rows = is(x, y + 1, '#') ? 2 : 1, H = rows * T, m = H - 22;
      r(X, Y, T, m, up); r(X, Y + m, T, 22, lo);
      if (kind === 'panel' && map.wall === 'glass') { for (let i = 0; i < T; i += 8) { r(X + i, Y, 1, H, shade(up, -0.3)); r(X + i + 1, Y + 2, 3, H - 6, shade(up, 0.22)); } r(X, Y + m, T, 3, shade(lo, 0.2)); }
      if (kind === 'panel') { r(X, Y + m, T, 2, shade(lo, 0.35)); r(X, Y + m + 2, T, 1, shade(lo, -0.35)); r(X + 15, Y + m + 4, 1, 13, shade(lo, -0.2)); r(X + 16, Y + m + 4, 1, 13, shade(lo, 0.18)); r(X, Y + 14, T, 1, shade(up, -0.05)); }
      if (kind === 'wood') { for (let i = 0; i < T; i += 8) { const p = jit(up, 0.1); r(X + i, Y, 8, m, p); r(X + i, Y, 1, m, shade(p, -0.35)); r(X + i + 1, Y, 1, m, shade(p, 0.14)); } r(X, Y + m, T, 2, shade(lo, 0.3)); r(X, Y + m + 2, T, 1, shade(lo, -0.4)); }
      if (kind === 'brick' || kind === 'stone') { const bw = kind === 'brick' ? 12 : 20, bh = kind === 'brick' ? 6 : 11; for (let j = 0, k = 0; j < H; j += bh, k++) for (let i = -((x * T) % bw) - (k % 2 ? bw / 2 : 0); i < T; i += bw) { const p = shade(j > m ? lo : up, (hash(X + i, j, 4) - 0.5) * 0.2), a = Math.max(0, i), e = Math.min(T, i + bw - 1), bb = Math.min(bh - 1, H - j); r(X, Y + j + bh - 1, T, 1, shade(lo, -0.45)); if (e > a) { r(X + a, Y + j, e - a, bb, p); r(X + a, Y + j, e - a, 1, shade(p, 0.16)); if (e < T) r(X + e, Y + j, 1, bb, shade(lo, -0.45)); } } if (map.wall === 'sewer') for (let i = 0; i < 4; i++) r(X + ((R() * 28) | 0), Y + ((R() * H) | 0), 3, 5, '#5d7a50'); }
      if (kind === 'beam') { r(X, Y + m, T, 3, base); r(X, Y + m, T, 1, shade(base, 0.3)); if (x % 3 === 0) { r(X, Y, 5, H, base); r(X, Y, 1, H, shade(base, 0.3)); } }
      if (kind === 'damask') { for (let j = 4; j < m - 6; j += 14) for (let i = 0; i < 2; i++) { const a = X + 5 + i * 16 + ((j / 14) % 2 | 0) * 8 - 4, k = shade(up, 0.13); r(a + 2, Y + j, 2, 9, k); r(a, Y + j + 3, 6, 3, k); r(a + 1, Y + j + 1, 4, 1, k); } r(X, Y + m, T, 2, '#8a6a3c'); r(X + 3, Y + m + 5, 12, 11, shade(lo, -0.2)); r(X + 18, Y + m + 5, 11, 11, shade(lo, -0.2)); r(X + 3, Y + m + 16, 12, 1, shade(lo, 0.2)); r(X + 18, Y + m + 16, 11, 1, shade(lo, 0.2)); }
      r(X, Y + H - 4, T, 4, base); r(X, Y + H - 4, T, 1, shade(base, 0.35)); r(X, Y, T, 3, shade(up, -0.5)); c.fillStyle = 'rgba(26,18,54,.22)'; c.fillRect(X, Y + 3, T, 5);
      for (const s of [-1, 1]) if (!is(x + s, y, '#')) { c.fillStyle = 'rgba(26,18,54,.3)'; c.fillRect(s < 0 ? X : X + T - 3, Y, 3, H); }
    }
    if (floor(x, y)) {
      if (is(x, y - 1, '#')) for (let i = 0; i < 10; i++) { c.fillStyle = `rgba(26,18,54,${0.36 - i * 0.034})`; c.fillRect(X, Y + i, T, 1); }
      for (const s of [-1, 1]) if (!floor(x + s, y) && !is(x + s, y, '#')) for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(26,18,54,${0.3 - i * 0.055})`; c.fillRect(s < 0 ? X + i : X + T - 1 - i, Y, 1, T); }
    } else if (g[y][x] === ' ') { // light rim around the room, like RPG Maker ceiling autotiles
      const e = '#4a4468', f = (a, b) => floor(a, b) || is(a, b, '#');
      if (f(x, y + 1)) { r(X, Y + T - 5, T, 5, e); r(X, Y + T - 5, T, 1, shade(e, 0.35)); } if (f(x, y - 1)) { r(X, Y, T, 5, e); r(X, Y + 4, T, 1, shade(e, -0.4)); }
      if (f(x + 1, y)) { r(X + T - 5, Y, 5, T, e); r(X + T - 5, Y, 1, T, shade(e, 0.35)); } if (f(x - 1, y)) { r(X, Y, 5, T, e); r(X + 4, Y, 1, T, shade(e, 0.35)); }
      if (f(x + 1, y + 1) && !f(x + 1, y) && !f(x, y + 1)) r(X + T - 5, Y + T - 5, 5, 5, e); if (f(x - 1, y + 1) && !f(x - 1, y) && !f(x, y + 1)) r(X, Y + T - 5, 5, 5, e); if (f(x + 1, y - 1) && !f(x + 1, y) && !f(x, y - 1)) r(X + T - 5, Y, 5, 5, e); if (f(x - 1, y - 1) && !f(x - 1, y) && !f(x, y - 1)) r(X, Y, 5, 5, e);
    }
  }
}

// --- Buildings ----------------------------------------------------------------------------------
// b: {w,h,rh, wall, col, roof, rcol, floors, sign, sc, doors:[{x,w}], awn, shop, tower, chimney, ivy, dark}
export function paintBuilding(b) {
  const M = 8, W = b.w * T, H = b.h * T, day = canvas(W + M * 2, H + 34), lit = canvas(W + M * 2, H + 34), oy = 34;
  const rh = Math.round((b.rh ?? 2) * T), wy = oy + rh, wh = H - rh, col = b.col || '#a8614d', rc = b.rcol || '#5b4a63', trim = b.trim || '#efe6d2', glass = b.dark ? '#2c3046' : '#5f8fae';
  c = day.getContext('2d'); R = rng(b.w * 31 + b.h * 7 + (b.sign || 'x').length * 13); const L = lit.getContext('2d'), lights = [];
  const x0 = M, glow = (x, y, w, h, k = '#ffd98a') => { L.fillStyle = k; L.fillRect(x, y, w, h); };
  // walls
  r(x0 - 1, wy, W + 2, wh, shade(col, -0.75)); r(x0, wy, W, wh - 1, col);
  if (b.wall === 'glass') { for (let x = 0; x < W; x += 16) for (let y = 0; y < wh - 8; y += 20) { r(x0 + x + 1, wy + y + 1, 14, 18, shade('#7fb0b4', (R() - 0.5) * 0.2)); if (y > wh * 0.3) for (let i = 0; i < 3; i++) r(x0 + x + 2 + R() * 9, wy + y + 5 + R() * 9, 4, 5, ['#4f8a5a', '#6aa663', '#3f7450'][i]); r(x0 + x + 3, wy + y + 3, 2, 12, 'rgba(255,255,255,.42)'); r(x0 + x, wy + y, 16, 1, trim); r(x0 + x, wy + y, 1, 20, trim); } glow(x0 + 2, wy + 2, W - 4, wh - 12, 'rgba(190,255,214,.55)'); lights.push([W / 2, rh + wh / 2, 120]); }
  else if (b.wall === 'stone') for (let y = 0, i = 0; y < wh; y += 10, i++) for (let x = i % 2 ? -10 : 0; x < W; x += 20) { const p = jit(col, 0.18), a = Math.max(0, x), e = Math.min(W, x + 19); r(x0 + a, wy + y, e - a, 9, p); r(x0 + a, wy + y, e - a, 1, shade(p, 0.2)); r(x0 + a, wy + y + 9, e - a, 1, shade(col, -0.4)); r(x0 + e, wy + y, 1, 9, shade(col, -0.35)); }
  else if (b.wall === 'wood' || b.wall === 'metal') for (let y = 0; y < wh; y += b.wall === 'metal' ? 5 : 7) { const p = jit(col, 0.1); r(x0, wy + y, W, 6, p); r(x0, wy + y, W, 1, shade(p, 0.18)); r(x0, wy + y + (b.wall === 'metal' ? 4 : 6), W, 1, shade(col, -0.34)); }
  else if (b.wall === 'plaster') { for (let i = 0; i < W * 0.8; i++) r(x0 + ((R() * W) | 0), wy + ((R() * wh) | 0), 2, 1, jit(col, 0.12)); const k = b.beam || '#6a4634'; for (let x = 0; x <= W - 5; x += (W - 5) / Math.max(1, Math.round(W / 74))) { r(x0 + (x | 0), wy, 5, wh, k); r(x0 + (x | 0), wy, 1, wh, shade(k, 0.3)); } }
  else for (let y = 0, i = 0; y < wh; y += 5, i++) for (let x = i % 2 ? -5 : 0; x < W; x += 10) { const p = jit(col, 0.2), a = Math.max(0, x), e = Math.min(W, x + 9); r(x0 + a, wy + y, e - a, 4, p); r(x0 + a, wy + y + 4, Math.min(10, W - a), 1, shade(col, -0.28)); }
  const floors = b.floors || Math.max(1, Math.round(wh / 58)), fh = wh / floors;
  for (let f = 1; f < floors; f++) { const y = Math.round(wy + f * fh) - 2; r(x0, y, W, 4, b.wall === 'plaster' ? b.beam || '#6a4634' : trim); r(x0, y, W, 1, shade(trim, 0.4)); r(x0, y + 3, W, 1, shade(col, -0.5)); }
  r(x0, oy + H - 6, W, 5, shade(col, -0.36)); r(x0, oy + H - 6, W, 1, shade(col, -0.1));
  const doors = b.doors || [], isDoor = (i) => doors.some((d) => i >= d.x - (d.w > 1 ? 0 : 0) && i < d.x + (d.w || 1));
  // windows
  for (let f = 0; f < floors; f++) for (let i = 0; i < b.w; i++) {
    const ground = f === floors - 1; if (ground && isDoor(i)) continue; if (b.win === 0) continue;
    if (b.skip && !ground && (i + f) % b.skip === 0) continue;
    const big = ground && b.shop, ww = big ? 28 : 18, hh = Math.min(big ? 27 : 24, fh - 20), X = x0 + i * T + (T - ww) / 2, Y = Math.round(wy + f * fh + (ground ? fh - hh - (big ? 12 : 15) : (fh - hh) / 2 + 2));
    r(X - 2, Y - 2, ww + 4, hh + 4, shade(trim, -0.62)); r(X - 1, Y - 1, ww + 2, hh + 2, trim); r(X + 1, Y + 1, ww - 2, hh - 2, glass);
    r(X + 1, Y + 1, ww - 2, hh * 0.4, shade(glass, 0.24)); r(X + 3, Y + 3, 3, hh - 9, shade(glass, 0.42)); r(X + 8, Y + 4, 1, hh - 12, shade(glass, 0.3));
    if (!big && !b.dark) { const k = ['#f5ead0', '#d98a74', '#8fb2a0', null][(R() * 4) | 0]; if (k) { r(X + 1, Y + 1, 4, hh - 2, k); r(X + ww - 5, Y + 1, 4, hh - 2, k); r(X + 4, Y + 1, 1, hh - 2, shade(k, -0.25)); } }
    if (big) for (let q = 0; q < 4; q++) { const k = b.goods || ['#e6b45a', '#c96a4a', '#7aa06a', '#8a7ac0']; r(X + 3 + q * 6, Y + hh - 8 - (q % 2) * 2, 4, 6 + (q % 2) * 2, k[(R() * k.length) | 0]); }
    if (b.dark && R() < 0.5) { r(X, Y + 4, ww, 4, '#5a4636'); r(X, Y + hh - 9, ww, 4, '#4c3a2e'); }
    r(X + ww / 2 - 1, Y, 2, hh, trim); if (!big) r(X, Y + hh / 2 - 1, ww, 2, trim); r(X - 3, Y + hh, ww + 6, 3, shade(trim, 0.2)); r(X - 3, Y + hh + 3, ww + 6, 1, shade(col, -0.5));
    if (!b.dark ? big || R() < 0.72 : R() < 0.1) { glow(X + 1, Y + 1, ww / 2 - 2, hh - 2); glow(X + ww / 2 + 1, Y + 1, ww / 2 - 2, hh - 2); lights.push([X + ww / 2 - M, Y + hh / 2 - oy, big ? 46 : 26]); }
    if (b.flowers && !big && !ground) { r(X - 2, Y + hh, ww + 4, 4, '#7a5236'); for (let q = 0; q < 7; q++) r(X - 1 + q * 3, Y + hh - 3 + (q % 2), 2, 3, ['#e8697a', '#5f9648', '#ffd36b'][q % 3]); }
  }
  // roof
  if (rh > 0) {
    if (b.roof === 'flat') { r(x0 - 4, oy, W + 8, rh, shade(rc, -0.7)); r(x0 - 3, oy + 1, W + 6, rh - 12, rc); for (let i = 0; i < W / 3; i++) r(x0 + ((R() * W) | 0), oy + 3 + ((R() * Math.max(1, rh - 18)) | 0), 3, 1, jit(rc, 0.14)); r(x0 - 3, oy + 1, W + 6, 3, shade(rc, 0.3)); r(x0 - 5, wy - 11, W + 10, 10, trim); r(x0 - 5, wy - 11, W + 10, 1, shade(trim, 0.5)); r(x0 - 5, wy - 2, W + 10, 2, shade(trim, -0.5)); for (let x = 0; x < W; x += 8) r(x0 + x, wy - 6, 4, 3, shade(trim, -0.22)); if (rh > 40) { r(x0 + W * 0.7, oy + 6, 22, 14, '#4a4658'); r(x0 + W * 0.7 + 1, oy + 7, 20, 5, '#a5a3b3'); r(x0 + W * 0.7 + 1, oy + 12, 20, 7, '#7d7a8d'); } }
    else {
      const ins = b.roof === 'hip' ? Math.min(W * 0.22, rh * 0.7) : 5, steep = rh + 4;
      for (let y = 0; y < steep; y++) { const k = Math.max(0, ins * (1 - y / steep) - 4), row = (y / 7) | 0, p = shade(rc, (0.5 - y / steep) * 0.26 + (hash(row, b.w, 2) - 0.5) * 0.06); r(x0 - 6 + k, oy + y, W + 12 - k * 2, 1, y % 7 === 6 ? shade(rc, -0.45) : y % 7 === 0 ? shade(p, 0.16) : p); }
      for (let y = 0, i = 0; y < steep; y += 7, i++) { const k = Math.max(0, ins * (1 - y / steep) - 4); for (let x = i % 2 ? 6 : 0; x < W + 10 - k * 2; x += 12) { r(x0 - 5 + k + x, oy + y + 1, 1, 5, shade(rc, -0.34)); if (hash(x, i, 8) > 0.74) r(x0 - 4 + k + x, oy + y + 1, 10, 5, shade(rc, (hash(x, i, 9) - 0.5) * 0.24)); } }
      const k0 = Math.max(0, ins - 4); r(x0 - 7 + k0, oy - 3, W + 14 - k0 * 2, 5, shade(rc, -0.5)); r(x0 - 6 + k0, oy - 3, W + 12 - k0 * 2, 2, shade(rc, 0.3));
      r(x0 - 7, wy + 1, W + 14, 5, shade(rc, -0.62)); r(x0 - 7, wy + 1, W + 14, 2, trim);
      if (b.dormer) for (let i = 0; i < b.dormer; i++) { const X = Math.round(x0 + ((i + 0.5) * W) / b.dormer) - 13, Y = wy - 34; r(X, Y + 7, 26, 25, shade(col, -0.7)); r(X + 1, Y + 8, 24, 24, col); for (let q = 0; q < 9; q++) r(X + 12 - q * 1.7, Y + q - 1, 3 + q * 3.4, 2, shade(rc, q < 2 ? 0.25 : -0.2)); r(X + 6, Y + 12, 14, 15, trim); r(X + 8, Y + 14, 10, 11, glass); r(X + 12, Y + 14, 2, 11, trim); if (!b.dark) { glow(X + 8, Y + 14, 4, 11); glow(X + 14, Y + 14, 4, 11); lights.push([X + 13 - M, Y + 19 - oy, 24]); } }
      if (b.chimney) { const X = x0 + W * 0.76; r(X, oy - 20, 16, 32, shade('#8a5a4c', -0.7)); r(X + 1, oy - 19, 14, 30, '#8a5a4c'); for (let y = 0; y < 30; y += 5) r(X + 1, oy - 15 + y, 14, 1, '#6d4438'); r(X - 1, oy - 22, 18, 5, '#5e4a50'); }
    }
    for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(26,18,54,${0.42 - i * 0.045})`; c.fillRect(x0, wy + 5 + i, W, 1); }
  }
  // school clock tower
  if (b.tower) { const X = x0 + W / 2 - 40; r(X, 0, 80, wy + 30, shade(col, -0.75)); for (let y = 0, i = 0; y < wy + 26; y += 5, i++) for (let x = i % 2 ? -5 : 0; x < 78; x += 10) { const a = Math.max(0, x), e = Math.min(78, x + 9); r(X + 1 + a, 2 + y, e - a, 4, jit(col, 0.2)); } r(X - 4, 0, 88, 6, trim); r(X - 4, 5, 88, 2, shade(trim, -0.5)); c.fillStyle = shade(trim, -0.6); c.beginPath(); c.arc(X + 40, 44, 25, 0, 7); c.fill(); c.fillStyle = '#fbf3dc'; c.beginPath(); c.arc(X + 40, 44, 21, 0, 7); c.fill(); L.fillStyle = 'rgba(255,226,150,.65)'; L.beginPath(); L.arc(X + 40, 44, 21, 0, 7); L.fill(); for (let i = 0; i < 12; i++) r(X + 39 + Math.round(Math.sin(i * 0.5236) * 17), 43 + Math.round(Math.cos(i * 0.5236) * 17), 2, 2, '#4a3528'); lights.push([X + 40 - M, 44 - oy, 60]); b.clockAt = [X + 40 - M, 44 - oy]; r(X, wy + 26, 80, 5, trim); r(X, wy + 30, 80, 1, shade(col, -0.6)); }
  // awning, doors, sign
  if (b.awn) { const y = oy + H - 47; for (let x = 0; x < W; x += 8) { const k = (x / 8) % 2 ? '#f7efdd' : b.awn; r(x0 + x, y, 8, 11, k); r(x0 + x, y + 7, 8, 4, shade(k, -0.18)); r(x0 + x + 1, y + 11, 6, 2, shade(k, -0.25)); } r(x0 - 1, y - 1, W + 2, 1, shade(b.awn, -0.6)); r(x0, y, W, 1, shade(b.awn, 0.4)); c.fillStyle = 'rgba(26,18,54,.28)'; c.fillRect(x0, y + 13, W, 5); }
  for (const d of doors) {
    const n = d.w || 1, ww = n * T - 6, hh = b.tower ? 48 : 38, X = x0 + d.x * T + 3, Y = oy + H - hh, k = d.col || b.dcol || '#7a4a32';
    r(X - 4, Y - 5, ww + 8, hh + 5, shade(trim, -0.65)); r(X - 3, Y - 4, ww + 6, hh + 4, trim); r(X - 3, Y - 4, ww + 6, 1, shade(trim, 0.5)); r(X - 1, Y - 1, ww + 2, hh + 1, shade(k, -0.7));
    for (let i = 0; i < n; i++) { const w2 = ww / n, a = X + i * w2; r(a, Y, w2 - (n > 1 ? 1 : 0), hh, k); r(a, Y, w2, 1, shade(k, 0.3)); r(a + 4, Y + 5, w2 - 9, 12, shade(k, -0.5)); r(a + 5, Y + 6, w2 - 11, 10, b.dark ? '#1b1a2a' : '#a9cfdc'); if (!b.dark) glow(a + 5, Y + 6, w2 - 11, 10); r(a + 4, Y + 21, w2 - 9, 12, shade(k, -0.22)); r(a + 5, Y + 22, w2 - 11, 10, shade(k, 0.1)); r(i || n < 2 ? a + 3 : a + w2 - 6, Y + 19, 2, 3, '#f1cf6b'); }
    r(X - 6, oy + H - 3, ww + 12, 3, '#cfc8ba'); r(X - 6, oy + H - 1, ww + 12, 1, '#8b8478');
    if (!b.dark) lights.push([X + ww / 2 - M, Y + 4 - oy, 58]);
    if (n > 1 || b.lampd) for (const e of [X - 11, X + ww + 6]) { r(e, Y + 4, 5, 8, '#2c2638'); r(e + 1, Y + 5, 3, 6, '#ffe6a0'); glow(e + 1, Y + 5, 3, 6, '#fff3c4'); }
  }
  if (b.sign) {
    const d = doors[0] || { x: b.w / 2 - 0.5 }, tw = textW(b.sign), sw = tw + 12, k = b.sc || '#3f3a5c', cx = b.signx ? x0 + b.signx * T : x0 + (d.x + (d.w || 1) / 2) * T, X = Math.round(Math.max(x0 + 1, Math.min(x0 + W - sw - 1, cx - sw / 2))), Y = oy + H - (b.awn ? 63 : b.tower ? 72 : 60);
    r(X - 1, Y - 1, sw + 2, 15, shade(k, -0.75)); r(X, Y, sw, 13, k); r(X, Y, sw, 1, shade(k, 0.35)); r(X, Y + 12, sw, 1, shade(k, -0.4)); r(X + 2, Y + 2, 1, 9, '#e8c56a'); r(X + sw - 3, Y + 2, 1, 9, '#e8c56a'); pixText(c, b.sign, X + 6, Y + 3, '#fff3d6'); pixText(L, b.sign, X + 6, Y + 3, '#ffe9b0');
  }
  if (b.ivy) for (let i = 0; i < b.w * 26; i++) { const x = R() < 0.5 ? R() * 26 : W - R() * 26, y = R() * wh * 0.8; r(x0 + (x | 0), wy + wh - 8 - (y | 0), 3, 3, jit(b.dark ? '#46573f' : '#5c8a48', 0.3)); }
  return { img: day, lit, ox: -M, oy: -oy, lights };
}
export { rgba, mix };
