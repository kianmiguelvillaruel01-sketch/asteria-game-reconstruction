import { clamp, DIR, G } from './context.js';
import { Store, K } from './save_manager.js';
import { mapDef, MAP_IDS } from '../world/map_data.js';
import { normLook } from '../world/art_characters.js';
import { FREE_TIME } from '../narrative/story_chapters.js';
import { Notebook } from '../campaign/evidence.js';

const object = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const number = (v, fallback, min, max) => Number.isFinite(+v) ? clamp(Math.floor(+v), min, max) : fallback;
const dict = (v) => object(v) ? v : {};

// Decode into a candidate first. A bad slot must not change the current map,
// overwrite a backup, or advance the global clock while it is being checked.
export function readStudent(v) {
  if (!object(v) || !object(v.f) || !Number.isInteger(v.f.main ?? 0) || (v.f.main || 0) < 0 || v.f.main > FREE_TIME || v.practice || v.campaign !== 'uncounted') {
    throw Error('Unrecognized story progress');
  }
  const defaults = G.Engine.blank('Ren', {});
  const s = { ...defaults, ...v, ver: defaults.ver, name: String(v.name || 'Ren').slice(0, 12), look: normLook(dict(v.look)),
    f: { ...defaults.f, ...v.f }, qh: { ...defaults.qh, ...dict(v.qh) },
    npcMem: v.npcMem || {}, pc: v.pc || null, sec: v.sec || {}, err: v.err || null, told: v.told || {} };
  for (const key of ['stats', 'bond', 'met', 'talk', 'key', 'books', 'npcMem', 'sec', 'told']) s[key] = dict(s[key]);
  if (!Array.isArray(s.look.acc)) s.look.acc = [];
  if (!Array.isArray(s.log)) s.log = [];
  if (s.pc && !object(s.pc)) s.pc = null;
  s.score = number(s.score, 0, 0, 1e10);
  s.qh.best = number(s.qh.best, 0, 0, 10000);
  const t = object(v.clock) ? v.clock : v;
  const day = number(t.day, 1, 1, 1e7);
  s.clock = { day, hours: number(t.hours, 7, 0, 23), minutes: number(t.minutes, 0, 0, 59),
    playtimeSeconds: number(t.playtimeSeconds, 0, 0, 1e10), season: number(t.season, Math.floor((day + 55) / 28) % 4, 0, 3),
    weather: typeof t.weather === 'string' ? t.weather : null, weatherUntil: +t.weatherUntil || 0 };
  const m = MAP_IDS.includes(v.map) && mapDef(v.map);
  if (!m || !Number.isInteger(v.x) || !Number.isInteger(v.y) || v.x < 0 || v.x >= m.w || v.y < 0 || v.y >= m.h) {
    s.map = 'hm2'; [s.x, s.y] = mapDef('hm2').spots.bed;
  }
  s.campaign = 'uncounted'; s.nb = Notebook.restore(v.nb);
  s.dir = Object.keys(DIR).includes(v.dir) ? v.dir : 'down';
  s.phone = { ...dict(v.phone || Store.get(K.phone)) };
  for (const key of ['read', 'replied', 'customMsgs', 'log', 'sent']) s.phone[key] = dict(s.phone[key]);
  for (const thread of Object.values(s.phone.log)) if (!Array.isArray(thread)) throw Error('Damaged chat history');
  for (const k of Object.keys(s.phone.sent)) s.phone.sent[k] = number(s.phone.sent[k], 0, 0, 10000);
  const eco = dict(v.eco || Store.get(K.eco));
  s.eco = { ...eco, items: dict(eco.items), gifts: dict(eco.gifts) };
  const puzzle = dict(v.puzzles || Store.get(K.puzzles));
  s.puzzles = { ...puzzle, solved: dict(puzzle.solved), shown: dict(puzzle.shown) };
  return s;
}