// Wallet, items, Starlight Brew, Mart, Boutique, Kiosk, bakery counter and part-time jobs.
import { G, esc, pick, ri, shuffle, clamp } from '../core/context.js';
import { Store, K } from '../core/save_manager.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine } from '../core/audio_engine.js';
import { Score } from './score_levels.js';
import { ic } from '../world/art_icons.js';
import { UI, el } from '../ui/ui_kit.js';

// kind: now (consumed at the counter) | item (bag, usable anytime) | gift | up (upgrade) | key
export const ITEMS = {
  macchiato: { n: 'Iced Caramel Macchiato', i: 'cup', $: 6, k: 'now', e: 35, charm: 1, min: 15, d: '+35 Energy, +1 Charm. Tastes like being complimented.' },
  matcha: { n: 'Matcha Cream Frappe', i: 'matcha', $: 7, k: 'now', e: 40, acad: 1, min: 15, d: '+40 Energy, +1 Academics. Focus, with cream on top.' },
  croissant: { n: 'Warm Butter Croissant & Brioche', i: 'croissant', $: 5, k: 'now', e: 30, min: 10, plus: ['brioche', 1], d: '+30 Energy, and a Brioche Bread to take away.' },
  espresso: { n: 'Double Espresso Shot', i: 'espresso', $: 4, k: 'now', e: 25, min: 10, boost: 60, d: '+25 Energy. Move and ride faster for 60 in-game minutes.' },
  water: { n: 'Bottled Water', i: 'water', $: 2, k: 'item', e: 15, d: '+15 Energy. Usable anytime.' }, ramen: { n: 'Instant Ramen', i: 'ramen', $: 4, k: 'item', e: 30, d: '+30 Energy. Usable anytime.' },
  flare: { n: 'Harbour Flare', i: 'torch', k: 'item', d: 'For a fight. Clears a good deal of fog from everything at once.' }, salve: { n: 'Marsh Salve', i: 'heart', k: 'item', d: 'For a fight. Restores everybody. It smells of low tide.' }, tonic: { n: 'Lamp Tonic', i: 'lantern', k: 'item', d: 'For a fight. Fills up your light. Do not drink it. Everybody always asks.' },
  stew: { n: 'Couto\'s Fish Stew', i: 'ramen', $: 12, k: 'item', e: 85, d: '+85 Energy. Very good for people who have been standing in fog.' },
  soda: { n: 'Lantern Soda', i: 'lantern', $: 13, k: 'item', e: 100, d: '+100 Energy. It hums a tune when you hold it to your ear.' },
  bar: { n: 'Energy Bar', i: 'bar', $: 3, k: 'item', e: 22, d: '+22 Energy. Usable anytime.' }, battery: { n: 'Heavy-Duty Flashlight Batteries', i: 'battery', $: 8, k: 'item', q: 1, d: 'Refills your flashlight inside the Quiet Hour.' },
  brioche: { n: 'Brioche Bread', i: 'brioche', $: 5, k: 'gift', e: 25, d: 'Solves about forty percent of things. Eat it, or give it away.' },
  keychain: { n: 'Plush Keychain', i: 'plush', $: 10, k: 'gift', d: 'A small bear who believes in you.' }, pen: { n: 'Fountain Pen Set', i: 'pen', $: 12, k: 'gift', d: 'For people who write in ink.' },
  novel: { n: 'Mystery Novel', i: 'novel', $: 14, k: 'gift', d: 'The butler did it. The butler always did it.' }, phones: { n: 'Retro Headphones', i: 'phones', $: 20, k: 'gift', d: 'Orange foam, honest sound.' },
  chain: { n: 'Tuned Bike Chain', i: 'chain', $: 35, k: 'up', d: 'Permanent bike speed upgrade.' }, accents: { n: 'Custom Phone Accent Pack', i: 'palette', $: 15, k: 'up', d: 'Unlocks Mint Glow and Sunset Amber outlines.' },
  phone: { n: 'Student Phone', i: 'phone', k: 'key', d: 'Runs Asteria OS. Battery: excellent.' }, tag: { n: 'Brass Crossing Tag', i: 'tag', k: 'key', d: 'OUT 11 — BACK 12 — E.M.' }, rubbing: { n: 'Plaque Rubbing', i: 'paper', k: 'key', d: '“Home by ten.”' },
  ribbon: { n: 'Faded Festival Ribbon', i: 'ribbon', k: 'key', d: 'Elin Marsh. 2-B. (almost)' }, pass: { n: 'Student Bus Pass', i: 'pass', k: 'key', d: 'All five lines, no fare. Number 001.' }, card: { n: 'Library Card', i: 'card', k: 'key', d: 'Full borrowing rights, including the locked case.' },
  flashlight: { n: 'Heavy-Duty Flashlight', i: 'torch', k: 'key', d: 'Mr. Grange\'s own. Longer, wider beam in the Quiet Hour.' }, sheet: { n: 'Loose Manuscript Page', i: 'sheet', k: 'key', d: 'The Unfinished Ward. “Please finish.”' }, letter: { n: 'Letter to Line Thirteen', i: 'letter', k: 'key', d: '“Save me a seat next year.”' },
  lpin: { n: 'Brass Lantern Pin', i: 'pin', k: 'key', d: 'Puzzle reward. Obi says it suits you.' }, lkey: { n: 'Locker Key #13', i: 'key', k: 'key', d: 'Puzzle reward. For when she comes back.' }, bnote: { n: 'Belfry Note', i: 'note', k: 'key', d: 'Puzzle reward. Moon, Bell, Lantern, Key.' }, cfuse: { n: 'Chapel Fuse', i: 'fuse', k: 'key', d: 'Puzzle reward. Still hums a little.' },
  shard: { n: 'Silver Mirror Shard', i: 'shard', k: 'key', d: 'Puzzle reward. Reflects you, and only you.' }, ward: { n: 'Chapel Ward Charm', i: 'charm', k: 'key', d: 'Salt and silver. One extra ward charge each Quiet Hour.' },
  thread: { n: 'Bell Thread', i: 'bell', k: 'key', d: 'A stitch for each room you brought back. Adds one ward charge per Quiet Hour. Each ward restores 10 flashlight power.' },
};
export const SHOPS = {
  cafe: { n: 'Starlight Brew Café', list: ['macchiato', 'matcha', 'croissant', 'espresso'], jobs: ['barista'] }, mart: { n: 'Asteria Convenience Mart', list: ['water', 'ramen', 'bar', 'battery'], jobs: ['cashier'] },
  gift: { n: 'Town Gift Boutique', list: ['keychain', 'pen', 'novel', 'phones'], jobs: [] }, kiosk: { n: 'Bike & Tech Kiosk', list: ['chain', 'accents', 'battery'], jobs: [] }, bakery: { n: 'Morning Loaf Bakery', list: ['brioche', 'croissant'], jobs: [] }, library: { n: 'Library Desk', list: [], jobs: ['shelving'] },
};
export const JOBS = {
  barista: { n: 'Barista Shift', where: 'Starlight Brew', min: 120, pay: 28, en: 20, charm: 1, give: ['brioche', 1], hrs: [8, 21], d: '120 min · $28 + Brioche + 1 Charm' },
  cashier: { n: 'Mart Cashier', where: 'Asteria Mart', min: 120, pay: 24, en: 18, hrs: [12, 21], d: '120 min · $24 · Shifts from 12:00 to 21:00' },
  shelving: { n: 'Library Shelving Assistant', where: 'School Library', min: 60, pay: 14, en: 10, acad: 1, hrs: [8, 20], d: '60 min · $14 + 1 Academics' },
};
const START = () => ({ cash: 45, energy: 100, charm: 1, academics: 1, items: {}, gifts: {}, chain: false, accents: false, boost: 0 });
const nowMin = () => AsteriaTime.day * 1440 + AsteriaTime.hours * 60 + AsteriaTime.minutes;

