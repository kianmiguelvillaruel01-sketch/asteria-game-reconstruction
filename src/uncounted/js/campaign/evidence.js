// The Uncounted: clue ledger and deductions. Truth first, clues second (see docs/STORY_BIBLE.md).
// Every clue: t title, src who or what said it, d what it actually says, at where it can be re-read.
// The notebook records what was said, never what it means. Meaning is the player's job.
import { G } from '../core/context.js';

export const CLUES = {
  roll: { n: 'U01', t: 'Nineteen in the room, twenty on the screen', src: 'Ms. Halloran, first registration', d: 'There are nineteen pupils in 2-B and nineteen hooks. The new school register says twenty. No name is missing and nobody is absent.', k: 'school' },
  andone: { n: 'U02', t: '"And one"', src: 'Everybody', d: 'In Halden you count a thing and then you say "and one". People, buses, biscuits. Nobody could tell me why. Ms. Halloran is the only person I have heard leave it off.', k: 'town' },
  card6: { n: 'U03', t: 'Six cards to one household', src: 'My student card', d: 'Small print on my new card: "Cards issued to this household: 6." I have only ever been given one. I live in a room over a street, and rooms over the street have no house number.', k: 'record' },
  book: { n: 'U04', t: 'A book I have had since 1991', src: 'Hana, library desk', d: '"Knots and Splices for Young Mariners." On loan to my card. Due back 2 December 1991. Signed out by someone with the initials P.D.', k: 'record' },
  bus: { n: 'U05', t: 'Eleven thousand bus rides', src: 'Milo, Number Five', d: 'My pass has 11,904 rides on it. All the same trip: first bus of the morning, Saltmarsh to the harbour. The drivers punch one extra ticket on that run and leave seat four empty.', k: 'record' },
  score: { n: 'U06', t: 'Third place, NIC', src: 'Devon, the kiosk cabinets', d: 'Comet Guard, third place, 88,150 points, initials NIC. The board gives a date and a time: 21 NOV 91, 18:07. It is filed under my card.', k: 'record' },
  loaf: { n: 'U07', t: 'A standing order for A.O.', src: 'Marta, Morning Loaf', d: 'One heel loaf, every Saturday, initials A.O., marked PAID. Nobody collects it. It is gone by Monday.', k: 'record' },
  chess: { n: 'U08', t: 'White to move', src: 'Mr. Pryce', d: 'According to the register I am thirty-four years into a chess game with Mr. Pryce, under the initials M.V. The board is in his cupboard. He asked me not to touch it.', k: 'record' },
  clinic: { n: 'U09', t: 'Expecting, apparently', src: 'Nurse Boyle', d: 'My medical file says I am due in February. She said I look well on it.', k: 'record' },
  box12: { n: 'U10', t: 'Twelve boxes', src: 'Hana', d: 'She packed eleven boxes of old records for scanning in the summer. The system took in twelve. Mr. Grange carried them up.', k: 'school' },
  wedge: { n: 'U11', t: 'The door wedge', src: 'Mr. Grange', d: 'Oak, handmade. He puts one under every door in the school and gives them away. Two letters are burned into the underside, worn nearly smooth.', k: 'town' },
  gap: { n: 'U12', t: 'The gap in the photographs', src: 'Tam, the darkroom', d: 'Every class photo since 1992 leaves a space at the right-hand end. The 1990 photo does not. The 1991 frame is on the wall with nothing in it.', k: 'school' },
  chat: { n: 'U13', t: 'The twentieth member', src: 'Lotte', d: 'The class chat has nineteen people and twenty members. The extra one has no picture. She removes it every day and the system puts it back by lunch.', k: 'record' },
  quiet: { n: 'U14', t: 'What the Quiet Hour can and cannot do', src: 'Sister Claire', d: 'It starts at 11:52 at night. It starts low, near the water. It cannot hurt you, it can only leave you out. It has never told anyone a thing that nobody living knew.', k: 'town' },
  stamps: { n: 'U15', t: 'Thirty-four stamps', src: 'The paper loan card', d: 'The overdue book has been renewed by hand every year. The register is only four months old. The newest stamp is from this week.', k: 'record' },
  k_nora: { n: 'U16', t: 'The girl by the radiator', src: 'Nora Sterling', d: 'About sixteen. Cold hands. Wanted the knots book for her little brother. No proof of address, so Nora left the address blank. Last in on Thursday 21 November 1991. Nora renews the book so she never has to write "Withdrawn".', k: 'witness' },
  k_silas: { n: 'U17', t: 'The boy with one token', src: 'Silas Crane', d: 'Nine or ten. One token every Thursday, and he could make it last an hour. He was coming back on Saturday to beat second place. Silas changes the battery every year with the power on, so the board never forgets.', k: 'witness' },
  k_marta: { n: 'U18', t: 'The woman who liked the crust', src: 'Marta, from her mother', d: 'She ate the heel of the loaf standing at the counter. She said the baby liked it. Marta leaves the loaf on the harbour wall where Fish Row used to be.', k: 'witness' },
  k_milo: { n: 'U19', t: 'The man with exact change', src: 'Milo, from old Reg', d: 'A big man with hands like rope. First bus, every morning, exact change. He called the bus driver "Captain". One Monday he was not at the stop.', k: 'witness' },
  k_pryce: { n: 'U20', t: 'The man who cheated', src: 'Mr. Pryce', d: 'Voss, a retired deckhand. He moved his bishop while Pryce poured the tea. Pryce told the council he was missing. They wrote back: "We have no record of any person by that name."', k: 'witness' },
  surge: { n: 'U21', t: 'The Surge', src: 'Aunt Dell', d: 'The flood of 23 November 1991. Everybody in the lower town got out through the tunnel before the gate was shut. Two hundred and twelve. The Count every November is to celebrate it.', k: 'town' },
  blank: { n: 'U22', t: 'The blank household', src: 'Printed by Hana before my file closed', d: 'Six cards, all with the address left blank. The register decided that blank was a house. One card is mine. The other five were last used in the same week of 1991: library Thursday 18:02, arcade Thursday 18:07, Saltmarsh bus Thursday 18:05, bakery and clinic Friday.', k: 'record' },
  osei: { n: 'U23', t: 'Mr. Osei\'s sister', src: 'Mr. Osei, Asteria Mart', d: 'Ama. She came for the cannery season in 1991 and wrote home every week until she stopped. He asked at the council office in the spring. "We have no record of any person by that name."', k: 'witness' },
  ferry: { n: 'U24', t: 'Six singles', src: 'Miss Frye, the ferry log', d: 'September 1991, six one-way tickets, same address: Net Loft, Fish Row. T. Mazur. A. Osei. P. Duarte. N. Duarte, child. M. Voss. S. Halik. None of them bought a ticket home.', k: 'record' },
  loft: { n: 'U25', t: 'The Net Loft', src: 'Old Piet', d: 'A loft over Edmund Blackwood\'s net store on Fish Row. He let it to the season workers. It was not on the rates. Fish Row was pulled down in 1992.', k: 'town' },
  twice: { n: 'U26', t: 'Somebody was counted twice', src: 'Old Piet', d: 'Piet says a boy ran back for a cat and was ticked a second time, so the number came out right by mistake and the gate was shut one short. Mr. Blackwood told him so the next morning.', k: 'witness' },
  tally: { n: 'U27', t: 'The tally sheet', src: 'Halden Museum, the bravest sheet of paper in Halden', d: '212 names, 212 ticks, no name ticked twice. Margin note: "J. Mbeki back for cat. Already ticked, not counted again. H."', k: 'record' },
  list: { n: 'U28', t: 'Where the list came from', src: 'Top of the tally sheet', d: '"Copied from: Rates Book, Lower Town, households." It is a list of houses that pay rates, with the people in them.', k: 'record' },
  photo: { n: 'U29', t: 'The shelter at two in the morning', src: 'Tam\'s grandmother', d: 'The whole gym is singing. The children are asleep. Piet has his hands over his ears. One girl with a clipboard is not singing. She is looking at the door.', k: 'record' },
  knock: { n: 'U30', t: 'What Ms. Halloran said at the gate', src: 'Ms. Halloran', d: 'She said there was somebody knocking. Blackwood asked what the list said. It said 212. He asked how many she had. She had 212. He said, "Then it\'s the water." The knocking stopped at ten past four.', k: 'witness' },
  rent: { n: 'U31', t: 'The rent book', src: 'Blackwood\'s desk', d: '"Net Loft, Fish Row. 6 at £9. Cash. Not to be returned on the rates." The last payment is Friday 22 November 1991, the day before the flood.', k: 'record' },
  form: { n: 'U32', t: 'A place for Nico', src: 'Principal Aldine', d: 'She had an enrolment form in her tray: Nico Duarte, ten, to start in January 1992. She made the list. She typed the letters. Every year since, she has kept one extra line open in the register.', k: 'witness' },
  stones: { n: 'U33', t: 'Five in the third row', src: 'Hattie Rook, Greenhill', d: 'Five stones that say "Unknown, from the sea". They were brought to her on a Tuesday, together, with their hands folded. They were dry.', k: 'witness' },
  drain: { n: 'U34', t: 'Wages not collected', src: 'Bram, the Old Baths', d: 'The wages book: "S. Halik, boilerman. Week to 23 Nov 1991. Not collected." The baths drain comes up from the flood works. A thin man could get through it once.', k: 'record' },
  relief: { n: 'U35', t: 'A man with no name', src: 'Nurse Boyle, relief form', d: 'Sunday 24 November 1991, 05:20. Male, about 30, cuts to both hands, very cold. Would not give a name. Asked where he had come from, he said "the grange", meaning the barn. Somebody wrote it in the surname box.', k: 'record' },
  news92: { n: 'U36', t: 'The new caretaker', src: 'The Asterisk, January 1992', d: '"Our new caretaker has the juniors saying \'and one\' after every count. We asked him why. He said, so as not to leave anybody out. We do hope it catches on!" The museum says the custom is from 1702.', k: 'record' },
  song: { n: 'U37', t: 'The bar that is not in it', src: 'Soo-ah and Nikhil', d: 'In the school song everybody stamps: five, and a soft one. It is not in the 1988 songbook. On the 1992 recording it comes from the back of the hall, by the boiler door.', k: 'town' },
  halik: { n: 'U38', t: 'Five and a soft one', src: 'Stefan Halik', d: 'It is how they knocked at the Net Loft, so you knew it was family. He knocked it on the gate all night so they would know he was there. They knocked back.', k: 'witness' },
  wall: { n: 'U39', t: 'The register on the wall', src: 'Nico Duarte, aged ten', d: 'All present.', k: 'record' },
};
export const CLUE_IDS = Object.keys(CLUES);
const known = (id) => typeof id === 'string' && CLUE_IDS.includes(id);

