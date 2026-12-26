// Procedural 32x48 RPG Maker-style walkers (4 directions, 3-step walk, sit) and the Quiet Hour entities.
// Painted sheets can replace any walker: SpriteHooks.register(id, image) with a 4x4 grid (down, left, right, up).
import { PB, shade, mix, canvas } from './art_core.js';

export const SKIN = ['#ffe0c7', '#f6cba6', '#e3ab80', '#c68a5e', '#9c6640', '#6f4629'];
export const HAIRS = ['messy', 'swept', 'bob', 'long', 'pony', 'twin', 'bun', 'spiky', 'curly', 'afro', 'braid', 'wavy', 'crop', 'parted'];
// b: bangs length per column, s: side length, k: back length
const H = {
  messy: { b: '7566456545654567', s: 18, k: 0 }, swept: { b: '8776655443334456', s: 17, k: 0 }, bob: { b: '7665555555555667', s: 24, k: 24 },
  long: { b: '7655566556655567', s: 26, k: 35 }, pony: { b: '7554445544445567', s: 19, k: 0, tail: 'pony' }, twin: { b: '7655445544556567', s: 19, k: 0, tail: 'twin' },
  bun: { b: '7654333333334567', s: 18, k: 0, tail: 'bun' }, spiky: { b: '7463546354635467', s: 16, k: 0, spike: 1 }, curly: { b: '7667556765566767', s: 21, k: 22, curl: 1 },
  afro: { b: '5444444444444445', s: 20, k: 20, curl: 1, vol: 2 }, braid: { b: '7655566655566567', s: 20, k: 0, tail: 'braid' }, wavy: { b: '8776544334456778', s: 27, k: 32, curl: 1 },
  crop: { b: '4333333333333334', s: 14, k: 0 }, parted: { b: '7776543234567777', s: 17, k: 0 }, bald: { b: '0000000000000000', s: 12, k: 0, bald: 1 }, thin: { b: '2111111111111112', s: 16, k: 0 },
};
const R = { SK: 1, TOP: 2, LEG: 3, HAIR: 4, BACK: 5, ARM: 6, ACC: 8, HAT: 9, SH: 10 };
const HEAD = [[11, 20], [10, 21], [9, 22], [8, 23], [8, 23], [8, 23], [8, 23], [8, 23], [8, 23], [8, 23], [8, 23], [9, 22], [9, 22], [10, 21], [11, 20], [13, 18]];

export function normLook(l = {}) {
  return { skin: 1, hair: '#4a3326', style: 'messy', eye: '#4a6f9c', fit: 'uni', top: '#2c3a63', bot: '#3a3f58', shirt: '#f3f1ea', tie: '#b8323f', shoe: '#3a2a26', legs: 'pants', acc: [], ...l };
}

