import { VOLUME_TWO, volumeTwoSteps } from '../beyond/chapters.js';
// s.f.main is the story counter, s.f.sub walks the beats inside one number.
// Step: { m, o: objective, at: [map, npc | "@spot", [x, y, dir]], s: script }
// cast: people placed on the map while that beat is open.
// Script lines: "id.e text" (speaker + expression), "me.e text", "- narration". Objects are stage directions.
export const CHAPTERS = [
  [1, 0, 'Orientation & Lanterns', 'You joined Class 2-B, helped raise the lantern festival, and were still inside when the foyer clock stopped.'],
  [2, 26, 'The Uncounted Ledger', 'Bea found a damp 1987 page with a blank thirteenth line. Marit counted a thirteenth harbour lamp. Lotte welcomed back one student too many.'],
  [3, 31, 'The Second Register', 'A carbon copy of the same blank reached Dario, and Tam\'s film kept a space beside the darkroom door for somebody.'],
  [4, 34, 'Harbour & Archivist', 'Ines Vale missed her train on purpose. The ferry log remembered a girl in a thin coat who would not give her name.'],
  [5, 38, 'The Uncounted Bell', 'Mr. Grange rang thirteen. Ms. Halloran saw thirteen in the mirror. Neither of them ever forgot.'],
  [6, 41, 'Saltmarsh Fog', 'Pell\'s crossing tag: OUT 11, BACK 12, E.M. The girl who knew the dry way walked everyone home.'],
  [7, 43, 'The Thirteenth Hour', 'You and Tam walked the whole Quiet Hour and finished the count out loud. Principal Aldine will read the minutes to the families.'],
  [8, 45, 'Beneath the Manor', 'In the flooded works under Blackwood Manor, a scratched line on a brass plaque: E.M. WAS HERE. HOME BY TEN.'],
  [9, 48, 'After the Lanterns', 'A ribbon behind the Manor clock gave her name back. Line thirteen reads Elin Marsh, and the harbour is twelve calm lamps again.'],
  [10, 51, 'The Week After', 'A bus pass, a library card, a torch. The town is learning to look after its edges.'],
  [11, 52, 'The Last Route', 'Milo\'s Civic Line is the only thread to the far end of town. Two signatures kept it running.'],
  [12, 53, 'The House Behind the Walls', 'In 1964 the neighbours formed a line and passed 1,964 folders out of a fire, hand to hand.'],
  [13, 54, 'Library of Unfinished Stories', 'The last page of the Unfinished Ward came home. Sister Claire taught you what the silver charm is for.'],
  [14, 55, 'The Ward We Keep', 'Community Week, twenty-four lanterns, and a letter addressed to Line Thirteen.'],
  [15, 56, 'Rooms That Still Forget', 'A school coat led from a classroom hook to the hands that washed the soot out. Three rooms remember the night of the fire now.'],
  [16, 62, 'Save Me a Seat', 'Elin Marsh came back on the 4:10. She was marked present, thirty-nine years late, in a pencil that had never been sharpened.'],
  ...VOLUME_TWO,
];
export const chapterOf = (m) => { let c = CHAPTERS[0]; for (const k of CHAPTERS) if (m >= k[1]) c = k; return c; };

