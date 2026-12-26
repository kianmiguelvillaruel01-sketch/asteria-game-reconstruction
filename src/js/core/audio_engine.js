// Synthesized audio: a step sequencer, ambience beds, and the offline voice print.
import { Settings } from './save_manager.js';
import cry from '../../assets/quiet_cry.wav';

const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const midi = (n) => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const QUAL = { '': [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10], sus: [0, 5, 7], dim: [0, 3, 6], add9: [0, 4, 7, 14], mb9: [0, 3, 7, 13] };
const chord = (c) => {
  const m = /^([A-G])(#|b)?(.*)$/.exec(c);
  const root = 36 + NOTE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return { root, iv: QUAL[m[3]] || QUAL[''] };
};

// Melodies: "note:length" in eighth notes, "." is a rest. Chords: one per bar of eight eighths.
export const ALBUM = {
  title: { name: 'Fog over Halden', bpm: 72, lead: 'box', style: 'arp', ch: 'D A Bm G D F#m G A', mel: 'f#5:2 a5:2 d6:3 c#6 a5:4 . e5 f#5 a5 b5:3 a5 f#5:2 d5:2 g5:3 f#5 e5:4 f#5:2 a5:2 d6:3 e6 c#6:4 a5:2 f#5:2 g5:2 b5:2 a5:2 g5:2 e5:6 .:2' },
  campus: { name: 'Morning at Asteria', bpm: 106, lead: 'pluck', style: 'comp', drum: 'soft', ch: 'Fmaj7 G Em7 Am7 Fmaj7 G C Cadd9', mel: 'a5:2 c6 a5 g5:2 e5:2 d5:2 g5:2 b5:3 a5 g5:2 e5 g5 b5:2 g5:2 a5:4 .:2 e5 g5 a5:2 c6 a5 g5:2 c6:2 d6:2 b5:2 g5:3 a5 g5:4 e5:2 d5 e5 c5:6 .:2' },
  town: { name: 'Lantern Street', bpm: 96, lead: 'reed', style: 'oom', ch: 'G Em C D G Bm C D', mel: 'd5 g5 b5:2 a5 g5 a5:2 b5:3 g5 e5:2 g5:2 e5 g5 c6:2 b5 a5 g5:2 f#5:3 e5 d5:4 d5 g5 b5:2 d6 b5 a5:2 f#5:3 a5 b5:2 d6:2 e6:2 d6 b5 c6:2 a5:2 b5:2 a5 g5 a5:4' },
  evening: { name: 'Lamp Light', bpm: 70, lead: 'ep', style: 'lofi', drum: 'lofi', ch: 'Dm7 G7 Cmaj7 Am7 Dm7 G7 Em7 A7', mel: 'f5:3 e5 d5:2 a4:2 b4:3 d5 g5:4 e5:3 d5 c5:2 g4:2 a4:4 .:4 f5:2 a5:2 g5 f5 e5:2 d5:3 e5 f5:4 g5:3 f#5 e5:2 b4:2 c#5:6 .:2' },
  night: { name: 'Thirteen Lamps', bpm: 60, lead: 'box', style: 'pad', ch: 'Am F C E Am F Dm E', mel: '.:2 e5:2 a5:4 c6:3 b5 a5:4 g5:2 e5:2 g5:4 g#5:6 .:2 a5:2 c6:2 e6:4 d6:3 c6 a5:4 f5:2 a5:2 d6:2 c6:2 b5:6 .:2' },
  cafe: { name: 'Starlight Brew', bpm: 118, lead: 'ep', style: 'bossa', drum: 'brush', ch: 'Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7', mel: 'e5:3 g5 b5:2 a5 g5 c6:3 b5 a5:2 e5:2 f5:3 a5 c6:2 b5 a5 b5:6 .:2 g5:2 b5 d6 b5:2 g5:2 a5:3 g5 e5:2 c#5:2 d5 f5 a5 c6 b5 a5 f5:2 g5:6 .:2' },
  festival: { name: 'A Name on Every Lantern', bpm: 112, lead: 'koto', style: 'comp', drum: 'taiko', ch: 'Am C G Am F C G Am', mel: 'a5 c6 d6 e6:2 d6 c6:2 g5:2 c6 d6 e6:4 d6:2 b5 d6 g6:2 d6:2 e6:6 .:2 a6:2 g6 e6 d6:2 c6:2 e6:2 d6 c6 g5:4 d6:2 e6 d6 b5:2 g5:2 a5:6 .:2' },
  manor: { name: 'Blackwood Waltz', bpm: 66, lead: 'bent', style: 'oom', ch: 'Em B Em Am C G B B', mel: 'b5:3 g5 e5:2 g5:2 f#5:3 d#5 b4:4 e5:2 f#5 g5 b5:2 e6:2 c6:3 b5 a5:4 g5:2 e5 g5 c6:2 b5:2 b5:3 a5 g5:4 f#5:2 a5 g5 f#5:2 d#5:2 b4:6 .:2' },
  quiet: { name: 'The Thirteenth Hour', bpm: 48, lead: 'far', style: 'drone', ch: 'Dmb9 Dmb9 Bbmb9 Amb9', mel: '.:4 a5:4 .:8 .:2 d#5:2 d5:4 .:4 g#5:4' },
  arcade: { name: 'Insert Token', bpm: 142, lead: 'sq', style: 'run', drum: 'chip', ch: 'Am F G Em Am F G E', mel: 'a5 . e5 a5 c6 b5 a5 e5 f5 . c5 f5 a5 g5 f5 c5 g5 . d5 g5 b5 a5 g5 d5 e5 g5 b5:2 e6:2 d6 b5 c6 . a5 c6 e6 d6 c6 a5 a5 . f5 a5 c6 b5 a5 f5 b5 . g5 b5 d6 c6 b5 g5 g#5 b5 e6:4 .:2' },
  hollow: { name: 'Something in the Corridor', bpm: 54, lead: 'glass', style: 'drone', ch: 'Dm Dm Bb F Dm Gm Bb A', mel: '.:4 d5:4 f5:4 e5:4 d5:6 .:4 a4:4 c5:6 .:4 g4:4 bb4:6 .:4 f5:4 e5:8 .:4' },
  cellar: { name: 'Under the Manor', bpm: 48, lead: 'bow', style: 'drone', ch: 'Em Em C D Em Bm', mel: '.:4 e4:4 g4:4 b4:4 e4:6 .:4 d4:4 g4:6 .:4 c4:4 e4:4 g4:8 .:4' },
  thirteen: { name: 'Thirteen Bells', bpm: 66, lead: 'box', style: 'oom', ch: 'Dm Gm Dm Am Dm Gm A Dm', mel: 'd5:2 a4:2 d5:4 f5:2 e5:2 d5:4 c5:2 a4:2 d5:4 bb4:2 a4:2 d5:6 .:2 f5:2 e5:2 d5:4 c5:2 bb4:2 a4:4 d5:2 f5:2 g5:4 a5:6 .:2' },
  lullaby: { name: 'Hollow Lullaby', bpm: 52, lead: 'whisper', style: 'drone', ch: 'Am Am F G Am F E7', mel: 'a4:3 c5:3 e5:3 c5:3 a4:3 g4:3 e4:3 g4:3 f4:6 .:4 e4:6 .:4 a4:3 c5:3 e5:6 .:4' },
  harbourlights: { name: 'Harbour Lights', bpm: 92, lead: 'koto', style: 'comp', ch: 'C G Am F C G F C', mel: 'e5:2 g5:2 c6:3 b5:2 a5:2 g5:4 e5:2 d5:2 e5:4 g5:2 a5:2 b5:2 c6:6 .:2 d6:2 c6:2 b5:2 a5:4 g5:2 e5:2 g5:4 c6:4 .:4' },
  bakery: { name: 'Morning Loaf', bpm: 122, lead: 'reed', style: 'bossa', ch: 'Cmaj7 Dm7 G7 Cmaj7 Fmaj7 G7 Cmaj7', mel: 'e5:2 g5:2 c6:3 d6:2 c6:2 g5:4 e5:2 f5:2 a5:3 g5:2 f5:2 e5:4 d5:2 e5:2 g5:2 c6:4 b5:2 a5:2 g5:4 e5:4 .:2' },
  chapelbell: { name: 'Chapel Bells', bpm: 68, lead: 'org', style: 'pad', ch: 'C G Am Em F G F C', mel: 'g5:4 e5:2 c5:2 d5:4 e5:4 g5:4 e5:4 d5:6 c5:4 .:4' },
  petals: { name: 'Petals and Rain', bpm: 104, lead: 'pluck', style: 'lofi', ch: 'Am7 Fmaj7 Cmaj7 G6 Am7 Fmaj7 E7 Am7', mel: 'a4:2 c5:2 e5:3 a5:2 g5:2 e5:4 f5:2 a5:2 c6:3 b5:2 g5:4 e5:2 d5:2 c5:4 d5:2 e5:2 g5:4 e5:6 .:2' },
  storm: { name: 'The Storm Over Halden', bpm: 96, lead: 'bow', style: 'oom', ch: 'Dm Dm F C Gm Dm A Dm', mel: 'd5:4 f5:4 a5:6 g5:4 f5:4 d5:6 a4:4 c5:4 e5:8 .:4' },
  arcade2: { name: 'Insert Token II', bpm: 152, lead: 'sq', style: 'run', ch: 'C F G C Am F G C', mel: 'g5 . e5 g5 c6 e5 g5 . d5 g5 c6 d5 g5 . e5 g5 d6 g5 e5 . f5 a5 c6 a5 f5 . g5 b5 d6 b5 g5 . c6 . e6 . g6 . e6 . c6:2' },
  chapel: { name: 'The Ward We Keep', bpm: 64, lead: 'org', style: 'pad', ch: 'C G Am F C Em F G', mel: 'g5:4 e5:2 c5:2 d5:4 b4:2 d5:2 e5:3 d5 c5:4 a4:2 c5:2 f5:4 e5:2 g5:2 c6:4 b5:4 g5:2 e5:2 a5:3 g5 f5:2 a5:2 g5:6 .:2' },
  marsh: { name: 'The Dry Way', bpm: 66, lead: 'far', style: 'pad', ch: 'Em C G D Em C Am B', mel: 'b4:3 e5 g5:4 e5:6 .:2 d5:3 g5 b5:4 a5:6 .:2 g5:2 b5:2 e6:4 c6:3 b5 g5:4 a5:2 c6:2 e5:4 d#5:6 .:2' },
  ridge: { name: 'Three Cairns', bpm: 84, lead: 'reed', style: 'pad', ch: 'D A Bm G D Em A D', mel: 'a5:4 d6:3 e6 c#6:4 a5:4 b5:3 a5 f#5:2 d5:2 g5:6 .:2 f#5:2 a5:2 d6:4 e6:3 d6 b5:4 c#6:2 e6:2 a5:4 d6:6 .:2' },
  cove: { name: 'Low Water', bpm: 88, lead: 'pluck', style: 'comp', drum: 'brush', ch: 'G D Em C G D C G', mel: 'b5:2 d6 b5 g5:2 a5 b5 a5:3 f#5 d5:4 g5:2 b5 g5 e5:2 f#5 g5 e5:6 .:2 d6:2 b5 d6 g6:2 e6 d6 a5:2 d6:2 f#6:4 e6:2 c6 e6 g5:2 c6 b5 g5:6 .:2' },
  between: { name: 'Standing Doors', bpm: 58, lead: 'glass', style: 'pad', ch: 'C Em F G Am F Dm G', mel: 'g5:4 .:2 e5:2 b5:6 .:2 a5:3 c6 f5:4 d6:6 .:2 c6:4 e6:4 a5:6 .:2 f5:2 a5:2 d6:4 b5:8' },
  glass: { name: 'They Wave First', bpm: 76, lead: 'box', style: 'arp', ch: 'E C#m A B E G#m A B', mel: 'g#5:2 b5 e6 g#6:3 f#6 e6:2 c#6:2 g#5:4 a5:2 c#6 e6 a6:2 g#6 e6 f#6:6 .:2 b5:2 e6:2 g#6:4 d#6:3 e6 b5:4 c#6 e6 a6:2 e6:2 c#6:2 d#6:4 b5:4' },
  battle: { name: 'Opening a Window', bpm: 132, lead: 'koto', style: 'run', drum: 'taiko', ch: 'Am F G Em Am F Dm E', mel: 'a5:2 e5 a5 c6:2 b5 a5 a5:2 f5 a5 c6:2 d6 c6 b5:2 g5 b5 d6:2 c6 b5 b5:3 g5 e5:4 e6:2 c6 a5 e6:2 d6 c6 a5:2 c6 d6 c6:2 a5:2 f5 a5 d6:2 f6:2 e6 d6 e6:3 d6 b5:2 g#5:2' },
  boss: { name: 'Within Tolerance', bpm: 148, lead: 'org', style: 'run', drum: 'taiko', ch: 'Dm Dm Bb A Dm Gm Bb A', mel: 'd5:2 d5 f5 a5:3 f5 d5:2 d5 f5 bb5:3 a5 d6:3 c6 bb5:2 f5:2 a5:4 c#6:2 e6:2 f6:3 e6 d6:2 a5:2 g5 bb5 d6:2 g6:2 f6 d6 f6:2 d6:2 bb5:2 d6:2 c#6:3 d6 e6:4' },
};

let ac = null, master, bgmBus, sfxBus, ambBus, verb, noiseBuf;
let voicePrint = null, decoding = false, contactBus;
let cur = null, timer = null, nextT = 0, evs = [], idx = 0, loopLen = 0, ambNodes = [], ambId = null;

function boot() {
  if (ac) return true;
  const C = window.AudioContext || window.webkitAudioContext;
  if (!C) return false;
  try { ac = new C(); } catch { return false; }
  master = ac.createGain(); master.gain.value = AudioEngine.inCinema ? 0 : 1;
  const comp = ac.createDynamicsCompressor();
  master.connect(comp); comp.connect(ac.destination);
  bgmBus = ac.createGain(); sfxBus = ac.createGain(); ambBus = ac.createGain();
  [bgmBus, sfxBus, ambBus].forEach((b) => b.connect(master));
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ir = ac.createBuffer(2, Math.floor(ac.sampleRate * 1.8), ac.sampleRate);
  for (let c = 0; c < 2; c++) { const x = ir.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3; }
  verb = ac.createConvolver(); verb.buffer = ir;
  const wet = ac.createGain(); wet.gain.value = 0.35; verb.connect(wet); wet.connect(bgmBus);
  AudioEngine.volumes();
  return true;
}
function env(g, t, a, peak, d, end = 0.0001) {
  if (![t, a, peak, d, end].every(Number.isFinite)) { try { g.gain.value = 0; } catch { /* ignore */ } return; }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(end, t + a + d);
}
function osc(type, f, t, stop, out, detune = 0) {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = detune;
  o.connect(out); o.start(t); o.stop(stop); return o;
}
function play(inst, m, t, len, vel) {
  if (![m, t, len, vel].every(Number.isFinite)) return;
  const f = hz(m), g = ac.createGain(); g.connect(bgmBus); g.connect(verb);
  const end = t + len + 1.4;
  switch (inst) {
    case 'box': case 'far': { env(g, t, 0.004, vel * (inst === 'far' ? 0.4 : 0.8), 1.3); osc('sine', f, t, end, g); const h = ac.createGain(); h.gain.value = 0.18; h.connect(g); osc('sine', f * 4, t, t + 0.4, h); break; }
    case 'bent': { env(g, t, 0.006, vel * 0.75, 1.5); const o = osc('sine', f, t, end, g, -8); o.detune.linearRampToValueAtTime(14, t + 1); osc('triangle', f * 2, t, t + 0.3, g, 9); break; }
    case 'pluck': env(g, t, 0.005, vel * 0.7, 0.4 + len * 0.3); osc('triangle', f, t, end, g); osc('sine', f * 2, t, t + 0.25, g); break;
    case 'koto': env(g, t, 0.003, vel * 0.55, 0.7); osc('sawtooth', f, t, t + 0.05, g); osc('triangle', f, t, end, g); break;
    case 'ep': { env(g, t, 0.01, vel * 0.7, 0.7 + len * 0.5); osc('sine', f, t, end, g); const h = ac.createGain(); env(h, t, 0.004, 0.25, 0.3); h.connect(g); osc('sine', f * 3, t, end, h); break; }
    case 'reed': { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.32, t + 0.05); g.gain.setValueAtTime(vel * 0.32, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.12); const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 2200; fl.connect(g); osc('square', f, t, end, fl, 5); osc('square', f, t, end, fl, -6); break; }
    case 'org': { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.4, t + 0.08); g.gain.setValueAtTime(vel * 0.4, t + len * 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.3); osc('sine', f, t, end, g); osc('sine', f * 2, t, end, g, 3); break; }
    case 'sq': { env(g, t, 0.003, vel * 0.22, 0.18); osc('square', f, t, t + 0.4, g); break; }
    case 'glass': { env(g, t, 0.02, vel * 0.34, 1.9); const o = osc('sine', f, t, end, g); o.frequency.setValueAtTime(f * 2.01, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.6); osc('sine', f * 4.02, t, t + 0.7, g); break; }
    case 'bow': { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.3, t + 0.9); g.gain.linearRampToValueAtTime(vel * 0.12, t + len + 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 1.4); const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(420, t); fl.frequency.linearRampToValueAtTime(1500, t + len * 0.8); fl.connect(g); osc('sawtooth', f, t, end, fl, 8); osc('sawtooth', f, t, end, fl, -9); break; }
    case 'choir': { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.26, t + 0.5); g.gain.linearRampToValueAtTime(0.0001, t + len + 1.1); osc('sawtooth', f, t, end, g, -11); osc('sawtooth', f, t, end, g, 12); osc('triangle', f * 0.5, t, end, g, 4); break; }
    case 'whisper': { const n = ac.createBufferSource(), fl = ac.createBiquadFilter(); n.buffer = noiseBuf; n.loop = true; fl.type = 'bandpass'; fl.frequency.setValueAtTime(1500, t); fl.frequency.linearRampToValueAtTime(900, t + len); fl.Q.value = 6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.2, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.6); n.connect(fl); fl.connect(g); n.start(t, Math.random()); n.stop(end); break; }
    case 'pad': { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel * 0.16, t + len * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + len + 0.6); const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 900; fl.connect(g); osc('sawtooth', f, t, end, fl, 6); osc('sawtooth', f, t, end, fl, -7); break; }
    case 'bass': env(g, t, 0.01, vel * 0.8, 0.35 + len * 0.4); osc('triangle', f, t, end, g); break;
    default: env(g, t, 0.01, vel * 0.5, 0.5); osc('sine', f, t, end, g);
  }
}
function drum(k, t, v) {
  if (k === 'k' || k === 't') { const g = ac.createGain(); env(g, t, 0.002, v * (k === 't' ? 1 : 0.8), k === 't' ? 0.35 : 0.16); g.connect(bgmBus); const o = osc('sine', k === 't' ? 95 : 120, t, t + 0.5, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); return; }
  const g = ac.createGain(), s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = noiseBuf; f.type = k === 's' ? 'bandpass' : 'highpass'; f.frequency.value = k === 's' ? 1700 : 7000;
  env(g, t, 0.002, v * (k === 's' ? 0.35 : 0.13), k === 's' ? 0.14 : 0.05); s.connect(f); f.connect(g); g.connect(bgmBus); s.start(t, Math.random()); s.stop(t + 0.3);
}
const DRUMS = { soft: 'k..h..h.', lofi: 'k.h.s.hk', brush: 'k.hhs.h.', taiko: 't..tt.h.', chip: 'k.h.s.h.' };

