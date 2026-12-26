// "And One": the opening film of The Uncounted. Drawn live on canvas from the game's own paintings,
// so there is no video to decode and nothing for an older WebView to refuse.
// Every motion is a function of playback time, so pausing and seeking are exact.
import { lantern, light } from '../world/harbour.js';

export const duration = 27;
// Paintings in the order opening.js supplies them.
export const shots = ['arrival', 'supper', 'classroom', 'clock', 'hall', 'shelter', 'gate', 'harbour'];
const { sin, PI, min, max, floor } = Math;
const clamp = (v) => min(1, max(0, v));
const hash = (v) => { const n = Math.sin(v * 543.41 + 64.52) * 237.32; return n - floor(n); };
const ease = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const fade = (t, a, b, d = 0.45) => ease((t - a) / d) * ease((b - t) / d);
const GOLD = '255,173,85', MOON = '154,196,255';

// Shot list: [start, end, x0, y0, zoom0, x1, y1, zoom1]
const CUTS = [
  [0, 3.8, 330, 178, 1.05, 306, 176, 1.16],
  [3.8, 7.5, 330, 190, 1.02, 372, 226, 1.32],
  [7.5, 10.8, 300, 176, 1.04, 420, 196, 1.4],
  [10.8, 13.8, 320, 180, 1.1, 320, 176, 1.75],
  [13.8, 17.2, 320, 180, 1.02, 372, 172, 1.9],
  [17.2, 20.4, 330, 176, 1.02, 214, 176, 1.75],
  [20.4, 23.4, 330, 190, 1.02, 352, 118, 1.5],
  [23.4, 27.01, 320, 176, 1.12, 320, 182, 1.0],
];
const LINES = [
  [0.4, 3.6, 'In Halden, they count everything.'],
  [4.1, 7.2, 'And then they say: “and one”.'],
  [7.9, 10.5, 'Nobody could tell me why.'],
  [11.2, 13.6, 'At eight minutes to midnight'],
  [14.0, 16.9, 'the whole town goes quiet.'],
  [17.6, 20.1, 'Everybody got out, they said.'],
  [20.8, 23.1, 'And the number was right.'],
];
export const filmText = LINES.map((q) => q[2]).join(' ');

function dust(c, t, n, warm) {
  c.save();
  for (let i = 0; i < n; i++) {
    const f = hash(i * 5), x = (hash(i + 4) * 700 + t * 7 * (0.6 + f) + sin(i + t) * 6) % 680 - 20, y = (hash(i * 3 + 26) * 400 + 900 - t * 8 * (0.5 + f)) % 400 - 20;
    c.globalAlpha = 0.22 + 0.2 * sin(i + t * 2); c.fillStyle = warm ? '#ffe2a8' : '#c9dcff'; c.fillRect(x, y, 1 + f, 1 + f);
  }
  c.restore();
}
function leaves(c, t) {
  c.save();
  for (let i = 0; i < 16; i++) {
    const f = hash(i * 7), x = 660 - ((hash(i) * 720 + t * (34 + f * 40)) % 720), y = (hash(i * 3) * 380 + t * (12 + f * 16)) % 390 - 15;
    c.save(); c.translate(x, y); c.rotate(i + t * (1 + f)); c.globalAlpha = 0.7; c.fillStyle = i % 3 ? '#c9583a' : '#e0953f';
    c.beginPath(); c.ellipse(0, 0, 3 + f * 3, (1.6 + f) * Math.abs(sin(t * 2 + i)) + 0.4, 0, 0, 7); c.fill(); c.restore();
  }
  c.restore();
}

