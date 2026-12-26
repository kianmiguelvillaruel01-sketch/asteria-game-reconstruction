// Terminal catalogs. Public machines expose fewer apps and messages.
import titleBg from '../../assets/title_bg.jpg';
import cgFestival from '../../assets/cg_festival.jpg';
import cgLamps13 from '../../assets/cg_lamps13.jpg';
import cgLamps12 from '../../assets/cg_lamps12.jpg';
import cgManor from '../../assets/cg_manor.jpg';
import cgQuiet from '../../assets/cg_quiet.jpg';
import cgPrint from '../../assets/cg_print.jpg';
import cgNegative from '../../assets/cg_negative.jpg';
import vbMarsh from '../../assets/vb_marsh.jpg';
import vbRem from '../../assets/vb_remainder.jpg';
import vbQuay from '../../assets/vb_h1988.jpg';
import vbHigh from '../../assets/vb_highdark.jpg';

export const VARIANT = {
  lib: { t: 'Library Terminal', sub: 'Public access' },
  class: { t: 'Classroom Computer', sub: 'Classroom access' },
  staff: { t: 'Staff Computer', sub: 'Staff access' },
  home: { t: 'Home Computer', sub: 'Personal desktop' },
  archive: { t: 'Old Town Archive', sub: 'Local collections' },
};
export const APP_META = [
  ['browser', 'globe', 'Browser'], ['mail', 'letter', 'Email'], ['portal', 'book', 'School Portal'],
  ['files', 'folder', 'Files'], ['calendar', 'calendar', 'Calendar'], ['journal', 'novel', 'Journal'],
  ['photos', 'photo', 'Photos'], ['settings', 'gear', 'Settings'],
];
const m = (s) => s.f.main || 0;
export const MAIL = [
  { id: 'oon', from: 'Marit Solberg', sub: 'I waved', need: (s) => s.wb && s.wb.q.wave === 2, body: 'I waved for nine minutes. My arm hurts. At 21:14 it waved BACK, {n}. I have written it down, with the time, and a drawing. I have never drawn in the log before. I am going to do it again tomorrow. M.S.' },
  { id: 'karinmail', from: 'K. Strand', sub: 'How do you attach a thing', need: (s) => m(s) >= 92, body: 'Dear {n}, Hana is showing me how to do this. I wanted to send you a picture of him asleep, but I have sent it to the *County Archive*. They have been very nice about it. They have given it a number. K.' },
  { id: 'lens', from: 'Harbour Committee', sub: 'RE: Why is our light painted white?', need: (s) => m(s) >= 90, body: 'Dear Master Strand, Thank you for your letter of 9 February 1988. We are sorry about the delay. We have looked into it. We painted it because we were frightened, and paint was what we had. It was not a good reason. You were right to ask. Yours faithfully, The Harbour Committee (O. Frye, Hon. Sec.)' },
  { id: 'fryelog', from: 'Miss O. Frye', sub: 'A line in my book', need: (s) => s.f.wrote && m(s) >= 86, body: 'I have been to the stationer, and bought you a proper pen. I have looked at your handwriting for thirty-eight years. I say this with affection. O.F.' },
  { id: 'prycelecture', from: 'Mr. Pryce', sub: 'Friday (all classes)', pub: 1, need: (s) => m(s) >= 78, body: 'There will be no quiz on Friday. I shall instead be giving a short talk, called “Where Does the Remainder Go?”. It is not on the syllabus. Attendance is not compulsory. I would rather like it if you came.' },
  { id: 'dariomarsh', from: 'Dario Quill', sub: 'off the record', need: (s) => m(s) >= 74, body: 'Tam will not tell me. Elin will not tell me. Biscuit would tell me, but Biscuit is a DOG. All I know is that three people went on to a marsh and came back looking as though they had been *introduced* to it. When you are ready. No rush. (Some rush.) D.' },
  { id: 'elinmail', from: 'Elin Marsh', sub: 'homework', need: (s) => m(s) >= 70, body: 'Dear {n}, I have done 1987. Mr. Pryce says that he will need to see my working. I said, “Percy, I was *twelve*, I was in a *fog*,” and he gave me half marks. See you Thursday. E.M.' },
  { id: 'exposure', from: 'Tam Roe', sub: 'A second negative', extra: true, body: 'The archive sent back two negatives. I only had one roll of film. I put the other one in Files. Look for second-exposure.neg, and bring the silver charm. I think the picture is looking back.' },
  { id: 'welcome', from: 'Principal Aldine', sub: 'Your student terminal', pub: 1, body: 'These machines remember nothing you do not save. The library one forgets your face the moment you stand up. Use them well.' },
  { id: 'hana', from: 'Hana Ishikawa', sub: 'You have 0 overdue books', pub: 1, body: 'Keep it that way. — H. (P.S. Yusuf has 1. It is late and forgiven.)' },
  { id: 'tam', from: 'Tam Roe', sub: 'DARKROOM HELP (bring biscuits)', need: (s) => s.met.tam, body: 'The red light eats one sock per week. If you come by, bring biscuits and do NOT touch the trays. — T.' },
  { id: 'grange', from: 'Mr. Grange', sub: 'The belfry', need: (s) => s.met.grange, body: 'If that practice bell ever rings thirteen times, it is not broken. Count with it, then come and tell me. — G.' },
  { id: 'milo', from: 'Milo Navarro', sub: 'Ride the Five', need: (s) => (s.f.main || 0) >= 52, body: 'Eleven extra seconds at every stop. You would be amazed who those are for. Come and see the end of the line. — M.' },
  { id: 'claire', from: 'Sister Claire', sub: 'Salt and silver', need: (s) => s.f.ward, body: 'The charm does not fight. It reminds. Say the name, hold the light. Mostly, they step back. — C.' },
  { id: 'sable', from: 'Sable Kestrel', sub: 'Case three', need: (s) => s.f.sgar, body: 'I labelled it. Elin Marsh. Come and see your name in the ledger of people who asked. — S.' },
  { id: 'sealed', from: 'County Archives', sub: 'RE: sealed annex (staff only)', staff: 1, need: (s) => (s.f.main || 0) >= 44, body: 'Per your request, the October minutes leave the annex on Thursday. Read them aloud. That is what they are for. — I. Vale' },
];
export const PHOTOS = [
  ['School at dusk', titleBg, 'The roof, the fog, the first lamps.'],
  ['Lantern festival', cgFestival, 'Every name lit. Count them.'],
  ['Thirteen lamps', cgLamps13, 'One of these is not like the others.'],
  ['After the lanterns', cgLamps12, 'Twelve calm lamps.'],
  ['Blackwood Manor', cgManor, 'Do not go alone. (You will anyway.)'],
  ['The long hallway', cgQuiet, 'Walk. Do not run.'],
];
export const LATER = [
  ['The marsh at dusk', vbMarsh, 'That light is not on any map.', (s) => m(s) >= 74], ['Left over', vbRem, 'Tam took this. She says that it took her.', (s) => m(s) >= 80], ['2 April 1988', vbQuay, 'It came out of the camera like this. Nobody had pressed anything.', (s) => m(s) >= 85],
  ['Up', vbHigh, 'Marit has written in the corner: “NOT TO SCALE”.', (s) => m(s) >= 89], ['Home by ten', cgLamps12, 'Twelve lamps and two lights. The second one is Tobias. You can only see his elbow.', (s) => m(s) >= 93],
];
// Local sites that keep up with the story.
const post = (who, t) => `<p><b>${who}</b><br>${t}</p>`;
export const SITES = [
  { id: 'asterisk', icon: 'paper', n: 'The Asterisk', url: 'asterisk.asteria.local', body: (s) => { const k = m(s), H = k >= 93 ? ['TWO LIGHTS', 'The Harbour Committee has voted, by nine to none, to leave it that way. Miss Frye counted the vote twice. Also: a boy has reviewed our toaster. Five stars.'] : k >= 87 ? ['WHOLE TOWN GOES UP HILL WITH SCRAPERS', 'It took three hours and eleven buns. When the light came on nobody said anything, so your reporter would like it to be noted that for once he did not either.'] : k >= 76 ? ['HAS ANYBODY LOST A CAP?', 'It is a school cap, from before they changed the crest. It has been found. The Asterisk is not going to say where. If you know whose it is, then you already know who to ask.'] : k >= 70 ? ['MARSH, E., PRESENT', 'We printed the correction last year. This is not a correction. This is just news.'] : k >= 50 ? ['A CORRECTION, FORTY WORDS LONG', 'Bottom of page one. It is the best thing that we have ever printed.'] : ['SOUP: STILL SOUP', 'Our source in the cafeteria confirms it. The source is soup.']; return `<h3>The Asterisk</h3><h4>${H[0]}</h4><p>${H[1]}</p><p class="dim">D. Quill, editor, reporter, delivery.</p>`; } },
  { id: 'hboard', icon: 'chat', n: 'Halden Board', url: 'board.halden.local', body: (s) => { const k = m(s); let h = '<h3>Halden Board</h3>' + post('biscuits_human', 'Has anyone seen a glove. Biscuit has seen a glove. That is why I am asking.'); if (k >= 70 && k < 87) h += post('m_solberg', 'Question for people with a west-facing window. What do you see past the marsh, at about nine?') + post('nightshift_theo', 'a light') + post('peg_d', 'A light, love.') + post('halden_born', 'its a boat') + post('peg_d', 'I have lived here eighty years. It is not a boat.'); if (k >= 87) h += post('nightshift_theo', 'the lighthouse came in through the shop window last night and went right down aisle two. it was like being tidied') + post('o_frye', 'Please do not lean ladders on the ferry office.') + post('caz_w', 'that was one time'); if (k >= 93) h += post('t_strand_9_and_3_quarters', 'HELLO. HOW DO YOU MAKE IT DO SMALL LETTERS') + post('juno', 'you cant. its better') + post('halden_born', 'welcome home son'); if (s.wb && s.wb.got['m.bell']) h += post('sr_claire', 'WHO MENDED THE BELL. I AM NOT CROSS'); return h; } },
  { id: 'wildlife', icon: 'moth', n: 'Weather and Wildlife', url: 'weather.halden.local', body: (s) => { const n = Object.keys((s.wb && s.wb.life) || {}).length; return `<h3>Weather and Wildlife</h3><p>By Noor Haddad, Weather Club. Six skies, one thermometer.</p><p><b>Low water:</b> one until seven, and thirteen until nineteen. That is when there is a road of sand in Saltglass Cove. Please be on the right side of it.</p><p><b>Stormcrow Ridge:</b> the wind is from the west. It is <i>always</i> from the west. When the crows go up you have got two seconds.</p>${n ? `<p><b>Seen this month:</b> ${n} kinds of animal, by one very patient person.</p>` : '<p><b>Seen this month:</b> pigeons. I need more people.</p>'}`; } },
];
export const CLASS_PRINT = ['Class 2-B', cgPrint, 'The first exposure. There was someone just beyond the last row.'];
export const SECOND_PRINT = ['Second Exposure', cgNegative, 'Tam taking the class picture. Same second. Who held the other camera?'];
export const EVENTS = [
  ['Mon', 'Student council, 4pm', 'Lotte has a list. The list has lists.'],
  ['Tue', 'Reading Club, always', 'Attendance is reading.'],
  ['Wed', 'Kite Day (wind permitting)', 'If it lands in the river it belongs to the river.'],
  ['Thu–Sun', 'History Days, Old Halden', 'The doors stay open.'],
  ['Oct 17', 'Lantern Festival', 'One lantern for every name.'],
  ['Daily', 'Civic Line, every 40 min', 'Plus eleven seconds. Always.'],
];
export const NOTES_PRESET = ['Ask Hana about the register', 'Count the harbour lamps', 'Water the north bed', 'Thank the crossing warden', 'Check the museum east case'];

