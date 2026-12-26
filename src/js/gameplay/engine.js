// Main loop, grid movement, collision, NPC AI, doors, guide arrow, story staging, HUD.
import { G, TILE as T, DIR, OPP, clamp, lerp, hash, pick, wait, ri } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { SaveManager, Settings, Store, K } from '../core/save_manager.js';
import { readStudent } from '../core/restore.js';
import { loadingScreen } from '../ui/load_screen.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { Renderer } from '../world/sprites_renderer.js';
import { mapDef, instance, arrival, route, MAP_IDS } from '../world/map_data.js';
import { skyAt } from '../world/map_animations.js';
import { PROPS, propSprite } from '../world/art_props.js';
import { sheetFor, dropSheet, normLook } from '../world/art_characters.js';
import { dropPortrait } from '../world/art_portraits.js';
import { NPCS, NPC, whereIs, smallTalk, rankOf, rankName, BUBBLES } from '../narrative/npc_roster.js';
import { Story, STEPS, chapterOf, FREE_TIME } from '../narrative/story_chapters.js';
import { WardTrials } from './ward_trials.js';
import { Chat, HANGOUTS } from '../narrative/story_messages.js';
import { Bus } from '../world/bus_network.js';
import { Eco, ITEMS, openShop, giftValue, work } from './cafe_shops.js';
import { Score, Records } from './score_levels.js';
import { Weather } from '../world/weather.js';
import { Traffic } from '../world/traffic.js';
import { Branch } from '../narrative/story_branches.js';
import { Critters } from '../world/critters.js';
import { Field } from '../beyond/field.js';
import { Magic } from '../beyond/magic.js';
import { LIFE } from '../beyond/art.js';
import { ACTS, GATES, NODES, lowTide } from '../beyond/places.js';
import { Battle } from '../beyond/battle.js';
import { Wb } from '../beyond/state.js';
import { Fishing } from '../beyond/fishing.js';
import { Quests, QUESTS } from '../beyond/quests.js';
import cgQuay from '../../assets/vb_h1988.jpg';
import { Secrets } from './secrets.js';
import { Log } from '../core/report.js';
import { Errands } from './errands.js';
import { Aware } from './awareness.js';
import { Puzzles } from './puzzles.js';
import { Arcade } from './arcade_games.js';
import { Quiet } from './quiet_hour.js';
import { UI, el } from '../ui/ui_kit.js';
import { Msg } from '../ui/message_window.js';
import { Scene } from '../core/scene.js';
import { Transition } from '../core/transition.js';
import { Phone } from '../ui/phone_ui.js';
import { Computer } from '../ui/computer_ui.js';
import { GardenRun } from '../narrative/stargarden.js';
import { Garden } from '../narrative/stargarden.js';
import { Menus } from '../ui/menus_ui.js';
import { ic } from '../world/art_icons.js';
import cgFestival from '../../assets/cg_festival.jpg';
import cgLamps13 from '../../assets/cg_lamps13.jpg';
import cgLamps12 from '../../assets/cg_lamps12.jpg';
import cgManor from '../../assets/cg_manor.jpg';
import cgQuiet from '../../assets/cg_quiet.jpg';
import cg1987 from '../../assets/cg_1987.jpg';
import cgStorm from '../../assets/cg_storm.jpg';

export const CG = { quay: cgQuay, end: cgLamps12, festival: cgFestival, lamps13: cgLamps13, lamps12: cgLamps12, manor: cgManor, quiet: cgQuiet, register: cg1987, storm: cgStorm };
const WALK = 4.3, RUN = 6.6, BIKE = 11.2;
const PLAY = { juno: ['kite', 'Fly a kite'], devon: ['snake', 'Play Snake'], obi: ['lantern', 'Test-fly a lantern'], sooah: ['rhythm', 'Jam together'], brannagh: ['sort', 'Sort equipment'], marit: ['star', 'Catch falling stars'], pryce: ['chess', 'Play chess'], bea: ['wish', 'Match lost pairs'] };
const INSPECT = {
  bench: ['A good bench. Somebody has scratched “stay a minute” into the arm.', 'The wood is warm from whoever sat here last.'], lamp: ['The glass is spotless. Someone cleans every lamp in Halden, and nobody has ever seen them do it.'], pierlamp: ['The brass plate gives the name of the family who paid for it.'], lockers: ['Locked. Someone has stuck a tiny lantern sticker by the dial.'], tree: ['Petals and old initials. None of them have been crossed out.'], fountain: null,
  shelf: ['You read a random line: “...and the kettle was still warm, which meant she had only just gone.”', 'You read a random line: “Nobody is a stranger to the person who is waiting for them.”', 'A pressed flower falls out of page 13.'], piano: null, radio: null, bed: null, vending: null, fridge: null, busstop: null, telescope: null, arcade: null, gong: null, clock: null,
  blackboard: ['Neat chalk. In the bottom corner, very small: “23 or 24?”'], plant: ['Freshly watered. The label says: “I am Gregory. Be kind.”'], desk: ['Doodles of lanterns. One of them has a face.'], case: ['Your reflection looks slightly more confident than you feel.'], washer: ['A single sock goes round and round, living its best life.'], stove: ['Something is simmering. It smells like being nine years old.'], mirror: ['You, more or less.'], statue: ['Someone has put a scarf on it.'], stall: ['Everything looks good. That is the trouble.'], grave: ['You straighten a fallen flower.'], board: ['Club notices, bus times, and a drawing of a cat looking for a home.'], candles: ['The flame leans toward you a little, as if listening.'], fireplace: ['Cold ash, and one scorched corner of a letter: “...be home by ten...”'], altar: ['Salt in a dish, silver in a bowl, and a paper cup of tea.'], boat: ['She creaks like someone turning over in their sleep.'], medbed: ['Crisp sheets. A comic book under the pillow.'], bikes: ['A tag on the red one: “Ask Soraia.”'], mailbox: ['Next collection: when the postman feels ready.'], barrel: ['It sloshes.'], crate: ['Stencilled: FRAGILE. Below, in pen: “same.”'], sofa: ['It accepts you completely.'], bikestand: ['Polished to a mirror. Soraia has named this one Persephone.'], gifts: ['The bears are arranged by personality.'], goods: ['Alphabetical. Even the crisps.'], tdesk: ['A red pen, a cold tea, and a note: “Be patient with them. And with you.”'], cabinet: ['Labelled A–M. The N–Z cabinet is said to be “around”.'], projector: ['It hums a little, even unplugged.'], planter: ['Thyme. Halden plants thyme everywhere. It is a joke the whole town is in on.'], locker2: ['Big enough to hide in.'], train: ['The windows glow. Everyone inside is reading.'], bus: ['Number Five. There is a scarf knitted for the steering wheel.'], signal: ['It blinks at you. You blink back.'],
};

