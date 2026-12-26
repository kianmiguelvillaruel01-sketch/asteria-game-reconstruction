// AsteriaChat: story-gated threads, quick replies that always get an answer, a keyword-aware composer, café hangouts.
import { G, pick } from '../core/context.js';
import { Store, K } from '../core/save_manager.js';
import { NPC } from './npc_roster.js';

// Beat: [main gate, sender, text, quick replies [[my text, sender, answer], ...]]
export const THREADS = {
  group: { name: 'Class 2-B (23)', icon: 'chat', beats: [
    [1, 'dario', 'BREAKING: new student located. Window seat. Seems nice.', [['Hi everyone!', 'obi', 'HI!!! sorry about the glue'], ['I can read this, Dario', 'dario', 'And now you are in the story. Welcome.']]],
    [5, 'lotte', 'Reminder: name tags due Friday. I have made a spreadsheet of the reminders.', [['On it', 'lotte', 'Thank you. You are now my favourite cell. B14.'], ['What if I forget?', 'yusuf', 'she will know. she always knows']]],
    [12, 'yusuf', 'bakery run, who wants what', [['Brioche please', 'yusuf', 'a person of culture'], ['Surprise me', 'yusuf', 'dangerous. i like it. it is a brioche']]],
    [20, 'obi', 'FESTIVAL DAY FESTIVAL DAY FESTIVAL DAY', [['FESTIVAL DAY', 'obi', 'they GET it'], ['Did you sleep?', 'obi', 'sleep is for people without 24 lanterns']]],
    [28, 'lotte', 'Quick question. How many of us are there?', [['Twenty-three', 'lotte', 'Right. Yes. Thank you. That is what I have too.'], ['Are you okay?', 'marit', 'I am walking her home. It is a clear night.']]],
    [44, 'dario', 'I heard what the principal is going to do. I am not writing it first. She should get to say it.', [['That is decent of you', 'dario', 'Do not tell the other journalists.']]],
    [50, 'tam', 'Developed the last roll. Everyone is in focus. EVERYONE. Has never happened before.', [['Even Yusuf?', 'yusuf', 'i held still for ONE second. for art'], ['Print me a copy', 'tam', 'Already did. Yours has the best light.']]],
    [55, 'hana', 'I have updated the group name. Please count the members.', [['Class 2-B (24)', 'obi', 'TWENTY FOUR'], ['Hana...', 'hana', 'It is accurate. That is all I will say.']]],
    [62, 'lotte', 'Repair club, Thursday in 2-B. Sister Claire is bringing red thread. Please bring things that need mending.', [['I have a coat', 'tam', 'i saved you the bottom hook'], ['Could I learn?', 'lotte', 'We all could. I have counted six of us and one button.']]],
    [70, 'hana', 'I have updated the group name again.', [['Class 2-B (25)', 'obi', 'TWENTY FIVE'], ['Is she in the chat?', 'yusuf', 'she sent a thumbs up. from her DAUGHTERS phone. i cried on a baguette']]],
    [76, 'dario', 'WHY is tam covered in MUD', [['No comment', 'dario', 'That\'s MY line.'], ['Marsh', 'obi', 'was there glue in the marsh']]],
    [86, 'lotte', 'Everybody to Beacon Hill. Bring a scraper. This is not a drill. It is a scraper.', [['On my way', 'lotte', 'You are already there. I can see you. Hello.'], ['How many are coming?', 'lotte', 'I have stopped counting. I am quite enjoying it.']]],
    [92, 'hana', 'I have issued a library card to a boy who has a book out from 1988.', [['Is it overdue?', 'hana', 'He finished it. He would like the next one. It came out in 1989.'], ['Any fine?', 'yusuf', 'he paid in TOAST']]],
  ] },
  tam: { beats: [
    [3, 'tam', 'this is tam. roe. camera. hello', [['Hello, Roe Camera', 'tam', 'ok that is my name now'], ['Hey! Good to meet you', 'tam', 'you too. window seat suits you']]],
    [16, 'tam', 'come outside at 4:09. wear something that catches light', [['Why 4:09?', 'tam', 'because 4:10 is too late'], ['Do I own that?', 'tam', 'your face will do']]],
    [25, 'tam', 'got home ok? you were very quiet', [['Home. Thank you for waiting', 'tam', 'i would have waited till morning. i had batteries'], ['It counted me, Tam', 'tam', 'then it knows you are here now. so do i. go to sleep']]],
    [33, 'tam', 'i keep looking at that white corner. it isnt empty. its SAVED. like a seat', [['Saved for who?', 'tam', 'thats the question isnt it'], ['Get some rest', 'tam', 'you first']]],
    [43, 'tam', 'packing for tonight. torch. film. biscuits', [['Do not eat the biscuits', 'tam', 'too late'], ['You are brave', 'tam', 'im just nosy with good shoes']]],
    [51, 'tam', 'printed the pier one. everyones back. my best photo and nobody is even facing the camera', [['It is perfect', 'tam', 'yeah. it really is'], ['There is a gap at the end', 'tam', 'i know. i framed it that way']]],
    [58, 'tam', 'hey are you missing a coat? theres one in 2-B that looks like yours but the buttons are wood', [['I am coming', 'tam', 'back row. ill wait'], ['Wood?', 'tam', 'and the cuffs are all sooty. weird right?']]],
    [60, 'tam', 'enlarged the photo. 611. the case in the historical wing. you saw that too right?', [['I have the other mitten', 'tam', 'so thats what came out of the wash'], ['On my way', 'tam', 'take the civic line. the back seat is warm']]],
    [70, 'tam', 'she asked for a copy of the class photo. i said which one. she said all of them', [['How many is that?', 'tam', 'thirty nine. im printing thirty nine. worth it'], ['Is there still a gap at the end?', 'tam', 'nope. checked. twice']]],
    [76, 'tam', 'i keep looking at the cap. someone wrote his name in it so carefully', [['We\'ll find him', 'tam', 'yeah. yeah ok'], ['Get some sleep', 'tam', 'cant. ill print something']]],
    [84, 'tam', 'i took a photo on the pier. in 88. theres nothing on it. its just white. its the best thing ive ever taken and its just WHITE', [['Keep it', 'tam', 'im framing it'], ['Because it was already put down', 'tam', 'oh. OH. ok now im crying in the darkroom. again']]],
    [100, 'tam', 'took the family portrait at the lighthouse. he blinked. he blinked in all nine. im sending them the nine', [['Perfect', 'tam', 'i know'], ['Is there a gap?', 'tam', 'theres a TOASTER']]],
  ] },
  bea: { beats: [
    [10, 'bea', 'This is Bea from Lost & Found. This is a courtesy message to say nothing of yours is currently lost.', [['That is reassuring', 'bea', 'It is meant to be. I send it to very few people.'], ['Not even my pen?', 'bea', 'Blue, chewed? ...I will check again.']]],
    [26, 'bea', 'I put the wet page between two atlases. It has soaked through Belgium.', [['Is it still wet?', 'bea', 'It is not getting wetter. I choose to find that hopeful.'], ['Poor Belgium', 'bea', 'It has been through worse.']]],
    [41, 'bea', 'I started a new shelf. I have not labelled it. It is for things that were never handed in because nobody knew they were gone.', [['What is on it?', 'bea', 'A raincoat. It looks better there.'], ['That is beautiful, Bea', 'bea', 'It is admin. ...Thank you.']]],
    [49, 'bea', 'The register is dry. I check it the way you check on someone sleeping.', [['You did that', 'bea', 'We did that. I only owned the atlases.']]],
  ] },
  marit: { beats: [
    [9, 'marit', 'Log entry shared with you: 18:40, clear, twelve lamps, company.', [['Company is me?', 'marit', 'You are a recurring phenomenon.'], ['Can I come up again?', 'marit', 'The roof is always open. So is the log.']]],
    [27, 'marit', 'It is still there. I am not frightened. I put out a second chair.', [['For the lamp?', 'marit', 'For whoever is carrying it.'], ['Want company?', 'marit', 'Yes. Bring a scarf.']]],
    [37, 'marit', 'Did you know a light on open water always looks like it is moving toward you? It is an illusion. Mostly.', [['Mostly??', 'marit', 'I like to be accurate.'], ['Goodnight, Marit', 'marit', 'Goodnight. Twelve and one.']]],
    [50, 'marit', '21:00. Clear. Twelve lamps. I wrote it in pen.', [['How do you feel?', 'marit', 'Like when a long note stops and you notice the room again.']]],
  ] },
  dario: { beats: [
    [5, 'dario', 'You have been added to my list of Reliable Sources. There is no benefit. It is an honour system.', [['I accept', 'dario', 'A humble source. The best kind.'], ['How many are on it?', 'dario', 'You. And the soup.']]],
    [31, 'dario', 'Three drafts of the headline. All of them wrong. How do you write about a blank?', [['You print the blank', 'dario', '...Oh. OH. An empty line. In the paper. Oh that is good.'], ['Wait until it has a name', 'dario', 'Yes. Then it is not a story. It is a correction.']]],
    [44, 'dario', 'Old proverb: news is what someone does not want printed. New proverb: except when they finally do.', [['Did you write that?', 'dario', 'I wrote it, I cried, I had a sandwich.']]],
    [51, 'dario', 'Circulation is up 300 percent. That is nine people. NINE.', [['Congratulations!', 'dario', 'One of them is my dentist. She subscribed.']]],
  ] },
  milo: { from: 52, beats: [
    [52, 'milo', 'This is Milo, Number Five. I got a phone for work. How do you make the little faces', [[':)', 'milo', ':) :) :) amazing. thank you'], ['Practice', 'milo', '(: did I do it']]],
    [53, 'milo', 'Eleanor says you listened properly. She does not say that about people.', [['She made it easy', 'milo', 'she really does not. good for you'], ['Thanks for the ride', 'milo', 'anytime. eleven seconds extra. always']]],
    [55, 'milo', 'full bus today. standing room. I had to say "move down please". I have waited nine years to say it', [['Living the dream', 'milo', ':)']]],
  ] },
  claire: { from: 54, beats: [
    [55, 'claire', 'Child, this is Sister Claire. Mr. Grange gave me your number after losing at cards.', [['What did he bet?', 'claire', 'Your number, and a mop.'], ['Hello, Sister!', 'claire', 'Hello. Keep the charm dry. It dislikes washing machines.']]],
    [56, 'claire', 'If the dark crowds you, do not argue with it. Hold up the light and use its proper name. “Room.” It is only a room.', [['That helps', 'claire', 'Good. Also, eat something first.'], ['And if it does not work?', 'claire', 'Then walk quickly and come for soup.']]],
  ] },
};
export const CONTACTS = ['group', 'tam', 'bea', 'marit', 'dario', 'milo', 'claire'];

