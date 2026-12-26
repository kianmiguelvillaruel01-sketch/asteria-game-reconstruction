// HD-2D renderer. Pixel layer (internal ~360p) -> integer upscale -> smooth light, fog, bloom and depth pass.
import { G, TILE as T, clamp, hash, rng, lerp } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { canvas, mix, rgb, rgba, shade, pixText, textW } from './art_core.js';
import { PROPS, propSprite } from './art_props.js';
import { paintGround, paintBuilding } from './art_tiles.js';
import { drawSheet } from './art_characters.js';
import { groundLayer, PROP_ANIM, skyAt, harbourView, clockFace } from './map_animations.js';
import { Weather, SEASONS } from './weather.js';
import { Traffic } from './traffic.js';
import { drawDrivers } from './drivers.js';
import { Critters } from './critters.js';
import { wildView } from '../beyond/views.js';
import { Field } from '../beyond/field.js';
import { Magic } from '../beyond/magic.js';
import { Aware } from '../gameplay/awareness.js';

const SEASON_TREE = { cherry: ['cherry', 'oak', 'maple', 'bare'], maple: ['oak', 'oak', 'maple', 'bare'], oak: ['oak', 'oak', 'maple', 'bare'] };
// Settled snow: follows the top edge of any sprite column by column. Cached per image.
const caps = new Map();
function snowCap(img, deep, fade) {
  let v = caps.get(img); if (v) return v; v = canvas(img.width, img.height); const c = v.getContext('2d'), W = img.width, H = img.height; c.drawImage(img, 0, 0); const d = c.getImageData(0, 0, W, H).data;
  for (let x = 0; x < W; x++) { let y = 0; while (y < H && d[(y * W + x) * 4 + 3] < 200) y++; if (y > H * 0.8) continue; const n = deep + ((x * 13) % 7 > 3 ? 1 : 0); c.fillStyle = '#f7faff'; c.fillRect(x, y, 1, n); c.fillStyle = '#c3d3ea'; c.fillRect(x, y + n, 1, 1); if (fade) { c.fillStyle = 'rgba(240,246,255,.62)'; for (let k = n + 1; k < fade; k += 2) if (hash(x >> 1, k >> 1, 3) > k / fade) c.fillRect(x, y + k, 1, 2); } }
  if (caps.size > 260) caps.clear(); caps.set(img, v); return v;
}

const AMB = [[0, '#2f356b'], [4.5, '#3a3d76'], [6, '#a08cae'], [7.5, '#e8dfec'], [9.5, '#ffffff'], [14.5, '#fffdf4'], [16.5, '#ffe3b4'], [18, '#f2ad8e'], [19.3, '#8f6fa4'], [20.5, '#4e4d90'], [22, '#343a74'], [24, '#2f356b']];
export function ambientAt(h) { let i = 0; while (i < AMB.length - 2 && h >= AMB[i + 1][0]) i++; const a = AMB[i], b = AMB[i + 1]; return mix(a[1], b[1], clamp((h - a[0]) / (b[0] - a[0]), 0, 1)); }
const lum = (k) => { const p = rgb(k); return (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 255; };

const radials = new Map();
function radial(k) {
  let v = radials.get(k);
  if (!v) { v = canvas(64, 64); const c = v.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, rgba(k, 1)); g.addColorStop(0.35, rgba(k, 0.55)); g.addColorStop(0.7, rgba(k, 0.16)); g.addColorStop(1, rgba(k, 0)); c.fillStyle = g; c.fillRect(0, 0, 64, 64); radials.set(k, v); }
  return v;
}
let fogTile, rainTile, vig, vigKey;
function noiseTile() { // tileable soft fog
  const v = canvas(256, 128), c = v.getContext('2d'), r = rng(77);
  for (let i = 0; i < 46; i++) { const x = r() * 256, y = r() * 128, s = 22 + r() * 40, a = 0.05 + r() * 0.1; for (const dx of [-256, 0, 256]) for (const dy of [-128, 0, 128]) { const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s); g.addColorStop(0, `rgba(226,230,246,${a})`); g.addColorStop(1, 'rgba(226,230,246,0)'); c.fillStyle = g; c.fillRect(x + dx - s, y + dy - s, s * 2, s * 2); } }
  return v;
}
function rainSheet() { const v = canvas(160, 160), c = v.getContext('2d'), r = rng(5); for (let i = 0; i < 46; i++) { const x = r() * 160, y = r() * 160, l = 9 + r() * 9; c.strokeStyle = `rgba(206,224,248,${0.2 + r() * 0.3})`; for (const dx of [0, -160, 160]) for (const dy of [0, -160, 160]) { c.beginPath(); c.moveTo(x + dx, y + dy); c.lineTo(x + dx - l * 0.3, y + dy + l); c.stroke(); } } return v; }

const BALLOON = {
  '!': (c, x, y) => { c.fillStyle = '#d8323f'; c.fillRect(x + 9, y + 3, 3, 6); c.fillRect(x + 9, y + 11, 3, 2); }, '?': (c, x, y) => pixText(c, '?', x + 8, y + 4, '#3f5fc0'),
  '…': (c, x, y, f) => { c.fillStyle = '#4a4458'; for (let i = 0; i < 3; i++) if (f % 4 > i) c.fillRect(x + 5 + i * 5, y + 8, 2, 2); }, '♪': (c, x, y, f) => { c.fillStyle = '#4f8f4a'; const o = f % 2; c.fillRect(x + 8, y + 9 - o, 4, 3); c.fillRect(x + 11, y + 3 - o, 1, 7); c.fillRect(x + 11, y + 3 - o, 4, 2); },
  '♥': (c, x, y) => { c.fillStyle = '#e0465a'; c.fillRect(x + 6, y + 5, 4, 3); c.fillRect(x + 11, y + 5, 4, 3); c.fillRect(x + 6, y + 7, 9, 2); c.fillRect(x + 8, y + 9, 5, 2); c.fillRect(x + 10, y + 11, 1, 1); }, z: (c, x, y, f) => pixText(c, f % 2 ? 'Z' : 'ZZ', x + (f % 2 ? 8 : 5), y + 4, '#5a6a9a'),
};

