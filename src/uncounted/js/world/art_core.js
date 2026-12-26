// Low-level pixel-art toolkit: hue-shifted shading, a palette-safe pixel buffer and the Asteria Pixel font.
import { PIXFONT, PIX_W, PIX_H, PIX_CAP } from './font_data.js';
const memo = new Map();
export function rgb(h) {
  let v = memo.get(h);
  if (!v) { const n = parseInt(h.slice(1), 16); v = [n >> 16, (n >> 8) & 255, n & 255]; memo.set(h, v); }
  return v;
}
const hx = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export function mix(a, b, t) { const p = rgb(a), q = rgb(b); return `#${hx(p[0] + (q[0] - p[0]) * t)}${hx(p[1] + (q[1] - p[1]) * t)}${hx(p[2] + (q[2] - p[2]) * t)}`; }
// Shadows drift toward indigo and highlights toward warm cream: the classic hand-painted look.
export const shade = (c, a) => (a < 0 ? mix(c, '#1a1236', -a) : mix(c, '#fff5d8', a));
export const rgba = (c, a) => { const p = rgb(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
const ints = new Map();
export function int(h) { let v = ints.get(h); if (v === undefined) { const p = rgb(h); v = ((255 << 24) | (p[2] << 16) | (p[1] << 8) | p[0]) >>> 0; ints.set(h, v); } return v; }
export function mixInt(c, h, t) {
  const p = rgb(h), r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
  return ((255 << 24) | ((b + (p[2] - b) * t) << 16) | ((g + (p[1] - g) * t) << 8) | (r + (p[0] - r) * t)) >>> 0;
}
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

export class PB {
  constructor(w, h) { this.w = w; this.h = h; this.c = new Uint32Array(w * h); this.r = new Uint8Array(w * h); }
  set(x, y, col, reg = 0) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.c[i] = typeof col === 'string' ? int(col) : col; this.r[i] = reg; }
  clr(x, y) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.c[y * this.w + x] = 0; this.r[y * this.w + x] = 0; } }
  row(y, a, b, col, reg = 0) { for (let x = a; x <= b; x++) this.set(x, y, col, reg); }
  rect(x, y, w, h, col, reg = 0) { for (let j = 0; j < h; j++) this.row(y + j, x, x + w - 1, col, reg); }
  spans(y, list, col, reg = 0) { list.forEach((s, i) => s && this.row(y + i, s[0], s[1], col, reg)); }
  ell(cx, cy, rx, ry, col, reg = 0) { for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) { const k = 1 - ((y - cy) / ry) ** 2; if (k < 0) continue; const d = rx * Math.sqrt(k); this.row(y, Math.round(cx - d), Math.round(cx + d), col, reg); } }
  line(x0, y0, x1, y1, col, reg = 0) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), col, reg); }
  tri(x, y, w, h, dir, col, reg = 0) { for (let j = 0; j < h; j++) { const k = (dir > 0 ? j : h - 1 - j) / h, d = (w / 2) * k; this.row(y + j, Math.round(x - d), Math.round(x + d), col, reg); } }
  tint(x, y, h, t) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (this.c[i]) this.c[i] = mixInt(this.c[i], h, t); }
  // Rim lighting for one region: light from the upper left, shade on the lower right.
  rim(reg, lt = 0.22, dk = 0.28) {
    const { w, h, r } = this, src = this.c.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : r[y * w + x]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (r[i] !== reg) continue;
      if (at(x, y - 1) !== reg) this.c[i] = mixInt(src[i], '#fff5d8', lt);
      else if (at(x, y + 1) !== reg) this.c[i] = mixInt(src[i], '#1a1236', dk);
      else if (at(x + 1, y) !== reg) this.c[i] = mixInt(src[i], '#1a1236', dk * 0.8);
      else if (at(x - 1, y) !== reg) this.c[i] = mixInt(src[i], '#fff5d8', lt * 0.5);
    }
  }
  // Scanline polygon fill, used for vehicle bodies and other slanted shapes.
  poly(pts, col, reg = 0) {
    let lo = 1e9, hi = -1e9; for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= hi; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], yy = y + 0.5; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + ((yy - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
      xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) this.row(y, Math.round(xs[i]), Math.round(xs[i + 1]) - 1, col, reg);
    }
  }
  outline(t = 0.72, col = '#140d26') {
    const { w, h } = this, src = this.c.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (src[i]) continue;
      const n = (y + 1 < h && src[i + w]) || (y > 0 && src[i - w]) || (x > 0 && src[i - 1]) || (x + 1 < w && src[i + 1]);
      if (n) this.c[i] = mixInt(n, col, t);
    }
  }
  blit(ctx, x = 0, y = 0, flip = false) {
    const im = ctx.createImageData(this.w, this.h), d = new Uint32Array(im.data.buffer);
    if (flip) for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) d[j * this.w + i] = this.c[j * this.w + this.w - 1 - i];
    else d.set(this.c);
    ctx.putImageData(im, x, y);
  }
  toCanvas(flip) { const c = canvas(this.w, this.h); this.blit(c.getContext('2d'), 0, 0, flip); return c; }
}

// Asteria Pixel: 5x8 bitmap glyphs shared with the TTF face.
const glyphs = {};
const glyph = (ch) => glyphs[ch] || (glyphs[ch] = (PIXFONT[ch] || PIXFONT['?']).match(/.{5}/g));
export const textW = (t, s = 1) => t.length * (PIX_W + 1) * s - s;
export function pixText(ctx, t, x, y, col, s = 1, shadow) {
  if (shadow) { ctx.fillStyle = shadow; pixText(ctx, t, x + s, y + s, shadow, s); ctx.fillStyle = col; }
  ctx.fillStyle = col;
  let cx = x;
  for (const ch of t) {
    const rows = glyph(ch);
    if (rows) for (let j = 0; j < rows.length; j++) { const r = rows[j]; for (let i = 0; i < r.length; i++) if (r[i] === '#') ctx.fillRect(cx + i * s, y + j * s, s, s); }
    cx += (PIX_W + 1) * s;
  }
  return cx - x;
}
