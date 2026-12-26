import { clamp, rng } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { Scene } from '../core/scene.js';
import { UI, el } from '../ui/ui_kit.js';
import { reducedMotion } from '../ui/title_motion.js';
import { AudioEngine } from '../core/audio_engine.js';
import { canvas } from '../world/art_core.js';
import { ic } from '../world/art_icons.js';
import { light } from '../world/harbour.js';
import hollow from '../../../assets/night_hollow.jpg';
import listener from '../../../assets/night_listener.jpg';
import mirror from '../../../assets/night_mirror.jpg';
import warden from '../../../assets/night_warden.jpg';
import shadow from '../../../assets/hollow.jpg';

const faces = {
  hollow: { name: 'The Hollow', src: hollow, gaze: 159, gap: 59, jaw: 276, color: '196,231,255', scale: 1.25, icon: 'moon' },
  listener: { name: 'The Listener', src: listener, gaze: 163, jaw: 265, color: '85,211,188', scale: 1.17, icon: 'radio' },
  mirror: { name: 'The Pale One', src: mirror, gaze: 161, gap: 51, jaw: 231, color: '194,149,255', scale: 1.65, icon: 'shard' },
  warden: { name: 'Bell Warden', src: warden, gaze: 231, gap: 43, jaw: 316, color: '255,157,56', scale: 1.34, icon: 'bell' },
};
const images = {};
const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
const { floor, abs, sin, PI } = Math;

export function intensity() {
  if (Settings.scare === 'off') return 'off';
  return Settings.scare === 'full' && !reducedMotion() ? 'full' : 'mild';
}

function image(kind) {
  if (!images[kind]) {
    const im = new Image(); im.src = kind === 'shadow' ? shadow : faces[kind].src; images[kind] = im;
  }
  return images[kind];
}

export function prepareContact() {
  const mode = intensity();
  if (mode !== 'off') image('shadow');
  if (mode === 'full') { Object.keys(faces).forEach(image); AudioEngine.prepareCry(); }
}

function snow() {
  const src = canvas(196, 144), c = src.getContext('2d'), data = c.createImageData(src.width, src.height);
  const random = rng(1317);
  for (let i = 0; i < data.data.length; i += 4) {
    const value = random() * 255;
    data.data[i] = value; data.data[i + 1] = value; data.data[i + 2] = value; data.data[i + 3] = 255;
  }
  c.putImageData(data, 0, 0); return src;
}

// Project different sections of the face through the glass, keeping the middle pair of eyes still.
function splinters(c, img, t) {
  const jag = 7 + t * 20;
  for (const [a, b, d, u, v, w] of [[317, 78, 276, 0, 313, 192], [463, 107, 692, 0, 568, 201],
    [309, 168, 83, 291, 286, 409], [482, 174, 520, 442, 660, 260], [353, 279, 178, 433, 297, 448]]) {
    const side = a > 400 ? 1 : -1;
    c.save(); c.beginPath(); c.moveTo(a, b); c.lineTo(d, u); c.lineTo(v, w); c.closePath();
    c.strokeStyle = 'rgba(222,225,255,.64)'; c.lineWidth = 1; c.stroke(); c.clip();
    c.translate(a, b); c.scale(-1.17, 1.17); c.translate(-a + side * jag, -b + 9 * sin(7 * t + a));
    c.globalAlpha = .71; c.drawImage(img, 0, 0, 800, 450); c.restore();
  }
}