// ---- In-character replies to anything typed into the composer ----
const KEYS = [
  [/\b(hi|hey|hello|hiya|yo|morning|evening)\b/i, { tam: ['hey you. good light today'], bea: ['Hello. I was just thinking someone should say that.'], marit: ['Hello. Sky status: partly.'], dario: ['A greeting! Can I quote you?'], milo: ['hello hello! :)'], claire: ['Hello, child. The kettle is on.'], group: ['HI', 'hello hello', 'present!'] }],
  [/\b(thank|thanks|thx|ty)\b/i, { tam: ['dont mention it. or do. i like it'], bea: ['You are welcome. I have filed that under Good.'], marit: ['Noted. Warmly.'], dario: ['Gratitude! In THIS economy!'], milo: ['no trouble at all'], claire: ['Say it to the next person too. It keeps.'], group: ['aww'] }],
  [/\b(scared|afraid|creepy|ghost|hollow|quiet hour|dark)\b/i, { tam: ['walk, dont run. and text me when youre out'], bea: ['Nothing on my shelves has ever wanted to hurt anyone. I think it is the same with halls.'], marit: ['Fear is only bad data about the dark. Count something.'], dario: ['Off the record: same. Want company?'], milo: ['i keep the inside lights on for exactly that'], claire: ['Then you are paying attention. Hold up the light. “It is only a room.”'], group: ['walk home together?', 'i have a torch and snacks'] }],
  [/\b(sorry|my bad|apolog)/i, { tam: ['forgiven. its fine. truly'], bea: ['Apology received and shelved. It is in good company.'], marit: ['It has already set below the horizon.'], dario: ['Retraction accepted.'], milo: ['ah dont worry about it'], claire: ['Done. Now forgive yourself, it is quicker.'], group: ['all good!'] }],
  [/\b(photo|picture|camera|film)\b/i, { tam: ['YES. what lens are you imagining. be honest'], group: ['tam has been summoned', 'oh no you said the word'] }],
  [/\b(lost|missing|find|found)\b/i, { bea: ['Describe it. Colour, size, and what it meant to you.'], group: ['@bea'] }],
  [/\b(lamp|star|moon|sky|telescope|count)/i, { marit: ['Twelve is a very stable number. I recommend it.'], claire: ['One lamp is enough. People forget that.'] }],
  [/\b(news|story|paper|headline|quote)\b/i, { dario: ['Go on. I am holding a pencil. I am holding TWO pencils.'] }],
  [/\b(bus|ride|route|civic|late)\b/i, { milo: ['every 40 minutes, plus my extra 11 seconds'] }],
  [/\b(pray|ward|charm|chapel|candle)\b/i, { claire: ['Salt, silver, and saying it out loud. Mostly the last one.'] }],
  [/\b(food|bread|hungry|lunch|coffee|brioche|cake|tea)\b/i, { tam: ['starlight? i am always 6 minutes from starlight'], bea: ['I have found four lunches this term. All eaten by the time they were claimed. By time, I mean me.'], marit: ['I will come down from the roof for soup.'], dario: ['My source confirms: soup.'], milo: ['i have half a sandwich. it is yours'], claire: ['Come by. There is always soup.'], group: ['STARLIGHT RUN?', 'yusuf is already standing up'] }],
  [/\b(love|like you|miss|crush|date|heart)\b/i, { tam: ['...ok im putting the phone down for a second. ok im back. same'], bea: ['I have read that four times. I am keeping it.'], marit: ['That is a very bright thing to say.'], dario: ['No comment. (Smiling. Print that.)'], milo: ['ha! you have a good heart, kid'], claire: ['Good. Spend it freely.'], group: ['awwwww', 'GROUP HUG'] }],
  [/\b(help|stuck|where|how do|what do)\b/i, { tam: ['follow the gold arrow, genius. or open your journal'], bea: ['Retrace your steps. Pause menu, Journal. It remembers for you.'], marit: ['When lost, find one fixed point. The arrow will do.'], dario: ['Try the Journal in your menu. I would read it. I DO read it.'], milo: ['bus goes everywhere. phone, transit. easy'], claire: ['One step. Then the next one. The arrow knows.'], group: ['journal! in the menu!', 'follow the arrow'] }],
  [/\b(sad|tired|bad day|lonely|cry|homesick|stress)/i, { tam: ['where are you. do you want company or do you want a stupid picture of a duck'], bea: ['Come sit at the desk. You do not have to have lost anything.'], marit: ['I will leave the roof door open. We can be quiet at each other.'], dario: ['Setting down the pencil. Talk to me.'], milo: ['ride a loop with me. no charge. window seat'], claire: ['Then rest. The world was here before breakfast, it can manage till tomorrow.'], group: ['coming to find you', 'bringing bread', 'we got you'] }],
  [/\?\s*$/, { tam: ['good question. ask me again in better light'], bea: ['I do not know. I will put it on the shelf of things to find out.'], marit: ['Insufficient data. Interesting, though.'], dario: ['I ask the questions! ...But that is a good one.'], milo: ['no idea! ask me one about buses'], claire: ['Some questions like to be carried a while.'], group: ['good question honestly', 'ask hana'] }],
];
const FALL = { tam: ['ha. saving that one', 'you type like you walk. i mean that nicely', 'mm. tell me the rest in person?'], bea: ['I am writing that down. On purpose.', 'That sounds like something worth keeping.', 'Received, catalogued, appreciated.'], marit: ['Logged. 1 message, clear, no fog.', 'I read that twice. It holds up.', 'Noted. The sky agrees.'], dario: ['This is why you are my favourite source.', 'Paragraph two of my memoirs, right there.', 'I would print that.'], milo: ['ha! good one', 'you are good company, you know that', ':)'], claire: ['Well said, child.', 'I will think on that while I polish.', 'Mm. Yes. I believe that too.'], group: ['LOL', 'same', 'big mood', '{n} has spoken', 'screenshotting this'] };
export function replyTo(th, text) {
  for (const [re, m] of KEYS) if (m[th] && re.test(text)) return pick(m[th]);
  return pick(FALL[th] || FALL.group).replace('{n}', G.s.name);
}
export const groupVoice = () => pick(['tam', 'obi', 'yusuf', 'dario', 'lotte', 'hana']);

