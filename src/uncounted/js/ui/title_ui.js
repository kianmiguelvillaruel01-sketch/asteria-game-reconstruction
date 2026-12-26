import { G } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { VERSION, notesHTML } from '../core/report.js';
import { SaveManager, Store, Settings, legacySlots } from '../core/save_manager.js';
import { Records } from '../gameplay/score_levels.js';
import { Secrets } from '../gameplay/secrets.js';
import { UI, el } from './ui_kit.js';
import { animateTitle } from './title_motion.js';
import { openingDue, playOpening } from '../cinema/opening.js';
import titleBg from '../../../assets/halden.jpg';

const icon = (path) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
const arrow = icon('M12 20V4M5 11l7-7 7 7');
const compass = `<svg class="crest" viewBox="0 0 280 88" aria-hidden="true" fill="currentColor">
  <g fill="none" stroke="currentColor" stroke-width="1">
    <circle cx="140" cy="45" r="29" opacity=".65"/><circle cx="140" cy="45" r="34" stroke-dasharray="1 5.67"/>
    <path d="M103 39Q81 32 67 46M177 39Q199 32 213 46" opacity=".8"/>
  </g>
  <path d="M0 44.5L50 43 55 45 50 47ZM280 44.5L230 43 225 45 230 47Z"/>
  <path d="M61 39l2 4 4 2-4 2-2 4-2-4-4-2 4-2zm158 0 2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>
  <path d="M70 47Q95 26 118 68Q103 56 70 47M210 47Q185 26 162 68Q177 56 210 47"/>
  <path d="M79 52Q98 54 114 67Q95 64 79 52M201 52Q182 54 166 67Q185 64 201 52M95 64L117 70Q107 73 95 64M185 64L163 70Q173 73 185 64"/>
  <path d="M90 20l1.5 5.5L97 27l-5.5 1.5L90 34l-1.5-5.5L83 27l5.5-1.5zM190 20l1.5 5.5L197 27l-5.5 1.5L190 34l-1.5-5.5L183 27l5.5-1.5z"/>
  <path d="M119 24l21 14 21-14-14 21 14 21-21-14-21 14 14-21z" fill="none" stroke="currentColor"/>
  <path d="M140 1l7 36 28 8-28 7-7 35-7-35-28-7 28-8z"/>
  <path d="M140 12v33l-5-7zm24 33h-24l6-6zm-24 30V45l5 6zm-24-30h24l-6 5z" fill="#683e39" opacity=".8"/>
  <path d="M140 36l6 9-6 9-6-9z" fill="#fffbe6"/>
</svg>`;
const mark = `<svg class="cursor-star" viewBox="0 0 54 24" fill="currentColor" aria-hidden="true"><path d="M0 12l32-1v2zm29 0l4-3 4 3-4 3zm13-11 3.2 8L54 12l-8.8 3L42 23l-3.2-8-7-3 7-3z"/><path d="M42 8l2 4-2 4-2-4z" fill="#fffce5"/></svg>`;

function setTool(b, label, symbol) {
  if (!b) return;
  b.title = label; b.setAttribute('aria-label', label); b.innerHTML = icon(symbol);
}

export function syncSound() {
  AudioEngine.volumes();
  const b = UI.root.querySelector('[data-a="sound"]');
  setTool(b, Settings.mute ? 'Unmute sound' : 'Mute sound', 'M3 9h4l5-4v14l-5-4H3z' + (Settings.mute ? 'M16 9l6 6m0-6-6 6' : 'M15.6 8.5a5 5 0 010 7M18.7 5.5a9 9 0 010 13'));
}

function syncSize() {
  const full = document.fullscreenElement || document.webkitFullscreenElement;
  setTool(UI.root.querySelector('[data-a="size"]'), full ? 'Leave fullscreen' : 'Fullscreen', full ? 'M8 3v5H3m13-5v5h5M3 16h5v5m8 0v-5h5' : 'M9 4H4v5m11-5h5v5m0 6v5h-5m-6 0H4v-5');
}

async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else document.documentElement.webkitRequestFullscreen();
  } catch { UI.toast('Fullscreen is not available in this window.', 'star'); }
}

