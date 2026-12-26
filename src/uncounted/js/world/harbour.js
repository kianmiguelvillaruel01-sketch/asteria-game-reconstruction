// The title is painted in a 1280 x 720 coordinate space. Keep the water and
// wind masks in that space when the viewport crops or the render scale changes.
const W = 1280, H = 720;
const { sin, cos, abs, max, min, floor, PI } = Math;
const seed = (n) => { const v = Math.sin(n * 69.31 + 71) * 4715.94; return v - floor(v); };
const limit = (n) => max(0, min(1, n));

function clip(c, points) {
  c.beginPath(); c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath(); c.clip();
}

export function light(c, x, y, r, rgb, a, squash = 1) {
  c.save(); c.translate(x, y); c.scale(1, squash);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.33, `rgba(${rgb},${a * .43})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
}

// Specular streaks drift with the wave crests rather than blinking independently.
const waterEdge = [0, 429, 498, 428, 515, 434, 610, 436, 570, 471, 550, 449, 499, 476, 583, 477,
  647, 484, 729, 477, 777, 473, 808, 455, 834, 466, 856, 471, 853, 514, 903, 539, 895, 555,
  854, 565, 826, 558, 836, 509, 809, 481, 778, 511, 792, 558, 763, 565, 765, 592, 565, 700,
  511, 685, 445, 711, 0, 720];
function tide(c, img, t, pass, detail) {
  c.save(); clip(c, waterEdge);
  const scale = c.canvas.width / W;
  const strip = detail ? 2 : 4, size = img.width / W;
  for (let i = floor(427 * scale); i < H * scale; i += strip) {
    const y = i / scale, h = strip / scale, depth = limit((y - 426) / 180);
    const x = (.8 + depth * 2.3) * (sin(y * .51 + t * 2.35) + .6 * sin(y * .72 - t * 1.52) + .64 * sin(y * .108 + t * .73));
    const dy = (.34 + depth * .83) * (sin(y * .24 - t * 1.56) + .46 * cos(y * .61 + t));
    c.drawImage(img, 0, (y + dy) * size, 910 * size, h * size, x, y, 910, h);
  }
  c.globalCompositeOperation = 'screen';
  light(c, 657, 520, 33 + pass * 20, '255,179,93', .1 + .36 * pass, 2.7);
  for (let i = 0; i < (detail ? 232 : 110); i++) {
    const reflected = i % 3 !== 0, gold = i % 3 === 1;
    const f = seed(i + 1300), z = seed(i + 544), k = i * 5.3 + (1.1 + z) * t;
    const y = (reflected ? 474 : 426) + f * f * (reflected ? 170 : 255) + sin(k * .63) * (f + .62);
    const x = (reflected ? (gold ? 655 : 753 - f * 23) + (z - .5) * (25 + f * 113) : 835 * z) + cos(k * .42) * 8;
    const strength = limit(sin(k) * .7 + sin(x * .04 + y * .15 + t * 2) * .45);
    if (!strength) continue;
    c.globalAlpha = strength * (reflected ? (.58 - f * .26) * (gold ? .72 + pass : 1) : .27);
    c.fillStyle = reflected ? '#ffe4a1' : '#a5cdff';
    c.fillRect(x, y, (.36 + strength) * (2.5 + f * 10), .6 + f * .86);
  }
  c.restore();
}

const canopy = [899, 0, 1280, 0, 1280, 221, 1200, 217, 1160, 181, 1103, 206, 1056, 150, 1056, 109, 941, 137, 898, 108];
const twig = [1060, 108, 1152, 80, 1280, 128, 1280, 222, 1200, 218, 1166, 176, 1103, 205, 1062, 157];
function wind(c, img, t) {
  const gust = sin(t * 1.46) + .48 * sin(t * 2.68 + 4) + .17 * cos(t * 4.24);
  const scale = img.width / W;
  for (const path of [canopy, twig]) {
    c.save(); clip(c, path);
    c.translate(1273, 10);
    c.rotate(.013 * gust + (path === twig ? .013 * sin(t * 2.4) : 0));
    c.scale(1 + gust * .009, 1 + .012 * sin(t * 2 - .8)); c.translate(-1273, -10);
    c.drawImage(img, 875 * scale, 0, 405 * scale, 232 * scale, 875, 0, 405, 232);
    c.restore();
  }
  // A travelling wave along the two scarf tails. Its amplitude vanishes at the knot.
  c.save(); clip(c, [842, 475, 890, 475, 902, 448, 925, 426, 951, 421, 961, 459, 940, 499, 921, 527, 908, 540, 851, 522]);
  const z = c.canvas.width / W;
  for (let i = floor(840 * z); i < 963 * z; i += 2) {
    const x = i / z, force = limit((953 - x) / 95);
    const wave = 5.8 * sin(t * 3 + x * .058) + 2.6 * cos(t * 4.57 + x * .09) + 2.6 * gust;
    c.drawImage(img, x * scale, 406 * scale, 2 / z * scale, 150 * scale, x, 406 + wave * force ** 1.6, 2 / z, 150);
  }
  c.restore();
}

// Project the two opposed beams of a revolving lantern along an ellipse. As a
// beam turns toward us it shortens, fans out, then glints in the lens and sea.
function beacon(c, phase, pass) {
  c.save(); c.translate(658, 319); c.globalCompositeOperation = 'screen';
  for (const side of [-1, 1]) {
    const near = side * sin(phase), dx = side * cos(phase);
    const reach = near > 0 ? 352 * dx : 249 * dx;
    const rise = 45 * near - 8, spread = 24 + max(0, near) * 33;
    c.save();
    c.globalAlpha = (.68 + near * .24) * limit(abs(dx) * 6);
    const beam = c.createLinearGradient(0, 0, reach, rise);
    beam.addColorStop(0, '#ffe9a0'); beam.addColorStop(.2, 'rgba(255,221,150,.86)');
    beam.addColorStop(.76, 'rgba(255,200,126,.2)'); beam.addColorStop(1, 'rgba(255,192,117,0)');
    c.fillStyle = beam;
    for (let j = 0; j < 6; j++) {
      c.globalAlpha = (.135 + near * .055) * limit(abs(dx) * 6);
      c.beginPath(); c.moveTo(0, -4); c.lineTo(reach, rise - spread * (1 - j * .09));
      c.lineTo(reach, rise + spread * (1 - j * .09)); c.lineTo(0, 3); c.fill();
    }
    c.restore();
  }
  light(c, 0, 0, 43 + 75 * pass, '255,202,116', .48 + .38 * pass);
  light(c, 0, 0, 76 + 130 * pass, '255,224,182', .37 + .55 * pass, .06);
  light(c, cos(phase) * 7, 0, 11 + 16 * pass, '255,246,192', .94);
  c.restore();
}

function heavens(c, t) {
  for (let i = 0; i < 115; i++) {
    const x = 15 + seed(739 + i) * 946, y = seed(i + 96) ** 1.32 * 215;
    const a = limit(sin(t * (1.18 + i % 3 * .52) + i) * .55 + .42);
    if (a <= .06) continue;
    c.fillStyle = `rgba(255,246,228,${a * .85})`;
    const r = i % 11 === 0 ? 3.4 * a : .87;
    c.fillRect(x - r, y, 2 * r, .9); if (r > 1) { c.fillRect(x, y - r, .8, 2 * r); light(c, x, y, 9, '174,195,255', a * .56); }
  }
  const time = (t + .16) % 13;
  if (time < 1.8) {
    const x = 913 - time * 237, y = 21 + time * 96;
    c.save(); c.translate(x, y); c.rotate(-.385); c.globalAlpha = sin(time / 1.8 * PI) ** 2;
    const trail = c.createLinearGradient(0, 0, 144, 0); trail.addColorStop(0, '#fff5ec'); trail.addColorStop(1, 'rgba(184,179,255,0)');
    c.fillStyle = trail; c.beginPath(); c.moveTo(0, -1); c.lineTo(144, 0); c.lineTo(0, 1); c.fill();
    light(c, 0, 0, 10, '255,245,196', .85); c.restore();
  }
}

// Paper lanterns share the colour of the festival lanterns in the opening film.
export function lantern(c, x, y, w, t, opacity) {
  c.save(); c.translate(x, y); c.rotate(.13 * sin(t)); c.scale(w / 16, w / 16); c.globalAlpha = opacity;
  c.globalCompositeOperation = 'screen'; light(c, 0, 5, 35, '255,125,30', .39);
  c.globalCompositeOperation = 'source-over';
  const shade = c.createLinearGradient(0, -10, 0, 11);
  shade.addColorStop(0, '#f07841'); shade.addColorStop(.64, '#ffbd51'); shade.addColorStop(1, '#fff4a4');
  c.fillStyle = shade; c.beginPath(); c.moveTo(-8, -8); c.quadraticCurveTo(0, -13, 8, -8); c.lineTo(6, 10); c.lineTo(-6, 10); c.fill();
  c.fillStyle = '#ba5032'; c.beginPath(); c.ellipse(0, 10, 6, 1.7, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(183,73,32,.28)'; c.lineWidth = .65; c.beginPath(); c.moveTo(-6, -8); c.lineTo(-4, 9); c.moveTo(5, -8); c.lineTo(3, 9); c.stroke();
  light(c, 0, 8, 9, '255,254,164', .9 + .1 * sin(t * 6)); c.restore();
}

export function paintHarbour(c, img, t, detail = true, particles = true) {
  const scale = c.canvas.width / W;
  c.setTransform(scale, 0, 0, scale, 0, 0); c.drawImage(img, 0, 0, W, H);
  const phase = t * PI / 5.5 + .12, pass = abs(sin(phase)) ** 18;
  wind(c, img, t); tide(c, img, t, pass, detail); beacon(c, phase, pass);
  c.save(); c.globalCompositeOperation = 'screen';
  if (particles) heavens(c, t);
  light(c, 760, 119, 97, '130,180,255', .26 + .04 * sin(t * .88));
  light(c, 1022, 212, 27, '255,170,74', .36);
  for (const [x, y, r] of [[808, 532, 72], [1063, 383, 16], [1095, 449, 30], [1007, 443, 15], [875, 326, 13], [1226, 451, 23], [1146, 298, 34], [1020, 312, 28], [911, 311, 27]]) {
    light(c, x, y, r, '255,147,49', .41 + .07 * sin(t * 3.3 + x) + .05 * cos(t * 5.48 + y));
  }
  if (particles) {
    for (let i = 0; i < 42; i++) {
      const x = 585 + 739 * seed(i + 422) + 11 * sin(t * .57 + i), y = 716 - (t * (3 + i % 5) + i * 84) % 343;
      const a = (.45 + .4 * sin(t * (1.2 + i % 3 * .31) + i)) * limit((y - 373) / 73);
      c.fillStyle = `rgba(255,220,124,${a})`; c.fillRect(x, y, 2, 2); light(c, x, y, 7, '255,160,70', a * .67);
    }
  }
  c.restore();
  if (particles) for (let i = 0; i < 10; i++) {
    const k = (t / (19 + i * 1.46) + i * .378) % 1;
    const x = 877 + seed(i * 5) * 162 - k * 328 + 10 * sin(i + t * .42);
    lantern(c, x, 348 - k * 393, 3.1 + seed(i + 22) ** 3 * 8.5, t * .9 + i, .88 * limit((k - .11) * 5) * limit((1 - k) * 5));
  }
}