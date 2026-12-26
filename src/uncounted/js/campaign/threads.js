// Phone threads for The Uncounted. Beat: [story gate, sender, text, quick replies [[my text, sender, answer], ...]]
import { G } from '../core/context.js';
import { at } from '../narrative/story_chapters.js';

export const THREADS = {
  group: { get name() { return `Class 2-B (${G.s && G.s.f.main >= at(12) ? 19 : 20})`; }, icon: 'chat', beats: [
    [at(1, 3), 'dario', 'BREAKING: new student located. Last hook. Seems nice.', [['Hi everyone!', 'obi', 'HI!!! sorry about the glue'], ['I can read this, Dario', 'dario', 'And now you\'re in the story. Welcome.']]],
    [at(1, 5), 'lotte', 'Lantern tags due Friday. There is a spreadsheet of the reminders.', [['On it', 'lotte', 'Thank you. You are now my favourite cell. B14.'], ['What if I forget?', 'yusuf', 'she will know. she always knows']]],
    [at(2, 1), 'yusuf', 'bakery run, who wants what. i make it nineteen brioche', [['And one', 'yusuf', 'EYYY look who lives here now'], ['Just the one please', 'yusuf', 'a person of culture']]],
    [at(3, 0), 'dario', 'THE ASTERISK IS OUT. Page one. You\'re welcome.', [['That chair gave me chills', 'obi', 'i drew that chair!! it was a normal chair!!!'], ['Take it down, Dario', 'dario', 'It\'s PAPER, {n}. It\'s already in the bins. In a sense it is already down.']]],
    [at(5, 1), 'lotte', 'The register has removed {n} from this group. I have added {n} back. It has removed {n} again. I can do this all day.', [['Lotte it\'s fine', 'lotte', 'It is NOT fine. Added.'], ['Thank you', 'obi', 'WE CAN ALL DO THIS ALL DAY']]],
    [at(6, 5), 'obi', 'my gran says the extra lantern is "just what you do". i asked who taught her. she said "everyone". i asked who taught EVERYONE', [['What did she say?', 'obi', 'she said eat your dinner'], ['Keep asking', 'obi', 'ok. ok i will. she\'s got a face on though']]],
    [at(10, 0), 'tam', 'nobody ask where me and {n} are tonight', [['Tam.', 'tam', 'what. i said dont ask'], ['We\'re fine', 'lotte', 'Text me when you are up. Both of you. By NAME.']]],
    [at(12, 0), 'lotte', 'Nineteen members. I have checked it three times. I took a screenshot. I might frame it.', [['Frame it', 'lotte', 'I\'ve already measured the wall.'], ['Nineteen', 'yusuf', 'nineteen']]],
    [260, 'obi', 'lantern club: we need to decide what the spare ones are FOR now', [['Give them away', 'obi', 'YES. to who. EVERYONE. ok good meeting'], ['Keep one in the window', 'obi', 'ohh. yeah. yeah that\'s it isn\'t it']]],
  ] },
  tam: { beats: [
    [at(1, 5), 'tam', 'this is tam. roe. camera. hello', [['Hello, Roe Camera', 'tam', 'ok that is my name now'], ['Hey! Good to meet you', 'tam', 'you too. last hook suits you']]],
    [at(3, 3), 'tam', 'did you sleep. i didnt sleep. i developed the roll. its just the hall. but the DOOR is shut in every one and i know i propped it', [['Grange got us out', 'tam', 'he RAN. have you ever seen him run'], ['Get some rest', 'tam', 'you first']]],
    [at(5, 1), 'tam', 'they cant just delete you. ive got NEGATIVES of you', [['Technically I\'m the copy', 'tam', 'then its a really good print'], ['It\'s only a week', 'tam', 'dont do that. dont do the no trouble thing']]],
    [at(7, 4), 'tam', 'packing for the manor. torch. film. hairpin', [['Why a hairpin', 'tam', 'no reason officer'], ['No biscuits?', 'tam', 'i LEARNED']]],
    [at(8, 3), 'tam', 'do you think gran heard it. the knocking', [['I think she took a picture of it', 'tam', '...yeah'], ['Come over. Dell\'s cooking', 'tam', 'ok. ok yes']]],
    [at(11, 0), 'tam', 'im not taking a photo tonight. at the count. im just going to be at it', [['Who are you and where is Tam', 'tam', 'shut UP'], ['Good', 'tam', 'stand near me']]],
  ] },
  bea: { beats: [
    [at(2, 0), 'bea', 'This is Bea from Lost & Found. This is a courtesy message to say nothing of yours is currently lost.', [['That is reassuring', 'bea', 'It is meant to be. I send it to very few people.'], ['Not even my pen?', 'bea', 'Blue, chewed? ...I will check again.']]],
    [at(5, 2), 'bea', 'I have made you a card. By hand. It has no number. It has your name, and a drawing of a pen.', [['It\'s the best card I\'ve got', 'bea', 'It is currently the only card you have got. But thank you.'], ['Is it valid?', 'bea', 'It is valid at my desk.']]],
    [at(9, 0), 'bea', 'Question. In the November 1991 box there\'s a child\'s mitten, handed in January 1992. No name of finder. Just "caretaker". Does that help?', [['It might', 'bea', 'I\'ve been keeping it with the other single gloves. It has never looked right with them.'], ['Keep it safe', 'bea', 'I keep everything safe. It is the whole job.']]],
  ] },
  marit: { beats: [
    [at(2, 1), 'marit', 'Twelve lamps, clear sky, one new student visible on Lantern Street carrying too many books.', [['Are you watching me?', 'marit', 'I am watching everything. You were in the way of it.'], ['Hi, Marit', 'marit', 'Good evening. You waved at the wrong roof.']]],
    [at(3, 3), 'marit', 'The school lost all its sounds last night for four minutes. I logged it. I have logged it before. I did not know anyone else could hear it not being there.', [['How often?', 'marit', 'More, each year. And higher up the hill.'], ['You should have said', 'marit', 'To whom? "The quiet was too quiet."']]],
    [at(7, 2), 'marit', 'If you have time. There is a night in the old logs I would like somebody else to look at.', [['On my way', 'marit', 'Bring a coat.'], ['Soon', 'marit', 'It has waited since 1991. It is good at it.']]],
  ] },
  dario: { from: at(3), beats: [
    [at(3, 1), 'dario', 'ok so people are leaving biscuits on the empty nail in 2-B. for the ghost. i may have started a religion', [['Dario.', 'dario', 'It\'s a SMALL religion.'], ['What kind of biscuits?', 'dario', 'Plain. They\'re respectful.']]],
    [at(4, 2), 'dario', 'i keep starting the piece. "for 34 years." then i stop. what\'s the verb. what were they DOING', [['Keeping', 'dario', 'Oh that\'s good. That\'s annoyingly good.'], ['Maybe there isn\'t one', 'dario', 'There\'s always a verb. That\'s the only thing I believe in.']]],
    [at(8, 3), 'dario', 'if i\'d printed it as a mistake. the counted twice thing. everyone would have loved it. it\'s SUCH a good story', [['That\'s why he told it', 'dario', 'yeah. i know. it\'s the best thing blackwood ever wrote'], ['You didn\'t though', 'dario', 'i had it typed up {n}. i had it TYPED UP']]],
    [at(12, 0), 'dario', 'front page is just the names. my editor (me) fought me on it. my editor lost', [['It\'s the best one yet', 'dario', 'Six lines. It took me a week.'], ['No question mark?', 'dario', 'No question mark.']]],
  ] },
  milo: { from: at(2, 1), beats: [
    [at(3, 0), 'milo', 'Number Five was full today! Nine people! Well. Eight, and seat four.', [['Who sits in seat four?', 'milo', 'Nobody! That\'s what makes it seat four.'], ['Nine!', 'milo', 'NINE!']]],
    [at(5, 3), 'milo', 'If anybody ever tells you that you can\'t get on my bus you tell them to come and tell ME', [['I will', 'milo', 'I\'m very mild. But I\'ve got a horn.'], ['Thank you, Captain', 'milo', '...yeah. All right. Got something in my eye. Driving.']]],
    [at(11, 0), 'milo', 'Reg is coming tonight. First time he\'s left the bungalow since spring. He\'s asked me to drive him. In the BUS.', [['Seat four?', 'milo', 'He said no. He said he\'ll stand.'], ['Bring him', 'milo', 'Try and stop me.']]],
  ] },
  claire: { from: at(3, 4), beats: [
    [at(3, 4), 'claire', 'It\'s Sister Claire. Mr. Grange has shown me how to do this. HOW DO I MAKE IT STOP SHOUTING', [['Caps lock, left side', 'claire', 'oh that\'s much more christian'], ['HELLO SISTER', 'claire', 'HELLO {n}. BLESS YOU. WE ARE BOTH SHOUTING']]],
    [at(7, 6), 'claire', 'He was at cards tonight & didn\'t cheat once. I\'m worried about him. You might look in.', [['On Mr. Grange?', 'claire', 'He asked me what I thought forgiveness was *for*. In the middle of a hand.'], ['I will', 'claire', 'Take biscuits. He won\'t eat, but he\'ll have to put the broom down.']]],
    [at(10, 0), 'claire', 'Going down is easy. Remember that there\'s nothing down there that wants you. It only wants you not to have been.', [['That\'s worse', 'claire', 'Yes. But it\'s smaller.'], ['I\'ve got a wedge', 'claire', 'Then you\'ve got everything he has.']]],
  ] },
};
export const CONTACTS = ['group', 'tam', 'bea', 'marit', 'dario', 'milo', 'claire'];

