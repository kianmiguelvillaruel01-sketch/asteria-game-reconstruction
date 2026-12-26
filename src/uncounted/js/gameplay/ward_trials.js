// Nothing is fought here. You notice, stand, repeat and breathe until the quiet has nothing left to say.
import { G, clamp, esc } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';
import { UI, el } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { sheetFor, entitySheet, drawSheet } from '../world/art_characters.js';
import { halo, sparkle } from './arcade_art.js';
import classroom from '../../../assets/cg_classroom.jpg';
import laundry from '../../../assets/cg_bluebell.jpg';
import archive from '../../../assets/wb_gate.jpg';
import negative from '../../../assets/cg_negative.jpg';

const ROOMS = [
  { name: 'Class 2-B', bg: classroom, foe: 'Hollow', kind: 'hollow', fog: 16, hits: [2, 6, 1, 3, 0], music: 'thirteen' },
  { name: 'Bluebell Laundry', bg: laundry, foe: 'Listener', kind: 'listener', fog: 24, hits: [3, 0, 7, 2, 1, 6], music: 'lullaby' },
  { name: 'The Flood Gate', bg: archive, foe: 'Bell Warden', kind: 'warden', fog: 34, hits: [3, 7, 2, 0, 5, 2, 8, 3], music: 'hollow' },
  { name: 'The other negative', bg: negative, foe: 'Pale One', kind: 'mirror', fog: 38, hits: [1, 6, 0, 2, 7, 1, 0, 6], music: 'lullaby' },
];
const SPELLS = [
  ['spark', 'Notice', 'lantern', 'Clear 3 fog', '+1 light', 'light'],
  ['ward', 'Stand', 'charm', 'Block this turn', '+1 light', 'ward'],
  ['echo', 'Repeat', 'bell', 'Clear 8 fog', 'Costs 2 light', 'chime'],
  ['mend', 'Breathe', 'heart', 'Heal 6 resolve', 'Costs 1 light', 'good'],
];
const incoming = (s) => s.room.hits[s.turn % s.room.hits.length];
const allowed = (s, id) => id === 'echo' ? s.light >= 2 : id !== 'mend' || (s.light > 0 && s.hp < s.max);

function fresh(room, assisted) {
  const max = (Settings.ghostFreq === 'relaxed' ? 17 : 12) + (assisted ? 6 : 0);
  return { room, hp: max, max, light: 1, fog: room.fog, turn: 0, fx: null, log: 'Clear the fog before you run out of resolve. Stand your ground against heavy hits.' };
}

function cast(s, id) {
  const hit = incoming(s);
  let cleared = 0;
  if (id === 'spark') { cleared = 3; s.light++; }
  if (id === 'ward') { cleared = hit >= 5 ? 2 : 0; s.light++; }
  if (id === 'echo') { cleared = 8; s.light -= 2; }
  if (id === 'mend') { s.hp = Math.min(s.max, s.hp + 6); s.light--; }
  s.light = Math.min(3, s.light); s.fog = Math.max(0, s.fog - cleared);
  const damage = id === 'ward' || !s.fog ? 0 : hit;
  s.hp = Math.max(0, s.hp - damage);
  const message = id === 'mend' ? 'You breathe. It helps.' : id === 'ward' ? `You stand your ground. ${hit} goes past you.${cleared ? ' It clears 2 fog in return.' : ''}` : `You clear ${cleared} fog.`;
  s.log = message + (damage ? ` ${s.room.foe} takes ${damage} resolve.` : '');
  s.fx = { id, damage, t: 0 }; s.turn++;
  // The Pale One reflects every other sequence. The preview always telegraphs it.
  if (s.room.kind === 'mirror' && s.turn % s.room.hits.length === 0 && s.fog > 0) {
    s.room = { ...s.room, hits: s.room.hits.slice().reverse() };
    s.log += ' It turns the other way round.';
  }
}