function compile(tr) {
  const out = [], bars = tr.ch.split(' ').map(chord), add = (b, i, m, l, v) => out.push({ b, i, m, l, v });
  bars.forEach((c, bi) => {
    const b = bi * 8, R = c.root, n = c.iv.map((x) => R + 12 + x), top = n.map((x) => x + 12);
    if (tr.style === 'arp') { add(b, 'bass', R, 8, 0.3); [0, 1, 2, 1, 3, 1, 2, 1].forEach((k, j) => add(b + j, 'pluck', k === 3 ? n[0] + 12 : n[k], 1, 0.26)); }
    else if (tr.style === 'pad') { add(b, 'bass', R, 8, 0.28); n.forEach((x) => add(b, 'pad', x, 8, 0.55)); add(b + 4, 'box', top[1], 2, 0.1); }
    else if (tr.style === 'drone') { add(b, 'pad', R - 12, 8, 1); add(b, 'pad', R + c.iv[2], 8, 0.55); add(b + 4, 'pad', R + 12 + c.iv[3], 4, 0.4); add(b, 'bass', R - 12, 2, 0.35); add(b + 1, 'bass', R - 12, 1, 0.22); }
    else if (tr.style === 'oom') { add(b, 'bass', R, 2, 0.34); add(b + 4, 'bass', R + 7, 2, 0.28); [2, 3, 6].forEach((j) => n.forEach((x) => add(b + j, 'pluck', x, 1, 0.13))); }
    else if (tr.style === 'comp') { [0, 3, 4, 6].forEach((j) => add(b + j, 'bass', j === 4 ? R + 7 : R, 1, 0.3)); [0, 3, 6].forEach((j) => n.forEach((x) => add(b + j, 'ep', x, 1.5, 0.12))); }
    else if (tr.style === 'lofi') { add(b, 'bass', R, 3, 0.36); add(b + 5, 'bass', R, 2, 0.26); [0, 3].forEach((j) => n.forEach((x) => add(b + j, 'ep', x, 3, 0.15))); }
    else if (tr.style === 'bossa') { [0, 3, 4, 7].forEach((j) => add(b + j, 'bass', j > 3 ? R + 7 : R, 1, 0.3)); [1, 3, 6].forEach((j) => n.forEach((x) => add(b + j, 'ep', x, 1, 0.13))); }
    else if (tr.style === 'run') { for (let j = 0; j < 8; j++) add(b + j, 'bass', j % 2 ? R + 12 : R, 0.5, 0.26); [0, 3, 6].forEach((j) => add(b + j, 'sq', top[(j / 3) % 3], 1, 0.5)); }
    if (tr.drum) [...DRUMS[tr.drum]].forEach((k, j) => { if (k !== '.') out.push({ b: b + j, d: k, v: 0.4 }); });
  });
  let p = 0;
  for (const tok of tr.mel.split(' ')) { const [n, l] = tok.split(':'), L = +(l || 1); if (n !== '.') add(p, tr.lead, midi(n), L, 0.42); p += L; }
  out.sort((x, y) => x.b - y.b);
  return { out, len: Math.max(bars.length * 8, p) };
}
function pump() {
  if (!ac || !cur) return;
  const e8 = 30 / ALBUM[cur].bpm;
  let guard = 0;
  while (guard++ < 400) {
    if (idx >= evs.length) { idx = 0; nextT += loopLen * e8; }
    const e = evs[idx], t = nextT + e.b * e8;
    if (t > ac.currentTime + 0.35) break;
    idx++;
    if (t < ac.currentTime - 0.1) continue;
    const at = Math.max(t, ac.currentTime);
    if (e.d) drum(e.d, at, e.v); else play(e.i, e.m, at, e.l * e8, e.v);
  }
}

