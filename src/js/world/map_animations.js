// Viewport-culled animated layers: water shimmer, waving grass, live clocks, flames, steam, harbour view.
import { hash, TILE as T } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { mix, shade, rgba } from './art_core.js';
import { Weather } from './weather.js';

// Only tiles inside [cam .. cam + view] are ever visited.
export function groundLayer(ctx, map, cx, cy, vw, vh, ms) {
  const t = ms / 1000, x0 = Math.max(0, Math.floor(cx / T)), x1 = Math.min(map.w - 1, Math.floor((cx + vw) / T)), y0 = Math.max(0, Math.floor(cy / T)), y1 = Math.min(map.h - 1, Math.floor((cy + vh) / T));
  if (map.falls) { // a sheet of falling water, with spray at the foot of it
    const [fx, fy, fw, fh] = map.falls, X = fx * T - cx, Y = fy * T - cy, W = fw * T, H = fh * T, g = ctx.createLinearGradient(0, Y, 0, Y + H); g.addColorStop(0, '#5f9cc0'); g.addColorStop(0.8, '#a8d4ea'); g.addColorStop(1, '#eaf8ff'); ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
    for (let i = 0; i < W; i += 4) { const a = hash(i, 71), y = (t * (150 + a * 120) + a * 900) % (H + 60) - 60; ctx.fillStyle = a > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(50,110,150,.35)'; const y0 = Math.max(Y, Y + y), y1 = Math.min(Y + H, Y + y + 40 + a * 50); if (y1 > y0) ctx.fillRect(X + i, y0, 2, y1 - y0); }
    for (let i = 0; i < 26; i++) { const a = hash(i, 72), p = (t * (0.5 + a * 0.6) + a * 7) % 1; ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - p)})`; ctx.beginPath(); ctx.arc(X + ((a * 977) % W), Y + H + 6 - p * 26, 3 + p * 8, 0, 7); ctx.fill(); }
  }
  ctx.lineWidth = 1; ctx.lineCap = 'round';
  for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
    const k = map.g[gy][gx];
    if (k === 'w' || k === 'e') {
      const X = gx * T - cx, Y = gy * T - cy, up = map.g[gy - 1] && map.g[gy - 1][gx], land = up !== k && up !== undefined;
      for (let i = 0; i < 2; i++) {
        const h = hash(gx, gy, i + 3), a = Math.sin(t * 1.5 + h * 6.28 + gx * 0.6), yy = Y + (land ? 14 : 5) + i * 13 + h * 5 + Math.sin(t * 1.1 + gx * 0.8 + gy) * 1.6, xx = X + 2 + h * 9 + a * 3;
        ctx.strokeStyle = k === 'e' ? `rgba(150,210,190,${0.12 + 0.12 * (a + 1)})` : `rgba(214,240,250,${0.16 + 0.17 * (a + 1)})`;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 4, yy - 2.6 * a - 1, xx + 9, yy); ctx.quadraticCurveTo(xx + 13, yy + 2.2 * a, xx + 17, yy); ctx.stroke();
      }
    } else if (k === 'G') {
      const X = gx * T - cx, Y = gy * T - cy;
      for (let i = 0; i < 4; i++) {
        const h = hash(gx, gy, i + 11), bx = X + 3 + ((h * 97) % 26), by = Y + 10 + ((h * 53) % 20), s = Math.sin(t * 2.1 + gx * 0.7 + gy * 0.5 + i * 0.4) * 2.4;
        ctx.strokeStyle = i % 2 ? '#8cc164' : '#4f8b42'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + s * 0.3, by - 5, bx + s, by - 9); ctx.moveTo(bx + 3, by); ctx.quadraticCurveTo(bx + 3 + s * 0.3, by - 4, bx + 4 + s, by - 7); ctx.stroke();
      }
    }
  }
  // post-rain puddles on outdoor paving: fade in with the rain, linger after it
  if (map.outdoor && Weather.wetness() > 0.22) {
    const a = Math.min(0.5, Weather.wetness() * 0.5);
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      const k = map.g[gy][gx];
      if (k !== 'r' && k !== 's' && k !== 'c' && k !== 'b') continue;
      const h = hash(gx, gy, 31);
      if (h < 0.35) continue;
      const X = gx * T - cx + 4 + h * 12, Y = gy * T - cy + 8 + ((h * 61) % 14), rx = 5 + h * 7;
      ctx.fillStyle = `rgba(168,196,228,${(a * (0.5 + h * 0.5)).toFixed(2)})`;
      ctx.beginPath(); ctx.ellipse(X, Y, rx, rx * 0.38, 0, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(232,242,252,${(a * 0.5).toFixed(2)})`;
      ctx.fillRect(X - rx * 0.5, Y - 1, rx * 0.6, 1);
    }
  }
}

