// Player for the opening film. Canvas only: no video element, no codec, the same picture everywhere.
import { clamp, G } from '../core/context.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Settings, K, Store } from '../core/save_manager.js';
import { el, UI } from '../ui/ui_kit.js';
import { reducedMotion } from '../ui/title_motion.js';
import { duration, paintFilm, filmText } from './sequence.js';
import train from '../../../assets/cg_arrival.jpg';
import supper from '../../../assets/wb_supper.jpg';
import classroom from '../../../assets/cg_classroom.jpg';
import clock from '../../../assets/cg_clock.jpg';
import hall from '../../../assets/cg_quiet.jpg';
import shelter from '../../../assets/wb_shelter.jpg';
import gate from '../../../assets/wb_gate.jpg';
import harbour from '../../../assets/title_bg.jpg';

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const speaker = 'M3 9h4l5-4v14l-5-4H3z';
function setButton(b, name, path) { b.setAttribute('aria-label', name); b.title = name; b.innerHTML = svg(path); }
// The score changes with the picture: music box, then the hush, then the home key again.
const cue = (t) => (t < 10.8 ? 'title' : t < 13.8 ? null : t < 23.4 ? 'lullaby' : 'title');

let shown = false;
export function openingDue() {
  return !shown && !reducedMotion() && (Settings.opening === 'always' || (Settings.opening === 'once' && !Store.get(K.opening)));
}

export function playOpening() {
  if (UI.top()?.name === 'opening') return Promise.resolve();
  shown = true;
  const root = el(`<div class="film-screen" role="dialog" aria-label="And One, the opening film">
    <canvas width="960" height="540" role="img" aria-label="${filmText.replace(/"/g, '&quot;')}"></canvas>
    <div class="film-credit">And One</div>
    <div class="film-controls">
      <button class="film-pause"></button><button class="film-sound"></button>
      <input aria-label="Opening film position" type="range" min="0" max="${duration}" step="0.01" value="0">
      <button class="film-skip">Skip ${svg('M4 5l10 7-10 7zm14 0v14')}</button>
    </div></div>`);
  const q = (s) => root.querySelector(s), cv = q('canvas'), bar = q('input'), sound = q('.film-sound'), pause = q('.film-pause'), c = cv.getContext('2d');
  let time = 0, paused = false, closed = false, painted = -1, waiting = 0, track, silent = Settings.mute || !Settings.bgm;
  let frames = [train, supper, classroom, clock, hall, shelter, gate, harbour].map((src) => { const im = new Image(); im.src = src; return im; });
  const prev = AudioEngine.now() || 'title';
  AudioEngine.bgm(null); AudioEngine.ambient(null);

  function audio() { const want = silent || paused || document.hidden ? null : cue(time); if (want !== track) { track = want; AudioEngine.bgm(want); } }
  function buttons() {
    setButton(pause, paused ? 'Play film' : 'Pause film', paused ? 'M6 4l13 8-13 8z' : 'M7 4v16m10-16v16');
    setButton(sound, silent ? 'Enable film sound' : 'Mute film', speaker + (silent ? 'M16 9l6 6m0-6-6 6' : 'M15.6 8.5a5 5 0 010 7M18.7 5.5a9 9 0 010 13'));
    sound.hidden = Settings.mute || !Settings.bgm; root.classList.toggle('paused', paused); audio();
  }
  const seek = (v) => { time = clamp(v, 0, duration); painted = -1; audio(); };
  return new Promise((resolve) => {
    const finish = () => { if (closed) return; Store.set(K.opening, true); UI.close(ov); };
    const ov = UI.open({ el: root, name: 'opening', raw: true, cover: true,
      onClose() {
        closed = true; document.removeEventListener('visibilitychange', audio); frames = null; cv.width = cv.height = 1;
        if (G.mode === 'title') { AudioEngine.bgm(prev); AudioEngine.ambient('sea'); }
        resolve();
      },
      onFrame(dt, acts) {
        for (const a of acts) {
          if (a === 'a' || a === 'b' || a === 'menu') return finish();
          if (a === 'left' || a === 'right') seek(time + (a === 'left' ? -4 : 4));
          if (a === 'up' || a === 'down') pause.click();
        }
        // A painting that never decodes must not strand anyone on a black screen.
        if (!frames.every((im) => im.naturalWidth > 0)) { waiting += dt; if (waiting > 4) finish(); return; }
        if (!paused) time += dt;
        if (time >= duration) return finish();
        audio();
        if (painted < 0 || time - painted >= 0.03) { paintFilm(c, frames, time); painted = time; }
        bar.value = time; bar.style.setProperty('--progress', `${time / duration * 100}%`);
      },
    });
    q('.film-skip').onclick = finish;
    pause.onclick = () => { paused = !paused; buttons(); };
    sound.onclick = () => { silent = !silent; buttons(); };
    cv.onclick = () => pause.click();
    bar.oninput = () => seek(Number(bar.value));
    document.addEventListener('visibilitychange', audio);
    buttons();
  });
}