// --- SFX -------------------------------------------------------------------------------------
function tone(f, d, type = 'sine', v = 0.3, to = 0, at = 0) {
  if (![f, d, v, to, at].every(Number.isFinite)) return;
  const t = ac.currentTime + at, g = ac.createGain(); env(g, t, 0.004, v, d); g.connect(sfxBus);
  const o = osc(type, f, t, t + d + 0.1, g); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
}
function hiss(d, v = 0.3, f = 1000, type = 'bandpass', at = 0, to = 0) {
  const t = ac.currentTime + at, g = ac.createGain(), s = ac.createBufferSource(), fl = ac.createBiquadFilter();
  s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
  env(g, t, 0.006, v, d); s.connect(fl); fl.connect(g); g.connect(sfxBus); s.start(t, Math.random()); s.stop(t + d + 0.1);
}
const arp = (ns, step, type, v, d = 0.25) => ns.forEach((n, i) => tone(hz(n), d, type, v, 0, i * step));
const SFX = {
  cursor: () => tone(880, 0.05, 'square', 0.06), ok: () => { tone(740, 0.07, 'square', 0.08); tone(1110, 0.1, 'square', 0.08, 0, 0.05); },
  cancel: () => { tone(620, 0.07, 'square', 0.08); tone(410, 0.1, 'square', 0.08, 0, 0.05); }, buzzer: () => { tone(140, 0.2, 'square', 0.12); tone(148, 0.2, 'sawtooth', 0.08); },
  text: () => tone(520 + Math.random() * 60, 0.022, 'triangle', 0.05), step: () => hiss(0.05, 0.06, 500 + Math.random() * 300), wade: () => hiss(0.12, 0.07, 900, 'bandpass', 0, 400),
  door: () => { hiss(0.12, 0.2, 400); tone(160, 0.12, 'triangle', 0.2, 90); hiss(0.1, 0.16, 260, 'lowpass', 0.14); }, stairs: () => [0, 0.11, 0.22, 0.33].forEach((t) => hiss(0.05, 0.16, 520, 'bandpass', t)),
  coin: () => { tone(1320, 0.07, 'square', 0.09); tone(1760, 0.22, 'square', 0.09, 0, 0.07); }, item: () => arp([72, 76, 79, 84], 0.07, 'triangle', 0.22), quest: () => arp([67, 72, 74, 79], 0.1, 'triangle', 0.2, 0.4),
  level: () => arp([60, 64, 67, 72, 76, 79, 84], 0.075, 'square', 0.09, 0.3), chapter: () => { arp([62, 66, 69, 74], 0.14, 'triangle', 0.24, 0.9); arp([50, 57], 0.28, 'sine', 0.3, 1.2); },
  save: () => arp([79, 84, 91], 0.08, 'sine', 0.2), msg: () => { tone(988, 0.1, 'sine', 0.18); tone(1319, 0.18, 'sine', 0.18, 0, 0.09); }, type: () => tone(1500, 0.02, 'square', 0.03),
  bell: () => { [1, 2.76, 5.4].forEach((r, i) => tone(392 * r, 2.4 / (i + 1), 'sine', 0.26 / (i + 1))); }, chime: (n = 0) => { const f = [523, 659, 784, 1047, 880, 587][n % 6]; tone(f, 1.1, 'sine', 0.26); tone(f * 2.76, 0.4, 'sine', 0.07); },
  tick: () => hiss(0.02, 0.1, 3000), click: () => { hiss(0.02, 0.2, 2200); tone(300, 0.04, 'square', 0.05); }, unlock: () => { hiss(0.04, 0.24, 1800); tone(240, 0.09, 'square', 0.1, 120, 0.08); arp([72, 79], 0.1, 'triangle', 0.18); },
  light: () => { hiss(0.25, 0.12, 700, 'bandpass', 0, 2600); arp([74, 81], 0.08, 'sine', 0.2, 0.6); }, ward: () => { arp([72, 76, 79, 84, 88], 0.045, 'sine', 0.22, 0.8); hiss(0.6, 0.14, 1200, 'highpass', 0, 6000); },
  heart: () => { tone(58, 0.13, 'sine', 0.6, 38); tone(52, 0.16, 'sine', 0.45, 34, 0.2); }, breath: () => hiss(0.7, 0.09, 500, 'bandpass', 0, 900), whisper: () => { for (let i = 0; i < 5; i++) hiss(0.09, 0.07, 2000 + Math.random() * 2500, 'bandpass', i * 0.11); },
  alert: () => { tone(300, 0.35, 'sawtooth', 0.14, 620); tone(317, 0.35, 'sawtooth', 0.12, 655); },
  drip: () => { tone(1500, 0.09, 'sine', 0.12, 700); },
  chain: () => { hiss(0.35, 0.16, 3400, 'bandpass'); tone(420, 0.3, 'triangle', 0.1, 260); },
  glasshit: () => { tone(1760, 0.5, 'sine', 0.16); tone(2637, 0.3, 'sine', 0.07); },
  hide: () => { hiss(0.12, 0.2, 320, 'lowpass'); tone(110, 0.1, 'triangle', 0.2, 70); },
  horn: ({ kind, anger } = {}) => {
    const base = ({ bus: 185, van: 293, pickup: 247, sedan: 370, hatch: 415, taxi: 466, scooter: 622 })[kind] || 392;
    const honk = (d, at) => {
      tone(base, d, 'square', .054, 0, at);
      tone(base * 1.25, d, 'triangle', .09, 0, at);
    };
    honk(.14, 0);
    if (anger || kind === 'taxi') honk(anger === 2 ? .37 : .16, .22);
  },
  shout: (pitch) => {
    // Short, pitched syllables on old WebViews that have no local speech engine.
    for (const [offset, k, duration] of [[.1, 1, .1], [.22, 1.2, .09], [.34, 1.06, .15], [.52, 1.34, .23]]) {
      const f = 190 * pitch * k;
      tone(f, duration, 'sawtooth', .043, f * .73, offset);
      tone(f * 2.7, duration, 'triangle', .032, f * 2, offset);
    }
  },
  skid: () => { hiss(0.32, 0.16, 2600, 'bandpass', 0, 1200); tone(900, 0.26, 'sawtooth', 0.03, 620); },
  meow: () => { tone(620, 0.12, 'triangle', 0.16, 900); tone(880, 0.26, 'triangle', 0.15, 520, 0.12); },
  purr: () => { for (let i = 0; i < 12; i++) hiss(0.05, 0.12, 120, 'lowpass', i * 0.07); },
  flap: () => { for (let i = 0; i < 6; i++) hiss(0.04, 0.08, 1400, 'bandpass', i * 0.07); },
  bark: () => { tone(420, 0.09, 'square', 0.1, 240); tone(460, 0.1, 'square', 0.1, 250, 0.17); },
  secret: () => arp([67, 71, 74, 78, 81, 86], 0.09, 'triangle', 0.2, 0.5),
  walkbeep: () => tone(1180, 0.05, 'square', 0.035),
  rumble: () => { hiss(2.6, 0.45, 95, 'lowpass'); tone(42, 2.2, 'sine', 0.35, 28); },
  bus: () => { tone(70, 1.6, 'sawtooth', 0.14, 110); hiss(0.5, 0.16, 900, 'highpass', 1.3, 3000); }, train: () => [0, 0.16, 0.7, 0.86, 1.4, 1.56].forEach((t) => hiss(0.07, 0.2, 240, 'lowpass', t)),
  bike: () => { tone(1900, 0.16, 'sine', 0.12); tone(1900, 0.24, 'sine', 0.12, 0, 0.13); }, shutter: () => { hiss(0.03, 0.3, 3200); hiss(0.05, 0.22, 1700, 'bandpass', 0.07); }, sip: () => hiss(0.3, 0.1, 1200, 'bandpass', 0, 3000), eat: () => [0, 0.12, 0.24].forEach((t) => hiss(0.05, 0.16, 900, 'bandpass', t)),
  hit: () => { tone(200, 0.14, 'square', 0.16, 70); hiss(0.1, 0.2, 700); }, pop: () => tone(420, 0.08, 'sine', 0.24, 900), good: () => arp([76, 83], 0.06, 'square', 0.08, 0.14), bad: () => tone(180, 0.25, 'sawtooth', 0.12, 90), zap: () => tone(900, 0.12, 'sawtooth', 0.09, 200), page: () => hiss(0.14, 0.14, 2600, 'highpass', 0, 1400), over: () => arp([67, 64, 60, 55], 0.16, 'triangle', 0.22, 0.4),
};

