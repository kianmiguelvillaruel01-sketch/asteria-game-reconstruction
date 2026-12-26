// Ridge, bothy, cove, the Between, the Glass Garden, and three rooms that the school ought always to have had.
import { lowTide } from './places.js';
const M = (s) => s.f.main;
export function further({ out, inn }) {
  out('ridge', 'Stormcrow Ridge', 48, 38, { base: 'h', bgm: 'ridge', amb: 'wind', fog: 0.16, wild: 1, gusts: 1 }, (m) => {
    m.f(0, 0, 48, 5, 'H').f(0, 5, 4, 33, 'H').f(44, 5, 4, 23, 'H').f(4, 34, 40, 4, 'H').f(4, 5, 40, 7, 'j').f(4, 12, 9, 8, 'j').f(14, 13, 22, 6, 'H').f(36, 12, 8, 4, 'j').f(4, 22, 3, 8, 'H').f(13, 23, 15, 5, 'H').f(33, 22, 11, 5, 'H').f(28, 19, 3, 5, 'a').f(8, 20, 24, 3, 'a').f(28, 28, 20, 6, 'a').f(8, 24, 5, 10, 'a').f(13, 29, 16, 4, 'h').f(36, 16, 8, 6, 'h').f(22, 11, 4, 1, 'j');
    m.b(18, 27, 7, 4, { rh: 1.8, wall: 'stone', col: '#8a8792', roof: 'gable', rcol: '#4a5560', floors: 1, chimney: 1, sign: 'BOTHY', sc: '#3a3f4a', doors: [{ x: 3, to: 'bothy', col: '#5a4a3a' }] });
    m.many('cairn', [[33, 29], [9, 26], [39, 8], [16, 21], [27, 7]]).many('rock', [[7, 8], [14, 6], [31, 10], [42, 13], [40, 19], [10, 31], [36, 32], [24, 21], [6, 14], [34, 6], [19, 9]]).many('tree', [[31, 31], [41, 31], [12, 32], [29, 21], [10, 22]], { kind: 'bare' }).many('tree', [[37, 29], [45, 29]], { kind: 'pine' }).many('fern', [[34, 31], [11, 28], [30, 20]]).many('fencew', [[20, 33], [21, 33], [26, 33], [27, 33]]).many('tree', [[5, 12], [11, 6], [17, 11], [28, 11], [41, 6], [12, 17], [38, 13], [34, 9]], { kind: 'pine' }).many('tuft', [[9, 21], [18, 20], [27, 21], [30, 28], [38, 30], [44, 32], [11, 30], [16, 31], [24, 33], [37, 17], [42, 20], [35, 28], [22, 31], [8, 14]]).many('rock', [[24, 7], [10, 10], [37, 20], [15, 30], [30, 33]]).p('lanternpost', 16, 28).p('barrel', 25, 30).p('crate', 17, 30).p('signpost', 42, 30).p('bench', 36, 7);
    m.edge(47, 29, 1, 4, 'fall', 'r', 31).s('top', 38, 9).note(42, 30, 'STORMCROW RIDGE. When the crows go up, get behind something. The wind gives you a count of two.').note(36, 7, 'A bench. The plate has blown away. There are four screw holes, and somebody has put a daisy in each.');
    m.foes = [['b', 24, 32], ['l', 12, 21], ['i', 20, 8], ['h', 39, 18]];
    m.finds = [['ri1', 6, 6, 'A teal mitten', 'It is hand-knitted, and very badly. On the label it says: *“CAZ. If you lose this one as well I am not making any more. Kesi.”*']];
  });
  inn('bothy', 'The Bothy', 12, 7, 'D', 'stone', { bgm: 'evening', amb: 'wind', dark: '#d0a878', wild: 1 }, (m) => {
    m.p('fireplace', 2, -2).p('bed', 9, 0, { col: '#6a4a3a' }).p('bed', 9, 4, { col: '#4a5a4a' }).p('bench', 1, 3).p('table', 5, 3, { v: 1 }).p('stool', 5, 5).p('tools', 7, -2).p('crate2', 0, 6).p('sacks', 11, 6).many('candles', [[0, 0], [7, 6]]).exit(5, 'ridge', 2);
    m.note(5, 3, 'WORKBENCH');
  });
  out('cove', 'Saltglass Cove', 48, 32, { base: 'n', bgm: 'cove', amb: 'sea', fog: 0.08, wild: 1, tide: 1 }, (m) => {
    m.f(0, 0, 48, 5, 'H').f(0, 5, 3, 9, 'H').f(45, 5, 3, 9, 'H').f(20, 0, 5, 6, 'd').f(0, 16, 48, 16, 'w').f(8, 5, 8, 3, 'H').f(30, 5, 9, 3, 'H').f(26, 5, 3, 4, 'g').f(20, 22, 9, 5, 'n');
    m.tiles = [{ x: 12, y: 16, w: 24, h: 3, t: 'n', if: lowTide }, { x: 21, y: 19, w: 6, h: 3, t: 'n', if: lowTide }];
    m.many('rock', [[4, 13], [17, 9], [29, 13], [42, 12], [20, 26], [28, 22], [9, 11]]).p('rowboat', 40, 13).p('crates', 23, 25).p('barrel', 27, 25).p('chest', 24, 22, { if: (s) => !(s.wb && s.wb.got.wreck) }).p('signpost', 19, 7).many('sacks', [[35, 9]]).p('parasol', 14, 10).many('fern', [[27, 6], [25, 5]]).many('shells', [[6, 11], [11, 14], [16, 13], [22, 11], [27, 14], [32, 11], [37, 14], [41, 9], [18, 17], [29, 18], [23, 21], [24, 24], [5, 8]]).many('driftwood', [[8, 9], [31, 14], [21, 22]]).many('tuft', [[4, 6], [6, 5], [17, 6], [18, 10], [28, 8], [40, 6], [43, 8], [33, 9], [26, 8]]).p('stall', 38, 9, { sign: 'ICES', col: '#6aa0c8' }).p('parasol', 31, 11).p('bench', 11, 9).p('rope', 42, 14).p('barrel', 43, 13).p('sign', 24, 14, { text: 'TIDES' });
    m.edge(20, 0, 5, 1, 'bh', 'u', 22).s('pool', 24, 17).note(19, 7, 'SALTGLASS COVE. Low water, one until seven and thirteen until nineteen. Then the sand is a road. After that it is the sea again, and it does not send a card.').note(40, 13, 'The *Herring Gull*\'s own little boat. If you ask her she will take you back round to the pier.');
    m.foes = [['c', 35, 12], ['d', 6, 9]];
  });
  out('btw', 'The Between', 42, 28, { outdoor: false, base: '~', wall: 'dark', view: 'mist', bgm: 'between', amb: 'wind', dark: '#b8a8e8', wild: 1 }, (m) => {
    m.f(18, 11, 7, 6, 'y'); for (const [x, y] of [[7, 9], [13, 6], [20, 5], [27, 6], [33, 9], [27, 18], [13, 18], [20, 20]]) m.f(x, y, 3, 3, 'y');
    m.f(10, 11, 8, 1, 'N').f(15, 9, 1, 3, 'N').f(15, 11, 3, 1, 'N').f(14, 8, 2, 2, 'N').f(21, 8, 1, 3, 'N').f(28, 9, 1, 3, 'N').f(25, 11, 8, 1, 'N').f(28, 14, 1, 4, 'N').f(25, 14, 4, 1, 'N').f(14, 14, 1, 4, 'N').f(14, 14, 4, 1, 'N').f(21, 17, 1, 3, 'N').f(8, 11, 3, 1, 'N').f(33, 11, 2, 1, 'N');
    m.p('lanternpost', 18, 11).p('lanternpost', 24, 11).p('lanternpost', 18, 16).p('lanternpost', 24, 16).p('bench', 21, 13).s('mid', 21, 15).note(21, 13, 'A bench, with doors all round it. On the seat, in chalk: “It is all right not to know which one yet.”');
  });
  out('glass', 'The Glass Garden', 48, 42, { outdoor: false, base: '~', view: 'stars', bgm: 'glass', amb: 'night', dark: '#b4d8f0', wild: 1 }, (m) => {
    m.f(6, 6, 36, 32, 'y').f(6, 6, 5, 4, '~').f(36, 32, 6, 6, '~').f(38, 6, 4, 3, '~').f(6, 34, 4, 4, '~').f(17, 17, 5, 5, 'w').f(28, 22, 6, 5, 'w').f(22, 8, 6, 6, 'G').f(12, 24, 5, 6, 'G').f(32, 12, 6, 5, 'G');
    m.many('crystal', [[12, 9], [16, 13], [31, 10], [36, 20], [14, 32], [26, 26], [35, 30], [20, 24], [9, 20], [29, 16], [39, 25], [18, 36]]).many('crystal', [[14, 16], [33, 18], [11, 28], [30, 34], [22, 15], [25, 20]], { kind: 'rose' }).many('crystal', [[27, 12], [16, 21], [34, 27], [21, 28]], { kind: 'gold' }).many('bellstem', [[11, 11], [38, 10], [9, 31], [23, 10], [13, 26], [34, 14], [26, 9]]).p('lighthouse', 23, 31).p('bench', 28, 33).p('telescope', 21, 33).many('flowers', [[23, 11], [33, 13], [13, 25]]).many('lanternf', [[21, 36], [27, 36]], { col: '#a8dcff' });
    m.s('light', 24, 35).note(28, 33, 'A bench, made for somebody with more knees than you. It is quite comfortable.');
    m.foes = [['j', 35, 13], ['g', 13, 22], ['i', 32, 31]];
  });
  // ---- school rooms
  inn('sci', 'Science Laboratory', 16, 9, 'q', 'clinic', { bgm: 'campus' }, (m) => {
    m.p('blackboard', 4, -2, { text: 'DO NOT LICK IT' }).p('tdesk', 5, 0).many('ltable', [[2, 3], [9, 3], [2, 6], [9, 6]]).many('stool', [[2, 4], [4, 4], [9, 4], [11, 4], [2, 7], [4, 7], [9, 7], [11, 7]]).many('sink', [[13, 0], [14, 0]]).many('cabinet', [[0, 0], [1, 0]]).p('stove', 15, 0).p('plant', 15, 8).many('bigwin', [[10, -2], [13, -2]]).p('poster', 1, -2).exit(1, 'h1').s('bench', 10, 5);
    m.note(2, 3, 'WORKBENCH').note(9, 3, 'Somebody has set out six beakers in a row, and labelled them: WATER. WATER. WATER. NOT WATER. WATER. SORRY.').note(0, 0, 'A jar, marked FOG, OCTOBER 1987. It is empty. When you put your ear to it, it is a little too *quiet*.');
  });
  inn('itr', 'Computer Room', 16, 8, 'L', 'tech', { bgm: 'arcade' }, (m) => {
    m.many('computer', [[2, 2, { v: 'class' }], [5, 2, { v: 'class' }], [8, 2, { v: 'class' }], [11, 2, { v: 'lib' }], [2, 5, { v: 'class' }], [5, 5, { v: 'class' }], [8, 5, { v: 'class' }], [11, 5, { v: 'lib' }]]).many('chair', [[2, 3], [5, 3], [8, 3], [11, 3], [2, 6], [5, 6], [8, 6], [11, 6]]).p('projector', 14, 1).p('shelf', 0, 0).p('fusebox', 13, -2).p('poster', 4, -2).p('poster', 9, -2).p('plant', 15, 7).exit(1, 'hal');
    m.note(0, 0, 'Manuals. Someone has filed WINDOWS under Architecture. You can feel Hana through the wall.').note(14, 1, 'It has been left on. The slide says: “ANY QUESTIONS?” Underneath, on a sticky note: “yes. so many. — devon”');
  });
  inn('fac', 'Staff Room', 14, 8, 'B', 'wood', { bgm: 'evening' }, (m) => {
    m.many('sofa', [[1, 1, { col: '#6a5a4a' }], [4, 1, { col: '#4a5a6a' }]]).p('rtable', 3, 3).p('coffee', 8, 0).p('fridge', 9, 0).p('sink', 10, 0).many('cabinet', [[12, 0], [13, 0]]).p('table', 8, 4, { v: 1 }).many('stool', [[8, 5], [9, 5]]).p('board', 1, 5).p('rug', 4, 4, { col: '#7a4a3a' }).many('window', [[2, -2], [5, -2]]).p('painting', 11, -2).p('plant', 0, 7).p('radio', 13, 5).exit(6, 'main');
    m.note(1, 5, 'STAFF NOTICES. “Whoever is watering Gregory, he is a *plastic* plant.” Below it: “I know. He likes it. — G.”').note(9, 0, 'A shelf each. Mr. Pryce has labelled his yoghurt with a proof.').note(3, 3, 'A crossword. Seven across is LANTERN. Every teacher in the school has filled in one letter.').note(8, 4, 'A pile of marking. At the top is yours. In the margin, in green, it says: “Read this one to the others.”');
  });
}
