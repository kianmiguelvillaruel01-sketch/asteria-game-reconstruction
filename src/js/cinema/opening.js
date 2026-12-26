import { clamp, G } from '../core/context.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Settings, K, Store } from '../core/save_manager.js';
import { el, UI } from '../ui/ui_kit.js';
import { reducedMotion } from '../ui/title_motion.js';
import { duration, paintFilm, filmText } from './sequence.js';
import videoURL from '../../assets/opening.mp4';
import train from '../../assets/cg_arrival.jpg';
import festival from '../../assets/cg_festival.jpg';
import camera from '../../assets/cg_negative.jpg';
import photograph from '../../assets/cg_print.jpg';
import register from '../../assets/cg_1987.jpg';
import clock from '../../assets/cg_clock.jpg';
import hall from '../../assets/cg_quiet.jpg';
import pier from '../../assets/cg_lamps13.jpg';

const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const speaker = 'M3 9h4l5-4v14l-5-4H3z';
function setButton(b, name, path) {
  b.setAttribute('aria-label', name); b.title = name; b.innerHTML = svg(path);
}

let shown = false;
export function openingDue() {
  return !shown && !reducedMotion() && (Settings.opening === 'always' || (Settings.opening === 'once' && !Store.get(K.opening)));
}

export function playOpening() {
  if (UI.top()?.name === 'opening') return;
  shown = true;
  const root = el(`<div class="film-screen" role="dialog" aria-label="The Thirteenth Light">
    <video playsinline webkit-playsinline disableremoteplayback disablepictureinpicture preload="auto" aria-label="${filmText.replace(/"/g, '&quot;')}"></video>
    <canvas width="960" height="540" hidden aria-hidden="true"></canvas>
    <div class="film-credit">The Thirteenth Light</div>
    <div class="film-controls">
      <button class="film-pause"></button><button class="film-sound"></button>
      <input aria-label="Opening film position" type="range" min="0" max="${duration}" step="0.01" value="0">
      <button class="film-skip">Skip ${svg('M4 5l10 7-10 7zm14 0v14')}</button>
    </div></div>`);
  const q = (s) => root.querySelector(s), video = q('video'), cv = q('canvas'), bar = q('input');
  const sound = q('.film-sound'), pause = q('.film-pause');
  video.poster = train; video.volume = clamp(Settings.bgm, 0, 1);
  let frames = null, c, time = 0, paused = false, closed = false, stalled = 0, painted = -1;
  let silent = Settings.mute || !Settings.bgm;
  const prev = AudioEngine.now() || 'title';
  AudioEngine.bgm(null); AudioEngine.ambient(null); AudioEngine.cinema(true);

  function buttons() {
    setButton(pause, paused ? 'Play film' : 'Pause film', paused ? 'M6 4l13 8-13 8z' : 'M7 4v16m10-16v16');
    setButton(sound, silent ? 'Enable film sound' : 'Mute film', speaker + (silent ? 'M16 9l6 6m0-6-6 6' : 'M15.6 8.5a5 5 0 010 7M18.7 5.5a9 9 0 010 13'));
    sound.hidden = Settings.mute || !Settings.bgm;
    root.classList.toggle('paused', paused);
  }
  function stopVideo() {
    video.onended = video.onerror = null; video.pause(); video.removeAttribute('src'); video.load();
  }
  function audio() {
    video.muted = silent;
    if (frames) {
      AudioEngine.cinema(paused || silent);
      AudioEngine.bgm(silent || paused ? null : time < 12 ? 'title' : 'thirteen');
    }
    buttons();
  }
  function fallback() {
    if (closed || frames) return;
    // Some older Android WebViews can't decode embedded H.264. Replay the same
    // animation timeline on Canvas with the game's live music box instead.
    frames = [train, festival, camera, photograph, register, clock, hall, pier].map((src) => {
      const im = new Image(); im.src = src; return im;
    });
    c = cv.getContext('2d'); video.hidden = true; cv.hidden = false; stopVideo(); audio();
  }
  function runVideo() {
    if (closed || frames || paused || document.hidden) return;
    const task = video.play();
    if (task) task.catch((error) => {
      if (closed || frames || paused || document.hidden || error.name === 'AbortError') return;
      if (!silent && error.name === 'NotAllowedError') { silent = true; audio(); runVideo(); }
      else fallback();
    });
  }
  function syncPlayback() {
    if (paused || document.hidden) video.pause(); else runVideo();
    audio();
  }
  function seek(value) {
    time = clamp(value, 0, duration); stalled = 0; painted = -1;
    if (!frames && video.readyState) video.currentTime = time;
    if (frames) audio();
  }
  return new Promise((resolve) => {
    const finish = () => {
      if (closed) return;
      Store.set(K.opening, true); UI.close(ov);
    };
    const ov = UI.open({ el: root, name: 'opening', raw: true, cover: true,
      onClose() {
        closed = true; document.removeEventListener('visibilitychange', syncPlayback);
        stopVideo(); frames = null; cv.width = cv.height = 1;
        AudioEngine.cinema(false);
        if (G.mode === 'title') { AudioEngine.bgm(prev); AudioEngine.ambient('sea'); }
        resolve();
      },
      onFrame(dt, acts) {
        for (const a of acts) {
          if (a === 'a' || a === 'b' || a === 'menu') return finish();
          if (a === 'left' || a === 'right') seek(time + (a === 'left' ? -4 : 4));
          if (a === 'up' || a === 'down') pause.click();
        }
        if (frames) {
          if (!paused) time += dt;
          if (time >= duration) return finish();
          if (!paused && time >= 12 && time - dt < 12) audio();
          if (painted < 0 || time - painted >= .04) {
            if (frames.every((im) => im.naturalWidth > 0)) { paintFilm(c, frames, time); painted = time; }
            else if (time > 2 && frames.some((im) => im.complete && !im.naturalWidth)) return finish();
          }
        } else {
          if (video.currentTime !== time) { time = video.currentTime; stalled = 0; }
          else if (!paused && (stalled += dt) > 2.5) fallback();
        }
        bar.value = time; bar.style.setProperty('--progress', `${time / duration * 100}%`);
      },
    });
    q('.film-skip').onclick = finish;
    pause.onclick = () => { paused = !paused; syncPlayback(); };
    sound.onclick = () => { silent = !silent; audio(); };
    video.onclick = cv.onclick = () => pause.click();
    bar.oninput = () => seek(Number(bar.value));
    video.onended = finish; video.onerror = fallback;
    document.addEventListener('visibilitychange', syncPlayback);
    video.src = videoURL; syncPlayback();
  });
}

export function downloadFilm() {
  const a = document.createElement('a'); a.href = videoURL; a.download = 'Asteria - The Thirteenth Light.mp4';
  document.body.appendChild(a); a.click(); a.remove();
}