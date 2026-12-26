// In-engine film print. This is also the source of the 24 fps MP4. All motion
// is a function of playback time, so scrubbing and the WebView fallback match.
import { lantern, light } from '../world/harbour.js';

export const duration = 26;
export const shots = ['arrival', 'festival', 'negative', 'print', '1987', 'clock', 'quiet', 'lamps13'];
const { sin, cos, PI, abs, min, max, floor } = Math;
const clamp = (v) => min(1, max(0, v));
const hash = (v) => { const n = Math.sin(v * 543.41 + 64.52) * 237.32; return n - floor(n); };
const ease = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const fade = (t, a, b, d = .42) => ease((t - a) / d) * ease((b - t) / d);
const GOLD = '255,173,85', MOON = '154,196,255';

function rect(c, color, x = 0, y = 0, w = 640, h = 360) {
  c.fillStyle = color; c.fillRect(x, y, w, h);
}
function push(c, x, y, z) {
  c.translate(320, 180); c.scale(z, z); c.translate(-x, -y);
}
function line(c, x, y, u, v, color, w = 1) {
  c.strokeStyle = color; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(u, v); c.stroke();
}
function drifting(c, t, n = 40, pink = false) {
  c.save();
  for (let i = 0; i < n; i++) {
    const f = hash(i * 5), speed = (pink ? 27 : 9) * (.65 + f);
    const x = (hash(i + 4) * 730 + t * speed * .49 + sin(i + t * 1.56) * 7) % 700 - 25;
    const y = (hash(i * 3 + 26) * 410 + 820 + (pink ? 1 : -1) * t * speed) % 410 - 20;
    c.save(); c.translate(x, y); c.rotate(i + t * 2);
    c.globalAlpha = .37 + .29 * sin(i + t * 2.4);
    c.fillStyle = pink ? '#ffd0cb' : '#fff3ba'; c.beginPath();
    c.ellipse(0, 0, pink ? 1 + f * 3.2 : f + .22, pink ? 1.7 * abs(sin(t * 2.5 + i)) : f + .2, .3, 0, 7); c.fill(); c.restore();
  }
  c.restore();
}

const captions = [
  [.2, 3.65, 'On the train to Halden, I learned the rule.'],
  [3.92, 7.04, 'One lantern for every name.'],
  [9.14, 12.17, 'She was in both photographs.'],
  [12.54, 15.53, 'But line thirteen was blank.'],
  [19.23, 22.49, '"Did anyone count me?"'],
];
export const filmText = captions.map((q) => q[2]).join(' ');
function subtitle(c, t) {
  const entry = captions.find(([a, b]) => t >= a && t < b); if (!entry) return;
  const [a, b, text] = entry;
  c.save(); c.globalAlpha = fade(t, a, b); c.font = '600 20px Cormorant, Georgia, serif'; c.textAlign = 'center';
  c.shadowColor = '#010515'; c.shadowBlur = 7; c.shadowOffsetY = 1;
  c.fillStyle = '#fff5de'; c.fillText(text, 320, 312 + 3 * (1 - ease((t - a) * 2))); c.restore();
}

