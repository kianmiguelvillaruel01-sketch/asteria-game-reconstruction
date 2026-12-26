// ASTERIA: WORLD BEYOND - THE UNCOUNTED. The active campaign.
// s.f.main is the story counter (chapter * 20 + beat). Every beat has its own number, so s.f.sub stays 0.
// Beat: { m, o: objective, at: [map, npc | "@spot", [x, y, dir, sit]?], s: script }
//    or { m, o, leads: [{ k, o, at, s }], need }  - leads are done in any order and are remembered in the notebook.
// Script lines: "id.e text" (speaker + expression), "me.e text", "- narration".
// Stage objects: clue, deduce, flag, give, struck, sec, wall, cg, time, qh, trial, puzzle, sleep, sfx, bgm, { if, then, else }.
export const CHAPTERS = [
  [1, 20, 'One for the Door', 'You arrived in Halden, were given the last hook in Class 2-B, and found out that the school thinks you have been present for thirty-four years.'],
  [2, 40, 'Overdue', 'A bus pass, a high score, a loaf of bread and a chess game, all older than you. Somebody\'s old paper had been folded into yours.'],
  [3, 60, 'The Twentieth', 'Dario printed a ghost. The clock stopped at 11:52. Then Hana turned over a library card and found this week\'s ink.'],
  [4, 80, 'Hands', 'Five people in Halden had been keeping the same secret for thirty-four years. None of them had ever met to compare it.'],
  [5, 100, 'Struck Off', 'The register closed the extra line. The line it chose was yours.'],
  [6, 120, 'Every Bowl in the House', 'Three places in five minutes. It was never one person who would not hold still. It was five people nobody had moved.'],
  [7, 140, 'The Right Number', 'The town had a kind story about a mistake. The tally sheet did not agree with it. The count was right.'],
  [8, 160, 'What the List Said', 'Principal Aldine made a list of houses. Mr. Osei spent thirty-four years respecting wishes nobody had ever had.'],
  [9, 180, 'The Sixth Ticket', 'You turned over the wedge in your pocket and read what it had been saying since the day he gave it to you.'],
  [10, 200, 'Ten Past Four', 'They opened the gate. A ten-year-old had taken the register, and he had not left anybody out.'],
  [11, 220, 'The Count', 'The whole town stood in the courtyard and was counted. All of it, this time.'],
  [12, 240, 'Present', 'Nineteen in the room. Nineteen on the screen. The clock in the foyer has kept time since Sunday.'],
];
export const chapterOf = (m) => { let c = CHAPTERS[0]; for (const k of CHAPTERS) if (m >= k[1]) c = k; return c; };
export const at = (ch, beat = 0) => ch * 20 + beat; // the one way other modules refer to story time
export const FREE_TIME = 260;
export const FESTIVAL = [at(11, 2), at(11, 3)];     // lanterns are up, and it never rains

const NIGHT = { time: [23, 48] }, SLEEP = { sleep: 1 };
const B = (o, where, s, cast) => ({ o, at: where, s, ...(cast ? { cast } : {}) }); // cast: [id, x, y, dir] placed while the beat is open
const L = (o, leads, need) => ({ o, leads: leads.map(([k, lo, where, s]) => ({ k, o: lo, at: where, s })), need: need || leads.length, at: null, s: [] });

const past = (map, beat) => Object.assign(beat, { past: map }); // a beat that happens in somebody's memory

