// Four seasons, six weather states, thunder/lightning and subtle seasonal world colouring.
import { FESTIVAL } from '../narrative/story_chapters.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { Settings } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';
import { G, clamp, hash } from '../core/context.js';

export const SEASONS = [
  { id: 'spring', n: 'Spring', sky: '#9fd4f0', tint: '#ffeaf0', ground: '#78b058', petal: '#f7b9cf', leaf: '#f2a7c0', grass: '#88c265', temp: 14, desc: 'Cherry blossom over the courtyard. Windy afternoons.' },
  { id: 'summer', n: 'Summer', sky: '#6bb8e8', tint: '#fff6db', ground: '#64a146', petal: '#fff2c0', leaf: '#4f9a56', grass: '#74b84c', temp: 23, desc: 'Long golden evenings. Warm rain on the harbour.' },
  { id: 'autumn', n: 'Autumn', sky: '#8bb4d8', tint: '#ffdcb0', ground: '#9b8b4e', petal: '#e89a4e', leaf: '#d97b3e', grass: '#b39a55', temp: 12, desc: 'Maple leaves on Lantern Street. Early fog.' },
  { id: 'winter', n: 'Winter', sky: '#a8c0d8', tint: '#dbe8ff', ground: '#b9c4c8', petal: '#ffffff', leaf: '#5b6e66', grass: '#92a5a0', temp: 3, desc: 'Salt on the steps, frost on the clock, snow over the piers.' },
];
export const WEATHER = {
  clear: { n: 'Clear', i: 'star', amb: '' }, petals: { n: 'Blossom wind', i: 'heart', amb: 'wind' }, rain: { n: 'Rain', i: 'water', amb: 'rain' },
  storm: { n: 'Thunderstorm', i: 'bolt', amb: 'rain+wind' }, fog: { n: 'Coastal fog', i: 'moon', amb: 'wind' }, snow: { n: 'Snowfall', i: 'star', amb: 'wind' },
};
const SCHEDULE = [
  { s: 0, w: ['clear', 'petals', 'petals', 'rain', 'fog', 'clear', 'clear', 'storm'] },
  { s: 1, w: ['clear', 'clear', 'rain', 'storm', 'clear', 'clear', 'fog', 'clear'] },
  { s: 2, w: ['clear', 'fog', 'fog', 'rain', 'storm', 'petals', 'clear', 'clear'] },
  { s: 3, w: ['clear', 'snow', 'snow', 'fog', 'snow', 'rain', 'clear', 'snow'] },
];
export const Weather = {
  lightning: 0, thunder: 0, flash: 0, wet: 0, ramp: 1, lastKey: null,
  // rain intensity 0..1 (storms are always heavy; some rainoltz slots are light)
  heavy() { const w = this.get(); return w === 'storm' || (w === 'rain' && hash(AsteriaTime.day, AsteriaTime.slot(), 7) > 0.45); },
  wetness() { return this.wet; },
  season() { return clamp(Settings.season === 'auto' ? AsteriaTime.season : +Settings.season || 0, 0, 3); },
  info() { return SEASONS[this.season()]; },
  // Forecast is deterministic for a given day + slot, and cached for the whole slot.
  get() {
    if (!G.s || G.mode !== 'play') return 'clear';
    if (G.s.f.main >= FESTIVAL[0] && G.s.f.main <= FESTIVAL[1]) return 'clear'; // the lantern festival is never rained on
    if (Settings.weather === 'off') return 'clear';
    const now = AsteriaTime.minuteIndex(), slot = AsteriaTime.slot();
    if (Settings.weather !== 'auto') { const k = Settings.weather; if (WEATHER[k]) return k; }
    if (AsteriaTime.weather && now < AsteriaTime.weatherUntil) return AsteriaTime.weather; // debug / story override
    return this.forecast(AsteriaTime.day, slot);
  },
  forecast(day, slot) { const S = this.season(), list = SCHEDULE[S].w; return list[Math.floor(hash(day, slot * 13 + S, 88) * list.length)]; },
  name(k = this.get()) { return k === 'petals' ? ['Blossom wind', 'Sea breeze', 'Falling leaves', 'Cold wind'][this.season()] : WEATHER[k].n; },
  // Temperature follows the season, the hour and the sky.
  temp() { const h = AsteriaTime.dayFloat(), w = this.get(); return Math.round(this.info().temp + Math.sin(((h - 9) / 24) * 6.283) * 4 - (w === 'storm' || w === 'rain' ? 3 : w === 'snow' ? 5 : w === 'fog' ? 2 : 0)); },
  look() { return `${this.season()}${this.snowy() ? 's' : ''}`; },
  set(id, hours = 6) { AsteriaTime.weather = WEATHER[id] ? id : null; AsteriaTime.weatherUntil = AsteriaTime.minuteIndex() + Math.round(hours * 60); AudioEngine.sfx('chime', 2); },
  // Called each frame with real dt; drives lightning, wetness and transitions.
  tick(dt, outdoor) {
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 3.2);
    if (this.thunder > 0) this.thunder = Math.max(0, this.thunder - dt);
    if (!G.s || G.mode !== 'play') return;
    const w = this.get();
    // smooth transitions: announce the change, then ramp particles in/out
    if (this.lastKey !== w) {
      const wasWet = this.lastKey === 'rain' || this.lastKey === 'storm', isWet = w === 'rain' || w === 'storm';
      if (this.lastKey !== null && G.Engine && G.Engine.inst) {
        if (!wasWet && isWet && G.s && G.s.map !== 'nl91') { G.UI.toast(w === 'storm' ? 'The sky darkens. A storm is coming.' : 'It starts to rain.', 'water'); AudioEngine.sfx('drip'); }
        if (wasWet && !isWet) G.UI.toast('The rain eases off. Puddles linger a while.', 'star');
      }
      this.lastKey = w; this.ramp = 0;
    }
    if (this.ramp < 1) this.ramp = Math.min(1, this.ramp + dt / 4);
    // ground wetness rises in rain, fades slowly afterwards (post-rain puddles)
    const target = w === 'storm' ? 1 : w === 'rain' ? 0.85 : 0;
    this.wet += (target - this.wet) * Math.min(1, dt * (target > this.wet ? 0.25 : 0.03));
    if (w === 'storm' && outdoor && Settings.weather !== 'off') {
      this.lightning -= dt; if (this.lightning <= 0) { this.lightning = 7 + Math.random() * 14; this.flash = 1; this.after = 0.3 + Math.random() * 1.6; AudioEngine.sfx('zap'); }
      if (this.after > 0 && (this.after -= dt) <= 0) { this.thunder = 3; AudioEngine.sfx('rumble'); }
    } else this.lightning = 4;
  },
  // Snow cover shown on outdoor ground tiles.
  snowy() { return this.season() === 3 && this.get() !== 'rain'; },
  ambientFor(outdoor) {
    if (!outdoor) return 'room';
    const w = this.get(); if (w === 'storm') return 'rain+wind'; if (w === 'rain') return 'rain'; if (w === 'fog' || w === 'snow' || w === 'petals') return 'wind'; return AsteriaTime.hours >= 20 || AsteriaTime.hours < 5 ? 'night' : 'wind';
  },
  // Weather icon for the HUD and the Phone clock.
  icon() { return WEATHER[this.get()] ? WEATHER[this.get()].i : 'star'; },
};