function arrival(c, img, t) {
  // Composite the landscape and the much faster trackside posts behind the glass.
  const k = t / 3.83;
  push(c, 338 - 23 * k, 175 + 2 * sin(t * 3), 1.075 + .08 * k);
  c.drawImage(img, 0, 0, 640, 360);
  c.save(); c.beginPath(); c.moveTo(42, 38); c.lineTo(351, 98); c.lineTo(351, 230); c.lineTo(53, 312); c.closePath(); c.clip();
  c.translate(2.5 * sin(t * 1.6) + 14 * k, 1.04 * sin(t * 18));
  c.translate(167, 166); c.scale(1.14, 1.23); c.translate(-167, -166);
  c.drawImage(img, 0, 0, 640, 360);
  const track = 9 * sin(t * 1.3);
  for (let i = 0; i < 18; i++) {
    const x = (i * 36 + 425 * t + track) % 650 - 48;
    const y = 278 - x * .17;
    rect(c, 'rgba(13,27,35,.78)', x, y - 17, 4, 43);
  }
  line(c, 14, 263, 360, 202, '#1d2533', 4);
  for (let i = 0; i < 3; i++) {
    const x = (i * 781 + t * 624) % 2350 - 72;
    rect(c, 'rgba(25,16,20,.28)', x - 4, 18, 21, 360); rect(c, '#111423', x, 10, 11, 360);
    line(c, x, 90, x + 53, 21, '#111423', 5);
    light(c, x, 90, 95, GOLD, .52);
  }
  c.restore();
  light(c, 415, 155, 184, GOLD, .14 + .21 * sin(t * 2.53) ** 12);
  light(c, 307, 31, 55, '255,206,152', .2, .55);
  for (let i = 0; i < 56; i++) {
    const x = 68 + hash(i) * 253, y = 109 + hash(i * 3) * 92;
    const fall = 3 * t * hash(i + 105) ** 4;
    line(c, x, y + fall, x - .7, y + fall + 1.8, 'rgba(240,248,255,.33)', .6);
  }
  const bridge = (t - 3.35) * 1620;
  if (bridge > -200) rect(c, '#100e1c', bridge - 880, -20, 880, 420);
}

function festival(c, img, t) {
  const k = (t - 3.78) / 3.57;
  push(c, 320 - 8 * k, 194 - k * 26, 1.14 - .055 * k);
  c.drawImage(img, 0, 0, 640, 360); drifting(c, t, 45, true);
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 15; i++) {
    const x = 96 + i * 32, y = 195 - (x - 320) ** 2 * .001;
    light(c, x, y, 26, GOLD, .19 + .1 * sin(i * 3 + t * 4.5));
  }
  light(c, 346, 262, 101, '255,131,67', .3); c.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 20; i++) {
    const f = hash(i), x = 111 + hash(i * 3) * 414;
    lantern(c, x + 8 * sin(k * 3 + i), 169 - (f * 200 + k * (85 + i * 2)) % 220, 2 + f * 7, t + i, .78);
  }
  lantern(c, 496 - 11 * k, 318 - k * 215, 24, t, .97);
  lantern(c, 111 + 48 * k, 463 - k * 421, 45, t * 2, 1);
  light(c, 120, 47, 300, GOLD, .16 + k * .18);
}

function camera(c, img, t) {
  const k = ease((t - 7.15) * .65);
  push(c, 320 + k * 88, 180 + k * 10, 1.01 + k * .67);
  c.drawImage(img, 0, 0, 640, 360); drifting(c, t * 1.2, 13, true);
  c.globalCompositeOperation = 'screen';
  light(c, 395 + 36 * k, 185 - 16 * k, 35, '116,169,246', .25); light(c, 437 - 29 * k, 199, 11, GOLD, .31);
  c.translate(412, 195); c.rotate(k * .82);
  for (let i = 0; i < 6; i++) { c.rotate(PI / 3); line(c, 10, 8, 21, -10, 'rgba(117,141,181,.21)', .75); }
}