const SCRIPT = {
  // =========================================================================================
  1: [
    B('Have breakfast with Aunt Dell.', ['hm2', 'dell', [12, 2, 'down']], [
      { cg: 'supper' }, "dell.h Sit. Eat. You have eleven minutes and a hill.",
      "- The table is laid for three. There are two of you.", "me.n Is somebody else coming?",
      "dell.n That one? That's for the door. You lay one for the door. Everyone does.", "me.n Who is it for?",
      "dell.h The *door*, {n}. Do not ask a teapot who it's for.", { cg: null },
      { c: [["I've been the extra chair at four schools. I don't mind it.", { dell: 1 }, ["dell.n Well, you're not the extra chair here. The extra chair is over there. Nobody sits in it."]],
        ["It's a nice idea.", { dell: 1 }, ["dell.h It's a damp old town. We have a great many nice ideas and no dry socks."]]] },
      { give: ['phone', 1] }, "dell.n Your phone. My number's in it twice. Once under D and once under H, for Help.",
      "dell.n And if the school asks for a house number, there isn't one. Rooms over the street don't get one. I left the box blank and they sent the form back, so I left it blank again.",
      "- The *golden arrow* points to your next objective. Open the *menu* with X or B, and your *phone* with P."]),
    B('Walk up to Asteria International School and find Ms. Halloran in the foyer.', ['main', 'halloran', [18, 5, 'down']], [
      "halloran.n {n}. You are four minutes early. I shall try not to hold it against you.", "halloran.h Ms. Halloran. Homeroom, literature, and the key to the good stapler.",
      "halloran.n Your form came without a house number. I have asked the new register to be sensible about it. It is a *very* new register.",
      "me.n My aunt says rooms over the street don't get one.", "halloran.n No. They never have.",
      "- It is an ordinary thing to say. She takes slightly too long to say it.", "halloran.n Second floor, third door. There are nineteen hooks along the back wall. Yours is the last."]),
    B('Find your seat at the back of Class 2-B, upstairs.', ['c2b', '@seat'], [
      "- Your hook has your name over it, in the handwriting of somebody who was asked to be neat.",
      "- Past it there is one more nail in the wall. No hook, no label. Somebody has hung a small wooden wedge on it by a loop of string.",
      "tam.n you're standing in my light. no, stay. you improve it.", "tam.h Tam. I do the photographs. You'll be in one by lunch. It isn't personal.",
      { c: [["I usually blink.", { tam: 1 }, ["tam.h everyone usually blinks. that's why i take two."]], ["What's the wedge for?", { tam: 1 }, ["tam.n Doors? ...Huh. I've sat here two years and never looked at it."]]] }]),
    B('Go up to the front. Ms. Halloran is taking registration.', ['c2b', 'halloran', [8, 1, 'down']], [
      "halloran.n Good morning. Nineteen.", "- *And one,* says the whole class, together, without looking up.", "- They say it the way other schools say “here, miss”.",
      "me.n And one what?", "tam.n just *and one*. You count a thing, you say and one. Buses. Sheep. Biscuits. You'll be doing it by Friday.",
      "- Ms. Halloran hasn't said it. She is looking at the room, and then at the screen, and then at the room.",
      "halloran.n The register has us down as twenty. It is a very new register.", { clue: 'roll' }, { clue: 'andone' },
      "halloran.h Obi is in the courtyard, looking for hands. You have two. Go and be useful."]),
    B('Meet Obi by the courtyard fountain.', ['cam', 'obi', [26, 18, 'left']], [
      "obi.h New hands! Don't touch that one, it's wet. Or that one. That one's fine. That one's wet.",
      "obi.n So. End of the month, the whole town stands in this courtyard with lanterns and gets counted. Out loud. The principal reads the number and then we all go home.",
      "me.n That's the festival? You get *counted*?", "obi.h There's also soup.",
      "obi.n First four lamps go up in a set order. There's a rhyme. I know it. I knew it. Help me?", { puzzle: 'lantern' },
      "obi.h Perfect! I make one for everybody, and one over. My gran always made one over. It's unlucky to come out even."]),
    B('Your student card is ready. Collect it from Bea at Lost & Found, off the foyer.', ['lf', 'bea', [6, 1, 'down']], [
      "bea.n Name. No, I have you. It's still warm. It isn't lost, but nobody else in the building owns a drawer.", "bea.n Check it before you sign. People will sign anything.",
      "- The photograph is you. The name is you. In the corner, in very small print: *Cards issued to this household: 6.*", "me.s It says there are six of these.",
      "bea.h Oh, good. I thought it was me. I've only ever made you the one.",
      "bea.n It didn't want to go in with the new cards, either. The machine kept filing it at the front, with the old ones.", { clue: 'card6' },
      "bea.n Ask Hana. It's always the library."]),
    B('Take your card to Hana at the library desk.', ['lib', 'hana', [3, 13, 'down']], [
      "hana.n Welcome. Four books, two weeks each. You have three left.", "me.n I haven't borrowed anything.", "- She turns the screen round, so that you can both be puzzled by it.",
      "hana.n *Knots and Splices for Young Mariners.* Due back on the second of December. Nineteen ninety-one.",
      { c: [["I would like to apologise for the delay.", { hana: 1 }, ["hana.h The fine would be larger than the building. That was a joke. There are no fines."]], ["I wasn't born.", { hana: 1 }, ["hana.n No. We usually require it."]]] },
      { clue: 'book' }, "hana.n The old records were fed into the new register over the summer. It is having some difficulty telling people apart.",
      "hana.n I'll put in a correction. You don't have to do anything. I thought you would rather hear it from a person."]),
    L('Lessons are over. Everybody has a club, and everybody wants you to see theirs. Look in on two.', [
      ['music', 'Soo-ah and Nikhil, in the auditorium', ['aud', 'sooah'], [
        "sooah.h New ears! Stand there. No, there. We need somebody who doesn't know the school song.", "nikhil.n It has four verses. The third one is about herring. You may sit out the herring.",
        "- They play it through. It's not a good song, but it's a very *willing* one. Just before the last verse there's a gap in the tune, and Soo-ah stamps her foot. Five times. And then once more, softly.",
        { c: [["Stamp along.", { sooah: 1, nikhil: 1 }, ["- Five, and a soft one. You get it right first time.", "sooah.s See? Everyone gets it. Nobody ever teaches it, and *everyone gets it*. I love that bar."]], ["Ask who wrote it.", { sooah: 1, nikhil: 1 }, ["nikhil.n The words are by a headmaster. The tune is by a different headmaster. That bar isn't by anybody. I've looked."]]] }]],
      ['gym', 'Coach Brannagh, in the gymnasium', ['gym', 'brannagh'], [
        "brannagh.h Fresh legs! Twenty star jumps! Come on, I'll do them with you!", "- She does. She counts them so loudly that something falls off a shelf.", "brannagh.h ...nineteen, TWENTY! And one!", "- You do one more. It's impossible not to.", "me.n What's the extra one for?",
        "brannagh.h Whoever couldn't make it! That's what my coach said. I always thought it was a lovely way to get another jump out of a child."]],
      ['roof', 'Marit, on the roof', ['obs', 'marit', [12, 11, 'up']], [
        { time: [17, 30] }, "marit.n You are standing on my tripod leg. It is fine. Everybody does it once.", "marit.n See the harbour? Twelve lamps. I log them every evening.", "me.n Why?", "marit.n Because if a thing is always the same, you will notice the day it isn't.",
        "- She writes it down. You can see the column over her arm, going back for years, in the same small hand. *12, and 1. 12, and 1. 12, and 1.*", "me.n What's the one?", "marit.n ...The *twelve* are lamps."]],
      ['sums', 'Mr. Pryce, who is giving away biscuits. Class 2-A', ['c2a', 'pryce'], [
        "pryce.n Mathematics Club. There are biscuits. That's the entire recruitment strategy.", "pryce.n Here's a puzzle, then. A shepherd counts his sheep over a wall, and the number is right. In the morning there's a sheep on the wrong side. How?", { c: [["He counted one twice.", { pryce: 1 }, ["pryce.n That's what everybody says. It's possible. It's even kind."]], ["It wasn't one of his sheep.", { pryce: 1 }, ["pryce.s ...Oh, that's good. That is very good. Nobody has ever said that.", "- He looks at you for slightly too long, and then he offers you the tin."]]] },
        "- As you go he shuts the cupboard behind his desk, although it wasn't open very far."]],
    ], 2),
    B('You have a free hour. Yusuf says the Morning Loaf bakery on Lantern Street is where people go.', ['bk1', 'yusuf', [10, 6, 'right', 1]], [
      "yusuf.h New person! Sit. You look like somebody who's been corrected by a computer.", "yusuf.n This is a brioche. It fixes about forty percent of things.", { give: ['brioche', 1] },
      "- At the end of the counter there is a heel of bread, wrapped in paper, by itself. You reach for the sugar next to it.", "marta.x That one's spoken for.",
      "yusuf.n Every week there's one. Nobody ever comes. I've got theories.", "marta.n He has crumbs.", "yusuf.h I have *both*."]),
    B('Go home over Lantern Street. Aunt Dell has supper on.', ['hm2', 'dell', [12, 2, 'down']], [
      { time: [19, 10] }, { cg: 'supper' }, "dell.n Well? Did they give you a hook?", "me.h The last one.", "dell.h Best one. You can always find it.",
      "- Your phone lights up beside the third bowl.", { sfx: 'msg' },
      "- *ASTERIA SCHOOL REGISTER. We could not confirm one member of Class 2-B. Please tap to confirm that you are present.*",
      { c: [["Tap it. I'm present.", {}, [{ flag: 'tapped' }, "- *Thank you, {n}. You have now been present for 34 years.*"]],
        ["Put the phone face down.", {}, ["- It buzzes again against the wood. Then it gives up waiting, and answers for you.", "- *Present. Thank you, {n}. You have now been present for 34 years.*"]]] },
      "dell.n No phones at the table, love.", "- You turn it over. You eat your soup. Neither of you looks at the third chair, because there is no reason to.", { cg: null }, SLEEP]),
  ],
  // =========================================================================================
  2: [
    B('Dario from the school paper wants you. He is in the second-floor hall.', ['hal', 'dario', [14, 3, 'down']], [
      "dario.h {n}! Dario Quill, *The Asterisk*. LOCAL PUPIL OWES LIBRARY SINCE BEFORE BIRTH. Tell me I'm wrong.", "me.n Hana told you?", "dario.n Hana told me it was *private*. That's how I knew it was good.",
      "dario.n Here's the thing. If the register's mixed you up with somebody, it won't only be a library book. Go and ask what else you've apparently done.",
      { flag: 'nb', sfx: 'item' }, "- He gives you a reporter's notebook. It has already been used, by somebody left-handed, for one page.",
      "dario.x Rule one. Write down what they *said*, who said it, and where. Not what you think it means. What you think it means goes on page two.",
      "- Your *Notebook* is in the menu. Clues go in as you find them. Now and then you will have to say what they add up to."]),
    L('Four places in Halden think they already know you. Ask what they have on file.', [
      ['bus', 'Show your pass to Milo at Station Plaza', ['stn', 'milo'], [
        "milo.h First ride! Let's see the pass. ...Not your first ride.", "- He turns the reader so you can see it. *11,904.*",
        "milo.n Same trip, every one. First bus of the morning, Saltmarsh to the harbour. Since before I could drive.",
        "milo.n That'll be the extra. First run of the day you punch one more ticket than you've got people, and you leave seat four. My old driver did it, so I do it.", "me.n Who's it for?",
        "milo.w ...You know, he retired before I thought to ask.", { clue: 'bus' }]],
      ['score', 'Try the arcade cabinets at the Bike & Tech Kiosk', ['ksk', 'devon'], [
        "devon.s It's YOU! You're on the BOARD!", "- Comet Guard, all-time table. You tapped your card to pay, and a line near the top has started to blink.",
        "- *3rd. NIC. 88,150. 21 NOV 91, 18:07.*", "devon.n I've been trying to beat that since I was seven. I thought NIC was, like, a legend. Are you a legend?",
        { c: [["No. It's a mix-up.", { devon: 1 }, ["devon.d Aw. ...That's worse. Then who do I beat?"]], ["Obviously.", { devon: 1 }, ["devon.h I KNEW it. You don't even look old!"]]] }, { clue: 'score' }]],
      ['loaf', 'Ask Marta at the Morning Loaf what is on your account', ['bk1', 'marta'], [
        "marta.n Card. ...That's odd. You've got a standing order.", "- She doesn't look as though it is odd. She looks as though somebody has walked in on her.",
        "marta.n One heel loaf, Saturdays. A.O. It's my mother's order, not mine. I only bake it.", "me.n Who pays for it?", "marta.x It's paid.", { clue: 'loaf' }]],
      ['chess', 'The register says you are playing chess with Mr. Pryce. Find him in Class 2-A', ['c2a', 'pryce'], [
        "pryce.n Ah. My opponent. According to the register you and I have been at it for thirty-four years, and it is your move.", "me.n What are the initials?", "pryce.n M.V. You play a very dishonest bishop.",
        "- There is a cupboard behind his desk. The door is open a hand's width. On the middle shelf, dusted, is a chessboard with a game on it.",
        "pryce.w I would prefer that you didn't touch it. ...Thank you.", { clue: 'chess' }]],
      ['clinic', 'Nurse Boyle at the clinic needs to “check something” on your file', ['cli', 'boyle'], [
        "boyle.n Sit up here. Any headaches? Any dizziness? Sleeping?", "me.n Is something wrong?", "boyle.h Not with *you*. The register has you down as expecting. In February.",
        "- She waits just long enough.", "boyle.h I must say you look very well on it.", { clue: 'clinic' }]],
    ], 4),
    B('Take your notes to Hana. It is her register, more or less.', ['lib', 'hana', [3, 13, 'down']], [
      "hana.n You went and asked. I only filled in a form. ...That was better than a form.", "hana.n Before I say anything. What do *you* think it is?", { deduce: 'd1' },
      "hana.n Yes. The register matches people by household. Same house, same file. It saves time with brothers and sisters.",
      "me.n I haven't got a house number.", "hana.w No. So somewhere in the boxes there is old paper with the same blank. And the register has decided that *blank* is a house, and that you both live in it.",
      "me.n Whose paper?", "hana.n That is what bothers me. I packed eleven boxes. I labelled eleven boxes. The scanner took in twelve.", { clue: 'box12' }, "hana.n Mr. Grange carried them up."]),
    B('Find Mr. Grange in the foyer at the end of the day.', ['main', 'grange', [11, 3, 'down']], [
      { time: [17, 40] }, "- The last pupils are going out. He stands by the doors with a broom he isn't using, and his lips move.", "grange.n ...Nineteen. And one.",
      "- He bends and pushes a small oak wedge under the foyer door with his foot. It's a thing he has plainly done ten thousand times.",
      "me.n Did you carry twelve boxes up to the library?", "grange.n Carried what there was.", "me.n Hana says eleven.", "grange.n Then she'll be right. She's careful.",
      "- That is not an answer, and he knows you know it. He takes another wedge out of his pocket, and holds it out.",
      { give: ['ward', 1] }, "grange.n Have that. I make them. Every door in this place wants to shut on somebody.", { clue: 'wedge' }, "grange.n Don't let it.",
      { time: [20, 0] }, SLEEP]),
  ],
  // =========================================================================================
  3: [
    B('The Asterisk is out. Everybody in the foyer is reading it.', ['main', 'dario', [20, 7, 'down']], [
      "- *WHO IS THE TWENTIETH?* It takes up most of the front page. There is a drawing of an empty chair. It's a good drawing.", "dario.h Before you say anything. There's a question mark. A question mark is a legal document.",
      { c: [["You could have asked me.", { dario: 0 }, [{ flag: 'darioAsked' }, "dario.w ...Yeah. I could have. I got excited. I'll ask next time. I mean it, I've written it on my hand."]], ["It's a good headline.", { dario: 1 }, ["dario.h It IS a good headline."]]] },
      "dario.n People have been coming up to me all morning. The foyer clock stops every night. There's an extra person in the class chat. Tam's got a photo thing. It's all the *same thing*, {n}. There's somebody here nobody can see."]),
    L('Dario thinks the school has a ghost. Follow it up.', [
      ['gap', 'Ask Tam about the class photographs, in the darkroom on the third floor', ['drk', 'tam', [5, 3, 'up']], [
        "tam.n shut the door. no. leave the wedge in, grange gets sad.", "tam.n look. ninety-two. ninety-three. every class photo till now. see the right-hand end?",
        "- In every print there is a space at the end of the row. The width of one person.", "tam.n I thought I'd been framing it wrong. Then I found out I'd been *told* to. Leave one for the door. Everyone before me got told too.",
        "tam.n now look at 1990.", "- No gap. People are packed in shoulder to shoulder. Somebody's elbow is in somebody's ear.", "me.n And 1991?", "tam.w there's a frame for it. it's on the wall. there's nothing in it.", { clue: 'gap' }]],
      ['chat', 'Ask Lotte about the class chat, in the Student Council room', ['cou', 'lotte'], [
        "lotte.x Nineteen people. Twenty members. I check it at eight, at twelve and at four.", "- She shows you. At the bottom of the list there is a grey circle with no name under it. *Joined before this group was created.*",
        "lotte.w I remove it. It's back by lunch. Everybody thinks it's funny. I run the gate count at the festival, {n}. It is not *funny*.", { clue: 'chat' },
        { c: [["We'll find out what it is.", { lotte: 1 }, ["lotte.n Good. Put it in writing. ...I'm joking. I'm not joking."]], ["Maybe it's just a bug.", { lotte: 1 }, ["lotte.n Then it's a bug that says *and one*."]]] }]],
    ]),
    B('Meet Tam by the foyer clock tonight, to see whether it stops.', ['main', '@clock'], [
      NIGHT, "- Tam has brought film, a torch, and four biscuits.", "tam.n dario says it stops by itself. things don't stop by themselves.", "me.n What time?", "tam.n any minute. it's always the same m-",
      { sfx: 'tick' }, "- *11:52.* The pendulum swings out, and does not come back.", { bgm: null },
      "- It isn't the clock that frightens you. It's everything behind it. The pipes. The sea. The drinks machine. All the small sounds you had stopped noticing have been *put down*, like people putting down their forks.",
      "tam.w {n}. I propped the door.", "- The door you came in by is shut.", { qh: 1, tam: 1 },
      "- The hum of the drinks machine comes back first. You could kiss it.", "- The front door is open. There's a wedge in it. Mr. Grange is holding a lamp, and he has the look of a man who has run up a hill and doesn't intend to mention it.",
      "grange.n Four minutes. That's all that was. It feels longer.", "tam.w that was NOT-", "grange.n It goes quiet, this end of the year. You find a door and you put something in it and you wait. That's all there is to know.",
      "- He walks you both down the hill. At the bottom he counts you, under his breath, with one finger.", "grange.n Two. And one.", SLEEP]),
    B('Mr. Grange plays cards with Sister Claire. She might say more than he does. Halden Chapel, Old Quarter.', ['chi', 'claire', [8, 2, 'down']], [
      "claire.h You've got the look. Sit down. It'll have been the school, then. It's getting up the hill.", "me.n Is it a ghost?", "claire.n People want it to be the dead. They'd find that restful.",
      "claire.n I'll tell you what I know, and it's short. It comes at eight minutes to midnight. It starts low, by the water. It can't hurt you. All it can do is leave you out.",
      "claire.n And in all the years I've known it, it has never once told me a thing that nobody living knew.", "- She lets you look at that for a while.", "me.n So somebody living knows.",
      "claire.h I polish candlesticks, {n}. I'm not supposed to be the one who says so.", { clue: 'quiet' },
      "claire.n Is that one of his wedges? Good. When it comes for you, put that down and stand behind it. It won't fight. It'll keep a way open.",
      { flag: 'ward', sfx: 'ward' }, "- You can *hold the door*. In the Quiet Hour, press C or the WEDGE button to stop what is coming and push it back."]),
    B('Hana wants you at the library. She used a full stop. It must be serious.', ['lib', 'hana', [3, 13, 'down']], [
      "hana.w I went to close your overdue book. I thought I would pull the paper card, to be thorough.", "- It's a long card, soft at the corners, with another card taped to the bottom of it, and another taped to that.",
      "hana.n It has been renewed by hand, every single year. Thirty-four times.", "me.n By the register.", "hana.n The register is four months old.", "- She turns it over. Rows of rubber stamps, purple, going back and back. The last one comes off a little on her thumb.",
      "hana.n This is from Tuesday.", { clue: 'stamps' }, "hana.x I do not believe in Dario's ghost. Ghosts do not have a date stamp. *Staff* have a date stamp.", { time: [20, 0] }, SLEEP]),
  ],
  // =========================================================================================
  4: [
    L('Somebody living is keeping the old records going. Go back to the five people whose hands are on them.', [
      ['nora', 'Ask Nora Sterling who renews the overdue book. School library', ['lib', 'nora'], [
        "nora.h Reading Club? We're only two short of a - oh.", "- You've put the card on the desk.", "nora.n ...It was my first month. I was nineteen. A girl came in out of the rain, and you can't have a card without proof of address.",
        "nora.n So I made her one and left the address blank. She read standing up, by the radiator. She had the coldest hands I've ever touched. She wanted the knots book for her little brother.", "me.n What happened to her?",
        "nora.n She's overdue.", "- She says it quite lightly.", "nora.d If I send it to Withdrawn there's a box for the reason. There's only room for one word. So every year I renew it.",
        "nora.n I never told anyone. It's one book. It isn't doing any harm.", { clue: 'k_nora' }]],
      ['silas', 'One cabinet at the kiosk is out of order. Press start until it gives in', ['ksk', '@cab'], [
        "- *OUT OF ORDER.* You press start. Nothing. You press it again.", "- The screen says: *PERSISTENT, AREN'T YOU.*", { sfx: 'unlock' }, { sec: 'tok' },
        "- The whole cabinet rolls sideways. There are stairs behind it, and a man halfway up them with a soldering iron.", "silas.n We're closed. We've been closed since ninety-one.", "me.n I'm on your board. Third place.",
        "silas.x No. You're not. That's Nic's.", "silas.n Kid. Nine, ten. Every Thursday, with one token. *One.* He could make it last an hour. Tongue sticking out the side of his mouth.",
        "silas.n He said he'd have second place by Saturday. Saturday we shut early, for the weather.", "me.n And the board's still on.",
        "silas.n It runs off a battery. Battery dies, board's gone. So I change it every year with the power live. Doesn't lose a second. ...It's just good maintenance.", { clue: 'k_silas' }]],
      ['marta', 'Ask Marta where the loaf goes. Morning Loaf', ['bk1', 'marta'], [
        "marta.n You've got that face on again. All right.", "marta.n My mother left me the shop, the oven, and a page of instructions. Line six. *One heel loaf Saturdays, A.O. Do not charge.*",
        "marta.n She used to stand there, where you are, and eat the heel while it was hot. Mum said she laughed with her mouth full. Said the baby liked the crust.", "me.n Where does it go?",
        "marta.n I walk it down to the harbour and put it on the wall, by where Fish Row used to be.", "marta.d Gulls have it by seven. I know that. I know it's gulls.", { clue: 'k_marta' }]],
      ['milo', 'Milo has rung his old driver about the extra ticket. Station Plaza', ['stn', 'milo'], [
        "milo.d I rang Reg. I asked him who seat four was for. {n}, he *cried*. I've never heard that man so much as sigh.",
        "milo.n Big fella, he said. Hands like rope. First bus, exact change, and he'd say “morning, Captain”. To a *bus driver*. Reg said he used to look forward to it.",
        "milo.n Then one Monday he wasn't at the stop. Reg waited two minutes anyway. And he punched the ticket. He said he couldn't not.",
        "milo.w Thirty-four years. I've been doing it for six of them. I thought it was *manners*.", { clue: 'k_milo' }]],
      ['pryce', 'Mr. Pryce knows exactly who M.V. was. Class 2-A', ['c2a', 'pryce'], [
        "pryce.n Voss. A retired deckhand. He cheated constantly. He'd move that bishop while I was pouring the tea, and then he would compliment me on the tea.",
        "pryce.n It's *my* move, you see. That's the difficulty. I know what it is. It wins. I have known since 1991.", "me.n Then why don't you play it?", "pryce.d Because then the game is over.",
        "- He opens a drawer, and shows you a letter that has been folded and unfolded until it's nearly four pieces of paper.",
        "pryce.n I went to the council, that December. I said a man was missing. *“We have no record of any person by that name.”* I'm a mathematician. I was quite prepared to be told I was wrong.", { clue: 'k_pryce' }]],
    ]),
    B('Take it to the others. Lotte has booked the council room and brought a kettle.', ['cou', 'lotte'], [
      "- Tam is on the windowsill. Dario is on the floor. Hana has brought coasters.", "lotte.n All right. {n} talks. Nobody interrupts. Dario.", "dario.n I didn't say anything.", "lotte.n You breathed in.", { deduce: 'd2' },
      "- For a while there is only the kettle.", "dario.w So it isn't haunted. It's... *looked after.*", "hana.n They each think they're the only one.", "tam.n they're all describing someone different, though. girl. boy. big man. old man. a woman who's having a baby.",
      "dario.n It's been thirty-four years. Witnesses are terrible. Ask three people about a hat.", "- Nobody argues. It's a reasonable thing to say. You write it on page two.",
      "dario.n ...I've got a front page and I don't want it. {n}. It's your name that's mixed up in it. What do I do?",
      { c: [["Print it. Ask if anyone else remembers.", { dario: 1 }, [{ flag: 'printed' }, "dario.n An appeal. No drawing. No question mark. Okay.", "hana.w They told {n} those things. They didn't tell the *paper*.", "dario.n I'll leave the names off.", "hana.x It's Halden. That isn't the same as leaving the names off."]],
        ["Hold it. They trusted us with that.", { hana: 1 }, [{ flag: 'held' }, "dario.d Yeah. ...Yeah. I'll put the soup on the front.", "hana.h Thank you. I'll ask the register people quietly. It's only a correction slip."]]] }]),
    B('Go home. Ask Aunt Dell about the third bowl.', ['hm2', 'dell', [12, 2, 'down']], [
      { time: [19, 30] }, "me.n When did you start laying one for the door?", "dell.n Oh... always. No. My mother didn't. I must've started when I moved into town. Everybody was doing it. After the Surge.", "me.n What was the Surge?",
      "- She dries a plate that is already dry.", "dell.n The flood. Ninety-one. The whole lower town came up through the tunnel in the dark, and they shut the gate behind them, and the water stopped at the gate.",
      "dell.n Two hundred and twelve people. And every one of them got out. That's what the Count is *for*, love. That's why we do it. Everybody got out.", { clue: 'surge' }, "dell.n Two hundred and twelve. And one.",
      "- She has said it all her life. Tonight she hears it. She looks at the third bowl as though somebody had just moved it.", "dell.w ...Eat up. It's getting cold.", SLEEP]),
  ],
  // =========================================================================================
  5: [
    B('Principal Aldine would like a word. She is in the foyer.', ['main', 'aldine', [19, 3, 'down']], [
      "aldine.n {n}. A word. Nothing dreadful.",
      { if: (f) => f.printed, then: ["aldine.n The county has read the school paper. They would like to know why we have one more pupil than we have pupils."], else: ["aldine.n The county has seen a correction slip. They would like to know why we have one more pupil than we have pupils."] },
      "aldine.n They have asked me to close the extra line by noon. The register is quite sure which one it is.", "me.n Which one is it?", "aldine.w Yours. It considers you to be the copy.",
      "me.s But I'm the one who's *here*.", "aldine.n Yes. I did type that. There isn't a box for it.", "aldine.n It is a formality. You will be re-entered within the week. You will hardly notice.",
      "- She takes off her glasses, looks at them, and puts them on again.", { struck: 1 }, { sfx: 'buzzer' }, "- Your phone lights up. *Student card deactivated. No such person.*"]),
    B('Go to registration anyway. Class 2-B.', ['c2b', '@seat'], [
      "- From today the names have to be read off the screen. That is the rule.", "- Ms. Halloran reads eighteen of them. She gets to the bottom, and stops. You are sitting right in front of her.",
      { c: [["“Here.”", { halloran: 1 }, [{ flag: 'saidHere' }, "halloran.d Yes. ...Yes. So you are."]],
        ["Say nothing. You know how to be no trouble.", { tam: 1 }, ["- You have been new four times. You could teach a class in it.", "tam.x {n}'s *here*, miss.", "halloran.d I know, Tam. I can see."]]] },
      "halloran.n Eighteen, then.", "- *And one,* says the class.", "- They say it the way they always do, without thinking. And then they do think. One after another, every one of them turns round and looks at you."]),
    L('Find out what still works without a name.', [
      ['couto', 'Try to get lunch from Chef Couto in the cafeteria', ['can', 'couto'], [
        "- Your card makes a small flat sound. *No such person.*", "couto.n The machine says I can't sell you soup.", "couto.n So I'm not selling it. This is soup I have *spilled*. Into a bowl. Next to a spoon.", "me.h Thank you.",
        "couto.w I've got to put it through as something. It makes me put it through as *waste*, {n}. I pressed the button. I didn't like pressing it."]],
      ['milo', 'Try the bus. Milo, Station Plaza', ['stn', 'milo'], [
        "milo.n Pass says no. Fancy that. Hop on.", "me.n I can't pay.", "milo.n Already punched one more than I've got. Same as every morning. Seat four, it's yours.",
        "- You sit in seat four. The glass beside it is cleaner than the rest. Somebody has been wiping it, for years, for a man to look out of.", "- You get off after one stop. You don't know why your eyes are doing that."]],
      ['hana', 'Hana says she has something for you. School library', ['lib', 'hana', [3, 13, 'down']], [
        "hana.n I can't lend to somebody who doesn't exist. So I have lent it to me, and I'm careless. Here.", "- It's *Knots and Splices for Young Mariners.* Between the pages there is a folded printout.",
        "hana.w I printed your file, before it closed. The whole file. I'm not supposed to have done that. I've been hiding it in the one book everybody knows about.", "- Six cards, all with the address left blank. One of them is yours.",
        "me.s There are *five* others.", "hana.n Five cards. Dario says it could be one person with five sets of initials, keeping out of somebody's way.", "hana.n Look at the dates, though. I couldn't make the dates behave.", { clue: 'blank' }]],
      ['osei', 'Buy noodles with actual money. Mr. Osei, Asteria Mart', ['mrt', 'osei'], [
        "- You try the card, out of habit. *No such person.*", "- Mr. Osei reads that for longer than it deserves.", "osei.n I had a letter that said that, once.", "me.n About you?",
        "osei.n About my sister. She came here in ninety-one for the cannery season. She wrote every week, and then she didn't. So in the spring I came. I asked at the council office. They were very kind. They gave me tea.",
        "osei.n *“We have no record of any person by that name.”* I said, I'm not asking after a record.", "- He straightens the receipt roll, which was straight.",
        "osei.n I took a job for the summer, in case she came back for her things. This is the job.", "me.n What was her name?", "osei.h Ama.", { clue: 'osei' },
        "- *A.O.* One heel loaf, Saturdays, on the harbour wall. You know precisely where it goes. You know about the gulls.",
        { c: [["Tell him about the loaf.", { osei: 2 }, [{ flag: 'toldOsei' }, "me.n Mr. Osei. There's a bakery order. A.O. It's been baked every Saturday since 1991.", "osei.s ...*Every* Saturday?", "me.n I don't know what it means yet. I only thought you should have it.",
          "- He walks to the door and turns the sign round to CLOSED. It is two in the afternoon.", "osei.n Thank you. I would like to sit down now."]],
          ["Say nothing. You aren't certain, and he has been told things before.", {}, [{ flag: 'keptOsei' }, "- You pay. He counts your change into your hand, and then he counts it again.", "osei.n Careful going home, {n}.", "- It is four hundred yards. You think about it for all of them."]]] }]],
    ]),
    B('Lotte has something for you to sign. Student Council room.', ['cou', 'lotte'], [
      { time: [17, 30] }, "lotte.x I've made a list. It isn't official. It's in *pen.*", "- CLASS 2-B, it says. Eighteen names, in eighteen different handwritings. Obi's has glue on it. At the bottom there is a line with nobody on it, and she is holding out the pen.",
      "lotte.n The register counts records. I've been thinking about it all day. I run the gate. I'm supposed to count *people*.", "- You sign. It isn't a good signature. It wobbles in the middle.",
      { flag: 'penlist' }, "- Somebody is in the doorway. You don't know how long she's been there.", "halloran.n That is a better register than mine.", "halloran.d ...Nineteen, Miss Brandt. Well done. Nineteen.", "- She doesn't say the rest of it. She looks as if she might be sick.", { time: [20, 0] }, SLEEP]),
  ],
  // =========================================================================================
  6: [
    B('The county archivist is not from Halden, so she is allowed to find things odd. Ines Vale, Old Town Archive.', ['arc', 'ines'], [
      "ines.h You're the one who doesn't exist. Lovely. I'm the one who isn't from here. Sit down.", "ines.n “And one.” I have asked four people where that comes from, and I've been given four different centuries.",
      "me.n The museum says 1702.", "ines.n The museum has a *tea towel* that says 1702.", "- She clears a space on the long table, and lays Hana's printout in it, and puts a ruler beside it.",
      "ines.n Everyone keeps telling you who this person was. Don't look at who. Look at *when*."]),
    B('Lay the five cards out on the reading table and read the times.', ['arc', '@table'], [
      "- Thursday, 21 November 1991. The library stamp says 18:02. The bus punch says 18:05. The arcade says 18:07.", "- You move them about. You turn one round. You try to make it one person, running.", { deduce: 'd3' },
      "- Ines doesn't say anything. She gets five teacups down off the shelf and sets them on the table, one beside each card.", "ines.n Everyone in this town says *the* extra. *The* one. Have you noticed? As if it were easier to carry if there was only one.",
      { flag: 'five' }, "me.n Somebody must have written their names down. Somewhere.", "ines.n They came by sea, I should think. The seasonal people did. And I know a woman who has never thrown away a page in her life."]),
    B('Ask Miss Frye for the ferry log, autumn 1991. Harbour Row.', ['hrb', 'frye'], [
      "frye.n September of ninety-one. You will wash your hands, please.", "- The columns are perfect. A sailing is out and back. Every *out* has its *back*, page after page, like stitching. And then six that don't.",
      "- *T. Mazur, net-mender. A. Osei, packer. P. Duarte, laundry. N. Duarte, child, half fare. M. Voss, retired. S. Halik, boilerman.* All of them the same address: Net Loft, Fish Row.", { clue: 'ferry' },
      "frye.n Six singles. I reported it that December. I was told I had miscounted.", "frye.x I have never miscounted a sailing in my life. But one says “yes, sir”, and one is forty years old, and one has a mother to keep.",
      "me.s Six.", "frye.n Six.", "- Five cards. Six tickets. You write the last name down, and put a question mark next to it."]),
    B('Fish Row isn\'t on the map any more. Look for where it was, along the harbour wall.', ['hrb', '@fish'], [
      "- Between the net stores there's a gap as wide as one house. The buildings on either side don't quite lean into it.", "- On the sea wall is a square of greaseproof paper, held down with a stone. A few crumbs. It's Saturday's.",
      "- At about head height, in the brick, six iron coat hooks. The sixth is lower than the others. It would be the right height if you were ten."]),
    B('Old Piet has fished this wall for fifty years. Ask him.', ['hrb', 'piet'], [
      "piet.n Net Loft. Aye. Blackwood's. He took in the season people. It wasn't on the rates, being a loft. He'd not have wanted that said.", "piet.h They'd sing, Fridays. The big one had a squeezebox. You'd hear her laughing right down on the slip.", { clue: 'loft' },
      "me.n What happened to them?", "- He reels in. There is nothing on the hook. It occurs to you that you've never seen him bait it.", "piet.n Everybody got out. Two hundred and twelve.", "piet.d ...And one."]),
    B('Go home.', ['hm2', 'dell', [12, 2, 'down']], [
      { time: [19, 40] }, "- You read her the names. You've got as far as the boy's half fare when she puts her hand up for you to stop.", "dell.d I've laid that place every night since I was thirty. I never once asked who for. I told *you* off for asking.",
      "dell.n How many did you say?", "me.n Five. It might be six.", "- She goes to the cupboard and takes down a bowl. Then she takes down another.", { cg: 'supper' },
      "- She sets the table for all of them. It takes every bowl in the house, and the good jug, and the thing you keep the keys in.", "- You eat your supper very quietly, in all that company.", { cg: null }, SLEEP]),
  ],
  // =========================================================================================
  7: [
    B('Ms. Halloran was seventeen in 1991. Ask her. Class 2-B, after lessons.', ['c2b', 'halloran', [8, 1, 'down']], [
      { time: [15, 40] }, "halloran.n I teach literature, {n}.", "me.n You were there.", "halloran.n I held the clipboard. Two hundred and twelve people came up through that tunnel in the dark, and I ticked every one. It's the only thing I've ever done that was in the newspaper.",
      "me.n And one?", "halloran.x *Don't.*", "- She isn't angry. It comes out the way it would if you'd put your hand on a hot stove.",
      "halloran.n Go and see Piet. He turned the wheel. He'll tell you we got the number wrong. You should hear that one first. He tells it very kindly."]),
    B('Hear Old Piet\'s version. Harbour Row.', ['hrb', 'piet'], [
      "piet.d She sent you. Aye, well. It's time, I suppose.", "piet.n We got it wrong. There. Some lad ran back through for a cat, and when he came up again she ticked him twice. So it came out at two-twelve, and it was two-eleven. We shut it one short.",
      "piet.n Nobody's fault. You can't hang a man for a sum.", "me.n Who told you that?", "piet.n Mr. Blackwood. Took me aside on the Sunday morning, private. It was good of him.", { clue: 'twice' },
      "piet.d That's who I say it for. “And one.” The one we dropped.", "- He has carried it for thirty-four years. He offers it to you like something he's kept dry inside his coat."]),
    L('Piet says somebody was counted twice. See if that is true.', [
      ['tally', 'The tally sheet is framed in the Halden Museum. Ask Sable', ['mui', 'sable'], [
        "sable.n “The bravest sheet of paper in Halden.” I didn't write the label. I only dust it.", "me.n Has anybody ever read it?", "sable.s ...It's a list of names. One doesn't *read* it. One *admires* it.",
        "- You read it. You read all two hundred and twelve. It's neat, and then it is less neat, and then the pencil has gone through the paper.", "- No name has two ticks. In the margin, very small: *J. Mbeki back for cat. Already ticked, not counted again. H.*", { clue: 'tally' },
        "- And at the top, where a frame would normally hide it: *Copied from: Rates Book, Lower Town, households.*", { clue: 'list' }, "sable.w I've had that on the wall for eleven years."]],
      ['photo', 'Tam has found a box of her grandmother\'s negatives. Darkroom', ['drk', 'tam', [5, 3, 'up']], [
        "tam.n my gran took one frame in the shelter. two in the morning. she never printed it. she wrote *don't* on the envelope.", "- You watch it come up in the tray.", { cg: 'shelter' }, "tam.n They're all singing. It's nice, right? It's like a poster. And then I looked at the *kids*.",
        "me.n They're asleep.", "tam.w so who's everybody singing to?", "tam.n That's Piet. He's got his hands over his ears. You don't do that for singing. You do that for whatever the singing's *for*.",
        "- One girl isn't singing. She has a clipboard. She is looking at the door.", { cg: null }, { clue: 'photo' }]],
    ]),
    B('Take what you know back to Ms. Halloran.', ['c2b', 'halloran', [8, 1, 'down']], [
      { time: [16, 40] }, "halloran.n You've read the sheet.", { deduce: 'd5' },
      "halloran.n Thank you. I've wanted somebody to say that for thirty-four years. I'd have preferred it not to be a pupil.",
      "halloran.n I said, *there's somebody knocking.* He said, what does the list say? I said two hundred and twelve. He said, and how many have you got?", "halloran.d And I'd got two hundred and twelve. I was so *pleased* that it came out.",
      "halloran.d He said, *then it's the water.*", { clue: 'knock' }, "- Down the corridor somebody drags a chair, and you both jump.",
      "halloran.n The water was in the tunnel. There were two hundred people behind me. I have been through it every way there is, and some nights he was right to shut it. But he didn't say “we can't”. He said “there's nobody”.",
      "halloran.n Everyone else got a superstition out of it. I got arithmetic.", "me.n Did it stop?", "halloran.d At ten past four. We sang, so that the children wouldn't hear."]),
    B('Edmund Blackwood is dead, but his house is still up there. Get the lights on in Blackwood Manor.', ['mni', '@fuse'], [
      { time: [21, 10] }, "- The padlock on the door was new. Tam has a hairpin and no morals.", "tam.n torch. film. no biscuits, i learned.", { puzzle: 'fuse' }, "- Somewhere in the walls a hundred years of wiring takes a breath.",
      "tam.w ok. rich people. where do they keep the thing they don't want found?", "- In the hall two candles have started to lean, both the same way, as if there was a draught. They're pointing at the fireplace."]),
    B('Look behind the fireplace in the Manor hall.', ['mni', '@hearth'], [
      "- You put your hand flat on the back of the grate. It's warm. It should not be warm.", { sfx: 'unlock' }, { sec: 'study' }, "- It turns, slowly, on a good hinge. He had kept it oiled.", "tam.s oh I HATE that. go on. you first."]),
    B('Search Blackwood\'s desk.', ['study', '@desk'], [
      { time: [23, 40] }, "- Everything on the desk is square to the edge. One drawer has four brass dials on it, and no key.", { puzzle: 'locker' },
      "- A rent book. *Net Loft, Fish Row. 6 at £9. Cash.* Underlined, once: *Not to be returned on the rates.* The last entry is a Friday. The next day was the flood.", { clue: 'rent' },
      "me.n He knew. He took their money on the *Friday*.", "- Under it is a letter he never finished. It starts, *The council had no knowledge of any lodgers.* Then it starts again. Then again. He could not get past the first line either.",
      "tam.w {n}. listen.", "me.n I can't hear anything.", "tam.w yeah.", { sfx: 'tick' }, "- *11:52.*", { qh: 3, tam: 1 }, "- You come to on the front step with the rent book inside your coat, and Tam holding your sleeve in both hands.", SLEEP]),
  ],
  // =========================================================================================
  8: [
    B('Put the rent book on Principal Aldine\'s desk. Student Council room.', ['cou', 'aldine', [10, 5, 'left']], [
      "aldine.n Sit down, please. ...No. I'll stand, then.", "- She takes her glasses off. She doesn't put them back on.", "aldine.n I was twenty-six. I was the clerk. The list was mine. I made it on the Friday, out of the rates book, because the rates book was what there was.",
      "aldine.n I walked past that loft every morning. I could hear them. It didn't cross my mind that I was making a list of who would be saved. I thought I was making a list of *houses*.",
      "me.n When did you know?", "aldine.d On the Sunday. When he asked me to type “no record”.", "me.n To Mr. Osei.", "aldine.d To all of them. Mr. Osei had such good manners. He *thanked* me.",
      "aldine.n I had a form in my tray. Nico Duarte, ten. He was to start with us in January. I kept his line open. One extra, every year. I told myself it was for them. It is a great deal cheaper than an apology.", { clue: 'form' },
      "me.n What was behind the gate?", "aldine.n We opened it on the Tuesday. The water had never got in. The doctor said it was the cold, and the air. Some time before light on the Sunday, he said, and they would have been asleep. I have chosen to believe him.",
      "aldine.d There was something on the wall. I didn't look properly. I've had the only key in this drawer for thirty-four years, and I have never told anyone that I didn't look properly.",
      "- She turns the screen towards you. The cursor is on your name.", "aldine.n I can put you back this afternoon. One key. A clerical error, the county goes home, and I retire in the spring. Nobody is lied to. Nobody is *told*.",
      { c: [["Put me back. I want my name back.", { aldine: 1 }, [{ flag: 'deal' }, { struck: 0 }, { sfx: 'good' }, "- *Present.*", "aldine.n There. You see how easily it's done.", "- You do see. That is what's wrong with it."]],
        ["Not just me.", { aldine: 1 }, [{ flag: 'refused' }, "aldine.n That is not a very practical position, {n}.", "me.n No.", "aldine.d No. ...I've had a practical one. Look where it's got us.", "- She takes a long iron key out of the drawer, and puts it on the desk between you, and takes her hand away.", { give: ['gatekey', 1] }]]] }]),
    B('Find out where they are. Hattie Rook, Greenhill Cemetery.', ['gh', 'hattie', [23, 13, 'down']], [
      "hattie.n Third row. Five of them. *Unknown, from the sea.* I was told they'd washed up.", "hattie.n They came to me on a Tuesday, all together. Somebody had folded their hands. They were *dry*, {n}.",
      "hattie.d I've buried drowned. I know what I buried. I said so, once, to the man who paid me. And he paid me again.", { clue: 'stones' },
      "hattie.n One's shorter than the rest. I put him next to the girl. Nobody told me to. They just looked like they'd want it.", "hattie.n I've kept them straight. That's all I've done. It isn't nothing. It isn't enough."]),
    B('Somebody has to tell Mr. Osei. Asteria Mart.', ['mrt', 'osei'], [
      { time: [17, 50] }, { if: (f) => f.toldOsei, then: ["osei.n You have found the rest of it.", "- He's already turned the sign round. There are two chairs out."], else: ["osei.n How long have you known something?", { c: [["Since I asked her name.", {}, ["- He nods slowly, several times. It's worse than if he'd shouted.", "osei.n Everyone always knows. Then they are kind to me. You are at least here."]], ["Not long.", {}, [{ flag: 'liedOsei' }, "- He looks at you for a moment, very politely. He has a great deal of practice at being told things politely.", "osei.n I see. Well. You are here now."]]] }] },
      { c: [["Tell him yourself. All of it.", { osei: 1 }, [{ flag: 'toldAll' }, "- You tell him. The loft. The list. The gate. Ten past four. You don't make it shorter, and you don't make it kinder."]],
        ["Ask Ms. Halloran to tell him. It is hers to say.", { halloran: 1 }, [{ flag: 'halloranTold' }, "- She comes straight from school, with chalk on her sleeve. She tells it standing up. Her voice goes at “then it's the water”, and he waits, and she picks it up again."]]] },
      "osei.n She's in the third row?", "me.n Yes.", "osei.n I walk past that wall every evening. I go home by the river. It is longer. I tell people that I like the river.", "- He takes a small photograph down from beside the till. You had thought it was the price of something.",
      "osei.d She was expecting. She asked me not to tell our mother. So when they said there was *no record*, I thought: perhaps she has asked them, too. Perhaps she does not want to be found.", "osei.d Thirty-four years. I have been respecting her wishes.",
      "- There is nothing to say to that, and you're glad that you don't try.", "osei.n Five stones, you said. And six tickets.", "me.n Yes.", "osei.n Then somebody walked out of there, and has been buying his milk from me.", SLEEP]),
  ],
  // =========================================================================================
  9: [
    B('Six tickets, five stones. Ask Ines where a boilerman would have worked.', ['arc', 'ines'], [
      "ines.n S. Halik, boilerman. No card. No letter. No keeper. Nobody in this town has been saying “I wonder what became of him”. That's either very sad or very interesting.",
      "ines.n In 1991 there were two boilers in Halden big enough to need a man. One's in your school. The other was the Old Baths.", "ines.n And if he got *out*, somebody saw him wet."]),
    L('Look for the sixth lodger.', [
      ['drain', 'Bram has the Old Baths wages book', ['bt', 'bram'], [
        "bram.n Nobody's asked for that in my lifetime. Mind the damp.", "- *S. Halik, boilerman. Week to 23 Nov 1991.* And then, in another hand: *Not collected.*",
        "bram.n The deep-end drain runs right down to the flood works. They warn you about it on your first day. A thin man could come up it. Once. He'd leave some skin.", { clue: 'drain' }]],
      ['relief', 'Nurse Boyle keeps the relief forms from the night of the flood. Halden Clinic', ['cli', 'boyle'], [
        "boyle.n Everyone who came through the shelter got a form. I can't throw them out. I did try.", "- *Sunday 24 November, 05:20. Male, about 30. Cuts to both hands. Very cold. Would not give a name.*",
        "- *Asked where he had come from. Said: the grange.*", "boyle.n That's the old barn up the hill. The relief crew slept there. He must have been one of them.",
        "- Somebody in a hurry has copied the form out neatly underneath. They've put the word in the wrong box. They've put it under *Surname*.", { clue: 'relief' }]],
      ['news92', 'Ines has found something in the 1992 school papers. Archive reading table', ['arc', '@table'], [
        "- *The Asterisk*, January 1992. A quarter of a page, between the netball and an advertisement for boots.", "- *“Our new caretaker has the juniors saying 'and one' after every count! We asked him why. He said, so as not to leave anybody out. We do hope it catches on.”*", { clue: 'news92' },
        "ines.n It isn't from 1702.", "me.n No.", "ines.n It's from a *person*."]],
      ['song', 'Soo-ah and Nikhil have been arguing about the school song. Auditorium', ['aud', 'sooah'], [
        "sooah.n Okay, so. You know the bit where everybody stamps? Five, and then a little soft one?", "nikhil.n It isn't in the songbook. I've got the 1988 songbook. It goes straight to the last verse.",
        "sooah.n And then there's a tape from ninety-two, and it's *there*. But the choir isn't doing it. It's coming from the back of the hall. By the boiler door.", "nikhil.n Somebody was stamping by himself. The next year, they all are.", { clue: 'song' }]],
    ], 3),
    B('It is late. The foyer is empty. Take the wedge out of your pocket, by the clock, and turn it over.', ['main', '@clock'], [
      { time: [21, 30] }, "- You've carried it for weeks. It has gone the same shape as your hand.", "- On the underside are two letters, burned in with a hot wire and worn nearly smooth.", { deduce: 'd6' }, "- *S.H.*",
      "- Behind you, a door opens, and somebody's foot pushes a wedge under it."]),
    B('Say his name.', ['main', 'grange', [16, 3, 'left']], [
      "- He has the back of the clock open. You can see from here that there's nothing wrong with it. There never has been. He's stopped it himself, every night, at the same minute.", "me.n Mr. Halik.",
      "- The key stops turning.", { bgm: 'lullaby' }, "- For a long moment he looks like a man listening for something at the far end of a house.", "grange.n Haven't heard that said out loud since I was thirty.", "grange.n ...Say it again, would you?", "me.n Mr. Halik.",
      "grange.h You've got the H right. Nobody gets the H.", "grange.n Six of us, and one table. You'd have liked them. ...Shut your eyes a minute. No, go on. It was a Thursday.",
      { go: ['nl91', 7, 7, 'up', 'Thursday, 21 November 1991'] }]),
    past('nl91', L('It is Thursday. Supper is nearly ready. Talk to everybody.', [
      ['teodor', 'Teodor, at the stove', ['nl91', 'teodor', [3, 2, 'left']], [
        "- You're standing where he would have been standing. They all talk to you as if you'd just come up from work.", "teodor.h Stefan! You're wet. You're always wet. Stand here, Captain, dry one side and then the other.",
        "teodor.n I call them all Captain, you know. The bus man. The post man. People drive more carefully if you've told them it's their ship.", "teodor.n My girl's twenty-six now. She's going to be a dentist. She thinks I'm on a *boat*. I'll tell her when I've got the money for a proper door.",
        "- He tastes the soup. He thinks about it. He gives it a quarter turn, like a man setting a clock."]],
      ['ama', 'Ama, at the table', ['nl91', 'ama', [9, 4, 'left']], [
        "ama.h Don't make me laugh. I've got the hiccups and he's got the hiccups and we're not in *time*.", "- She has a letter half written under her elbow. It's to somebody called Kofi. It has a drawing of a gull on it, stealing a chip.",
        "ama.n My brother. He worries. I've told him about the baby, and I've said, don't tell Mum, *I'll* tell her, at Christmas. He'll keep it. You could tell Kofi a thing and leave it with him for a hundred years.", "ama.h Smell that? Heel of the loaf. She keeps it for me, the baker. I never asked her to. I'm going to take her something, on Saturday."]],
      ['marten', 'Marten, behind the chessboard', ['nl91', 'marten', [6, 4, 'right']], [
        "marten.n Don't touch that. I'm losing on purpose.", "marten.n There's a boy who teaches sums, up at the school. He sees every trick I pull, and he never says a word. He just pours the tea. That's *breeding*, that is.",
        "marten.h Saturday, I let him win. You ought to see your face. A man can't cheat forever. It stops being fun if they never catch you at it.", "- While he's telling you this, his bishop has moved."]],
      ['pilar', 'Pilar, by the lamp', ['nl91', 'pilar', [12, 1, 'down']], [
        "pilar.n “The Bowline. A knot that will hold a man's whole weight, and come undone when he asks it nicely.” That's the best line in the book.", "pilar.n The lady at the library didn't write down where I live. She left it empty, and she looked at me to see if I'd noticed. So I looked at the radiator.",
        "pilar.h I'm taking it back on Monday. A whole week early. I want to see what her face does.", "pilar.x Nico. NICO. If that's chalk on the *wall* again."]],
      ['nico', 'Nico, who has got hold of some chalk', ['nl91', 'nico', [7, 1, 'up']], [
        "nico.x I'm not drawing. I'm *practising*.", "- He's ruled the wall into columns. He's used the edge of his sister's book. It's very straight.", "nico.n Third place. Eighty-eight thousand. I'm getting second on Saturday. I've worked out where the comets come from.",
        "nico.n And I grew an inch. And I've got a school place, for January. A lady at the school's got my form. I saw her put it in the *tray*.", "nico.h They do a register. Every morning. They say your name, and you say “present”, and then it's official and they've got to count you.",
        "- He says it the way another boy might say *they give you a sword*."]],
    ])),
    past('nl91', B('Supper. Go and stand at the table.', ['nl91', '@stand'], [
      { cg: 'loft' }, "- Six bowls. Teodor puts out a seventh, and pats the side of it.", "teodor.n For the door. In case.", "nico.x Nobody *eat*. I've got to do the register.", "- He gets up on a crate. He holds the chalk like a judge.",
      "nico.n Teodor Mazur.", "teodor.n Present, Captain.", "nico.n Marten Voss.", "marten.n Present.", "nico.n Pilar.", "pilar.t *Present.* I'm right here. You can see me.", "nico.x You've got to say it *properly*.", "pilar.h ...Present.", "nico.n Ama Osei.", "ama.h Present!", "nico.n Stefan.",
      { c: [["“Present.”", {}, []]] }, "nico.n Me. Present.", "- He looks at his columns. Then he looks at Ama. He goes extremely serious.", "nico.n And one.",
      "- Ama puts her hand there, and does the voice. It's a tiny little voice, and it has the hiccups.", "ama.h *Present.*", "- And everybody laughs, the way people do at a joke they've heard every night for eight weeks. You'd have heard them from the slip.", "nico.h All here.",
      { cg: null }, { go: ['main', 15, 3, 'right', 'The foyer. Now.'] }, "- The foyer is cold. It takes your eyes a moment. He's still holding the clock key.", "grange.n So that's what it is. *And one.* That's all it ever was. It's a ten-year-old's joke.", { clue: 'halik' }])),
    B('Hear the rest of it.', ['main', 'grange', [16, 3, 'left']], [
      "grange.n That was the Thursday. The water came on the Saturday.", "grange.n Nobody'd come to knock for us, that night. We saw the lamps going up the hill and thought we'd better follow. And it was shut. You could hear everybody, on the other side.",
      "grange.n I knew the drain. I was the only one thin enough. I said, ten minutes.", "grange.n I came up through the baths and went round the top. I said, *there are people behind that.* And he said, everyone's accounted for. And then he looked at me, and he said, *and who are you?*",
      "grange.d I'd no papers. I could see him working out how that drain had come to be open. So I said I was with the relief crew.", "grange.d That's it. That's the whole of it. It was one sentence. I've had thirty-four years to think of a better one.",
      "grange.n I went back down when they'd all gone up to sing. I had a crowbar. I knocked, so they'd know somebody was there. Five and a soft one. That's how we did the door, at home. And they knocked back. Till ten past four.",
      "- The clock isn't ticking. It's a very quiet foyer.", "grange.d I did try to say it. I'd go to say it, and all that ever came out was *and one.* And they *liked* it. They all started doing it. I've stood at that gate for thirty-four years telling them, and they put it on a tea towel.",
      "me.n You put the twelfth box in.", "grange.n I'm finished at Christmas. Somebody ought to know where the wedges go.",
      { c: [["You have to be the one who says it.", { grange: 1 }, [{ flag: 'askGrange' }, "grange.d I know. ...I know I do."]],
        ["You don't have to say anything. We can say it for you.", { grange: 1 }, [{ flag: 'spareGrange' }, "grange.n That's kind. It's what I'd have liked, once.", "- He looks at the clock.", "grange.d It's what I've *had*, though, isn't it."]],
        ["Mr. Osei worked down the road from you. All that time.", {}, [{ flag: 'angryGrange' }, "grange.d He sells me batteries. For the torch. Every week.", "grange.d I say thank you. He says, mind how you go.", "- He doesn't ask you to understand it. He doesn't look away either."]]] },
      "grange.n I've got the doors of this whole town, {n}. There's one I have never opened.", { flag: 'halik' }, SLEEP]),
  ],
  // =========================================================================================
  10: [
    B('Ms. Halloran is waiting in the hall of Blackwood Manor. She has brought a lamp.', ['mni', 'halloran', [18, 4, 'down']], [
      { time: [23, 10] }, "- There are more people here than you expected. Tam. Piet, in his good coat. Mr. Grange, with his pockets full of wood.",
      { if: (f) => f.refused, then: ["- Principal Aldine is standing by the cellar door. She got here first. She's been here an hour.", "aldine.n You have the key, I think. I'd rather you didn't give it back to me."],
        else: ["halloran.x She isn't coming. I asked her twice.", "- The front door opens. Principal Aldine is wearing a coat over her nightdress. She has walked all the way up in her slippers, with something iron held against her chest.", "aldine.d I got as far as my gate, and went back. And then I got as far as my gate.", { give: ['gatekey', 1] }] },
      "piet.d {n}. Is it right, what she says? The lad wasn't ticked twice?", "me.n He was ticked once. The number was right.", "piet.d Then I shut it on...", "- He doesn't finish. Mr. Grange puts a hand on his arm, and leaves it there. Piet has no idea yet what that is costing him.",
      "halloran.n It takes four to turn the wheel. It should be the people who were there."],
      [['tam', 16, 6, 'right'], ['piet', 20, 6, 'left'], ['grange', 21, 4, 'down'], ['aldine', 19, 8, 'up']]),
    B('Go down through the cellar into the Flood Works.', ['sew', '@mid'], [
      { time: [23, 51] }, "- It smells of iron and old rain. The tide mark on the wall is higher than your head.", "- *11:52.*", { sfx: 'tick' }, { bgm: null }, "- The others were right behind you. You know that they were right behind you.",
      "- It starts low, Claire said. It has been climbing for years. This is where it climbs *from*.", { qh: 5 }, "- You put the wedge down, and stand behind it, and the dark goes past on either side like a crowd that has been told to look straight ahead."]),
    B('Something is standing in front of the flood gate.', ['sew', '@gate'], [
      "- It has a bell for a head, and it's holding a list.", "- *How many have you got?* it says. It has said it so often there is nothing left of the question. It isn't asking.", "- It isn't Blackwood. He's in Greenhill, under a very large stone. It's just what's left when two hundred people agree not to have heard something.",
      { trial: 2 }, "- It looks at its list. It turns it over. There's nothing on the back, and there never was, and it goes out like a match.", "- And you can hear the sea."]),
    B('Knock first. Then open the gate.', ['sew', '@gate'], [
      { cg: 'gate' }, "- There are lamps behind you, and feet on the stairs. They have only been gone four minutes. It felt longer.", "grange.w Hang on. You don't just walk in on people.", "- He steps up to the iron. He lifts his hand, and then he can't.", "grange.d ...You do it. You know how it goes.", { puzzle: 'belfry' },
      "- It rings down through the metal, and stops. Nobody breathes.", "- Nothing knocks back. Of course it doesn't. Mr. Grange nods, as though that was quite all right, and puts his hands on the wheel.",
      "- Piet takes hold beside him. Ms. Halloran puts down her lamp. Principal Aldine turns the key.", { sfx: 'unlock' }, { sec: 'grot' }, "- It takes four of them to open it. It took two to shut it.",
      "- Mr. Grange pushes a wedge under the door. Then he puts in another. He uses every one that he has.", { cg: null }]),
    B('Go in.', ['grot', '@wall'], [
      { cg: 'wall' }, "- It's dry. There's a lamp hook, and an old sea smell, and it is tidy.", "- Five coats, folded. Five bowls, washed. A chessboard with somebody winning.", "- And on the wall, ruled with the edge of a book, in the careful capitals of a boy who'd been practising for January:", { wall: 1 }, { clue: 'wall' },
      "- Nobody says anything for a long time.", "halloran.d ...It adds up.", "halloran.d It's the only one that does.", "- They weren't uncounted. They had counted themselves. He took the register, and everybody answered, and then he'd signed it.",
      "piet.d There's a tick next to all of them.", "grange.d “Back in ten minutes.”", "- He says it quite steadily. Then he picks up the stub of chalk from the floor, and stands in front of the gap next to his own name. He stands there for some time.",
      "grange.d I can't. ...You can't tick your own. That's not how a register works. Somebody's got to call you.", "- He puts the chalk down exactly where it was.", { cg: null }, { flag: 'gate' }, SLEEP]),
  ],
  // =========================================================================================
  11: [
    L('The Count is tonight. Before anybody reads those names out, ask the people they belong to.', [
      ['osei', 'Ask Mr. Osei how his sister should be read. Asteria Mart', ['mrt', 'osei'], [
        "osei.n They took me down there this morning. I saw her writing. She's put her own tick. The boy let her.", { if: (f) => f.liedOsei, then: ["osei.x You will read what is on that wall, please. Nothing kinder."], else: ["osei.n You will read it as it's written, please. I trust you. I only want to have said so."] },
        "osei.n Her whole name. Ama Serwaa Osei. And I'll answer for her.", "me.n And the last line?", "osei.h “And one.” Yes. She'd have laughed. Read that one just as he wrote it."]],
      ['ines', 'Ines has traced a family. Old Town Archive', ['arc', 'ines'], [
        "ines.n A cousin of the Duartes, in Porto. She's eighty. She'd been told that they went to Canada and got above themselves.", "ines.n She'd like both names read. She asks for Pilar first. She says Pilar was the eldest, and would have *insisted*.",
        "ines.n And it isn't Nico, on paper. It's Nicolau. She says to read whichever he would have answered to.", "me.n Nico."]],
      ['pryce', 'Marten Voss had nobody. Mr. Pryce, Class 2-A', ['c2a', 'pryce'], [
        "- The cupboard's open. The board is on his desk, in the daylight. One piece has moved.", "pryce.n I took his bishop. Then I put it back. He always let you take it back. It took me years to work out that that was *how he cheated*.",
        "pryce.n There's no family. I've looked. So, if there's no objection, I will answer for him."]],
      ['milo', 'Teodor Mazur had a daughter. She has telephoned Milo. Station Plaza', ['stn', 'milo'], [
        "milo.n She's sixty. She's a dentist. She'd thought he had just gone off. Reg talked to her for an hour. I had to go and stand outside.", "milo.n She says you can read “Teodor”. Only that. She says the rest of it is hers.", "me.n Then that's what we'll read."]],
      ['nora', 'Nora Sterling is at the returns desk, with a stamp. School library', ['lib', 'nora'], [
        "nora.n The book was in there with them. It was only a bit warped. He'd done all the knots in the back.", "- The long card is on the desk. In the box for *Reason*, where there's only room for one word, she has written *Kept.*", "nora.h Thirty-four years, and I've finally stamped it in. Isn't it funny? I feel as if I should charge somebody."]],
    ]),
    B('See Principal Aldine before the Count. Student Council room.', ['cou', 'aldine', [10, 5, 'left']], [
      { time: [17, 20] }, "- There are two speeches on the desk. One of them has been read out every November since 1992. You can tell by the folds.",
      { if: (f) => f.deal, then: ["aldine.d I know which one it ought to be. I'd like to tell you that I'm certain I can do it. If I stop, will you go on without me?", "me.n Yes.", "aldine.n Good. That's rather what I needed to know."],
        else: ["aldine.n I shall be reading the short one.", "- It's four lines long. She has written *I wrote the list* and crossed out everything that used to come after it."] },
      "aldine.n There is one thing I can't decide. “And one.” They've said it their whole lives, and it's his. The boy's. What do we do with it?",
      { c: [["Keep saying it. Now we know who it's for.", {}, [{ flag: 'keepOne' }, "aldine.n Yes. ...Yes. I think he'd be insufferable about it."]], ["Let it rest. Say their names instead.", {}, [{ flag: 'restOne' }, "aldine.n Then we'll say it once more, properly. And then we will let it be his again."]]] }]),
    B('Take the register to the courtyard. Lotte is on the gate.', ['cam', 'lotte', [23, 26, 'down']], [
      { time: [19, 0] }, "lotte.n Four hundred and six through the gate. I've checked it twice.", "- She opens her mouth to say the rest of it. Then she looks at the book in your arms, and closes it again.", "lotte.n They're waiting for you.", { bgm: 'title' }, { cg: 'count' },
      "- You've never heard so many people be so quiet. It isn't *that* quiet. This one has breathing in it.",
      { if: (f) => f.deal, then: ["- Principal Aldine unfolds a piece of paper. She looks at it for so long that somebody coughs.", "halloran.n Two hundred and twelve. I counted them. The number was right.", "- And then, very low, as if it was Ms. Halloran's hand on her back that pushed it out:", "aldine.d The list was wrong. I wrote the list."],
        else: ["aldine.n Two hundred and twelve. For thirty-four years I've read you that number. It is correct. It was always correct.", "aldine.d It's the *list* that was wrong. I wrote the list."] },
      "aldine.n There was another register taken that night. It's a better one. {n} will read it.", "- Your hands are cold. You find the first line.",
      { c: [["“Teodor.”", {}, ["milo.n Present.", "- In Milo's hand, from the phone he's holding up, an old man's voice says it too."]]] },
      { c: [["“Pilar Duarte.”", {}, ["nora.d Present."]]] },
      { c: [["“Nico Duarte.”", {}, ["- There's a man at the edge of the lantern light, blinking, in a jumper that hasn't been outdoors for years.", "silas.n Present. ...He'd have had second place by now."]]] },
      { c: [["“Marten Voss.”", {}, ["pryce.n Present."]]] },
      { c: [["“Ama Serwaa Osei.”", {}, ["- He doesn't raise his voice. He doesn't need to.", "osei.n Present."]]] },
      { c: [["“Stefan Halik.”", {}, [
        "- Nobody answers.", "- People look at their shoes. They think he's another one.", "- You wait. A register waits. It's the only thing it knows how to do.",
        { if: (f) => f.angryGrange, then: ["- At the back, under the arch, a man takes off his cap. He isn't looking at you. He's looking at Mr. Osei. Mr. Osei looks back at him, for a long time. Then he moves over, to make a space."],
          else: ["- At the back, under the arch, somebody has bent down to take the wedge out from under the door. He lets it close behind him. He's on this side of it."] },
        { if: (f) => f.askGrange, then: ["grange.n *Present,* he says. The whole courtyard hears it. It goes right up to the roof."], else: ["grange.d ...Present."] }]]] },
      { c: [["“And one.”", {}, [
        "- Four hundred people draw breath to say it, the way they always have. And for the first time, they hear it.",
        { if: (f) => f.keepOne, then: ["- *Present,* says Mr. Osei. Then somebody else. Then everybody, all across the dark, in small careful voices, the way you'd talk to somebody who hadn't been born yet."],
          else: ["- Nobody says a word. It is the right kind of quiet. It has a lantern in it, going up."] }]]] },
      "halloran.n There's one more name on this register. It was struck off in error.", "- She has Lotte's list. The one in pen. She doesn't look down at it.", "halloran.h {n}.",
      { c: [["“Present.”", { halloran: 2, tam: 2 }, []], ["“Here.”", { halloran: 2, tam: 2 }, []]] }, { struck: 0 }, { flag: 'counted' },
      "- And that's everybody.", { cg: null }, { credits: 1 }, SLEEP],
      [['aldine', 23, 20, 'down'], ['halloran', 21, 20, 'down'], ['tam', 25, 25, 'left'], ['dario', 26, 24, 'up'], ['hana', 20, 25, 'right'], ['obi', 19, 22, 'right'], ['yusuf', 27, 22, 'left'], ['bea', 18, 24, 'up'], ['marit', 28, 24, 'up'], ['osei', 26, 20, 'left'], ['nora', 18, 20, 'right'], ['silas', 33, 21, 'left'], ['pryce', 16, 21, 'right'], ['milo', 29, 20, 'left'], ['piet', 15, 23, 'right'], ['frye', 14, 24, 'right'], ['dell', 27, 26, 'up'], ['marta', 30, 23, 'left'], ['ines', 17, 26, 'up'], ['claire', 31, 25, 'left'], ['hattie', 13, 22, 'right'], ['grange', 23, 11, 'down'], ['couto', 32, 24, 'left'], ['boyle', 16, 18, 'down'], ['juno', 28, 26, 'up'], ['peg', 12, 24, 'right'], ['sable', 29, 18, 'down'], ['pell', 33, 24, 'left']]),
  ],
  // =========================================================================================
  12: [
    B('It is Monday. Go to registration. Class 2-B.', ['c2b', '@seat'], [
      "halloran.n Good morning. Nineteen.", { if: (f) => f.keepOne, then: ["- *And one,* says the class. It isn't loud. It sounds like a name."], else: ["- Nobody says it. Ms. Halloran leaves a space where it would go, exactly as long as a breath, and carries on."] },
      "halloran.h And the register says nineteen. Well. There's a first time for everything.", "- Past your hook there's one more. It isn't a nail now. It has a label over it, in the careful handwriting of the whole of Class 2-B: *N. DUARTE. Starts January.*",
      "- Somebody has hung a small wooden wedge on it.", "tam.n smile. or don't. i'm taking two."]),
    L('Look in on people, if you like. It is an ordinary day. You have earned it.', [
      ['osei', 'Asteria Mart', ['mrt', 'osei'], [
        "- Mr. Grange is at the counter. He's put a packet of batteries on it. Neither of them has said anything for some time.", { if: (f) => f.angryGrange, then: ["osei.n You don't need batteries, Mr. Halik.", "grange.n No.", "osei.n It is still two pounds forty.", "- He takes the money, and counts it, and then pushes a stool round to the other side of the counter with his foot."], else: ["osei.n Tell me what she was laughing at.", "grange.n Everything. The kettle. Me, mostly.", "- Mr. Osei pushes a stool round to the other side of the counter with his foot."] },
        "- You decide that you don't need anything after all."]],
      ['hattie', 'Greenhill, the third row', ['gh', '@third'], [
        "- Five new stones. They're small, and they don't match, because five different people paid for them.", "- *Pilar.* *Nico.* *Marten Voss, who cheated.* *Teodor.* *Ama Serwaa Osei, and one.*", "- On the wall, wrapped in paper, is a heel of bread. A gull is looking at it. A second gull is looking at Hattie, and Hattie has a rake."]],
      ['grot', 'The room behind the gate', ['grot', '@wall'], [
        "- They've put up a lamp. Not a plaque. Mr. Osei didn't want a plaque.", "- Under glass, in the light, the register. Next to *Stefan H.*, where there used to be a gap, is a tick. It's in Ms. Halloran's writing.", "- The gate's open. There's a wedge in it. It has your initials on the bottom.", { give: ['thread', 1] }]],
    ], 2),
    B('Go home for supper.', ['hm2', 'dell', [12, 2, 'down']], [
      { time: [18, 50] }, "- The table's laid for two.", "dell.n I thought I'd ask, this time. Instead of just putting it out and hoping.", "me.n Ask who?", "- There's a knock at the street door. Five, and a soft one.",
      "dell.h Well, go *on*, then. Don't leave the man standing there.", "- You go down. You open the door, and you put something under it, to keep it open.", { cg: 'loft' },
      "- He has brought a squeezebox. He can't really play it.", "- You lay another place. And one.", { cg: null }, { flag: 'ending' }, SLEEP]),
  ],
};