export const Engine = {
  inst: null, P: null, npcs: [], cam: { x: 0, y: 0 }, fade: 0, busy: false, path: null, tapFx: null, fol: null, bikeOn: false, ms: 0,

  boot(root) {
    Log.init();
    Object.assign(G, { Engine: this, Field, Magic, ACTS, GATES, NODES, LIFE, Battle, Wb, Quests, QUESTS, STEPS, Fishing, UI, Quiet, Phone, Menus, Msg, Score, Eco, Arcade, Puzzles, Chat, Story, Store, Input, Renderer, AsteriaTime, Bus, route, Settings, Weather, Traffic, Critters, Secrets, Errands, Aware, Scene, Transition, Computer, Garden, GardenRun, Branch, MAP_IDS, NPC, NPCS, AudioEngine, mapDef: (id) => mapDef(id), instanceOf: (id) => instance(mapDef(id), G.s), arrivalOf: (a, b) => arrival(a, b) });
    Settings.load(); G.debug.on = Settings.debug; AsteriaTime.realSecondsPerGameMinute = Settings.clockSpeed; AsteriaTime.init();
    this.root = root; this.cv = el('<canvas class="view" aria-label="Game world"></canvas>'); root.appendChild(this.cv);
    Renderer.init(this.cv); this.buildHud(root); UI.init(root); Input.init(root); Quiet.init(root); Phone.initFab(this.hud);
    const go = () => { if (!this.dead) AudioEngine.unlock(); }; Input.onGesture = go; root.addEventListener('pointerdown', (e) => { go(); if (e.pointerType !== 'mouse') Input.touched(); }, true); addEventListener('keydown', go, true);
    addEventListener('resize', () => { Renderer.resize(); this.snapCam(); }); document.addEventListener('visibilitychange', () => { if (this.dead) return; AudioEngine.suspend(document.hidden); if (document.hidden && G.s && G.mode === 'play' && !this.busy) this.autosave(); });
    this.cv.addEventListener('pointerdown', (e) => this.onTap(e));
    AsteriaTime.onChange((k) => { if (G.s && G.mode === 'play' && !this.busy && k !== 'load') { this.placeNpcs(true); this.music(); if (this.inst.outdoor && this.look !== Weather.look()) { this.look = Weather.look(); Renderer.setMap(this.inst); } if (k === 'day') Critters.init(); } });
    AsteriaTime.onDay((day, season) => { if (G.s && G.mode === 'play') UI.toast(`Day ${day} · ${['Spring', 'Summer', 'Autumn', 'Winter'][season]}`, 'star', 3600); });
    AsteriaTime.onSlot((slot) => { if (G.s && G.mode === 'play' && !this.busy) Aware.bell(slot); });
    this.loop = (now) => { if (this.dead) return; this.frame = requestAnimationFrame(this.loop); this.tick(now); };
    this.startTitle(true);
  },
  startTitle(startup = false) {
    this.dead = false; G.mode = 'title'; Input.clear(); Menus.title(startup); this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  },
  destroy() {
    Quiet.cancel();
    this.dead = true; G.mode = 'closed'; AsteriaTime.running = false;
    cancelAnimationFrame(this.frame); Input.clear(); UI.closeAll();
    AudioEngine.bgm(null); AudioEngine.ambient(null); AudioEngine.suspend(true);
  },

  tick(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0); this.last = now; this.ms = now;
    if (document.hidden) return;
    Input.update(now); const acts = Input.drain(), reps = Input.drainRepeats(), top = UI.top(), free = G.s && !top && !this.busy;
    if (top) { if (top.onFrame) top.onFrame(dt, acts, now, reps); if (!top.raw) UI.handle(acts.concat(reps)); }
    else if (free) { const n = Settings.speed === 2 ? 2 : 1; for (let i = 0; i < n; i++) if (!UI.top() && !this.busy) G.mode === 'quiet' ? Quiet.update(dt, i ? [] : acts) : this.world(dt, i ? [] : acts); }
    AsteriaTime.tick(dt, !!free && G.mode === 'play');
    if (G.s && !(top && top.cover)) { this.ambientTick(dt); this.render(dt, now); Renderer.pace(dt); }
    if (!this.loading && (this.hudT = (this.hudT || 0) + dt) > 0.2) { this.hudT = 0; this.drawHud(true); }
  },

  // ------------------------------------------------------------------ state
  blank(name, look) { return { ver: 170, name, look: normLook(look), map: 'hm2', x: 4, y: 6, dir: 'down', f: { main: 0, sub: 0 }, bond: {}, met: {}, talk: {}, key: {}, score: 0, comp: 100, stats: {}, qh: { best: 0 }, log: [], books: {}, npcMem: {}, pc: null, err: null, sec: {}, told: {}, wb: Wb.blank() }; },
  async newGame(name, look) {
    G.s = this.blank(name, look); Eco.reset(); Chat.reset(); Puzzles.reset(); AsteriaTime.load({ day: 1, hours: 7, minutes: 30, playtimeSeconds: 0 }); AsteriaTime.running = true; dropSheet('me'); dropPortrait('me');
    G.mode = 'play'; this.fade = 1; this.busy = true; const [x, y] = mapDef('hm2').spots.bed; this.load('hm2', x, y, 'down'); this.root.classList.add('playing'); UI.closeAll();
    await Msg.run(['- Halden, by the sea. Population: four thousand, give or take one.', '- You arrived last night with one suitcase and a letter from Asteria International School.', '- The room over Lantern Street smells of bread. Somewhere outside, a bell is counting the hour.']); Msg.hide();
    await this.fadeTo(0, 700); this.busy = false; Chat.sync(); UI.banner(this.inst.name, 'Chapter 1 · Orientation & Lanterns'); this.autosave(); Phone.refresh(); if (Store.volatile()) UI.toast('Storage is blocked here. Export a save string from the phone before closing.', 'save', 6000);
  },
  snapshot() { const P = this.P; return { ...G.s, map: G.mode === 'quiet' ? this.back.map : this.inst.id, x: P.x, y: P.y, dir: P.dir, clock: AsteriaTime.dump(), weather: AsteriaTime.weather || null, weatherUntil: AsteriaTime.weatherUntil || 0, eco: Eco.d, phone: Chat.st, puzzles: Puzzles.st, area: this.inst.name }; },
  save(slot) { if (G.mode !== 'play') return false; const ok = SaveManager.write(slot, this.snapshot()); if (slot !== 'auto') { AudioEngine.sfx('save'); UI.toast(ok ? `Saved to slot ${slot}.` : 'Storage is full. Export a save string from the phone instead.', 'save'); } return ok; },
  autosave() { if (G.s && !G.s.practice && G.mode === 'play' && Settings.autoSave) SaveManager.write('auto', this.snapshot()); },
  // Night Patrol from the title screen: Quiet Hour levels only. Story saves and wallet stay untouched.
  async practice() {
    const best = Records.level('quiet');
    // Night Patrol wears the same face as the save shown on the main menu.
    const latest = SaveManager.latest(), sv = latest && latest[1];
    const who = (sv && sv.name) || 'Ren';
    const pickLv = best ? await UI.confirm(`<b>${esc(who)}'s Night Patrol</b><br>${latest ? `Same protagonist as ${latest[0] === 'auto' ? 'your auto-save' : `Slot ${latest[0]}`}.<br>` : ''}Deepest level cleared: ${best}.`, [`Level ${best + 1}`, 'Level 1', 'Back'], { back: 2 }) : 0;
    if (pickLv === 2) return;
    G.s = this.blank(who, (sv && sv.look) || {}); G.s.practice = true; G.s.practiceOf = latest ? latest[0] : null; G.s.f.main = FREE_TIME; G.s.f.ward = 1; Eco.practice(); Chat.st = { read: {}, replied: {}, customMsgs: {}, log: {}, sent: {} };
    if (sv && sv.key && sv.key.thread) G.s.key.thread = 1;
    AsteriaTime.load({ day: 1, hours: 23, minutes: 55 }); AsteriaTime.running = false; dropSheet('me'); dropPortrait('me'); G.mode = 'play'; this.busy = false; this.bikeOn = false; this.fol = null; UI.closeAll(); this.root.classList.add('playing'); this.load('hal', 10, 6, 'down');
    await Quiet.start(best && pickLv === 0 ? best + 1 : 1, { force: true });
    this.toTitle();
  },
  // Only one save can own the game at a time. Keep the old session intact
  // until the candidate, its position, and the first playable frame all pass.
  async loadGame(slot, backup = false) {
    if (this.loading || this.busy || G.mode === 'quiet' || this.dead) return false;
    const old = G.s && this.snapshot(), wasRunning = AsteriaTime.running;
    const screen = loadingScreen();
    this.busy = this.loading = true; AsteriaTime.running = false;
    let failed = false, started = false, moved = false;
    try {
      await screen.ready();
      const v = SaveManager.read(slot, backup), student = readStudent(v);
      screen.student(student.look);
      moved = v.map !== student.map || student.x !== v.x || student.y !== v.y;
      await screen.step(.12, 'Preparing the map...');
      started = true;
      await this.restore(student, screen);
      await screen.reveal(this.inst.name);
    } catch (error) {
      failed = true;
      console.warn('Could not restore slot', slot, error);
      if (started) {
        try {
          if (!old) throw error;
          await this.restore(readStudent(old));
        } catch {
          // Never call toTitle() here: its autosave would write the failed candidate.
          G.s = this.P = this.inst = null; G.mode = 'title'; this.npcs = [];
          this.root.classList.remove('playing'); Traffic.init(); UI.closeAll(); Menus.title();
        }
      }
    } finally {
      this.busy = this.loading = false; this.last = performance.now();
      AsteriaTime.running = !!G.s && (!failed || wasRunning);
      screen.close(); Input.clear();
    }
    if (failed) {
      const available = !backup && SaveManager.hasBackup(slot);
      const choice = await UI.confirm('This save could not be opened. No slots were changed.', available ? ['Try backup', 'Back'] : ['Back']);
      if (available && choice === 0) return this.loadGame(slot, true);
      return false;
    }
    UI.banner(this.inst.name, `Day ${AsteriaTime.day} · ${AsteriaTime.slotName()}`);
    if (backup || moved) UI.toast(backup ? 'Playing from the previous backup.' : 'The old location was unavailable. You are home.', 'save');
    return true;
  },
  async restore(s, screen) {
    Scene.enter('restore'); G.s = s; G.mode = 'play'; AsteriaTime.load(s.clock);
    this.bikeOn = false; this.fol = null; this.fade = 0; this.wantA = 0;
    dropSheet('me'); dropPortrait('me');
    const m = this.makeInstance(s.map);
    // Yield to the compositor between batches of CPU-painted tiles, buildings and props.
    let start = performance.now();
    for (const progress of Renderer.prepareMap(m)) {
      if (screen && performance.now() - start >= 7) {
        await screen.step(.18 + .56 * progress, progress < .57 ? 'Painting the map...' : 'Setting the lights...');
        start = performance.now();
      }
    }
    if (screen) await screen.step(.77, 'Finding your classmates...');
    Chat.st = s.phone; Puzzles.st = s.puzzles; Eco.restore(s.eco, false);
    this.inst = m; this.spawnWorld(s.x, s.y, s.dir);
    if (this.solid(this.P.x, this.P.y)) throw Error('No safe arrival tile');
    if (screen) await screen.step(.92, 'Checking the first frame...');
    this.render(0, performance.now()); this.drawHud();
    // Commit the satellite stores only after a real frame has succeeded.
    Chat.sync(); Chat.save(); Puzzles.save(); Eco.save(); Phone.refresh();
    Transition.checkpoint = null;
    for (const o of UI.stack.slice()) if (o.name !== 'loading') UI.close(o);
    Scene.releaseAll(); this.root.classList.add('playing');
  },
  toTitle() { if (G.mode === 'quiet') { Quiet.cancel(); this.toTitle(); return; } this.autosave(); Menus.closeBuild(); Scene.releaseAll(); G.s = null; G.mode = 'title'; AsteriaTime.running = false; this.root.classList.remove('playing'); UI.closeAll(); Scene.enter('title'); UI.cg(null); Menus.title(); },

  // ------------------------------------------------------------------ maps
  wet() { if (!G.s || (G.s.f.main >= 20 && G.s.f.main <= 25)) return false; const w = Weather.get(); return w === 'rain' || w === 'storm'; },
  fest() { return G.s.f.main >= 20 && G.s.f.main <= 24; },
  // Debug Build Mode edits are stored in the save and re-applied whenever a map is (re)built.
  makeInstance(id) {
    const m = instance(mapDef(id), G.s); if (m.tide) m.low = lowTide(); const edits = (G.s.builds || {})[id]; if (!edits || !edits.length) return m;
    m.g = m.g.map((r) => r.slice()); m.edited = true;
    for (const [x, y, k] of edits) {
      if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.doors.some((d) => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h)) continue;
      const i = y * m.w + x;
      if (k === 'floor') { m.g[y][x] = m.outdoor ? 'b' : 'W'; m.solid[i] = 0; }
      else if (k === 'wall') { m.props = m.props.concat({ n: m.outdoor ? 'hedge' : 'screen', x, y, o: { built: 1 } }); m.solid[i] = 1; }
      else if (k === 'bench') { m.props = m.props.concat({ n: 'bench', x, y, o: { built: 1 } }); m.solid[i] = 1; if (x + 1 < m.w) m.solid[i + 1] = 1; }
      else if (k === 'lantern') { m.props = m.props.concat({ n: 'lamp', x, y, o: { built: 1 } }); m.solid[i] = 1; }
      else if (k === 'clear') { const gone = m.props.filter((p) => { const d = PROPS[p.n]; return !d.wall && x >= p.x && x < p.x + d.fw && y >= p.y && y < p.y + d.fh; }); m.props = m.props.filter((p) => !gone.includes(p)); gone.forEach((p) => { const d = PROPS[p.n]; for (let a = 0; a < d.fw; a++) for (let b = 0; b < d.fh; b++) m.solid[(p.y + b) * m.w + p.x + a] = 0; }); m.solid[i] = 0; }
    }
    return m;
  },
  rebuild() { this.inst = this.makeInstance(this.inst.id); Renderer.setMap(this.inst); const P = this.P; if (this.solid(P.x, P.y)) { const f = this.freeNear(P.x, P.y); Object.assign(P, { x: f[0], y: f[1], px: f[0] * T, py: f[1] * T, moving: false }); } this.placeNpcs(true); },
  load(id, x, y, dir) {
    try {
      if (!G.MAP_IDS.includes(id)) throw new Error('Unknown map: ' + id);
      Scene.enter('map');
      this.inst = this.makeInstance(id); G.s.map = id; Renderer.setMap(this.inst);
      this.spawnWorld(x, y, dir);
      this.render(0.016, performance.now()); // prove the new scene actually draws before unlocking
    } catch (e) {
      try { localStorage.setItem('asteria.last.transition.error', JSON.stringify({ why: String(e && e.message), stack: String(e && e.stack || '').slice(0,600), to: id, at: Date.now() })); } catch { /* storage blocked */ }
      this.fade = 0; this.busy = false;
      if (Transition.checkpoint) {
        const cp = Transition.checkpoint;
        this.inst = this.makeInstance(cp.id); G.s.map = cp.id; Renderer.setMap(this.inst);
        Object.assign(this.P, { x: cp.x, y: cp.y, px: cp.x * T, py: cp.y * T, moving: false });
        this.snapCam(); this.placeNpcs(); this.music();
      }
      Traffic.init(); Critters.init(); // never leave outdoor cars on an indoor map
      G.UI.toast('That doorway led nowhere. You are back where you were.', 'door', 4200);
    }
  },
  spawnWorld(x, y, dir) {
    if (G.mode === 'play') Quiet.director.graceUntil = performance.now() + 20000;
    const f = !this.solid(x, y) ? [x, y] : this.freeNear(x, y);
    this.P = { x: f[0], y: f[1], px: f[0] * T, py: f[1] * T, dir: dir || 'down', t: 1, foot: 0, step: 0, moving: false };
    this.path = null; this.bump = null;
    if (!this.inst.outdoor) this.bikeOn = false;
    this.placeNpcs(); this.snapCam(); this.music(); this.placeFol(); this.look = Weather.look(); Traffic.init(); Critters.init(); Field.init(); this.company(); Phone.refresh();
  },
  music() {
    if (G.mode !== 'play') return; const m = this.inst, h = AsteriaTime.hours, t = m.outdoor && Weather.get() === 'storm' && !this.fest() ? 'storm' : m.id === 'bk1' ? 'bakery' : m.id === 'mni' ? 'cellar' : m.id === 'cam' && Weather.get() === 'petals' && h < 18 && h >= 5 ? 'petals' : this.fest() && ['cam', 'obs'].includes(m.id) ? 'festival' : m.outdoor && ['campus', 'town'].includes(m.bgm) ? (h >= 21 || h < 5 ? 'night' : h >= 18 ? 'evening' : m.bgm) : !m.outdoor && m.bgm === 'campus' && (h >= 21 || h < 5) ? 'night' : m.bgm;
    AudioEngine.bgm(G.s.radio && m.id === 'hm2' ? G.s.radio : t);
    const w = Weather.get();
    AudioEngine.scene(m, { weather: w, hour: AsteriaTime.dayFloat(), slot: AsteriaTime.slot(), raining: w === 'rain' || w === 'storm', computer: !!this.pcOpen });
  },
  async goto(id, x, y, dir, o = {}) {
    Quiet.cancel();
    const tid = Transition.begin(this.inst ? this.inst.id : null, id, x, y, dir);
    this.busy = true;
    try {
      await this.fadeTo(1, 170);
      this.load(id, x, y, dir);
      UI.banner(this.inst.name, `Day ${AsteriaTime.day} · ${AsteriaTime.slotName()}`);
      await wait(40);
      await this.fadeTo(0, 210);
      if (!o.hold) { this.busy = false; Transition.complete(tid); }
      this.autosave();
    } catch (e) {
      try { localStorage.setItem('asteria.last.transition.error', JSON.stringify({ why: String(e && e.message), stack: String(e && e.stack || '').slice(0,600), to: id, at: Date.now() })); } catch { /* storage blocked */ }
      Transition.recover('exception');
    }
  },
  fadeTo(v, ms) { const a = this.fade, t0 = performance.now(); return new Promise((r) => { const f = () => { const k = clamp((performance.now() - t0) / ms, 0, 1); this.fade = lerp(a, v, k); if (k < 1) setTimeout(f, 12); else r(); }; f(); }); },
  solid(x, y) { const m = this.inst; return x < 0 || y < 0 || x >= m.w || y >= m.h || (!G.debug.noclip && m.solid[y * m.w + x] === 1); },
  doorAt(x, y) { return this.inst.doors.find((d) => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h); },
  freeNear(x, y, avoid) { const q = [[x, y]], seen = new Set([`${x},${y}`]); let n = 0; while (q.length && n++ < 500) { const [a, b] = q.shift(); if (!this.solid(a, b) && !(avoid && (avoid(a, b) || this.doorAt(a, b)))) return [a, b]; for (const k in DIR) { const X = a + DIR[k][0], Y = b + DIR[k][1], s = `${X},${Y}`; if (!seen.has(s) && X >= 0 && Y >= 0 && X < this.inst.w && Y < this.inst.h) { seen.add(s); q.push([X, Y]); } } } return [x, y]; },
  findPath(tx, ty, near) {
    const m = this.inst, W = m.w, P = this.P, s = P.y * W + P.x, prev = new Int32Array(W * m.h).fill(-1), q = [s]; prev[s] = s; let hit = -1;
    for (let i = 0; i < q.length && i < 5000; i++) { const c = q[i], x = c % W, y = (c / W) | 0; if (near ? Math.abs(x - tx) + Math.abs(y - ty) === 1 : x === tx && y === ty) { hit = c; break; } for (const k in DIR) { const X = x + DIR[k][0], Y = y + DIR[k][1], n = Y * W + X; if (this.solid(X, Y) || prev[n] >= 0 || this.npcAt(X, Y)) continue; const d = this.doorAt(X, Y); if (d && !(X === tx && Y === ty)) continue; prev[n] = c; q.push(n); } }
    if (hit < 0) return null; const r = []; for (let c = hit; c !== s; c = prev[c]) r.unshift([c % W, (c / W) | 0]); return r;
  },

  // ------------------------------------------------------------------ NPCs
  objective() { const st = Story.cur(G.s); return st && st.at ? { st, map: st.at[0], npc: st.at[1][0] === '@' ? null : st.at[1], spot: st.at[1][0] === '@' ? st.at[1].slice(1) : null, pos: st.at[2] } : null; },
  // The first friend in the party walks with you, on maps where you would want one.
  company() { if (G.mode !== 'play' || !G.s) return; const id = this.inst.wild && Wb.s.party.length ? Wb.s.party[0] : null; if ((this.fol && this.fol.id) !== id) this.follow(id); else if (this.fol) this.placeFol(); },
  locate(id) { const sc = Story.cur(G.s), ex = sc && sc.cast && sc.cast.find((q) => q[0] === id); if (ex) return { map: sc.at[0], x: ex[1], y: ex[2], dir: ex[3] || 'down', obj: true }; if (this.inst && this.inst.wild && this.fol && this.fol.id === id) return null; const o = this.objective(); if (o && o.npc === id) { const p = o.pos; return { map: o.map, x: p[0], y: p[1], dir: p[2], sit: !!p[3], obj: true }; } return whereIs(id, AsteriaTime.slot(), G.s); },
  placeNpcs(soft) {
    const m = this.inst, old = Object.fromEntries(this.npcs.map((n) => [n.id, n])), out = [];
    for (const d of NPCS) {
      const w = this.locate(d.id); if (!w || w.map !== m.id) { if (soft && old[d.id]) out.push({ ...old[d.id], leave: 1 }); continue; }
      const tx = w.x + m.ox, ty = w.y + m.oy; if (soft && old[d.id] && !old[d.id].leave && old[d.id].hx === tx && old[d.id].hy === ty) { out.push(old[d.id]); continue; }
      const f = this.freeNear(tx, ty, (a, b) => out.some((o) => o.x === a && o.y === b) || (this.P && this.P.x === a && this.P.y === b));
      out.push({ id: d.id, d, x: f[0], y: f[1], px: f[0] * T, py: f[1] * T, hx: tx, hy: ty, dir: w.dir, hd: w.dir, sit: w.sit && f[0] === tx && f[1] === ty, wander: w.wander, obj: w.obj, t: 1, wt: 1 + Math.random() * 4, bt: 4 + Math.random() * 14, alpha: soft ? 0 : 1, sheet: sheetFor(d.id, d.look) });
    }
    this.npcs = out;
  },
  npcAt(x, y) { return this.npcs.find((n) => !n.leave && ((n.x === x && n.y === y) || (n.t < 1 && n.fx === x && n.fy === y))); },
  npcTick(n, dt) {
    if (n.leave) { n.alpha -= dt * 1.6; return; } if (n.alpha < 1) n.alpha = Math.min(1, n.alpha + dt * 1.6);
    if (n.t < 1) { n.t = Math.min(1, n.t + dt * 2.6); n.px = lerp(n.fx, n.x, n.t) * T; n.py = lerp(n.fy, n.y, n.t) * T; n.step = n.t < 1 ? 1 + ((n.t * 2) | 0) + (n.foot ? 2 : 0) : 0; if (n.t === 1) n.foot = !n.foot; return; }
    n.step = 0; n.wt -= dt; n.bt -= dt;
    if (n.mode === 'talk' || n.mode === 'class' || n.mode === 'eat') { Aware.tick(n, dt); return; } // seated or conversing: stay put
    Aware.tick(n, dt);
    if (n.waitT > 0 || n.mode === 'shelter' || n.mode === 'react') return;
    const far = Math.abs(n.x - this.P.x) + Math.abs(n.y - this.P.y) > 16;
    if (n.wt <= 0 && !n.sit && !n.obj) {
      n.wt = 2 + Math.random() * 5;
      const k = pick(Object.keys(DIR));
      if (!n.wander) { n.dir = Math.random() < 0.6 ? n.hd : k; return; }
      const X = n.x + DIR[k][0], Y = n.y + DIR[k][1]; n.dir = k;
      const blockedByFriend = this.npcAt(X, Y);
      const roadOk = !Traffic.isRoad(X, Y) || Traffic.crossingAt(X, Y);
      if (Math.abs(X - n.hx) <= 2 && Math.abs(Y - n.hy) <= 2 && !this.solid(X, Y) && roadOk && !blockedByFriend && !this.doorAt(X, Y) && !(this.P.x === X && this.P.y === Y)) {
        // yield in narrow doorways: let a neighbour pass first
        const door = this.doorAt(n.x, n.y) || this.doorAt(X, Y);
        if (door && this.npcs.some((q) => q !== n && !q.leave && Math.abs(q.x - n.x) + Math.abs(q.y - n.y) === 1)) { n.wt = 1.2; n.stuck = 0; return; }
        n.stuck = 0; n.fx = n.x; n.fy = n.y; n.x = X; n.y = Y; n.t = 0;
      } else {
        n.stuck = (n.stuck || 0) + 1;
        if (blockedByFriend && Math.random() < 0.4 && n.stepAway) { n.stepAway = 0; const kk = OPP[k]; n.dir = kk; }
        else if (n.stuck > 8) { // give up gracefully: wait, then drift home if unseen
          n.stuck = 0; n.wt = 3 + Math.random() * 3;
          const px = this.P.px, py = this.P.py;
          if (far || Math.hypot(n.px - px, n.py - py) > 480) { const f = this.freeNear(n.hx, n.hy); n.x = f[0]; n.y = f[1]; n.px = f[0] * T; n.py = f[1] * T; }
        }
      }
    }
    if (n.bt <= 0) {
      n.bt = 12 + Math.random() * 18;
      if (far) return; // distant residents stay quiet: no balloon spam across the map
      const near = Math.abs(n.x - this.P.x) + Math.abs(n.y - this.P.y) < 11;
      if (near && Math.random() < 0.5) { n.say = pick(BUBBLES[this.inst.outdoor && this.wet() ? 'rain' : AsteriaTime.isNight() ? 'night' : 'day']); n.sayT = 3.4; }
      else n.balloon = { k: pick(['…', '♪', '♪', '?', AsteriaTime.isNight() ? 'z' : '♥']), t: 1.8, d: 1.8 };
    }
  },
  ambientTick(dt) {
    if (G.mode === 'play' && this.P) { Traffic.update(dt); Critters.update(dt); Field.update(dt); Aware.global(dt); } // the town keeps moving while you talk
    for (const a of [...this.npcs, this.P]) { if (!a) continue; if (a.balloon && (a.balloon.t -= dt) <= 0) a.balloon = null; if (a.sayT > 0 && (a.sayT -= dt) <= 0) a.say = null; }
    if (this.npcs.some((n) => n.leave && n.alpha <= 0)) this.npcs = this.npcs.filter((n) => !(n.leave && n.alpha <= 0)); if (this.tapFx && (this.tapFx.t -= dt * 2.4) <= 0) this.tapFx = null;
    if (this.flash > 0) this.flash -= dt * 2.4; if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 14);
  },
  speaking(who, ex) { const n = this.npcs.find((q) => q.id === who) || (who === 'me' ? this.P : null); if (n && ex === 's') n.balloon = { k: '!', t: 1.1, d: 1.1 }; else if (n && ex === 'h' && Math.random() < 0.3) n.balloon = { k: '♪', t: 1.2, d: 1.2 }; },

  // ------------------------------------------------------------------ player
  speed() {
    const e = Eco.boosted() ? 2.2 : 0, held = Input.down('run') !== Settings.runLock;
    if (G.mode === 'quiet') return Quiet.speed(held); // no auto-run in the dark: running is loud
    if (this.bikeOn) return BIKE + (Eco.d.chain ? 2.6 : 0) + e;
    return (held || (this.path && this.path.length > 5)) && Eco.d.energy > 3 ? RUN + e : WALK + e * 0.6;
  },
  running() { return this.P.moving && this.P.spd > WALK + 1.6; },
  stepPlayer(dt, onArrive) {
    const P = this.P; let over = 0;
    if (P.moving) {
      const previous = P.px + P.py;
      P.t += dt * P.spd; const k = Math.min(1, P.t); P.px = lerp(P.fx, P.x, k) * T; P.py = lerp(P.fy, P.y, k) * T; P.step = (P.t < 0.5 ? 1 : 2) + (P.foot ? 2 : 0);
      // Steps are axis-aligned. Signed distance follows speed and direction and freezes even mid-step in a menu.
      if (this.bikeOn) P.roll = (P.roll || 0) + P.px + P.py - previous;
      if (this.fol) { const f = this.fol; f.px = lerp(f.fx, f.x, k) * T; f.py = lerp(f.fy, f.y, k) * T; f.step = P.step; }
      if (P.t < 1) return; over = P.t - 1; const ran = this.running(); P.moving = false; P.foot ^= 1; if (ran && G.mode === 'play') Eco.energy(this.bikeOn ? -0.04 : -0.1); if (onArrive && onArrive()) return;
    }
    let d = Input.dir() || this.tapDir; this.tapDir = null; if (d) this.path = null; else if (this.path && this.path.length) { const [x, y] = this.path[0]; d = x > P.x ? 'right' : x < P.x ? 'left' : y > P.y ? 'down' : 'up'; }
    if (!d) { P.step = 0; if (this.fol) this.fol.step = 0; this.push = 0; if (this.goal && this.path && !this.path.length) { const g = this.goal; this.goal = null; this.path = null; P.dir = g.x > P.x ? 'right' : g.x < P.x ? 'left' : g.y > P.y ? 'down' : g.y < P.y ? 'up' : P.dir; g.fn(); } return; }
    P.dir = d; const X = P.x + DIR[d][0], Y = P.y + DIR[d][1], n = this.npcAt(X, Y), door = this.doorAt(X, Y), why = door && !G.debug.noclip && (door.msg || (door.lock && door.lock(G.s)));
    if (why) { P.step = 0; this.path = null; const k = `${X},${Y}`; if (this.bump !== k) { this.bump = k; AudioEngine.sfx('buzzer'); this.scene([`- ${why}`]); } return; }
    if (G.mode === 'play' && !G.debug.noclip && Traffic.blocks(X, Y)) { P.step = 0; return; } // wait for the vehicle to pass; a tapped route resumes by itself
    if (this.solid(X, Y)) { P.step = 0; if (this.path) this.path = null; return; }
    if (n) { P.step = 0; if (!this.bumped) { this.bumped = n.id; Aware.bump(n); } this.push = (this.push || 0) + dt; if (this.path) { this.path = null; return; } if (this.push < 0.55) return; } // hold to squeeze past, so nobody can ever block a corridor
    this.push = 0; this.bump = null; this.bumped = null; if (this.path && this.path.length) this.path.shift();
    P.fx = P.x; P.fy = P.y; if (this.fol) { const f = this.fol; f.fx = f.x; f.fy = f.y; f.dir = f.x < P.x ? 'right' : f.x > P.x ? 'left' : f.y < P.y ? 'down' : f.y > P.y ? 'up' : f.dir; f.x = P.x; f.y = P.y; } P.x = X; P.y = Y; P.t = over; P.moving = true; P.spd = this.speed();
    if (P.foot && !this.bikeOn) { this.wetStep = (this.wetStep || 0) + 1; AudioEngine.sfx(this.inst.outdoor && this.wet() && this.wetStep % 2 === 0 ? 'wade' : 'step'); }
  },
  placeFol() { if (this.fol) Object.assign(this.fol, { x: this.P.x, y: this.P.y, fx: this.P.x, fy: this.P.y, px: this.P.px, py: this.P.py, dir: this.P.dir, step: 0 }); },
  follow(id) { this.fol = id ? { id, sheet: sheetFor(id, NPC[id].look) } : null; if (this.P) this.placeFol(); },
  toggleBike() { if (!this.inst.outdoor) { UI.toast('Bikes stay outside.', 'bike'); return; } this.bikeOn = !this.bikeOn; Phone.badge(); AudioEngine.sfx('bike'); },

  world(dt, acts) {
    for (const a of acts) { if (a === 'a') { if (G.debug.build) { Menus.applyBuild(); continue; } if (!this.P.moving) return this.interact(); this.wantA = 0.2; } else if (a === 'branches') { if (G.s.f.main >= 22) return Branch.menu(); }
    else if (a === 'b' || a === 'menu') return Menus.pause(); else if (a === 'phone') return Phone.open(); else if (a === 'ward') { if (Magic.any()) return Magic.panel(); } else if (a === 'bike') this.toggleBike(); else if (a === 'speed') { Settings.set('speed', Settings.speed === 1 ? 2 : 1); Input.sync(); } }
    if (this.wantA > 0) { this.wantA -= dt; if (!this.P.moving) { this.wantA = 0; return this.interact(); } }
    for (const a of acts) if (DIR[a]) this.tapDir = a; // a tap shorter than one frame still moves one tile
    this.stepPlayer(dt, () => this.arrive()); for (const n of this.npcs) this.npcTick(n, dt); this.followCam(dt);
  },
  arrive() {
    const P = this.P, d = this.doorAt(P.x, P.y), o = this.objective();
    if (d && d.to) { this.transit(d); return true; }
    if (o && o.spot && o.map === this.inst.id) { const [x, y] = this.inst.spots[o.spot]; if (P.x === x && P.y === y) { this.path = null; this.runStep(o.st); return true; } }
    return false;
  },
  async transit(d) {
    const from = this.inst.id;
    if (d.ask) { this.busy = true; const r = await UI.confirm(d.ask, ['Board', 'Not yet']); if (r) { const [x, y] = [this.P.x, this.P.y + (d.side === 'u' ? 1 : -1)]; Object.assign(this.P, { x, y, px: x * T, py: y * T }); this.placeFol(); this.busy = false; return; } AudioEngine.sfx('train'); await this.travelScene({ name: 'Saltmarsh Local', col: '#e88ab0' }, mapDef(d.to).name, 'train'); AsteriaTime.advanceMinutes(10); }
    else AudioEngine.sfx(d.kind === 'stairs' ? 'stairs' : d.kind === 'edge' ? 'step' : 'door');
    const a = arrival(from, d.to); await this.goto(d.to, a.x, a.y, a.dir);
  },
  onTap(e) {
    if (UI.top() || this.busy || !G.s || Input.editing) return; Input.lastDevice = 'tap';
    if (!Settings.tapMove) return;
    const [wx, wy] = Renderer.toWorld(e.clientX, e.clientY, this.cam), x = Math.floor(wx / T), y = Math.floor(wy / T);
    if (G.mode === 'quiet') return Quiet.tap(x, y);
    const n = this.npcAt(x, y) || this.npcAt(x, y + 1); this.tapFx = { x, y, t: 1 }; this.goal = null;
    if (n) { const c = this.path = this.findPath(n.x, n.y, true) || this.findPath(n.x, n.y + 2, false); if (c) this.goal = { x: n.x, y: n.y, fn: () => this.interact() }; return; }
    if (this.solid(x, y)) { this.path = this.findPath(x, y, true) || this.findPath(x, y + 1, false); if (this.path) this.goal = { x, y, fn: () => this.interact() }; } else this.path = this.findPath(x, y, false);
    if (this.path && !this.path.length && !this.goal) this.path = null;
  },

  // ------------------------------------------------------------------ interaction
  propAt(x, y) { return this.inst.props.find((p) => { const d = PROPS[p.n]; return !d.flat && x >= p.x && x < p.x + d.fw && y >= p.y && y < p.y + d.fh; }); },
  interact() {
const P = this.P, [dx, dy] = DIR[P.dir], x = P.x + dx, y = P.y + dy, o = this.objective();  this.goal = null; this.path = null;
    if (o && o.spot && o.map === this.inst.id) { const [a, b] = this.inst.spots[o.spot]; if (Math.abs(a - P.x) + Math.abs(b - P.y) <= 1) return this.runStep(o.st); }
    let n = this.npcAt(x, y); if (!n && this.solid(x, y)) n = this.npcAt(x + dx, y + dy); if (n) return this.talk(n);
    const door = this.doorAt(x, y), why = door && (door.msg || (door.lock && door.lock(G.s))); if (why) return this.scene([`- ${why}`]);
    if (Field.interact(x, y)) return;
    const pet = Critters.at(x, y); if (pet) return Secrets.pet(pet);
    const p = this.propAt(x, y) || this.propAt(x - dx, y - dy), notes = this.inst.notes.filter((q) => !q.if || q.if(G.s)), note = notes.find((q) => q.x === x && q.y === y) || (p && notes.find((q) => q.x === p.x && q.y === p.y));
    if (p && Secrets.poke(this.inst.id, p, this)) return;
    if (p && p.n === 'telescope' && ((this.inst.id === 'obs' && G.s.f.main >= 93) || this.inst.id === 'glass')) return this.useProp(p);
    if (note && note.text === 'WORKBENCH') return Magic.craft();
    if (note) { if (p && p.n === 'board') return Errands.board(note.text); return this.scene([`- ${note.text}`]); }
    if (!p) return;
    if (p.n === 'bed' && o && o.spot === 'bed' && o.map === this.inst.id) return this.runStep(o.st);
    return this.useProp(p);
  },
  async scene(lines) { this.busy = true; await Msg.run(lines, (o) => this.stage(o)); Msg.hide(); this.busy = false; },
  async useProp(p) {
    const n = p.n, s = G.s;
    if (p.o.wi) return Field.lamp(p);
    if (n === 'telescope' && this.inst.id === 'obs' && s.f.main >= 93) return Magic.expedition();
    if (n === 'telescope' && this.inst.id === 'glass') { const b = await UI.confirm('It is pointed at Halden. The brass is worn bright, where one hand has steadied itself for a very long time.<br><br>Look back down it, and go home?', ['Go home', 'Not yet']); if (b === 0) { this.busy = true; await this.stage({ go: ['obs', 13, 11, 'down'] }); this.busy = false; } return; }
    if (n === 'rowboat' && this.inst.id === 'cove') { this.busy = true; await this.stage({ boat: 1 }); this.busy = false; return; }
    if (n === 'chest' && this.inst.id === 'cove') { Wb.s.got.wreck = 1; Wb.s.oil += 5; Eco.cash(45); AudioEngine.sfx('item'); this.rebuild(); return this.scene(['- The captain\'s chest. There is a purse in it, and five good measures of lamp oil, and a very small knitted hat. It is the size of a *cat*.', '- You found *$45* and *5 lamp oil*.']); }
    if ((n === 'fireplace' || n === 'stove') && Magic.any() && Magic.warm()) return this.scene(['- You hold out your hands. It takes a while to reach the middle of you. Your *glow* comes back.']);
    if (n === 'tpole') { AudioEngine.sfx('click'); return this.scene([!Traffic.sig ? '- The signal is switched off today. The road is empty.' : Traffic.request() ? '- You press the button. The little lamp says *WAIT*. Somewhere a relay clicks.' : '- The lamp is already lit. The traffic is stopping for you.']); }
    if (n === 'board') return Errands.board();
    if (n === 'bed') { this.busy = true; const r = await UI.confirm(`Sleep until morning? It is ${AsteriaTime.clock()}.`, ['Sleep', 'Stay up']); this.busy = false; if (!r) { this.busy = true; await this.sleep(); this.busy = false; } return; }
    if (n === 'busstop') return Phone.open('transit'); if (n === 'arcade') return Phone.open('arcade'); if (n === 'radio') return Menus.radio();
    if (n === 'computer') return Computer.open(p.o.v || 'lib');
    if (this.inst.id === 'sgar' && n === 'lanternf') return GardenRun.touch(p.o.gi ?? 0);
    if (this.inst.id === 'sgar' && n === 'mirror') return GardenRun.leave();
    if (n === 'shelf' && this.inst.id === 'lib') return Phone.open('library');
    if (n === 'register' || n === 'counter' || n === 'coffee' || n === 'bakery') {
      const shop = { caf: 'cafe', mrt: 'mart', gft: 'gift', ksk: 'kiosk', bk1: 'bakery', lib: 'library' }[this.inst.id];
      if (shop) {
        const HOURS = { cafe: [8, 21], mart: [9, 21], gift: [9, 21], kiosk: [9, 21], bakery: [6, 14], library: [8, 22] }, hh = HOURS[shop], h = AsteriaTime.hours;
        if (hh && (h < hh[0] || h >= hh[1]) && !G.debug.god) return this.scene([`- Closed for the night. The sign says ${hh[0]}:00–${hh[1]}:00. The town keeps honest hours.`]);
        return openShop(shop);
      }
      if (this.inst.id === 'can') { if (s.lunch === AsteriaTime.day) return this.scene(['- You have had lunch today. Chef Couto remembers every plate.']); if (AsteriaTime.hours < 11 || AsteriaTime.hours > 14) return this.scene(['- Lunch is served from 11:00 to 15:00.']); s.lunch = AsteriaTime.day; Eco.energy(30); AsteriaTime.advanceMinutes(15); AudioEngine.sfx('eat'); return this.scene(['- Soup of the day, with extra confidence. *+30 Energy*.']); }
      return this.scene(['- Nobody is at the counter right now.']);
    }
    if (n === 'vending') { this.busy = true; const r = await UI.confirm('A cold bottle of water, $2?', ['Buy', 'No thanks']); this.busy = false; if (!r) { if (Eco.d.cash < 2) UI.toast('The machine politely declines.', 'coin'); else { Eco.cash(-2); Eco.give('water'); AudioEngine.sfx('coin'); UI.toast('Bought Bottled Water.', 'water'); } } return; }
    if (n === 'fridge' && this.inst.id === 'hm2') { if (s.snack === AsteriaTime.day) return this.scene(['- Aunt Dell has written the portions on the lids. Yours is finished.']); s.snack = AsteriaTime.day; Eco.energy(20); AudioEngine.sfx('eat'); return this.scene(['- A plate with your name on it. *+20 Energy*.']); }
    if (n === 'fridge') return this.scene(['- Row after row of cold drinks. The counter is the place to pay.']);
    if (n === 'fountain') { if (s.coin === AsteriaTime.day) return this.scene(['- Your coin is still down there, winking.']); if (Eco.d.cash < 1) return this.scene(['- You wish for a coin to wish with.']); s.coin = AsteriaTime.day; Eco.cash(-1); if (Secrets.coin()) return; AudioEngine.sfx('coin'); Score.add(10, 'Wish'); return this.scene(['- You toss in a coin and make a wish. The water takes it seriously.']); }
    if (n === 'telescope') { if (AsteriaTime.hours < 18 && AsteriaTime.hours >= 5) return this.scene(['- Too bright for stars. You find a gull, and it finds you.']); return Arcade.launch('star'); }
    if (n === 'piano') { [0, 2, 1, 3].forEach((k, i) => setTimeout(() => AudioEngine.sfx('chime', k), i * 190)); return this.scene(['- You play four notes. The room answers a fifth, very softly. Probably the pipes.']); }
    if (n === 'gong') { AudioEngine.sfx('bell'); return this.scene(['- The note goes out over the rooftops and takes its time coming back.']); }
    if (n === 'clock') return this.scene([`- The grandfather clock says *${AsteriaTime.clock()}*. The pendulum is in no hurry.`]);
    const L = INSPECT[n]; if (L) return this.scene([`- ${pick(L)}`]);
  },
  bond(id, n) { const s = G.s, a = rankOf(s.bond[id]); s.bond[id] = Math.min(20, (s.bond[id] || 0) + n); const b = rankOf(s.bond[id]); if (b > a) { AudioEngine.sfx('item'); UI.toast(`${NPC[id].name}: bond rank ${b} · ${rankName(s.bond[id])}`, 'heart'); Score.add(30, 'Bond'); } },
  async talk(n) {
    const s = G.s, o = this.objective(), d = n.d; if (n.t >= 1) n.dir = n.sit ? n.dir : OPP[this.P.dir]; n.say = null;
    if (o && o.npc === n.id && o.map === this.inst.id) return this.runStep(o.st);
    this.busy = true; n.mode = 'talk'; s.met[n.id] = 1;
    const mem = Aware.mem(n.id);
    let l = smallTalk(d, s, { wet: this.inst.outdoor && this.wet(), slot: AsteriaTime.slot(), fest: this.fest() });
    if (mem.helped > 0 && !/halloran|pryce/.test(n.id) && Aware.cooldown(n.id, 'thanks', 300)) l = `h Thank you again for the help, ${G.s.name}. I haven't forgotten.`;
    const job = Errands.onTalk(n.id); if (job) await Msg.run(job, (q) => this.stage(q)); await (l[0] === '-' ? Msg.say('', 'n', l.slice(2)) : Msg.say(n.id, l[0], l.slice(2)));
    if (d.secret && rankOf(s.bond[n.id]) >= 7 && !(s.told = s.told || {})[n.id]) { s.told[n.id] = 1; await Msg.run([`- ${d.name} looks around, then tells you something nobody else knows.`, `- ${d.secret}`]); Score.add(40, 'A secret shared'); }
    if (s.talk[n.id] !== AsteriaTime.day) { s.talk[n.id] = AsteriaTime.day; this.bond(n.id, 1); Score.add(5); }
    const opts = [], job2 = Quests.option(n.id); if (job2) opts.push(job2); if (d.shop) opts.push(['Browse the shop', () => new Promise((r) => { Msg.hide(); openShop(d.shop, r); })]); if (n.id === 'hana' && s.f.main > 6) opts.push(['Shelve books (job)', () => new Promise((r) => { Msg.hide(); work('shelving', r); if (!UI.top()) r(); })]);
    if (PLAY[n.id] && s.f.main > 12) opts.push([PLAY[n.id][1], async () => { Msg.hide(); await Arcade.launch(PLAY[n.id][0]); this.bond(n.id, 1); }]); if (Object.keys(Eco.d.gifts).length) opts.push(['Give a gift', () => this.giftMenu(n.id)]);
    if (opts.length) { opts.push(['Goodbye', null]); const i = await Msg.choose(opts.map((q) => q[0])); if (opts[i][1]) await opts[i][1](); } Msg.hide(); n.mode = 'idle'; n.stateT = 0; this.busy = false;
  },
  async giftMenu(id) {
    const L = Object.keys(Eco.d.gifts); if (!L.length) return false; const i = await Msg.choose([...L.map((k) => `${ITEMS[k].n} ×${Eco.d.gifts[k]}`), 'Never mind']); if (i >= L.length) return false;
    const v = giftValue(NPC[id], L[i]); Eco.give(L[i], -1); this.bond(id, v); Aware.remember(id, 'helped', `gift:${L[i]}`); Score.add(v * 5); AudioEngine.sfx('item'); await Msg.say(id, v === 3 ? 's' : 'h', v === 3 ? `For me? ${ITEMS[L[i]].n}? ...You noticed. You actually noticed.` : v === 2 ? `Oh, ${ITEMS[L[i]].n}! I like this. I like this a lot.` : 'That is kind of you. Truly. I will find it a good spot.'); return true;
  },
  async hangout(id) { // Starlight Brew invite from a phone DM
    if (Eco.d.cash < 10) { UI.toast('Two drinks cost $10.', 'coin'); return; } UI.closeAll(); this.busy = true; await this.fadeTo(1, 220); const back = { map: this.inst.id, x: this.P.x, y: this.P.y, dir: this.P.dir };
    this.load('caf', 13 + 2, 4 + 4, 'left'); const [x, y] = this.freeNear(11 + 2, 4 + 4); this.npcs = this.npcs.filter((n) => n.id !== id); this.npcs.push({ id, d: NPC[id], x, y, px: x * T, py: y * T, dir: 'right', hd: 'right', sit: true, obj: true, t: 1, wt: 99, bt: 99, alpha: 1, sheet: sheetFor(id, NPC[id].look) }); this.P.sit = true;
    AudioEngine.bgm('cafe'); await this.fadeTo(0, 260); Eco.cash(-10); const L = HANGOUTS[id] || HANGOUTS._, k = (G.s.stats[`h_${id}`] = (G.s.stats[`h_${id}`] || 0) + 1); await Msg.run(L[(k - 1) % L.length]); Msg.hide();
    AsteriaTime.advanceMinutes(30); Eco.energy(10); this.bond(id, 2); Score.add(25, 'Hangout'); UI.toast('+10 Energy · +2 Bond · 30 minutes passed', 'cup'); await this.fadeTo(1, 220); this.load(back.map, back.x, back.y, back.dir); await this.fadeTo(0, 220); this.busy = false; this.autosave();
  },
  async sleep() {
    Msg.hide(); await this.fadeTo(1, 500); AsteriaTime.sleepToMorning(); Eco.energy(100); Magic.warm(); G.s.comp = Score.maxComp(); const [x, y] = mapDef('hm2').spots.bed; this.load('hm2', x, y, 'down'); await wait(350); AudioEngine.sfx('chime', 2); this.autosave(); await this.fadeTo(0, 600); UI.banner(`Day ${AsteriaTime.day}`, `${AsteriaTime.weekday()} · Fully rested`);
  },

  // ------------------------------------------------------------------ story
  async stage(o) {
    if (o.trial !== undefined) { Msg.hide(); return WardTrials.run(o.trial); }
    if (o.fight) { Msg.hide(); const r = await Battle.start(o.fight); return G.s && r.win ? undefined : false; }
    if (o.join) { Wb.join(o.join); AudioEngine.sfx('quest'); this.company(); }
    if (o.sec) Secrets.find(o.sec);
    if (o.boat) { const to = this.inst.id === 'hrb' ? ['cove', 39, 14, 'left', 'Saltglass Cove'] : ['hrb', 25, 21, 'up', 'Harbour Row']; if ((await UI.confirm(`Go round to ${to[4]}? It takes twenty minutes.`, ['Climb in', 'Not now'])) !== 0) return false; Msg.hide(); AudioEngine.sfx('horn'); await this.travelScene({ name: 'The Herring Gull', col: '#8fd0ff' }, to[4], 'rowboat'); AsteriaTime.advanceMinutes(20); this.load(...to.slice(0, 4)); }
    if (o.go) { Msg.hide(); await this.fadeTo(1, 420); this.load(...o.go); await this.fadeTo(0, 480); }
    if (o.time) { Msg.hide(); await this.fadeTo(1, 260); const now = AsteriaTime.hours * 60 + AsteriaTime.minutes, due = o.time[0] * 60 + o.time[1]; if (now < due || due < 17 * 60) AsteriaTime.advanceTo(...o.time); this.placeNpcs(); this.music(); await this.fadeTo(0, 320); }
    if (o.cg !== undefined) { if (o.cg === null) { UI.cg(null); this.music(); } else { Msg.hide(); UI.cg(CG[o.cg]); await wait(650); } }
    if (o.weather) Weather.set(o.weather, 12); if (o.bgm) AudioEngine.bgm(o.bgm); if (o.sfx) AudioEngine.sfx(o.sfx); if (o.fx === 'flash') this.flash = 1; if (o.fx === 'shake') this.shake = 8;
    if (o.give) { Eco.give(o.give[0], o.give[1]); const t = ITEMS[o.give[0]]; AudioEngine.sfx('item'); Msg.show(); await Msg.say('', 'n', `You received *${t.n}*!`); } if (o.bond) this.bond(...o.bond); if (o.flag) G.s.f[o.flag] = 1; if (o.pts) Score.add(o.pts);
    if (o.puzzle) { Msg.hide(); await Puzzles.run(o.puzzle, { story: true }); } if (o.mini) { Msg.hide(); await Arcade.launch(o.mini, { story: true }); } if (o.credits) { Msg.hide(); await Menus.credits(); }
    if (o.qh) { Msg.hide(); await Quiet.start(o.qh, { story: true, tam: o.tam }); if (!G.s) return false; if (AsteriaTime.hours >= 5) AsteriaTime.advanceTo(0, 1); this.placeNpcs(); } if (o.sleep) { await this.sleep(); }
  },
  async runStep(st) {
    if (this.busy) return; this.busy = true; this.path = null; this.goal = null; this.P.step = 0; const s = G.s, o = this.objective(), n = o && o.npc && this.npcs.find((q) => q.id === o.npc);
    if (n && !n.sit) n.dir = Math.abs(this.P.x - n.x) > Math.abs(this.P.y - n.y) ? (this.P.x > n.x ? 'right' : 'left') : this.P.y > n.y ? 'down' : 'up'; if (o && o.npc) { s.met[o.npc] = 1; s.talk[o.npc] = AsteriaTime.day; }
    const completed = await Msg.run(st.s, (q) => this.stage(q)); Msg.hide(); UI.cg(null);
    if (completed === false) { this.busy = false; this.wantA = 0; this.music(); return; }
    if (G.s !== s) return; // left for the title while the scene was playing
    if (o && o.npc) this.bond(o.npc, 1);
    if (s.f.main >= 72) { const ups = Wb.xp(16); if (ups) UI.toast(`<b>Party level ${Wb.s.lv}</b> · Everybody is a little braver.`, 'heart', 3600); }
    const done = Story.advance(s); Score.add(50, 'Story'); AudioEngine.sfx('quest');
    if (done) { Score.add(300, 'Chapter clear'); s.log.push({ ch: done[0], day: AsteriaTime.day }); await this.chapterCard(done, Story.finished(s) ? null : chapterOf(s.f.main)); if (G.Quiet && G.Quiet.director) G.Quiet.director.graceUntil = performance.now() + 30000; }
    if (this.inst.id === s.map) this.rebuild();
    this.music(); const k = Chat.sync(); if (k) { AudioEngine.sfx('msg'); UI.toast(`${k} new message${k > 1 ? 's' : ''} on your phone`, 'chat'); } this.busy = false; this.autosave(); this.drawHud(true);
  },
  chapterCard(a, b) { return new Promise((r) => { const n = el(`<div class="chapter"><small>Chapter ${a[0]} complete</small><h1>${a[2]}</h1><p>${a[3]}</p><i></i><small>Next</small><h2>${b ? `Chapter ${b[0]} · ${b[2]}` : 'Free time in Halden'}</h2></div>`); AudioEngine.sfx('chapter'); const done = () => { clearTimeout(t); UI.close(ov); r(); }, ov = UI.open({ el: n, name: 'chapter', onAct: (q) => { if ((q === 'a' || q === 'b') && performance.now() - t0 > 700) done(); return true; } }), t0 = performance.now(), t = setTimeout(done, 7000); n.onclick = () => { if (performance.now() - t0 > 700) done(); }; }); },
  travelScene(line, to, kind = 'bus') {
    return new Promise((r) => {
      const n = el(`<div class="travel"><canvas width="480" height="200"></canvas><div class="win"><b style="color:${line.col}">${line.name}</b> → ${to}</div></div>`), c = n.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false; const t0 = performance.now(), D = 2000; let ov; const done = () => { UI.close(ov); r(); }, spr = propSprite(kind, kind === 'bus' ? { col: line.col, text: 'HALDEN' } : {});
      const [a, b] = skyAt(AsteriaTime.dayFloat(), this.wet());
      ov = UI.open({ el: n, name: 'travel', onAct: () => true, onFrame: () => { const t = performance.now() - t0; if (t > D) return done(); const g = c.createLinearGradient(0, 0, 0, 120); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, 480, 200); for (const [k, y, h, s, q] of [['#4a5686', 104, 22, 0.02, 0.011], ['#33406e', 118, 14, 0.05, 0.02]]) { c.fillStyle = k; c.beginPath(); c.moveTo(0, 200); for (let x = 0; x <= 480; x += 8) c.lineTo(x, y - Math.sin((x + t * s) * q) * h * 0.5 - Math.sin((x + t * s) * q * 2.6) * h * 0.3); c.lineTo(480, 200); c.fill(); } c.fillStyle = '#2f5f88'; c.fillRect(0, 124, 480, 26); c.fillStyle = 'rgba(220,240,250,.4)'; for (let i = 0; i < 14; i++) c.fillRect((((i * 61 - t * 0.09) % 500) + 500) % 500, 128 + (i * 7) % 18, 14, 1); c.fillStyle = '#565a6e'; c.fillRect(0, 150, 480, 50); c.fillStyle = '#e8d9a0'; for (let i = 0; i < 9; i++) c.fillRect((((i * 60 - t * 0.35) % 540) + 540) % 540 - 40, 180, 26, 3); const L = propSprite('lamp'); for (let i = 0; i < 4; i++) c.drawImage(L, (((i * 170 - t * 0.3) % 680) + 680) % 680 - 60, 72); c.drawImage(spr, lerp(-spr.width * 0.5, 480 - spr.width * 0.6, t / D), 184 - spr.height + Math.round(Math.sin(t / 60)), spr.width, spr.height); } }); n.onclick = done;
    });
  },

  // ------------------------------------------------------------------ guide arrow
  guide() {
    const o = this.objective() || Errands.target(), m = this.inst; if (!o || G.mode !== 'play') return null; if (o.map === m.id) { if (o.npc) { const n = this.npcs.find((q) => q.id === o.npc); return n ? { x: n.px + 16, y: n.py - 32, near: 1 } : null; } const [x, y] = m.spots[o.spot]; return { x: x * T + 16, y: y * T - 14, spot: [x, y] }; }
    const at = (d, bus) => ({ x: (d.x + d.w / 2) * T, y: (d.y + (d.h - 1) / 2) * T - (d.side === 'd' ? 20 : 26), bus });
    const d = route(m.id, o.map, G.s); if (d) return at(d);
    // Bus-only destination: point at the bus stop here, or at the way to the nearest one.
    const b = m.props.find((p) => p.n === 'busstop'); if (b) return { x: b.x * T + 16, y: b.y * T - 44, bus: 1 };
    for (const hub of ['cam', 'lane', 'stn', 'old', 'hrb']) { const h = route(m.id, hub, G.s); if (h) return at(h, 1); }
    const near = m.doors.find((q) => q.to); return near ? at(near, 1) : null;
  },
  busOnly() { const o = this.objective(); return G.mode === 'play' && !!o && o.map !== this.inst.id && !route(this.inst.id, o.map, G.s); },
  snapCam() { if (!this.P || !this.inst) return; const [x, y] = this.camGoal(); this.cam.x = x; this.cam.y = y; },
  camGoal() { const { VW, VH } = Renderer, m = this.inst, W = m.w * T, H = m.h * T; return [W <= VW ? (W - VW) / 2 : clamp(this.P.px + 16 - VW / 2, 0, W - VW), H <= VH ? (H - VH) / 2 : clamp(this.P.py + 8 - VH / 2, 0, H - VH)]; },
  followCam(dt) { const [x, y] = this.camGoal(), k = 1 - Math.exp(-dt * 11); this.cam.x += (x - this.cam.x) * k; this.cam.y += (y - this.cam.y) * k; },

  render(dt, now) {
    if (!this.inst || !this.P) return; const P = this.P, g = this.busy ? null : this.guide(), actors = this.npcs.map((n) => ({ ...n, x: n.px, y: n.py }));
    if (this.fol) actors.push({ ...this.fol, x: this.fol.px, y: this.fol.py });
    if (!P.hide) actors.push({ x: P.px, y: P.py, dir: P.dir, step: P.step, sit: P.sit, sheet: sheetFor('me', G.s.look), balloon: P.balloon, bike: this.bikeOn, roll: P.roll || 0, say: P.say, sayT: P.sayT, alpha: P.blink && ((now / 90) | 0) % 2 ? 0.35 : undefined });
    Weather.tick(dt, this.inst.outdoor); if (Settings.shake === false) this.shake = 0;
    const actorsAll = G.mode === 'play' ? actors.concat(this.inst.outdoor ? Traffic.actors(this.cam.x, Renderer.VW) : [], Critters.actors(this.cam.x, this.cam.y, Renderer.VW, Renderer.VH)) : actors;
    const v = { ms: now, dt, cam: this.cam, hour: AsteriaTime.dayFloat(), wet: this.inst.outdoor && this.wet(), weather: Weather.get(), season: Weather.season(), out: this.inst.outdoor, actors: actorsAll, arrow: g, markers: g && g.spot ? [{ x: g.spot[0], y: g.spot[1] }] : null, tap: this.tapFx, fade: this.fade, lamps: G.s.f.main >= 27 && G.s.f.main < 50 ? 13 : 12, hero: { x: P.px + 16, y: P.py + 10, r: 70, a: 0.6 }, shake: this.shake || 0 };
    if (G.mode === 'quiet') Quiet.view(v);
    if (this.flash > 0) { const prev = v.post; v.post = (c, W, H, S, cx, cy) => { if (prev) prev(c, W, H, S, cx, cy); c.fillStyle = `rgba(255,252,240,${Math.min(1, this.flash)})`; c.fillRect(0, 0, W, H); }; }
    Renderer.frame(v);
  },

  // ------------------------------------------------------------------ HUD
  buildHud(root) {
    this.hud = el(`<div class="hud"><div class="win hud-main"><div class="l1"><b class="t"></b><span class="d"></span></div><div class="l2"><span class="sc"></span><span class="cash"></span></div><div class="g xp"><i></i></div><div class="g en"><i></i></div></div><button class="win obj" aria-label="Objective"><small></small><span></span></button><button class="win menu-btn" aria-label="Open menu">☰</button></div>`); root.appendChild(this.hud);
    this.artBtn = el('<button class="art-btn" hidden aria-label="Field arts" title="Field arts (C)">✦</button>'); root.appendChild(this.artBtn); this.artBtn.addEventListener('click', () => { if (!UI.top() && !this.busy && G.s && G.mode === 'play') { AudioEngine.sfx('ok'); Magic.panel(); } });
    this.hud.querySelector('.menu-btn').addEventListener('click', () => { if (!UI.top() && !this.busy && G.s) { AudioEngine.sfx('ok'); if (G.mode === 'quiet') Quiet.pause(); else Menus.pause(); } });
    this.hud.querySelector('.obj').addEventListener('click', (e) => e.currentTarget.classList.toggle('min'));
  },
  drawHud() {
    if (!G.s || !this.inst) return; if (this.artBtn) { const on = Magic.any() && G.mode === 'play'; this.artBtn.hidden = !on; if (on) this.artBtn.classList.toggle('hot', Magic.acts().some((q) => q.art && Magic.known(q.art) && Magic.near(q, 2))); }
    if (this.inst.tide && this.inst.low !== lowTide() && !this.busy && !UI.top() && !this.P.moving) { this.rebuild(); this.inst.low = lowTide(); Magic.init(); UI.toast(this.inst.low ? 'The tide has gone out. There is a road of sand.' : 'The tide has come in.', 'water', 3400); } const q = (s) => this.hud.querySelector(s), st = Story.cur(G.s), ch = Story.chapter(G.s), set = (n, t) => { if (n._t !== t) { n._t = t; n.innerHTML = t; } };
    set(q('.t'), AsteriaTime.clock()); set(q('.d'), this.inst.past ? '2 April 1988 · 9 in the morning' : `Day ${AsteriaTime.day} ${AsteriaTime.weekday()} · ${['Spring', 'Summer', 'Autumn', 'Winter'][Weather.season()]} · ${Weather.temp()}°C · ${Weather.name()}`); set(q('.sc'), `Lv ${Score.level()} · <b>${String(Score.get()).padStart(6, '0')}</b>`); set(q('.cash'), `$${Eco.d.cash}`);
    q('.xp i').style.width = `${Score.progress() * 100}%`; q('.en i').style.width = `${Eco.d.energy}%`; const bus = this.busOnly(); set(q('.obj small'), `Chapter ${ch[0]} · ${ch[2]}`); set(q('.obj span'), (this.objective() ? Story.text(G.s) : Errands.text() || Story.text(G.s)) + (bus ? ` <em>${ic('bus')} Phone → Transit</em>` : '')); q('.obj').hidden = !st; Phone.badge();
  },
};
export { Bus, ri, Store, K };