export const Eco = {
  d: START(), frozen: false,
  load() { this.frozen = false; this.d = { ...START(), ...(Store.get(K.eco, {}) || {}) }; }, save() { if (!this.frozen) Store.set(K.eco, this.d); }, reset() { this.frozen = false; this.d = START(); this.save(); }, restore(o, persist = true) { this.frozen = false; this.d = { ...START(), ...(o || {}) }; if (persist) this.save(); },
  practice() { this.frozen = true; this.d = { ...START(), items: { battery: 1 } }; },
  cash(n) { this.d.cash = Math.max(0, this.d.cash + n); this.save(); },
  energy(n) { this.d.energy = clamp(this.d.energy + n, 0, 100); if (Math.abs(n) >= 1) this.save(); },
  boosted() { return nowMin() < this.d.boost; },
  count(id) { return (this.d.items[id] || 0) + (this.d.gifts[id] || 0); },
  give(id, n = 1) { const t = ITEMS[id]; if (t.k === 'key') { G.s.key = G.s.key || {}; G.s.key[id] = 1; return; } const b = t.k === 'gift' ? this.d.gifts : this.d.items; b[id] = Math.max(0, (b[id] || 0) + n); if (!b[id]) delete b[id]; this.save(); },
  has: (id) => !!(G.s && G.s.key && G.s.key[id]),
  // Eat or use something from the bag.
  use(id) {
    const t = ITEMS[id]; if (!this.count(id)) return false;
    if (t.q && !(G.Quiet && G.Quiet.on)) { UI.toast('Best saved for the Quiet Hour.', t.i); return false; }
    if (!t.e && !t.q) return false;
    this.give(id, -1); if (t.e) this.energy(t.e); if (t.q) G.Quiet.recharge(); AudioEngine.sfx(t.i === 'water' ? 'sip' : 'eat'); UI.toast(t.q ? 'Flashlight recharged.' : `${t.n}: +${t.e} Energy`, t.i); return true;
  },
};
function consume(t) {
  Eco.energy(t.e || 0); if (t.charm) Eco.d.charm += t.charm; if (t.acad) Eco.d.academics += t.acad; if (t.boost) Eco.d.boost = nowMin() + t.min + t.boost; if (t.plus) Eco.give(...t.plus);
  AsteriaTime.advanceMinutes(t.min || 0); AudioEngine.sfx(t.i === 'croissant' ? 'eat' : 'sip'); Eco.save();
}
export function buy(id) {
  const t = ITEMS[id];
  if (t.k === 'up' && Eco.d[id]) { AudioEngine.sfx('buzzer'); UI.toast('You already own this upgrade.', t.i); return false; }
  if (Eco.d.cash < t.$) { AudioEngine.sfx('buzzer'); UI.toast(`Not enough cash. You have $${Eco.d.cash}.`, 'coin'); return false; }
  Eco.cash(-t.$); AudioEngine.sfx('coin');
  if (t.k === 'now') { consume(t); UI.toast(`${t.n}: +${t.e} Energy${t.charm ? ', +1 Charm' : ''}${t.acad ? ', +1 Academics' : ''} (+${t.min} min)`, t.i); }
  else if (t.k === 'up') { Eco.d[id] = true; Eco.save(); UI.toast(`${t.n} installed!`, t.i); } else { Eco.give(id); UI.toast(`Bought ${t.n}.`, t.i); }
  Score.add(5); return true;
}