const S = (m, o, at, s) => ({ m, o, at, s });
export const FREE_TIME = 100;
const NIGHT = { time: [23, 58] }, SLEEP = { sleep: 1 };
export const STEPS = [
  // ======================= CHAPTER 1 =======================
  S(0, 'Say good morning to Aunt Dell in the kitchen.', ['hm2', 'dell', [12, 2, 'down']], [
    'dell.h There you are! First day. Shirt tucked, shoes on, mostly the right feet.', 'dell.n Halden is small. Out the door, left along Lantern Street, and up through the school gate.', 'me.n And if I get lost?',
    'dell.h Then somebody will find you. That is the whole point of a small town.', { give: ['phone', 1] }, 'dell.n Your phone is charged. I put my number in it twice.', '- The *golden arrow* always points to your next objective. Open the *menu* with X or B, and your *phone* with P.']),
  S(1, 'Walk to Asteria International School and meet Ms. Halloran in the foyer.', ['main', 'halloran', [18, 5, 'down']], [
    'halloran.h You must be {n}. I am Ms. Halloran. Literature, homeroom, and lost maps.', 'halloran.n You are the last name on my register. I wrote you in this morning, in ink.', 'me.n In ink?', 'halloran.n Pencil is for people we are not sure about.', 'halloran.h Class 2-B. Upstairs, third door. Your desk is by the window, at the back.']),
  S(2, 'Find your window seat at the back of Class 2-B, upstairs.', ['c2b', '@seat'], [
    '- Your desk. Someone has left a paper star on it. It says WELCOME. The glue is still wet.', 'tam.h That was Obi. He gets glue on everything he loves.', 'tam.n I am Tam. I take the photographs. You are in the light, by the way. Good seat.',
    { c: [['Thanks. I am {n}.', { tam: 1 }, ['tam.h {n}. Got it. I am better with faces, but I will work on it.']], ['Did you just take my picture?', { tam: 1 }, ['tam.s ...Habit. You can have the print.']]] }]),
  S(3, 'Ask Tam about the lantern festival.', ['c2b', 'tam', [11, 8, 'right']], [
    'tam.n So. Lantern festival, two days from now. Every student makes a lantern and writes a name on it.', 'tam.n Not just ours. The whole register. The rule is that nobody goes home until every name is lit.', 'me.n That is a strange rule.', 'tam.h It is a strange town. Come on, Obi needs hands. He is by the courtyard fountain.']),
  S(4, 'Meet Obi beside the courtyard fountain.', ['cam', 'obi', [26, 18, 'left']], [
    'obi.h New hands! Clean hands! Oh, this is a great day.', 'obi.n The first lanterns go up in a set order. My gran turned it into a riddle so nobody would ever forget it.', 'obi.w I forgot it. Help me light these four?', { puzzle: 'lantern' }, 'obi.h Look at that. They LIKE you.']),
  S(5, 'Dario from the school paper wants a quote. Find him in the foyer.', ['main', 'dario', [20, 7, 'down']], [
    'dario.h {n}! Dario Quill, The Asterisk. One question. What do you miss from home?', { c: [['The noise.', { dario: 1 }, ['dario.n The noise... That is good. That is annoyingly good.']], ['Nothing yet. Ask me later.', { dario: 1 }, ['dario.h A cliffhanger! I like you.']], ['The food.', { dario: 1, yusuf: 1 }, ['dario.h Then you need to meet Yusuf immediately. For your health.']]] },
    'dario.h Front page, below the fold, above the soup.', 'dario.n Every year I print the full list of names. Hana has the register. Could you fetch it? The library scares me. It is so clean.']),
  S(6, 'Ask Hana for the class register at the library desk.', ['lib', 'hana', [3, 13, 'down']], [
    'hana.n You are {n}. Line twenty-three. Your handwriting will be very welcome. Everyone else writes like weather.', 'hana.n Here is the list. Twenty-three names in 2-B. Please count it before you go.', 'me.n Count it?', 'hana.n We always count twice here. I used to think it was a library thing. It is an Asteria thing.', 'hana.h If you see Yusuf at the bakery, tell him his book is late and forgiven.']),
  S(7, 'Find Yusuf at the Morning Loaf bakery on Lantern Street.', ['bk1', 'yusuf', [10, 6, 'right', 1]], [
    'yusuf.h Late AND forgiven? That is my whole personality.', 'yusuf.n Sit. No? Then take this. It is a brioche. It solves about forty percent of things.', { give: ['brioche', 1] }, 'yusuf.n My first week here I ate lunch on the pier so nobody would see me eat alone. Then Marta started baking one extra.', 'me.n Does she still?', 'yusuf.h Every day. Nobody knows who it is for. So today it is yours.', 'yusuf.n Lotte wants to see you, by the way. Student Council, third floor. Bring calm.']),
  S(8, 'Report to Lotte in the Student Council room, third floor.', ['cou', 'lotte', [7, 2, 'down', 1]], [
    'lotte.n {n}. Good. You are on the sheet. Sign here, here, and here. That last one is just to see if you read it.', 'lotte.w I run the roll call at the gate on festival night. Twenty-three out, twenty-three in. I have practised.', { c: [['You will be great.', { lotte: 1 }, ['lotte.h Thank you. I am going to write that down. I mean it.']], ['What if the number is wrong?', { lotte: 1 }, ['lotte.w ...It is not going to be wrong.']]] }, 'lotte.n Obi needs a rooftop permit for the high lanterns. Take it up to Marit. She is always there.']),
  S(9, 'Take the permit up to Marit at the rooftop observatory.', ['obs', 'marit', [12, 11, 'up']], [
    { time: [18, 40] }, 'marit.n You are standing on my tripod leg. It is fine. Everyone does it once.', 'marit.n See the pier? Twelve lamps. I log them every evening.', 'me.n Why?', 'marit.n Because a thing that is always the same is how you notice the day it is not.', '- You count with her. Ten. Eleven. Twelve. The fog breathes in and out.', 'marit.h Twelve. Good. You may be in my log now. “Clear. Company.”']),
  S(10, 'Your student ID is missing. Ask at Lost & Found, off the foyer.', ['lf', 'bea', [6, 1, 'down']], [
    'bea.n Name, item, and how you feel about it.', 'me.w {n}. Student ID. Mostly embarrassed.', 'bea.h Handed in nine minutes ago by someone who said “tell them the roof is windy.” So. Marit.', 'bea.n I am Bea. I keep what people leave behind. Everything on these shelves had a person once.', { c: [['That is a little sad.', { bea: 1 }, ['bea.n It is a little hopeful. Sad things do not get shelves.']], ['What is the oldest thing here?', { bea: 1 }, ['bea.n That drawer. It was full when I got the job. I have never got it open.']]] }, 'bea.n Coach has the lantern crates in the gym. They need sorting, and she is out of arms.']),
  S(11, 'Help Coach Brannagh sort the lantern crates in the gym.', ['gym', 'brannagh', [12, 3, 'down']], [
    'brannagh.h Arms! Wonderful! Frames, paper and cord, all jumbled up. Sort them for me, quick as you like!', { mini: 'sort' }, 'brannagh.h THAT is how we do it! Take the good frames out to Obi!']),
  S(12, 'Bring the frames to Obi at the fountain and test one.', ['cam', 'obi', [26, 18, 'left']], [
    'obi.h Frames! Straight ones! Okay. Test flight. We have to see how they ride the wind.', { mini: 'lantern' }, 'obi.h It FLOATED. Did you see? It floated like it had somewhere to be.', 'obi.n I made twenty-four frames. We only need twenty-three. I always make one too many. Every year. I never mean to.']),
  S(13, 'Return to 2-B. Ms. Halloran is handing out name tags.', ['c2b', 'halloran', [8, 1, 'down']], [
    'halloran.n One tag each. Write clearly. Lanterns are read from below.', '- You write your name. The ink takes a moment to decide, then stays.', 'halloran.n In this school, a name on a lantern means one thing: somebody is expecting you back.', 'me.n Has anyone ever not come back?', 'halloran.w ...We should have enough ribbon. Would you ask Gwen at the gift shop? White, please. It takes the ink.']),
  S(14, 'Collect white ribbon from Gwen at the Town Gift Boutique.', ['gft', 'gwen', [8, 1, 'down']], [
    'gwen.h Asteria tags! I have had the white ribbon cut since August.', 'gwen.n Thirteen lengths to a bundle. My mother cut them that way. I never asked her why, and now I cannot.', 'gwen.h Take two bundles. On the house. Bring me a photograph of the sky.']),
  S(15, 'Borrow lantern poles from Kesi and Caz on Harbour Row.', ['hrb', 'kesi', [20, 9, 'down']], [
    'kesi.h You are the new one! Can you row? No? You have rowing shoulders. We will talk.', 'caz.n Poles are behind the net loft. The long ones came off the old pier.', 'me.n Which pier?', 'kesi.n Thirteen. They took it down the year after the fog. There is still a sign. Nobody had the heart.', 'caz.h Do not look at me. I was told to paint over it. I ran out of paint. Repeatedly.']),
  S(16, 'Soo-ah and Nikhil are rehearsing at Riverside Park. Listen in.', ['riv', 'sooah', [31, 10, 'down']], [
    'sooah.h Audience! Sit! Nikhil, from the top, and this time forgive the tempo.', 'nikhil.n I will forgive it when it apologises.', { mini: 'rhythm' }, 'sooah.h You kept time! We keep losing it in bar thirteen. There IS no bar thirteen. We keep playing it anyway.']),
  S(17, 'Check the festival stage with Rafael and Mina in the Auditorium.', ['aud', 'rafael', [16, 2, 'down']], [
    'rafael.n Careful. Cable, cable, trapdoor, cable.', 'mina.n We are amber tonight. Amber makes people kinder.', 'me.n What is under the dust sheet?', 'rafael.w Mirror. It was covered when I got here. The note says: DO NOT UNCOVER UNTIL THE COUNT IS RIGHT.', 'mina.n We thought it was a theatre joke. Theatre people are like that.']),
  S(18, 'Mr. Grange is winding the foyer clock. Say goodnight to him.', ['main', 'grange', [12, 2, 'right']], [
    'grange.n Eight days to a wind. I do it every seven. A clock should never have to wonder.', 'grange.n You are the new name. Good. Listen, then. This clock stops, some nights. Round midnight.', 'me.n It breaks?', 'grange.n It *stops*. That is different. We call it the Quiet Hour. If you are ever in here when the pendulum goes still, walk. Do not run. Something listens to running.', 'grange.h Not a rule. A kindness. Home with you.']),
  S(19, 'Go home to your room and get some sleep.', ['hm2', '@bed'], [
    '- The stair lamp is on. Aunt Dell has left a plate under a bowl with a note: EAT ME.', SLEEP, '- You dream of a long corridor, and someone counting quietly, always one short.']),
  S(20, 'Festival day! Hear Principal Aldine in the courtyard.', ['cam', 'aldine', [26, 12, 'down']], [
    'aldine.n Good morning. One hundred and thirty-one festivals, and I still check the sky.', 'aldine.n We light one lantern for every name on the register. We do not go home until every name is lit.', '- She pauses there, as if the speech used to have another line.', 'aldine.h Hang them high. Write clearly. And please, nobody climb the fountain.']),
  S(21, 'Hang your lantern on the line beside the fountain.', ['cam', '@hang'], [
    '- You tie the white ribbon twice. Your name turns once in the wind, then faces the school.', { sfx: 'light' }, 'obi.h Twenty-three! That is everyone! That is... hang on.', 'obi.w Twenty-four. I brought the spare out. I do not remember bringing the spare out.', 'obi.n It has no name on it. ...I will leave it up. It would be rude to take it down.']),
  S(22, 'Tam is gathering everyone for the class photograph.', ['cam', 'tam', [22, 20, 'down']], [
    'tam.h Everybody in! Yusuf, lower the bread. Lotte, breathe. {n}, middle. No arguing.', { sfx: 'shutter', fx: 'flash' }, 'dario.h HEADLINE: CLASS SURVIVES PHOTOGRAPH.', 'tam.n One more. Somebody at the edge moved.', '- You look along the row. Everyone is standing very still.']),
  S(23, 'Watch the lanterns rise from the rooftop with Marit.', ['obs', 'marit', [12, 11, 'up']], [
    { time: [20, 10] }, { cg: 'festival', bgm: 'festival' }, '- From above, the courtyard is a bowl of warm light. Names drift up past you one at a time, each readable for a second.', 'marit.h Constellation of 2-B. Magnitude: very.', 'marit.n I have lived here all my life, and I always feel like I am waiting for one more.', 'me.n One more what?', 'marit.n I do not know. That is what waiting is.', { cg: null }]),
  S(24, 'You left your bag in the foyer. Fetch it before the gates close.', ['main', '@clock'], [
    NIGHT, '- The foyer is dark. Your bag is by the clock, exactly where you did not leave it.', '- The pendulum swings. Swings. Slows.', { cg: 'quiet', sfx: 'tick' }, '- It stops.', '- Somewhere down a corridor that was not this long this morning, something begins to count.', { cg: null }, { qh: 1 }, '- The pendulum moves. The foyer is only a foyer. The hands say one minute past midnight.']),
  S(25, 'Get outside. Somebody is waiting for you at the gate.', ['cam', 'tam', [23, 27, 'up']], [
    'tam.w {n}! Your coat is covered in dust. You were gone one minute.', 'me.t It was a lot longer than one minute.', 'tam.n ...The clock. You were in there when it stopped.', { c: [['You believe me?', { tam: 2 }, ['tam.n I have eleven photographs of an empty hallway. I would like to believe somebody.']], ['I do not want to talk about it.', { tam: 1 }, ['tam.n Then we will not. I will walk you home and talk about lenses.']]] }, 'tam.h Come on. The lanterns are still up. All twenty-four of them.', SLEEP]),
  // ======================= CHAPTER 2 =======================
  S(26, 'Bea has found something. Go to Lost & Found.', ['lf', 'bea', [6, 1, 'down']], [
    'bea.w I finally got that drawer open. It was not locked. It was swollen. Damp.', 'bea.n This was inside. A register page. October 1987. It is still *wet*, {n}. It has been in a drawer for decades and it is still wet.', 'me.s Twelve names... and a line thirteen with nothing on it.', 'bea.n Somebody ruled that line. You do not rule a line for nobody. The corner says LOCKER 13, and there is a dial on this box.', { cg: 'register' }, { puzzle: 'locker' }, 'bea.n A key. And a paper tag: “for when she comes back.” ...She.']),
  S(27, 'Marit messaged: “Come up to the roof tonight. Please count for me.”', ['obs', 'marit', [12, 11, 'up']], [
    { time: [20, 30] }, 'marit.w I need you to count. I do not want to say anything first.', { cg: 'lamps13', bgm: 'night' }, '- Ten. Eleven. Twelve.', '- At the end of the row, past where the pier stops, one more. Paler. Standing over open water.', 'me.s ...Thirteen.', 'marit.n Thank you. I have counted it nine times. I was hoping I was wrong.', 'marit.n It is not scary, exactly. It looks like someone left it on for somebody.', { cg: null }]),
  S(28, 'Lotte is shaken. Meet her at the school gate.', ['cam', 'lotte', [23, 27, 'up']], [
    'lotte.w I did the gate count. In the fog. Twenty-three students in 2-B.', 'lotte.w I counted twenty-four. Twenty-four shapes, standing in line, very politely.', 'me.n What did you do?', 'lotte.d I said “welcome back.” It is what I say. And the last one... nodded.', { c: [['That was kind of you.', { lotte: 2 }, ['lotte.n Was it? I keep thinking nobody had ever said it to them before.']], ['We should tell someone.', { lotte: 1 }, ['lotte.n Who? What is the form for that? I would have made the form.']]] }]),
  S(29, 'Return the key to Locker 13 in the foyer. Go at night. Go quietly.', ['main', '@locker'], [
    NIGHT, '- Locker 13 is near the end of the row. The dial is warm.', 'me.n Just open it, leave the tag, and go.', '- Behind you, the pendulum takes one long breath and holds it.', { qh: 2 }, '- Inside the locker: a child\'s raincoat, folded small. A sea-smell, clean as morning.', SLEEP]),
  S(30, 'Tell Tam what you found. She is in 2-B.', ['c2b', 'tam', [11, 8, 'right']], [
    'tam.n A coat. A line. A lamp. That is not a ghost story, {n}. That is a person.', 'me.n Then why does nobody remember her?', { cg: 'register' }, 'tam.n Maybe they do. Maybe they just stopped saying it out loud, and it got stuck.', 'tam.h I still have film from the festival to develop. Somebody in that picture moved.']),
  // ======================= CHAPTER 3 =======================
  S(31, 'Dario is waving a sheet of paper outside 2-A.', ['hal', 'dario', [14, 3, 'down']], [
    'dario.s It came through the paper\'s mail slot. No stamp. No name. A *second* register. Same date.', 'dario.n I put it next to Bea\'s page. Same twelve names. Same typewriter. Line thirteen, blank again. Somebody made a copy of a blank.', 'me.n So someone noticed. Back then.', 'dario.x Someone noticed, and someone told them not to. That is what a carbon copy is, {n}. It is a person being careful.', 'dario.n I am not printing it. Not yet. Some stories you have to ask permission from.']),
  S(32, 'Tam has developed the festival film. Meet her in the darkroom, third floor.', ['drk', 'tam', [5, 3, 'up']], [
    'tam.n Watch your eyes. Red light only.', '- The strip hangs dripping. Class 2-B, grinning. And at the edge, one corner burned pure white.', 'tam.n That is not a light leak. Leaks are sloppy. This one has shoulders.', 'me.s It is the shape of someone standing there.', 'tam.n No. It is the shape of somebody *not* standing there. Like the picture kept a space.', 'tam.w And look at the background. That is the door just outside. ...It is nearly midnight, by the way. I lost track.', NIGHT]),
  S(33, 'Look at the spot beside the darkroom door.', ['h1', '@drkdoor'], [
    '- The hallway is longer than it should be. The practice bell sways, once, without a sound.', { qh: 3 }, 'me.t It was not chasing me. Not really. It was... checking. Like Lotte at the gate.', SLEEP]),
  // ======================= CHAPTER 4 =======================
  S(34, 'A stranger at Halden Station is asking about 1987.', ['stn', 'ines', [24, 13, 'down']], [
    'ines.n Excuse me. You are from Asteria? Ines Vale, County Archives. I have forty minutes between trains and one impossible question.', 'ines.n Every school in the county sent us its lantern minutes for October 1987. Asteria sent a letter saying there were none.', 'me.n There is a page. The last line is empty.', 'ines.s ...Then somebody kept it. Do you know how rare that is? People burn things. They almost never keep the *gap*.', 'ines.h I believe I have just missed my train. Is there coffee in this town?', 'ines.n Ask at the harbour. A boat always writes down who was on it.']),
  S(35, 'Ask Kesi and Caz about Pier 13 on Harbour Row.', ['hrb', 'kesi', [20, 9, 'down']], [
    'kesi.n Grandpa talked about that night once. He said the fog came in like a wall falling over, slowly.', 'caz.n There was a class out at Saltmarsh. Trains stopped. Tracks under water.', 'kesi.n And they came home anyway. On foot. In the dark. Everyone called it luck.', 'caz.n Kids do not walk four miles of marsh on luck. Somebody knew the way.', 'kesi.n Miss Frye has the log. She does not lend it. But she might read it to you.']),
  S(36, 'Ask Miss Frye to read you the 1987 ferry log.', ['hrb', 'frye', [37, 11, 'down']], [
    'frye.n You want October. They always want October, and then they do not ask.', 'me.n I am asking.', 'frye.n ...“Seventeenth. Fog. No sailings after four. Carried one passenger at eight in the evening, Pier 13 out to the Halt. A girl. Coat too thin. No ticket, would not give a name. Did not charge.”', 'frye.d I left a row for her. One leaves a row. I thought she would tell me her name on the way back.', 'me.d And did she come back?', 'frye.d The pier was gone by spring, child. There was no way back for her to take.', { bond: ['frye', 2] }]),
  S(37, 'Walk to the last harbour lamp after dark.', ['hrb', '@lamp12'], [
    { weather: 'storm', cg: 'storm' }, NIGHT, '- Twelve lamps hum behind you. Ahead, where there is no pier, the thirteenth is waiting.', '- Far up the hill, faintly, the school clock stops.', { qh: 4 }, '- When the lamps come back, there are wet footprints on the stone beside yours. Small ones. They go as far as the edge, and stop, and face the water.', SLEEP]),
  // ======================= CHAPTER 5 =======================
  S(38, 'Mr. Grange is arguing with the foyer clock.', ['main', 'grange', [12, 2, 'right']], [
    'grange.x They wrote twelve. The paper wrote twelve. The council wrote twelve.', 'grange.x I rang that bell. One for each head through the gate, so the whole town would know. I was nineteen, and I can COUNT.', 'me.n How many?', 'grange.n Thirteen.', 'grange.n The belfry has four chimes. There is an old order to them, for bringing someone home. My hands have forgotten it. Yours are new.', { puzzle: 'belfry' }, { sfx: 'bell' }, 'grange.d There it is. ...I never told anyone I stopped, after. I should have kept ringing.']),
  S(39, 'Ask Ms. Halloran about the covered mirror.', ['c2b', 'halloran', [8, 1, 'down']], [
    'halloran.n You want to ask me something. You have your question face on.', 'me.n You were in that class. 1987.', 'halloran.d I had a cold. I watched from backstage while they came in. Eleven of my friends went past, and in the big mirror I counted twelve.', 'halloran.d She was at the back, holding the door for everyone. Nobody holds the door in a ghost story, {n}. She was just a girl being polite.', 'halloran.d I said so. I was told I had a fever. The next day there was a sheet over the glass.', 'halloran.w I have been saying “I forget” for a very long time. I did not forget.']),
  S(40, 'Uncover the mirror backstage in the Auditorium.', ['aud', '@mirror'], [
    NIGHT, '- The sheet is heavy with dust. You take one corner.', '- It slides off like a held breath. In the glass: the stage, the empty seats, you.', '- And behind you, holding the door, someone who is not there.', { qh: 5 }, '- The mirror is only a mirror now. Somebody has breathed on the glass and written, very small: 12 + 1.', SLEEP]),
  // ======================= CHAPTER 6 =======================
  S(41, 'Visit Stationmaster Pell at Saltmarsh Halt, by train or bus.', ['slt', 'pell', [23, 17, 'down']], [
    'pell.n You came on the early local. Nobody comes on the early local.', 'me.n I came about a girl. October 1987.', 'pell.d ...Keep your voice down. Not because it is secret. Because it is foggy, and she used to live here.', 'pell.n Crossing-keeper\'s daughter. Never on your school\'s books. She used to walk the line up to your gate and listen under the windows.', 'pell.n When the marsh came up, she knew the one dry way. Along the old works. She took eleven of them by the hand and walked them home.', { give: ['tag', 1] }, '- A brass crossing tag, stamped: *OUT 11 — BACK 12 — E.M.*', 'pell.d Family moved out inside the week. No one came to say thank you. I think that is what broke it.']),
  S(42, 'Show Hana the crossing tag at the library desk.', ['lib', 'hana', [3, 13, 'down']], [
    'hana.n Eleven departing. Twelve returning. I have checked the arithmetic. It is not wrong. It is just honest.', 'hana.n Twelve children and one teacher through the gate. Thirteen rings. Mr. Grange was right. He has been right the whole time.', 'me.n And E.M.?', 'hana.d There is no E.M. in any Asteria register. She was never enrolled. She was just... there. And she was not on the list, so nobody had to look.', 'hana.x I do not like that. I want to file a complaint with the past.', { c: [['Then let us correct it.', { hana: 2 }, ['hana.h Yes. In ink.']], ['She deserves better than a blank.', { hana: 2 }, ['hana.n She deserves a card at the front of the drawer.']]] }]),
  // ======================= CHAPTER 7 =======================
  S(43, 'Meet Tam by the foyer clock and walk the whole Quiet Hour together.', ['main', 'tam', [14, 1, 'down']], [
    NIGHT, 'tam.n I brought a torch, a camera, and three biscuits. I ate the biscuits.', 'me.n You do not have to do this.', 'tam.n You walked in there alone five times. That is five more than anyone should.', 'tam.x If it is counting, then let us help it count.', { qh: 6, tam: 1 }, { cg: 'quiet' }, '- At the far end of the corridor the last Hollow stands beside the stopped clock. It does not move. It is waiting for a number.', '- You count out loud, everyone who walked home. Ten. Eleven. Twelve.', 'me.n ...Thirteen. You came back too. We just never said so.', '- It bends its head. The pendulum moves.', { cg: null, sfx: 'bell' }, 'tam.d I did not take the picture. I had the camera up, and I just... did not.', SLEEP]),
  S(44, 'Principal Aldine has asked to see you in the council room.', ['cou', 'aldine', [10, 5, 'left']], [
    'aldine.n Sit down, please. I have been composing this for longer than you have been alive.', 'aldine.d In 1987 I was the junior secretary. I typed the minutes. I was told: *we do not record children who are not ours.*', 'aldine.d So I ruled a line and left it empty. I kept one carbon copy, because I could not throw it away. Last month I finally put it through the right mail slot.', 'me.s The second register. That was you.', 'aldine.n I am going to read those minutes to the families. All of them. Out loud. It will be uncomfortable. I believe that is what it is for.', 'aldine.n One thing I never knew: whether she got home safe. If there is an answer, it is under Blackwood Manor. The old works ran there.']),
  // ======================= CHAPTER 8 =======================
  S(45, 'Enter Old Blackwood Manor, north of the Old Quarter. Find the fuse box.', ['mni', '@fuse'], [
    { cg: 'manor' }, '- The school\'s founders built their waterworks beneath their own house. The drains remember more than the portraits do.', { cg: null }, '- The fuse box still has a hum in it. Three switches. Three lamps.', { puzzle: 'fuse' }, '- Somewhere below, lights come on one by one, in the order a person would need them.']),
  S(46, 'Take the cellar door down into the sewers: Line 13.', ['sew', '@mid'], [
    '- Water moves in the dark, unhurried. Old chalk arrows run along the wall, at the height of a child\'s hand.', 'me.n She marked the way. For the others.', '- Your torch flickers. The water stops making any sound.', { qh: 7 }]),
  S(47, 'Read the brass plaque at the far end of the tunnel.', ['sew', '@plaque'], [
    '- *LINE 13 OVERFLOW. 17 OCTOBER 1987. ALL CLEAR 9:52 PM.*', '- Under the stamped letters, scratched with something small and determined: *E.M. WAS HERE. HOME BY TEN.*', 'me.s Home by ten...', 'me.h She made it. She walked them back, took the ferry, checked the drain, and went HOME.', '- The Hollow was never her. It was the hole a town leaves where a thank-you should have gone.', { give: ['rubbing', 1] }]),
  // ======================= CHAPTER 9 =======================
  S(48, 'Something white is caught behind the clock in the Manor hall.', ['mni', '@clock'], [
    '- There is a gap behind the clock, the width of a hand. Something white.', '- Across the hall, the covered mirror has fogged over from the inside. Letters, backwards.', { puzzle: 'mirror' }, '- You pull the ribbon free. Festival ribbon, faded nearly to nothing. A name, in careful borrowed handwriting:', '- *ELIN MARSH. 2-B. (almost)*', { give: ['ribbon', 1] }]),
  S(49, 'Bring the ribbon to Ms. Halloran and the class in 2-B.', ['c2b', 'halloran', [8, 1, 'down']], [
    'halloran.d Elin. ...Elin Marsh. She lent me a pencil through the window once. I still had it when I was thirty.', 'bea.n I have the register. The real one. I dried it between two atlases.', 'lotte.n There is a form. I made the form.', 'hana.n In ink, please.', '- You write it on line thirteen. The page is, for the first time, completely dry.', { sfx: 'quest' }, 'dario.n Forty words. Bottom of page one. “The Asterisk regrets an error.”', 'obi.h I KNEW that spare was for somebody.']),
  S(50, 'Meet everyone on the harbour pier at dusk.', ['hrb', '@pier'], [
    { time: [18, 50] }, { cg: 'lamps12', bgm: 'chapel' }, '- Nobody planned the seating. Everyone just sat, and left a space, and did not mention it.', 'marit.n Ten. Eleven. Twelve.', 'marit.h Twelve. ...It went out. It is not gone. It is just not waiting anymore.', 'yusuf.n I brought thirteen buns.', 'tam.h I brought the camera. I think I will just look, though.', '- A lantern turns on the water, slow and pleased with itself. It has a name on it now.', { cg: null }, SLEEP]),
  // ======================= CHAPTER 10 =======================
  S(51, 'Tessa Lind has something for you at Station Plaza.', ['stn', 'tessa', [16, 10, 'down']], [
    'tessa.h {n}! The transit board met. The board is me, two pensioners and a dog. It was unanimous.', 'tessa.n The Civic Line loses its funding in spring unless people ride it. So we are starting with the ones who walk everywhere helping everyone.', { give: ['pass', 1] }, 'tessa.n Hana has something for you too. And Mr. Grange says you owe him a torch. Or he owes you one. He was unclear, and moved.']),
  S(51, 'Collect your library card from Hana.', ['lib', 'hana', [3, 13, 'down']], [
    'hana.h Full borrowing rights. Including the locked case. I did not ask anyone. I am becoming reckless.', { give: ['card', 1] }, 'hana.n The catalogue is on your phone as well. I typed every page myself.']),
  S(51, 'Mr. Grange is waiting by the foyer clock.', ['main', 'grange', [12, 2, 'right']], [
    'grange.n Here. Heavy-duty. Was mine.', { give: ['flashlight', 1] }, 'grange.n Clock still stops, some nights. Less. It is not her. Never was. A town forgets more than one person, see.', 'grange.h But now there is somebody to go and remind it.']),
  // ======================= CHAPTER 11 =======================
  S(52, 'Meet Milo Navarro, driver of the Civic Line, at Station Plaza.', ['stn', 'milo', [31, 16, 'down']], [
    'milo.h You are the one with the pass! Number zero-zero-one. Treat it gently, it is laminated.', 'milo.n Number Five goes out past the quarry to Old Halden. Eleven people live out there. Some days I am the only person they talk to.', 'milo.d They cut this route, those people do not move into town. They just... stop being counted.', 'me.n We have had enough of that.', 'milo.h That is what I said! Tessa needs two signatures from folk who know why it matters. Try Wren, busking right there. And Miss Frye.']),
  S(52, 'Ask Wren, the station busker, to sign for the Civic Line.', ['stn', 'wren', [18, 12, 'down']], [
    'wren.n The Civic Line? I grew up on the last stop. I learned guitar on that bus. Forty minutes each way, captive audience.', 'wren.h Give me the pen. And tell Milo he still owes me an encore.']),
  S(52, 'Ask Miss Frye at the harbour to sign as well.', ['hrb', 'frye', [37, 11, 'down']], [
    'frye.n I ran a ferry until they told me it was not worth running. I know what a last trip feels like.', 'frye.x Hand me that form. And a better pen.']),
  S(52, 'Bring both signatures back to Milo.', ['stn', 'milo', [31, 16, 'down']], [
    'milo.s Both of them? Miss Frye used her GOOD ink?', 'milo.h That is it, then. Public hearing, ten-year plan. You did that with a clipboard and manners.', 'milo.n Come and ride it. See the end of the line. Eleanor keeps the door open out there.']),
  // ======================= CHAPTER 12 =======================
  S(53, 'Ride the Civic Line to Old Halden House and find Eleanor Vance.', ['ohch', 'eleanor', [21, 15, 'down']], [
    'eleanor.n Good morning. This was a correctional house until 1964. We say so on the sign, in large letters. Come in if you would like to know. Stay out if you would rather not. Both are allowed.', 'me.n What happened in 1964?', 'eleanor.n A fire in the records room. And the neighbours, who had been told for sixty years not to look at this building, came and looked.', 'eleanor.n Arthur can tell you. He was there. He was nine.']),
  S(53, 'Speak with Arthur Bell inside the 1964 Historical Wing.', ['ohch_w', 'arthur', [13, 5, 'down']], [
    'arthur.n They made a line. Baker, priest, fishermen. Men from inside, too, in the same line, passing the same folders.', 'arthur.n One thousand nine hundred and sixty-four of them. People think we made that up because of the year. It is just what there was.', 'arthur.d Nobody gave a speech. You take the folder from the left, you hand it to the right, and you do not drop anybody.', { c: [['That sounds like a kind of ward.', { arthur: 2 }, ['arthur.s A ward? ...Sister Claire uses that word.']], ['Were you scared?', { arthur: 2 }, ['arthur.n I was nine, and it was warm, and someone was holding my other hand. No.']]] }, 'arthur.n The open ledger is in the middle. Put your hand near it. Everybody does.']),
  S(53, 'Look at the open ledger in the middle of the wing.', ['ohch_w', '@ledger'], [
    '- Name after name, each one re-inked by a different hand. Some neat. Some furious. One in crayon.', '- Tucked at the back, a loose sheet: “The Unfinished Ward. Property of the Asteria Reading Room. *Please finish.*”', { give: ['sheet', 1] }]),
  // ======================= CHAPTER 13 =======================
  S(54, 'Take the loose sheet to Nora Sterling in the school library.', ['lib', 'nora', [23, 13, 'down']], [
    'nora.s Oh. OH. This is the last page. We have had the rest for sixty years and thought it simply... stopped.', 'nora.n A chapel keeper wrote it, after the fire. A ward is not a wall, she says. It is a promise, said by enough people that it holds.', 'nora.h It is on the reading stand. Go on. You brought it home.']),
  S(54, 'Read the Unfinished Ward Manuscript at the reading stand.', ['lib', '@manuscript'], [
    '- The manuscript ends with a drawing: nine candles on a chapel altar, and a note. “Light one, and its neighbours change their minds. Light them all, and the dark has to.”', { puzzle: 'candle' }, '- A small silver charm slides from the spine. It is warm, and smells of salt.', 'nora.h Sister Claire will know what that is. She pretends she only polishes things.']),
  S(54, 'Show the silver charm to Sister Claire inside Halden Chapel.', ['chi', 'claire', [8, 2, 'down']], [
    'claire.h Ah. You found the bookmark.', 'claire.n Salt and silver. My teacher carried it, and hers. It does not hurt anything. It *reminds* it.', 'claire.n A Hollow is a place where a name should be. You hold this up and say: I see you, step back. And mostly, they do.', { flag: 'ward', sfx: 'ward' }, '- You learned the *Chapel Ward*! Inside the Quiet Hour, press C or the WARD button to stun and push back Hollows.', 'claire.h It does not make you a hero. It makes you a good neighbour with a light. Halden has always run on those.']),
  // ======================= CHAPTER 14 =======================
  S(55, 'Community Week begins! Find Lotte in the courtyard.', ['cam', 'lotte', [23, 26, 'down']], [
    'lotte.h {n}! Community Week! I have a list, and for once every single thing on it is nice.', 'lotte.n Civic Line riders, History House, Reading Club, the harbour, the chapel, us. All in one courtyard. On purpose.', 'lotte.n Also... a letter came to the school. It has no student number on it, so it went to Bea.']),
  S(55, 'Read the letter with Bea at Lost & Found.', ['lf', 'bea', [6, 1, 'down']], [
    'bea.n It is addressed to “Line Thirteen, care of Asteria.” The postmark is from up the coast. I did not open it. I really wanted to.', '- You read it together.', '- “I hear you have been counting. My granddaughter found a kite with a note on it and wrote to the station, and Mr. Pell wrote back.”', '- “I was home by ten. I was never lost. I only always wondered whether anybody noticed that I was the one holding the door.”', '- “Thank you for the lantern. Save me a seat next year. — *Elin Marsh, 2-B (almost)*”', 'bea.d ...I am not crying. It is humidity.', 'bea.h Lost AND found. Look at that. Both.', { give: ['letter', 1] }]),
  S(55, 'Tam wants one more class photograph by the fountain.', ['cam', 'tam', [22, 20, 'down']], [
    { time: [19, 0] }, { cg: 'festival', bgm: 'title' }, 'tam.h Class photo. Again. Everybody in. {n}, middle. No arguing.', 'tam.n And leave a space at the end.', { sfx: 'shutter', fx: 'flash' }, '- Twenty-four lanterns. Twenty-four names.', '- You came here as the last line on a register. Somebody wrote you in, in ink.', { cg: null }, { credits: 1 }, SLEEP]),
  // ======================= CHAPTER 15 =======================
  S(56, 'Sister Claire would like a word at the chapel.', ['chpl', 'claire', [17, 19, 'down']], [
    'claire.n I said some rooms still forget. I have been keeping a list. It is longer than I would like.', 'claire.n A classroom. A laundry. A whole corridor in the old house. Each one a little deeper than the last.', 'claire.h You have the ward, a good torch, and friends who count. Shall we begin?', '- *Quiet Hour Patrol* is open: Pause Menu → Quiet Hour. Every level is deeper, darker, and worth more.']),
  // Main 57 used to be free time. Existing post-credits saves pick up at the altar.
  S(57, 'Read Claire\'s list at the altar inside Halden Chapel.', ['chi', '@altar'], [
    '- Claire has pinned three scraps of paper to the altar cloth. A timetable. A wash ticket. A grey corner of a ledger.',
    '- The same red thread runs through all three.',
    'claire.n When a room forgets, look for the smallest thing out of place. Try the last coat hook in your classroom.',
    'claire.n Use *Spark* to build light. Spend it on *Echo* to clear fog, or *Mend* to steady yourself. When the bell gets loud, raise a *Ward*.',
    'me.n What if I have to come back?', 'claire.h Then you come back. That is most of the work.', { flag: 'ward' },
  ]),
  S(58, 'Meet Tam at the back of Class 2-B to ward the first room.', ['c2b', 'tam', [11, 8, 'right']], [
    'tam.n That coat was on your hook this morning. I went to take it down and my hand came away black.',
    '- A little red stitch at the cuff. Underneath, the school crest. The crown is upside down.',
    'tam.s The windows just went dark. {n}, the bell is still ringing.',
    { trial: 0 },
    '- The last note falls neatly into the silence. In the pocket is a wash ticket for *Bluebell Laundry*. Number 611.',
    'tam.h Look. The photograph came out. Whoever mended that sleeve did it with their left hand. Want to know how I know?',
    'tam.n Because mine look just like that.', { flag: 'wardClass', pts: 100 },
  ]),
  S(59, 'Check the washing machines at Bluebell Laundry in the Old Quarter.', ['lau', '@thread'], [
    '- Machine five is turning without water. A single red thread hangs from the seal.',
    '- You put ticket 611 against the glass. The machine stops. Something on the other side keeps turning.',
    { trial: 1 },
    '- A child\'s mitten tumbles out. The tag is stamped 1964. You have seen its twin, behind glass at Old Halden House.',
    '- Somebody wrote on the inside of the cuff: *Keep the other hand free for the next folder.*',
    { flag: 'wardLaundry', pts: 150 },
  ]),
  S(60, 'Take the mitten to the ledger in the 1964 Historical Wing.', ['ohch_w', '@ledger'], [
    '- The mitten in the case is for the left hand. Yours is for the right.',
    '- The ledger opens at folder 611. The names of the people who carried it out of the fire are legible, one by one. A bell tolls over the last line.',
    { trial: 2 },
    '- Behind the last line there is a receipt, folded twice. *Bluebell Laundry. Sixty school coats. Soot removed. No charge.*',
    '- There was a second line of neighbours outside, passing clean clothes back in. They signed every cuff with a stitch of red.',
    { flag: 'wardHouse', pts: 200 },
  ]),
  S(61, 'Return to Sister Claire in the chapel nave.', ['chi', 'claire', [8, 2, 'down']], [
    'claire.h Sixty coats. I was sure it was fifty-nine.', 'me.s You were there?',
    'claire.n I was eight. I could not lift a box. I could reach the bottom hooks.',
    'claire.n I did the last cuff myself. Got the crest upside down. Nobody minded.',
    '- She knots the red thread through your silver charm. Somewhere in Halden, a washing machine clicks off.',
    { give: ['thread', 1] }, { sfx: 'ward' },
    '- Your *Bell Thread* grants an extra ward each Quiet Hour. Casting a ward now restores 10 flashlight power.',
    'claire.h Well, {n}. Last bell. Leave your coat by the door. I will get that button for you.',
  ]),
  // ======================= CHAPTER 16 =======================
  // Main 62 used to be free time. Finished saves pick up at Lost & Found.
  S(62, 'Bea has a letter she will not open by herself. Lost & Found.', ['lf', 'bea', [6, 1, 'down']], [
    'bea.w It came this morning. Same handwriting. I have put it on the counter and I have gone and stood over there twice.', 'me.n Open it.', 'bea.n You open it. I will hold the corner.',
    '- “I said save me a seat next year. Then I remembered that I am not twelve, and next year is not a thing I should be waving about.”',
    '- “So. Thursday, the 4:10. I will only stay for an hour. If the seat has gone to somebody, I will be very glad about that too. *E. Marsh.*”',
    'bea.s Thursday. {n}. It is Thursday.', { c: [['Then we had better find her a seat.', { bea: 2 }, ['bea.h Yes. Yes! I know every chair in this building that nobody has claimed. There are four. They are all terrible.']], ['Are you all right?', { bea: 2 }, ['bea.d I have looked after her raincoat for a year. I never thought she would come and *collect* it.']]] },
    'bea.n Go and tell Lotte. She will want to make a list, and for once I think that we should let her.']),
  S(63, 'Tell Lotte, before anybody else does. Student Council room.', ['cou', 'lotte', [7, 2, 'down', 1]], [
    'lotte.s *Today?* Today at four TEN?', '- She taps her pen four times. Then she puts it down, which you have never seen her do.', 'lotte.w I have twenty-four desks in 2-B and twenty-four people. I made it come out even. I was so pleased with it.',
    'me.n There is another desk. Upstairs. It already has her name in it.', 'lotte.n ...The one in 2-M. That nobody is supposed to be able to get to.', '- She looks at the ceiling, as if she could see it from here.',
    { c: [['We should bring it down.', { lotte: 2 }, ['lotte.h Then it will need carrying, and the only person who carries things in this school is Mr. Grange. Go!']], ['We could take her up to it.', { lotte: 2 }, ['lotte.n No. She spent enough afternoons up there by herself. It comes to us. Ask Mr. Grange.']]] }]),
  S(64, 'Ask Mr. Grange to help you move a desk. School foyer.', ['main', 'grange', [11, 3, 'down']], [
    'grange.n A desk.', 'me.n From 2-M.', 'grange.n There is no 2-M.', '- He is already getting his keys out.', { sfx: 'door' },
    '- It is lighter than it looks. You take the front and he takes the back. On the second landing he stops, and it is not because he is tired.', 'grange.n They told me it was twelve. I wrote it down that it was thirteen, and I put it in my pocket, and I went on ringing their bell for them for forty years.',
    'grange.n What do you say to somebody, after that?', { c: [['“Mind the step.”', { grange: 2 }, ['grange.h Hah. ...Aye. That would do it.']], ['Tell her you kept the note.', { grange: 2 }, ['grange.n It has gone soft as cloth. She will think I am an old fool.', 'grange.h Well. She will have that right.']]] },
    '- You set it down in 2-B, at the back, by the window. It is next to yours. The lid says *E.M. sat here on the afternoons nobody was looking.* You leave it facing the room.']),
  S(65, 'Ms. Halloran is standing in front of the new desk. Class 2-B.', ['c2b', 'halloran', [8, 1, 'down']], [
    'halloran.n Third row. Same window. That is where I was.', 'halloran.n She used to stand out there on the grass. I would open it a hand, and we did my homework through the gap. She was better at it than I was.',
    '- She takes a pencil out of her cardigan. It is short, and yellow, and it has never been sharpened.', 'halloran.d I said, “I will give it back tomorrow.” I have carried a pencil for thirty-nine years, {n}. It is a ridiculous thing to be frightened of.',
    { c: [['Give it back today.', { halloran: 2 }, ['halloran.h Today. Yes. That is a much better word than tomorrow.']], ['She might not remember it.', { halloran: 2 }, ['halloran.n No. She might not. That would be all right.', 'halloran.d ...It would not. But I would manage.']]] },
    'halloran.n Go and meet her train. Somebody should be there. Somebody should have been there the first time.']),
  S(66, 'Meet the 4:10. Station Platform.', ['sn2', '@bench'], [
    { time: [16, 10] }, { sfx: 'train' }, '- The Saltmarsh local comes in, and sighs, and opens its doors. Two rowers. A man with a cello. A dog that you know.', '- And then nobody.',
    '- You look along the whole length of it, twice, and say the second one out loud. The guard looks at you kindly. He shuts the doors.',
    { sfx: 'msg' }, '- *Milo:* Pell just rang the depot. He says there is a lady got off at the marsh, and she has been stood at the crossing for twenty minutes. He says she has got a YELLOW COAT ON.']),
  S(67, 'She got off one stop early. Take the local to Saltmarsh Halt.', ['slt', 'elin', [27, 18, 'left']], [
    'elin.n You will be {n}. You stand the way you write.', '- She is about your aunt\'s age. Good boots, grey in her hair. The coat is not the same coat. It is the same yellow.', 'me.n The school is one stop on.', 'elin.n I know. I know where it is.',
    '- She is looking at the old boards, where they go out over the wet. Her hands are in her pockets, and they are not still.', 'elin.n I have a daughter. I have a granddaughter who wrote me a *speech*. I have got on this train four times since your lantern. And every time I get as far as here, and I am twelve, and I have eleven of them behind me holding on to one another\'s sleeves.',
    { if: (s) => s.f.exposure, then: ['elin.h One time I got all the way. The lantern night. I stood at your gate with one of those cardboard cameras. There was a girl with red hair, taking everybody\'s picture, and nobody was taking hers.', 'elin.n So I did. And then I went home. I posted the film to the archive. I thought they would know what to do with it.', 'me.s That was *you.* The second photograph.', 'elin.h Did it come out?'],
      else: ['elin.h One time I got all the way to your gate. The lantern night. I counted you all in from across the road, and I went home again. Old habits.'] },
    { c: [['We could just sit here.', { elin: 2 }, ['elin.n That is the kindest thing that anybody has offered me on this platform.', '- You sit. The marsh breathes in and out. After a while she stands up, without being asked.']], ['I will walk behind you. You can hold on to my sleeve.', { elin: 2 }, ['elin.s ...', 'elin.h No. I will tell you what. *You* hold on to *mine*. I am better at the front.']]] },
    'elin.n Not the train. If I am going, I am going in the way I came out. There is a dry way over. I will show you.', { time: [18, 40] }, '- The fog comes up off the water when you are halfway. It comes all at once. The one they call *Mother*.',
    'elin.w Oh, no. Not again. Not with a child.', { flag: 'ward' }, { qh: 6 },
    '- When it lifts, you are both standing on Harbour Row with wet boots, and she has got hold of your sleeve after all.', 'elin.n How many?', 'me.n Two.', 'elin.n And how many went out?', 'me.n Two.',
    '- She laughs until she has to sit down on a crate.', 'elin.h Two out, two back. Do you know, I have waited thirty-nine years for somebody else to do the counting?']),
  S(68, 'Silas has come up into the street. He is holding something. Bike & Tech Kiosk.', ['ksk', 'silas', [7, 5, 'up']], [
    'silas.w Is she here? I am not coming out. I only want to know if she is here.', '- Elin is behind you, reading the prices on the bells.', 'elin.s Silas Crane. You got *tall*.', 'silas.n You owe me a game.', 'elin.h I sent you a token!', 'silas.n That was for the machine. This is for me.',
    '- They play one round, standing up, in their coats. He is very good. He has had a lot of time.', { sfx: 'coin' }, '- E.M. comes third.', 'elin.x *Third.* Again!', 'silas.h Nobody has touched it. I told them nobody would.', '- He does not wipe his eyes. He takes off his headphones, and folds them up, and looks at the ceiling for a bit.',
    'elin.n Right, then. What time does school finish, these days?', 'me.n About four hours ago.', 'elin.h Perfect. I was always better at it when nobody was in.']),
  S(69, 'Take Elin up to Class 2-B.', ['c2b', '@seat'], [
    { time: [19, 30] }, '- The lights are on.', '- All of them are there. Obi has glue on him. Yusuf has thirteen buns, and one. Dario has his notebook shut on his knee, with both hands on top of it. Nobody says anything clever.',
    'elin.n Oh. You did not have to... Oh.', '- She has seen the desk. She goes round the back of the room to it, the long way, close to the wall, the way you would if you were not supposed to be in here.', '- She sits down. She is far too big for it. She fits exactly.',
    'bea.n Name, item, and how you feel about it.', 'elin.h Marsh. One raincoat. *Very* embarrassed.', '- Bea hands it over the desk with both arms. It is so small. Nobody had thought about how small it would be.', 'bea.h Nothing of yours is currently lost.',
    '- Ms. Halloran has a yellow pencil in her hand. She holds it out, and she cannot let go of it, and Elin does not hurry her.', 'halloran.d You lent me this.', 'elin.n I wondered where that was.', 'halloran.d I never opened the window all the way. I have thought about it every day. I could have opened it *all the way*.',
    'elin.n Ruth. I was four foot six. It was already more than anybody else did.', { cg: 'register', bgm: 'title' },
    '- Ms. Halloran opens the register. It is the old one, with the salt stain. She finds October. She finds the line.', 'halloran.n Class 2-B. The seventeenth of October, 1987. I am sorry about the delay.', 'halloran.n Elin Marsh.',
    '- She has carried eleven children over a marsh in the dark. She has raised a daughter. It takes her two tries.', 'elin.d Present.', '- The pencil has never been sharpened, but it writes.', { sfx: 'bell' },
    '- Down in the foyer, somebody rings the bell. You all count it. Nobody is going to pretend that they did not.', '- *Thirteen.*', 'elin.h He always did ring it right.', { cg: null }, { fx: 'flash', sfx: 'shutter' }, 'tam.n nobody moved. nobody even breathed. best one i ever took.',
    '- She stays a good deal longer than an hour. Yusuf walks her to the last train, with a bag of buns. She will be back on Thursday. She says that she is behind on her homework.', { flag: 'elinHome', pts: 250 }, SLEEP]),
  ...volumeTwoSteps(S),
  S(FREE_TIME, 'Free time: visit friends, work a shift, read, or clear Quiet Hour level {q}.', null, []),
];
const CAST = { 72: [['tam', 29, 18, 'left']], 80: [['elin', 9, 3, 'left'], ['tam', 4, 4, 'right']], 83: [['ivo88', 26, 20, 'left'], ['karin88', 31, 11, 'right']], 84: [['karin88', 44, 13, 'right']],
  87: [], 90: [['tobias', 13, 4, 'right'], ['ivo', 11, 2, 'down']], 91: [['tobias', 20, 5, 'up'], ['ivo', 22, 5, 'left'], ['karin', 17, 5, 'right'], ['grange', 14, 4, 'right'], ['juno', 23, 7, 'up']],
  86: [['frye', 5, 6, 'up'], ['peg', 3, 6, 'up'], ['grange', 8, 6, 'up'], ['caz', 9, 3, 'left'], ['kesi', 10, 5, 'left'], ['marit', 2, 5, 'right'], ['elin', 7, 5, 'up'], ['tam', 9, 6, 'up']] };
