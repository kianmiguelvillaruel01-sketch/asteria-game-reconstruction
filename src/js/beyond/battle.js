// The encounter screen. Rules are in rules.js. This only shows them and asks what you would like to do.
import { G, esc, clamp } from '../core/context.js';
import { Settings } from '../core/save_manager.js';
import { AudioEngine } from '../core/audio_engine.js';
import { UI, el } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { sheetFor, drawSheet } from '../world/art_characters.js';
import { NPC } from '../narrative/npc_roster.js';
import { halo, sparkle } from '../gameplay/arcade_art.js';
import { Eco, ITEMS } from '../gameplay/cafe_shops.js';
import { Score } from '../gameplay/score_levels.js';
import { foeArt } from './art.js';
import { SKILLS, FOES, INTENT, make, cast, foeTurn, intent, alive, skillsOf, can, useItem, reward, need, cost, useTool } from './rules.js';
import { Wb } from './state.js';
import marsh from '../../assets/vb_marsh.jpg';
import remainder from '../../assets/vb_remainder.jpg';
import high from '../../assets/vb_highdark.jpg';
import quay from '../../assets/vb_h1988.jpg';
import woods from '../../assets/cg_manor.jpg';

const BG = { flat: marsh, rem: remainder, remh: remainder, sky: high, h88: quay, wood: woods, fall: woods, cave: null, ridge: marsh, cove: quay, glass: high, btw: remainder };
// The cave is painted in CSS: wet dark, a green glow low down, and a pale way out.
const CAVE = 'radial-gradient(ellipse 22% 34% at 50% 40%,rgba(190,240,225,.55),rgba(90,170,160,.18) 60%,transparent),radial-gradient(ellipse 30% 26% at 14% 82%,rgba(122,240,192,.5),transparent),radial-gradient(ellipse 26% 24% at 88% 78%,rgba(122,240,192,.42),transparent),repeating-linear-gradient(97deg,rgba(255,255,255,.035) 0 3px,transparent 3px 26px),linear-gradient(#0a1218,#1a3038 58%,#0f2026 60%,#16323a)';
const TOOLS = { flare: 'Clears fog from everything', salve: 'Restores everybody', tonic: 'Fills up your light' };
const FOOD = ['flare', 'salve', 'tonic', 'stew', 'bar', 'water', 'brioche', 'ramen', 'soda'];
const nameOf = (id) => (id === 'me' ? G.s.name : NPC[id].name.split(' ')[0]);
const wait = (ms) => new Promise((r) => setTimeout(r, Settings.speed === 2 ? ms * 0.55 : ms));

