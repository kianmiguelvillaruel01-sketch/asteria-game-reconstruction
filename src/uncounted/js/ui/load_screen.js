import { clamp, wait } from '../core/context.js';
import { UI, el } from './ui_kit.js';
import { reducedMotion } from './title_motion.js';
import { sheetFor, dropSheet, drawSheet } from '../world/art_characters.js';
import lights from '../../../assets/cg_quiet.jpg';

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// A blocking input layer, not a second copy of the game. Progress is supplied
// by the loader at save, map, population and first-frame checkpoints.
export function loadingScreen() {
  const n = el(`<div class="load-scene" role="status" style="background-image:url(${lights})">
    <div class="load-copy">
      <h2>Returning to Halden</h2>
      <div class="load-line" role="progressbar" aria-label="Loading game" aria-valuemin="0" aria-valuemax="100">
        <i></i><canvas width="32" height="48" aria-hidden="true"></canvas>
      </div>
      <p aria-live="polite">Checking save...</p>
    </div></div>`);
  const cv = n.querySelector('canvas'), c = cv.getContext('2d'), bar = n.querySelector('.load-line');
  const text = n.querySelector('p'), start = performance.now(), still = reducedMotion();
  let sheet, elapsed = 0, last = 0;
  const ov = UI.open({ name: 'loading', el: n, raw: true, cover: true,
    onFrame(dt) {
      if (!sheet || (still && elapsed)) return;
      elapsed += dt;
      c.clearRect(0, 0, 32, 48); drawSheet(c, sheet, 'right', still || last === 100 ? 0 : 1 + (Math.floor(elapsed * 9) % 4), 0, 0);
    }, onClose: () => dropSheet('resume'),
  });
  const progress = (value, label) => {
    last = Math.round(clamp(value, 0, 1) * 100);
    bar.setAttribute('aria-valuenow', last); bar.querySelector('i').style.width = `${last}%`; cv.style.left = `${last}%`;
    if (label) text.textContent = label;
  };
  progress(.035);
  return {
    async ready() { await nextFrame(); await nextFrame(); },
    student(look) { sheet = sheetFor('resume', look); },
    async step(value, label) {
      progress(value, label);
      await nextFrame();
    },
    async reveal(location) {
      progress(1, location);
      // Keep the transition legible on a cache hit, without delaying slower devices further.
      await wait(Math.max(140, (still ? 220 : 630) - (performance.now() - start)));
      if (!still) { n.classList.add('loaded'); await wait(240); }
    },
    close: () => UI.close(ov),
  };
}