function compositeFace(c, kind, t, hitch, glitch, random) {
  const { width: w, height: h } = c.canvas, face = faces[kind];
  const img = image(kind).naturalWidth ? image(kind) : image('shadow');
  c.fillStyle = '#020208'; c.fillRect(0, 0, w, h);
  if (!img.naturalWidth) return;
  const kick = ease((t - .059) / .109), close = ease((t - .61) / .33);
  const portrait = w < h;
  const amount = Settings.shake ? 1 : 0;
  const size = face.scale * (.49 + .73 * kick - .16 * ease((t - .19) / .14) + .43 * close + hitch * .095);
  const zoom = (portrait ? Math.min(w / 278, h / 460) : h / 450) * size;
  const eye = face.gaze + (kind === 'mirror' ? 30 : 45);
  const aim = 225 * (1 - kick) + kick * eye - close * 14 + amount * (random() - .5) * 9;
  const sway = (kind === 'mirror' ? -.088 : kind === 'warden' ? .043 : .02);
  c.save(); c.translate(w / 2 + amount * (random() - .5) * w * .045, h / 2);
  c.rotate(sway * (1 - t * 2) + amount * (random() - .5) * .079);
  c.scale(zoom, zoom); c.translate(kind === 'mirror' ? -395 : -400, -aim);
  const split = face.jaw;
  const stretch = .83 + kick * .23 + (kind === 'listener' ? .16 : .076) * sin(t * 57) + hitch * .1;
  const sy = img.height * split / 450;
  c.drawImage(img, 0, 0, img.width, sy, 0, 0, 800, split);
  c.drawImage(img, 0, sy, img.width, img.height - sy, 0, split - .36, 800, (450 - split) * stretch);
  if (kind === 'mirror') splinters(c, img, t);
  c.globalCompositeOperation = 'screen';
  if (face.gap) for (const side of [-1, 1]) {
    const px = (kind === 'mirror' ? 394 : 399.5) + side * face.gap;
    light(c, px, face.gaze, 11 + 5 * kick, face.color, .6 + .21 * sin(t * 9));
    if (glitch) light(c, px, face.gaze, 32 + close * 28, face.color, .64, .037);
  }
  if (kind === 'warden') {
    c.save(); c.translate(400, 235); c.rotate(t * PI * 1.9); c.strokeStyle = 'rgba(232,182,113,.25)'; c.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      c.rotate(PI / 30); c.beginPath(); c.moveTo(0, 153); c.lineTo(0, i % 5 === 0 ? 169 : 157); c.stroke();
    }
    c.restore();
  }
  c.restore();
}

function projection(cv, kind) {
  const c = cv.getContext('2d'), plate = canvas(1, 1), p = plate.getContext('2d');
  const split = canvas(1, 1), s = split.getContext('2d');
  const glitch = Settings.glitch, grain = glitch && snow();
  let width = 0, height = 0, previous = -1;
  return (seconds) => {
    // Quantize the animation, never the game loop. Four repeated audio grains
    // punch matching holes in the video signal. Avoid full-field strobe frames.
    const jam = glitch && seconds >= .39 && seconds < .598;
    const i = floor(seconds * (Settings.gfx === 'saver' ? 22 : 34));
    if (previous === i && width === innerWidth && height === innerHeight) return;
    previous = i;
    if (width !== innerWidth || height !== innerHeight) {
      width = innerWidth; height = innerHeight;
      const k = Math.min(1, (Settings.gfx === 'saver' ? 760 : 1280) / Math.max(width, height));
      cv.width = plate.width = split.width = Math.round(width * k);
      cv.height = plate.height = split.height = Math.round(height * k);
    }
    const w = cv.width, h = cv.height, random = rng(i + 1003);
    const t = jam ? .39 + (seconds - .39) % .052 : seconds;
    const hitch = jam ? (floor((seconds - .39) / .052) % 2 ? 1 : -1) : 0;
    compositeFace(p, kind, t, hitch, glitch, random);
    c.drawImage(plate, 0, 0);
    if (glitch) {
      const surge = jam || (seconds > .86 && seconds < .94) || seconds < .17;
      const offset = w * (surge ? .024 : .006) * (random() > .5 ? 1 : -1);
      // Separate the red channel of the frame and offset it without flashing white.
      s.globalCompositeOperation = 'source-over'; s.drawImage(plate, 0, 0);
      s.globalCompositeOperation = 'multiply'; s.fillStyle = '#ff0000'; s.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'multiply'; c.fillStyle = '#00ffff'; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'screen'; c.drawImage(split, offset, 0);
      c.globalCompositeOperation = 'source-over';
      for (let j = 0; j < (surge ? 18 : 7); j++) {
        const y = floor(random() * h * .91), sh = 1 + floor(random() ** 3 * h * .053);
        const dx = floor((random() - .5) * w * (surge ? .32 : .1));
        c.drawImage(plate, 0, y, w, sh, dx, y, w, sh);
        c.fillStyle = `rgba(${faces[kind].color},.25)`; c.fillRect(0, y + sh, w, 1);
      }
      c.imageSmoothingEnabled = false;
      c.globalAlpha = surge ? .125 : .065; c.drawImage(grain, -random() * 110, -random() * 110, w + 120, h + 120);
      c.globalAlpha = 1; c.fillStyle = 'rgba(0,0,18,.25)';
      for (let y = 0; y < h; y += 3) c.fillRect(0, y, w, 1);
    }
    const dark = Math.max(.82 * (1 - ease(t / .132)), ease((seconds - .975) / .21));
    c.fillStyle = `rgba(0,0,5,${dark})`; c.fillRect(0, 0, w, h);
    if (glitch && seconds > 1.085) {
      const span = ease((1.21 - seconds) / .124);
      c.fillStyle = `rgba(${faces[kind].color},.72)`; c.fillRect((1 - span) * w / 2, h / 2, w * span, 1.8);
    }
  };
}