export const Renderer = {
  S: 2, VW: 640, VH: 360, q: 0, slow: 0, map: null, parts: [],

  init(cv) { this.f = cv; this.fc = cv.getContext('2d', { alpha: false }); this.wcv = canvas(640, 360); this.wc = this.wcv.getContext('2d'); this.lcv = canvas(160, 90); this.lc = this.lcv.getContext('2d'); this.bcv = canvas(80, 45); this.bc = this.bcv.getContext('2d'); this.hcv = canvas(160, 90); this.hc = this.hcv.getContext('2d'); fogTile = noiseTile(); rainTile = rainSheet(); this.resize(); },
  resize() {
    const dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.max(320, innerWidth * dpr), H = Math.max(240, innerHeight * dpr), short = Math.min(W, H);
    let k = Math.max(1, Math.round(short / 372)); // device pixels per game pixel
    // Phones default to a 2x buffer: each game pixel still lands on exactly k device pixels.
    const cap = Settings.gfx === 'saver' ? 1 : Settings.gfx === 'high' ? 3 : matchMedia('(pointer: coarse)').matches ? 2 : 3;
    const S = Math.max(1, Math.min(cap, k) - this.q);
    this.VW = Math.ceil(W / k); this.VH = Math.ceil(H / k); this.S = S; this.k = k / dpr;
    this.f.width = this.VW * S; this.f.height = this.VH * S; this.wcv.width = this.VW; this.wcv.height = this.VH;
    this.lcv.width = Math.ceil(this.VW / 4); this.lcv.height = Math.ceil(this.VH / 4); this.bcv.width = Math.ceil(this.VW / 6); this.bcv.height = Math.ceil(this.VH / 6); this.hcv.width = this.lcv.width; this.hcv.height = this.lcv.height; vigKey = '';
  },
  // Drops the upscale factor when a weak phone cannot hold frame rate.
  pace(dt) { if (dt > 0.030) this.slow++; else if (this.slow > 0) this.slow -= 0.5; if (this.slow > 36 && this.q < 2 && this.S > 1) { this.q++; this.slow = 0; this.resize(); } },
  toWorld(clientX, clientY, cam) { const r = this.f.getBoundingClientRect(); return [((clientX - r.left) / r.width) * this.VW + cam.x, ((clientY - r.top) / r.height) * this.VH + cam.y]; },

  grounds: new Map(),
  setMap(m) {
    // Doorways still need synchronous setup; Continue schedules the same work in slices.
    const build = this.prepareMap(m);
    while (!build.next().done) { /* drain */ }
  },
  *prepareMap(m) {
    this.map = m; m.petals = Weather.season() !== 1 && m.props.some((p) => p.o.kind === 'cherry');
    let base = m.id !== 'quiet' && !m.edited && this.grounds.get(m.id);
    if (!base) {
      base = yield* paintGround(m);
      if (m.id !== 'quiet' && !m.edited) {
        this.grounds.set(m.id, base);
        if (this.grounds.size > 4) this.grounds.delete(this.grounds.keys().next().value);
      }
    }
    yield .56;
    this.ground = canvas(base.width, base.height); const c = this.ground.getContext('2d'); c.drawImage(base, 0, 0); this.sprites = []; this.lights = []; this.sky = []; this.litB = [];
    if (m.outdoor) this.dress(c, m);
    const shadow = (x, y, rx, ry, a) => { c.fillStyle = `rgba(4,3,12,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
    const white = m.outdoor && Weather.snowy() && Settings.surface, S = Weather.season();
    let index = 0;
    for (const b of m.blds) {
      yield .59 + .21 * index++ / m.blds.length;
      const s0 = b._s || (b._s = paintBuilding(b)), s = white ? { ...s0, img: snowCap(s0.img, 9, Math.round((b.rh ?? 2) * T * 0.7)) } : s0, X = b.x * T, Y = b.y * T, W = b.w * T, H = b.h * T;
      c.fillStyle = 'rgba(14,8,36,.3)'; c.beginPath(); c.moveTo(X + W, Y + H * 0.42); c.lineTo(X + W + 20, Y + H * 0.42 + 16); c.lineTo(X + W + 20, Y + H + 3); c.lineTo(X + 6, Y + H + 7); c.lineTo(X, Y + H); c.lineTo(X + W, Y + H); c.fill();
      this.sprites.push({ img: s.img, x: X + s.ox, y: Y + s.oy, w: s.img.width, h: s.img.height, base: Y + H - 2, b }); this.litB.push({ img: s.lit, x: X + s.ox, y: Y + s.oy });
      s.lights.forEach(([lx, ly, r]) => this.lights.push({ x: X + lx, y: Y + ly, r, k: '#ffcf86', win: 1 }));
    }
    index = 0;
    for (const p of m.props) {
      if (!(index++ % 6)) yield .8 + .2 * index / m.props.length;
      const d = PROPS[p.n], kd = m.outdoor && SEASON_TREE[p.o.kind] ? SEASON_TREE[p.o.kind][S] : p.o.kind; if (p.n === 'leaves' && S !== 2 && !(S === 0 && kd === 'cherry')) continue;
      let img = propSprite(p.n, kd === p.o.kind ? p.o : { ...p.o, kind: kd }); if (white && !d.wall && !d.flat && !d.bob && d.h > 20) img = snowCap(img, 3, 0); const bx = (p.x + d.fw / 2) * T, by = (p.y + d.fh) * T;
      if (d.wall) { const y = d.h >= 58 ? by - d.h : p.y * T + 6; c.drawImage(img, p.x * T + (d.fw * T - d.w) / 2, y); if (d.sky) this.sky.push([p.x * T + d.sky[0], y + d.sky[1], d.sky[2], d.sky[3], (p.y + d.fh) * T, !!p.o.col]); continue; }
      if (d.flat) { c.drawImage(img, Math.round(bx - d.w / 2), Math.round(by - d.h + (d.h > d.fh * T ? 0 : (d.h - d.fh * T) / 2))); continue; }
      if (!d.bob) { if (p.n === 'tree') { shadow(bx + 7, by - 5, 32, 10, 0.22); shadow(bx, by - 4, 11, 4, 0.34); } else shadow(bx + 2, by - 3, Math.min(d.w, d.fw * T) * 0.52, 5, 0.3); }
      this.sprites.push({ img, x: Math.round(bx - d.w / 2), y: by - d.h - (d.fh === 1 && d.h < 60 && !['counter', 'register', 'hedge', 'fence', 'fencew', 'rail', 'coffee', 'bakery'].includes(p.n) ? 2 : 0), w: d.w, h: d.h, base: by - 1, p, d, bx, by });
      if (d.light && !p.o.off) this.lights.push({ x: bx + d.light[0], y: by + d.light[1], r: d.light[2], k: p.o.cold ? '#a9d6ff' : p.o.col && p.n === 'lanternf' ? p.o.col : d.light[3], fl: d.anim === 'flames', pu: d.pulse, beam: d.beam });
    }
    this.sprites.sort((a, b) => a.base - b.base); this.parts = [];
  },

  // Seasonal ground: colour wash, drifts of snow, and tyre tracks where the traffic runs.
  dress(c, m) {
    const S = Weather.season(), W = m.w * T, H = m.h * T, wash = [null, ['#d9f07a', 0.16], ['#d98a34', 0.2], ['#a9bede', 0.26]][S];
    if (wash && Settings.ambientTint) { c.globalCompositeOperation = 'soft-light'; c.globalAlpha = wash[1]; c.fillStyle = wash[0]; c.fillRect(0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
    if (!Weather.snowy() || !Settings.surface) return; const w = W >> 1, h = H >> 1, t = canvas(w, h), x = t.getContext('2d'), im = x.createImageData(w, h), d = new Uint32Array(im.data.buffer), rd = m.road;
    for (let j = 0; j < h; j++) { const row = m.g[(j * 2) >> 5], y = j * 2, on = rd && y >= rd.y0 * T && y < (rd.y1 + 1) * T, track = on && rd.lanes.some((l) => y > l.base - 14 && y < l.base + 5); if (track) continue; for (let i = 0; i < w; i++) { const k = row[(i * 2) >> 5]; if (k === 'w' || k === 'e' || k === '~' || k === ' ' || k === '#') continue; const n = Math.sin(i * 0.052 + Math.sin(j * 0.041) * 2) + Math.sin(j * 0.071 + Math.sin(i * 0.033) * 2.2) + (hash(i, j, 6) - 0.5) * 0.7, lim = on ? 0.9 : k === 's' || k === 'c' || k === 'b' ? 0.1 : -0.9; if (n > lim) d[j * w + i] = n > lim + 0.35 ? 0xe6fff9f4 : 0xb0f0dccc; } }
    x.putImageData(im, 0, 0); c.imageSmoothingEnabled = false; c.drawImage(t, 0, 0, W, H);
  },

  frame(v) {
    const { wc: c, fc, map: m, VW, VH, S } = this, ms = v.ms, cx = Math.round(v.cam.x), cy = Math.round(v.cam.y);
    if (!m) return;
    const sees = (x, y, w, h) => x + w > cx && x < cx + VW && y + h > cy && y < cy + VH;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = m.outdoor ? '#0c0a18' : '#100d1c'; c.fillRect(0, 0, VW, VH);
    if (m.view === 'harbour') harbourView(c, -cx, -cy, m.w * T, 9 * T, v.hour, ms, v.lamps || 12, v.wet, v.season || 0);
    if (m.view === 'mist' || m.view === 'stars') wildView(c, m.view, cx, cy, VW, VH, m.h * T, ms);
    c.drawImage(this.ground, -cx, -cy);
    groundLayer(c, m, cx, cy, VW, VH, ms);
    // windows show the live sky and throw light patches on the floor
    const dayF = v.quiet ? 0 : clamp((lum(ambientAt(v.hour)) - 0.45) * 1.9, 0, 1) * (Weather.get() === 'storm' ? 0.18 : v.wet ? 0.4 : 1), [sa, sb] = v.quiet ? ['#0d1430', '#24305e'] : skyAt(v.hour, v.wet, v.season || 0);
    for (const [x, y, w, h, fy, stained] of this.sky) {
      if (!sees(x - 20, y, w + 60, 140)) continue;
      const X = x - cx, Y = y - cy, g = c.createLinearGradient(0, Y, 0, Y + h); g.addColorStop(0, sa); g.addColorStop(1, sb); c.fillStyle = g; c.fillRect(X, Y, w, h);
      if (stained) ['#c9544a', '#e8b548', '#4f8fd0', '#57a35c', '#8a5ac0', '#e88a4a'].forEach((k, i) => { c.fillStyle = rgba(k, 0.75); c.fillRect(X + 2 + (i % 3) * (w / 3), Y + 2 + (i > 2 ? h / 2 : 0), w / 3 - 3, h / 2 - 4); });
      c.fillStyle = '#efe6d2'; c.fillRect(X + w / 2 - 1, Y, 2, h); c.fillRect(X, Y + h * 0.42, w, 2); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(X + 3, Y + 3, 2, h - 8);
      const a = v.quiet ? 0.1 : dayF * 0.2; if (a > 0.02) { const F = fy - cy; c.fillStyle = v.quiet ? `rgba(150,180,255,${a})` : `rgba(255,236,180,${a})`; c.beginPath(); c.moveTo(X, F + 2); c.lineTo(X + w, F + 2); c.lineTo(X + w + 26, F + 62); c.lineTo(X + 26, F + 62); c.fill(); }
    }
    if (v.markers) for (const k of v.markers) { const X = k.x * T + 16 - cx, Y = k.y * T + 18 - cy, p = (ms / 1100) % 1; c.strokeStyle = `rgba(255,220,110,${1 - p})`; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 5 + p * 13, 3 + p * 7, 0, 0, 7); c.stroke(); c.fillStyle = '#fff0b0'; for (let i = 0; i < 4; i++) { const q = (ms / 900 + i / 4) % 1; c.fillRect(X - 9 + i * 6, Y - q * 20, 1, 3); } }
    if (v.tap) { const p = v.tap.t; c.strokeStyle = `rgba(255,255,255,${p})`; c.lineWidth = 1; c.beginPath(); c.ellipse(v.tap.x * T + 16 - cx, v.tap.y * T + 20 - cy, 4 + (1 - p) * 10, 2 + (1 - p) * 5, 0, 0, 7); c.stroke(); }

    // actors: dual-layer grounded shadows, then y-sorted with props
    const lean = v.quiet || !m.outdoor ? 0 : v.hour >= 5 && v.hour < 11 ? 6 : v.hour < 14 ? 0 : v.hour < 19.5 ? -7 : 0, soft = lean ? 0.26 : v.hour > 19.5 || v.hour < 5 ? 0.18 : 0.22, list = [];
    for (const a of v.actors) {
      if (a.car || a.pole || a.crit) { if (a.car) Traffic.shadow(c, a.car, cx, cy); list.push(a); continue; }
      if (!sees(a.x - 16, a.y - 34, 64, 80)) continue;
      const X = a.x + 16 - cx, Y = a.y + 27 - cy - (a.z || 0), al = a.alpha === undefined ? 1 : a.alpha;
      if (!a.ghost && Settings.shadows) { c.fillStyle = `rgba(4,3,12,${soft * al})`; c.beginPath(); c.ellipse(X + lean, Y + 1, 13 + Math.abs(lean) * 0.5, 4.6, 0, 0, 7); c.fill(); c.fillStyle = `rgba(4,3,12,${0.5 * al})`; c.beginPath(); c.ellipse(X, Y, 8.5, 3, 0, 0, 7); c.fill(); }
      list.push(a);
    }
    list.sort((a, b) => a.y - b.y);
    let i = 0; const sp = this.sprites, put = (a) => (a.car || a.pole ? Traffic.draw(c, a, cx, cy, ms) : a.fld ? Field.draw(c, a, cx, cy, ms) : a.crit ? Critters.draw(c, a, cx, cy, ms) : this.actor(c, a, cx, cy, ms, v));
    for (const s of sp) {
      while (i < list.length && list[i].y + 29 < s.base) put(list[i++]);
      if (!sees(s.x, s.y, s.w, s.h)) continue;
      const X = s.x - cx, Y = s.y - cy;
      if (s.d && s.d.sway) { const w = Math.round(Math.sin(ms / 1100 + s.x) * 1.2); c.drawImage(s.img, 0, 0, s.w, 70, X + w, Y, s.w, 70); c.drawImage(s.img, 0, 70, s.w, s.h - 70, X, Y + 70, s.w, s.h - 70); }
      else if (s.d && s.d.bob) c.drawImage(s.img, X, Y + Math.round(Math.sin(ms / 900 + s.x) * 1.6));
      else c.drawImage(s.img, X, Y);
      if (s.b && s.b.clockAt) clockFace(c, s.b.x * T + s.b.clockAt[0] - cx, s.b.y * T + s.b.clockAt[1] - cy, 20, v.quiet);
      if (s.d && s.d.anim && PROP_ANIM[s.d.anim]) PROP_ANIM[s.d.anim](c, s.bx - cx, s.by - cy, ms, { ...s.p.o, frozen: v.quiet });
    }
    while (i < list.length) put(list[i++]);
    Magic.drawFx(c, cx, cy, ms);
    if (G.debug.map) debugMap(c, m, cx, cy, VW, VH);
    if (v.worldFx) v.worldFx(c, cx, cy, ms);
    if (v.wet && m.outdoor && Settings.particles && Weather.ramp > 0.02) { c.globalAlpha = Math.min(1, Weather.ramp + 0.15); const o = 160, k = v.weather === 'storm' ? 1.5 : 1, oy = Math.floor((ms * 0.52 * k) % o), ox = Math.floor((ms * 0.15 * k + cx) % o); for (let y = oy - o; y < VH; y += o) for (let x = -ox; x < VW; x += o) c.drawImage(rainTile, x, y); c.globalAlpha = 1; }
    this.compose(v, cx, cy);
  },

  actor(c, a, cx, cy, ms, v) {
    const e = a.sheet.fh > 48, x = Math.round(a.x - cx) - (a.sheet.fw - 32) / 2, y = Math.round(a.y - cy - (a.z || 0)) + (e ? -28 : -18);
    const gear = !a.sit && !a.bike && !a.ghost && v && v.out && (v.weather === 'rain' || v.weather === 'storm') && a.id && Aware.gear(a.id);
    if (a.alpha !== undefined) c.globalAlpha = a.alpha;
    if (a.bike) this.bike(c, a, x, y, true);
    drawSheet(c, a.sheet, a.dir, a.bike ? 5 : a.sit ? 5 : a.step || 0, x, y - (a.bike ? 5 : 0), a.sit || a.bike ? 0 : Math.sin(ms / 620 + a.x) > 0.25 ? 1 : 0);
    if (a.bike) this.bike(c, a, x, y, false);
    if (gear) this.umbrella(c, x + 16, y - 2, gear);
    c.globalAlpha = 1;
  },
  // Weather gear floats above the sprite layer: umbrella canopy or raincoat hood.
  umbrella(c, x, y, kind) {
    if (kind === 'raincoat') {
      c.fillStyle = '#c9963f'; c.beginPath(); c.ellipse(x, y + 8, 11, 5, 0, 3.1416, 0); c.fill();
      c.fillStyle = '#e8b53c'; c.fillRect(x - 11, y + 6, 22, 2);
      return;
    }
    c.fillStyle = 'rgba(20,16,40,.35)'; c.beginPath(); c.ellipse(x + 3, y + 15, 13, 3, 0, 0, 7); c.fill();
    c.fillStyle = '#7a4a8a'; c.beginPath(); c.ellipse(x, y, 14, 7, 0, 3.1416, 0); c.fill();
    c.fillStyle = '#9a6aa8'; c.beginPath(); c.ellipse(x - 4, y - 3, 6, 3, 0, 3.1416, 0); c.fill();
    c.fillStyle = '#e8c56a'; c.fillRect(x - 1, y - 9, 2, 3);
    c.strokeStyle = '#3a2f4a'; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 5, y - 6 + Math.abs(i)); c.lineTo(x + i * 5, y + 7); c.stroke(); }
  },
  // Replaceable sprite slot: set Renderer.bikeSprite to a (ctx, actor, x, y) painter for a redesigned bike.
  bike(c, a, x, y, back) {
    if (!Settings.showBikeSprite) return;
    if (this.bikeSprite) { if (back) this.bikeSprite(c, a, x, y); return; }
    const side = a.dir === 'left' || a.dir === 'right', f = a.dir === 'left' ? -1 : 1, X = x + 16, Y = y + 41;
    const angle = (a.roll || 0) / 6.5;
    const ring = (px) => {
      c.strokeStyle = '#1d1830'; c.lineWidth = 2; c.beginPath(); c.arc(px, Y, 6.5, 0, 7); c.stroke();
      c.strokeStyle = 'rgba(215,217,235,.88)'; c.lineWidth = .8;
      for (let i = 0; i < 3; i++) {
        const r = angle + i * Math.PI / 3, dx = Math.cos(r) * 5, dy = Math.sin(r) * 5;
        c.beginPath(); c.moveTo(px - dx, Y - dy); c.lineTo(px + dx, Y + dy); c.stroke();
      }
      c.fillStyle = '#ffca63'; c.fillRect(px + Math.round(Math.cos(angle) * 5) - 1, Y + Math.round(Math.sin(angle) * 5) - 1, 2, 2);
    };
    if (side && back) { ring(X - 11); ring(X + 11); } else if (side) { c.strokeStyle = '#e8573f'; c.lineWidth = 2; c.beginPath(); c.moveTo(X - 11 * f, Y); c.lineTo(X - 4 * f, Y - 9); c.lineTo(X + 7 * f, Y - 9); c.lineTo(X + 11 * f, Y); c.moveTo(X - 3 * f, Y); c.lineTo(X + 7 * f, Y - 9); c.lineTo(X + 7 * f, Y - 15); c.stroke(); c.fillStyle = '#1d1830'; c.fillRect(X + 5 * f - 2, Y - 17, 5, 2); }
    else if (!back) { c.fillStyle = '#1d1830'; c.fillRect(X - 2, Y - 8, 4, 15); c.fillStyle = '#e8573f'; c.fillRect(X - 1, Y - 12, 2, 8); c.fillStyle = '#4a4458'; c.fillRect(X - 9, Y - 15, 18, 2); }
    if (!back && side) {
      const px = X - 2 * f, py = Y - 1, dx = Math.round(Math.cos(angle / 3) * 3), dy = Math.round(Math.sin(angle / 3) * 3);
      c.strokeStyle = '#39304a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px - dx, py - dy); c.lineTo(px + dx, py + dy); c.stroke();
      c.fillStyle = '#1d1830'; c.fillRect(px + dx - 2, py + dy, 5, 2);
    } else if (!back) {
      c.fillStyle = '#665b74';
      for (let i = 0; i < 3; i++) c.fillRect(X - 1, Y - 4 + i * 3 + ((Math.floor(a.roll || 0) % 3) + 3) % 3, 2, 1);
    }
  },

  compose(v, cx, cy) {
    const { fc, lc, map: m, VW, VH, S } = this, ms = v.ms, W = VW * S, H = VH * S, hd = Settings.hd2d && Settings.gfx !== 'saver' && this.q < 2;
    fc.setTransform(1, 0, 0, 1, 0, 0); fc.globalAlpha = 1; fc.globalCompositeOperation = 'source-over'; fc.imageSmoothingEnabled = false;
    const sx = v.shake ? (Math.random() - 0.5) * v.shake * S : 0, sy = v.shake ? (Math.random() - 0.5) * v.shake * S : 0;
    if (v.shake) { fc.fillStyle = '#000'; fc.fillRect(0, 0, W, H); }
    fc.drawImage(this.wcv, 0, 0, VW, VH, sx, sy, W, H);
    // tilt-shift depth of field on the far and near edges
    if (hd && !v.quiet) { const b = this.bc, bw = this.bcv.width, bh = this.bcv.height; b.imageSmoothingEnabled = true; b.drawImage(this.wcv, 0, 0, bw, bh); fc.imageSmoothingEnabled = true; for (const [q, al] of [[0.12, 0.5], [0.06, 0.6]]) { fc.globalAlpha = al; const h = bh * q; fc.drawImage(this.bcv, 0, 0, bw, h, 0, 0, W, H * q); if (q < 0.1) fc.drawImage(this.bcv, 0, bh - h, bw, h, 0, H - H * q, W, H * q); } fc.globalAlpha = 1; }

    // ambient + light pools (multiply), then bloom (additive)
    let amb = m.outdoor ? ambientAt(v.hour) : mix(ambientAt(v.hour), '#fff1df', Settings.indoorLight ? 0.74 : 0.24);
    if (!Settings.ambientTint) amb = '#ffffff';
    if (v.season === 3 && m.outdoor) amb = mix(amb, '#cfe0f8', 0.15);
    if (v.season === 2 && m.outdoor) amb = mix(amb, '#ffd8a8', 0.09);
    if ((v.wet || v.weather === 'storm') && m.outdoor) amb = mix(amb, '#6a779d', 0.34 * lum(amb) + 0.16); if (m.gloom) amb = mix(amb, '#8a86b0', 0.4); if (m.dark) amb = m.dark; if (v.amb) amb = v.amb;
    const night = clamp(1.12 - lum(amb), 0, 1), lit = v.quiet || m.dark ? 1 : m.outdoor ? clamp((night - 0.2) * 1.6, 0, 1) : clamp(night * 1.4, 0, 1);
    lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.fillStyle = amb; lc.fillRect(0, 0, this.lcv.width, this.lcv.height); lc.globalCompositeOperation = 'lighter';
    const vis = [], road = v.quiet ? { lights: [], beams: [] } : Traffic.lights(cx, VW);
    if (lit > 0.03) for (const l of [...this.lights, ...(v.lights || []), ...road.lights]) { const X = l.x - cx, Y = l.y - cy, r = l.r * (l.fl ? 1 + Math.sin(ms / 110 + l.x) * 0.05 : l.pu ? 0.55 + 0.45 * Math.max(0, Math.sin(ms / 420)) : 1); if (l.beam && lit > 0.3) this.cone(lc, { x: l.x, y: l.y, ang: ms / 1900, len: 620, a: 0.5 * lit, thin: 1 }, cx, cy); if (X + r < 0 || Y + r < 0 || X - r > VW || Y - r > VH) continue; vis.push([X, Y, r, l.k, l.win]); lc.globalAlpha = lit * (l.win ? 0.34 : 0.95) * (l.a || 1); lc.drawImage(radial(l.k), (X - r) / 4, (Y - r * 0.8) / 4, r / 2, r / 2); }
    if (v.hero && lit > 0.2) { lc.globalAlpha = lit * v.hero.a; const r = v.hero.r; lc.drawImage(radial(v.hero.k || '#cfd2f0'), (v.hero.x - cx - r) / 4, (v.hero.y - cy - r) / 4, r / 2, r / 2); }
    for (const b of road.beams) this.cone(lc, { ...b, a: b.a * (0.35 + 0.65 * lit) }, cx, cy);
    if (v.cone) this.cone(lc, v.cone, cx, cy);
    lc.globalAlpha = 1;
    if (hd) { // depth vignette, baked once and folded into the light map
      const w = this.lcv.width, h = this.lcv.height; if (vigKey !== `${w}x${h}`) { vigKey = `${w}x${h}`; vig = canvas(w, h); const q = vig.getContext('2d'), g = q.createLinearGradient(0, 0, 0, h), k = q.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.56); g.addColorStop(0, 'rgba(24,12,56,0)'); g.addColorStop(1, 'rgba(24,12,56,.13)'); k.addColorStop(0, 'rgba(10,5,30,0)'); k.addColorStop(1, 'rgba(10,5,30,.42)'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.fillStyle = k; q.fillRect(0, 0, w, h); }
      lc.globalCompositeOperation = 'source-over'; lc.drawImage(vig, 0, 0);
    }
    fc.imageSmoothingEnabled = true; fc.globalCompositeOperation = 'multiply'; fc.drawImage(this.lcv, 0, 0, W, H); fc.globalCompositeOperation = 'lighter';
    if (lit > 0.05 && m.outdoor && !v.quiet) { fc.globalCompositeOperation = 'source-over'; fc.globalAlpha = lit * 0.82; fc.imageSmoothingEnabled = false; for (const b of this.litB) if (b.x < cx + VW && b.x + b.img.width > cx && b.y < cy + VH && b.y + b.img.height > cy) fc.drawImage(b.img, (b.x - cx) * S, (b.y - cy) * S, b.img.width * S, b.img.height * S); fc.imageSmoothingEnabled = true; fc.globalCompositeOperation = 'lighter'; }
    if (hd && Settings.bloom) for (const [X, Y, r, k, w] of vis) { const q = r * (w ? 0.5 : 0.62); fc.globalAlpha = lit * (w ? 0.13 : 0.3); fc.drawImage(radial(k), (X - q) * S, (Y - q) * S, q * 2 * S, q * 2 * S); }
    fc.globalAlpha = 1;
    fc.globalCompositeOperation = 'source-over';
    // rain sheet, slate tint, coastal fog
    let fog = v.fog !== undefined ? v.fog : (m.fog || 0) + (m.outdoor ? (v.hour > 4.5 && v.hour < 8.5 ? 0.2 : v.hour > 19 ? 0.16 : 0.03) : 0);
    if (!Settings.fog || (!Settings.quietFog && v.quiet)) fog = 0; if (v.weather === 'fog' && m.outdoor) fog += 0.32; if (v.weather === 'storm' && m.outdoor) fog += 0.16;
    const rays = hd && m.outdoor && !v.wet && !v.quiet && v.weather !== 'fog' ? Math.max(clamp(1 - Math.abs(v.hour - 8.2) / 2, 0, 1), clamp(1 - Math.abs(v.hour - 16.6) / 2, 0, 1)) : 0;
    if (fog > 0.02 || rays > 0) {
      const h = this.hc, w4 = this.hcv.width, h4 = this.hcv.height; h.clearRect(0, 0, w4, h4);
      for (let i = 0; i < (rays ? 4 : 0); i++) { const x = (i * 0.29 + 0.05) * w4 + Math.sin(ms / 5200 + i) * 4; h.fillStyle = `rgba(${v.hour < 12 ? '255,244,214' : '255,206,130'},${rays * (0.1 + 0.035 * Math.sin(ms / 2100 + i * 2))})`; h.beginPath(); h.moveTo(x, 0); h.lineTo(x + w4 * 0.075, 0); h.lineTo(x - w4 * 0.12, h4); h.lineTo(x - w4 * 0.26, h4); h.fill(); }
      if (fog > 0.02) for (const [sp, al, d] of [[0.012, 1, 0], [-0.019, 0.7, 90]]) { h.globalAlpha = Math.min(1, fog * al * 1.7); const fw = 102, fh = 61, ox = ((((ms * sp + d - cx) / 4) % fw) + fw) % fw, oy = (((d - cy) / 4) % fh + fh) % fh; for (let y = oy - fh; y < h4; y += fh) for (let x = ox - fw; x < w4; x += fw) h.drawImage(fogTile, x, y, fw, fh); } h.globalAlpha = 1;
      fc.drawImage(this.hcv, 0, 0, W, H);
    }
    if (Settings.particles) this.particles(v, cx, cy, night); if (Weather.flash > 0 && m.outdoor) { fc.fillStyle = `rgba(235,242,255,${Weather.flash * 0.55})`; fc.fillRect(0, 0, W, H); }
    if (Settings.scanlines) { fc.fillStyle = 'rgba(0,0,0,.11)'; for (let y = 0; y < H; y += 3 * S) fc.fillRect(0, y, W, S); }
    if (v.post) v.post(fc, W, H, S, cx, cy);

    // crisp HUD-in-world layer: balloons, bubbles, guide arrow
    fc.setTransform(S, 0, 0, S, 0, 0); fc.imageSmoothingEnabled = false;
    for (const a of v.actors) {
      const X = Math.round(a.x - cx) + 16, Y = Math.round(a.y - cy) - 22;
      if (a.balloon) { const k = a.balloon, bx = X - 11, by = Y - 18 - (k.t > 0.85 * k.d ? (k.t - 0.85 * k.d) * 8 : 0); fc.fillStyle = '#241d33'; fc.fillRect(bx, by + 1, 21, 14); fc.fillRect(bx + 1, by, 19, 16); fc.fillRect(bx + 8, by + 16, 5, 2); fc.fillStyle = '#fffdf4'; fc.fillRect(bx + 1, by + 1, 19, 14); fc.fillRect(bx + 9, by + 15, 3, 2); (BALLOON[k.k] || BALLOON['…'])(fc, bx, by, Math.floor(ms / 260)); }
      else if (a.say) { fc.font = `600 8px "M PLUS 1p", sans-serif`; const w = Math.min(170, fc.measureText(a.say).width) + 10, bx = clamp(X - w / 2, 3, VW - w - 3), by = Math.max(4, Y - 15); fc.globalAlpha = clamp(a.sayT * 2, 0, 1); fc.fillStyle = 'rgba(20,16,44,.86)'; fc.beginPath(); fc.roundRect(bx, by, w, 13, 4); fc.fill(); fc.strokeStyle = 'rgba(255,255,255,.55)'; fc.lineWidth = 0.6; fc.stroke(); fc.fillStyle = '#fdf6e4'; fc.fillText(a.say, bx + 5, by + 9.4, 166); fc.globalAlpha = 1; }
    }
    if (v.arrow) this.arrow(fc, v.arrow, cx, cy, ms);
    if (m.outdoor && !v.quiet) drawDrivers(fc, v.actors, cx, cy, VW, VH);
    if (Settings.retro) { fc.globalCompositeOperation = 'color'; fc.fillStyle = '#7f9a1c'; fc.fillRect(0, 0, VW, VH); fc.globalCompositeOperation = 'source-over'; }
    if (v.fade > 0) { fc.fillStyle = `rgba(${v.fadeK || '6,4,16'},${v.fade})`; fc.fillRect(0, 0, VW, VH); }
    fc.setTransform(1, 0, 0, 1, 0, 0);
  },
  cone(lc, k, cx, cy) {
    const X = (k.x - cx) / 4, Y = (k.y - cy) / 4, a = k.ang !== undefined ? k.ang : { right: 0, down: 1.5708, left: 3.1416, up: -1.5708 }[k.dir], L = k.len / 4, g = lc.createRadialGradient(X, Y, 1, X, Y, L);
    g.addColorStop(0, `rgba(255,244,214,${k.a})`); g.addColorStop(0.55, `rgba(255,236,190,${k.a * 0.62})`); g.addColorStop(1, 'rgba(255,230,180,0)'); lc.fillStyle = g; lc.globalAlpha = 1;
    for (const [s, al] of k.thin ? [[0.24, 0.5], [0.13, 0.7]] : [[0.52, 0.45], [0.4, 0.5], [0.27, 0.6]]) { lc.globalAlpha = al; lc.beginPath(); lc.moveTo(X, Y); lc.arc(X, Y, L, a - s, a + s); lc.fill(); }
  },
  // Golden chevron: hovers over the target, or clamps to the screen edge and points toward it.
  arrow(c, t, cx, cy, ms) {
    const bob = Math.sin(ms / 230) * 2.5, X = t.x - cx, Y = t.y - cy, pad = 26, off = X < pad || X > this.VW - pad || Y < pad + 8 || Y > this.VH - pad;
    const x = clamp(X, pad, this.VW - pad), y = clamp(Y, pad + 34, this.VH - pad), a = off ? Math.atan2(Y - y || 0.01, X - x || 0.01) : Math.PI / 2;
    c.save(); c.translate(x + (off ? Math.cos(a) * bob : 0), y + (off ? Math.sin(a) * bob : bob)); c.rotate(a);
    const ch = (o, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(9 + o, 0); c.lineTo(-3 + o, -8); c.lineTo(-7 + o, -8); c.lineTo(1 + o, 0); c.lineTo(-7 + o, 8); c.lineTo(-3 + o, 8); c.fill(); };
    c.shadowColor = '#ffcf4a'; c.shadowBlur = 9 * this.S; c.strokeStyle = '#5a3a08'; c.lineWidth = 2.4; for (const o of [-5, 2]) { ch(o, '#ffd84f'); c.shadowBlur = 0; c.stroke(); ch(o, o > 0 ? '#ffe680' : '#f0b52e'); }
    c.restore();
  },
  // Atmosphere: never more than 18 particles inside the viewport.
  particles(v, cx, cy, night) {
    const { fc, map: m, VW, VH, S } = this, ms = v.ms, W = Weather.get(), kind = v.quiet || m.dark ? 'ash' : !m.outdoor ? 'dust' : W === 'storm' || W === 'rain' ? 'rain' : W === 'snow' ? 'snow' : W === 'petals' && m.outdoor ? 'petal' : night > 0.55 && Weather.season() !== 3 ? 'fly' : Weather.season() !== 3 && m.petals ? 'petal' : 'wind', P = this.parts, max = kind === 'dust' ? 8 : kind === 'ash' ? 12 : 18;
    if (this.kind !== kind) { this.kind = kind; P.length = 0; }
    while (P.length < max) P.push({ x: Math.random() * VW, y: Math.random() * VH, s: Math.random(), p: Math.random() * 6.28 });
    const t = v.ms / 1000, dx = cx - (this.pcx ?? cx), dy = cy - (this.pcy ?? cy); this.pcx = cx; this.pcy = cy;
    for (const p of P) {
      p.x -= Math.abs(dx) > 60 ? 0 : dx; p.y -= Math.abs(dy) > 60 ? 0 : dy; const d = v.dt * 60;
      if (kind === 'petal') { p.x -= (0.35 + p.s * 0.5) * d; p.y += (0.28 + p.s * 0.3) * d; const w = Math.sin(t * 2 + p.p); fc.fillStyle = v.season === 2 ? (p.s > 0.5 ? '#e89a4e' : '#c9603a') : v.season === 3 ? '#e8f0fc' : p.s > 0.5 ? '#ffd3e0' : '#f0a3bb'; fc.fillRect((p.x + w * 6) * S, p.y * S, (w > 0 ? 3 : 2) * S, 2 * S); }
      else if (kind === 'wind') { p.x += (2.4 + p.s * 2) * d; p.y += 0.3 * d; if (p.s > 0.55) { fc.strokeStyle = `rgba(255,255,255,${0.1 + 0.1 * Math.sin(t + p.p)})`; fc.lineWidth = S; fc.beginPath(); fc.moveTo(p.x * S, p.y * S); fc.quadraticCurveTo((p.x + 10) * S, (p.y - 2) * S, (p.x + 22) * S, (p.y + 1) * S); fc.stroke(); } else { fc.fillStyle = 'rgba(255,248,220,.5)'; fc.fillRect(p.x * S, (p.y + Math.sin(t * 2 + p.p) * 4) * S, S, S); } }
      else if (kind === 'rain') { const sl = W === 'storm' ? 5 : 2.4, vy = W === 'storm' ? 13 : 8; p.x -= sl * d; p.y += vy * d; fc.strokeStyle = 'rgba(222,236,255,.55)'; fc.lineWidth = S; fc.beginPath(); fc.moveTo(p.x * S, p.y * S); fc.lineTo((p.x - sl * 0.5) * S, (p.y + vy * 1.6) * S); fc.stroke(); }
      else if (kind === 'snow') { p.x -= (0.25 + p.s * 0.4) * d + Math.sin(t * 1.1 + p.p) * 0.3; p.y += (0.65 + p.s * 0.7) * d; fc.fillStyle = `rgba(255,255,255,${0.55 + 0.35 * p.s})`; fc.beginPath(); fc.arc(p.x * S, p.y * S, (1 + p.s) * S, 0, 7); fc.fill(); }
      else if (kind === 'fly') { p.x += Math.sin(t * 0.7 + p.p) * 0.35 * d; p.y += Math.cos(t * 0.9 + p.p * 2) * 0.28 * d; const a = Math.max(0, Math.sin(t * 1.6 + p.p * 3)); if (a > 0.05) { fc.globalAlpha = a; fc.drawImage(radial('#ffe27a'), (p.x - 7) * S, (p.y - 7) * S, 14 * S, 14 * S); fc.fillStyle = '#fff6c4'; fc.fillRect(p.x * S, p.y * S, S, S); fc.globalAlpha = 1; } }
      else if (kind === 'dust') { p.x += Math.sin(t * 0.4 + p.p) * 0.12 * d; p.y -= 0.06 * d; fc.fillStyle = `rgba(255,244,214,${0.22 + 0.2 * Math.sin(t + p.p)})`; fc.fillRect(p.x * S, p.y * S, S, S); }
      else { p.y -= (0.12 + p.s * 0.2) * d; p.x += Math.sin(t + p.p) * 0.2 * d; fc.fillStyle = `rgba(170,190,230,${0.16 + 0.16 * Math.sin(t * 1.4 + p.p)})`; fc.fillRect(p.x * S, p.y * S, S, S); }
      if (p.x < -30) p.x = VW + 10; else if (p.x > VW + 30) p.x = -10; if (p.y > VH + 16) p.y = -14; else if (p.y < -20) p.y = VH + 8;
    }
  },
};
export { lerp, hash, shade, textW };

// Debug only: red = blocked, green = doors, blue = story spots, yellow = things to read, violet = Volume Two places.
function debugMap(c, m, cx, cy, W, H) {
  const box = (x, y, k) => { c.fillStyle = k; c.fillRect(x * T - cx + 1, y * T - cy + 1, T - 2, T - 2); }; c.save();
  for (let y = Math.max(0, (cy / T) | 0); y < Math.min(m.h, (cy + H) / T + 1); y++) for (let x = Math.max(0, (cx / T) | 0); x < Math.min(m.w, (cx + W) / T + 1); x++) if (m.solid[y * m.w + x]) box(x, y, 'rgba(230,60,60,.32)');
  m.doors.forEach((d) => { for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) box(d.x + i, d.y + j, d.to ? 'rgba(60,230,110,.5)' : 'rgba(230,150,40,.5)'); }); Object.values(m.spots).forEach(([x, y]) => box(x, y, 'rgba(70,140,255,.6)')); m.notes.forEach((n) => box(n.x, n.y, 'rgba(250,220,60,.45)')); (G.ACTS[m.id] || []).forEach((a) => box(a.x, a.y, 'rgba(190,110,255,.6)')); c.restore();
}
