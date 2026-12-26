// Title screen, character creator, Save/Load, Pause menu, Journal, Inventory, Friends, Settings and Debug tools.
import { G, DIR, clamp, esc, pick } from '../core/context.js';
import { Store, K, Settings, SaveManager } from '../core/save_manager.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine, ALBUM } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { UI, el } from './ui_kit.js';
import { Phone } from './phone_ui.js';
import { ic } from '../world/art_icons.js';
import { charPB, sheetFor, dropSheet, drawSheet, HAIRS } from '../world/art_characters.js';
import { portraitFor, dropPortrait } from '../world/art_portraits.js';
import { NPC, rankOf, rankName, whereIs } from '../narrative/npc_roster.js';
import { Quests } from '../beyond/quests.js';
import { Magic } from '../beyond/magic.js';
import { Wb } from '../beyond/state.js';
import { Story, CHAPTERS, STEPS, chapterOf } from '../narrative/story_chapters.js';
import { Chat } from '../narrative/story_messages.js';
import { Puzzles } from '../gameplay/puzzles.js';
import { Arcade } from '../gameplay/arcade_games.js';
import { Quiet } from '../gameplay/quiet_hour.js';
import { Eco, ITEMS } from '../gameplay/cafe_shops.js';
import { Score } from '../gameplay/score_levels.js';
import { Bus } from '../world/bus_network.js';
import { Renderer } from '../world/sprites_renderer.js';
import { MAP_IDS, mapDef } from '../world/map_data.js';
import { Weather, SEASONS, WEATHER } from '../world/weather.js';
import { Branch } from '../narrative/story_branches.js';
import { Traffic } from '../world/traffic.js';
import { Secrets } from '../gameplay/secrets.js';
import { Errands } from '../gameplay/errands.js';
import { Log } from '../core/report.js';
import { openTitle, syncSound } from './title_ui.js';
import { playOpening, openingDue, downloadFilm } from '../cinema/opening.js';
import { previewContact } from '../cinema/contact.js';
import { reducedMotion } from './title_motion.js';

const COLORS = ['#1f1a24', '#4a3326', '#8a4b2a', '#b5482f', '#e0b45a', '#d9d2c8', '#2d4a3a', '#5a3a6a', '#2f5a8a', '#c9607a'];
const EYES = ['#4a6f9c', '#5a8a4a', '#8a5a2a', '#3a2a3a', '#7a5a8a', '#3f8a86'];
const COLOR_NAMES = ['Black', 'Brown', 'Chestnut', 'Red', 'Blonde', 'Silver', 'Forest', 'Violet', 'Blue', 'Rose'];
const EYE_NAMES = ['Blue', 'Green', 'Amber', 'Dark', 'Violet', 'Teal'];
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// A left/right option row usable by d-pad, keyboard and touch.
function stepper(label, get, set, names) {
  const n = el(`<button class="sel row stepper" data-sfx="cursor"><span>${label}</span><i data-d="-1">◀</i><b></b><i data-d="1">▶</i></button>`);
  const show = () => { n.querySelector('b').textContent = names(get()); };
  n._step = (d) => { set(d); show(); };
  n.addEventListener('click', (e) => { const d = e.target.dataset.d; n._step(d ? +d : 1); });
  show();
  return n;
}
const cycle = (list, v, d) => list[(list.indexOf(v) + d + list.length) % list.length];