// --- Ambience beds ----------------------------------------------------------------------------
function bed(freq, q, vol, type, lfo, depth) {
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(ambBus); s.start();
  const o = ac.createOscillator(), d = ac.createGain(); o.frequency.value = lfo; d.gain.value = depth; o.connect(d); d.connect(g.gain); o.start();
  ambNodes.push(s, o, g);
}
const AMB = {
  wind: () => bed(420, 0.6, 0.05, 'bandpass', 0.09, 0.03), sea: () => { bed(500, 0.4, 0.09, 'lowpass', 0.11, 0.06); bed(2200, 0.5, 0.015, 'bandpass', 0.07, 0.012); },
  rain: () => { bed(5200, 0.3, 0.07, 'highpass', 0.05, 0.01); bed(900, 0.4, 0.05, 'bandpass', 0.1, 0.01); }, water: () => bed(1300, 0.8, 0.06, 'bandpass', 0.7, 0.02), room: () => bed(180, 0.5, 0.05, 'lowpass', 0.05, 0.01),
  night: () => { bed(4300, 14, 0.05, 'bandpass', 5.5, 0.05); bed(300, 0.5, 0.03, 'lowpass', 0.07, 0.02); }, dread: () => { bed(90, 1, 0.24, 'lowpass', 0.13, 0.12); bed(1100, 9, 0.02, 'bandpass', 0.05, 0.02); },
  roof: () => bed(2600, 0.4, 0.035, 'highpass', 0.08, 0.008), street: () => { bed(240, 0.7, 0.035, 'lowpass', 0.07, 0.02); bed(1100, 1.2, 0.012, 'bandpass', 0.13, 0.008); },
  murmur: () => bed(700, 0.8, 0.02, 'bandpass', 0.21, 0.012), classhum: () => { bed(300, 0.6, 0.02, 'bandpass', 0.11, 0.01); bed(90, 0.8, 0.02, 'lowpass', 0.06, 0.01); },
  fan: () => bed(500, 0.5, 0.02, 'bandpass', 0.4, 0.01), hum: () => bed(120, 2, 0.03, 'lowpass', 0.02, 0.005),
};

