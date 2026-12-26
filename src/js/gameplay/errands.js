// Notice-board errands: three small favours a day, seeded by the date. Pays cash, bond and score.
import { G, esc, rng, shuffle } from '../core/context.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { AudioEngine as A } from '../core/audio_engine.js';
import { UI } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { NPC, whereIs } from '../narrative/npc_roster.js';
import { mapDef } from '../world/map_data.js';
import { Eco } from './cafe_shops.js';
import { Score } from './score_levels.js';

const JOBS = [
  ['marta', 'piet', 'Take a warm loaf to Old Piet before the gulls notice.', 'n For me? Tell Marta the crust is singing.'], ['boyle', 'grange', 'Mr. Grange has forgotten his cough drops again.', 'n Hmph. ...Honey ones. She remembered.'],
  ['frye', 'pell', 'Deliver the tide table to Stationmaster Pell.', 'n Ah. So the marsh will be early on Thursday. Good to be told.'], ['nora', 'bea', 'Return an overdue book to Bea. She will pretend she lost it.', 'h Oh! It was never lost. It was resting.'],
  ['hana', 'halloran', 'Bring Ms. Halloran the corrected register.', 'n Twenty-four. I do like seeing it in ink.'], ['fenn', 'marit', 'One hot chocolate for the roof. Quickly.', 'h It is still warm. You must have run. I will log it.'],
  ['gwen', 'juno', 'Juno ordered more kite ribbon.', 'h GERALD! You are getting a NEW TAIL!'], ['soraia', 'milo', 'A new horn for Number Five.', 'h Oh, she did NOT. Listen to that. Beautiful.'],
  ['osei', 'dell', 'Aunt Dell left her change on the counter.', 'h Forty cents! He walked you over for forty cents! Lovely man.'], ['claire', 'hattie', 'Candles for Greenhill.', 'n Thank you. Third row first. Always the third row.'],
  ['orla', 'sable', 'A cutting from crate fourteen, for the museum window.', 'n It has a bud on it. I will not write that down yet.'], ['ivo', 'frye', 'The light log, for comparing.', 'n One light, not two. Good. We agree again.'],
  ['tessa', 'idris', 'Tell Idris the taxi rank is staying.', 'h Staying? Staying! Get in, I will drive you round the block for joy.'], ['peg', 'aldous', 'Mrs. Aldous dropped a dog biscuit tin at the crossing.', 'h Biscuit\'s biscuits! He has been looking at me very seriously all day.'],
  ['ivo', 'karin', 'Karin left her glasses on the light log. Again.', 'h I leave them on purpose, dear. Then he has to bring them back. ...He sent *you*?'], ['tobias', 'juno', 'A new string for Gerald. It is the good sort.', 'h He has never had GOOD string! He is going to be unbearable!'],
  ['caz', 'noor', 'The wind reading from the Ridge, on the back of a bus ticket.', 'h Force seven! And he has drawn a little *face* blowing! I am keeping this.'], ['couto', 'dell', 'Fish stew for Aunt Dell. It is still hot. Run.', 'h Is that man trying to make me stop cooking? Put it there. ...Is there bread?'],
];
export const Errands = {
  today() {
    const s = G.s, d = AsteriaTime.day; if (!s.err || s.err.day !== d) { const pool = JOBS.map((_, i) => i).filter((i) => { const n = NPC[JOBS[i][1]]; return n && !(n.from && s.f.main < n.from); }); s.err = { day: d, on: -1, list: shuffle(pool, rng(d * 991 + 7)).slice(0, 3).map((i) => ({ i, done: 0 })) }; } return s.err;
  },
  job: (e) => JOBS[e.i], active() { const e = G.s && G.s.err; return e && e.day === AsteriaTime.day && e.on >= 0 && !e.list[e.on].done ? e.list[e.on] : null; },
  where(id) { const slot = AsteriaTime.slot(); for (const k of [slot, 0, 1, 2, 3]) { const w = whereIs(id, k, G.s); if (w) return { ...w, now: k === slot }; } return null; },
  // Guide target once the main story has nothing to point at.
  target() { const a = this.active(); if (!a) return null; const id = this.job(a)[1], w = whereIs(id, AsteriaTime.slot(), G.s); return w ? { map: w.map, npc: id } : null; },
  text() { const a = this.active(); if (!a) return ''; const [, to] = this.job(a), w = this.where(to); return `Errand: find ${NPC[to].name}${w ? ` · ${mapDef(w.map).name}${w.now ? '' : ' (another time of day)'}` : ''}`; },
  onTalk(id) { const a = this.active(); if (!a || this.job(a)[1] !== id) return null; const [from, , , thanks] = this.job(a); a.done = 1; G.s.err.on = -1; G.s.stats.errands = (G.s.stats.errands || 0) + 1; const pay = 8 + (AsteriaTime.day % 5); Eco.cash(pay); G.Engine.bond(id, 1); G.Engine.bond(from, 1); if (G.Aware) { G.Aware.remember(id, 'helped', 'errand'); G.Aware.remember(from, 'helped', 'errand'); } Score.add(35, 'Errand'); A.sfx('coin'); return ['- You hand over the delivery.', `${id}.${thanks}`, `- Errand complete. *+$${pay}*, and two people think well of you.`]; },
  board(note) {
    const e = this.today(), p = UI.panel('Town Notice Board', '', { name: 'errands' }), draw = () => {
      p.body.innerHTML = `${note ? `<p class="lead">${esc(note)}</p>` : ''}<h4>Today's errands</h4><div class="qlist">${e.list.map((q, i) => { const [from, to, txt] = this.job(q), w = this.where(to); return `<button class="sel row" data-i="${i}" ${q.done ? 'disabled' : ''}>${ic(q.done ? 'check' : 'bag')}<span>${esc(txt)}<small>${esc(NPC[from].name)} → ${esc(NPC[to].name)}${w ? ` · ${esc(mapDef(w.map).name)}` : ''}</small></span><em>${q.done ? 'Done' : e.on === i ? 'Carrying' : 'Accept'}</em></button>`; }).join('')}</div><p class="dim">Take one at a time. New errands every morning. ${G.s.stats.errands || 0} done so far.</p>`;
      p.body.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { e.on = e.on === +b.dataset.i ? -1 : +b.dataset.i; A.sfx('item'); draw(); UI.refocus(); G.Engine.drawHud(true); }; });
    }; draw(); UI.refocus();
  },
};
