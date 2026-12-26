// AsteriaChat: story-gated threads, quick replies that always get an answer, a keyword-aware composer, café hangouts.
import { G, pick } from '../core/context.js';
import { Store, K } from '../core/save_manager.js';
import { NPC } from './npc_roster.js';

import { THREADS, CONTACTS, HANGOUTS } from '../campaign/threads.js';
export { THREADS, CONTACTS, HANGOUTS };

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