function exitGame() {
  const box = el(`<div class="scene dimmed leave-dialog"><section class="leave-box" role="dialog" aria-modal="true" aria-label="Exit game">
    ${compass}<h2>Exit game?</h2><p>${Store.volatile() ? 'Storage is blocked. Closing this window will erase temporary saves.' : 'Your saved games will stay on this device.'}</p>
    <div class="opts"><button class="sel btn leave">Exit</button><button class="sel btn stay" data-sfx="cancel">Cancel</button></div>
  </section></div>`);
  const dialog = UI.open({ name: 'exit', el: box });
  box.querySelector('.stay').onclick = () => UI.close(dialog);
  box.querySelector('.leave').onclick = () => {
    G.Engine.destroy();
    if (document.fullscreenElement || document.webkitFullscreenElement) fullscreen();
    // Normal tabs and embedded previews cannot always be closed by scripts.
    // Shut the game down first so those hosts get the same silent exit.
    const end = el(`<div class="ov scene closed-scene" style="background-image:url(${titleBg})"><div class="leave-box">
      ${compass}<h2>Thanks for playing</h2><p>Game closed. You can close this window.</p><button class="btn">Return to title</button>
    </div></div>`);
    UI.root.appendChild(end);
    const resume = (e) => {
      if (e.type === 'keydown' && (e.repeat || !Input.down('a'))) return;
      removeEventListener('keydown', resume); end.remove(); AudioEngine.unlock(); G.Engine.startTitle();
    };
    end.querySelector('button').onclick = resume;
    addEventListener('keydown', resume);
    if (window.self === window.top && (window.opener || location.protocol === 'file:' || matchMedia('(display-mode: standalone)').matches)) window.close();
  };
}

function decorations() {
  const petals = Array.from({ length: 24 }, (_, i) => `<i style="left:${8 + (i * 47) % 122}%;animation-delay:-${(i * 3.6) % 17}s;animation-duration:${12 + i % 9}s"></i>`);
  const stars = Array.from({ length: 18 }, (_, i) => `<i style="left:${3 + (i * 31) % 69}%;top:${2 + (i * 17) % 28}%;animation-delay:-${(i * 0.7) % 4}s"></i>`);
  return `<div class="stardust" aria-hidden="true">${stars.join('')}</div><div class="petals" aria-hidden="true">${petals.join('')}</div>`;
}

