// Terminal catalogues for The Uncounted. Public machines expose fewer apps and messages.
// Every page, message and file here is local fiction. Nothing touches the real device or network.
import titleBg from '../../../assets/title_bg.jpg';
import supper from '../../../assets/wb_supper.jpg';
import shelter from '../../../assets/wb_shelter.jpg';
import wall from '../../../assets/wb_wall.jpg';
import count from '../../../assets/wb_count.jpg';
import cgManor from '../../../assets/cg_manor.jpg';
import cgQuiet from '../../../assets/cg_quiet.jpg';
import cgPrint from '../../../assets/cg_print.jpg';
import cgNegative from '../../../assets/cg_negative.jpg';
import { at } from '../narrative/story_chapters.js';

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
  { id: 'exposure', from: 'Tam Roe', sub: 'the other negative', extra: true, body: 'found one more in gran\'s envelope. i put it in Files. it\'s the shelter door from the inside. when i look at it for too long the room goes quiet. bring your wedge.' },
  { id: 'present', from: 'Asteria School Register', sub: 'Please confirm that you are present', pub: 1, need: (s) => m(s) >= at(2) && !s.f.counted, body: 'Dear {n}. Our records show that you have been present for 12,420 days. Our records show that you were enrolled on Monday. Both of these are correct. Please do not reply to this message. We will know.' },
  { id: 'welcome', from: 'Principal Aldine', sub: 'Your student terminal', pub: 1, body: 'These machines remember nothing you do not save. The new register remembers everything, whether you save it or not. We are still getting used to one another. Use them well.' },
  { id: 'hana', from: 'Hana Ishikawa', sub: 'You have 1 overdue book', pub: 1, need: (s) => m(s) >= at(1, 7), body: 'This message is automatic. I would like you to know that I apologised to the machine on your behalf, and that it was not gracious about it. H.' },
  { id: 'tam', from: 'Tam Roe', sub: 'DARKROOM HELP (bring biscuits)', need: (s) => s.met.tam, body: 'the red light eats one sock per week. if you come by bring biscuits and do NOT touch the trays. and don\'t let the door shut, there\'s a wedge. there\'s always a wedge. T' },
  { id: 'support', from: 'County Records Support', sub: 'RE: RE: RE: duplicate household', need: (s) => m(s) >= at(2, 3), body: 'Hello Hana. Thanks for your patience. The system is working as designed. When the ADDRESS field is empty it is treated as a value. This is because in our experience everybody lives somewhere. Can you confirm that the pupil has an address? Thanks. Your ticket has been closed.' },
  { id: 'council', from: 'County Audit', sub: 'Notice of closure: line 20', need: (s) => m(s) >= at(5), body: 'One surplus entry in Class 2-B has been closed. No pupil has been affected. If you are a pupil, and you have been affected, please log in to tell us. (You will need to be a pupil to log in.)' },
  { id: 'osei', from: 'K. Osei', sub: 'Thank you', need: (s) => s.f.toldOsei && m(s) >= at(5, 3), body: 'I hope it is all right to write. Hana gave me the address. I went down to the wall on Saturday before it was light, and I saw her put it there. I did not say anything. I did not want to frighten her. I only wanted to see somebody do it. K.O.' },
  { id: 'nobody', from: '(no sender)', sub: '(no subject)', need: (s) => m(s) >= at(7) && m(s) < at(12), body: 'how many have you got' },
  { id: 'ines', from: 'Ines Vale', sub: 'Things that are not from 1702', need: (s) => m(s) >= at(9), body: 'The tea towel. The rhyme on the tea towel. The gap in the photographs. The third chair. The extra lantern. The stamp in the song. I have a list. I have started to think of it as a letter that somebody has been writing to this town for a very long time, one word at a time, in the hope that it might notice. I.V.' },
  { id: 'cousin', from: 'M. L. Duarte', sub: 'Pilar and Nico', need: (s) => m(s) >= at(11), body: 'My grandson is typing this. We were told Canada. I was angry with her for thirty years for not writing. Please say to the man who kept the scoreboard that Nico was a terrible winner, and that he should be glad. Please say Pilar first.' },
  { id: 'after', from: 'S. Halik', sub: 'test', need: (s) => m(s) >= 260, body: 'Hana set this up. She says I need to put my name in the box and I have put it. That is all. It let me.' },
];
export const PHOTOS = [
  ['School at dusk', titleBg, 'The roof, the fog, the first lamps.'],
  ['Supper at Dell\'s', supper, 'Three bowls. There are two of us.', (s) => m(s) >= at(2)],
  ['The long hallway', cgQuiet, 'Four minutes past. It feels longer.', (s) => m(s) >= at(3, 3)],
  ['Blackwood Manor', cgManor, 'Do not go alone. (I didn\'t.)', (s) => m(s) >= at(7, 4)],
  ['The shelter, 2 a.m.', shelter, 'Photographed by Tam\'s grandmother. Everybody is singing. The children are asleep.', (s) => m(s) >= at(7, 3)],
  ['The register', wall, 'All present.', (s) => m(s) >= at(11)],
  ['The Count', count, 'Mina took this one. Tam didn\'t bring a camera.', (s) => m(s) >= at(12)],
];
export const CLASS_PRINT = ['Class 2-B', cgPrint, 'A good clear exposure, with a space at the right-hand end. We were told to leave one.'];
export const SECOND_PRINT = ['Tam, taking it', cgNegative, 'Hana took this, of Tam, while Tam was taking us. It is the only photo of her in the whole box.'];
export const EVENTS = [
  ['Mon', 'Student council, 4pm', 'Lotte has a list. The list has lists.'],
  ['Tue', 'Reading Club, always', 'Attendance is reading.'],
  ['Wed', 'Kite Day (wind permitting)', 'If it lands in the river it belongs to the river.'],
  ['Sat', 'Bakery, early', 'One heel loaf. A.O. Paid.'],
  ['End of Nov', 'The Count', 'One lantern for everybody. And one.'],
  ['Daily', 'First bus, 5:05', 'Leave seat four.'],
];
export const NOTES_PRESET = ['Who says "and one" first?', 'Ask Hana about box twelve', 'Why does the clock always stop at 11:52?', 'Thank the crossing warden', 'Look at the bottom of things'];
export const FILES = [
  ['tide-table.txt', 'Low tide at 04:10 and 16:40. High tide at 10:25 and 22:55. After a surge the culvert drains last. You can hear it from the harbour wall, if nobody is talking.'],
  ['bus-times.txt', 'First bus 05:05, Saltmarsh to Harbour. Then every 40 minutes. Drivers are reminded to punch the extra. (Who wrote this? It has been in the template since before we had templates.)'],
  ['lantern-rota.txt', 'Obi\'s copy, with glue on it. Marit counts lights from the roof. Lotte has the gate. Everybody signs their own tag. ONE OVER. (underlined, in his gran\'s writing)'],
];
export const FILES_BY = {
  staff: [['register-notes.txt', 'Line 20, Class 2-B. Do not close. Do not ask me why. V. Aldine, every September since 1992.']],
  class: [['homework.txt', 'Quiz on Friday. This is both a fact and a threat. Question 4: a sum may be correct and its answer still be untrue. Give an example. Mr. Pryce.']],
  archive: [['parish-counts.txt', 'Halden, head counts for fairs, funerals and boats, 1889 to 1990. Always a plain number. I. Vale has highlighted the word *plain*.'], ['photo-index.txt', 'Halden, 1911 to 1964. In the third case, serious people holding even more serious fish.']],
};