export const Menus = {
  // ---------------------------------------------------------------- title
  title(startup = false) { openTitle(this, startup); },

  newGame() {
    const look = { skin: 1, style: 'messy', hair: COLORS[1], eye: EYES[0], legs: 'pants', fem: false, acc: [] };
    const n = el(`<div class="scene dimmed"><div class="win panel big create"><header><h2>New Student</h2><button class="sel x" data-sfx="cancel" aria-label="Back">✕</button></header><div class="body"><div class="preview"><canvas class="pface" width="288" height="288"></canvas><canvas class="pwalk" width="32" height="48"></canvas></div><div class="form scroll"><label class="field"><span>Name</span><input type="text" maxlength="12" value="Ren" data-enter="1" aria-label="Your name"></label><div class="steps"></div><div class="opts"><button class="sel btn small rnd">Surprise me</button><button class="sel btn begin">Enrol ▶</button></div></div></div></div></div>`);
    const face = n.querySelector('.pface').getContext('2d'), walk = n.querySelector('.pwalk').getContext('2d'), input = n.querySelector('input');
    const redraw = () => { dropSheet('preview'); dropPortrait('preview'); face.clearRect(0, 0, 288, 288); face.drawImage(portraitFor('preview', look, 'h'), 0, 0, 288, 288); };
    const step = (label, key, list, names) => stepper(label, () => look[key], (d) => { look[key] = cycle(list, look[key], d); redraw(); }, names);
    const toggle = (label, get, set, names) => stepper(label, get, () => { set(!get()); redraw(); }, (v) => names[v ? 1 : 0]);
    const rows = [step('Hair', 'style', HAIRS, cap), step('Hair colour', 'hair', COLORS, (v) => COLOR_NAMES[COLORS.indexOf(v)]), step('Eyes', 'eye', EYES, (v) => EYE_NAMES[EYES.indexOf(v)]), step('Skin', 'skin', [0, 1, 2, 3, 4, 5], (v) => `Tone ${v + 1}`), toggle('Uniform', () => look.legs === 'skirt', (v) => { look.legs = v ? 'skirt' : 'pants'; }, ['Trousers', 'Skirt']), toggle('Lashes', () => look.fem, (v) => { look.fem = v; }, ['No', 'Yes']), toggle('Glasses', () => look.acc.includes('glasses'), (v) => { look.acc = v ? ['glasses'] : []; }, ['No', 'Yes'])];
    const steps = n.querySelector('.steps'); rows.forEach((r) => steps.appendChild(r));
    let t = 0;
    const ov = UI.open({ el: n, name: 'create', onFrame: (dt) => { t += dt; const dir = ['down', 'left', 'up', 'right'][Math.floor(t / 2.4) % 4]; walk.clearRect(0, 0, 32, 48); drawSheet(walk, sheetFor('preview', look), dir, 1 + (Math.floor(t * 6) % 4), 0, 0); } });
    n.querySelector('.x').onclick = () => UI.close(ov);
    n.querySelector('.rnd').onclick = () => { Object.assign(look, { style: pick(HAIRS), hair: pick(COLORS), eye: pick(EYES), skin: Math.floor(Math.random() * 6), legs: pick(['pants', 'skirt']), fem: Math.random() < 0.5, acc: Math.random() < 0.3 ? ['glasses'] : [] }); rows.forEach((r) => r._step(0)); redraw(); };
    const begin = async () => {
      if (UI.top() !== ov) return;
      const name = input.value.trim() || 'Ren';
      if (openingDue()) await playOpening();
      if (UI.top() === ov) G.Engine.newGame(name, { ...look, acc: look.acc.slice() });
    };
    n.querySelector('.begin').onclick = async () => { if (SaveManager.read('auto') && (await UI.confirm('Start a new story? Your auto-save will be replaced (the old one is kept as a backup). Manual slots are safe.', ['Start', 'Back'])) !== 0) return; begin(); };
    Input.onEnter = (el2) => { if (el2 === input) input.blur(); };
    redraw(); UI.focus(n.querySelector('.begin'), true);
  },

  // ---------------------------------------------------------------- save / load
  saveLoad() {
    const inGame = !!G.s && G.mode === 'play';
    const p = UI.panel(inGame ? 'Save / Load' : 'Load Game', '', { cls: 'saves', name: 'saves' });
    const draw = () => {
      p.body.innerHTML = `<div class="cards">${SaveManager.slots.map((s) => {
        const v = SaveManager.read(s), bak = SaveManager.hasBackup(s), t = v && (v.clock || v), name = s === 'auto' ? 'Auto Save' : `Slot ${s}`;
        return `<div class="card ${v ? '' : 'empty'}"><h4>${name}</h4>${v ? `<p><b>${esc(v.name || 'Student')}</b> · Day ${t.day} · ${esc(v.area || 'Halden')}</p><p>Play Time: ${AsteriaTime.format(t.playtimeSeconds || 0)} · Ch. ${chapterOf((v.f || {}).main || 0)[0]} · ${v.score || 0} pts</p><p class="dim">${new Date(v.savedAt || Date.now()).toLocaleString()}</p>` : '<p class="dim">Empty</p>'}<div class="opts left">${inGame && s !== 'auto' ? `<button class="sel btn small" data-do="save" data-s="${s}">Save</button>` : ''}${v ? `<button class="sel btn small" data-do="load" data-s="${s}">Load</button>` : ''}${bak ? `<button class="sel btn small" data-do="bak" data-s="${s}">↩ Prev Backup</button>` : ''}${v ? `<button class="sel btn small danger" data-do="del" data-s="${s}">Delete</button>` : ''}</div></div>`;
      }).join('')}</div>${inGame ? '' : '<h4>Import a save string</h4><textarea rows="2" placeholder="Paste a Base64 save string here" aria-label="Save string"></textarea><div class="opts left"><button class="sel btn small" data-do="imp">Import to Slot 1</button></div>'}`;
      p.body.querySelectorAll('[data-do]').forEach((b) => { b.onclick = async () => {
        const s = b.dataset.s, k = b.dataset.do;
        if (k === 'save') { if (SaveManager.read(s) && (await UI.confirm(`Overwrite Slot ${s}? The old save becomes its backup.`, ['Overwrite', 'Cancel'])) !== 0) return; G.Engine.save(s); draw(); UI.refocus(); }
        if (k === 'load') { G.Engine.loadGame(s); }
        if (k === 'bak') { if ((await UI.confirm('Restore the previous save for this slot? (You can swap back the same way.)', ['Restore', 'Cancel'])) !== 0) return; SaveManager.restoreBackup(s); UI.toast('Backup restored.', 'save'); draw(); UI.refocus(); }
        if (k === 'del') { if ((await UI.confirm('Delete this save? A backup copy is kept.', ['Delete', 'Cancel'])) !== 0) return; SaveManager.remove(s); draw(); UI.refocus(); }
        if (k === 'imp') { try { SaveManager.importString(p.body.querySelector('textarea').value, '1'); UI.toast('Imported into Slot 1.', 'save'); draw(); UI.refocus(); } catch { AudioEngine.sfx('buzzer'); UI.toast('That is not a valid Asteria save string.', 'save'); } }
      }; });
    };
    draw(); UI.refocus();
  },

  // ---------------------------------------------------------------- pause
  pause() {
    if (!G.s || G.mode !== 'play') return;
    const E = G.Engine, o = E.objective(), want = E.busOnly() ? Bus.shortcut(o.map) : null, ch = Story.chapter(G.s);
    const cmds = [['resume', 'Resume', 'door'], ['phone', 'Student Phone', 'phone'], ['branches', 'Side Stories & Lore', 'moon'], ['quests', 'Quest Log', 'quest'], ['party', 'Party', 'heart'], ['fguide', 'Field Guide', 'photo'], Magic.any() && ['arts', 'Field Arts', 'charm'], ['journal', 'Journal', 'book'], ['errands', 'Errands', 'quest'], ['secrets', 'Secrets', 'star'], ['items', 'Inventory', 'bag'], ['friends', 'Friends', 'heart'], ['quiet', 'Quiet Hour', 'moon'], ['arcade', 'Arcade', 'game'], ['puzzles', 'Riddles & Puzzles', 'puzzle'], want && ['ride', `Ride: ${want.stop[0]}`, 'bus'], ['save', 'Save / Load', 'save'], Story.finished(G.s) && ['again', 'New Game Plus', 'star'], ['settings', 'Settings', 'gear'], Settings.debug && ['debug', 'Debug', 'key'], ['title', 'Title Screen', 'title']].filter(Boolean);
    const n = el(`<div class="scene dimmed"><div class="pause"><nav class="win cmds scroll">${cmds.map(([a, l, i]) => `<button class="sel row" data-a="${a}">${ic(i)}<span>${l}</span></button>`).join('')}</nav>
      <div class="win status scroll"><div class="me-card"><canvas width="144" height="144"></canvas><div><h3>${esc(G.s.name)}</h3><p>Lv ${Score.level()} · ${Score.title()}</p><div class="g xp"><i style="width:${Score.progress() * 100}%"></i></div><p class="dim">Score ${Score.get()}</p></div></div>
      <h4>Chapter ${ch[0]} · ${esc(ch[2])}</h4><p>➤ ${esc(Story.text(G.s))}</p>${want ? `<p class="hint-bus">${ic('bus')} Bus only: use <b>Ride</b> here, or Phone → Transit.</p>` : ''}
      <table class="tally"><tr><td>Play Time: ${AsteriaTime.format()}</td><td>Day ${AsteriaTime.day} · ${AsteriaTime.clock()}</td></tr><tr><td>Wallet $${Eco.d.cash}</td><td>Energy ${Math.round(Eco.d.energy)}%</td></tr></table></div></div></div>`);
    n.querySelector('canvas').getContext('2d').drawImage(portraitFor('me', G.s.look, 'n'), 0, 0, 144, 144);
    const ov = UI.open({ el: n, name: 'pause', onBack: () => { AudioEngine.sfx('cancel'); UI.close(ov); } });
    const act = { resume: () => UI.close(ov), phone: () => { UI.close(ov); Phone.open(); }, journal: () => this.journal(), quests: () => Quests.panel(), party: () => Quests.party(), fguide: () => Quests.guide(), arts: () => Magic.panel(), again: () => Quests.again(), errands: () => Errands.board(), secrets: () => Secrets.panel(), items: () => this.inventory(), friends: () => this.friends(), quiet: () => Quiet.menu(), arcade: () => this.arcade(), puzzles: () => this.puzzles(), ride: async () => { UI.closeAll(); E.busy = true; await Bus.ride(want.stop, want.line); E.busy = false; }, save: () => this.saveLoad(), settings: () => this.settings(), debug: () => this.debug(), branches: () => { if (G.s.f.main >= 22) Branch.menu(); else UI.toast('Side stories unlock in Chapter 2.', 'moon'); }, title: async () => { if ((await UI.confirm('Return to the title screen? Your progress is auto-saved.', ['Title', 'Stay'])) === 0) E.toTitle(); } };
    n.querySelectorAll('[data-a]').forEach((b) => { b.onclick = () => act[b.dataset.a](); });
  },
  arcade() {
    const p = UI.panel(`Arcade Hub <small>${Arcade.count()} games</small>`, '', { name: 'arcademenu', cls: 'arcade-menu' });
    const draw = (id) => {
      p.body.innerHTML = Arcade.listHTML(); Arcade.bind(p.body, draw);
      UI.focus(p.body.querySelector(id ? `[data-g="${id}"]` : '[data-g]'), true);
    };
    draw();
  },
  puzzles() { const p = UI.panel('Riddles & Puzzles', '', { name: 'puzzlemenu' }); const draw = () => { p.body.innerHTML = Puzzles.listHTML(); Puzzles.bind(p.body, () => { draw(); UI.refocus(); }); }; draw(); UI.refocus(); },

  journal() {
    const ch = Story.chapter(G.s);
    UI.panel('Journal', `<div class="now"><h4>Current objective</h4><p>➤ ${esc(Story.text(G.s))}</p><div class="g xp"><i style="width:${Story.progress(G.s)}%"></i></div><p class="dim">Story ${Story.progress(G.s)}%</p></div>
      <div class="qlist">${CHAPTERS.map((c) => { const done = c[0] < ch[0] || Story.finished(G.s), cur = c[0] === ch[0]; return `<div class="chap ${done ? 'done' : cur ? 'cur' : 'locked'}"><b>${done ? '✓' : cur ? '▶' : '·'} Chapter ${c[0]}${done || cur ? ` · ${esc(c[2])}` : ''}</b>${done ? `<p>${esc(c[3])}</p>` : ''}</div>`; }).join('')}</div>`, { name: 'journal' });
  },

  inventory() {
    const p = UI.panel('Inventory', '', { name: 'inventory' });
    const draw = () => {
      const row = (id, n, btn) => `<div class="item">${ic(ITEMS[id].i)}<div><b>${ITEMS[id].n}</b>${n ? ` ×${n}` : ''}<small>${ITEMS[id].d}</small></div>${btn || ''}</div>`;
      const items = Object.keys(Eco.d.items), gifts = Object.keys(Eco.d.gifts), keys = Object.keys(G.s.key || {}).filter((k) => ITEMS[k]);
      p.body.innerHTML = `<p>${ic('coin')} $${Eco.d.cash} &nbsp; ${ic('bolt')} Energy ${Math.round(Eco.d.energy)}%</p>
        <h4>Food &amp; supplies</h4>${items.map((k) => row(k, Eco.d.items[k], ITEMS[k].e ? `<button class="sel btn small" data-use="${k}">Use</button>` : '')).join('') || '<p class="dim">Nothing yet. Try the Mart.</p>'}
        <h4>Gift bag</h4>${gifts.map((k) => row(k, Eco.d.gifts[k], ITEMS[k].e ? `<button class="sel btn small" data-use="${k}">Eat</button>` : '')).join('') || '<p class="dim">Empty. Gwen sells gifts.</p>'}
        <h4>Keepsakes</h4>${keys.map((k) => row(k)).join('') || '<p class="dim">None yet.</p>'}${Eco.d.chain ? row('chain') : ''}${Eco.d.accents ? row('accents') : ''}`;
      p.body.querySelectorAll('[data-use]').forEach((b) => { b.onclick = () => { Eco.use(b.dataset.use); draw(); UI.refocus(); }; });
    };
    draw(); UI.refocus();
  },

  friends() {
    const ids = Object.keys(G.s.met).filter((id) => NPC[id]).sort((a, b) => (G.s.bond[b] || 0) - (G.s.bond[a] || 0));
    const p = UI.panel('Friends', ids.length ? `<div class="friends">${ids.map((id) => { const d = NPC[id], r = rankOf(G.s.bond[id]), w = whereIs(id, AsteriaTime.slot(), G.s); return `<div class="friend"><canvas width="96" height="96" data-face="${id}"></canvas><div><b>${esc(d.name)}</b><small>${esc(d.role)}</small><p class="pips">${'♥'.repeat(r)}<span>${'♡'.repeat(10 - r)}</span></p><small>${rankName(G.s.bond[id])} · ${r >= 2 ? `Loves ${ITEMS[d.love].n}, likes ${ITEMS[d.like].n}` : 'Gift tastes unknown'}</small><small>Now: ${w ? esc(mapDef(w.map).name) : 'home'}</small>${d.quirk ? `<p class="quirk">✦ ${esc(d.quirk)}</p>` : ''}${d.secret && r >= 7 ? `<p class="secret">✦ ${esc(d.secret)}</p>` : d.secret ? '<p class="quirk dim">There is something they have not told you yet.</p>' : ''}</div></div>`; }).join('')}</div>` : '<p class="dim">You have not met anyone yet.</p>', { name: 'friends' });
    p.body.querySelectorAll('[data-face]').forEach((c) => c.getContext('2d').drawImage(portraitFor(c.dataset.face, NPC[c.dataset.face].look, 'h'), 0, 0, 96, 96));
  },

  // ---------------------------------------------------------------- settings
  settings() {
    const p = UI.panel('Settings', '<div class="rows"></div>', { name: 'settings' }), box = p.body.querySelector('.rows');
    const head = (t) => box.appendChild(el(`<h4>${t}</h4>`));
    const opt = (label, key, values, names, after) => box.appendChild(stepper(label, () => Settings[key], (d) => { Settings.set(key, cycle(values, Settings[key], d)); if (key === 'clockSpeed') AsteriaTime.realSecondsPerGameMinute = Settings.clockSpeed; if (after) after(); }, (v) => names[values.indexOf(v)]));
    const onOff = (label, key, after) => opt(label, key, [false, true], ['Off', 'On'], after);
    const vol = (label, key) => box.appendChild(stepper(label, () => Settings[key], (d) => { Settings.set(key, clamp(Math.round(Settings[key] * 10 + d) / 10, 0, 1)); AudioEngine.volumes(); AudioEngine.sfx('cursor'); }, (v) => '▮'.repeat(Math.round(v * 10)) + '▯'.repeat(10 - Math.round(v * 10))));
    const vis = (label, k) => box.appendChild(stepper(label, () => Phone.vis()[k], () => Phone.setVis(k, !Phone.vis()[k]), (v) => (v ? 'Shown' : 'Hidden')));
    head('Title screen');
    onOff('Animated harbor', 'harbour');
    opt('Opening film', 'opening', ['once', 'always', 'off'], ['First launch', 'Every launch', 'Manual only']);
    head('Sound'); vol('Music', 'bgm'); vol('Sound effects', 'sfx'); vol('Ambience', 'amb'); onOff('Mute all', 'mute', syncSound);
    onOff('Driver voices', 'driverVoices', () => AudioEngine.volumes());
    head('Quiet Hour');
    opt('Ghost pressure', 'ghostFreq', ['standard', 'relaxed'], ['Standard', 'Relaxed'], () => G.Quiet.applyFreq());
    opt('Jumpscares', 'scare', ['full', 'mild', 'off'], ['Full', 'Mild', 'Off']);
    vol('Scream volume', 'scream'); onOff('Glitch effects', 'glitch');
    box.appendChild(el(`<p class="settings-effects">${reducedMotion() ? 'Reduced motion is on. Full is limited to Mild and automatic playback is paused.' : 'Full adds a sudden close-up and a scream. Mild replaces them with a soft shadow. Relaxed pressure slows the entities.'}</p>`));
    box.appendChild(el(`<button class="sel row preview-fx">${ic('eye')}<span>Jumpscare preview</span><small>Choose a ghost</small></button>`)).onclick = previewContact;
    head('Game'); opt('Text speed', 'textSpeed', [1, 2, 3, 4], ['Slow', 'Normal', 'Fast', 'Instant']); opt('Game speed', 'speed', [1, 2], ['1×', '2×'], () => Input.sync()); opt('Auto-save', 'autoSave', [true, false], ['On', 'Off']);
    onOff('Strong language in traffic', 'strongLanguage');
    box.appendChild(el(`<p class="dim">Today: ${['Morning', 'Midday', 'Afternoon', 'Evening', 'Night'].map((n, i) => `${n} ${Weather.name(Weather.forecast(AsteriaTime.day, i)).toLowerCase()}`).join(' · ')}</p>`));
    head('World & Weather'); opt('Season', 'season', ['auto', 0, 1, 2, 3], ['Follow days', 'Spring', 'Summer', 'Autumn', 'Winter'], () => { if (G.s) { G.Engine.music(); if (G.Engine.inst.outdoor) Renderer.setMap(G.Engine.inst); G.Engine.look = Weather.look(); } }); opt('Weather', 'weather', ['auto', 'off', 'clear', 'petals', 'rain', 'storm', 'fog', 'snow'], ['Forecast', 'Off', 'Clear', 'Blossom', 'Rain', 'Storm', 'Fog', 'Snow'], () => { if (G.s) { G.Engine.music(); if (G.Engine.inst.outdoor) Renderer.setMap(G.Engine.inst); G.Engine.look = Weather.look(); } }); opt('Clock pace', 'clockSpeed', [4, 2, 1, 0.5], ['Relaxed', 'Normal', '2× fast', '4× fast'], () => { AsteriaTime.realSecondsPerGameMinute = Settings.clockSpeed; }); opt('Living traffic', 'traffic', [true, false], ['On', 'Off'], () => { if (G.s) Traffic.init(); });
    head('Display & Lighting'); opt('Graphics', 'gfx', ['auto', 'high', 'saver'], ['Balanced', 'High', 'Battery saver'], () => { Renderer.q = 0; Renderer.resize(); if (G.Engine.inst) G.Engine.snapCam(); }); onOff('HD-2D depth of field', 'hd2d'); onOff('Bloom & lamp glow', 'bloom'); onOff('Ambient tint', 'ambientTint'); onOff('Grounded shadows', 'shadows'); onOff('Indoor lamp light', 'indoorLight'); onOff('Atmospheric fog', 'fog'); onOff('Quiet Hour fog', 'quietFog'); onOff('Weather & particles', 'particles'); onOff('Surface effects', 'surface'); onOff('Camera shake', 'shake'); onOff('CRT scanlines', 'scanlines'); if (Secrets.has('konami')) onOff('Handheld Mode', 'retro'); onOff('Bike sprite', 'showBikeSprite');
    head('Controls'); opt('Tap to move', 'tapMove', [true, false], ['On', 'Off']); opt('Touch buttons', 'touch', ['auto', 'on', 'off'], ['Auto', 'Always on', 'Off'], () => { Input.keyAt = 0; Input.sync(); }); vis('Phone button', 'phone'); vis('Bike button', 'bike');
    if (G.s) box.appendChild(el(`<button class="sel row phoneb">${ic('phone')}<span>Open Student Phone</span></button>`)).onclick = () => { UI.closeAll(); Phone.open(); };
    box.appendChild(el('<button class="sel row"><span>Move touch buttons</span></button>')).onclick = () => this.editLayout();
    box.appendChild(el('<button class="sel row"><span>Reset button positions</span></button>')).onclick = () => { Input.resetLayout(); Phone.resetPositions(); UI.toast('Button positions reset.', 'gear'); };
    head('Help'); box.appendChild(el('<button class="sel row"><span>Bug report</span><small>copy the error log</small></button>')).onclick = () => { const u = UI.panel('Bug report', `<p>If something breaks, copy this and send it along with what you were doing.</p><textarea rows="8" readonly>${esc(Log.text())}</textarea><div class="opts"><button class="sel btn small cp">Copy</button><button class="sel btn small cl">Clear log</button></div>`, { name: 'bugs' }), t = u.body.querySelector('textarea'); u.body.querySelector('.cp').onclick = () => { t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* unavailable */ } t.blur(); UI.toast(ok ? 'Copied.' : 'Select the text and copy it by hand.', 'save'); }; u.body.querySelector('.cl').onclick = () => { Log.clear(); t.value = Log.text(); }; };
    head('Developer'); opt('Debug mode', 'debug', [false, true], ['Off', 'On'], () => { G.debug.on = Settings.debug; if (!Settings.debug) Object.assign(G.debug, { god: false, noclip: false }); });
    box.appendChild(el('<button class="sel row dbg"><span>Debug menu</span><small>needs Debug mode</small></button>')).onclick = () => { if (!Settings.debug) { AudioEngine.sfx('buzzer'); UI.toast('Turn Debug mode on first.', 'key'); return; } this.debug(); };
    UI.focus(box.querySelector('.sel'), true);
  },
  editLayout() {
    UI.closeAll(); Input.editing = true; Input.sync();
    const bar = el('<div class="win editbar">Drag the buttons where you like them. <button class="btn small">Done</button></div>'); G.Engine.root.appendChild(bar);
    bar.querySelector('button').onclick = () => { Input.editing = false; Input.sync(); bar.remove(); if (!G.s) this.title(); };
  },

  // ---------------------------------------------------------------- debug / developer
  debug() {
    if (!Settings.debug) return;
    const E = G.Engine, inGame = !!G.s && G.mode === 'play';
    if (!inGame) { UI.toast('Debug tools work while playing.', 'key'); return; }
    const audit = MAP_IDS.reduce((a, id) => a.concat(mapDef(id).audit), []);
    const p = UI.panel('Debug Menu', `<div class="opts left"><button class="sel btn small" data-t="god">God mode: ${G.debug.god ? 'ON' : 'off'}</button><button class="sel btn small" data-t="noclip">Noclip: ${G.debug.noclip ? 'ON' : 'off'}</button><button class="sel btn small" data-t="map">Map overlay: ${G.debug.map ? 'ON' : 'off'}</button><button class="sel btn small" data-t="unstick">Unstick</button><button class="sel btn small" data-t="build">Build mode</button><button class="sel btn small" data-t="clearb">Clear builds here</button><button class="sel btn small" data-t="cash">+$100</button><button class="sel btn small" data-t="selftest">Run lifecycle self-test</button></div>
      <h4>Fast travel (debug only)</h4><div class="chips">${MAP_IDS.map((id) => `<button class="sel chip" data-map="${id}">${esc(mapDef(id).name)}</button>`).join('')}</div>
      <h4>Jump to chapter</h4><div class="chips">${CHAPTERS.map((c) => `<button class="sel chip" data-ch="${c[0]}">${c[0]}</button>`).join('')}</div>
      <h4>Doorway clearance audit</h4><p class="dim">${audit.length ? audit.map(esc).join('<br>') : 'All doorways clear.'}</p>`, { name: 'debug' });
    p.body.querySelectorAll('[data-t]').forEach((b) => { b.onclick = async () => {
      const t = b.dataset.t;
      if (t === 'god' || t === 'noclip') { G.debug[t] = !G.debug[t]; b.textContent = `${t === 'god' ? 'God mode' : 'Noclip'}: ${G.debug[t] ? 'ON' : 'off'}`; }
      if (t === 'map') { G.debug.map = !G.debug.map; b.textContent = `Map overlay: ${G.debug.map ? 'ON' : 'off'}`; }
      if (t === 'unstick') { UI.closeAll(); const d = E.inst.doors.find((q) => q.to), P = E.P; const [x, y] = d ? E.freeNear(d.x, d.y + (d.side === 'u' ? 1 : -1)) : E.freeNear(E.inst.w >> 1, E.inst.h >> 1); Object.assign(P, { x, y, px: x * 32, py: y * 32, moving: false }); E.snapCam(); UI.toast('Moved to a safe tile.', 'key'); }
      if (t === 'build') { UI.closeAll(); this.buildBar(); }
      if (t === 'clearb') { if (G.s.builds) delete G.s.builds[E.inst.id]; E.rebuild(); UI.toast('Build edits cleared.', 'key'); }
      if (t === 'cash') { Eco.cash(100); UI.toast('+$100', 'coin'); }
    }; });
    p.body.querySelectorAll('[data-map]').forEach((b) => { b.onclick = async () => { UI.closeAll(); const m = mapDef(b.dataset.map), d = m.doors.find((q) => q.to); await E.goto(m.id, d ? d.x : m.w >> 1, d ? d.y + (d.side === 'u' ? 1 : d.side === 'd' ? -1 : 0) : m.h >> 1, 'down'); E.busy = false; }; });
    p.body.querySelectorAll('[data-ch]').forEach((b) => { b.onclick = () => { const c = CHAPTERS[+b.dataset.ch - 1]; G.s.f.main = c[1]; G.s.f.sub = 0; G.s.key.phone = 1; if (c[1] >= 54) G.s.f.ward = 1; if (c[1] >= 76) { ['elin', 'tam'].forEach((k) => Wb.join(k)); Wb.s.lv = Math.max(Wb.s.lv, c[0] - 14); } if (c[1] >= 79) (G.s.sec = G.s.sec || {}).grot = 1; if (c[1] >= 85) G.s.f.wrote = 1; if (c[1] >= 89) ['marit', 'ivo'].forEach((k) => Wb.join(k)); UI.closeAll(); Chat.sync(); E.rebuild(); E.drawHud(); UI.toast(`Jumped to Chapter ${c[0]}: ${c[2]}`, 'key'); }; });
  },
  buildBar() {
    if (this.bar) return;
    const KINDS = ['floor', 'wall', 'bench', 'lantern', 'clear'];
    let kind = 'floor';
    const bar = (this.bar = el(`<div class="win buildbar"><span class="info"></span><div class="opts">${KINDS.map((k) => `<button class="btn small" data-k="${k}">${cap(k)}</button>`).join('')}<button class="btn small apply">Apply</button><button class="btn small done">Done</button></div></div>`));
    G.debug.build = true; G.Engine.root.appendChild(bar);
    const target = () => { const P = G.Engine.P, [dx, dy] = DIR[P.dir]; return [P.x + dx, P.y + dy]; };
    const mark = () => bar.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === kind));
    bar.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { kind = b.dataset.k; mark(); }; }); mark();
    this.applyBuild = () => {
      const E = G.Engine, s = G.s, [x, y] = target(); if (E.doorAt(x, y)) { UI.toast('Doorways must stay clear.', 'door'); return; }
      s.builds = s.builds || {}; s.builds[E.inst.id] = (s.builds[E.inst.id] || []).filter((q) => !(q[0] === x && q[1] === y)).concat([[x, y, kind]]); E.rebuild(); AudioEngine.sfx('click');
    };
    bar.querySelector('.apply').onclick = () => this.applyBuild();
    bar.querySelector('.done').onclick = () => this.closeBuild();
    const tick = () => { if (this.bar !== bar) return; if (!G.s || G.mode !== 'play') { this.closeBuild(); return; } const [x, y] = target(), m = G.Engine.inst, t = m.g[y] && m.g[y][x]; bar.querySelector('.info').textContent = `Facing ${x},${y} · ${t === '#' ? 'wall' : t === ' ' || t === undefined ? 'void' : m.solid[y * m.w + x] ? 'blocked' : 'floor'} → ${cap(kind)}`; requestAnimationFrame(tick); };
    tick();
  },
  closeBuild() { if (this.bar) this.bar.remove(); this.bar = null; G.debug.build = false; },

  // ---------------------------------------------------------------- extras
  radio() {
    const tracks = Object.entries(ALBUM);
    const p = UI.panel('Music Box Radio', `<div class="qlist"><button class="sel row" data-s="">${ic('radio')}<span>Room music (default)</span></button>${tracks.map(([k, t]) => `<button class="sel row" data-s="${k}">${ic('radio')}<span>${esc(t.name)}</span><em>${G.s.radio === k ? '♪' : ''}</em></button>`).join('')}</div>`, { name: 'radio' });
    p.body.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { G.s.radio = b.dataset.s || null; if (G.s.radio) AudioEngine.bgm(G.s.radio); else G.Engine.music(); p.body.querySelectorAll('[data-s] em').forEach((e) => { e.textContent = e.parentElement.dataset.s === (G.s.radio || '') ? '♪' : ''; }); }; });
  },
  howTo() {
    UI.panel('How to Play', `<h4>Goal</h4><p>You are a new transfer student. Follow the <b>golden arrow</b> to the next story moment, make friends, earn your way around town, and get through the <b>Quiet Hour</b> when the clock stops.</p>
      <table class="tally"><tr><td>Move</td><td>Arrows / WASD · D-pad · tap the ground</td></tr><tr><td>Confirm / talk</td><td>Z / Enter / Space · A · tap a person</td></tr><tr><td>Back / menu</td><td>X / Esc · B · ☰</td></tr><tr><td>Run</td><td>hold Shift · RUN button</td></tr><tr><td>Phone</td><td>P · corner button</td></tr><tr><td>Computers</td><td>walk to a glowing screen, press A · school, library, staff &amp; home</td></tr><tr><td>Bike</td><td>V (outdoors)</td></tr><tr><td>Quiet Hour</td><td>A: light lanterns, hide in lockers · F: torch · C: ward</td></tr></table>
      <h4>Streets and bicycles</h4><p>Use a crossing or walk up to a signal and press Confirm. Vehicles will stop if you stand in their lane. Prolonged roadblocks bring angry shouts. Settings lets you turn off <b>Strong language in traffic</b> or <b>Driver voices</b>. Spoken lines need a local English voice. Other devices use arcade sounds.</p>
      <h4>Arcade</h4><p>Play ${Arcade.count()} games from the title, pause menu or phone. Press Back to pause a round. In Chess, move a pawn to the far rank to promote it, or try <b>Practice promotion</b>.</p>
      <h4>Warding</h4><p>Try the four spells under <b>Pause &gt; Quiet Hour &gt; Ward practice</b>. In Chapter 15, meet Sister Claire at Halden Chapel and read her list at the altar. If you retreat, return to the same spot to try again.</p>
      <h4>Volume Two</h4><p>From Chapter 17 there are things in the fog. You can see them, and usually you can go round. In a fight your party take turns. Some actions build light and some spend it, and you are always shown what each of them is about to do. Friends, skills and lamp oil are under <b>Party</b>. If you are beaten you can try again and you will be tougher. Walk up to animals slowly and press Confirm to add them to the <b>Field Guide</b>. <b>Quest Log</b> says who wants what. After the ending there is <b>New Game Plus</b>.</p>
      <h4>Field arts</h4><p>Small magic for outside of fights. When you see a coloured glimmer, stand beside it and press <b>C</b>, or the ✦ button. Each art costs glow. Glow comes back when you sleep, and next to a lit lamp, a stove or a fire.</p>
      <h4>Getting about</h4><p>After Chapter 18 a standing door in each wild place opens on to <b>the Between</b>, and from there to anywhere you have already been. The <i>Herring Gull</i> sails from Harbour Row. After the ending, the telescope on the school roof goes further than it used to.</p>
      <h4>Making things</h4><p>Pick up anything that glints green. Use the workbench in the school laboratory or in the bothy on the Ridge.</p>
      <h4>Second Exposure</h4><p>After Chapter 15, open Tam's email or look in <b>Files</b> on the computer at home or in the Old Town Archive.</p>
      <h4>Opening film</h4><p>Choose <b>Opening Film</b> on the title screen to replay. Tap the picture or press Up or Down to pause. Left and Right seek. Confirm and Back skip.</p>
      <h4>Score &amp; levels</h4><p>Story beats, puzzles, jobs, friendships, arcade games and Quiet Hour clears all score points. Your student level rises with score and raises your maximum Composure. Quiet Hour levels and every arcade game get harder as you go.</p>`, { name: 'howto' });
  },
  credits() {
    return new Promise((res) => {
      const n = el(`<div class="chapter credits"><small>✦ Asteria International School ✦</small><div class="roll scroll"><h2>Cast</h2><p>Tam Roe · Bea Thackeray · Marit Solberg · Dario Quill · Obi Adeyemi · Lotte Brandt · Yusuf Demir · Hana Ishikawa · and the whole of Class 2-B</p><p>Ms. Halloran · Principal Aldine · Mr. Grange · Sister Claire · Milo Navarro · Eleanor Vance · Arthur Bell · Nora Sterling</p><h2>Also appearing</h2><p>Twelve harbour lamps, two grandfather clocks, one very brave kite named Gerald.</p><h2>For</h2><p>Elin Marsh, who held the door.</p>${G.s && G.s.f.main >= 92 ? '<p>Tobias Strand, who held the light.</p><p>Karin Strand · Ivo Strand · Miss Ottoline Frye, who kept the page open</p>' : ''}<p>Thank you for playing.</p></div><button class="sel btn">Continue</button></div>`);
      const ov = UI.open({ el: n, name: 'credits', onBack: () => done() }), done = () => { UI.close(ov); res(); };
      n.querySelector('.btn').onclick = done;
    });
  },
  joiplay() {
    const p = UI.panel('Play on Android with JoiPlay', `<p>Download Asteria for offline play. Back up your save from the student phone before replacing an older installation.</p>
      <div class="opts left"><button class="sel btn dl">Download game (.zip)</button></div>
      <h4>Install on Android</h4><ol class="steps-list"><li>Extract <b>Asteria_Rebuilt_joiplay.zip</b> with your file manager.</li><li>Tap <b>+</b> in JoiPlay and select <b>index.html</b> in the extracted folder.</li><li>Leave <b>Use Crosswalk Plugin</b> off. Play in landscape.</li></ol>
      <p class="dim">If your preview blocks downloads, open the game in its own browser tab.</p>
      <h4>Opening film</h4><p>The Thirteenth Light, with the original soundtrack.</p>
      <div class="opts left"><button class="sel btn small film-download">Download film (.mp4)</button></div>
      `, { name: 'joiplay', cls: 'downloads' });
    p.body.querySelector('.dl').onclick = G.pack;
    p.body.querySelector('.film-download').onclick = downloadFilm;
    UI.focus(p.body.querySelector('.dl'), true);
  },
};
export { STEPS, Arcade, charPB, K };