// RPG Maker shop scene: goods on the left, details and wallet on the right.
export function openShop(id, onClose) {
  const S = SHOPS[id], node = el(`<div class="scene shop"><div class="win title">${S.n}</div><div class="win gold"></div><div class="win list scroll"></div><div class="win info"></div></div>`), list = node.querySelector('.list'), info = node.querySelector('.info');
  const wallet = () => { node.querySelector('.gold').innerHTML = `${ic('coin')} $${Eco.d.cash} &nbsp; ${ic('bolt')} ${Math.round(Eco.d.energy)}`; };
  const show = (t, x) => { info.innerHTML = `<div class="big">${ic(t.i || 'coin', 'xl')}</div><h3>${t.n}</h3><p>${t.d}</p>${x || ''}`; };
  const draw = () => {
    wallet();
    list.innerHTML = S.list.map((k) => `<button class="sel row" data-k="${k}">${ic(ITEMS[k].i)}<span>${ITEMS[k].n}</span><b>$${ITEMS[k].$}</b></button>`).join('') + S.jobs.map((j) => `<button class="sel row work" data-j="${j}">${ic('clock')}<span>Work: ${JOBS[j].n}</span><b>$${JOBS[j].pay}</b></button>`).join('') + '<button class="sel row" data-x="1" data-sfx="cancel"><span>Leave</span></button>';
    list.querySelectorAll('[data-k]').forEach((b) => { b._focus = () => show(ITEMS[b.dataset.k], `<p class="dim">Owned: ${ITEMS[b.dataset.k].k === 'up' ? (Eco.d[b.dataset.k] ? 'Installed' : 'No') : Eco.count(b.dataset.k)}</p>`); b.onclick = () => { if (buy(b.dataset.k)) { wallet(); b._focus(); } }; });
    list.querySelectorAll('[data-j]').forEach((b) => { b._focus = () => show({ ...JOBS[b.dataset.j], i: 'clock' }); b.onclick = () => work(b.dataset.j, () => { wallet(); }); });
    list.querySelector('[data-x]').onclick = () => UI.close(ov); list.querySelector('[data-x]')._focus = () => { info.innerHTML = '<p class="dim">Come again soon.</p>'; };
  };
  draw(); const ov = UI.open({ el: node, name: 'shop', onClose });
}

