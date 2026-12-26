// Side cases and town papers. Optional, never required, and played out in the world: each step has a person or a place.
// Progress lives in the notebook (s.nb.side[id] = the step you are on, or steps.length once it is closed).
import { G, esc } from '../core/context.js';
import { Score } from '../gameplay/score_levels.js';
import { UI } from '../ui/ui_kit.js';
import { ic } from '../world/art_icons.js';
import { at } from './story_chapters.js';
import { Notebook } from '../campaign/evidence.js';

const P = (o, where, s) => ({ o, at: where, s });
export const CASES = [
  { id: 'gerald', n: 'The Admirable Gerald', icon: 'star', gate: at(2), sub: 'Juno and a kite', where: 'Juno, Riverside Park', steps: [
    P('Juno has lost a kite. Find her in Riverside Park.', ['riv', 'juno'], [
      "juno.d GERALD'S GONE.", "me.n Who's Gerald?", "juno.x My *kite*. He's red. He went over the hill and he didn't say goodbye.", "juno.n I had six and now I've got five. And one, because he's coming *back*.",
      "- You ask which way the wind was going. She licks a finger, holds it up, and points at the entire sky.", "juno.n The lighthouse. He likes tall things."]),
    P('Ask Ivo at the lighthouse on Beacon Hill whether he has seen a red kite.', ['bhi', 'ivo'], [
      "ivo.n Red. Aye. It came in at the lamp-room window at twenty past two, and we both got a fright.", "- It's on his table. He has mended the spar with a splint, and a bandage, and what looks like a real sling.",
      "ivo.n The knot had gone. Whoever tied it on didn't know a round turn from a shoelace.", "- You have a library book about that. You have had it since 1991.", "ivo.h Show her. It's a good knot. A boy showed it to *me*, funnily enough. Years back, on the ferry steps. He was very strict about it."]),
    P('Take Gerald home to Juno, and show her the knot.', ['riv', 'juno'], [
      "juno.s GERALD! What happened to your ARM?", "- You sit in the grass with the book open. It takes nine goes. She does the last one by herself, with her tongue sticking out.", "juno.h It says who had it before. In the back. *P.D., and N.D. when she lets him.*",
      "juno.n Who's N.D.?", "me.n Somebody who was good at knots.", "juno.h Then he can have a go of Gerald. If he wants."]) ] },
  { id: 'aisle', n: 'Aisle Two', icon: 'moon', gate: at(3), sub: 'Theo, the night shift and some footsteps', where: 'Theo, Asteria Mart, after six', steps: [
    P('Theo hears footsteps in the mart at night. Ask him.', ['mrt', 'theo', [14, 4, 'down']], [
      { time: [21, 0] }, "theo.n so. eleven o'clock. aisle two. *step, step, step.* i go and look and there's noodles.", "theo.n i'm not scared. i just say goodnight to it. it seems rude not to.", "me.n Every night?",
      "theo.n every night there's a big tide. ...huh. i've never said that out loud before. *every night there's a big tide.*", "- You both look at the floor of aisle two. It's only a floor."]),
    P('Something under the mart moves with the tide. Bram knows the old pipes. The Old Baths.', ['bt', 'bram'], [
      "bram.n The mart? That's over the culvert. There's an iron flap down there, big as a door. When the tide pushes, it lifts and drops. Lifts and drops.", "me.n Like footsteps.", "bram.h Exactly like. There's one under the school, too. We had a plumber leave the *priesthood* over that one.",
      "bram.n It all goes back to the flood works. Everything under this town goes back to the flood works."]),
    P('Tell Theo what his ghost is.', ['mrt', 'theo', [14, 4, 'down']], [
      { time: [22, 40] }, "theo.n a *flap*.", "me.n An iron flap.", "- *Step. Step. Step,* says aisle two.", "- He listens to it, with his head on one side.", "theo.n you know what, i preferred it when it was somebody.",
      "theo.n ...night, flap.", "- That's one ghost explained. It's a good feeling. You're a little surprised by how much you'd wanted it to be more."]) ] },
  { id: 'misses', n: 'Forty-One Near Misses', icon: 'quest', gate: at(4), sub: 'Peg, the crossing and a very loud song', where: 'Peg, Lantern Street', steps: [
    P('Peg wants somebody with a notebook. Lantern Street crossing.', ['lane', 'peg'], [
      "peg.x You. Notebook. Come here.", "peg.n Forty-one near misses in my career. I've got them all written down, and Tessa at the transit board won't read it because it's on the backs of envelopes.", "- She gives you a shoebox. It *is* on the backs of envelopes.",
      "- You sort them on the kerb. Thirty of the forty-one are at the same spot, on the same kind of night. Wet, late, and in November."]),
    P('Show Tessa the envelopes. Station Plaza.', ['stn', 'tessa'], [
      "tessa.n Thirty in *November*? Is it ice?", "me.n It's people. They stop in the middle of the road. They hear something.", "tessa.w Hear what?", "- You look at your notes. *Lady stopped, said “listen”. Man stopped, said “is that singing”.*",
      "tessa.n ...There's a grating there. It comes up from the old tunnel. Sound comes up. I'll have it covered.", "- She writes COVER GRATING. She looks at it, and crosses out *cover*, and writes *light*.", "tessa.n I'll put a lamp on it. If people are going to stop, they'd better be seen."]),
    P('Tell Peg.', ['lane', 'peg'], [
      "peg.h A lamp! Sixty years I've been asking for a lamp!", "me.n Peg? You were in the shelter. On the night of the flood.", "peg.n I was. I'm the loud one. I started it, the singing. I've got a voice like a gate, and I thought, well, if I sing, nobody'll hear the...",
      "- She presses the button. There aren't any cars. She waits for the light all the same.", "peg.n The water. Nobody'd hear the *water*.", "- She crosses over when it says so, with her back very straight."]) ] },
  { id: 'lightlog', n: 'One Light Where There Shouldn\'t Be', icon: 'lantern', gate: at(7), sub: 'Marit, Ivo and Miss Frye', where: 'Marit, school roof', steps: [
    P('Marit has found something in the old harbour logs. School roof.', ['obs', 'marit', [12, 11, 'up']], [
      { time: [18, 30] }, "marit.n I compare my lamp log with the lighthouse's. For fun. ...It is fun.", "marit.n There's one night they don't have the same number. My grandmother has twelve. The lighthouse has twelve *and a query*. The twenty-third of November, 1991.",
      "marit.n He's put a time. Twenty to one. The gate had been shut for three quarters of an hour."]),
    P('Ask Ivo what he saw. Beacon Hill lamp room.', ['bhi', 'ivo'], [
      "- He turns two pages at once. You put your hand flat on the book, and turn one back.", "ivo.d *00:40. Lamp at culvert mouth. Five short, one long. Repeats.*", "ivo.n Now, that's not a ship's signal. I looked it up. I looked in every book I've got.",
      "ivo.n I rang down to the harbour office. A man told me it was debris. He said, *debris*, and I wrote down *debris*.", "- It's there. The word has been gone over so many times that it has come through on the next night.",
      "ivo.d Debris doesn't repeat."]),
    P('Miss Frye was in the harbour office that night. Ask who took the call.', ['hrb', 'frye'], [
      "frye.n I took it. I wrote it on a slip. I carried it across the yard to Mr. Blackwood, and he read it, and he put it in his pocket.", "frye.d He said, “Thank you, Miss Frye.” He was always very correct.", "me.n Did you know what it was?",
      "frye.d I knew that he put it in his *pocket*, {n}.", "- She opens the log at a clean page, and writes the date, and then she writes it all down. It takes her a quarter of an hour. She signs it with her whole name.", "frye.n Give that to Miss Solberg. Tell her that the logs agree now."]) ] },
  { id: 'down', n: 'Put the Camera Down', icon: 'photo', gate: at(8), sub: 'Tam and her grandmother', where: 'Tam, the darkroom', steps: [
    P('Tam hasn\'t come out of the darkroom all day.', ['drk', 'tam', [5, 3, 'up']], [
      "tam.n there's a second negative. same night. i didn't tell you.", "- She hasn't printed it. She holds the strip up to the red light, so that you can see it the wrong way round. A door. A hand on it, flat, from this side.",
      "tam.n it's hers. it's gran's own hand. she'd gone up to the door. and she still had the camera. she'd got her hand on it, and she took a *picture* of it.", "tam.w i do that. {n}, that's what i *do*."]),
    P('Tam wants to show it to somebody who was there. Find Ms. Halloran.', ['c2b', 'halloran', [8, 1, 'down']], [
      { time: [16, 10] }, "- Ms. Halloran looks at it for a long time.", "halloran.n I remember her. She'd been told to sit down three times. She was the only one apart from me who went anywhere near it.",
      "tam.w she took a *photo*.", "halloran.n She took a photograph of the only thing in that building that was true. And then she was frightened of it for the rest of her life. I'd call that a witness, Tam. I wouldn't call it nothing.",
      "halloran.n But, yes. She could have put it down. So could we all."]),
    P('Go up on the roof with Tam.', ['obs', 'tam', [12, 12, 'up']], [
      { time: [18, 20] }, "- It's a good sunset. It's a stupidly good sunset. You wait for the click, and it doesn't come.", "tam.n i left it downstairs.", "me.s On *purpose*?", "tam.h don't make it weird.",
      "- You both look at it, with your actual eyes, until it's gone. Later on neither of you can agree about what colour it was."]) ] },
  { id: 'whist', n: 'A Game for Three', icon: 'chess', gate: at(12), sub: 'Pryce, Silas and Mr. Halik', where: 'Mr. Pryce, Class 2-A', steps: [
    P('Mr. Pryce would like to ask someone something, and would like you to do it.', ['c2a', 'pryce'], [
      "pryce.w It's a social matter. I am told you're good at those.", "pryce.n Mr. Halik knew Voss. I've been trying to ask him about it for a week, and I keep talking to him about radiators.", "pryce.n Would you find out if he plays?"]),
    P('Ask Mr. Grange whether he plays chess.', ['main', 'grange', [11, 3, 'down']], [
      "grange.n Chess? No. Marten tried. He said I'd an honest face and there was no use in it.", "grange.n Cards, though. He taught us all a thing at cards. You need three. We never had less than six, so it was murder.",
      "grange.h I've not played it since. ...Has that fella with the arcade ever learned cards, d'you know? He looks like he'd be a terrible loser."]),
    P('Tell Silas he is wanted above ground.', ['tok', 'silas'], [
      "silas.x Upstairs? With *people*? In the *day*?", "me.n It's in the boiler room. It's practically a cave.", "silas.n ...What are the stakes?", "me.n Tokens.",
      "- He's got his jacket on before you've finished the word.", "- You hear them through the boiler-room door that night as you go by. Somebody is accusing somebody else of cheating. All three of them sound delighted about it."]) ] },
];