// q the question, claims [text, reply when wrong], a the index that holds, sup clues that carry it, need how many.
export const DEDUCTIONS = {
  d1: { t: 'Whose record is this?', q: 'The register has one pupil too many, and it keeps handing me other people\'s lives. What has actually happened?', a: 1, need: 2,
    sup: ['card6', 'book', 'bus', 'score', 'loaf', 'chess', 'clinic'],
    claims: [['There is a pupil in 2-B whom nobody will admit to.', 'Then there would be a coat, and a chair, and somebody\'s mother. There is only paper.'],
      ['Old records have been joined to mine.', ''],
      ['The register is inventing things at random.', 'It is wrong the same way every time. The dates are all from one week in 1991. Random things do not keep a diary.']],
    out: 'It is not a person who is hiding. It is old paper, and somehow the register thinks the old paper is me.' },
  d2: { t: 'Who is keeping it up?', q: 'The register is four months old. The overdue book, the score, the loaf, the ticket and the chess game have all gone on for thirty-four years. How?', a: 2, need: 2,
    sup: ['stamps', 'k_nora', 'k_silas', 'k_marta', 'k_milo', 'k_pryce'],
    claims: [['The twentieth pupil is a ghost.', 'Ghosts do not own a date stamp, change a battery or bake.'],
      ['One person is behind all of it.', 'Nora has never met Silas. Milo had to ring a retired driver to find out why he does it. None of them knew about the others.'],
      ['Living people are doing it by hand, and each of them thinks they are the only one.', '']],
    out: 'Nobody is haunting Halden. Halden is doing it. Every one of them has been carrying the same secret, and none of them ever put it down where somebody else might see.' },
  d3: { t: 'One person?', q: 'Five cards, five sets of initials. Dario says it is one person avoiding something. What do the cards say?', a: 0, need: 2,
    sup: ['blank', 'k_nora', 'k_silas', 'k_marta', 'k_milo', 'k_pryce', 'clinic', 'score'],
    claims: [['They were five different people.', ''],
      ['One runaway, using five names.', 'At 18:02 a card was stamped at the school. At 18:05 one was punched on the Saltmarsh bus. At 18:07 one was used in the arcade. That is a very fast runaway.'],
      ['One person, and the witnesses remember badly.', 'Nobody misremembers a boy of ten into a man of sixty-eight. And machines printed the times.']],
    out: 'It never changed its face. It never had one. There were five of them the whole time, and the only thing they had in common was a box somebody left blank.' },
  d5: { t: 'Was the count wrong?', q: 'On the night of the Surge, 212 people were counted through the gate and it was shut. Was that number a mistake?', a: 1, need: 2,
    sup: ['tally', 'list', 'ferry', 'loft', 'photo', 'rent'],
    claims: [['Yes. One boy was ticked twice.', 'The sheet says "already ticked, not counted again". She was seventeen, it was the middle of a flood, and she got it right.'],
      ['No. The count was right. The list was short.', ''],
      ['Yes. Somebody altered the sheet afterwards.', 'One pen, one hand, one night. Nobody has touched this paper except to be proud of it.']],
    out: 'There was no mistake. Two hundred and twelve people were on the list, and two hundred and twelve came through. Everybody who counted got out.' },
  d6: { t: 'Who is S. Halik?', q: 'Six tickets out. Five stones. One man climbed out of a drain and never told anyone he had been behind the gate. Who?', a: 2, need: 2,
    sup: ['wedge', 'relief', 'news92', 'song', 'drain'],
    claims: [['Old Piet.', 'Piet turned the wheel. Everybody saw him do it. He was on the dry side.'],
      ['Nobody. He never arrived.', 'He drew wages for eight weeks and there is a form with his cut hands on it.'],
      ['Mr. Grange.', '']],
    out: 'Two letters on the bottom of a wedge. A name that was never a name. He has been telling them every day for thirty-four years, and they put it on a tea towel.' },
};