function print(c, img, t) {
  const elapsed = t - 8.86, k = ease(elapsed / 3.55);
  rect(c, '#27141c');
  push(c, 320 + k * 163, 180 + k * 42, .91 + k * 1.41);
  c.translate(320, 180); c.rotate(-.052 + k * .08); c.translate(-320, -180);
  rect(c, '#d2b89b', -8, -8, 656, 386);
  c.drawImage(img, 0, 0, 640, 360);
  c.save();
  c.globalAlpha = ease((elapsed - .79) / 1.48);
  // Empty corner of Tam's print: an overexposure with the outline of a coat.
  c.translate(519 - 7 * k, 177);
  const bright = .94 + sin(t * 19) * .04;
  light(c, 0, 64, 61, '255,236,198', .88, 1.98);
  c.shadowColor = '#fffddc'; c.shadowBlur = 11;
  c.fillStyle = `rgba(255,254,236,${bright})`;
  c.beginPath(); c.ellipse(0, 16, 12, 16, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(-9, 24); c.lineTo(-18, 36); c.lineTo(-23, 87); c.lineTo(-18, 90); c.lineTo(-13, 67);
  c.lineTo(-22, 110); c.lineTo(-13, 110); c.lineTo(-12, 151); c.lineTo(-5, 150); c.lineTo(-2, 111); c.lineTo(3, 112);
  c.lineTo(7, 151); c.lineTo(13, 151); c.lineTo(12, 111); c.lineTo(19, 111); c.lineTo(14, 71); c.lineTo(19, 90);
  c.lineTo(23, 87); c.lineTo(19, 35); c.lineTo(8, 24); c.closePath(); c.fill(); c.restore();
  if (elapsed < .5) rect(c, `rgba(255,244,214,${1 - ease(elapsed * 2)})`, -9, -9, 658, 385);
  light(c, 585, 129, 280, '222,57,36', .32, 2);
}

function register(c, img, t) {
  const k = ease((t - 12.26) / 3.47);
  push(c, 280 - k * 92, 210 + k * 55, 1.29 + k * .94);
  c.drawImage(img, 0, 0, 640, 360); c.save();
  c.beginPath(); c.rect(315, 0, 147, 153); c.clip();
  for (let i = 0; i < 66; i++) {
    const x = 318 + hash(i) * 138, y = (i * 19 + t * (103 + i)) % 175;
    line(c, x, y, x - 2.8, y + 11, 'rgba(175,198,250,.37)', .49);
  }
  c.restore();
  light(c, 165, 156, 135, GOLD, .2 + .06 * sin(t * 10.4));
  const fall = t - 13.57;
  if (fall < 0) {
    if (fall > -.48) light(c, 174, 298 + 915 * fall, 4, '146,198,255', .93, 2.1);
  } else {
    c.fillStyle = `rgba(59,29,40,${.21 + fall * .16})`;
    c.beginPath(); c.ellipse(174, 298, 4 + 8 * fall, 1 + 5 * fall, -.09, 0, 7); c.fill();
    c.strokeStyle = `rgba(255,243,209,${.75 * (1 - ease(fall * 1.3))})`; c.lineWidth = .5;
    c.beginPath(); c.ellipse(174, 298, 4 + 34 * fall, 1 + 13 * fall, -.09, 0, 7); c.stroke();
  }
  drifting(c, t, 32);
}

function clock(c, img, t) {
  const u = t - 15.71, k = ease(u / 2.73);
  push(c, 320, 180, 1.08 + .59 * k + .025 * sin(u * 2));
  c.drawImage(img, 0, 0, 640, 360); c.translate(320, 180);
  function hand(angle, radius, w, color) {
    c.save(); c.rotate(angle); c.shadowBlur = 3; c.shadowColor = '#251608'; c.shadowOffsetX = 1;
    c.fillStyle = color; c.beginPath(); c.moveTo(-w * .55, 15); c.lineTo(-w, -radius * .72); c.lineTo(0, -radius);
    c.lineTo(w, -radius * .72); c.lineTo(w * .55, 15); c.fill(); c.restore();
  }
  const seconds = min(3, floor(u / .73)), snap = max(0, 1 - (u / .73 - seconds) * 11);
  hand(-.017 * (1 - k), 59, 4.6, '#291b21');
  hand(-.075 * (1 - k), 79, 2.5, '#291b21');
  hand((seconds - 3 - snap) * PI / 30, 95, .87, '#7b121c');
  c.fillStyle = '#714628'; c.beginPath(); c.arc(0, 0, 6, 0, 7); c.fill(); light(c, -1, -2, 4, GOLD, .97);
  const night = ease((u - 2.1) / .53);
  rect(c, `rgba(2,10,44,${.9 * night})`, -340, -191, 680, 382);
}

function hall(c, img, t) {
  const k = clamp((t - 18.43) / 4);
  push(c, 320 + 40 * k, 180 - k * 21, 1 + 1.71 * k * k);
  c.drawImage(img, 0, 0, 640, 360);
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 12; i++) light(c, 210 + (i * 37 + k * 108) % 283, 248 + 11 * cos(i * 2 + t), 64, '145,183,244', .079, .12);
  light(c, 358, 116, 28, GOLD, .36 - .23 * k);
  light(c, 369, 205, 11, '221,241,255', .25 + .64 * ease(k * 1.52));
  c.save(); c.translate(369, 205); c.rotate(.99 - .44 * k);
  const cone = c.createLinearGradient(0, 0, 68, 0); cone.addColorStop(0, 'rgba(255,249,208,.45)'); cone.addColorStop(1, 'rgba(173,208,255,0)');
  c.fillStyle = cone; c.beginPath(); c.moveTo(0, 0); c.lineTo(75, -17); c.lineTo(75, 17); c.closePath(); c.fill(); c.restore();
  light(c, 369, 205, 145 * k ** 2 + 1, MOON, k ** 3 * .67); drifting(c, t, 26);
}