export function charPB(look, dir, f) {
  const L = normLook(look), p = new PB(32, 48), sk = SKIN[L.skin] || L.skin, h = H[L.style] || H.messy, hair = L.hair;
  const acc = (a) => L.acc.includes(a), side = dir === 'side', up = dir === 'up', sit = f === 3;
  const o = f === 1 || f === 2 ? 1 : 0, hd = shade(hair, -0.28), hl = shade(hair, 0.34), skd = shade(sk, -0.2);
  const lon = L.legs === 'skirt', dress = L.legs === 'dress' || L.legs === 'robe';
  const Y = (y) => y + o + (sit ? 3 : 0);

  // --- hair behind the body ---
  if (!up && h.k) for (let y = 12; y <= h.k; y++) { const c = h.curl && y % 3 === 0 ? 1 : 0, w = y > h.k - 3 ? h.k - y : 3; if (side) p.row(Y(y), 6 - c, 13, hair, R.BACK); else { p.row(Y(y), 9 - Math.min(3, w) - c, 22 + Math.min(3, w) + c, hair, R.BACK); } }
  if (h.tail === 'pony' && !up) { if (side) for (let y = 9; y < 28; y++) p.row(Y(y), 3 + (y > 14 ? 0 : 14 - y >> 1), Math.min(8, y < 12 ? 9 : 7 - (y > 24 ? y - 24 : 0)), hair, R.BACK); else for (let y = 8; y < 25; y++) p.row(Y(y), 23, y < 11 ? 26 : 27 - (y > 21 ? y - 21 : 0), hair, R.BACK); }
  if (h.tail === 'twin') { const tl = (a, b) => { for (let y = 11; y < 30; y++) p.row(Y(y), a + (y > 26 ? 1 : 0), b - (y > 24 ? 1 : 0) - (y > 27 ? 1 : 0), hair, R.BACK); }; if (!side) { tl(3, 7); tl(24, 28); } }

  // --- legs ---
  const leg = (x, w, top, lift, dx = 0, dark = 0) => {
    const c = lon || dress ? sk : L.bot, cc = dark ? shade(c, -0.25) : c, bot = 41 - lift;
    for (let y = top; y <= bot; y++) { const sx = x + (y > top + 3 ? dx : 0); p.row(y, sx, sx + w - 1, (lon || dress) && y > bot - 3 ? (L.sock || '#f0ede4') : cc, R.LEG + dark * 20); }
    p.rect(x + dx - (side ? 0 : w > 3 ? 1 : 0), bot + 1, w + (side ? 2 : w > 3 ? 1 : 1), 3, dark ? shade(L.shoe, -0.25) : L.shoe, R.SH + dark * 20);
  };
  if (sit) {
    if (side) { p.rect(13, 36, 9, 4, lon ? shade(L.bot, -0.08) : L.bot, R.LEG); p.rect(19, 39, 4, 4, lon ? sk : L.bot, R.LEG); p.rect(19, 43, 5, 2, L.shoe, R.SH); }
    else { p.rect(10, 36, 12, 5, L.bot, R.LEG); p.rect(11, 41, 4, 2, L.shoe, R.SH); p.rect(17, 41, 4, 2, L.shoe, R.SH); }
  } else if (side) {
    if (f === 0) { leg(14, 5, 34, 0); } else { const a = f === 1 ? 1 : 0; leg(12, 4, 34, 1, -2, a); leg(15, 4, 34, 0, 2, 1 - a); }
  } else {
    const w = lon || dress ? 3 : 4; leg(lon || dress ? 12 : 11, w, 34, f === 1 ? 2 : 0); leg(17, w, 34, f === 2 ? 2 : 0);
  }
  // --- torso ---
  const T = L.top, bodyRows = side ? [[14, 18], [12, 19], [12, 19], [12, 19], [12, 19], [12, 19], [12, 19], [12, 19], [12, 19], [12, 19], [12, 19]] : [[12, 19], [10, 21], [10, 21], [10, 21], [10, 21], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [11, 20]];
  p.spans(Y(24), bodyRows, T, R.TOP);
  if (!sit) {
    if (lon) for (let i = 0; i < 5; i++) { const e = i < 2 ? 0 : 1; const a = (side ? 11 : 10) - e, b = (side ? 20 : 21) + e; p.row(Y(32 + i), a, b, L.bot, R.LEG); for (let x = a + 2; x < b; x += 3) p.set(x, Y(33 + i), shade(L.bot, -0.3), R.LEG); }
    if (dress) for (let i = 0; i < (L.legs === 'robe' ? 10 : 7); i++) { const e = Math.min(2, i >> 1); p.row(Y(32 + i), (side ? 11 : 10) - e, (side ? 20 : 21) + e, L.bot, R.LEG); }
    if (L.fit === 'coat') for (let i = 0; i < 6; i++) { p.row(Y(34 + i), side ? 11 : 10, side ? 20 : 21, T, R.TOP); if (!side && !up) { p.set(15, Y(34 + i), shade(T, -0.4), R.TOP); } }
  }
  const dT = shade(T, -0.32), lT = shade(T, 0.2);
  if (!up) {
    const cx = side ? 18 : 15;
    if (L.fit === 'uni' || L.fit === 'suit' || L.fit === 'vest') {
      if (side) { p.rect(17, Y(24), 2, 3, L.shirt, R.TOP); p.rect(18, Y(26), 1, 3, L.tie, 7); }
      else { p.row(Y(24), 13, 18, L.shirt, R.TOP); p.row(Y(25), 14, 17, L.shirt, R.TOP); p.row(Y(26), 14, 17, L.shirt, R.TOP); p.row(Y(27), 15, 16, L.shirt, R.TOP); p.rect(15, Y(25), 2, 1, L.tie, 7); p.rect(15, Y(26), 2, 3, L.tie, 7); p.set(15, Y(26), shade(L.tie, 0.3), 7); for (let y = 29; y < 34; y++) p.set(15, Y(y), dT, R.TOP); p.set(13, Y(26), dT, R.TOP); p.set(18, Y(26), dT, R.TOP); p.set(14, Y(28), dT, R.TOP); p.set(17, Y(28), dT, R.TOP); p.set(17, Y(31), '#e8c56a', 7); if (L.fit === 'uni') p.set(19, Y(27), '#e8c56a', 7); }
    } else if (L.fit === 'hoodie') { p.row(Y(24), cx - 3, cx + 4, lT, R.TOP); if (!side) { p.rect(13, Y(25), 1, 4, '#f4f0e4', 7); p.rect(18, Y(25), 1, 4, '#f4f0e4', 7); p.row(Y(30), 12, 19, dT, R.TOP); } }
    else if (L.fit === 'cardigan') { if (!side) { p.rect(14, Y(24), 4, 9, L.shirt, R.TOP); p.set(14, Y(28), dT, 7); p.set(14, Y(31), dT, 7); } else p.rect(18, Y(24), 2, 9, L.shirt, R.TOP); }
    else if (L.fit === 'track') { p.row(Y(24), cx - 2, cx + 3, '#f4f0e4', R.TOP); if (!side) for (let y = 25; y < 34; y++) p.set(15, Y(y), '#f4f0e4', 7); }
    else if (L.fit === 'coat') { if (!side) { p.row(Y(24), 12, 19, lT, R.TOP); for (let y = 26; y < 34; y++) p.set(15, Y(y), dT, R.TOP); p.set(17, Y(28), '#e8c56a', 7); p.set(17, Y(31), '#e8c56a', 7); } }
    else if (L.fit === 'tee') { if (!side) p.row(Y(24), 14, 17, sk, R.SK); }
  }
  if (acc('apron') && !up) { const a = L.apron || '#f5f0e2'; if (side) p.rect(17, Y(27), 4, 11, a, R.ACC); else { p.rect(12, Y(27), 8, 12, a, R.ACC); p.rect(11, Y(32), 10, 7, a, R.ACC); p.row(Y(33), 11, 20, shade(a, -0.15), R.ACC); } }
  // --- arms ---
  const arm = (x, w, y0, sw) => { p.rect(x, Y(y0) + sw, w, 6, L.fit === 'tee' || L.fit === 'vest' ? L.shirt : T, R.ARM); p.rect(x, Y(y0) + 6 + sw, w, 2, sk, R.SK); };
  if (side) { arm(f === 1 ? 11 : f === 2 ? 17 : 14, 3, 26, f ? -1 : 0); } else { arm(8, 2, 25, f === 1 ? -1 : 0); arm(22, 2, 25, f === 2 ? -1 : 0); }
  if (acc('scarf')) { const c = L.scarf || '#c9483b'; p.rect(side ? 11 : 10, Y(23), side ? 9 : 12, 3, c, R.ACC); if (!up) p.rect(side ? 12 : 19, Y(26), 3, 6, c, R.ACC); }
  if (acc('camera') && !up) { if (!side) { p.line(11, Y(24), 14, Y(29), '#2a2230', 7); p.line(20, Y(24), 17, Y(29), '#2a2230', 7); p.rect(13, Y(29), 6, 4, '#2e2a38', R.ACC); p.rect(15, Y(30), 2, 2, '#8fd3e8', 7); } else p.rect(18, Y(29), 3, 4, '#2e2a38', R.ACC); }
  if (acc('bag')) { const c = L.bag || '#8a5a34'; if (up) p.rect(11, Y(25), 10, 9, c, R.ACC); else if (side) p.rect(9, Y(25), 3, 9, c, R.ACC); else { p.rect(11, Y(24), 1, 8, c, 7); p.rect(20, Y(24), 1, 8, c, 7); } }
  // --- head ---
  p.spans(Y(8), HEAD, sk, R.SK);
  if (!up) {
    const ey = Y(15), dark = '#2a1c2e', eye = L.eye, ex = side ? [19] : [11, 19], white = '#ffffff';
    p.row(Y(23), side ? 15 : 13, 18, skd, R.SK);
    for (const x of ex) { p.row(ey, x, x + 1, dark, 7); if (!side) p.set(x === 11 ? 10 : 21, ey, dark, 7); p.row(ey + 1, x, x + 1, shade(eye, -0.45), 7); p.row(ey + 2, x, x + 1, eye, 7); p.row(ey + 3, x, x + 1, shade(eye, 0.25), 7); p.set(x, ey + 1, white, 7); if (L.elder) { p.row(ey + 3, x, x + 1, sk, R.SK); } }
    if (side) { p.set(24, Y(18), sk, R.SK); p.row(Y(21), 21, 22, shade(sk, -0.42), 7); p.set(20, Y(19), mix(sk, '#f07a78', 0.4), 7); }
    else { p.row(Y(21), 15, 16, shade(sk, -0.42), 7); p.row(Y(19), 9, 10, mix(sk, '#f07a78', 0.38), 7); p.row(Y(19), 21, 22, mix(sk, '#f07a78', 0.38), 7); }
    if (acc('beard')) { const c = hair; if (side) { p.rect(14, Y(20), 9, 3, c, R.ACC); p.row(Y(23), 15, 20, c, R.ACC); } else { p.row(Y(19), 8, 9, c, R.ACC); p.row(Y(19), 22, 23, c, R.ACC); p.rect(9, Y(20), 14, 2, c, R.ACC); p.row(Y(22), 10, 21, c, R.ACC); p.row(Y(23), 12, 19, c, R.ACC); p.row(Y(21), 14, 17, shade(sk, -0.4), 7); } }
    if (acc('stache')) p.row(Y(20), side ? 19 : 12, side ? 23 : 19, hair, 7);
    if (acc('glasses')) { const g = L.frame || '#3a3040'; for (const x of side ? [18] : [10, 18]) { p.row(ey - 1, x, x + 3, g, 7); p.row(ey + 4, x, x + 3, g, 7); p.rect(x - 1, ey, 1, 4, g, 7); p.rect(x + 4, ey, 1, 4, g, 7); } if (!side) p.set(15, ey + 1, g, 7); else p.row(ey + 1, 13, 17, g, 7); }
  }
  // --- hair ---
  const v = h.vol || 0;
  if (!h.bald) {
    const dome = side ? [[12, 18], [10, 20], [8, 22], [7, 23]] : [[12, 19], [10, 21], [9, 22], [8, 23]];
    dome.forEach((d, i) => p.row(Y(5 + i) - v, d[0] - v, d[1] + v, hair, R.HAIR));
    if (v) p.rect(6, Y(7), 20, 3, hair, R.HAIR);
    if (h.spike) (side ? [8, 12, 16, 20] : [9, 13, 17, 21]).forEach((x, i) => p.tri(x + (i > 1 ? 1 : -1), Y(2) + (i % 3 ? 0 : 1), 5, 6, 1, hair, R.HAIR));
    if (up) {
      const end = Math.max(21, h.k || h.s + 2);
      for (let y = 9; y <= end; y++) { const c = h.curl && y % 3 === 0 ? 1 : 0, w = y > end - 2 ? end - y - 2 : 0; p.row(Y(y), 7 - v - c - w, 24 + v + c + w, y > end ? sk : hair, R.HAIR); }
      for (let x = 10; x < 23; x += 4) p.line(x, Y(14), x + (x < 16 ? -1 : 1), Y(end - 1), hd, R.HAIR);
      if (h.tail === 'pony') { for (let y = 9; y < 31; y++) p.row(Y(y), 13 + (y > 27 ? 1 : 0), 18 - (y > 27 ? 1 : 0), hair, 15); p.row(Y(10), 13, 18, L.tie, 7); }
      if (h.tail === 'braid') for (let y = 20; y < 34; y++) p.row(Y(y), 14 - (y % 3 ? 0 : -1), 17 + (y % 3 ? 0 : -1), hair, 15);
      if (h.tail === 'twin') for (const a of [3, 24]) for (let y = 11; y < 30; y++) p.row(Y(y), a + (y > 26 ? 1 : 0), a + 4 - (y > 26 ? 1 : 0), hair, 15);
    } else if (side) {
      for (let y = 9; y <= Math.max(h.s, 20); y++) p.row(Y(y), 7 - v + (y > 18 && !h.k ? y - 18 >> 1 : 0), y < 14 ? 15 : y < h.s ? 13 : y <= 20 ? 11 : 12, hair, R.HAIR);
      for (let i = 0; i < 10; i++) for (let y = 9; y < 8 + +h.b[6 + i]; y++) p.set(15 + i - (i > 8 ? 1 : 0), Y(y), hair, R.HAIR);
      if (h.s < 20) { p.rect(13, Y(16), 2, 3, sk, R.SK); p.set(13, Y(17), skd, 7); }
      if (h.tail === 'twin') { for (let y = 11; y < 30; y++) p.row(Y(y), 7 + (y > 26 ? 1 : 0), 12 - (y > 24 ? 1 : 0), hair, 15); p.row(Y(12), 8, 11, L.tie, 7); }
      if (h.tail === 'braid') for (let y = 20; y < 32; y++) p.row(Y(y), 8 + (y % 3 ? 0 : 1), 11 - (y % 3 ? 0 : 1), hair, 15);
      if (h.tail === 'pony') p.rect(6, Y(10), 2, 4, L.tie, 7);
    } else {
      for (let i = 0; i < 16; i++) for (let y = 8; y < 8 + +h.b[i]; y++) p.set(8 + i, Y(y), hair, R.HAIR);
      for (let y = 8; y <= h.s; y++) { const w = h.k || h.curl ? (y > 18 ? 2 : 1) : 1, c = h.curl && y % 3 === 0 ? 1 : 0; p.row(Y(y), 7 - v - c, 7 + (y > 12 ? w - 1 : 1), hair, R.HAIR); p.row(Y(y), 24 - (y > 12 ? w - 1 : 1), 24 + v + c, hair, R.HAIR); }
      if (h.tail === 'braid') for (let y = 21; y < 33; y++) p.row(Y(y), 20 + (y % 3 ? 0 : 1), 23 - (y % 3 ? 0 : 1), hair, 15);
      if (h.tail === 'twin') { p.rect(6, Y(12), 2, 2, L.tie, 7); p.rect(24, Y(12), 2, 2, L.tie, 7); }
    }
    if (h.tail === 'bun') { p.ell(side ? 9 : 16, Y(5), 4, 3.6, hair, 15); }
    // angel-ring highlight
    for (let x = side ? 9 : 10; x <= (side ? 20 : 21); x++) { const e = Math.abs(x - 15.5) > 4 ? 1 : 0; if ((x * 7) % 5) { p.set(x, Y(8) + e, hl, R.HAIR); } }
  } else { for (let x = 11; x < 16; x++) p.set(x, Y(9), shade(sk, 0.5), R.SK); if (!up) { p.rect(7, Y(15), 2, 4, hair, R.HAIR); p.rect(side ? 9 : 23, Y(15), 2, 4, hair, R.HAIR); } else p.rect(8, Y(16), 16, 5, hair, R.HAIR); }
  // --- headwear ---
  const hat = L.hat || '#2c3a63';
  if (acc('cap')) { p.spans(Y(3), [[11, 20], [9, 22], [8, 23], [7, 24], [7, 24], [7, 24]], hat, R.HAT); p.row(Y(9), 7, 24, shade(hat, -0.45), 7); p.row(Y(8), 7, 24, '#e8c56a', 7); if (!up) { p.row(Y(10), side ? 15 : 8, side ? 27 : 23, shade(hat, -0.5), R.HAT); p.row(Y(11), side ? 18 : 10, side ? 27 : 21, shade(hat, -0.5), R.HAT); if (!side) p.rect(15, Y(5), 2, 2, '#ffe28a', 7); } }
  if (acc('chef')) { p.rect(9, Y(5), 14, 4, '#f7f3ea', R.HAT); p.ell(16, Y(4), 9, 3.6, '#f7f3ea', R.HAT); p.row(Y(8), 9, 22, '#d9d2c4', 7); }
  if (acc('beanie')) { p.spans(Y(3), [[12, 19], [10, 21], [9, 22], [8, 23], [7, 24], [7, 24]], hat, R.HAT); p.rect(7, Y(9), 18, 3, shade(hat, 0.22), R.ACC); }
  if (acc('veil')) { p.spans(Y(4), [[12, 19], [10, 21], [8, 23], [7, 24], [6, 25]], hat, R.HAT); const e = 30; for (let y = 9; y < e; y++) { if (up) p.row(Y(y), 6, 25, hat, R.HAT); else if (side) p.row(Y(y), 6, y < 11 ? 18 : 12, hat, R.HAT); else { p.row(Y(y), 6, 8, hat, R.HAT); p.row(Y(y), 23, 25, hat, R.HAT); } } if (!up) p.row(Y(9), side ? 12 : 9, 22, '#f7f3ea', 7); if (!up) p.row(Y(10), side ? 12 : 9, 22, '#f7f3ea', 7); }
  if (acc('hijab')) { p.spans(Y(4), [[12, 19], [10, 21], [8, 23], [7, 24], [7, 24]], hat, R.HAT); for (let y = 9; y < 28; y++) { if (up) p.row(Y(y), 6, 25, hat, R.HAT); else if (side) p.row(Y(y), 6, y < 13 ? 20 : y < 23 ? 14 : 20, hat, R.HAT); else if (y < 13) p.row(Y(y), 7, 24, hat, R.HAT); else if (y < 23) { p.row(Y(y), 6, 9, hat, R.HAT); p.row(Y(y), 22, 25, hat, R.HAT); } else p.row(Y(y), 8 + (y - 23 >> 1), 23 - (y - 23 >> 1), hat, R.HAT); } }
  if (acc('phones')) { const c = L.phones || '#e4573d'; p.row(Y(4), 11, 20, '#3a3548', 7); p.row(Y(5), 8, 10, '#3a3548', 7); p.row(Y(5), 21, 23, '#3a3548', 7); if (side) p.ell(13, Y(16), 2, 3, c, R.ACC); else { p.rect(5, Y(14), 3, 5, c, R.ACC); p.rect(24, Y(14), 3, 5, c, R.ACC); } }
  if (acc('bow')) { const c = L.bow || '#e0465a', x = side ? 9 : 21; p.tri(x - 2, Y(5), 4, 4, 1, c, R.ACC); p.tri(x + 2, Y(5), 4, 4, 1, c, R.ACC); p.set(x, Y(7), shade(c, -0.3), 7); }
  if (acc('pin') && !up) p.rect(side ? 18 : 20, Y(10), 3, 2, L.pin || '#ffd25e', 7);
  if (acc('band')) p.row(Y(8), 8, 23, L.band || '#f4f0e4', 7);

  [R.HAIR, 15, R.BACK].forEach((r) => p.rim(r, 0.14, 0.3));
  [R.TOP, R.LEG, R.LEG + 20, R.ACC, R.HAT, R.SH, R.SH + 20].forEach((r) => p.rim(r));
  p.rim(R.ARM, 0.24, 0.34); p.rim(R.SK, 0.1, 0.16);
  p.outline(0.76);
  return p;
}