const OVER = [
  // The carriage window: lamplight passes over the player.
  (c, t) => { const x = ((t * 330) % 900) - 120; light(c, x, 60, 150, GOLD, 0.28); leaves(c, t); },
  // The third place at the table.
  (c, t, k) => { light(c, 320, 160, 190, GOLD, 0.16 + 0.03 * sin(t * 6)); light(c, 470, 168, 70, '255,240,205', 0.32 * ease((k - 0.3) * 2)); dust(c, t, 22, 1); },
  (c, t) => { dust(c, t, 40, 1); light(c, 560, 60, 220, GOLD, 0.12); },
  // The second hand reaches 11:52 and stays there.
  (c, t, k) => {
    c.save(); c.translate(320, 180); const s = min(1, k * 1.5), step = floor(s * 5) / 5;
    const hand = (a, r, w, col) => { c.save(); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-w, 12); c.lineTo(0, -r); c.lineTo(w, 12); c.fill(); c.restore(); };
    hand((11 + 52 / 60) / 12 * PI * 2, 46, 4, '#291b21'); hand(52 / 60 * PI * 2, 66, 3, '#291b21'); hand((step * 5 - 5) / 60 * PI * 2, 74, 1, '#7b121c'); c.restore();
    c.fillStyle = `rgba(3,8,34,${0.75 * ease((k - 0.72) * 4)})`; c.fillRect(0, 0, 640, 360);
  },
  (c, t, k) => { light(c, 372, 172, 30 + 120 * k * k, MOON, 0.12 + 0.35 * k * k); dust(c, t, 18, 0); },
  // The photograph: a little gate weave, a little silver.
  (c, t) => { for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${hash(i + floor(t * 12)) > 0.5 ? '255,255,255' : '0,0,0'},.08)`; c.fillRect(hash(i * 3 + floor(t * 12)) * 640, hash(i * 7 + floor(t * 12)) * 360, 2, 2); } },
  // Six knocks on the gate. The last is soft.
  (c, t, k) => { const u = t - 20.9; for (let i = 0; i < 6; i++) { const a = u - i * 0.34; if (a > 0 && a < 0.4) light(c, 352, 150, 60 + a * 260, MOON, (i === 5 ? 0.1 : 0.3) * (1 - a / 0.4)); } light(c, 214, 212, 60, GOLD, 0.25 + 0.05 * sin(t * 7)); dust(c, t, 14 + k * 4, 0); },
  (c, t, k) => {
    for (let i = 0; i < 14; i++) lantern(c, 60 + hash(i) * 520 + 8 * sin(t + i), 330 - ((hash(i * 3) * 260 + k * (70 + i * 4)) % 300), 3 + hash(i * 5) * 8, t + i, 0.8);
    c.fillStyle = `rgba(6,8,30,${0.5 * ease((k - 0.12) * 3)})`; c.fillRect(0, 0, 640, 360);
    const a = ease((k - 0.2) * 3); if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.textAlign = 'center'; c.shadowColor = '#02040f'; c.shadowBlur = 14; c.fillStyle = '#fff2d2';
    c.font = '600 46px Cinzel, Georgia, serif'; c.fillText('ASTERIA', 320, 160);
    c.font = '500 19px Cinzel, Georgia, serif'; c.fillStyle = '#f2c987'; c.fillText('W O R L D   B E Y O N D', 320, 190);
    c.globalAlpha = a * ease((k - 0.45) * 3); c.font = 'italic 500 24px Cormorant, Georgia, serif'; c.fillStyle = '#e6ecff'; c.fillText('The Uncounted', 320, 226); c.restore();
  },
];

export function paintFilm(c, frames, t) {
  const W = c.canvas.width, H = c.canvas.height;
  c.setTransform(W / 640, 0, 0, H / 360, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  let i = CUTS.findIndex(([a, b]) => t >= a && t < b); if (i < 0) i = CUTS.length - 1;
  const [a, b, x0, y0, z0, x1, y1, z1] = CUTS[i], k = clamp((t - a) / (b - a)), e = ease(k), z = z0 + (z1 - z0) * e;
  // Keep the camera inside the painting at every zoom.
  const hw = 320 / z, hh = 180 / z, x = min(640 - hw, max(hw, x0 + (x1 - x0) * e)), y = min(360 - hh, max(hh, y0 + (y1 - y0) * e));
  c.fillStyle = '#05060f'; c.fillRect(0, 0, 640, 360);
  c.save(); c.translate(320, 180); c.scale(z, z); c.translate(-x, -y); c.imageSmoothingEnabled = true; c.drawImage(frames[i], 0, 0, 640, 360); OVER[i](c, t, k); c.restore();
  // Dip to black on every cut, a longer one before the quiet.
  const dip = 1 - ease((t - a) / 0.3) * (i === CUTS.length - 1 ? 1 : ease((b - t) / 0.3));
  if (dip > 0) { c.fillStyle = `rgba(4,5,14,${dip})`; c.fillRect(0, 0, 640, 360); }
  const v = c.createRadialGradient(320, 180, 170, 320, 180, 400); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(2,3,12,.72)'); c.fillStyle = v; c.fillRect(0, 0, 640, 360);
  const s = LINES.find(([p, q]) => t >= p && t < q);
  if (s) { c.save(); c.globalAlpha = fade(t, s[0], s[1]); c.font = '600 22px Cormorant, Georgia, serif'; c.textAlign = 'center'; c.shadowColor = '#010515'; c.shadowBlur = 8; c.fillStyle = '#fff5de'; c.fillText(s[2], 320, 316); c.restore(); }
}
