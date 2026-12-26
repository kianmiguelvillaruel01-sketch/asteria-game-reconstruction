// AsteriaTime — single source of truth for the in-game clock and Pokémon-style playtime.
export const SLOTS = ['Morning', 'Lunch / Club', 'After School', 'Evening / Curfew', 'Late Night'];
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const pad = (n) => String(n).padStart(2, '0');

export const AsteriaTime = {
  playtimeSeconds: 0,
  day: 1,
  hours: 7,
  minutes: 0,
  season: 2,        // 0 Spring · 1 Summer · 2 Autumn · 3 Winter
  weather: null,    // null = scheduled weather; or 'clear','rain','storm','snow','petals','fog'
  weatherUntil: 0,  // minute index until which a manual weather override lasts
  realSecondsPerGameMinute: 2.0,
  running: false,   // true while a save is loaded; playtime only counts then
  hidden: false,
  _acc: 0,
  _subs: [],
  _onDay: [],
  _onSlot: [],

  init() {
    document.addEventListener('visibilitychange', () => { this.hidden = document.hidden; });
  },
  onChange(fn) { this._subs.push(fn); },
  onDay(fn) { this._onDay.push(fn); },
  onSlot(fn) { this._onSlot.push(fn); },
  _emit(kind) {
    for (const f of this._subs) f(kind);
    if (kind === 'day') for (const f of this._onDay) f(this.day, this.season);
    if (kind === 'slot') for (const f of this._onSlot) f(this.slot());
  },
  minuteIndex() { return (this.day - 1) * 1440 + this.hours * 60 + this.minutes; },

  load(t = {}) {
    this.playtimeSeconds = +t.playtimeSeconds || 0;
    this.day = Math.max(1, +t.day || 1);
    this.hours = Number.isFinite(+t.hours) ? +t.hours % 24 : 7;
    this.minutes = Number.isFinite(+t.minutes) ? +t.minutes % 60 : 0;
    this.season = Number.isFinite(+t.season) ? +t.season % 4 : Math.floor((this.day + 55) / 28) % 4;
    this.weather = t.weather || null; this.weatherUntil = +t.weatherUntil || 0;
    this._acc = 0;
    this._emit('load');
  },
  dump() {
    return { playtimeSeconds: Math.floor(this.playtimeSeconds), day: this.day, hours: this.hours, minutes: this.minutes, season: this.season, weather: this.weather, weatherUntil: this.weatherUntil };
  },

  // dt = real seconds. worldActive = false inside menus, dialogue and minigames.
  tick(dt, worldActive) {
    if (this.hidden || !this.running) return;
    this.playtimeSeconds += dt;
    if (!worldActive) return;
    this._acc += dt;
    while (this._acc >= this.realSecondsPerGameMinute) {
      this._acc -= this.realSecondsPerGameMinute;
      this.advanceMinutes(1);
    }
  },
  advanceMinutes(n) {
    const slot = this.slot(), day = this.day;
    let m = this.hours * 60 + this.minutes + Math.round(n);
    while (m >= 1440) { m -= 1440; this.day++; }
    this.hours = Math.floor(m / 60);
    this.minutes = m % 60;
    if (this.day !== day) this._emit('day');
    if (this.slot() !== slot) this._emit('slot');
  },
  // Move forward to hh:mm (next day when that time has already passed).
  advanceTo(h, m = 0) {
    let d = h * 60 + m - (this.hours * 60 + this.minutes);
    if (d < 0) d += 1440;
    this.advanceMinutes(d);
  },
  sleepToMorning() {
    if (this.hours >= 5) this.advanceMinutes((24 - this.hours) * 60 - this.minutes);
    this.hours = 7; this.minutes = 0; this._acc = 0;
    this.season = Math.floor((this.day + 55) / 28) % 4; // term starts in autumn
    this._emit('slot');
  },

  slot(h = this.hours) { return h >= 5 && h < 12 ? 0 : h >= 12 && h < 15 ? 1 : h >= 15 && h < 18 ? 2 : h >= 18 && h < 21 ? 3 : 4; },
  slotName() { return SLOTS[this.slot()]; },
  isNight() { return this.hours >= 19 || this.hours < 5; },
  weekday() { return WEEK[(this.day - 1) % 7]; },
  clock() { return `${pad(this.hours)}:${pad(this.minutes)}`; },
  dayFloat() { return this.hours + (this.minutes + this._acc / this.realSecondsPerGameMinute) / 60; },
  format(sec = this.playtimeSeconds) { const m = Math.floor(sec / 60); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; },
};