function draw(c, s, hero, enemy, t) {
  const cv = c.canvas, ratio = cv.clientWidth / Math.max(1, cv.clientHeight);
  const w = clamp(Math.round(175 * ratio), 198, 1024), h = Math.max(120, Math.round(w / Math.max(.3, ratio)));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  c.clearRect(0, 0, w, h); c.imageSmoothingEnabled = false;
  const bright = Settings.particles && Settings.scare !== 'off';
  const x = Math.round(w * .24), y = Math.round(h * .81), ex = w - x, ey = y - 5;
  const fx = s.fx, p = fx ? fx.t : 0, sway = bright ? Math.round(Math.sin(t * 2.5) * 2) : 0;
  const shadow = (a, b) => { c.fillStyle = 'rgba(5,4,20,.56)'; c.beginPath(); c.ellipse(a, b, 19, 4, 0, 0, Math.PI * 2); c.fill(); };
  shadow(x, y); shadow(ex, ey);
  halo(c, x, y - 20, 39, 'rgba(255,220,126,.65)'); halo(c, ex, ey - 29, 58, 'rgba(130,127,255,.85)');
  const lunge = fx && fx.damage && p > .58 ? Math.sin((p - .58) * 7.48) * 9 : 0;
  drawSheet(c, hero, 'right', p > 0 && p < .42 ? 1 : 0, x - 16, y - 48);
  c.globalAlpha = s.fog ? 1 : fx ? 1 - p : .12;
  drawSheet(c, enemy, 'left', Math.floor(t * 4) % 4, ex - 20 - Math.round(lunge), ey - 65 + sway);
  c.globalAlpha = 1;
  if (bright) {
    for (let i = 0; i < 18; i++) {
      const ht = (i * 13 + t * 17) % 56;
      c.fillStyle = i % 2 ? '#acaefa' : '#f5d591'; c.fillRect(i % 2 ? ex + 26 * Math.sin(i * 4 + ht / 20) : x + 19 * Math.cos(i + ht / 12), y - ht, 1, 1);
    }
  }
  if (!fx) return;
  if (fx.id === 'ward' || fx.id === 'mend') {
    const color = fx.id === 'ward' ? '#8decff' : '#88ffbe';
    c.globalAlpha = Math.sin(p * Math.PI); c.lineWidth = 2; c.strokeStyle = color;
    c.beginPath(); c.arc(x, y - 20, 24 + p * 5, 0, 7); c.stroke();
    for (let i = 0; i < 7; i++) sparkle(c, x + Math.cos(i * .898 + p) * 26, y - 20 + Math.sin(i * .898 + p) * 26, 2, color);
    c.globalAlpha = 1;
  } else {
    const color = fx.id === 'echo' ? '#99e9ff' : '#ffe490';
    const px = x + 8 + (ex - x - 8) * Math.min(1, p * 1.8);
    c.globalAlpha = Math.min(1, (1 - p) * 3);
    halo(c, px, y - 27, 24, color); sparkle(c, px, y - 27, 5, color);
    if (bright && p > .55) for (let i = 0; i < 12; i++) {
      const r = (p - .55) * 72;
      sparkle(c, ex + Math.cos(i * .52) * r, y - 27 + Math.sin(i * .52) * r, 2, color);
    }
    c.globalAlpha = 1;
  }
}

