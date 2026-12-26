// Split storylines, lore dossiers and the dark side of Halden: the 1987 record nobody wanted typed.
// Everything is optional and non-blocking: side paths run from the Pause Menu / Phone once unlocked.
import { G, esc } from '../core/context.js';
import { AudioEngine } from '../core/audio_engine.js';
import { AsteriaTime } from '../core/asteria_time.js';
import { Score } from '../gameplay/score_levels.js';
import { UI, el } from '../ui/ui_kit.js';
import { Msg } from '../ui/message_window.js';
import { ic } from '../world/art_icons.js';

export const PATHS = [
  { id: 'lantern', n: 'The Lantern Circle', icon: 'lantern', gate: 22, col: '#ffd670', sub: 'Obi & Lotte · craft, festival and belonging',
    desc: 'Obi keeps making one extra frame every year. Lotte keeps rewriting the gate roll. Together they are quietly keeping a promise nobody officially made.',
    beats: [
      ['obi.h You found the spare frame note too, didn\'t you?', 'obi.n My gran made twenty-four every year. I thought it was a habit. It was a tally.', 'me.n Who was the twenty-fourth?', 'obi.w I don\'t know. But if I stop making one, nobody will ever have somewhere to stand.'],
      ['lotte.n I used to think the gate count was my job because I was good at lists.', 'lotte.d It was because I was the one who noticed the empty space. Nobody else wanted to write it down.', 'me.n You were nine.', 'lotte.n I know. I still have the first sheet. In pencil, with stars.'],
      ['obi.h Okay. New rule: twenty-four frames, and ALL of them get a name.', 'lotte.n Or a space reserved for one. I made a form.', 'me.h That is the nicest form I have ever seen.', '- You hang the extra lantern together. It burns the steadiest of all.'],
    ] },
  { id: 'archive', n: 'The Carbon Copy', icon: 'paper', gate: 34, col: '#9fd0ff', sub: 'Dario, Hana & Ines · the papers that were buried',
    desc: 'The county archives had a second letter for 1987, marked "DO NOT BIND". Somebody in Halden kept the key to that cabinet for forty years.',
    beats: [
      ['ines.x In 1988 someone requested that the October minutes be moved from the public shelf to the sealed annex.', 'ines.n The form was signed by three people. Two of them are still in town. One of them is your principal.', 'me.s Why?', 'ines.n Because a page with a blank line is worse than a missing page. A missing page can be called an accident. A blank line is a choice.'],
      ['dario.n I found the printer\'s carbon. The original had TWELVE names, typed, and a thirteenth line ruled in blue ink.', 'dario.n Different nib. Different hand. Somebody added that line on purpose, after the meeting.', 'hana.n Then she was already being counted. Just not by us.'],
      ['ines.h I have arranged a public reading in the Old Town Archive. No locked annex. No sealed minutes.', 'dario.n Front page. "THE LINE THAT WAS DRAWN ON PURPOSE."', 'me.n Print it exactly as you found it.', 'dario.h Every empty space, every word.'],
    ] },
  { id: 'ward', n: 'The Ward We Keep', icon: 'charm', gate: 54, col: '#a9d6ff', sub: 'Sister Claire & the 1964 line · protection without violence',
    desc: 'In 1964 the town formed a hand-to-hand line to save its records from a fire. In 1987 the same town formed a line of silence. The chapel remembers both.',
    beats: [
      ['claire.n Twenty-two years before the fog, people stood in a line out there and passed folders through flames.', 'claire.n Somebody asked me why a chapel caretaker talks about paperwork.', 'me.n Why do you?', 'claire.h Because paperwork is how a town says "I saw you." Fire and fog are both very good at erasing that.'],
      ['arthur.n Nobody told us to form that line. We just... did. Baker, priest, men from inside, all of us.', 'arthur.n I used to think I remembered who held my left hand. I don\'t. I remember that it was warm.'],
      ['claire.n The silver charm does not fight. It interrupts forgetting. Say the name, hold the light, and the room has to remember its own shape.', 'claire.h That is the whole ward, child. Not a spell. A promise with witnesses.'],
    ] },
  { id: 'case3', n: 'The Museum Case', icon: 'paper', gate: 40, col: '#ffd670', sub: 'Sable, Ivo & the case with no label',
    desc: 'The museum keeps one photograph nobody labelled. The lighthouse keeper remembers a different version of the same night, and the two of them have never met.',
    beats: [
      ['sable.n Case three. 1987. The festival lantern photograph. There is a figure at the edge of the frame and I have never labelled her.', 'me.n Because you do not know who she is.', 'sable.n Because I know exactly who she is, and the label would start an argument I cannot win.'],
      ['ivo.h Your light was painted white in 1987. A boy wrote to the town asking why the harbour had thirteen lamps and the hill had one.', 'me.n What did the town say?', 'ivo.h Nothing. They sent the letter to the museum. It is in a case with no label, because that is where things go that nobody answers.'],
      ['sable.n I am going to label it. Elin Marsh. Nine doors from the school, never on the register.', 'me.n That will start something.', 'sable.h Good. Something is what is missing. A name in a drawer is not the same as a name on a wall.'],
    ] },
  { id: 'shadow', n: 'The Other Register', icon: 'eye', gate: 47, col: '#ff8a9a', dark: true, sub: 'The truth about the Halloran mirror · the dark side of Halden',
    desc: 'Some doors were not locked to keep people out. They were locked to keep one girl\'s name from getting out. The cost of that silence was paid by everyone.',
    beats: [
      ['- *The sealed annex, November 1987.* A school secretary is asked to destroy one carbon copy. She keeps it in her desk drawer for thirty-nine years.', 'halloran.d They told me it would be "kinder" to leave the line blank. Do you know what a blank line does to a child, {n}?', 'me.n It makes them a rumour instead of a person.'],
      ['- Aldine\'s council minutes, page four: "The gate was counted at 23 in, 23 out. A further child was observed on the pier but was not enrolled and therefore was not entered."', 'aldine.d I typed those words. I was twenty-two and I wanted to keep my job.', 'aldine.d Every October I ordered one extra ribbon. I never told anyone why. I couldn\'t even tell myself.'],
      ['- The ferry log, the crossing tag, the size of the raincoat in Locker 13. The pieces do not make a haunting.', 'me.d They make a girl who was never allowed to be missed.', '- *Elin Marsh. Nine doors from the school for four years. Present at every count, absent from every book.*'],
      ['- Behind the mirror, a pencilled note in a child\'s hand, pressed into the backing paper and never seen in daylight:', '- *"I rang the bell once for each of them. I was the one who came back. Please don\'t let them think I ran away."*', '- She never ran away. She walked eleven children through a flood, came home by ten, and found that her town had written her out of itself. Being forgotten is its own kind of tragedy.', 'me.h Then we will remember her properly. Out loud. In ink.'],
    ] },
];