// The fictional web. body(s) returns the page as the town would have it on that day of the story.
const post = (who, t) => `<p><b>${who}</b><br>${t}</p>`;
export const SITES = [
  { id: 'news', icon: 'paper', n: 'The Asterisk', url: 'asterisk.asteria.local', body: (s) => {
    const k = m(s);
    if (k >= at(12)) return '<h3>The Asterisk</h3><p>Pilar Duarte.<br>Nico Duarte.<br>Marten Voss.<br>Teodor.<br>Ama Serwaa Osei, and one.<br>Stefan Halik, who is here.</p><p class="dim">There is no other news.</p>';
    if (k >= at(8)) return '<h3>The Asterisk</h3><h4>Soup: Thursday\'s was good</h4><p>Your editor has been asked why the front page has been about soup for three weeks. Your editor is working on something. Your editor would like to get it right.</p>';
    if (k >= at(4, 2) && s.f.printed) return '<h3>The Asterisk</h3><h4>Do you remember somebody?</h4><p>Autumn 1991. A girl who liked the radiator. A boy who was good at Comet Guard. A big man on the first bus. If you do, we don\'t want to print it. We only want to know. D. Quill, Room 2-B.</p><p class="dim">Replies: 0. Page views: 211.</p>';
    if (k >= at(3)) return '<h3>The Asterisk</h3><h4>WHO IS THE TWENTIETH?</h4><p>Nineteen hooks. Twenty names. The clock that stops. The chat that will not empty. The Asterisk asks the question that nobody else will: is there somebody in Class 2-B that <i>we cannot see</i>?</p><p class="dim">Illustration: O. Adeyemi. Chair: Room 2-B.</p>';
    return '<h3>The Asterisk</h3><h4>LOCAL PUPIL OWES LIBRARY SINCE BEFORE BIRTH</h4><p>An unnamed new student has been found in possession, in theory, of a book about knots.</p><p>Also inside: is the soup the same soup?</p>'; } },
  { id: 'board', icon: 'chat', n: 'Halden Board', url: 'board.halden.local', body: (s) => {
    const k = m(s);
    let h = '<h3>Halden Board</h3>' + post('biscuits_human', 'FOUND: one glove, crossing on Lantern St. Biscuit is carrying it about. He seems to think it\'s his.');
    if (k < at(6)) h += post('newish_here', 'moved here in june, love it. quick q, why does everybody say "and one"??') + post('old_salt', 'Fishermen. Goes back centuries.') + post('halden_born', 'it\'s one for the pilot') + post('sable_k', 'See our tea towel!') + post('i_vale', 'Would any of you happen to have a source for that?') + '<p class="dim">Thread locked by moderator.</p>';
    if (k >= at(3) && k < at(8)) h += post('nightshift_theo', 'anybody else hear it go quiet last night around ten to twelve') + post('halden_born', 'no') + post('old_salt', 'No.') + post('m_solberg', 'Yes. Four minutes.') + post('halden_born', 'its just the wind stopping');
    if (k >= at(8) && k < at(12)) h += post('halden_born', 'can we just have a nice count this year without people digging things up') + post('peg_d', 'What things.') + post('halden_born', 'you know') + post('peg_d', 'Then say it, love.');
    if (k >= at(12)) h += post('halden_born', 'i was eight. i asked my mum what the knocking was and she sang louder. i never told anyone that. that\'s all') + post('peg_d', 'I was the one singing. Come and have a cup of tea.') + post('newish_here', 'i asked a question in june and now i\'m crying on a bus') + post('five_milo', 'Seat four\'s free x');
    return h; } },
  { id: 'council', icon: 'crest', n: 'Halden Council: the Surge', url: 'council.halden.local/surge', body: (s) => (m(s) >= at(12)
    ? '<h3>The Surge</h3><p>This page is being rewritten. Until then it says only what we are sure of. Two hundred and eighteen people were in the lower town that night, and one who had not been born. Two hundred and twelve were on our list. We asked the list.</p>'
    : '<h3>The Surge: 23 November 1991</h3><p>Not one was lost. 212 residents were counted safely through the gate.</p><p><b>Is my family on the list?</b> The list was drawn from the Rates Book and includes every household in the lower town.</p><p><b>What is a household?</b> A dwelling with a door on the street, a number, and a person liable.</p><p><b>What if we rented a room?</b> We are sorry, this question has no answer yet.</p>') },
  { id: 'tide', icon: 'water', n: 'Halden Tide Table', url: 'tide.halden.local', body: () => `<h3>Halden Tide Table</h3><table class="tally">${[['Low', '04:10'], ['High', '10:25'], ['Low', '16:40'], ['High', '22:55']].map(([t, time]) => `<tr><td>${t} tide</td><td>${time}</td></tr>`).join('')}</table><p class="dim">On this day in 1991 the high tide was four feet above prediction. The gauge was in the harbour. The gauge was lost. The reading was given afterwards, by a man who had been standing next to it.</p>` },
  { id: 'bus', icon: 'bus', n: 'Bus Times', url: 'bus.halden.local', body: () => '<h3>Bus Times</h3><p>School Loop, Harbour, Old Quarter, Saltmarsh and Civic lines. First bus 05:05.</p><p>Every 40 minutes, plus eleven seconds. For your next stop, open Transit on the student phone.</p>' },
];
