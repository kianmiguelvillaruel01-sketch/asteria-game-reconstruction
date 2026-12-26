// Volume Two places. Built with the same map language as the rest of Halden.
// tiles: ground that exists only when its condition holds (a bridge, once its lamp is lit).
// foes: [group, x, y]. finds: [id, x, y, name, text].
import { Wb } from './state.js';
const M = (s) => s.f.main, lit = (id) => (s) => Wb.lit(s, id), dark = (id) => (s) => !Wb.lit(s, id);
export const BRIDGE = (m, id, x, y, w, h) => { (m.tiles = m.tiles || []).push({ x, y, w, h, t: 'N', if: lit(id) }); };
const lamp = (m, id, x, y, col) => { m.p('lanternf', x, y, { wi: id, off: 1, col, if: dark(id) }).p('lanternf', x, y, { wi: id, col, if: lit(id) }); };

export function volumeTwo({ out, inn }) {
  // ---- the marsh, on the far side of the halt
  out('flat', 'Saltmarsh Flats', 58, 34, { base: 'm', fog: 0.42, bgm: 'marsh', amb: 'night', wild: 1 }, (m) => {
    m.f(0, 13, 14, 4, 'd').f(15, 0, 9, 13, 'w').f(15, 18, 13, 16, 'w').f(27, 10, 8, 9, 'w').f(39, 0, 19, 12, 'w').f(40, 12, 4, 12, 'w').f(28, 27, 14, 7, 'w').f(5, 4, 6, 5, 'w').f(4, 22, 8, 6, 'w').f(52, 12, 6, 22, 'w').f(44, 27, 8, 7, 'w');
    m.f(14, 14, 13, 2, 'p').f(35, 13, 11, 2, 'p').f(44, 14, 8, 13, 'm').f(46, 23, 5, 3, 'd').f(24, 2, 14, 7, 'G').f(28, 20, 11, 6, 'G');
    m.b(45, 16, 6, 6, { rh: 1.8, wall: 'wood', col: '#6a5a4c', roof: 'gable', rcol: '#3f4a52', sign: 'OILSKINS', sc: '#2c3a4a', floors: 1, dark: 1, chimney: 1, doors: [{ x: 2, msg: 'The hide. A lantern hangs inside the window. The glass is still warm.' }] });
    m.many('fencew', [[2, 12], [6, 12], [10, 12], [2, 17], [6, 17], [10, 17]]).many('rail', [[15, 13], [19, 13], [23, 13], [17, 16], [21, 16], [25, 16], [37, 12], [41, 12], [38, 15], [42, 15]]).many('rock', [[12, 10], [26, 25], [37, 9], [31, 21], [51, 24], [25, 11]]).many('tree', [[3, 9], [13, 20], [25, 4], [36, 3], [38, 24], [29, 24]], { kind: 'dusk' }).many('tree', [[1, 19], [35, 7], [33, 21]], { kind: 'bare' }).many('lily', [[7, 6], [6, 25], [17, 8], [20, 24], [30, 14]]).p('rowboat', 12, 25).p('signpost', 13, 18).p('lamp', 26, 12).p('bench', 30, 5).p('barrel', 44, 21).p('crate2', 51, 21).many('fern', [[25, 8], [30, 3], [37, 22], [29, 21], [3, 18], [11, 19], [45, 25], [50, 25], [36, 6]]).many('leaves', [[34, 5], [33, 23]]).many('flowers', [[31, 7], [34, 22]]).many('lily', [[9, 26], [41, 20], [33, 12], [54, 18], [47, 30]]);
    m.edge(0, 13, 1, 4, 'slt', 'l', 15).s('stones', 26, 15).s('hut', 48, 24).note(13, 18, 'THE DRY WAY. Underneath, cut with a knife: “Count your steps. If you get to a hundred you have gone wrong. E.M.”').note(30, 5, 'A bench, facing the sea. A brass plate says: “For anybody who is waiting. K. & I. Strand, 1986.”').note(12, 25, 'A rowing boat with a hole in it. Someone has planted samphire in the hole.');
    m.foes = [['first', 26, 6], ['a', 32, 4], ['b', 33, 23], ['c', 9, 20], ['d', 47, 26]];
    m.finds = [['log1', 36, 5, 'A page from the light log', '“14 April 1988. Fog. One light, not two. Walked the marsh from four until it was dark. K. has gone to her sister.”'], ['log2', 34, 25, 'A page from the light log', '“2 May 1988. Clear. One light, not two. They have stopped sending men. Constable says boys come home. I have started leaving the door on the latch.”'], ['log3', 2, 20, 'A page from the light log', '“2 April 1998. He would be nineteen and three quarters. One light. Not two.”']];
  });
  // ---- behind the park
  out('wood', 'Greywater Woods', 54, 40, { base: 'a', bgm: 'evening', amb: 'wind', fog: 0.18, wild: 1 }, (m) => {
    m.f(0, 18, 18, 3, 'd').f(16, 8, 3, 13, 'd').f(16, 8, 24, 3, 'd').f(38, 8, 3, 18, 'd').f(18, 24, 23, 3, 'd').f(18, 24, 3, 11, 'd').f(24, 0, 4, 8, 'w').f(24, 11, 4, 13, 'w').f(24, 27, 4, 13, 'w').f(24, 8, 4, 3, 'p').f(24, 24, 4, 3, 'p').f(4, 4, 9, 9, 'G').f(30, 13, 7, 9, 'G').f(6, 25, 10, 9, 'f').f(42, 28, 9, 8, 'G').f(44, 3, 7, 5, 'f').f(36, 0, 6, 9, 'd');
    const pines = [[2, 3], [7, 2], [12, 3], [2, 9], [13, 8], [3, 15], [8, 14], [12, 16], [20, 4], [21, 13], [20, 17], [30, 4], [33, 2], [30, 12], [36, 13], [30, 21], [35, 21], [44, 10], [49, 9], [52, 4], [43, 14], [48, 16], [52, 14], [45, 20], [51, 21], [44, 26], [52, 27], [48, 33], [40, 33], [35, 30], [31, 28], [36, 36], [30, 35], [22, 37], [15, 36], [9, 37], [3, 34], [2, 28], [5, 23], [11, 23], [21, 22], [14, 30], [51, 37], [33, 6]]; m.many('tree', pines, { kind: 'pine' });
    m.many('fern', [[6, 7], [10, 11], [32, 16], [35, 19], [46, 31], [43, 34], [22, 30], [14, 12], [48, 6], [31, 25], [9, 20]]).many('rock', [[23, 6], [28, 6], [23, 14], [28, 19], [23, 30], [28, 32], [40, 28], [19, 22]]).many('leaves', [[17, 15], [28, 9], [39, 18], [8, 19], [33, 25]], { kind: 'maple' }).many('bench', [[10, 17]]).p('signpost', 15, 17).p('crate2', 45, 30).many('lily', [[25, 15], [26, 29], [25, 4]]).many('flowers', [[8, 28], [12, 32], [46, 4]]);
    m.edge(0, 18, 1, 3, 'riv', 'l', 19).edge(36, 0, 6, 1, 'fall', 'u', 38); m.b(46, 24, 6, 5, { rh: 2.2, wall: 'stone', col: '#5d5a66', roof: 'flat', rcol: '#4a4854', floors: 1, dark: 1, win: 0, doors: [{ x: 2, to: 'cave', col: '#1a1420' }] }).f(41, 28, 8, 2, 'd').f(39, 24, 3, 6, 'd');
    m.note(15, 17, 'LANTERN FALLS, up. GREYWATER CAVE, across. TEA, back the way that you came.').note(10, 17, 'Carved on the seat, in two different hands: “R was here.” “R was asked to leave.”').note(45, 30, 'A crate of old theatre lights. A label: DO NOT TOUCH. RAFAEL. (He means it.) MINA. (He does not.)');
    m.foes = [['a', 21, 26], ['k', 33, 9], ['b', 10, 28], ['l', 40, 21]];
  });
  inn('cave', 'Greywater Cave', 32, 18, 'U', 'sewer', { bgm: 'cellar', amb: 'water', dark: '#4a6a7a', wild: 1 }, (m) => {
    m.f(6, 5, 9, 5, 'w').f(20, 10, 8, 5, 'w').f(10, 5, 1, 5, 'p').many('rock', [[2, 3], [4, 12], [16, 3], [18, 14], [29, 5], [12, 15], [24, 7], [30, 13]]).many('lanternf', [[3, 7], [17, 7], [9, 13], [27, 3], [22, 16], [30, 16]], { col: '#7af0c0' }).many('fern', [[1, 10], [15, 12], [28, 8], [19, 4]]).many('candles', [[24, 1]]).exit(3, 'wood', 2).s('deep', 25, 3);
    m.note(24, 1, 'Candle ends, hundreds of them, in rows. This is where people came to sing before there was a hall.');
    m.foes = [['f', 17, 14], ['h', 30, 14], ['repeat', 30, 6]]; const o = (x, y) => [x + 2, y + 4]; m.finds = [['e1', ...o(8, 12), 'An echo, low down', 'A great many people, stamping. A young woman says: “*Again!* And this time do not be so *shy* about it!”'], ['e2', ...o(18, 9), 'An echo, in the drip', 'The same voice, by itself, humming. It gets to the end. It laughs, because there was nobody there, and it had been good.'], ['e3', ...o(29, 10), 'An echo, right at the back', '“Hello, cave! It is Adaeze! When I am very old, will you remind me how it went?” And then, a long time after: “*Promise.*”']];
  });
  out('fall', 'Lantern Falls', 30, 24, { base: 'G', bgm: 'harbourlights', amb: 'water', fog: 0.12, wild: 1 }, (m) => {
    m.f(0, 0, 30, 3, 'a').f(12, 0, 6, 14, 'w').f(4, 9, 22, 5, 'w').f(24, 15, 6, 5, 'w').f(4, 14, 20, 10, 'g').f(8, 18, 12, 4, 'f').f(12, 20, 6, 4, 'd');
    m.many('rock', [[10, 3], [19, 3], [11, 7], [18, 7], [10, 9], [19, 9], [4, 9], [25, 9], [7, 14], [22, 14]]).many('tree', [[2, 5], [6, 4], [23, 4], [27, 6], [3, 15], [3, 22], [26, 21]], { kind: 'pine' }).p('tree', 21, 19, { kind: 'cherry' }).many('bench', [[13, 14]]).many('fern', [[8, 8], [21, 7], [9, 20]]).many('lily', [[8, 13], [20, 12], [23, 14]]).p('telescope', 24, 21);
    m.falls = [12, 0, 6, 12]; m.edge(0, 17, 1, 4, 'ridge', 'l', 19); m.edge(12, 23, 6, 1, 'wood', 'd', 14).s('view', 15, 16).note(13, 14, 'A bench, facing the water. If you sit here in October, they say, you can see where all of the lanterns come down.').note(24, 21, 'You can see all of it. The school, the harbour, twelve lamps, and a light.');
    m.finds = [['fl1', 20, 19, 'A paper lantern, caught in the cherry tree', 'It is from your first festival. The rain has got at it, and there is a bird\'s nest in the frame. The name on the side is *yours*.']];
  });
  // ---- what was left over
  const spare = { outdoor: false, base: '~', wall: 'dark', view: 'mist', bgm: 'lullaby', amb: 'wind', dark: '#8d84c4', wild: 1 };
  out('rem', 'The Remainder', 58, 44, spare, (m) => {
    m.f(3, 34, 11, 3, 'p').many('rail', [[5, 33], [8, 33], [12, 33]]); m.p('sign', 7, 33, { text: 'PIER 13' }); lamp(m, 'r0', 13, 34, '#ffd36b'); BRIDGE(m, 'r0', 14, 35, 6, 1);
    m.f(4, 24, 7, 5, 'g').many('flowers', [[5, 25], [8, 27]]).p('tree', 9, 25, { kind: 'cherry' }).p('bench', 6, 26).f(50, 28, 6, 5, 's').p('vending', 52, 28).p('lamp', 54, 29).f(6, 8, 7, 6, 'q').many('medbed', [[7, 8], [10, 8]]).f(44, 38, 9, 4, 't').p('train', 44, 37);
    m.f(20, 30, 10, 8, 'W').p('blackboard', 22, 29, { text: '13 LEFT OVER' }).many('desk87', [[22, 32], [25, 32], [28, 32], [22, 34], [25, 34], [28, 34]]).p('shelf', 20, 30); lamp(m, 'r1', 29, 37, '#8fd0ff'); BRIDGE(m, 'r1', 30, 33, 5, 1);
    m.f(35, 30, 11, 7, 'i').many('arcade', [[36, 30], [37, 30, { col: '#a03f5a' }], [38, 30, { col: '#3f8f6a' }], [43, 30, { col: '#c98f2f' }]]).p('vending', 45, 30).p('rug', 39, 33, { col: '#3f3a86' }); lamp(m, 'r2', 45, 36, '#ff9ac0'); BRIDGE(m, 'r2', 41, 25, 1, 5);
    m.f(36, 17, 14, 8, 'k').p('busstop', 38, 18).many('bench', [[40, 18], [46, 22]]).p('lamp', 44, 18).p('mailbox', 48, 18).p('board', 36, 22).p('bikes', 47, 20); lamp(m, 'r3', 37, 23, '#a5e08a'); BRIDGE(m, 'r3', 30, 20, 6, 1);
    m.f(16, 16, 14, 9, 'a').many('flowers', [[18, 17], [25, 23]]).many('tree', [[17, 22], [28, 18]], { kind: 'cherry' }).p('statue', 22, 18).many('grave', [[19, 20], [21, 20]]).p('bench', 24, 20).many('hedge', [[16, 16], [29, 16], [16, 24], [29, 24]]); lamp(m, 'r4', 27, 21, '#c9a0ff'); BRIDGE(m, 'r4', 23, 12, 1, 4);
    m.f(18, 5, 15, 7, 'c').b(20, 3, 7, 5, { rh: 2, wall: 'plaster', col: '#cfc4d8', beam: '#5a4a6a', roof: 'gable', rcol: '#4a4468', floors: 1, chimney: 1, sign: 'NOT LISTED', sc: '#3a3560', doors: [{ x: 3, to: 'remh', col: '#6a5a8a' }] }).p('gong', 30, 8).p('lamp', 19, 9).p('fence', 32, 10); (m.tiles = m.tiles || []).push({ x: 33, y: 8, w: 7, h: 1, t: 'N', if: (s) => M(s) >= 81 });
    m.f(40, 6, 12, 5, 'p').many('rail', [[41, 5], [45, 5], [49, 5]]).p('barrel', 42, 6).p('lamp', 47, 6);
    m.edge(3, 34, 1, 3, 'grot', 'l', 35).edge(51, 6, 1, 5, 'h88', 'r', 8).s('bell', 29, 9).s('stile', 48, 8);
    m.note(22, 18, 'The Counting Ringer. This one has no hands.').note(19, 20, 'A stone with nothing on it. Somebody has left a yellow button.').note(21, 20, 'A stone with nothing on it. Somebody has left a bus ticket.').note(38, 18, 'NEXT BUS. The board clicks over. It says: AFTER YOU.').note(48, 18, 'It is full. Every letter says RETURN TO SENDER, in the same tired handwriting.').note(36, 22, 'LOST. LOST. LOST. All the notices are from the thing that is lost, asking after its owner.').note(7, 33, 'It is a real sign. The council burned it in 1988. You can still see the scorch.');
    m.foes = [['e', 24, 36], ['c', 41, 34], ['f', 43, 22], ['h', 47, 24], ['g', 20, 22]];
    m.finds = [['l0', 28, 31, 'A single red mitten', 'Knitted. The thumb has been mended twice, by somebody who minded.'], ['l1', 36, 36, 'A front-door key', 'On a loop of string, long enough to go round a small neck.'], ['l2', 49, 24, 'A recorder, in a sock', 'It has teeth marks on it. The sock is clean.'], ['l3', 17, 24, 'A dog\'s collar', 'The tag says HERO. The telephone number has four digits.'], ['l4', 19, 11, 'A birthday card, not written in', 'To somebody who was SIX. The envelope has been licked, and then opened again.']];
  });
  inn('remh', 'The House That Is Not Listed', 14, 8, 'D', 'plaster', { bgm: 'lullaby', amb: 'room', dark: '#b8a0c8' }, (m) => {
    m.p('bed', 0, 0, { col: '#4a6a9a' }).p('table', 6, 3, { v: 1 }).many('stool', [[6, 5], [8, 5]]).p('stove', 11, 0).p('shelf', 4, 0).many('lanternf', [[3, 1], [10, 1], [13, 5]], { col: '#ffd08a' }).many('window', [[7, -2], [12, -2]]).p('rug', 5, 5, { col: '#3f5a7a' }).p('crib', 13, 0).exit(6, 'rem', 2).s('bed', 2, 2);
    m.note(6, 3, 'A letter, done in best handwriting. “Dear Harbour Committee. *Why is our light painted white?* My dad says I had better ask. From Tobias Strand, aged nine and three quarters.” It has been folded and unfolded until it is soft.').note(4, 0, 'Oil tins. Hundreds. He has written the day on every one. Every one says SATURDAY.');
  });
  // ---- the same quay, thirty-eight years earlier
  out('h88', 'Harbour Row, 2 April 1988', 62, 28, { amb: 'sea', base: 'k', bgm: 'title', outdoor: false, dark: '#e0c49a', wild: 1, past: 1 }, (m) => {
    m.f(0, 0, 62, 1, 'g').f(0, 16, 62, 12, 'w').f(53, 0, 9, 28, 'w').f(24, 16, 4, 11, 'p').f(0, 8, 24, 2, 's');
    m.b(4, 1, 9, 6, { rh: 1.6, wall: 'metal', col: '#8f9f9a', roof: 'gable', rcol: '#5a5a5a', sign: 'FISH MARKET', sc: '#4a3a2a', floors: 1, shop: 1, awn: '#c96a4f', goods: ['#a9c4cc', '#8fa8b0', '#d9e4e8'], doors: [{ x: 4, msg: 'You reach for the handle, and your hand is too polite. It will not close on it.' }] });
    m.b(15, 1, 8, 6, { rh: 2, wall: 'wood', col: '#9a6f5a', roof: 'gable', rcol: '#4b3a4a', sign: 'NET LOFT', sc: '#4a2f2a', floors: 1, dormer: 2, doors: [{ x: 3, msg: 'Somebody inside is whistling. They stop, and then they go on.' }] });
    m.b(28, 1, 9, 6, { rh: 2, wall: 'brick', col: '#aa6a5a', roof: 'hip', rcol: '#3f4a68', sign: 'FERRY OFFICE', sc: '#2c3a63', floors: 1, doors: [{ x: 4, msg: 'A much younger Miss Frye looks straight at you, and through you, and at the clock.' }] });
    const L = [3, 7, 11, 15, 19, 23, 28, 32, 36, 40, 44, 48]; for (let x = 0; x < 53; x++) { if (x >= 24 && x <= 27) continue; m.p(L.includes(x) ? 'pierlamp' : 'rail', x, 15); }
    m.many('boat', [[7, 18, { col: '#c96a4f' }], [33, 18, { col: '#e8e2d2' }]]).many('crate', [[13, 8], [14, 8], [22, 13], [21, 13]]).many('barrel', [[2, 7], [39, 8], [50, 8]]).p('crib', 38, 10).many('bench', [[17, 12], [45, 12]]).p('sign', 29, 13, { text: 'PIER 13' }).many('crates', [[24, 19], [27, 19]]).p('barrel', 27, 22).p('stall', 41, 9, { sign: 'COCKLES', col: '#c96a4f' }).p('mailbox', 26, 8).p('bikes', 47, 8).many('sacks', [[33, 8], [34, 8]]).p('wheelbarrow', 20, 11);
    m.edge(24, 26, 4, 1, 'rem', 'd', 25).s('log', 38, 11).s('end', 25, 23).note(38, 10, 'FERRY LOG. The page is half full, in a rounder version of Miss Frye\'s hand. *2 April. Strand, K. One adult, one half fare.* The ink is wet.').note(17, 12, 'A newspaper. THE COUNCIL REGRETS: PIER 13 TO GO.').note(45, 12, 'A comic, left open. Someone has drawn a moustache on the hero, and then felt bad, and drawn one on the villain as well.');
    m.foes = [['j', 46, 10]];
  });
  // ---- up
  out('sky', 'The High Dark', 44, 62, { outdoor: false, base: '~', view: 'stars', bgm: 'night', amb: 'night', dark: '#d8d6f4', wild: 1 }, (m) => {
    m.f(16, 50, 9, 11, 'N').many('rail', [[16, 60], [24, 60]]); lamp(m, 's0', 17, 51, '#ffd36b'); BRIDGE(m, 's0', 9, 53, 7, 1); BRIDGE(m, 's0', 9, 47, 1, 6);
    m.f(5, 41, 11, 6, 'N').p('bench', 7, 42); lamp(m, 's1', 15, 41, '#8fd0ff'); BRIDGE(m, 's1', 16, 44, 11, 1); BRIDGE(m, 's1', 26, 39, 1, 5);
    m.f(21, 33, 14, 6, 'N').p('telescope', 32, 34); lamp(m, 's2', 22, 38, '#ff9ac0'); BRIDGE(m, 's2', 13, 35, 8, 1); BRIDGE(m, 's2', 13, 29, 1, 6);
    m.f(7, 22, 13, 7, 'N').p('mailbox', 9, 23); lamp(m, 's3', 19, 22, '#c9a0ff'); BRIDGE(m, 's3', 17, 17, 1, 5);
    m.f(12, 6, 15, 11, 'N').many('pierlamp', [[13, 7], [25, 7], [13, 15], [25, 15]]);
    m.many('lanternpost', [[5, 41], [21, 33], [34, 33], [7, 28]]).many('exhibit', [[28, 33]]).many('urn', [[16, 7], [22, 7], [16, 15], [22, 15]]).many('flowers', [[10, 45], [24, 37], [10, 27]]).p('statue', 19, 7).p('rug', 18, 11, { col: '#3f4a86' }).p('sofa', 28, 38 - 1, { col: '#5a6ac0' }).p('bikes', 19, 57);
    m.edge(18, 60, 5, 1, 'bhi', 'd').s('lamp', 19, 10).s('mid', 27, 36).note(7, 42, 'A bench, facing down. You can see Halden. You could cover it with your thumb. You find that you do not want to.').note(32, 34, 'You look through it. A very long way off somebody else is looking back, through a telescope of their own. They wave first.').note(9, 23, 'A letter-box. The next collection is in four thousand years. Somebody has written “no rush” on it.');
    m.foes = [['c', 9, 45], ['i', 30, 35], ['j', 12, 25], ['g', 16, 26]];
  });
}