export const AudioEngine = {
  now: () => cur,
  cinema(on) {
    this.inCinema = on;
    if (master) master.gain.setTargetAtTime(on ? 0 : 1, ac.currentTime, .032);
  },
  unlock() { if (!boot()) return; if (ac.state === 'suspended') ac.resume(); if (this._want && cur !== this._want) this.bgm(this._want); if (this._amb !== ambId) this.ambient(this._amb); },
  volumes() {
    if (Settings.mute || !Settings.sfx || !Settings.driverVoices) this.stopDriver();
    if (!ac) return;
    const m = Settings.mute ? 0 : 1, t = ac.currentTime, duck = contactBus ? .18 : 1;
    bgmBus.gain.setTargetAtTime(Settings.bgm * 0.8 * m * duck, t, 0.05); ambBus.gain.setTargetAtTime((Settings.amb ?? 0.8) * m * duck, t, 0.1); sfxBus.gain.setTargetAtTime(Settings.sfx * m, t, 0.02);
  },
  // The WAV was synthesized for this game. Decode it before an encounter, not on contact.
  prepareCry() {
    if (!ac || decoding || voicePrint) return;
    decoding = true;
    const fail = () => { decoding = false; };
    const decode = (b) => {
      const promise = ac.decodeAudioData(b, (buf) => { voicePrint = buf; decoding = false; }, fail);
      if (promise) promise.catch(fail);
    };
    try {
      if (cry.startsWith('data:')) {
        const data = atob(cry.slice(cry.indexOf(',') + 1)), bytes = new Uint8Array(data.length);
        for (let i = 0; i < data.length; i++) bytes[i] = data.charCodeAt(i);
        decode(bytes.buffer);
      } else fetch(cry).then((r) => r.arrayBuffer()).then(decode).catch(fail);
    } catch { fail(); }
  },
  contact(kind) {
    if (!ac || ac.state !== 'running' || Settings.mute || !Settings.sfx || !Settings.scream) return;
    this.endContact();
    const t = ac.currentTime, bus = contactBus = ac.createGain();
    bus.gain.value = Math.min(1, Settings.scream); bus.connect(sfxBus); this.volumes();
    const rate = ({ warden: .74, listener: .88, hollow: 1, mirror: 1.17 })[kind] || 1;
    const source = (buffer, speed, level, delay) => {
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buffer;
      s.playbackRate.value = speed; g.gain.value = level; s.connect(g); g.connect(bus);
      s.start(t + delay); s.stop(t + 1.54);
    };
    if (voicePrint) {
      source(voicePrint, rate, .76, 0); source(voicePrint, rate * .73, .27, .087);
      if (kind === 'listener') source(voicePrint, 1.14, .23, .28);
      if (kind === 'mirror') source(voicePrint, .91, .25, .21);
    } else {
      // Old WebViews can reject decodeAudioData. Keep the fallback on the same gain bus.
      const voice = ac.createGain(); voice.gain.value = .062; voice.connect(bus);
      source(noiseBuf, rate, .115, 0);
      for (const f of [253, 472, 529, 760]) {
        const o = osc('sawtooth', f * rate, t, t + .91, voice);
        o.frequency.exponentialRampToValueAtTime(f * rate * .42, t + .85);
      }
    }
    if (kind === 'warden') {
      const bell = ac.createGain(); bell.connect(bus); env(bell, t, .012, .13, 1.21);
      for (const f of [155, 421, 833]) osc('sine', f, t, t + 1.3, bell);
    }
    bus.gain.setTargetAtTime(0, t + 1.02, .13);
  },
  endContact() {
    if (!contactBus) return;
    const bus = contactBus; contactBus = null;
    bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(0, ac.currentTime, .012);
    setTimeout(() => bus.disconnect(), 110); this.volumes();
  },
  // Location-aware ambience: base bed plus shelter, street, crowd and machine layers.
  scene(map, o = {}) {
    if (!map) return this.ambient('');
    const parts = [];
    if (map.outdoor) {
      const w = o.weather || '';
      parts.push(w === 'storm' ? 'rain+wind' : w === 'rain' ? 'rain' : map.amb);
      if (map.road && (o.hour < 6 || o.hour >= 7)) parts.push('street');
      if (w === 'storm' || w === 'rain') parts.push('wind');
    } else {
      parts.push(map.amb || 'room');
      if (o.raining) parts.push('roof'); // rain heard through the roof, quieter than outside
      if (/^(hal|h1)$/.test(map.id) && o.slot === 0) parts.push('murmur');
      if (/^c\d/.test(map.id) && o.slot === 0) parts.push('classhum');
      if (/^(mrt|ksk)$/.test(map.id)) parts.push('fan');
    }
    if (o.computer) parts.push('hum');
    this.ambient([...new Set(parts.join('+').split('+').filter(Boolean))].join('+'));
  },
  bgm(id) {
    this._want = id;
    if (!ac || ac.state !== 'running' && ac.state !== 'suspended' || cur === id) return;
    clearInterval(timer); cur = id;
    if (!id) return;
    const c = compile(ALBUM[id]); evs = c.out; loopLen = c.len; idx = 0; nextT = ac.currentTime + 0.25;
    timer = setInterval(pump, 90); pump();
  },
  ambient(id) {
    this._amb = id;
    if (!ac || ambId === id) return;
    ambId = id;
    ambNodes.forEach((n) => { try { n.stop ? n.stop() : n.disconnect(); } catch { /* already stopped */ } }); ambNodes = [];
    (id || '').split('+').forEach((k) => AMB[k] && AMB[k]());
  },
  sfx(id, arg) { if (ac && ac.state === 'running' && !Settings.mute && SFX[id]) { try { SFX[id](arg); } catch { /* audio is never allowed to break play */ } } },
  driver(c) {
    if (!Settings.driverVoices || Settings.mute || !Settings.sfx || this.speaker || !ac || ac.state !== 'running') return;
    const pitch = ({ bus: .76, pickup: .82, van: .94, taxi: 1.08, hatch: 1.16, scooter: 1.24 })[c.kind] || 1;
    const fallback = () => { if (c.anger === 2) this.sfx('shout', pitch); };
    try {
      // Never ask a cloud voice to read dialogue. Do not queue stale lines behind a speaking driver.
      const synth = window.speechSynthesis;
      if (!synth || !window.SpeechSynthesisUtterance) return fallback();
      if (synth.speaking || synth.pending) return;
      const voices = synth.getVoices().filter((v) => v.localService && /^en(-|_|$)/i.test(v.lang));
      if (!voices.length) return fallback();
      const line = new SpeechSynthesisUtterance(c.anger === 2 ? c.say.toLowerCase() : c.say);
      line.voice = voices[c.seed % voices.length]; line.lang = line.voice.lang;
      line.pitch = pitch + c.anger * .07; line.rate = 1.05 + c.anger * .12; line.volume = Math.min(1, Settings.sfx * (.52 + c.anger * .18));
      this.speaker = c;
      line.onend = () => { if (this.speaker === c) this.speaker = null; };
      line.onerror = () => { if (this.speaker === c) { this.speaker = null; fallback(); } };
      synth.speak(line);
    } catch { this.speaker = null; fallback(); }
  },
  stopDriver(c) {
    if (!this.speaker || (c && this.speaker !== c)) return;
    this.speaker = null;
    try { window.speechSynthesis.cancel(); } catch { /* unavailable after the WebView closes */ }
  },
  suspend(on) { if (on) this.stopDriver(); if (ac) on ? ac.suspend() : ac.resume(); },
};
