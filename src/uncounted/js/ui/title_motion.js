import { Settings } from '../core/save_manager.js';
import { paintHarbour } from '../world/harbour.js';

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Driven by the game loop, so the title consumes no frames behind another screen.
export function animateTitle(host, url) {
  const cv = host.querySelector('.tbg canvas'), ctx = cv.getContext('2d', { alpha: false });
  const image = new Image();
  let life = 0, then = -1, last = '', enabled, ambient;
  image.src = url;
  function refresh() {
    const saver = Settings.gfx === 'saver';
    const width = saver ? 960 : Math.max(1280, Math.min(1920, Math.ceil(Math.max(innerWidth, innerHeight * 1.4) * Math.min(1.5, devicePixelRatio || 1) / 16) * 16));
    if (cv.width !== width) { cv.width = width; cv.height = width * 9 / 16; }
    enabled = Settings.harbour && !reducedMotion(); ambient = Settings.particles;
    host.classList.toggle('still', !enabled); host.classList.toggle('bare', !ambient);
    then = -1; last = `${innerWidth}/${innerHeight}`;
  }
  refresh();
  return {
    refresh,
    frame(dt, now) {
      if (!image.naturalWidth || !ctx) return;
      if (last !== `${innerWidth}/${innerHeight}`) refresh();
      if (enabled) life += dt;
      const saver = Settings.gfx === 'saver';
      if (then >= 0 && (!enabled || now - then < (saver ? 72 : 32))) return;
      then = now;
      paintHarbour(ctx, image, enabled ? life : 0, !saver, ambient);
      cv.hidden = false;
    },
    dispose() { cv.width = cv.height = 1; },
  };
}