export const Battle = {
  on: false,
  // Resolves { win, fled }. The world outside does not move while this is open.
  start(group, o = {}) {
    if (this.on) return Promise.resolve({ win: false, fled: true });
    this.on = true; let help = 0;
    return new Promise((resolve) => {
      const w = Wb.s, map = G.Engine.inst.id, look = (id) => (id === 'me' ? sheetFor('me', G.s.look) : sheetFor(id, NPC[id].look));
      const setup = () => make({ group, party: ['me', ...w.party], lv: w.lv, up: w.up, plus: w.plus, ch: w.worn, help, easy: Settings.ghostFreq === 'relaxed' });
      let s = setup(), who = 0, target = 0, busy = false, clock = 0, closed = false, menu = 'skills', msg = o.line || 'Look at what each of them is about to do.';
      const fx = [], shake = {}, anim = {};
      const boss = s.foes.some((f) => FOES[f.k].boss);
      const n = el(`<div class="ward-battle bt"><div class="ward-stage" style="background-image:${map === 'cave' ? CAVE : `url(${BG[map] || marsh})`}"><canvas></canvas><div class="bt-foes"></div><div class="bt-light" aria-label="Light"></div></div>
        <div class="bt-play"><div class="bt-party"></div><div class="bt-main"><div class="ward-log" role="status"></div><div class="bt-skills"></div></div></div><div class="scene dimmed ward-result" hidden></div></div>`);
      const q = (c) => n.querySelector(c), c = q('canvas').getContext('2d'), result = q('.ward-result');
      s.foes.forEach((f) => { w.foes[f.k] = (w.foes[f.k] || 0) + 1; });

      const pos = (W, H) => ({ hero: (i) => [Math.round(W * 0.27 - i * W * 0.075), Math.round(H * 0.8 + (i % 2 ? -H * 0.1 : 0) + (i === 2 ? H * 0.06 : 0))], foe: (i) => { const L = s.foes.length; return [Math.round(W * (L === 1 ? 0.74 : 0.6 + (0.3 / Math.max(1, L - 1)) * i)), Math.round(H * (0.8 - (i % 2) * 0.09))]; } });
      function draw(dt) {
        const cv = c.canvas, ratio = cv.clientWidth / Math.max(1, cv.clientHeight), W = clamp(Math.round(190 * ratio), 240, 900), H = Math.max(130, Math.round(W / Math.max(0.4, ratio)));
        if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
        const at = pos(W, H), shadow = (x, y, r) => { c.fillStyle = 'rgba(4,4,18,.5)'; c.beginPath(); c.ellipse(x, y, r, r * 0.22, 0, 0, 7); c.fill(); };
        s.foes.forEach((f, i) => {
          if (f.hp <= 0 && !(anim[`g${i}`] > 0)) return; const [x, y] = at.foe(i), im = foeArt(f.k, Math.floor(clock * 2.4 + i) & 1)[1], sh = shake[`f${i}`] > 0 ? Math.round(Math.sin(clock * 60) * 3) : 0, lunge = anim[`a${i}`] > 0 ? -Math.sin(anim[`a${i}`] * Math.PI) * 16 : 0;
          shadow(x, y, im.width * 0.4); c.globalAlpha = f.hp <= 0 ? clamp(anim[`g${i}`], 0, 1) : f.st.dazed ? 0.65 : 1; c.drawImage(im, Math.round(x - im.width / 2 + sh + lunge), Math.round(y - im.height + Math.sin(clock * 2 + i) * 2)); c.globalAlpha = 1;
          if (f.arm) { c.strokeStyle = 'rgba(230,226,255,.75)'; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y - im.height / 2, im.width * 0.56, im.height * 0.56, 0, 0, 7); c.stroke(); }
          if (f.st.named) for (let k = 0; k < 4; k++) sparkle(c, x + Math.cos(clock * 1.6 + k * 1.57) * im.width * 0.5, y - im.height / 2 + Math.sin(clock * 1.6 + k * 1.57) * 10, 2, '#ffe08a');
          if (i === target && f.hp > 0 && !busy && !s.over) { c.fillStyle = '#ffd670'; const yy = y - im.height - 8 + Math.round(Math.sin(clock * 5) * 2); c.beginPath(); c.moveTo(x - 5, yy - 5); c.lineTo(x + 5, yy - 5); c.lineTo(x, yy + 1); c.fill(); }
        });
        s.party.forEach((m, i) => {
          const [x, y] = at.hero(i), act = i === who && !busy && !s.over, sh = shake[`p${i}`] > 0 ? Math.round(Math.sin(clock * 60) * 2) : 0, go = anim[`p${i}`] > 0 ? Math.sin(anim[`p${i}`] * Math.PI) * 14 : act ? 5 : 0;
          shadow(x, y, 13); if (act) halo(c, x, y - 20, 34, 'rgba(255,220,126,.55)'); c.globalAlpha = m.hp <= 0 ? 0.35 : 1; drawSheet(c, look(m.id), m.hp <= 0 ? 'down' : 'right', go > 1 && anim[`p${i}`] > 0 ? 1 : 0, Math.round(x - 16 + sh + go), y - 46); c.globalAlpha = 1;
          if (m.st.ward || m.st.held) { c.strokeStyle = m.st.ward ? '#8decff' : '#ffd08a'; c.lineWidth = 1.5; c.globalAlpha = 0.7; c.beginPath(); c.arc(x + go, y - 22, 22 + Math.sin(clock * 4), 0, 7); c.stroke(); c.globalAlpha = 1; }
        });
        for (const f of fx) { f.t += dt * 1.5; const [x, y] = f.p !== undefined ? at.hero(f.p) : at.foe(f.f); c.globalAlpha = clamp(2 - f.t * 2, 0, 1); if (f.burst && Settings.particles) for (let k = 0; k < 9; k++) sparkle(c, x + Math.cos(k * 0.7) * f.t * 34, y - 26 + Math.sin(k * 0.7) * f.t * 26, 2, f.k); c.font = "bold 13px 'Asteria Pixel', monospace"; c.textAlign = 'center'; c.fillStyle = '#0c0a1c'; c.fillText(f.x, x + 1, y - 40 - f.t * 18 + 1); c.fillStyle = f.k; c.fillText(f.x, x, y - 40 - f.t * 18); c.globalAlpha = 1; }
        for (let i = fx.length - 1; i >= 0; i--) if (fx[i].t > 1) fx.splice(i, 1);
        for (const o2 of [shake, anim]) for (const k in o2) if (o2[k] > 0) o2[k] -= dt * 2.6;
      }
      const bar = (v, m, k) => `<div class="g ${k}"><i style="width:${Math.max(0, v / m * 100)}%"></i></div>`;
      const STATE = { named: 'Named', dazed: 'Dazzled', bright: 'Bright', held: 'Held', hushed: 'Hushed', chill: 'Chilled', ward: 'Warded' };
      const tags = (st) => Object.keys(st).map((k) => `<em class="st ${k}">${STATE[k]}</em>`).join('');
      function hud() {
        if (closed) return; const live = alive(s.foes); if (!s.foes[target] || s.foes[target].hp <= 0) target = Math.max(0, s.foes.indexOf(live[0]));
        q('.bt-foes').innerHTML = s.foes.map((f, i) => { if (f.hp <= 0) return ''; const [t, hot] = INTENT[intent(f)]; return `<button class="sel bt-foe ${i === target ? 'on' : ''}" data-f="${i}" data-sfx="none" aria-label="Choose ${f.n}"><b>${f.n}</b>${bar(f.hp, f.max, 'cp')}<small class="${hot ? 'hot' : ''}">${t}</small>${f.arm ? '<em class="st arm">Armoured</em>' : ''}${tags(f.st)}</button>`; }).join('');
        q('.bt-light').innerHTML = Array.from({ length: s.max }, (_, i) => `<i class="${i < s.light ? 'on' : ''}"></i>`).join('');
        q('.bt-party').innerHTML = s.party.map((m, i) => `<div class="bt-m ${i === who && !busy ? 'on' : ''} ${m.hp <= 0 ? 'out' : ''}"><b>${esc(nameOf(m.id))}</b><span>${m.hp}/${m.max}</span>${bar(m.hp, m.max, 'en')}${tags(m.st)}</div>`).join('');
        q('.ward-log').textContent = msg; const m = s.party[who], box = q('.bt-skills');
        if (busy || s.over) { box.classList.add('off'); box.querySelectorAll('button').forEach((b) => { b.disabled = true; }); } else {
          box.classList.remove('off'); const food = FOOD.map((k) => [k, (Eco.d.items[k] || 0) + (Eco.d.gifts[k] || 0)]).filter((z) => z[1] > 0);
          box.innerHTML = menu === 'bag' ? food.map(([k, v]) => `<button class="sel" data-i="${k}" data-sfx="none">${ic(ITEMS[k].i)}<b>${ITEMS[k].n} ×${v}</b><span>${TOOLS[k] || `Restore ${Math.round(6 + ITEMS[k].e * 0.5)}`}</span></button>`).join('') + `<button class="sel" data-x="back">${ic('door')}<b>Back</b></button>`
            : skillsOf(m.id, s.lv).map((k) => { const z = SKILLS[k]; return `<button class="sel" data-k="${k}" data-sfx="none" ${can(s, m, k) ? '' : 'disabled'}>${ic(z.i)}<b>${z.n}${cost(s, k) ? ` <u>${cost(s, k)}</u>` : ''}</b><span>${z.d}</span></button>`; }).join('') + `<button class="sel" data-x="bag" ${food.length ? '' : 'disabled'}>${ic('bag')}<b>Bag</b><span>Food, and things you have made.</span></button><button class="sel" data-x="run">${ic('door')}<b>Step back</b><span>Leave. You can come back.</span></button>`;
          box.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => play(b.dataset.k); }); box.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => eat(b.dataset.i); });
          box.querySelectorAll('[data-x]').forEach((b) => { b.onclick = () => { if (b.dataset.x === 'run') return retreat(); menu = b.dataset.x === 'bag' ? 'bag' : 'skills'; hud(); }; });
          if (!UI.cur() || !n.contains(UI.cur()) || !UI.cur().offsetParent) UI.focus(box.querySelector('.sel:not(:disabled)'), true);
        }
        n.querySelectorAll('[data-f]').forEach((b) => { b.onclick = () => { if (busy) return; target = +b.dataset.f; AudioEngine.sfx('cursor'); hud(); UI.focus(box.querySelector('.sel:not(:disabled)'), true); }; });
      }
      const show = (ev) => { for (const e of ev) {
        if (e.t === 'cast') { anim[`p${e.p}`] = 1; AudioEngine.sfx(e.k === 'item' ? 'eat' : SKILLS[e.k].s, 1); }
        if (e.t === 'foe') { shake[`f${e.f}`] = 0.8; fx.push({ f: e.f, x: e.v ? String(e.v) : '0', k: e.v ? '#ffe9a8' : '#a8b0d0', t: 0, burst: e.v > 0 }); }
        if (e.t === 'gone') anim[`g${e.f}`] = 1; if (e.t === 'heal' && e.v) fx.push({ p: e.p, x: `+${e.v}`, k: '#9affc0', t: 0, burst: 1 });
        if (e.t === 'foeact') anim[`a${e.f}`] = 1; if (e.t === 'hurt') { if (e.v) { shake[`p${e.p}`] = 0.8; AudioEngine.sfx('hit'); } else AudioEngine.sfx('ward'); fx.push({ p: e.p, x: e.v ? `-${e.v}` : 'Safe', k: e.v ? '#ff9c8a' : '#8decff', t: 0 }); }
        if (e.t === 'hush') fx.push({ p: e.p, x: 'Hushed', k: '#cdb8ff', t: 0 }); if (e.t === 'say') msg = e.x;
      } };
      const after = async () => {
        busy = true; menu = 'skills'; hud(); await wait(560); if (closed) return; if (s.over) return finish();
        do { who++; } while (who < s.party.length && s.party[who].hp <= 0);
        if (who < s.party.length) { busy = false; msg = `${nameOf(s.party[who].id)}'s turn.`; return hud(); }
        const acts = foeTurn(s); for (const ev of acts) { const a = ev.find((e) => e.t === 'foeact'), f = s.foes[a.f]; msg = f ? `${f.n}: ${INTENT[a.it][0].toLowerCase().replace('...', '')}.` : msg; show(ev); hud(); await wait(620); if (closed) return; }
        if (s.over) return finish(); who = s.party.findIndex((m) => m.hp > 0); busy = false; if (target >= s.foes.length) target = 0; msg = `Round ${s.round}. ${nameOf(s.party[who].id)}'s turn.`; hud();
      };
      const play = (k) => { if (busy || s.over) return; const ev = cast(s, who, k, target); if (!ev) return AudioEngine.sfx('buzzer'); msg = `${nameOf(s.party[who].id)}: ${SKILLS[k].n}.`; show(ev); after(); };
      const eat = (k) => { if (busy || s.over) return; Eco.give(k, -1); msg = `${nameOf(s.party[who].id)} ${TOOLS[k] ? 'uses the' : 'shares some'} ${ITEMS[k].n.toLowerCase()}.`; show(TOOLS[k] ? useTool(s, who, k) : useItem(s, who, ITEMS[k].e)); after(); };
      const leave = (r) => { if (closed) return; closed = true; UI.close(ov); Battle.on = false; resolve(r); };
      const retreat = async () => { if (busy || s.over || closed) return; if ((await UI.confirm('Step back? Whatever this is will still be here.', ['Step back', 'Stay'])) === 0) leave({ win: false, fled: true }); };
      const finish = () => {
        const win = s.over === 'win', r = reward(group, w.plus); let ups = 0; if (win) { ups = Wb.xp(r.xp); w.oil += r.oil; Score.add(r.xp * 3); if (group === 'repeat' && !w.charms.shell) { w.charms.shell = 1; UI.toast('<b>Charm</b> · Echo Shell', 'star', 4600); } s.foes.forEach((f) => { w.foes[f.k] = (w.foes[f.k] || 0) + 100; }); } AudioEngine.sfx(win ? 'level' : 'over');
        const learned = ups ? Object.entries(SKILLS).filter(([, z]) => z.lv && z.lv <= w.lv && z.lv > w.lv - ups) : [];
        q('.bt-play').hidden = true; result.hidden = false;
        result.innerHTML = win ? `<section class="win panel ask"><h2>The air clears</h2><p>+${r.xp} experience &nbsp; +${r.oil} lamp oil</p>${ups ? `<p><b>Level ${w.lv}.</b> Everybody is a little braver.</p>` : `<div class="g xp"><i style="width:${w.xp / need(w.lv) * 100}%"></i></div>`}${learned.map(([, z]) => `<p>You learned <b>${z.n}</b>. ${z.d}</p>`).join('')}<div class="opts"><button class="sel btn done">Continue</button></div></section>`
          : '<section class="win panel ask"><h2>You wake up a little way back</h2><p>Nobody is hurt. Everybody is cold. If you try again you will be harder to knock down.</p><div class="opts"><button class="sel btn again">Try again</button><button class="sel btn done">Not now</button></div></section>';
        result.querySelector('.done').onclick = () => leave({ win, fled: !win }); const ag = result.querySelector('.again'); if (ag) ag.onclick = () => { help++; s = setup(); who = 0; target = 0; busy = false; menu = 'skills'; msg = 'Again. Slower, this time.'; result.hidden = true; q('.bt-play').hidden = false; hud(); };
        UI.focus(result.querySelector('.sel'), true);
      };
      const ov = UI.open({ el: n, name: 'battle', cover: true, noMenu: true, onBack: () => { if (!result.hidden) return result.querySelector('.done').click(); if (menu === 'bag') { menu = 'skills'; hud(); } else retreat(); },
        onAct: (a) => { if (a !== 'prev' && a !== 'next') return false; const L = alive(s.foes).map((f) => s.foes.indexOf(f)); if (L.length && !busy) { target = L[(L.indexOf(target) + (a === 'next' ? 1 : L.length - 1)) % L.length]; AudioEngine.sfx('cursor'); hud(); } return true; },
        onReturn: () => hud(), onFrame: (dt) => { clock += dt; draw(dt); }, onClose: () => { Battle.on = false; if (!closed) { closed = true; resolve({ win: false, fled: true }); } if (G.s && G.mode === 'play') G.Engine.music(); } });
      AudioEngine.bgm(boss ? 'boss' : 'battle'); hud();
    });
  },
};
