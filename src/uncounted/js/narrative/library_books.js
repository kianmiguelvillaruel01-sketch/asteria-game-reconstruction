// Halden Library catalogue: multi-page readable books. m = story gate. Reading a page advances the clock 5 minutes.
import { at } from './story_chapters.js';

export const BOOKS = [
  { id: 'fog', t: 'A Short History of Fog', by: 'Halden Civic Press', c: '#6f8fa8', m: 0, p: [
    'Halden was founded because of a mistake. In 1702 a surveyor, lost in fog, drove a stake into the ground to mark where he was. By the time the air had cleared, eleven families had arrived and assumed that the stake was official.',
    'The fog has three local names. *Lace* is the thin kind. *Wool* is the kind you can lean on. *Mother* is the kind that comes in all at once, and in Mother you do not walk home alone.',
    'The harbour lamps were first lit in a Mother. There were twelve, each paid for by a family who had waited too long at a window. The names are on brass plates. Visitors sometimes ask what happened to families who could not pay for a plate. It is a good question, and the book does not answer it.'] },
  { id: 'knots', t: 'Knots and Splices for Young Mariners', by: 'Cdr. H. Pask', c: '#a8763f', m: at(5, 3), p: [
    'A KNOT is a promise made by a rope. A good knot does not hold tighter than it needs to. It holds *when it is asked*. The young mariner will need two yards of line, a steady surface, and somebody patient.',
    '*The Round Turn and Two Half Hitches.* For making fast to a ring, a rail or a friend. Somebody has done this one in the margin in pencil, eleven times, and drawn a small star by the eleventh.',
    'Inside the back cover, in blue ink: *P.D. borrowed this.* Under that, in much larger letters: *AND N.D. WHEN SHE LETS HIM.* Under that, in blue again: *which is OFTEN.*'] },
  { id: 'lodger', t: 'Rooms to Let: a Memoir', by: 'Agnes Tull', c: '#8a5a6a', m: at(3), p: [
    'I have lived in eleven towns, and always upstairs. You get to know a place from above. You learn whose kettle goes first. You learn who cries on a Sunday. You will know the people underneath you better than their mothers do, and they\'ll call you *the lady upstairs* until the day you go.',
    'The trick to being a lodger is to be no trouble. You carry your shoes. You keep your own salt. I was so good at it that when I left Marl Street, after six years, the landlady advertised the room as *never used*.',
    'If I had it to do again, I\'d be a bit more trouble.'] },
  { id: 'surge', t: 'Not One Was Lost', by: 'E. Blackwood, foreword', c: '#3f6a7a', m: at(4, 3), p: [
    'The official account of the Surge of 23 November 1991, printed for the first Count. There are nine photographs of the wall, and one of a very brave dog.',
    '*“The gate was closed at 11:52, upon the completion of the count, and not a moment before.”* It says so three times in eleven pages. After the third time, you start to wonder who had asked.',
    'The last page is a list of names, in alphabetical order. Two hundred and twelve. The foreword thanks “the whole of our community”. It defines the word in a footnote.'] },
  { id: 'counting', t: 'Counting Rhymes of the Coast', by: 'collected by L. Marrable, 1974', c: '#c9a04f', m: at(6), p: [
    '*One for the lamp and two for the line, three for the boats that are coming in fine.* Sung at Halden while skipping. The collector notes that Halden children “finish on an even number, and are most particular about it”.',
    '*Count them out and count them in. Shut the door upon the din.* This one is from further up the coast.',
    'The collector spent four months in Halden in 1973. She wrote down sixty-one rhymes, thirty riddles, and nine ways of deciding who is “it”. You read the whole thing. Nobody in it ever says *and one*.'] },
  { id: 'chess', t: 'The Dishonest Bishop', by: 'M. Voss, unpublished', c: '#5a4a6a', m: at(11), p: [
    'Typed on the back of ferry timetables, and found folded inside a chessboard. *“Chapter One. A chess game is a conversation between two people who both think they are winning.”*',
    '*“Chapter Two. How to cheat. Wait until your opponent is being kind to you. He will be pouring the tea. Move the piece. Then compliment him on the tea. He\'ll see it, of course. If he is a good man, he will say nothing. And that is how you find out if he\'s a good man.”*',
    '*“I have found one in this town. He teaches sums. I\'m going to let him win on Saturday.”*'] },
  { id: 'quiet', t: 'On Quiet', by: 'anonymous, vestry copy', c: '#4a5a86', m: at(3, 4), p: [
    'There are two kinds. There is the quiet of a room where nobody is talking, and there is the quiet of a room where nobody is *saying it*. A child can tell them apart. Later on we are taught not to.',
    'The second kind takes up space. If you put it in a cupboard, it will get into the next room. If you leave it for a year, you\'ll find that everyone has started walking round it.',
    'It can\'t be fought. I have seen people try. You can only stand where you are, and hold something open, and say the thing. It always turns out to be quite short.'] },
];
