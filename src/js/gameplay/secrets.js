// Thirteen secrets: five hidden rooms and eight small discoveries. Nothing here ever blocks the story.
import { G, esc } from '../core/context.js';
import { Store, Settings } from '../core/save_manager.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine as A } from '../core/audio_engine.js';
import { UI } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { Eco, ITEMS } from './cafe_shops.js';
import { Score } from './score_levels.js';
import { Critters } from '../world/critters.js';

export const SECRETS = [
  ['r2m', 'Class 2-M', 'The practice bell on the third floor is rung by nobody. Mr. Grange knows how many times it should be.', 'Thirteen rings opened a classroom that is on no floor plan.'],
  ['loft', 'The Ringer\'s Loft', 'Children in Halden still knock twice. The library clock sounds hollow.', 'Behind the library clock, the first ringer still keeps her bell warm.'],
  ['study', 'Blackwood Study', 'In the Manor hall: both candles first, then the fire.', 'J. Blackwood refused to brick up Line 13. The letter never left the room.'],
  ['grot', 'Under Pier 13', 'A brass tag that says OUT and BACK must fit something at the far end of Line 13.', 'There is still a boat waiting under a pier that is not there.'],
  ['tok', 'The Token Room', 'One cabinet at the kiosk is out of order. Be stubborn with it.', 'Silas never closed the old arcade. He just stopped telling people.'],
  ['cat', 'Thirteen', 'A black cat keeps her own timetable around town.', 'She has one white paw and no opinion about you. Yet.'],
  ['catpal', 'Thirteen\'s Friend', 'Say hello to the cat on five different days.', 'She walked you home. She would deny it.'],
  ['konami', 'Old Muscle Memory', 'The title screen remembers a very old code.', 'Handheld Mode unlocked in Settings.'],
  ['soda', 'Button Thirteen', 'A vending machine in the foyer behaves oddly at thirteen minutes past.', 'It tasted like a festival.'],
  ['frog', 'Three Wishes', 'Throw a coin in the fountain on three different days.', 'The frog accepted your coins and blinked twice.'],
  ['bar13', 'Bar Thirteen', 'The hall piano has a tune left in it. Keep playing.', 'You found the bar that is not in the score.'],
  ['noon13', 'Thirteen Thirteen', 'Look any grandfather clock in the face at 13:13.', 'It struck thirteen, very quietly, just for you.'],
  ['all', 'The Thirteenth Secret', 'Find the other twelve. Then sit where nobody was looking.', 'A place was always being kept for you, too.'],
];
const KEY = 'asteria.secrets.v1', CODE = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
export const Secrets = {
  tmp: {}, code: [],
  global: () => Store.get(KEY, {}) || {},
  has(id) { return id === 'konami' ? !!this.global().konami : !!(G.s && G.s.sec && G.s.sec[id]); },
  count() { return SECRETS.filter((q) => this.has(q[0])).length; },
  find(id) {
    if (this.has(id)) return false; const q = SECRETS.find((z) => z[0] === id); if (id === 'konami') Store.set(KEY, { ...this.global(), konami: 1 }); else (G.s.sec = G.s.sec || {})[id] = 1;
    A.sfx('secret'); if (G.s) Score.add(id === 'all' ? 1300 : 130, 'Secret'); UI.toast(`<b>Secret ${this.count()}/13</b> · ${esc(q[1])}`, 'star', 4600); return true;
  },
  // Title screen code. Returns true when the press completes it (so it does not also pick a menu item).
  press(a) { this.code.push(a); this.code = this.code.slice(-CODE.length); if (this.code.join() !== CODE.join()) return false; this.code = []; if (!this.find('konami')) A.sfx('secret'); Settings.set('retro', !Settings.retro); UI.toast(`Handheld Mode ${Settings.retro ? 'on' : 'off'}. It is in Settings now, too.`, 'game', 4000); return true; },
  async open(id, lines) { const E = G.Engine; E.busy = true; A.sfx('unlock'); E.shake = 5; await G.Msg.run(lines); G.Msg.hide(); this.find(id); E.rebuild(); E.busy = false; E.autosave(); },

  // First look at every prop the player touches. Returns true when a secret took over.
  poke(map, p, E) {
    const s = G.s, n = p.n, t = this.tmp, ox = p.x - E.inst.ox, tell = (...l) => { E.scene(l); return true; };
    if (map === 'h1' && n === 'gong' && !this.has('r2m')) { t.ring = (t.ring || 0) + 1; A.sfx('bell'); if (t.ring < 13) { E.P.say = t.ring === 1 ? 'One.' : t.ring === 12 ? 'Twelve... surely that is all.' : `${t.ring}.`; E.P.sayT = 1.6; return true; } t.ring = 0; this.open('r2m', ['- *Thirteen.*', '- The note does not fade. It goes along the corridor, trying doors.', '- Between the council room and the darkroom there is a door. There has always been a door. You are almost sure.']); return true; }
    if (map === 'lib' && n === 'clock' && !this.has('loft')) { t.knock = (t.knock || 0) + 1; if (t.knock < 2) return tell('- You knock on the case, just to be polite. It sounds *hollow*.', '- Nothing happens. You feel that it is waiting for something.'); t.knock = 0; this.open('loft', ['- You knock a second time.', '- Someone, on the other side, politely knocks back.', '- The whole clock swings outward on oiled hinges.']); return true; }
    if (map === 'mni' && n === 'candles' && !this.has('study')) { if (ox === 10 || ox === 13) { (t.wick = t.wick || {})[ox] = 1; A.sfx('light'); return tell(t.wick[10] && t.wick[13] ? '- The second flame leans the same way as the first. Toward the *fireplace*.' : '- The flame leans over at your touch, as if in a draught. There is no draught.'); } }
    if (map === 'mni' && n === 'fireplace' && !this.has('study') && t.wick && t.wick[10] && t.wick[13]) { t.wick = null; this.open('study', ['- With both flames bowing to it, the back of the fireplace is plainly not a wall.', '- It turns under your hand, slowly, as if it had only ever wanted to be asked.']); return true; }
    if (map === 'sew' && n === 'pipes' && ox === 32 && !this.has('grot')) { if (!Eco.has('tag')) return tell('- Behind the pipes is a thin gap and the smell of the open sea. There is a slot in the brickwork, the size of a *luggage tag*.'); this.open('grot', ['- The brass crossing tag slides into the slot. OUT. BACK. Something counts the two halves and is satisfied.', '- The pipes roll aside on a rail. Beyond them: waves, and a light.']); return true; }
    if (map === 'ksk' && n === 'arcade' && ox === 11 && !this.has('tok')) { t.coin = (t.coin || 0) + 1; if (t.coin < 3) return tell(t.coin === 1 ? '- OUT OF ORDER. Someone has scratched a tiny *13* beside the coin slot.' : '- You press start anyway. The screen says: PERSISTENT, AREN\'T YOU.'); t.coin = 0; this.open('tok', ['- You press start a third time. The screen says: FINE.', '- The cabinet rolls sideways. Behind it, stairs, and eight-bit music you half remember.']); return true; }
    if (n === 'vending' && map === 'main' && AsteriaTime.minutes === 13 && !this.has('soda')) { this.find('soda'); Eco.give('soda'); return tell('- For exactly one minute, the machine has a thirteenth button.', '- It drops a can you have never seen before. *Lantern Soda*. It is warm, and glowing slightly.'); }
    if (n === 'clock' && AsteriaTime.hours === 13 && AsteriaTime.minutes === 13 && !this.has('noon13')) { this.find('noon13'); A.sfx('bell'); return tell('- 13:13. The clock clears its throat and strikes thirteen, very quietly, looking straight at you.'); }
    if (n === 'piano' && !this.has('bar13')) { t.keys = (t.keys || 0) + 1; if (t.keys < 3) return false; t.keys = 0; [0, 2, 1, 4, 3, 5].forEach((k, i) => setTimeout(() => A.sfx('chime', k), i * 210)); this.find('bar13'); return tell('- Your hands go somewhere they have not been taught. Six notes that fit after bar twelve, as if a chair had been left out for them.'); }
    if (n === 'chest') return this.loot(map, E, tell);
    if (map === 'r2m' && n === 'desk87' && ox === 12 && this.count() >= 12 && !this.has('all')) { this.find('all'); G.s.f.all13 = 1; return tell('- There is a second carving under the lid now. The wood is fresh. It is *your name*.', '- "You sat here on the afternoons nobody was looking. Thank you for counting. — E.M."', '- Down the corridor, a bell rings once more than it should, and nobody minds at all.'); }
    return false;
  },
  loot(map, E, tell) {
    const s = G.s, k = `loot_${map}`; if ((s.sec = s.sec || {})[k]) return tell('- Empty now, except for the smell of old paper.'); s.sec[k] = 1; const [cash, item, note] = { loft: [40, 'novel', 'A purse of coins, one for each extra ring, and a mystery novel with the last page torn out and glued back.'], study: [60, 'pen', 'Blackwood\'s own fountain pen set, and housekeeping money from 1911 that somehow still spends.'], grot: [50, 'keychain', 'Beach glass, a dry purse, and a small knitted bear labelled "for the next one who gets wet".'], tok: [30, 'phones', 'A fistful of tokens Silas will happily buy back, and headphones still in their box.'] }[map] || [10, 'brioche', 'Somebody\'s lunch.'];
    Eco.cash(cash); Eco.give(item); A.sfx('item'); E.rebuild(); return tell(`- ${note}`, `- You found *$${cash}* and *${ITEMS[item].n}*.`);
  },
  coin() { const s = G.s; s.coins = (s.coins || 0) + 1; if (s.coins < 3 || this.has('frog')) return false; this.find('frog'); Eco.cash(3); G.Engine.scene(['- The third coin does not splash. A frog is sitting on the rim with all three of them in a neat stack.', '- It pushes them back to you, one at a time, with great dignity. You have been *refunded*.']); return true; },
  pet(k) {
    const s = G.s, E = G.Engine; if (k === 'dog') { A.sfx('bark'); return E.scene(['- Biscuit leans his whole weight on your shin. He has a bus pass clipped to his collar.']); }
    A.sfx(Critters.cat.pet > 0 ? 'purr' : 'meow'); setTimeout(() => A.sfx('purr'), 420); Critters.cat.pet = 1.8; this.find('cat'); if (s.catDay === AsteriaTime.day) return; s.catDay = AsteriaTime.day; s.catN = (s.catN || 0) + 1; Eco.energy(4);
    if (s.catN === 5 && this.find('catpal')) return E.scene(['- Thirteen bumps her head against your hand and does not take it back.', '- From now on, when you sleep, there is a warm weight at the end of the bed. Aunt Dell says she has *no idea* what you are talking about.']);
  },
  panel() { UI.panel(`Secrets · ${this.count()}/13`, `<p class="lead">Halden keeps a few things to itself. Hints are here if you want them.</p><div class="qlist">${SECRETS.map(([id, n, hint, got]) => { const ok = this.has(id); return `<div class="chap ${ok ? 'done' : ''}"><b>${ok ? ic('star') : ic('puzzle')} ${ok ? esc(n) : '? ? ?'}</b><p>${esc(ok ? got : hint)}</p></div>`; }).join('')}</div>`, { name: 'secrets' }); },
};