// ---- Starlight Brew hangouts ----
export const HANGOUTS = {
  tam: [["tam.h you came! sit there. no, THERE. the lamp likes you.", "tam.n i photograph strangers because they don't know they're lovely. with you it's different. you know. you just argue.", "me.h I don't argue.", "tam.h ...click."],
    ["tam.n i've been to one school. ever. what's it like, being new?", "me.n You learn where the exits are. You learn not to leave anything in your desk.", "tam.n that's the saddest thing i've ever heard. leave something in your desk. leave a *sandwich*.", "me.h That would be worse for everyone."]],
  bea: [["bea.n I brought you something. It is not a gift. It is a spoon somebody left here in March.", "me.h Should we return it?", "bea.h We are returning it. To its natural habitat. That is why it is called a café."],
    ["bea.n People think I like *things*. I don't, much. I like the moment when somebody says “that's mine”.", "bea.n They always say it as if it were the thing that had been worried."]],
  marit: [["marit.n I ordered the drink with the most foam. I wanted to see it as a nebula.", "marit.h It is a good nebula. Would you like the left arm of it?", "- You drink half a galaxy. It is slightly too sweet, and perfect."],
    ["marit.n Everything you can see up there has already happened. Some of it has been over for a thousand years, and it is still arriving.", "me.n Is that sad?", "marit.n I think that it's *punctual*."]],
  dario: [["dario.h I am off duty. I am simply a man with a pastry.", "dario.n ...Did you hear that? That table? They said “scandal.” No. NO. Off duty.", "me.h They said “sandal,” Dario.", "dario.w Even worse. Fashion."],
    ["dario.n I write everything down because I'm afraid that I'll forget who I was when I heard it.", "me.n Who were you today?", "dario.h Somebody who had a good coffee with a friend. Hold on. I need to write that down."]],
  milo: [["milo.h I have not sat in a chair that was not moving since Tuesday.", "milo.n You know what I like about routes? They only work if you come back.", "me.h Is that wisdom?", "milo.h It's a timetable. But sure!"]],
  claire: [["claire.h Do not tell the other sister I had whipped cream. There is no other sister. I am the whole chapel.", "claire.n People expect holy to be quiet. My teacher laughed so loudly that the bell rang.", "claire.h Quiet's overrated, if you ask me. I've seen what it gets up to."]],
  _: [["- You split a pastry, and talk about nothing in particular. It is the best kind of talk."]],
};