export function contact(kind, preview = false) {
  const mode = intensity();
  if (mode === 'off') { if (!preview) AudioEngine.sfx('hit'); return Promise.resolve(true); }
  if (Scene.has('scare')) return Promise.resolve(false);
  const loud = mode === 'full';
  const node = el(`<div class="scare ${mode}" data-kind="${kind}" aria-hidden="true">${loud ? '<canvas></canvas>' : `<img alt="" src="${shadow}">`}</div>`);
  const paint = loud ? projection(node.querySelector('canvas'), kind) : null;
  return new Promise((resolve) => {
    const start = performance.now(), length = loud ? 1.38 : .58;
    let complete = false;
    const finish = () => { complete = true; UI.close(ov); };
    const ov = UI.open({ el: node, name: 'scare', raw: true, cover: true,
      onFrame(dt, acts, now) {
        const t = Math.max(0, (now - start) / 1000);
        if (t >= length || (preview && (acts.includes('b') || acts.includes('menu')))) return finish();
        if (paint) paint(t);
        node.style.opacity = String(loud ? 1 - ease((t - 1.19) / .19) : sin(t * PI / length));
      },
      onClose() {
        clearTimeout(timer); AudioEngine.endContact(); UI.root.classList.remove('scare-on');
        Scene.owners.delete('scare'); resolve(complete);
      },
    });
    // A suspended WebView can miss every animation frame. Don't leave a stale mask on return.
    const timer = setTimeout(finish, length * 1000 + 180);
    UI.root.classList.add('scare-on'); Scene.own('scare', 'Quiet Hour contact', () => UI.close(ov));
    if (preview) node.onclick = finish;
    if (loud) AudioEngine.contact(kind); else AudioEngine.sfx('hit');
  });
}

export function previewContact() {
  if (intensity() === 'off') { UI.toast('Jumpscares are off.', 'gear'); return; }
  prepareContact();
  const warning = intensity() === 'full' ? 'These previews contain a sudden close-up, distortion and a scream. Lower the scream volume first if needed.' : 'Mild mode uses a quiet shadow without the scream or distortion.';
  const p = UI.panel('Jumpscare preview', `<p>${warning}</p><p class="dim">Pick an encounter to play it. Tap or press Back to stop.</p>
    ${Object.keys(faces).map((id) => `<button class="sel row" data-preview="${id}">${ic(faces[id].icon)}<span>${faces[id].name}</span><small>Preview</small></button>`).join('')}`, { name: 'sampler', cls: 'scare-sampler' });
  p.node.classList.add('dimmed');
  p.body.querySelectorAll('[data-preview]').forEach((b) => {
    b.onclick = async () => { await contact(b.dataset.preview, true); if (UI.top() === p.ov) UI.focus(b, true); };
  });
}