export const STEPS = [];
for (const c of CHAPTERS) SCRIPT[c[0]].forEach((t, i) => STEPS.push({ ...t, ch: c[0], m: c[1] + i, sub: 0 }));
STEPS.push({ o: 'Free time: see friends, work a shift, finish a side case, or walk Quiet Hour level {q}.', at: null, s: [], ch: 12, m: FREE_TIME, sub: 0 });
STEPS.forEach((t, i) => { t.i = i; });

export const Story = {
  cur(s) { const m = s.f.main || 0; return STEPS.find((t) => t.m === m) || STEPS.find((t) => t.m >= m) || STEPS[STEPS.length - 1]; },
  leadKey: (st, l) => `${st.m}.${l.k}`,
  // Leads still to follow on this beat. Everything already done is remembered in the notebook.
  open(s, st = this.cur(s)) { const L = (s.nb && s.nb.leads) || {}; return (st.leads || []).filter((l) => !L[this.leadKey(st, l)]); },
  left(s, st = this.cur(s)) { return st.leads ? Math.max(0, st.need - (st.leads.length - this.open(s, st).length)) : 0; },
  text(s) { const st = this.cur(s), t = st.o.replace('{q}', (s.qh.best || 0) + 1); return st.leads ? `${t} (${st.need - this.left(s, st)}/${st.need})` : t; },
  // Moves to the next beat. Returns the finished chapter when a chapter boundary is crossed.
  advance(s) {
    const c = this.cur(s), n = STEPS[c.i + 1];
    if (!n) return null;
    s.f.main = n.m; s.f.sub = 0;
    return c.ch !== n.ch || n.m === FREE_TIME ? chapterOf(c.m) : null;
  },
  finished: (s) => s.f.main >= FREE_TIME,
  chapter: (s) => chapterOf(s.f.main || 0),
  progress(s) { return Math.round((this.cur(s).i / (STEPS.length - 1)) * 100); },
};
