// Save slots, .bak backups, settings and Base64 export / import.
// Every storage key matches the published Asteria layout so older saves keep working.
export const K = {
  opening: 'asteria.opening.seen.v17',
  settings: 'asteria.settings', layout: 'asteria.ui.layout.v59', phone: 'asteria.phone.state',
  phonePos: 'asteria.phone.pos', accent: 'asteria.phone.accent', bikePos: 'asteria.bike.pos',
  hud: 'asteria.hud.vis', eco: 'asteria.economy.v90', marks: 'asteria.lib.bookmarks',
  puzzles: 'asteria.puzzles.v1', snake: 'ast_snake_best', diff: 'ast_arcade_diff', scores: 'asteria.scores.v1',
};

// Resolved on first use, so JoiPlay's "Local Saves for HTML" override (injected before the game) is picked up.
let store = null, volatileStore = false;
function backend() {
  if (store) return store;
  try {
    const s = window.localStorage; s.setItem('__ast', '1'); s.removeItem('__ast');
    store = s;
  } catch {
    const m = {}; volatileStore = true; // storage blocked: play on, in memory only
    store = { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } };
  }
  return store;
}

export const Store = {
  volatile: () => (backend(), volatileStore),
  raw: (k) => backend().getItem(k),
  setRaw(k, v) { try { backend().setItem(k, v); return true; } catch { return false; } },
  get(k, def = null) {
    const v = backend().getItem(k);
    if (v == null) return def;
    try { return JSON.parse(v); } catch { return v; }
  },
  set(k, v) { return this.setRaw(k, typeof v === 'string' ? v : JSON.stringify(v)); },
  del(k) { backend().removeItem(k); },
};

const enc = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o))));
const dec = (t) => JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g, '')))));

export const SaveManager = {
  slots: ['1', '2', '3', 'auto'],
  key: (s) => `asteria.save.${s}`,
  read(slot, backup = false) { const v = Store.get(this.key(slot) + (backup ? '.bak' : '')); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; },
  write(slot, data) {
    const k = this.key(slot), prev = Store.raw(k);
    if (prev) Store.setRaw(`${k}.bak`, prev);
    return Store.set(k, { ...data, savedAt: Date.now() });
  },
  hasBackup(slot) { return !!Store.raw(`${this.key(slot)}.bak`); },
  // Swaps the slot with its backup, so a restore can itself be undone.
  restoreBackup(slot) {
    const k = this.key(slot), bak = Store.raw(`${k}.bak`), cur = Store.raw(k);
    if (!bak) return false;
    Store.setRaw(k, bak);
    if (cur) Store.setRaw(`${k}.bak`, cur); else Store.del(`${k}.bak`);
    return true;
  },
  remove(slot) {
    const k = this.key(slot), cur = Store.raw(k);
    if (cur) Store.setRaw(`${k}.bak`, cur);
    Store.del(k);
  },
  latest() {
    return this.slots.map((s) => [s, this.read(s)]).filter((e) => e[1]).sort((a, b) => (b[1].savedAt || 0) - (a[1].savedAt || 0))[0] || null;
  },
  exportString(data) { return enc({ asteria: 1, save: data }); },
  // Accepts a bundle made by exportString or a bare Base64 save. Returns the save or throws.
  importString(text, slot = '1') {
    const o = dec(text), save = o && o.save ? o.save : o;
    if (!save || typeof save !== 'object' || !save.f) throw new Error('This text is not an Asteria save.');
    this.write(slot, save);
    return save;
  },
};

const DEFAULTS = {
  harbour: true, opening: 'once', glitch: true, scream: .7,
  bgm: 0.6, sfx: 0.8, amb: 0.8, mute: false, textSpeed: 2, touch: 'auto', scare: 'full', ghostFreq: 'standard', strongLanguage: true, driverVoices: true,
  hd2d: true, particles: true, speed: 1, runLock: false, showBikeSprite: true, debug: false, gfx: 'auto', retro: false, tapMove: true, traffic: true, weather: 'auto', season: 'auto', bloom: true, fog: true, shadows: true, ambientTint: true, clockSpeed: 2.0, dayLength: 28, scanlines: false, shake: true, surface: true, hud: true, autoSave: true, clock24: true, showStats: true, indoorLight: true, quietFog: true,
};
export const Settings = {
  ...DEFAULTS,
  load() { const v = Store.get(K.settings, {}); for (const k in DEFAULTS) this[k] = v && typeof v === 'object' && k in v ? v[k] : DEFAULTS[k]; },
  save() { const o = {}; for (const k in DEFAULTS) o[k] = this[k]; Store.set(K.settings, o); },
  set(k, v) { this[k] = v; this.save(); },
};