// ---- Persistent chat state (asteria.phone.state) ----
const blank = () => ({ read: {}, replied: {}, customMsgs: {}, log: {}, sent: {} });
export const Chat = {
  st: blank(),
  load() { this.st = { ...blank(), ...(Store.get(K.phone, {}) || {}) }; }, save() { Store.set(K.phone, this.st); }, reset() { this.st = blank(); this.save(); },
  open: (id) => { const t = THREADS[id]; return !t.from || G.s.f.main >= t.from; },
  // Delivers every newly unlocked beat. Returns how many arrived.
  sync() {
    let n = 0;
    for (const id of CONTACTS) {
      const t = THREADS[id]; if (!this.open(id)) continue;
      const L = (this.st.log[id] = this.st.log[id] || []);
      while ((this.st.sent[id] || 0) < t.beats.length) {
        const i = this.st.sent[id] || 0, b = t.beats[i];
        if (G.s.f.main < b[0]) break;
        L.push({ w: b[1], t: b[2], b: i }); this.st.sent[id] = i + 1; n++;
      }
    }
    if (n) this.save();
    return n;
  },
  unread(id) { const L = this.st.log[id] || []; return Math.max(0, L.length - (this.st.read[id] || 0)); },
  total() { return CONTACTS.reduce((a, c) => a + (this.open(c) ? this.unread(c) : 0), 0); },
  markRead(id) { this.st.read[id] = (this.st.log[id] || []).length; this.save(); },
  // The newest delivered beat that still has unanswered quick replies.
  pending(id) { const i = (this.st.sent[id] || 0) - 1, b = THREADS[id].beats[i]; return b && b[3] && this.st.replied[`${id}.${i}`] === undefined ? { i, opts: b[3] } : null; },
  push(id, m) { (this.st.log[id] = this.st.log[id] || []).push(m); if (this.st.log[id].length > 120) this.st.log[id].shift(); this.save(); },
  custom(id, t) { (this.st.customMsgs[id] = this.st.customMsgs[id] || []).push(t); this.push(id, { w: 'me', t }); },
};
export const chatName = (w) => (w === 'me' ? G.s.name : NPC[w] ? NPC[w].name.split(' ').slice(0, NPC[w].name.startsWith('Sister') ? 2 : 1).join(' ') : w);