export const WardTrials = {
  practice() {
    const u = UI.panel('Standing your ground', `<p>Practise all four encounters. Nothing here affects your story, inventory or score.</p>
      ${ROOMS.map((r, i) => `<button class="sel row" data-room="${i}">${ic('charm')}<span>${r.name}</span><small>${r.foe}</small></button>`).join('')}
      <h4>Reading the room</h4><p>Each action takes one turn. Watch what is coming next. <b>Stand</b> lets it go past you and clears two fog if the hit is five or more. Use the light you build to Repeat or Breathe.</p>`, { name: 'practice' });
    u.body.querySelectorAll('[data-room]').forEach((b) => { b.onclick = () => this.run(+b.dataset.room, true); });
  },
  run(index, practice = false) {
    const room = ROOMS[index], hero = sheetFor('me', G.s.look), enemy = entitySheet(room.kind);
    const n = el(`<div class="ward-battle">
      <div class="ward-stage" style="background-image:url(${room.bg})">
        <canvas></canvas>
        <header class="battle-top">
          <div class="ward-meter"><b>${esc(G.s.name)}</b><span class="hp"></span><div class="g en"><i></i></div><small class="light"></small></div>
          <div class="ward-place"><small>${practice ? 'Practice' : room.kind === 'mirror' ? 'Photo archive' : 'Quiet Hour'}</small>${room.name}</div>
          <div class="ward-meter foe"><b>${room.foe}</b><span class="fog"></span><div class="g cp"><i></i></div><small class="turn"></small></div>
        </header>
        <div class="ward-intent"></div>
      </div>
      <div class="ward-play">
        <div class="ward-log" role="status"></div>
        <div class="spells">${SPELLS.map(([key, name, art, effect, cost]) => `<button class="sel" data-sfx="none" data-spell="${key}">${ic(art)}<b>${name}</b><span>${effect}</span><small>${cost}</small></button>`).join('')}</div>
        <button class="sel retreat" data-sfx="cancel">${practice ? 'Leave' : 'Retreat'}</button>
      </div>
      <div class="scene dimmed ward-result" hidden></div>
    </div>`);
    const q = (css) => n.querySelector(css), c = q('canvas').getContext('2d'), result = q('.ward-result');
    let s = fresh(room, false), clock = 0, won = false;
    const update = () => {
      const hit = incoming(s);
      q('.hp').textContent = `Resolve ${s.hp}/${s.max}`; q('.en i').style.width = `${s.hp * 100 / s.max}%`;
      q('.fog').textContent = `Fog ${s.fog}/${room.fog}`; q('.cp i').style.width = `${s.fog * 100 / room.fog}%`;
      q('.light').textContent = `Light ${s.light}/3`; q('.turn').textContent = `Turn ${s.turn + 1}`;
      q('.ward-intent').textContent = hit ? `Next: ${hit >= 5 ? 'Heavy hit' : 'Chill'} (-${hit} resolve)` : 'Next: Rest (no damage)';
      q('.ward-intent').classList.toggle('heavy', hit >= 5);
      q('.ward-log').textContent = s.log;
      n.querySelectorAll('[data-spell]').forEach((b) => { b.disabled = !allowed(s, b.dataset.spell); });
      if (!UI.cur() || UI.cur().disabled) UI.focus(q('[data-spell]'), true);
    };
    return new Promise((resolve) => {
      const leave = () => UI.close(ov);
      const retreat = async () => {
        if (!result.hidden) { leave(); return; }
        if (s.fx) return;
        if (practice || (await UI.confirm('Retreat? You can return to this room to try again.', ['Retreat', 'Stay'])) === 0) leave();
      };
      const finish = () => {
        won = s.fog === 0; AudioEngine.sfx(won ? 'level' : 'cancel');
        result.hidden = false; q('.ward-play').hidden = true;
        result.innerHTML = `<section class="win panel ask"><h2>${won ? 'The room remembers' : 'The light fades'}</h2>
          <p>${won ? `You cleared the fog in ${s.turn} turns.` : 'Ward a heavy hit to turn it against the fog. Retrying gives you six extra resolve.'}</p>
          <div class="opts">${won ? '' : '<button class="sel btn retry">Retry</button>'}<button class="sel btn done">${practice ? 'Leave' : won ? 'Continue' : 'Retreat'}</button></div></section>`;
        if (!won) q('.retry').onclick = () => {
          s = fresh(room, true); result.hidden = true; q('.ward-play').hidden = false;
          update(); UI.focus(q('[data-spell]'), true);
        };
        q('.done').onclick = leave; UI.focus(result.querySelector('button'), true);
      };
      const ov = UI.open({ el: n, name: 'ward', cover: true, onBack: retreat,
        onReturn: () => UI.focus(q('[data-spell]'), true),
        onClose: () => { if (G.s && G.mode === 'play') G.Engine.music(); resolve(won); },
        onFrame: (dt) => {
          clock += dt;
          if (s.fx && (s.fx.t += dt * 1.85) >= 1) {
            s.fx = null;
            if (!s.fog || !s.hp) finish();
          }
          draw(c, s, hero, enemy, clock);
        },
      });
      q('.retreat').onclick = retreat;
      n.querySelectorAll('[data-spell]').forEach((b) => { b.onclick = () => {
        const id = b.dataset.spell;
        if (s.fx || !allowed(s, id) || !result.hidden) return;
        AudioEngine.sfx(SPELLS.find((v) => v[0] === id)[5], 1); cast(s, id); update();
      }; });
      AudioEngine.bgm(room.music); update();
    });
  },
};