// --- Quiet Hour entities (16-bit wraiths) --------------------------------------------------------
export function entityPB(kind, dir, f) {
  const p = new PB(40, 60), up = dir === 'up', side = dir === 'side', sway = f === 1 ? 1 : f === 2 ? -1 : 0;
  const pal = { hollow: ['#10131f', '#e9edf6', '#1d2336'], listener: ['#1c1420', '#cfc4d8', '#3a2438'], mirror: ['#d8e2ee', '#f6fbff', '#93a8c4'], warden: ['#0b0a14', '#c9b37a', '#2c2438'] }[kind];
  const tall = kind === 'warden' ? 8 : 0, top = 12 - tall;
  for (let y = top + 12; y < 57; y++) { const t = (y - top - 12) / (45 - top), w = 6 + t * 7 + (kind === 'warden' ? 2 : 0), tat = y > 50 ? ((y * 7 + (y % 2) * 5) % 4) : 0, s = Math.round(sway * t * 2); p.row(y, Math.round(20 - w + tat) + s, Math.round(20 + w - tat) + s, pal[0], 2); }
  for (let y = 50; y < 58; y++) for (let x = 8; x < 33; x += 3) if ((x * 5 + y * 3 + f * 2) % 7 < 3) p.clr(x, y);
  p.ell(20, top + 6, 8, 8.6, pal[1], 1);
  if (kind === 'listener') { p.rect(11, top + 3, 18, 5, pal[2], 3); p.row(top + 5, 11, 28, shade(pal[2], 0.2), 3); if (!up) p.ell(side ? 26 : 20, top + 11, 2, 1.6, '#120a14', 7); p.rect(8, top + 4, 3, 7, pal[1], 1); p.rect(29, top + 4, 3, 7, pal[1], 1); }
  else if (!up) { const xs = side ? [25] : [16, 24]; xs.forEach((x) => { p.ell(x, top + 6, 1.9, 2.8, '#05040c', 7); if (kind === 'warden') p.set(x, top + 6, '#ffcf5e', 7); if (kind === 'mirror') p.set(x, top + 7, '#6fc6ff', 7); }); }
  for (let y = top - 3; y < top + (kind === 'warden' ? 16 : 26); y++) { const k = y < top + 1 ? 5 + (y - top + 3) : 9; const fr = up ? 40 : 3; for (let x = 20 - k; x <= 20 + k; x++) { const e = Math.min(x - (20 - k), 20 + k - x); if (y < top + 2 || e < fr - (y > top + 12 ? 1 : 0)) if (!(y > top + 18 && (x + y) % 3 === 0)) p.set(x, y, kind === 'mirror' ? '#5c6f8e' : pal[2], 4); } }
  if (kind === 'warden') { p.tri(20, top - 9, 20, 8, 1, '#8b7335', 5); p.rect(29, 26, 2, 22, '#5e4a24', 6); p.ell(30, 46, 4, 4, '#c79b3d', 6); }
  [1, 2, 4, 5, 6].forEach((r) => p.rim(r, 0.16, 0.35));
  p.outline(0.9, kind === 'mirror' ? '#22344e' : '#04030a');
  return p;
}

