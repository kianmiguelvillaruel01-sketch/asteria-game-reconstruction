// Fishing: wait, strike, then keep the fish in the band. Works with a key, a pad or a thumb.
import { G, clamp, esc } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Input } from '../core/input_controller.js';
import { UI, el } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { Weather } from '../world/weather.js';
import { Score } from '../gameplay/score_levels.js';
import { Wb } from './state.js';

const night = () => { const h = AsteriaTime.hours; return h >= 19 || h < 5; }, wet = () => ['rain', 'storm', 'fog'].includes(Weather.get());
// at: where, w: when it will bite, h: how hard it pulls, r: how often
export const FISH = {
  herring: { n: 'Halden Herring', at: ['hrb'], h: 0.25, r: 5, d: 'There is a song about it. The song is longer than the fish.' },
  mackerel: { n: 'Mackerel', at: ['hrb'], w: () => !night(), h: 0.45, r: 3, d: 'Always looks as if it has just heard something shocking.' },
  flounder: { n: 'Flounder', at: ['slt', 'flat', 'hrb'], h: 0.35, r: 3, d: 'Both of its eyes are on the same side. It says that it has seen enough of the other one.' },
  trout: { n: 'Brown Trout', at: ['riv', 'wood', 'fall'], h: 0.4, r: 4, d: 'It has been in this river longer than the park has.' },
  pike: { n: 'Old Pike', at: ['riv'], w: wet, h: 0.8, r: 2, d: 'Emre says that it ate a duck once. Emre says a great many things.' },
  eel: { n: 'Marsh Eel', at: ['slt', 'flat', 'riv'], w: night, h: 0.65, r: 3, d: 'It is all one piece, and it does not agree to any of this.' },
  lanternfish: { n: 'Lanternfish', at: ['hrb'], w: night, h: 0.6, r: 2, d: 'It comes up at night to look at the harbour lamps. It thinks that they are its cousins.' },
  blindfish: { n: 'Cave Whitefish', at: ['cave'], h: 0.5, r: 4, d: 'It has no eyes. It turned to look at you anyway.' },
  moonfish: { n: 'Fog Bream', at: ['flat'], w: wet, h: 0.75, r: 1, d: 'You can very nearly see through it. When you look again you are holding only water, and then a fish.' },
  boot: { n: 'A Boot', at: ['hrb', 'riv', 'slt', 'flat', 'wood'], h: 0.05, r: 1, d: 'Left foot. Size nine. Piet has the right one on his mantelpiece. He has been *waiting* for this.' },
};
export const FISH_IDS = Object.keys(FISH);
const choose = (map) => { const L = FISH_IDS.filter((k) => FISH[k].at.includes(map) && (!FISH[k].w || FISH[k].w())); let n = Math.random() * L.reduce((a, k) => a + FISH[k].r, 0); for (const k of L) { n -= FISH[k].r; if (n <= 0) return k; } return L[0]; };
export const Fishing = {
  can: () => !!(G.s && G.s.wb && G.s.wb.got.rod) && FISH_IDS.some((k) => FISH[k].at.includes(G.Engine.inst.id)),
  start(force) {
    const E = G.Engine, k = force || choose(E.inst.id), f = FISH[k]; E.busy = true;
    return new Promise((res) => {
      let st = 'wait', t = 0, bite = 1.4 + Math.random() * 3.2, pos = 30, v = 0, fish = 45, ft = 45, prog = 34, held = false, over = false;
      const n = el('<div class="scene fishing"><div class="win"><p role="status"></p><div class="fbar"><i class="band"></i><u></u></div><div class="g xp"><i></i></div><button class="sel btn pull" data-sfx="none">Hold to reel</button><button class="sel btn small stop">Stop</button></div></div>'), q = (c) => n.querySelector(c), say = (x) => { q('p').innerHTML = x; }; say('The line goes out. The water thinks about it.'); AudioEngine.sfx('wade');
      const end = (r) => { if (over) return; over = true; UI.close(ov); E.busy = false; res(r); };
      const got = () => { st = 'done'; const w = Wb.s, first = !w.fish[k]; w.fish[k] = (w.fish[k] || 0) + 1; if (k !== 'boot') w.creel = Math.min(99, (w.creel || 0) + 1); AsteriaTime.advanceMinutes(12); Score.add(first ? 50 : 12, 'Catch'); AudioEngine.sfx(first ? 'secret' : 'item'); say(`<b>${f.n}!</b>${first ? ' <em>New</em>' : ''}<br>${esc(f.d).replace(/\*(.+?)\*/g, '<em>$1</em>')}`); q('.fbar').hidden = true; q('.g').hidden = true; q('.stop').hidden = true; q('.pull').textContent = 'Put it in the bucket'; UI.focus(q('.pull'), true); if (Object.keys(w.fish).length >= 6 && !w.charms.stone) { w.charms.stone = 1; UI.toast('<b>Charm</b> · The Otter\'s Stone. It was at the bottom of the bucket.', 'star', 4600); } };
      const strike = () => { if (st === 'wait') { say('Too soon. You wind in, and let it out again.'); t = 0; bite = 1.2 + Math.random() * 2.6; AudioEngine.sfx('cancel'); } else if (st === 'bite') { st = 'reel'; n.classList.add('on'); say('Keep the light on the fish.'); AudioEngine.sfx('good'); } else if (st === 'done' || st === 'lost') end(st === 'done' ? k : null); };
      const ov = UI.open({ el: n, name: 'fish', noMenu: true, onBack: () => end(null), onAct: (a) => { if (a === 'a') { strike(); return true; } return false; }, onClose: () => { if (!over) { over = true; E.busy = false; res(null); } },
        onFrame: (dt) => { t += dt; if (st === 'wait' && t > bite) { st = 'bite'; t = 0; say('<b class="now">Now!</b>'); AudioEngine.sfx('alert'); } if (st === 'bite' && t > 1.15) { st = 'lost'; say('It has gone. It left a very small ripple, by way of apology.'); q('.pull').textContent = 'Reel in'; }
          if (st !== 'reel') return; const up = held || Input.down('a'); v += (up ? 150 : -120) * dt; v = clamp(v, -70, 70); pos += v * dt; if (pos < 0 || pos > 74) { pos = clamp(pos, 0, 74); v = 0; } if (Math.abs(ft - fish) < 2) ft = Math.random() * 92; fish += clamp(ft - fish, -1, 1) * (16 + f.h * 46) * dt; const on = fish > pos - 1 && fish < pos + 27; prog = clamp(prog + (on ? 24 - f.h * 5 : -11 - f.h * 9) * dt, 0, 100);
          q('.band').style.left = `${pos}%`; q('.fbar u').style.left = `${fish}%`; q('.band').classList.toggle('hit', on); q('.g i').style.width = `${prog}%`; if (prog >= 100) got(); else if (prog <= 0) { st = 'lost'; say('It was only visiting.'); AudioEngine.sfx('bad'); q('.pull').textContent = 'Reel in'; } } });
      const b = q('.pull'); b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (st === 'reel') held = true; else strike(); }); for (const x of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(x, () => { held = false; }); b.onclick = () => {}; q('.stop').onclick = () => end(null);
      this.test = { got, state: () => st };
    });
  },
};
export { ic };
