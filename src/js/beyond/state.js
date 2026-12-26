// Everything Volume Two remembers, in one object on the save: s.wb. Old saves get a clean one.
import { G } from '../core/context.js';
import { need, MAX_LV, HEROES, FOES } from './rules.js';
import { LIFE } from './art.js';
import { FISH_IDS } from './fishing.js';
import { CHARMS } from './company.js';
import { MATS } from './places.js';

export const TRACKS = { power: ['Courage', 'Everybody clears more fog'], resolve: ['Resolve', 'Everybody can take more'], light: ['First light', 'Begin with more light'] };
export const price = (n) => 3 + n * 3;
export const CAP = { power: 5, resolve: 5, light: 3 };
const blank = () => ({ lv: 1, xp: 0, oil: 0, up: { power: 0, resolve: 0, light: 0 }, roster: [], party: [], life: {}, foes: {}, down: {}, lit: {}, got: {}, q: {}, plus: 0, fish: {}, creel: 0, charms: {}, worn: [], glow: 6, mats: {} });
const int = (v, a, b) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.floor(+v))) : a);
const flags = (v, ok) => { const o = {}; if (v && typeof v === 'object') for (const k of Object.keys(v).slice(0, 400)) if (/^[\w.]{1,32}$/.test(k) && (!ok || ok(k))) o[k] = int(v[k], 0, 1e6); return o; };
export const Wb = {
  blank,
  clean(v) {
    const o = blank(); if (!v || typeof v !== 'object' || Array.isArray(v)) return o;
    o.lv = int(v.lv, 1, MAX_LV); o.xp = int(v.xp, 0, need(o.lv)); o.oil = int(v.oil, 0, 9999); o.plus = int(v.plus, 0, 9);
    for (const k in CAP) o.up[k] = int((v.up || {})[k], 0, CAP[k]);
    const who = (a) => (Array.isArray(a) ? [...new Set(a.filter((id) => id !== 'me' && Object.prototype.hasOwnProperty.call(HEROES, id)))] : []);
    o.roster = who(v.roster); o.party = who(v.party).filter((id) => o.roster.includes(id)).slice(0, 2);
    o.life = flags(v.life, (k) => Object.prototype.hasOwnProperty.call(LIFE, k)); o.foes = flags(v.foes, (k) => Object.prototype.hasOwnProperty.call(FOES, k));
    for (const k of ['down', 'lit', 'got', 'q']) o[k] = flags(v[k]);
    o.fish = flags(v.fish, (k) => FISH_IDS.includes(k)); o.creel = int(v.creel, 0, 99); o.glow = int(v.glow ?? 6, 0, 6); o.mats = flags(v.mats, (k) => Object.keys(MATS).includes(k)); o.charms = flags(v.charms, (k) => Object.keys(CHARMS).includes(k)); o.worn = Array.isArray(v.worn) ? [...new Set(v.worn.filter((k) => typeof k === 'string' && o.charms[k]))].slice(0, 2) : [];
    return o;
  },
  get s() { return G.s.wb || (G.s.wb = blank()); },
  lit: (s, id) => !!(s && s.wb && s.wb.lit && s.wb.lit[id]),
  join(id) { const w = this.s; if (!w.roster.includes(id)) { w.roster.push(id); } if (!w.party.includes(id)) { if (w.party.length > 1) w.party.shift(); w.party.push(id); } },
  // Returns the number of levels gained.
  xp(n) { const w = this.s, a = w.lv; w.xp += n; while (w.lv < MAX_LV && w.xp >= need(w.lv)) { w.xp -= need(w.lv); w.lv++; } if (w.lv >= MAX_LV) w.xp = 0; return w.lv - a; },
};