// --- Sheets & drop-in sprite hooks ----------------------------------------------------------------
export const SpriteHooks = { sheets: {}, register(id, img, fw = 32, fh = 48) { this.sheets[id] = { img, fw, fh, custom: true }; cache.delete(id); } };
const cache = new Map();
const ROWS = ['down', 'left', 'right', 'up'];
function build(make, fw, fh) {
  const img = canvas(fw * 4, fh * 4), x = img.getContext('2d');
  for (let f = 0; f < 4; f++) { make('down', f).blit(x, f * fw, 0); const s = make('side', f); s.blit(x, f * fw, fh, true); s.blit(x, f * fw, fh * 2); make('up', f).blit(x, f * fw, fh * 3); }
  return { img, fw, fh };
}
export function sheetFor(id, look) {
  if (SpriteHooks.sheets[id]) return SpriteHooks.sheets[id];
  let s = cache.get(id);
  if (!s) { s = build((d, f) => charPB(look, d, f), 32, 48); cache.set(id, s); }
  return s;
}
export function entitySheet(kind) {
  const k = `@${kind}`; let s = SpriteHooks.sheets[k] || cache.get(k);
  if (!s) { s = build((d, f) => entityPB(kind, d, f % 3), 40, 60); cache.set(k, s); }
  return s;
}
export const dropSheet = (id) => cache.delete(id);
// step: 0 idle, 1..4 walk phase (contact, pass, contact, pass); 5 sit
export function drawSheet(ctx, s, dir, step, x, y, breath = 0) {
  const f = step === 5 ? 3 : step === 1 ? 1 : step === 3 ? 2 : 0, r = ROWS.indexOf(dir) * s.fh, cut = Math.round(s.fh * 0.7);
  if (!breath || step) { ctx.drawImage(s.img, f * s.fw, r, s.fw, s.fh, x, y, s.fw, s.fh); return; }
  ctx.drawImage(s.img, f * s.fw, r + cut, s.fw, s.fh - cut, x, y + cut, s.fw, s.fh - cut);
  ctx.drawImage(s.img, f * s.fw, r, s.fw, cut, x, y + 1, s.fw, cut);
}