// Papers of the town. They unlock as the story reaches them, and none of them is needed.
export const LORE = [
  { id: 'official', t: 'The Surge: the town\'s own account', gate: at(4, 3), text: 'From the back of the Count programme, reprinted every year. “On the night of 23 November 1991 the sea came over the harbour wall. By the light of hand lamps the people of the lower town were led up through the old flood tunnel to the school. Mr. E. Blackwood gave the order to close the gate at 11:52 p.m., when the last of the two hundred and twelve had been counted through. Not one was lost. Every year we are counted again, in thanks.”' },
  { id: 'works', t: 'Halden Flood Works', gate: at(3), text: 'Built in 1902, after a bad winter. One tunnel, one gate and one wheel, running under the lower town from the harbour to the cellars of Blackwood Manor. The gate shuts from the upper side only. The engineer had asked for a second wheel on the lower side. The minute book says, “Not thought necessary, as nobody would be there.”' },
  { id: 'fire', t: 'The line of 1964', gate: at(2), text: 'When the records office at Old Halden House caught fire, the whole town made a line and passed 1,964 folders out by hand. Not one was lost. It is the proudest thing Halden ever did. There is no folder for anyone who rented a room. Nobody noticed that at the time. There was nothing in the smoke to notice.' },
  { id: 'theories', t: '"And one": four explanations', gate: at(6), text: 'Collected by I. Vale. (1) A fisherman\'s charm, c.1702, to confuse the sea about how many it was owed (museum tea towel). (2) One for the pilot, who was never paid (Mr. Emre Kaya). (3) One for the devil, so he won\'t take one himself (Mrs. Aldous, who enjoyed telling me). (4) “It\'s just manners” (everyone else). I have now read the parish count for 1889, the lamp log for 1911, the ferry returns to 1990, and the ringer\'s own book. Nobody says it. Not once. It isn\'t old. It\'s just been said by old people.' },
  { id: 'rates', t: 'Who is a household?', gate: at(7, 2), text: 'Rates Book, Lower Town, 1991, first page. “A HOUSEHOLD is a dwelling with a door upon the street, a number, and a person liable. Lodgers, boarders, seasonal hands and persons residing over premises are not to be entered, there being no column for them.” Someone has written in the margin, in pencil: “Then make a column.” It has been rubbed out, but not well.' },
  { id: 'claire', t: 'Sister Claire\'s list', gate: at(3, 3), text: 'Pinned up inside the vestry cupboard. “What it is NOT. Not the dead. Not a judgement. Not hungry. WHAT I THINK. If enough people agree not to have heard something, the not-hearing has to go somewhere. The one with no face is looking away. The one with the bandage heard, and did nothing about it. The pale one only moves while your back is turned. The one with the bell is still counting. WHAT HELPS. A light. A door. Saying it.”' },
  { id: 'blackwood', t: 'Edmund Blackwood, 1928-2003', gate: at(7, 6), text: 'Chairman of the harbour council for thirty-one years. He paid for the clinic roof. He paid for the third row, too, in cash, and asked Hattie Rook not to enter it. In his last winter he had the fireplace in the hall sealed from the inside, and the housekeeper said that he had started to leave the front door open at night, in all weathers, and could not be made to say why. The stone says: *He kept us safe.* Most of the people under the stones nearby would have agreed with that.' },
  { id: 'after', t: 'The new form', gate: at(12), text: 'School enrolment form, revised. Drafted by H. Ishikawa, amended by L. Brandt, stained by O. Adeyemi. Box 4, *Address*, has been moved to the back. Box 1 now reads: *Who are you, and who would notice?*' },
];