// Deeper lore entries unlocked through books, conversation and discoveries.
export const LORE = [
  { id: 'pier', t: 'Why there is no Pier 13', gate: 15, text: 'Pier 13 was not destroyed by a storm. In the spring of 1988, the council voted to dismantle it so that the extra lamp would no longer have a place to stand. Men who had worked on it for thirty years took it apart plank by plank. Miss Frye kept the ferry log open on the night they finished, and wrote: "No sailings. No pier. No name."' },
  { id: 'bell', t: 'The Thirteen Rings', gate: 38, text: 'Mr. Grange rang the bell thirteen times on 17 October 1987: eleven children, Ms. Halloran, and the girl he saw holding the door. The council recorded twelve and asked him to "correct" his account. He corrected nothing. For thirty-nine years he wound the foyer clock every seventh day so it would not stop while nobody was watching.' },
  { id: 'coat', t: 'The Raincoat in Locker 13', gate: 29, text: 'It was a child\'s yellow raincoat, folded small, with a note in the pocket: "For the next one who gets wet." Locker 13 was assigned to no pupil in 1987. Bea found it dry on the inside, though the page beside it was still damp.' },
  { id: 'hollow', t: 'What a Hollow Actually Is', gate: 43, text: 'A Hollow is not the spirit of a person. Nobody in Halden is a monster. A Hollow is a *gap in the record* that has learned to walk — the shape a room takes when a name has been removed from it. It is lonely, not cruel. It only wants to be counted. That is why a light, a name, or an honest number makes it step back.' },
  { id: 'ribbon', t: 'The Thirteenth Ribbon', gate: 48, text: 'The faded ribbon behind the Manor clock was not a festival tag. It was the ribbon Elin tied around her own wrist to keep the eleven children together in the fog. She untied it only once she had seen every one of them through the school gate.' },
  { id: 'fire', t: '1964: The Line of Hands', gate: 53, text: 'The fire at Old Halden was small; the panic was large. The 1,964 folders were not rescued by firefighters alone but by an unorganised human chain stretching from the burning records room to the chapel steps. A child in that line grew up to become the woman who typed the 1987 minutes.' },
  { id: 'ward2', t: 'Salt, Silver and Saying It Out Loud', gate: 54, text: 'Sister Claire\'s charms are ordinary salts and tarnished silver from the chapel steps. They have no power by themselves. In her notebook: "The charm is a reminder. You cannot protect a place by fear of the dark. You protect it by refusing to let anyone be erased."' },
  { id: 'grave', t: 'The Third Row of Greenhill', gate: 40, text: 'The oldest graves in Halden stand in the third row of Greenhill, behind a wall that was built after them. Hattie Rook has never been told why, and has never asked. She straightens the headstones anyway, every week, including the ones with no name.' },
  { id: 'case3', t: 'Case Three', gate: 40, text: 'The museum 1987 lantern photograph shows the school festival from the roof: a courtyard of light, and at the far edge, half out of frame, a girl in a yellow raincoat holding a door open for nobody. The museum has owned it since the town decided it was "a nice picture".' },
  { id: 'glass', t: 'Crate Fourteen', gate: 42, text: 'The Glasshouse began as a school greenhouse in 1889 and became a public collection when the school gave the seeds away. One crate, number fourteen, arrived in October 1987 with a note that said only: "Seed from the school. No label. Do not throw away." The ferns in it have never flowered. They have simply continued.' },
  { id: 'light', t: 'One Light, Not Two', gate: 45, text: 'The light on Beacon Hill was painted white in 1987 so that no sailor would mistake it for a harbour lamp and count thirteen. Ivo Strand has repainted it every spring for forty years. The lighthouse log records one line every night: "All clear. One light, not two."' },
  { id: 'baths', t: 'The Old Baths', gate: 45, text: 'The public baths closed in 1964, two years after the fire at Old Halden, because the town could not afford the heating. Bram Ivers has kept it locked and the water changed ever since. He insists the pipes are the reason. The pipes are 120 years old and very poor at explaining things.' },
  { id: 'elin', t: 'Elin Marsh, 2-B (almost)', gate: 55, text: 'Born 1977. Lived nine doors from Asteria International School with her grandmother, who cleaned the harbour office. She was never enrolled because the family moved between the coast and the county line, and because the school\'s register had no column for children who were only there in the afternoons. She knew every class by heart. She held the door. She came home by ten.' },
  { id: 'tides2', t: 'What Lives in Fog', gate: 76, text: 'From Sister Claire\'s list, second page. “They are not the dead. I want to be very firm about that, because people get their hopes up. A Fogling is what gathers where nobody has looked for a while. A Wader is somebody\'s dread of Thursday. A Lampeater was a kindness, once, that never got thanked. You do not beat them. You turn up, with a light, and they remember that they are only weather.”' },
  { id: 'remainder', t: 'A Town\'s Remainder', gate: 81, text: 'Halden has counted itself every year since 1702, and it has always come to a good round number. This is unusual. Mr. Pryce has worked it out. In three hundred years, the odds against that are longer than the page. “Either we are the tidiest town on earth,” he says, “or else we have been leaving people off.” He has underlined *people*.' },
  { id: 'ticket', t: 'One Adult, One Half Fare', gate: 85, text: 'The harbour police file on Tobias Strand is four pages long. Page one is a description. Page two says that both of the parents had been “at pains to be reasonable”. Page three is a list of everywhere that was searched. The pier is not on it. Someone has written in the margin: “Pier 13 no longer exists. No need.” Page four is blank, and has been folded, as if somebody had meant to come back to it.' },
  { id: 'white', t: 'Two Coats of White', gate: 87, text: 'Receipt, Halden Hardware, 11 November 1987. Marine gloss, white, two tins. Paid by the Harbour Committee. On the back, in Ivo Strand\'s hand: “Did the second coat today. T. asked why. Told him to write to them. *He has beautiful handwriting.*”' },
  { id: 'between', t: 'The Between', gate: 81, text: 'Nobody made it. As far as Elin can tell, it is just what you get if enough people have stood in a doorway and not been able to decide. She says that you can hear them, a bit, if you sit on the bench. They are all saying “um”.' },
  { id: 'oon', t: 'The Other Keeper', gate: 93, text: 'From the light log, in a hand that is mostly angles. “All clear. All clear. All clear. There is a *new one*, far off. It goes round. It is a good colour. I shall wave. All clear. They have painted it. I hope that they are all right. All clear. All clear. All clear. They have taken the paint off! I shall wave with both.”' },
];