const hand = (c, x, y, a, l, w, k) => { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); c.stroke(); };
export function clockFace(c, x, y, r, frozen) {
  const m = frozen ? 0 : AsteriaTime.minutes, h = (frozen ? 1 : AsteriaTime.hours % 12) + m / 60;
  hand(c, x, y, (h / 12) * 6.2832, r * 0.52, r > 14 ? 2.6 : 1.8, '#2a1c20'); hand(c, x, y, (m / 60) * 6.2832, r * 0.8, r > 14 ? 1.8 : 1.1, '#2a1c20');
  c.fillStyle = '#b8323f'; c.fillRect(x - 1, y - 1, 2, 2);
}
// (px,py) = footprint bottom-centre in view space
export const PROP_ANIM = {
  clock(c, px, py, ms, o) {
    const x = px, top = py - 92; clockFace(c, x, top + 19, 9, o.frozen);
    const a = (o.frozen ? 0 : Math.sin(ms / 500)) * 0.34, bx = x + Math.sin(a) * 25, by = top + 41 + Math.cos(a) * 25;
    c.strokeStyle = '#e0b650'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, top + 41); c.lineTo(bx, by); c.stroke();
    c.fillStyle = '#7a5a20'; c.beginPath(); c.arc(bx, by, 5, 0, 7); c.fill(); c.fillStyle = '#f1cf6b'; c.beginPath(); c.arc(bx, by, 4, 0, 7); c.fill(); c.fillStyle = '#fff6cf'; c.fillRect(bx - 2, by - 2, 2, 1);
  },
  fountain(c, px, py, ms) {
    const t = ms / 1000, X = px, Y = py - 116; c.fillStyle = 'rgba(224,244,252,.85)';
    for (let i = 0; i < 14; i++) { const p = (t * 0.9 + i / 14) % 1, s = i % 2 ? 1 : -1, w = 8 + (i % 5) * 3.6; c.fillRect(X - 1 + s * w * p, Y + 26 - Math.sin(p * 3.14) * 13 + p * 18, 2, 2); }
    for (let i = 0; i < 16; i++) { const p = (t * 1.2 + i / 16) % 1, s = i % 2 ? 1 : -1; c.fillRect(X - 1 + s * (22 + p * 9), Y + 47 + p * 30, 1, 3); }
    c.strokeStyle = 'rgba(224,244,252,.5)'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.ellipse(X, Y + 80, 18 + p * 30, 6 + p * 11, 0, 0, 7); c.stroke(); } c.globalAlpha = 1;
  },
  flames(c, px, py, ms) { [-10, -2, 6].forEach((dx, i) => { const f = Math.sin(ms / 90 + i * 2.1) * 1.2, x = px + dx + 2, y = py - 40; c.fillStyle = '#ff9a3c'; c.beginPath(); c.ellipse(x + f * 0.4, y - 2, 2.2, 4 + f * 0.6, 0, 0, 7); c.fill(); c.fillStyle = '#fff1b0'; c.fillRect(x - 1, y - 3, 2, 3); }); },
  steam(c, px, py, ms) { for (let i = 0; i < 3; i++) { const p = (ms / 1900 + i / 3) % 1; c.fillStyle = `rgba(255,255,255,${0.32 * (1 - p)})`; c.beginPath(); c.arc(px - 5 + i * 4 + Math.sin(p * 6 + i) * 3, py - 46 - p * 18, 2 + p * 3, 0, 7); c.fill(); } },
  washer(c, px, py, ms) { const a = ms / 260; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.6; c.beginPath(); c.arc(px, py - 17, 4.6, a, a + 2); c.stroke(); c.beginPath(); c.arc(px, py - 17, 4.6, a + 3.1, a + 4.6); c.stroke(); },
  notes(c, px, py, ms) { for (let i = 0; i < 2; i++) { const p = (ms / 2600 + i / 2) % 1; c.globalAlpha = 1 - p; c.fillStyle = '#ffe39a'; const x = px + 6 + Math.sin(p * 7 + i) * 5, y = py - 38 - p * 22; c.fillRect(x, y, 3, 2); c.fillRect(x + 2, y - 5, 1, 6); c.fillRect(x + 2, y - 5, 3, 1); } c.globalAlpha = 1; },
};