// ---- Starlight Brew hangouts ----
export const HANGOUTS = {
  tam: [['tam.h You came! Sit there. No, THERE. The lamp likes you.', 'tam.n I photograph strangers because they do not know they are lovely. With you it is different. You know. You just argue.', 'me.h I do not argue.', 'tam.h ...Click.'], ['tam.t I exposed a whole roll to daylight today. Thirty-six pictures of absolutely nothing.', 'me.n Show me.', 'tam.h ...They are actually really good. Ugh. You are right. I hate that.']],
  bea: [['bea.n I brought you something. It is not a gift. It is a spoon somebody left here in March.', 'me.h Should we return it?', 'bea.h We are returning it. To its natural habitat. That is why it is called a café.'], ['bea.n Do you ever think that people are just very complicated umbrellas?', 'me.n Left behind when the weather changes?', 'bea.h No! Useful together. ...But I like yours too.']],
  marit: [['marit.n I ordered the drink with the most foam. I wanted to see it as a nebula.', 'marit.h It is a good nebula. Would you like the left arm of it?', '- You drink half a galaxy. It is slightly too sweet, and perfect.'], ['marit.n I have never told anyone, but I am afraid of the sea.', 'me.s You count the harbour every night.', 'marit.n Yes. That is how I got brave. In twelves.']],
  dario: [['dario.h I am off duty. I am simply a man with a pastry.', 'dario.n ...Did you hear that? That table? They said “scandal.” No. NO. Off duty.', 'me.h They said “sandal,” Dario.', 'dario.w Even worse. Fashion.'], ['dario.n I write everything down because I am afraid I will forget who I was when I heard it.', 'me.n Who were you today?', 'dario.h Someone who had a good coffee with a friend. Hold on. I need to write that down.']],
  milo: [['milo.h I have not sat in a chair that was not moving since Tuesday.', 'milo.n You know what I like about routes? They only work if you come back.', 'me.h Is that wisdom?', 'milo.h It is a timetable. But sure!']],
  claire: [['claire.h Do not tell the other sister I had whipped cream. There is no other sister. I am the whole chapel.', 'claire.n People expect holy to be quiet. My teacher laughed so loudly the bell rang.', 'claire.h That is a ward too, you know. Laughing where it is dark.']],
  _: [['- You split a pastry and talk about nothing in particular. It is the best kind of talk.']],
};