export const Branch = {
  open(id) { const p = PATHS.find((q) => q.id === id); return !!(p && G.s && G.s.f.main >= p.gate); },
  done(id) { return !!(G.s && G.s.branches && G.s.branches[id]); },
  menu() {
    const unlocked = PATHS.filter((p) => this.open(p.id));
    const p = UI.panel('Side Stories & Deeper Lore', `<p class="lead">The main story has one path. These branches explore who kept the silence, who broke it, and what Halden owes the girl in line thirteen.</p>
      <div class="qlist">${PATHS.map((q) => { const ok = this.open(q.id), d = this.done(q.id); return `<button class="sel row" data-b="${q.id}" ${ok ? '' : 'disabled'}>${ic(q.icon)}<span>${ok ? esc(q.n) : 'Locked'}<small>${ok ? esc(q.sub) : `Unlocks after Chapter ${Math.min(14, Math.floor(q.gate / 4) + 1)}`}</small></span><em>${d ? 'Revisit ✓' : ok ? 'Play' : '·'}</em></button>`; }).join('')}</div>
      <h4>Lore dossiers</h4><div class="qlist">${LORE.map((l) => { const ok = G.s.f.main >= l.gate; return `<button class="sel row" data-lore="${l.id}" ${ok ? '' : 'disabled'}><span>${ok ? esc(l.t) : 'Sealed record'}<small>${ok ? 'Tap to read' : 'Keep playing'}</small></span></button>`; }).join('')}</div>`, { name: 'branches' });
    p.body.querySelectorAll('[data-b]').forEach((b) => { b.onclick = () => this.play(b.dataset.b); });
    p.body.querySelectorAll('[data-lore]').forEach((b) => { b.onclick = () => { const l = LORE.find((q) => q.id === b.dataset.lore); UI.panel(l.t, `<p class="lead">${esc(l.text)}</p>`, { name: 'lore' }); }; });
  },
  async play(id) {
    const p = PATHS.find((q) => q.id === id); if (!p || !this.open(id)) return;
    UI.closeAll(); G.Engine.busy = true; AudioEngine.bgm(p.dark ? 'quiet' : 'chapel');
    const beat = (G.s.branchStep && G.s.branchStep[id]) || 0;
    await Msg.run(p.beats[beat % p.beats.length]); Msg.hide();
    G.s.branches = G.s.branches || {}; if (!G.s.branches[id]) { G.s.branches[id] = 1; Score.add(120, `Side story: ${p.n}`); UI.toast(`Side story complete: ${p.n}`, 'star'); }
    G.s.branchStep = G.s.branchStep || {}; G.s.branchStep[id] = beat + 1;
    G.Engine.busy = false; G.Engine.music(); G.Engine.autosave();
  },
};