export function openTitle(menus, startup) {
  UI.cg(null); AudioEngine.bgm('title'); AudioEngine.ambient('sea');
  const item = (key, label) => `<button class="sel t-choice" data-a="${key}">${mark}<span>${label}</span>${mark}</button>`;
  const full = document.fullscreenEnabled || document.webkitFullscreenEnabled;
  const n = el(`<div class="title-scene">
    <div class="tbg" style="background-image:url(${titleBg})"><canvas aria-hidden="true" hidden></canvas></div>${decorations()}
    <div class="title-hub">
      <div class="school-name">${compass}<h1>Asteria</h1><h2>World Beyond</h2><h3>The Uncounted</h3></div>
      <nav class="tmenu" aria-label="Main menu">
        ${item('cont', 'Continue')}${item('new', 'New Game')}${item('load', 'Load Game')}${item('patrol', 'Night Patrol')}${item('arcade', 'Arcade')}${item('settings', 'Settings')}${item('exit', 'Exit Game')}
      </nav>
    </div>
    <div class="title-tools"><button class="sel" data-a="sound" data-sfx="none"></button>${full ? '<button class="sel" data-a="size"></button>' : ''}</div>
    <footer class="title-foot">
      <div class="title-keys" aria-hidden="true"><kbd>${arrow}</kbd><kbd>${arrow}</kbd>Navigate <kbd>Enter</kbd>Select <kbd>Esc</kbd>Back</div>
      <div class="title-links">
        <button class="sel" data-a="opening">${icon('M6 4l13 8-13 8z')}Opening Film</button>
        <button class="sel" data-a="help">How to Play</button><button class="sel" data-a="credits">Credits</button>
        ${G.other ? '<button class="sel" data-a="other">Original Asteria</button>' : ''}
        ${G.pack ? `<button class="sel" data-a="joi">${icon('M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4')}JoiPlay</button>` : ''}
        <button class="sel" data-a="notes" title="Update Report" aria-label="Update Report v${VERSION}">v${VERSION}</button>
      </div>
    </footer>
  </div>`);
  const byKey = (id) => n.querySelector(`[data-a="${id}"]`);
  const harbour = animateTitle(n, titleBg);
  // The live harbor is the first shot. A player can start immediately instead
  // of waiting for the cut, and a menu action cancels the idle screening.
  let leadIn = startup && openingDue() ? 9 : 0;
  const active = () => { leadIn = 0; };
  n.addEventListener('pointerdown', active, true);
  n.addEventListener('pointermove', active);
  const refresh = () => {
    const latest = SaveManager.latest(), v = latest && latest[1];
    const cont = byKey('cont'), patrol = byKey('patrol');
    cont.hidden = !v; n.classList.toggle('has-save', !!v);
    for (const b of [cont, patrol]) {
      const old = b.querySelector('small'); if (old) old.remove();
      if (!v) continue;
      const info = document.createElement('small');
      info.textContent = `${v.name || 'Ren'}  /  ${b === cont ? `Day ${(v.clock || v).day || 1}` : `Best Lv ${Records.level('quiet')}`}`;
      b.title = b === cont ? `Play time: ${AsteriaTime.format((v.clock || v).playtimeSeconds || 0)}` : 'Play without changing your story';
      b.querySelector('span').appendChild(info);
    }
  };
  refresh();
  if (startup && legacySlots().length && !Store.get('asteria.wb.legacy.notice')) { Store.set('asteria.wb.legacy.notice', 1); setTimeout(() => UI.toast('Your original v17 saves are safe and unchanged. This is a new story with its own slots.', 'save', 8000), 1200); }
  const actions = {
    cont: () => { const last = SaveManager.latest(); if (last) G.Engine.loadGame(last[0]); else { refresh(); UI.refocus(); } },
    new: () => menus.newGame(), load: () => menus.saveLoad(), patrol: () => G.Engine.practice(),
    arcade: () => menus.arcade(), settings: () => menus.settings(), help: () => menus.howTo(),
    other: () => G.other(),
    notes: () => UI.panel('Update Report', notesHTML(), { name: 'notes' }), joi: () => menus.joiplay(),
    sound: () => { Settings.set('mute', !Settings.mute); syncSound(); }, size: fullscreen,
    credits: () => menus.credits(), exit: exitGame, opening: playOpening,
  };
  n.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => actions[b.dataset.a](); });
  const onAct = (a) => {
    active();
    if (Secrets.press(a)) return true;
    const c = UI.cur(), main = UI.items().filter((b) => b.classList.contains('t-choice'));
    const i = main.indexOf(c);
    if (a === 'up' || a === 'down') {
      UI.focus(i < 0 ? main[0] : main[(i + main.length + (a === 'up' ? -1 : 1)) % main.length]);
    } else if (a === 'menu' || a === 'left' || a === 'right') {
      const all = [main[0], ...UI.items().filter((b) => !b.classList.contains('t-choice'))];
      UI.focus(all[(Math.max(0, all.indexOf(c)) + all.length + (a === 'left' ? -1 : 1)) % all.length]);
    } else if (a === 'b') {
      if (i < 0) UI.focus(main[0]); else if (c === byKey('exit')) exitGame(); else UI.focus(byKey('exit'));
    } else return false;
    return true;
  };
  const frame = (dt, acts, now) => {
    harbour.frame(dt, now);
    if (leadIn > 0 && !acts.length && (leadIn -= dt) <= 0 && openingDue()) playOpening();
  };
  UI.open({ name: 'title', el: n, onAct, onFrame: frame, onReturn: () => { active(); refresh(); harbour.refresh(); }, onClose: () => {
    harbour.dispose();
    document.removeEventListener('fullscreenchange', syncSize);
    document.removeEventListener('webkitfullscreenchange', syncSize);
  } });
  syncSound(); syncSize();
  document.addEventListener('fullscreenchange', syncSize);
  document.addEventListener('webkitfullscreenchange', syncSize);
  if (Store.volatile()) UI.toast('Storage is blocked. Export a save before closing the game.', 'save', 5000);
}