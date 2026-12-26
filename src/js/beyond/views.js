// Moving backgrounds behind the islands: violet mist, and open sky. Two prepared layers each, so a frame is a few blits.
import { canvas } from '../world/art_core.js';
import { hash } from '../core/context.js';
const L = {};
function layer(key, w, h, f) { if (!L[key]) { L[key] = canvas(w, h); f(L[key].getContext('2d'), w, h); } return L[key]; }
const stars = (c, w, h, n, seed, hues) => { for (let i = 0; i < n; i++) { const a = hash(i, seed); c.globalAlpha = 0.25 + hash(i, seed + 2) * 0.75; c.fillStyle = hues[i % hues.length]; const s = a > 0.94 ? 2 : 1; c.fillRect((a * w) | 0, (hash(i, seed + 1) * h) | 0, s, s); } c.globalAlpha = 1; };
const tile = (c, im, dx, dy, W, H) => { const x0 = -(((dx % im.width) + im.width) % im.width), y0 = -(((dy % im.height) + im.height) % im.height); for (let y = y0; y < H; y += im.height) for (let x = x0; x < W; x += im.width) c.drawImage(im, Math.round(x), Math.round(y)); };
const cloud = (hue) => (c, w, h) => { for (let i = 0; i < 22; i++) { const r = 40 + hash(i, 5) * 60, X = hash(i, 6) * w, Y = hash(i, 7) * h; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const g = c.createRadialGradient(X + ox, Y + oy, 0, X + ox, Y + oy, r); g.addColorStop(0, `rgba(${hue},.17)`); g.addColorStop(1, `rgba(${hue},0)`); c.fillStyle = g; c.fillRect(X + ox - r, Y + oy - r, r * 2, r * 2); } } };

export function wildView(c, kind, cx, cy, W, H, mapH, ms) {
  const t = ms / 1000, g = c.createLinearGradient(0, 0, 0, H);
  if (kind === 'mist') {
    g.addColorStop(0, '#1c1638'); g.addColorStop(1, '#3a2c5c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    tile(c, layer('ms', 360, 260, (x, w, h) => stars(x, w, h, 120, 3, ['#cdb8ff', '#ffe2b0', '#a8c8ff'])), cx * 0.25, cy * 0.25, W, H);
    tile(c, layer('mc', 420, 300, cloud('168,140,220')), cx * 0.5 + t * 7, cy * 0.5, W, H); tile(c, layer('md', 380, 280, cloud('110,130,200')), cx * 0.75 - t * 11, cy * 0.75 + 60, W, H); return;
  }
  const up = 1 - Math.max(0, Math.min(1, cy / Math.max(1, mapH - H))); // 0 at the lighthouse, 1 at the top
  g.addColorStop(0, '#04051a'); g.addColorStop(1, up > 0.5 ? '#0a0d30' : '#1c2458'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  tile(c, layer('ss', 400, 300, (x, w, h) => stars(x, w, h, 210, 11, ['#ffffff', '#bcd2ff', '#ffe6bc'])), cx * 0.12, cy * 0.12, W, H);
  tile(c, layer('sc', 460, 340, cloud('70,90,190')), cx * 0.3 + t * 3, cy * 0.3, W, H); tile(c, layer('s2', 300, 260, (x, w, h) => stars(x, w, h, 50, 23, ['#ffd99a', '#ffffff'])), cx * 0.4, cy * 0.4, W, H);
  // the round thing at the top, and the town at the bottom
  const r = 46 + up * 46, X = W * 0.68 - cx * 0.05, Y = H * 0.26 + (1 - up) * H * 0.1, d = c.createRadialGradient(X - r * 0.3, Y - r * 0.3, r * 0.1, X, Y, r); d.addColorStop(0, '#f4f6ff'); d.addColorStop(0.75, '#c2cbe8'); d.addColorStop(1, '#8f9acb'); c.globalAlpha = 0.35 + up * 0.45; c.fillStyle = d; c.beginPath(); c.arc(X, Y, r, 0, 7); c.fill(); c.globalAlpha = 1;
  if (up < 0.6) { const a = 1 - up / 0.6, by = H - 14 + up * 90; c.globalAlpha = a; c.fillStyle = '#080a1e'; c.fillRect(0, by, W, 60); for (let i = 0; i < 40; i++) { c.fillStyle = i % 5 ? '#ffc878' : '#fff0c0'; c.globalAlpha = a * (0.6 + 0.4 * Math.sin(t * 2 + i)); c.fillRect((hash(i, 40) * W) | 0, by + 3 + hash(i, 41) * 9, 2, 1); } c.globalAlpha = 1; }
}