const SKY = [[0, '#121a40', '#232c5c'], [5, '#2f3768', '#b87a86'], [6.5, '#7fa3cf', '#f7c9a0'], [9, '#77b5e0', '#cfe9f2'], [15, '#6fb0de', '#d4ecf2'], [17.3, '#7a93c9', '#ffc58a'], [18.8, '#5a4f8f', '#f58f6c'], [20, '#2a2a5e', '#6a4a7e'], [22, '#141b42', '#262f60'], [24, '#121a40', '#232c5c']];
export function skyAt(h, wet, season = 0) {
  let i = 0; while (i < SKY.length - 2 && h >= SKY[i + 1][0]) i++;
  const [a, b] = [SKY[i], SKY[i + 1]], t = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0]))), top = mix(a[1], b[1], t), low = mix(a[2], b[2], t);
  const out = wet ? [mix(top, '#6a7488', 0.6), mix(low, '#8a93a4', 0.6)] : [top, low];
  if (season === 1) return [mix(out[0], '#4ca0e8', 0.16), mix(out[1], '#ffd9a0', 0.12)];
  if (season === 2) return [mix(out[0], '#c77f56', 0.12), mix(out[1], '#f2b06a', 0.16)];
  if (season === 3) return [mix(out[0], '#b9d2f0', 0.24), mix(out[1], '#e8effa', 0.24)];
  return out;
}
// The sea view behind the rooftop observatory: 12 harbour lamps (13 while the count is wrong).
export function harbourView(c, x, y, w, h, hour, ms, lamps, wet, season = 0) {
  const [a, b] = skyAt(hour, wet, season), g = c.createLinearGradient(0, y, 0, y + h * 0.62), t = ms / 1000, night = hour >= 18.5 || hour < 6, dark = night ? 0.62 : hour > 17 ? 0.25 : 0;
  g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h);
  if (night && !wet) for (let i = 0; i < 70; i++) { const tw = Math.sin(t * 2 + i * 1.7); c.fillStyle = `rgba(255,250,230,${0.35 + 0.3 * tw})`; c.fillRect(x + hash(i, 1) * w, y + hash(i, 2) * h * 0.46, 1 + (i % 9 === 0 ? 1 : 0), 1); }
  const hz = y + h * 0.56, hill = (k, amp, off, s) => { c.fillStyle = k; c.beginPath(); c.moveTo(x, hz + 4); for (let i = 0; i <= w; i += 8) c.lineTo(x + i, hz - off - (Math.sin(i * s) + Math.sin(i * s * 2.7 + 1) * 0.5) * amp); c.lineTo(x + w, hz + 4); c.fill(); };
  hill(mix(b, '#3a3f6a', 0.45 + dark * 0.4), 11, 18, 0.011); hill(mix(b, '#262b52', 0.62 + dark * 0.3), 7, 6, 0.019);
  const sea = c.createLinearGradient(0, hz, 0, y + h); sea.addColorStop(0, mix(shade(b, -0.25), '#2f5f88', 0.5)); sea.addColorStop(1, mix('#28527a', '#0f1a3c', dark + 0.1)); c.fillStyle = sea; c.fillRect(x, hz, w, y + h - hz);
  c.lineWidth = 1; for (let i = 0; i < 34; i++) { const s = Math.sin(t * 1.3 + i * 2), yy = hz + 5 + ((i * 13) % Math.max(8, h * 0.4)), xx = x + ((i * 97) % w) + s * 5; c.strokeStyle = `rgba(210,235,250,${0.1 + 0.1 * (s + 1)})`; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 7, yy - 2 * s, xx + 15, yy); c.stroke(); }
  const py = hz + h * 0.13, px0 = x + w * 0.16, gap = (w * 0.56) / 11; c.fillStyle = mix('#5a4636', '#1a1430', dark); c.fillRect(px0 - 12, py, gap * 11 + 24, 3);
  for (let i = 0; i < 13; i++) {
    if (i === 12 && lamps < 13) break;
    const lx = i === 12 ? px0 + gap * 13.4 : px0 + gap * i, cold = i === 12, k = cold ? '#bfe3ff' : '#ffcf7a', fl = 0.85 + 0.15 * Math.sin(t * (cold ? 5 : 2.4) + i);
    if (!cold) { c.fillStyle = '#2a2036'; c.fillRect(lx - 1, py - 13, 2, 14); }
    if (night || hour > 16.8) { const r = cold ? 13 : 10, rg = c.createRadialGradient(lx, py - 14, 0, lx, py - 14, r); rg.addColorStop(0, rgba(k, 0.85 * fl)); rg.addColorStop(1, rgba(k, 0)); c.fillStyle = rg; c.fillRect(lx - r, py - 14 - r, r * 2, r * 2); c.fillStyle = rgba(k, 0.4 * fl); for (let q = 0; q < 6; q++) c.fillRect(lx - 1 + Math.sin(t * 3 + q + i) * 1.5, py + 6 + q * 5, 2, 3); }
    c.fillStyle = night ? '#fff6d8' : '#d9c79a'; c.fillRect(lx - 1.5, py - 16, 3, 4);
  }
}