// A shift is four quick tasks. Right answers earn tips; you are always paid.
const TASK = {
  barista() { const a = pick(['Iced', 'Hot']), b = pick(['Caramel', 'Vanilla', 'Hazelnut']), c = pick(['Oat', 'Whole', 'Soy']), right = `${a} · ${b} · ${c}`, o = new Set([right]); while (o.size < 3) o.add(`${pick(['Iced', 'Hot'])} · ${pick(['Caramel', 'Vanilla', 'Hazelnut'])} · ${pick(['Oat', 'Whole', 'Soy'])}`); return { q: `“Could I get it <b>${a.toLowerCase()}</b>, with <b>${b.toLowerCase()}</b>, <b>${c.toLowerCase()}</b> milk?”`, o: [...o], a: right }; },
  cashier() { const p = ri(3, 17), n = p > 9 ? 20 : 10, r = n - p, o = new Set([`$${r}`]); while (o.size < 3) o.add(`$${Math.max(1, r + pick([-2, -1, 1, 2, 3]))}`); return { q: `The total is <b>$${p}</b>. The customer hands you <b>$${n}</b>. Change?`, o: [...o], a: `$${r}` }; },
  shelving() { const w = shuffle(['Adeyemi', 'Brandt', 'Demir', 'Frye', 'Halloran', 'Ishikawa', 'Lund', 'Marsh', 'Navarro', 'Quill', 'Solberg', 'Sterling', 'Tan', 'Vance']).slice(0, 3); return { q: 'Shelve by author. Which of these goes <b>first</b>?', o: w, a: [...w].sort()[0] }; },
};
export function work(id, done) {
  const J = JOBS[id], h = AsteriaTime.hours, end = h * 60 + AsteriaTime.minutes;
  if (h < J.hrs[0] || end >= J.hrs[1] * 60) { AudioEngine.sfx('buzzer'); UI.toast(`Shifts run ${J.hrs[0]}:00–${J.hrs[1]}:00.`, 'clock'); return; }
  if (Eco.d.energy < J.en) { AudioEngine.sfx('buzzer'); UI.toast('You are too tired for a shift. Eat something first.', 'bolt'); return; }
  let n = 0, tips = 0; const node = el('<div class="scene dimmed"><div class="win panel job"></div></div>'), box = node.firstElementChild;
  const ov = UI.open({ el: node, name: 'job', onBack: () => {} });
  const next = () => {
    if (n >= 4) return finish();
    const t = TASK[id](); n++;
    box.innerHTML = `<h2>${J.n} <small>${n}/4</small></h2><p class="lead">${t.q}</p><div class="opts">${shuffle(t.o).map((x) => `<button class="sel btn" data-v="${esc(x)}">${x}</button>`).join('')}</div><p class="dim">Tips so far: $${tips}</p>`;
    box.querySelectorAll('.btn').forEach((b) => { b.onclick = () => { if (b.dataset.v === t.a) { tips++; AudioEngine.sfx('good'); } else AudioEngine.sfx('bad'); next(); }; }); UI.refocus();
  };
  const finish = () => {
    AsteriaTime.advanceMinutes(J.min); Eco.energy(-J.en); Eco.cash(J.pay + tips); if (J.charm) Eco.d.charm += J.charm; if (J.acad) Eco.d.academics += J.acad; if (J.give) Eco.give(...J.give); Eco.save(); AudioEngine.sfx('coin'); G.s.stats.jobs = (G.s.stats.jobs || 0) + 1;
    box.innerHTML = `<h2>Shift complete</h2><table class="tally"><tr><td>Pay</td><td>$${J.pay}</td></tr><tr><td>Tips</td><td>$${tips}</td></tr>${J.give ? `<tr><td>${ITEMS[J.give[0]].n}</td><td>×${J.give[1]}</td></tr>` : ''}${J.charm ? '<tr><td>Charm</td><td>+1</td></tr>' : ''}${J.acad ? '<tr><td>Academics</td><td>+1</td></tr>' : ''}<tr><td>Time</td><td>${AsteriaTime.clock()}</td></tr></table><button class="sel btn">Clock out</button>`;
    Score.add(20 + tips * 5, J.n); box.querySelector('.btn').onclick = () => { UI.close(ov); if (done) done(); }; UI.refocus();
  };
  next();
}
// Gift reaction: +3 loved, +2 liked, +1 neutral.
export function giftValue(n, id) { return n.love === id ? 3 : n.like === id ? 2 : 1; }