export const Branch = {
  gate(c) { return G.s.f.main >= c.gate; },
  step(id) { return Notebook.nb().side[id] || 0; },
  done(id) { const c = CASES.find((q) => q.id === id); return !!c && this.step(id) >= c.steps.length; },
  // Steps now in play. A case that has not been started offers its first step to whoever begins it.
  active() { return CASES.filter((c) => this.gate(c) && this.step(c.id) > 0 && !this.done(c.id)).map((c) => ({ c, st: c.steps[this.step(c.id)] })); },
  offer(npc, map) { return CASES.find((c) => this.gate(c) && this.step(c.id) === 0 && c.steps[0].at[1] === npc && c.steps[0].at[0] === map) || null; },
  start(c) { Notebook.nb().track = `S:${c.id}`; return { side: c, st: c.steps[0], map: c.steps[0].at[0], npc: c.steps[0].at[1] }; },
  advance(c) {
    const n = Notebook.nb(); n.side[c.id] = this.step(c.id) + 1;
    if (this.done(c.id)) { if (n.track === `S:${c.id}`) n.track = null; Score.add(160, 'Side case closed'); UI.toast(`<b>Side case closed</b> · ${esc(c.n)}`, 'star', 4200); return true; }
    n.track = `S:${c.id}`; return false;
  },
  menu() {
    const nb = Notebook.nb(), p = UI.panel('Side Cases & Town Papers', '', { name: 'branches' });
    const draw = () => {
      p.body.innerHTML = `<p class="lead">Nothing here is needed to finish the story. It is only what else is going on.</p><div class="qlist">${CASES.map((c) => {
        const ok = this.gate(c), i = this.step(c.id), d = this.done(c.id), on = nb.track === `S:${c.id}`;
        return `<button class="sel row" data-c="${c.id}" ${ok && !d ? '' : 'disabled'}>${ic(d ? 'check' : c.icon)}<span>${ok ? esc(c.n) : 'Not yet'}<small>${!ok ? `From Chapter ${Math.floor(c.gate / 20)}` : d ? 'Closed' : i ? esc(c.steps[i].o) : `Start: ${esc(c.where)}`}</small></span><em>${d ? '✓' : on ? 'Tracking' : ok ? 'Track' : ''}</em></button>`; }).join('')}</div>
        <h4>Town papers</h4><div class="qlist">${LORE.map((l) => { const ok = G.s.f.main >= l.gate; return `<button class="sel row" data-lore="${l.id}" ${ok ? '' : 'disabled'}>${ic('paper')}<span>${ok ? esc(l.t) : 'Not found yet'}</span></button>`; }).join('')}</div>`;
      p.body.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => { const c = CASES.find((q) => q.id === b.dataset.c), k = `S:${c.id}`; nb.track = nb.track === k ? null : k; G.Engine.placeNpcs(true); G.Engine.drawHud(true); draw(); UI.refocus(); }; });
      p.body.querySelectorAll('[data-lore]').forEach((b) => { b.onclick = () => { const l = LORE.find((q) => q.id === b.dataset.lore); UI.panel(l.t, `<p class="lead">${esc(l.text).replace(/\*(.+?)\*/g, '<em>$1</em>')}</p>`, { name: 'lore' }); }; });
    };
    draw(); UI.refocus();
  },
};