function end(c, img, t) {
  const k = ease((t - 22.35) / 3.65);
  push(c, 336 - 16 * k, 171 + 9 * k, 1.13 - .13 * k);
  c.drawImage(img, 0, 0, 640, 360); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 13; i++) {
    const x = 244 + i * 22 + .32 * i * i, y = 159 - 5 * i + .178 * i * i;
    light(c, x, y, 14, GOLD, .34 * fade(t - i * .05, 22.31, 25.84));
  }
  light(c, 557, 119, 64, MOON, .45 + .33 * sin(t * 3.4));
  for (let i = 0; i < 13; i++) rect(c, `rgba(171,218,255,${.15 + .14 * sin(i + t * 2)})`, 554 + sin(i + t * 3) * 3, 128 + i * 2, 6, .71);
  light(c, 557, 119, 170, MOON, .53, .055);
}

const cuts = [0, 3.78, 7.15, 8.86, 12.26, 15.71, 18.43, 22.35, duration];
const scenes = [arrival, festival, camera, print, register, clock, hall, end];

export function paintFilm(c, images, time) {
  const t = min(duration - .001, max(0, time));
  const i = cuts.findIndex((p) => p > t) - 1;
  const z = c.canvas.width / 640;
  c.setTransform(z, 0, 0, z, 0, 0); rect(c, '#050611');
  c.save(); scenes[i](c, images[i], t); c.restore();
  const vignette = c.createRadialGradient(320, 160, 95, 320, 160, 363);
  vignette.addColorStop(0, 'rgba(7,5,20,0)'); vignette.addColorStop(1, 'rgba(6,5,23,.55)');
  rect(c, vignette);
  const grad = c.createLinearGradient(0, 225, 0, 352);
  grad.addColorStop(0, 'rgba(4,5,14,0)'); grad.addColorStop(1, 'rgba(4,5,14,.85)'); rect(c, grad);
  if (i === 2) rect(c, `rgba(255,249,224,${ease((t - 8.74) * 8)})`);
  if (i === 7) {
    c.save(); c.globalAlpha = ease((t - 22.4) * 1.5); c.textAlign = 'center'; c.shadowColor = '#130f29'; c.shadowBlur = 10;
    c.font = '500 48px Cinzel, serif'; c.fillStyle = '#ffefc9'; c.fillText('A S T E R I A', 320, 197);
    c.font = '500 12.5px Cinzel, serif'; c.fillStyle = '#ffe2a0'; c.fillText('I N T E R N A T I O N A L   S C H O O L', 320, 224);
    line(c, 160, 219, 197, 219, '#f7d394', .6); line(c, 443, 219, 480, 219, '#f7d394', .6); c.restore();
  }
  subtitle(c, t);
  const opacity = (i === 3 ? 1 : ease((t - cuts[i]) / .3)) * (i === 2 ? 1 : ease((cuts[i + 1] - t) / (i === 7 ? .75 : .25)));
  if (opacity < 1) rect(c, `rgba(5,6,15,${1 - opacity})`);
}