const blankBook = () => ({ clues: [], seen: [], ded: {}, leads: {}, side: {}, track: null });
export const Notebook = {
  nb() { const s = G.s; if (!s.nb || typeof s.nb !== 'object') s.nb = blankBook(); return s.nb; },
  blank: blankBook,
  // Clean an untrusted object from a save file: unknown ids are dropped, nothing else can enter.
  restore(v) {
    const o = blankBook(); if (!v || typeof v !== 'object' || Array.isArray(v)) return o;
    const ids = (a) => (Array.isArray(a) ? [...new Set(a.filter(known))] : []);
    o.clues = ids(v.clues); o.seen = ids(v.seen).filter((x) => o.clues.includes(x));
    for (const k in DEDUCTIONS) { const d = v.ded && v.ded[k]; if (d && typeof d === 'object') o.ded[k] = { tries: Math.max(0, Math.min(99, d.tries | 0)), ok: !!d.ok }; }
    if (v.leads && typeof v.leads === 'object') for (const k of Object.keys(v.leads).slice(0, 80)) if (/^[\w.]{1,24}$/.test(k)) o.leads[k] = 1;
    if (v.side && typeof v.side === 'object') for (const k of Object.keys(v.side).slice(0, 40)) if (/^\w{1,16}$/.test(k)) o.side[k] = Math.max(0, Math.min(20, v.side[k] | 0));
    if (typeof v.track === 'string' && v.track.length < 40) o.track = v.track;
    return o;
  },
  has(id) { return this.nb().clues.includes(id); },
  add(id) { const n = this.nb(); if (!known(id) || n.clues.includes(id)) return false; n.clues.push(id); return true; },
  solved(id) { return !!(this.nb().ded[id] || {}).ok; },
  // Resolve a claim. Pure logic, so the tests can drive it without the panel.
  judge(id, claim, picks) {
    const d = DEDUCTIONS[id], n = this.nb(), r = n.ded[id] = n.ded[id] || { tries: 0, ok: false };
    if (claim !== d.a) { r.tries++; return { ok: false, why: d.claims[claim][1] }; }
    const good = [...new Set(picks)].filter((p) => d.sup.includes(p) && this.has(p));
    if (good.length < d.need) {
      r.tries++;
      const off = picks.find((p) => !d.sup.includes(p));
      return { ok: false, why: off ? `That holds up. But "${CLUES[off].t}" does not prove it. Pick something that does.` : 'That holds up. Now show it. Pick two notes that prove it.' };
    }
    r.ok = true; return { ok: true, why: d.out, first: r.tries === 0 };
  },
  // After three tries a friend finishes the thought. Progress never depends on guessing.
  assist(id) { const n = this.nb(); n.ded[id] = { tries: (n.ded[id] || {}).tries || 3, ok: true }; return DEDUCTIONS[id].out; },
};
