// Shared boot for the web build (React shell) and the JoiPlay pack (plain script, no modules).
import './legacy/polyfills.js';
import { G } from './core/context.js';
import { Engine } from './gameplay/engine.js';

export function boot(root, opts = {}) {
  if (root.getAttribute('data-booted')) return Engine;
  root.setAttribute('data-booted', '1');
  // The download lives alongside the hosted game, never inside its own ZIP.
  G.pack = opts.pack || null; G.other = opts.other || null;
  // UI scales from one root font size: comfortable on a 360px-tall phone, capped on desktops.
  const scale = () => { const s = Math.max(10.5, Math.min(18, Math.min(innerHeight / 32, innerWidth / 50))); document.documentElement.style.fontSize = `${s}px`; };
  scale();
  addEventListener('resize', scale);
  root.classList.add('app', 'wb');
  root.addEventListener('contextmenu', (e) => e.preventDefault());
  Engine.boot(root);
  window.__asteria = G; // inspection hook used by the automated tests
  return Engine;
}