STEPS.forEach((t) => { if (CAST[t.m]) t.cast = CAST[t.m]; });
STEPS.forEach((t, i) => { t.i = i; t.sub = i && STEPS[i - 1].m === t.m ? STEPS[i - 1].sub + 1 : 0; });

export const Story = {
  cur(s) { const m = s.f.main || 0, b = s.f.sub || 0; return STEPS.find((t) => t.m === m && t.sub === b) || STEPS.find((t) => t.m === m) || STEPS.find((t) => t.m >= m) || STEPS[STEPS.length - 1]; },
  text(s) { return this.cur(s).o.replace('{q}', (s.qh.best || 0) + 1); },
  // Moves to the next beat. Returns the finished chapter when a chapter boundary is crossed.
  advance(s) {
    const c = this.cur(s), n = STEPS[c.i + 1];
    if (!n) return null;
    const a = chapterOf(c.m), b = chapterOf(n.m);
    s.f.main = n.m; s.f.sub = n.sub;
    return a[0] !== b[0] || n.m === FREE_TIME ? a : null;
  },
  finished: (s) => s.f.main >= FREE_TIME,
  chapter: (s) => chapterOf(s.f.main || 0),
  progress(s) { return Math.round((this.cur(s).i / (STEPS.length - 1)) * 100); },
};
