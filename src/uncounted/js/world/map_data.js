// All campus, interior, town, manor, sewer and Halden maps, written in a compact builder DSL.
// Interiors use floor-relative coordinates: (0,0) is the first floor tile and y = -1/-2 is the wall face.
import { PROPS } from './art_props.js';
import { shuffle } from '../core/context.js';
import { at, FESTIVAL } from '../narrative/story_chapters.js';

const DEFS = {};
export const MAP_IDS = [];
const SOLID_G = new Set([' ', '#', 'w', 'e', '~']);

class MB {
  constructor(id, name, w, h, o = {}) {
    Object.assign(this, { id, name, w, h, ox: 0, oy: 0, outdoor: true, bgm: 'town', amb: 'wind', wall: 'school', props: [], blds: [], doors: [], spots: {}, notes: [], audit: [] }, o);
    this.g = Array.from({ length: h }, () => Array(w).fill(o.base || 'g'));
  }
  f(x, y, w, h, t) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = this.g[y + j + this.oy]; if (a && x + i + this.ox >= 0 && x + i + this.ox < this.w) a[x + i + this.ox] = t; } return this; }
  p(n, x, y, o = {}) { if (!PROPS[n]) throw new Error(`No prop ${n} in ${this.id}`); this.props.push({ n, x: x + this.ox, y: y + this.oy, o: { seed: this.props.length * 3 + x, ...o } }); return this; }
  many(n, list, o = {}) { list.forEach(([x, y, q]) => this.p(n, x, y, { ...o, ...q })); return this; }
  row(n, x0, x1, y, step = 1, o = {}) { for (let x = x0; x <= x1; x += step) this.p(n, x, y, o); return this; }
  b(x, y, w, h, o) { this.blds.push({ x, y, w, h, ...o }); (o.doors || []).forEach((d) => this.doors.push({ x: x + d.x, y: y + h - 1, w: d.w || 1, h: 1, to: d.to, kind: 'door', side: 'u', msg: d.msg, lock: d.lock })); return this; }
  wd(x, to, text, o = {}) { this.p('idoor', x, -2, { text, col: o.col, if: o.if }); this.doors.push({ x: x + this.ox, y: this.oy - 1, w: 1, h: 1, to, kind: 'door', side: 'u', ...o }); return this; }
  st(x, up, to, o = {}) { this.p(up ? 'stairsu' : 'stairsd', x, -2, { if: o.if }); this.doors.push({ x: x + this.ox, y: this.oy - 1, w: 2, h: 1, to, kind: 'stairs', side: 'u', ...o }); return this; }
  exit(x, to, w = 1) { const y = this.h - this.oy - 2; for (let i = 0; i < w; i++) { this.f(x + i, y, 1, 1, this.floor); this.p('mat', x + i, y); } this.doors.push({ x: x + this.ox, y: y + this.oy, w, h: 1, to, kind: 'door', side: 'd' }); return this; }
  // at = the row (or column) people actually walk through on a wide edge, so nobody arrives in the road
  edge(x, y, w, h, to, side, at) { this.doors.push({ x, y, w, h, to, kind: 'edge', side, at }); return this; }
  // A two-lane street, drive on the right: kerbs, centre line, crossings, stop lines. Lane tops are tile rows.
  street(o) {
    const W = this.w, lane = (dir, row, stop) => ({ dir, top: row * 32, bot: (row + 2) * 32, base: row * 32 + 54, stop: stop === undefined ? 0 : stop * 32 + 16 });
    this.f(0, o.y0, W, o.y1 - o.y0 + 1, 'r'); const over = (x) => o.cross.some((c) => x >= c.x && x < c.x + 2);
    for (let x = 0; x < W; x++) { this.p('kerbt', x, o.y0); this.p('kerbb', x, o.y1); if (x % 2 === 0 && !over(x) && !over(x + 1)) this.p('cline', x, o.east); }
    for (const c of o.cross) { for (let y = o.y0; y <= o.y1; y++) for (let i = 0; i < 2; i++) this.p('crosswalk', c.x + i, y); this.p('stopl', c.x + 2, o.west); this.p('stopl', c.x - 1, o.east, { v: 1 }); for (const [x, y] of c.posts) this.p(c.kind === 'signal' ? 'tpole' : 'belisha', x, y); }
    this.road = { y0: o.y0, y1: o.y1, limit: o.limit, lanes: [lane(-1, o.west, o.stopW), lane(1, o.east, o.stopE)], cross: o.cross.map((c) => ({ kind: c.kind, x0: c.x * 32, x1: (c.x + 2) * 32 })), poles: o.cross.filter((c) => c.kind === 'signal').reduce((a, c) => a.concat(c.posts.map(([x, y]) => ({ x, y }))), []) }; return this;
  }
  s(n, x, y) { this.spots[n] = [x + this.ox, y + this.oy]; return this; }
  note(x, y, text, when) { this.notes.push({ x: x + this.ox, y: y + this.oy, text, if: when }); return this; }
}
const out = (id, name, w, h, o, fn) => { DEFS[id] = () => { const m = new MB(id, name, w, h, o); fn(m); return m; }; MAP_IDS.push(id); };
const inn = (id, name, fw, fh, floor, wall, o, fn) => {
  DEFS[id] = () => { const m = new MB(id, name, fw + 4, fh + 6, { outdoor: false, base: ' ', ox: 2, oy: 4, floor, wall, bgm: 'campus', amb: 'room', ...o }); m.f(0, -2, fw, 2, '#').f(0, 0, fw, fh, floor); fn(m); return m; };
  MAP_IDS.push(id);
};
const M = (s) => s.f.main;
const sec = (k) => (s) => !!(s.sec && s.sec[k]), shut = (k) => (s) => !(s.sec && s.sec[k]);
const fest = (s) => M(s) >= FESTIVAL[0] && M(s) <= FESTIVAL[1];

// ================================ CAMPUS ================================
out('cam', 'Asteria Courtyard', 46, 34, { bgm: 'campus' }, (m) => {
  m.f(10, 9, 26, 16, 'b').f(3, 9, 7, 2, 's').f(36, 9, 7, 2, 's').f(20, 25, 6, 9, 'b').f(0, 31, 46, 3, 's').f(20, 30, 6, 4, 'b').f(3, 24, 6, 4, 'w').f(1, 12, 6, 6, 'G').f(38, 14, 7, 6, 'G').f(11, 26, 7, 3, 'f').f(28, 26, 8, 3, 'f').f(39, 22, 6, 5, 'f');
  m.b(13, 1, 20, 8, { rh: 3, wall: 'brick', col: '#a35c49', roof: 'hip', rcol: '#4d4768', sign: 'ASTERIA INTL SCHOOL', sc: '#3a3560', floors: 2, tower: 1, dormer: 4, ivy: 1, doors: [{ x: 9, w: 2, to: 'main' }] });
  m.b(1, 3, 9, 6, { rh: 2, wall: 'brick', col: '#96604f', roof: 'flat', rcol: '#8a879a', sign: 'GYMNASIUM', sc: '#7a3a32', floors: 1, doors: [{ x: 4, to: 'gym' }] });
  m.b(36, 3, 9, 6, { rh: 2.4, wall: 'stone', col: '#a9a2b4', roof: 'gable', rcol: '#5a4a72', sign: 'AUDITORIUM', sc: '#4a3a6a', floors: 1, doors: [{ x: 3, w: 2, to: 'aud' }] });
  m.p('fountain', 21, 14).many('flowers', [[14, 9], [16, 9], [27, 9], [29, 9]]).p('board', 18, 11).many('lamp', [[12, 11], [33, 11], [12, 22], [33, 22], [19, 27], [26, 27]]).many('bench', [[14, 13], [30, 13], [14, 20], [30, 20], [20, 23], [24, 23]]);
  m.many('tree', [[8, 13], [8, 19], [37, 13], [37, 19], [2, 21], [43, 21], [11, 28], [15, 28], [29, 28], [34, 28], [2, 12], [44, 13], [9, 23], [36, 24], [41, 28], [5, 29]], { kind: 'cherry' }).many('leaves', [[11, 12], [13, 17], [34, 15], [32, 23], [18, 21], [27, 12], [22, 27], [10, 20]]).many('lily', [[4, 25], [6, 26]]);
  m.row('fence', 0, 18, 30).row('fence', 27, 45, 30).many('pillar', [[19, 30], [26, 30]]).p('busstop', 29, 32).p('trash', 17, 24).p('mailbox', 28, 24).many('bush', [[10, 25], [35, 25], [9, 11], [36, 11]]).p('statue', 41, 17).p('bikes', 38, 11);
  m.many('fest', [[17, 14], [28, 14], [17, 18], [28, 18], [19, 21], [26, 21], [13, 16], [32, 16]], { if: fest }).p('stall', 13, 23, { sign: 'WISHES', if: fest }).p('stall', 30, 23, { sign: 'TAIYAKI', col: '#4f8f86', if: fest });
  m.edge(20, 33, 6, 1, 'lane', 'd').s('hang', 24, 18).s('gate', 23, 28).s('photo', 22, 19).s('obi', 25, 18).note(18, 11, 'THE COUNT. One lantern for everybody, and one. Tags to Obi by Friday. There will be soup.').note(41, 17, 'The Harbourmaster, 1911. One bronze hand is raised, counting boats. Somebody has put a scarf on him.');
});
inn('main', 'School Foyer', 32, 11, 'T', 'school', {}, (m) => {
  for (let x = 0; x < 6; x++) m.p('lockers', x, -2); for (let x = 25; x < 32; x++) m.p('lockers', x, -2, {});
  m.f(15, 0, 2, 12, 'R').wd(7, 'can', 'FOOD').wd(10, 'lib', 'LIB').p('clock', 13, 0).st(15, 1, 'hal').p('painting', 18, -2).wd(21, 'lf', 'L&F').p('poster', 23, -2);
  m.many('bench', [[3, 5], [26, 5]]).many('plant', [[12, 0], [18, 0], [0, 10], [31, 10]]).many('case', [[8, 5], [21, 5]]).p('board', 11, 7).p('vending', 1, 0).p('vending', 30, 0, { col: '#3f6fa8' });
  m.exit(15, 'cam', 2).s('clock', 14, 1).s('locker', 28, 0).s('dark', 20, 8).note(8, 5, 'Class photographs, one for every year. In 1991 there is a frame, and a brass plate, and nothing in the frame.').note(11, 7, 'Clubs, bus times, a lost mitten. Someone has written AND ONE under everything that has a number in it.');
});
inn('hal', 'Second Floor Hall', 40, 5, 'L', 'school', {}, (m) => {
  m.wd(4, 'c1b', '1-B').wd(10, 'c2a', '2-A').wd(16, 'c2b', '2-B').wd(22, 'c2c', '2-C').st(27, 0, 'main').st(33, 1, 'h1');
  m.many('window', [[1, -2], [7, -2], [13, -2], [19, -2], [25, -2], [30, -2], [36, -2], [38, -2]]).row('lockers', 11, 12, -2).row('lockers', 17, 18, -2).row('lockers', 5, 6, -2).many('plant', [[0, 0], [39, 0], [31, 0]]).p('bench', 7, 0).p('trash', 24, 0).p('poster', 2, -2).p('poster', 23, -2);
});
inn('h1', 'Third Floor Hall', 40, 5, 'L', 'blue', {}, (m) => {
  m.wd(4, 'c3a', '3-A').wd(10, 'cou', 'S.C.').wd(16, 'drk', 'DARK').wd(22, null, 'BELL', { msg: 'The belfry stair. Mr. Grange keeps the only key on a loop of red string.' }).st(27, 0, 'hal').st(33, 1, 'obs');
  m.many('window', [[1, -2], [7, -2], [13, -2], [19, -2], [30, -2], [37, -2]]).row('lockers', 5, 6, -2, 1, { col: '#6a7a9a' }).wd(14, 'r2m', '2-M', { col: '#6a5a4a', if: sec('r2m') }).many('plant', [[0, 0], [39, 0]]).p('bench', 24, 0).p('poster', 17, -2).p('poster', 11, -2).p('gong', 20, 0).s('belfry', 21, 1).s('drkdoor', 17, 1).note(20, 0, 'The practice bell. A card says PLEASE KNOCK. Underneath, in pencil: “you know how”.');
});
const classroom = (id, name, text, to, extra) => inn(id, name, 16, 10, 'W', 'school', {}, (m) => {
  m.p('blackboard', 4, -2, { text }).p('tdesk', 5, 0).p('computer', 7, 0, { v: 'class' }).many('bigwin', [[9, -2], [12, -2]]).p('poster', 1, -2).p('poster', 14, -2).p('plant', 15, 0).p('shelf', 0, 0);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) m.p('desk', 3 + x * 3, 3 + y * 2, { v: (x + y * 2) % 3 });
  m.exit(1, to).s('seat', 12, 8).s('board', 8, 1); if (extra) extra(m);
});
classroom('c1b', 'Class 1-B', 'QUIET READING', 'hal'); classroom('c2a', 'Class 2-A', 'QUIZ ON FRIDAY', 'hal');
classroom('c2b', 'Class 2-B', 'WELCOME TO 2-B', 'hal', (m) => m.many('lanternf', [[15, 3], [15, 5]], { if: (s) => M(s) >= at(10) }));
classroom('c2c', 'Class 2-C', 'BRING GYM KIT', 'hal'); classroom('c3a', 'Class 3-A', 'EXAMS: 41 DAYS', 'h1');
inn('lib', 'School Library', 30, 18, 'W', 'wood', { bgm: 'evening' }, (m) => {
  m.f(10, 3, 10, 9, 'B').p('clock', 14, 0, { if: shut('loft') }).p('clock', 15, 0, { if: sec('loft') }).wd(14, 'loft', '', { col: '#5a3428', if: sec('loft') }).many('bigwin', [[9, -2], [11, -2], [16, -2], [18, -2]]);
  for (const y of [1, 4, 7, 10]) { for (const x of [1, 4, 7]) m.p('shelf', x, y); for (const x of [21, 24, 27]) m.p('shelf', x, y); }
  m.many('ltable', [[13, 4], [13, 8]]).many('stool', [[13, 5], [15, 5], [13, 9], [16, 9]]).row('counter', 1, 5, 14, 1, { col: '#7d5238' }).p('register', 3, 14, { col: '#7d5238' }).p('ltable', 21, 14).many('stool', [[21, 15], [24, 15]]).p('plant', 0, 0).p('plant', 29, 0).p('plant', 29, 17).p('crib', 17, 14).p('computer', 2, 13, { v: 'lib' });
  m.wd(19, 'sgar', '', { col: '#6a5a9a', if: (s) => s.f.sgar }).exit(9, 'main').s('club', 22, 13).s('desk', 3, 15).s('manuscript', 17, 15).note(17, 14, 'A ledger stand. The visitors book lies open. Everybody has signed it, and somebody has ruled one line more than there are names.');
});
inn('lf', 'Lost & Found', 11, 8, 'W', 'archive', {}, (m) => {
  m.p('shelf', 0, 0).p('shelf', 8, 0).p('cabinet', 3, 0).p('cabinet', 10, 3).p('tdesk', 5, 2).p('crate', 0, 4).p('crate', 0, 5).p('sacks', 10, 6).p('window', 5, -2).p('poster', 7, -2);
  m.exit(2, 'main').s('desk', 5, 4).note(0, 4, 'Forty-one single gloves. Bea has tried to pair them by mood.');
});
inn('gym', 'Gymnasium', 24, 14, 'Y', 'blue', {}, (m) => { m.p('court', 9, 5).many('hoop', [[3, -2], [20, -2]]).many('mats', [[0, 1], [1, 1]]).many('balls', [[22, 1], [23, 3]]).many('bench', [[1, 12], [20, 12], [1, 8], [21, 8]]).many('window', [[6, -2], [9, -2], [14, -2], [17, -2]]).many('crate', [[0, 4], [1, 4], [0, 5]]).exit(11, 'cam', 2).s('crates', 2, 5); });
inn('aud', 'Auditorium', 26, 16, 'W', 'wood', { bgm: 'evening' }, (m) => {
  m.f(3, 0, 20, 4, 'Z').f(12, 4, 2, 13, 'R').row('curtain', 0, 4, -2).row('curtain', 21, 25, -2).p('painting', 11, -2).p('piano', 6, 1).p('mirror', 21, 1, { if: () => true }).p('mirror', 21, 1, { open: 1, if: () => false }).p('fest', 4, 2).p('projector', 18, 2);
  for (const y of [6, 8, 10, 12]) for (const x of [2, 7, 15, 20]) m.p('pew', x, y, { col: '#7a3a44' });
  m.exit(12, 'cam', 2).s('stage', 13, 2).s('mirror', 20, 2).note(21, 1, 'A tall mirror under a dust sheet. Backstage has been careful never to stack anything against it.');
});
inn('cou', 'Student Council', 14, 9, 'W', 'blue', {}, (m) => { m.p('blackboard', 3, -2, { text: 'FESTIVAL PLAN' }).p('ltable', 5, 3).p('computer', 10, 2, { v: 'staff' }).many('stool', [[5, 4], [8, 4], [5, 2], [7, 2]]).many('cabinet', [[0, 0], [1, 0], [12, 0]]).p('bigwin', 9, -2).p('plant', 13, 0).p('sofa', 11, 7).exit(2, 'h1').s('table', 7, 5); });
inn('can', 'Cafeteria', 24, 11, 'T', 'plaster', {}, (m) => { m.many('stove', [[5, 0], [6, 0]]).p('sink', 8, 0).p('fridge', 10, 0).row('counter', 4, 12, 2, 1, { col: '#a8693f', top: '#e8dcc0' }).p('register', 11, 2, { col: '#a8693f' }).p('bakery', 6, 2); for (const y of [5, 8]) for (const x of [2, 9, 16]) { m.p('ltable', x, y); m.many('stool', [[x, y + 1], [x + 2, y + 1]]); } m.p('vending', 22, 0).many('bigwin', [[14, -2], [17, -2]]).p('poster', 20, -2).exit(21, 'main'); });
inn('drk', 'Darkroom', 10, 7, 'i', 'dark', { dark: '#8a3a4a', bgm: 'night' }, (m) => { m.p('table', 1, 1, { v: 1 }).p('projector', 5, 1).p('cabinet', 9, 0).p('cabinet', 8, 0).p('sink', 0, 1).many('poster', [[2, -2], [4, -2], [6, -2]], { col: '#4a4458' }).p('lanternf', 7, 1, { col: '#e0403f' }).exit(4, 'h1').s('film', 5, 2); });
out('obs', 'Rooftop Observatory', 28, 20, { base: '~', bgm: 'night', amb: 'wind', view: 'harbour' }, (m) => {
  m.f(1, 8, 26, 12, 'o').row('rail', 1, 26, 8).p('telescope', 13, 10).many('bench', [[7, 10], [18, 10]]).many('lamp', [[4, 10], [23, 10]]).many('planter', [[2, 12], [25, 12], [2, 18], [25, 18]]).p('table', 9, 14, { v: 1 });
  m.b(16, 12, 6, 5, { rh: 1.5, wall: 'brick', col: '#96604f', roof: 'flat', rcol: '#8a879a', floors: 1, win: 0, doors: [{ x: 2, to: 'h1' }] }).s('scope', 13, 11).s('rail', 11, 9).note(13, 10, 'The brass is worn bright where a hundred hands have steadied themselves to count the lamps.');
});

// ================================ TOWN ================================
inn('hm2', 'Home — Room over Lantern Street', 16, 10, 'W', 'plaster', { bgm: 'evening' }, (m) => {
  m.p('bed', 0, 0).p('desk', 3, 0, { v: 1 }).p('computer', 4, 0, { v: 'home' }).p('radio', 5, 0).p('shelf', 7, 0).many('window', [[3, -2], [6, -2], [13, -2]]).p('rug', 3, 5).p('counter', 11, 0, { col: '#6f8f7a', top: '#e8dcc0' }).p('stove', 12, 0).p('sink', 13, 0).p('fridge', 14, 0).p('table', 11, 4, { v: 2, col: '#b07a4c' }).many('stool', [[11, 5], [12, 5]]).p('plant', 15, 9).p('plant', 10, 0).p('poster', 8, -2).p('cabinet', 0, 6);
  m.exit(8, 'lane').s('bed', 2, 1).s('radio', 5, 1);
});
out('lane', 'Lantern Street', 64, 27, {}, (m) => {
  m.f(10, 0, 54, 10, 's').f(0, 10, 64, 2, 's').f(0, 16, 64, 2, 's').f(3, 0, 7, 10, 'b').f(27, 18, 5, 9, 's').f(49, 18, 5, 9, 's').f(10, 19, 8, 4, 'f').f(34, 19, 8, 5, 'G').f(56, 19, 7, 6, 'G');
  m.b(11, 3, 6, 7, { rh: 2, wall: 'plaster', col: '#ead9b8', roof: 'gable', rcol: '#7a4a3a', sign: 'LODGINGS', sc: '#5a4a3a', floors: 2, flowers: 1, chimney: 1, doors: [{ x: 1, to: 'hm2' }] });
  m.b(18, 4, 7, 6, { rh: 2, wall: 'plaster', col: '#f0d9a8', roof: 'gable', rcol: '#a14f3e', sign: 'MORNING LOAF', sc: '#8a4a32', shop: 1, awn: '#d8634a', floors: 1, chimney: 1, dormer: 2, goods: ['#d9964a', '#e8b56a', '#c47a3a', '#f3dba8'], doors: [{ x: 3, to: 'bk1' }] });
  m.b(26, 4, 6, 6, { rh: 1.5, wall: 'stone', col: '#cfd8d6', roof: 'flat', rcol: '#9aa6ac', sign: 'CLINIC', sc: '#3f8a86', floors: 2, doors: [{ x: 2, to: 'cli', col: '#4f8f8a' }] });
  m.b(33, 3, 8, 7, { rh: 2, wall: 'brick', col: '#6a4a52', roof: 'gable', rcol: '#38324f', sign: 'STARLIGHT BREW', sc: '#2c2450', shop: 1, awn: '#3f4a8a', floors: 2, goods: ['#ffe39a', '#c9a06a', '#f7f1df'], doors: [{ x: 3, to: 'caf' }] });
  m.b(42, 4, 7, 6, { rh: 1.4, wall: 'metal', col: '#d9dfe2', roof: 'flat', rcol: '#7f8a9a', sign: 'ASTERIA MART', sc: '#2f7a4a', shop: 1, awn: '#3fa06a', floors: 1, doors: [{ x: 3, to: 'mrt', col: '#3f6f5a' }] });
  m.b(50, 4, 6, 6, { rh: 2, wall: 'wood', col: '#d9a5b0', roof: 'gable', rcol: '#7a4a6a', sign: 'GIFTS', sc: '#8a3f5e', shop: 1, awn: '#e58aa0', floors: 1, dormer: 1, goods: ['#f0b03f', '#8fc3dc', '#f3c1c9', '#a5d08a'], doors: [{ x: 2, to: 'gft', col: '#a05a70' }] });
  m.b(57, 4, 6, 6, { rh: 1.5, wall: 'wood', col: '#5f7f8c', roof: 'flat', rcol: '#8a8798', sign: 'BIKE & TECH', sc: '#22506a', shop: 1, floors: 1, goods: ['#e8573f', '#8d89a0', '#3f8fa0'], doors: [{ x: 2, to: 'ksk', col: '#3f5a6a' }] });
  m.many('lamp', [[10, 10], [17, 10], [25, 10], [32, 10], [41, 10], [49, 10], [56, 10], [14, 17], [22, 17], [38, 17], [46, 17], [59, 17]]).many('pillar', [[2, 9], [10, 9]]).p('busstop', 23, 11).p('vending', 48, 10).many('planter', [[14, 10], [19, 10], [34, 10], [39, 10], [54, 10]]).p('mailbox', 30, 10).p('trash', 43, 10).many('bench', [[11, 18], [35, 18], [42, 18], [57, 18]]);
  m.many('tree', [[2, 21], [7, 23], [12, 24], [18, 23], [24, 21], [35, 25], [40, 22], [45, 24], [57, 23], [62, 21]], { kind: 'maple' }).many('tree', [[1, 3], [1, 7]], { kind: 'cherry' }).row('hedge', 0, 26, 26).row('hedge', 32, 48, 26).row('hedge', 54, 63, 26).many('leaves', [[16, 13], [30, 12], [44, 14], [8, 16], [52, 15], [5, 8]], { kind: 'maple' }).p('manhole', 45, 13).p('busstop', 36, 17).p('roadtxt', 6, 14, { text: 'SLOW' }).p('roadtxt', 55, 12, { text: 'SLOW' });
  m.street({ y0: 12, y1: 15, west: 12, east: 14, limit: 4.6, stopW: 23, stopE: 36, cross: [{ kind: 'signal', x: 29, posts: [[31, 11], [28, 16]] }, { kind: 'zebra', x: 50, posts: [[53, 11], [49, 16]] }] });
  m.p('stall', 14, 18, { sign: 'PEARS', col: '#6a9a4f', goods: ['#c9d86a', '#e8b548', '#a5d08a'] }).edge(4, 0, 5, 1, 'cam', 'u').edge(0, 10, 1, 8, 'old', 'l', 11).edge(63, 10, 1, 8, 'hrb', 'r', 11).edge(27, 26, 5, 1, 'riv', 'd').edge(49, 26, 5, 1, 'stn', 'd').s('pears', 15, 20);
});
const shopRoom = (m, x, y, n = 3, col = '#8a5f42', reg = 1) => { for (let i = 0; i < n; i++) m.p(i === reg ? 'register' : 'counter', x + i, y, { col }); };
inn('bk1', 'Morning Loaf Bakery', 14, 9, 'W', 'plaster', { bgm: 'cafe' }, (m) => { m.many('stove', [[1, 0], [2, 0]]).p('shelf', 11, 0, { col: '#a8693f' }).many('bakery', [[3, 2], [5, 2]]); shopRoom(m, 7, 2, 3, '#a8693f'); m.p('sacks', 4, 0).p('sacks', 0, 2).many('rtable', [[2, 6], [11, 6]]).many('stool', [[1, 6], [3, 6], [10, 6], [12, 6]]).many('window', [[4, -2], [8, -2]]).p('plant', 13, 8).exit(6, 'lane').s('counter', 8, 3); });
inn('caf', 'Starlight Brew Café', 18, 11, 'W', 'cafe', { bgm: 'cafe' }, (m) => { shopRoom(m, 3, 2, 6, '#5d4238', 4); m.p('coffee', 4, 2, { col: '#5d4238' }).p('shelf', 3, 0).p('shelf', 6, 0).p('sink', 8, 0).many('rtable', [[2, 6], [6, 7], [12, 4], [12, 8], [16, 6]]).many('stool', [[1, 6], [3, 6], [5, 7], [7, 7], [11, 4], [13, 4], [11, 8], [13, 8], [15, 6]]).p('sofa', 14, 1, { col: '#5a4a86' }).many('bigwin', [[11, -2], [14, -2]]).p('painting', 9, -2).many('plant', [[17, 0], [0, 10]]).p('candles', 17, 10).exit(8, 'lane').s('counter', 7, 3).s('table', 11, 5); });
inn('mrt', 'Asteria Convenience Mart', 18, 11, 'q', 'clinic', { bgm: 'cafe' }, (m) => { m.row('fridge', 0, 5, 0); for (const y of [4, 7]) for (const x of [1, 4, 7]) m.p('goods', x, y, { v: x + y }); shopRoom(m, 12, 3, 4, '#5a8a70', 2); m.p('vending', 17, 0).p('goods', 14, 0, { v: 2 }).p('trash', 17, 10).many('poster', [[8, -2], [11, -2]]).exit(10, 'lane').s('counter', 14, 4); });
inn('gft', 'Town Gift Boutique', 12, 8, 'W', 'pink', { bgm: 'cafe' }, (m) => { m.many('gifts', [[0, 0], [3, 0], [0, 4]]); shopRoom(m, 7, 2, 3, '#c98f9f'); m.p('rug', 4, 4, { col: '#c97a92' }).p('plant', 11, 0).p('window', 9, -2).p('painting', 5, -2).exit(5, 'lane').s('counter', 8, 3); });
inn('ksk', 'Bike & Tech Kiosk', 12, 8, 'S', 'tech', { bgm: 'arcade' }, (m) => { m.many('bikestand', [[1, 2], [3, 2, { col: '#3f8fa0' }]]).many('tools', [[1, -2], [4, -2]]); shopRoom(m, 6, 2, 3, '#4a5a78'); m.p('arcade', 10, 0).p('arcade', 11, 0, { col: '#a03f5a', if: shut('tok') }).wd(11, 'tok', '', { col: '#a03f5a', if: sec('tok') }).p('crate', 0, 5).p('goods', 10, 5, { v: 4 }).exit(5, 'lane').s('counter', 7, 3).s('cab', 11, 1); });
inn('cli', 'Halden Clinic', 14, 9, 'q', 'clinic', { bgm: 'evening' }, (m) => { m.many('medbed', [[1, 0], [4, 0], [7, 0]]).many('screen', [[3, 0], [6, 0]]).p('tdesk', 10, 2).p('cabinet', 13, 0, { col: '#9ab8bc' }).many('window', [[1, -2], [4, -2], [7, -2]]).p('poster', 11, -2).p('bench', 1, 7).p('plant', 13, 8).exit(6, 'lane').s('desk', 10, 4); });
out('riv', 'Riverside Park', 46, 30, { amb: 'water', bgm: 'town' }, (m) => {
  m.f(0, 15, 46, 9, 'w').f(0, 14, 46, 1, 'n').f(0, 24, 46, 1, 'n').f(20, 0, 4, 10, 'd').f(0, 9, 43, 3, 'd').f(29, 12, 4, 15, 'p').f(3, 26, 40, 2, 'd').f(2, 2, 14, 6, 'G').f(27, 1, 14, 7, 'G').f(8, 12, 8, 2, 'f').f(36, 12, 8, 2, 'f').f(29, 24, 4, 3, 'd');
  m.many('tree', [[3, 4], [8, 3], [14, 5], [17, 2], [26, 3], [33, 2], [39, 4], [43, 2], [1, 8], [44, 9], [5, 29], [12, 29], [20, 29], [38, 29], [44, 26]], { kind: 'cherry' }).many('bench', [[8, 8], [13, 8], [34, 8], [39, 8], [24, 12]]).many('lamp', [[6, 12], [18, 12], [27, 12], [41, 12], [18, 8]]).many('leaves', [[10, 10], [22, 6], [31, 10], [38, 10]]).many('lily', [[4, 17], [12, 20], [38, 18], [42, 21], [20, 16]]).many('rail', [[28, 12], [33, 12]]).many('rock', [[2, 13], [16, 14], [44, 13]]).many('bush', [[24, 1], [19, 1], [25, 8]]).p('parasol', 36, 3).p('statue', 10, 27).p('busstop', 26, 9).p('board', 15, 11);
  m.edge(20, 0, 4, 1, 'lane', 'u').edge(0, 9, 1, 3, 'gl', 'l').s('bank', 21, 13).s('hill', 33, 5).note(15, 11, 'KITE DAY — every windy afternoon. "If it lands in the river it belongs to the river." — Park Committee');
});
out('hrb', 'Harbour Row', 62, 28, { amb: 'sea', base: 'k' }, (m) => {
  m.f(0, 0, 62, 1, 'g').f(0, 16, 62, 12, 'w').f(53, 0, 9, 28, 'w').f(24, 16, 4, 9, 'p').f(0, 8, 24, 2, 's');
  m.b(4, 1, 9, 6, { rh: 1.6, wall: 'metal', col: '#6f8f9a', roof: 'gable', rcol: '#4a5a6a', sign: 'FISH MARKET', sc: '#2a4a5a', floors: 1, shop: 1, awn: '#4f8fd0', goods: ['#a9c4cc', '#8fa8b0', '#d9e4e8'], doors: [{ x: 4, msg: 'Closed until the four o\'clock boats. The shutters smell of salt and lemons.' }] });
  m.b(15, 1, 8, 6, { rh: 2, wall: 'wood', col: '#8a5f4a', roof: 'gable', rcol: '#4b3a4a', sign: 'NET STORE', sc: '#4a2f2a', floors: 1, dormer: 2, doors: [{ x: 3, msg: 'Nets hang to dry inside. Kesi has painted "KNOCK LOUDER" on the door.' }] });
  m.b(28, 1, 9, 6, { rh: 2, wall: 'brick', col: '#9a5a4a', roof: 'hip', rcol: '#3f4a68', sign: 'FERRY OFFICE', sc: '#2c3a63', floors: 1, doors: [{ x: 4, msg: 'Miss Frye keeps the ferry log outside in good weather. "Ink dries better by the sea."' }] });
  m.b(40, 2, 8, 5, { rh: 1.6, wall: 'wood', col: '#4f7f8a', roof: 'gable', rcol: '#7a4a3a', sign: 'BOAT HIRE', sc: '#7a3a32', floors: 1, doors: [{ x: 3, msg: 'A chalkboard reads: BACK WHEN THE TIDE IS.' }] });
  const L = [3, 7, 11, 15, 19, 23, 28, 32, 36, 40, 44, 48]; for (let x = 0; x < 53; x++) { if (x >= 24 && x <= 27) continue; if (L.includes(x)) m.p('pierlamp', x, 15); else m.p('rail', x, 15); }
  m.many('boat', [[7, 18], [32, 19, { col: '#4f8f86' }], [43, 18, { col: '#e0a83f' }]]).many('crate', [[13, 8], [14, 8], [13, 9], [24, 7], [38, 7], [49, 9]]).many('barrel', [[2, 7], [25, 7], [39, 8], [50, 8], [27, 24]]).many('sacks', [[14, 9], [48, 7]]).p('crib', 38, 10).many('bench', [[17, 12], [33, 12], [45, 12]]).p('busstop', 9, 12).p('sign', 29, 13, { text: 'TO THE PIER' }).p('lamp', 14, 13, { if: (s) => M(s) >= at(12) }).p('trash', 22, 7);
  m.edge(0, 8, 1, 7, 'lane', 'l').s('pier', 25, 23).s('lamp12', 47, 14).s('log', 38, 11).s('fish', 13, 13).note(13, 9, 'Net crates, stacked in a gap between two buildings. The gap is exactly as wide as a house. There are six coat hooks in the brickwork, and one of them is lower than the rest.').note(13, 8, 'Net crates. Behind them is a doorstep with no door.').note(38, 10, 'THE FERRY LOG. Every out has its back, page after page, like stitching. Miss Frye watches you read it.');
});
out('old', 'Old Quarter', 42, 34, { base: 'c', bgm: 'town' }, (m) => {
  m.f(0, 0, 42, 13, 'g').f(0, 25, 42, 9, 'g').f(18, 0, 6, 34, 'c').f(0, 13, 42, 12, 'c').f(2, 10, 38, 3, 's').f(2, 27, 14, 5, 'f').f(27, 27, 13, 5, 'G');
  m.b(2, 4, 6, 6, { rh: 1.8, wall: 'stone', col: '#9a94a6', roof: 'gable', rcol: '#5a4a5e', sign: 'LAUNDRY', sc: '#3f6a86', floors: 1, shop: 1, awn: '#7ab0c9', goods: ['#cfe6f2', '#f7f1df', '#8fc3dc'], doors: [{ x: 2, to: 'lau' }] });
  m.b(10, 3, 7, 7, { rh: 2.2, wall: 'plaster', col: '#d9c6a6', roof: 'gable', rcol: '#6a3f3a', floors: 2, flowers: 1, chimney: 1, doors: [{ x: 3, msg: 'A brass plate: PELL. Beneath it, in pencil: "At the crossing."' }] });
  m.b(25, 3, 8, 7, { rh: 2, wall: 'stone', col: '#a89a8c', roof: 'hip', rcol: '#4a4a63', sign: 'TOWN ARCHIVE', sc: '#4a3a2c', floors: 2, dormer: 2, ivy: 1, doors: [{ x: 3, to: 'arc' }] });
  m.b(35, 4, 6, 6, { rh: 1.6, wall: 'stone', col: '#a9bcc0', roof: 'flat', rcol: '#6f8a90', sign: 'OLD BATHS', sc: '#2f6a78', floors: 1, doors: [{ x: 2, to: 'bt', col: '#4f7f8a' }] });
  m.many('lamp', [[9, 11], [17, 12], [24, 12], [34, 11], [10, 25], [31, 25], [17, 25], [24, 25]]).many('tree', [[1, 2], [9, 1], [34, 1], [40, 2], [4, 30], [10, 29], [14, 32], [28, 30], [34, 28], [39, 31], [1, 33]], { kind: 'maple' }).many('bench', [[11, 26], [29, 26], [4, 12], [36, 12]]).p('gong', 13, 21).p('stall', 27, 20, { sign: 'BOOKS', col: '#6a5a9a', goods: ['#b5473f', '#3f6a8f', '#c9963f'] }).many('crate', [[8, 9], [33, 9]]).many('leaves', [[5, 15], [20, 18], [32, 16], [15, 22]], { kind: 'maple' }).many('planter', [[16, 10], [24, 10], [35, 10]]).p('busstop', 26, 14).p('manhole', 19, 20).row('hedge', 0, 17, 33).row('hedge', 24, 41, 33);
  m.edge(41, 13, 1, 12, 'lane', 'r').edge(18, 0, 6, 1, 'mnr', 'u').edge(0, 13, 1, 12, 'chpl', 'l').edge(18, 33, 6, 1, 'gh', 'd').note(13, 21, 'The old harbour bell, taken down in 1992. It used to be rung for people who were late home. A brass plate says NO LONGER REQUIRED.');
});
inn('lau', 'Bluebell Laundry', 12, 7, 'q', 'plaster', { bgm: 'cafe' }, (m) => { m.row('washer', 1, 6, 0).p('sink', 8, 0).p('cabinet', 10, 0).p('bench', 2, 4).p('table', 8, 3, { v: 1 }).p('plant', 11, 6).p('window', 9, -2).exit(5, 'old').s('thread', 5, 1); });
inn('arc', 'Old Town Archive', 16, 9, 'D', 'archive', { bgm: 'evening' }, (m) => { m.many('shelf', [[0, 0], [3, 0], [6, 0], [10, 0], [13, 0]]).p('ltable', 3, 4).p('computer', 3, 3, { v: 'archive' }).many('stool', [[3, 5], [5, 5]]).p('crib', 10, 4).p('case', 12, 6).p('cabinet', 9, 0).many('window', [[5, -2], [9, -2], [13, -2]]);
  m.exit(7, 'old').exit(2, 'mu').s('table', 5, 3).note(12, 6, 'Halden, 1911–1964. Photographs of people holding very serious fish.').note(10, 4, 'A reading stand. The Rates Book, Lower Town, 1991. The chain is long enough to reach the window, for the light. It is open at the page that says what a household is.'); });
out('chpl', 'Halden Chapel', 32, 30, { amb: 'wind', bgm: 'chapel' }, (m) => {
  m.f(13, 12, 6, 8, 's').f(0, 20, 32, 4, 's').f(3, 7, 7, 7, 'f').f(23, 7, 7, 8, 'G').f(4, 24, 8, 4, 'G');
  m.b(11, 2, 10, 10, { rh: 4, wall: 'stone', col: '#b0aabf', roof: 'hip', rcol: '#4a4468', floors: 1, sign: 'HALDEN CHAPEL', sc: '#4a3a6a', doors: [{ x: 4, w: 2, to: 'chi', col: '#6a4a3a' }] });
  for (let y = 14; y < 18; y++) for (let x = 13; x < 19; x++) m.p('steps', x, y);
  m.many('grave', [[4, 9], [6, 9], [8, 9], [4, 12], [6, 12], [8, 12]]).many('tree', [[2, 4], [8, 4], [24, 4], [30, 6], [2, 18], [28, 13], [6, 27], [16, 28], [25, 27]], { kind: 'pine' }).many('lamp', [[12, 19], [19, 19], [22, 24]]).many('planter', [[12, 13], [19, 13]]).many('bench', [[24, 18], [9, 19]]).row('fence', 0, 31, 29).many('candles', [[11, 14], [20, 14]]);
  m.p('busstop', 27, 19).edge(0, 20, 1, 4, 'bh', 'l').edge(31, 20, 1, 4, 'old', 'r').s('steps', 16, 19).note(4, 12, 'The stone is worn smooth. Someone still leaves a clean pebble on it every week.');
});
inn('chi', 'Chapel Nave', 14, 16, 'S', 'chapel', { bgm: 'chapel', dark: '#a493b8' }, (m) => { m.f(6, 1, 2, 16, 'R').p('altar', 6, 0).many('candles', [[4, 0], [9, 0], [1, 0], [12, 0], [0, 14], [13, 14]]).many('bigwin', [[2, -2, { col: '#6a5a86' }], [10, -2, { col: '#6a5a86' }]]); for (const y of [4, 6, 8, 10, 12]) m.many('pew', [[2, y], [9, y]]); m.exit(6, 'chpl', 2).s('altar', 7, 2); });
out('stn', 'Halden Station Plaza', 46, 30, {}, (m) => {
  m.f(8, 0, 5, 9, 's').f(0, 9, 43, 9, 's').f(3, 24, 40, 2, 's').f(16, 3, 6, 5, 'f');
  m.b(23, 2, 17, 8, { rh: 2.6, wall: 'brick', col: '#a8735a', roof: 'hip', rcol: '#3f5a5a', sign: 'HALDEN STATION', sc: '#24403f', floors: 1, shop: 1, dormer: 3, goods: ['#ffe39a', '#cfe6f2'], doors: [{ x: 8, w: 2, to: 'sn2', col: '#3f6a62' }] });
  m.p('bus', 28, 18, { if: () => true, text: 'CIVIC 5' }).many('busstop', [[12, 16], [30, 24], [36, 16]]).many('bench', [[14, 16], [22, 16], [38, 16], [6, 11]]).many('lamp', [[5, 10], [14, 9], [22, 11], [41, 11], [10, 17], [27, 17], [34, 17], [5, 25], [20, 25], [40, 25]]).many('tree', [[2, 5], [6, 4], [15, 3], [20, 6], [42, 3], [44, 8], [4, 28], [12, 28], [22, 28], [30, 28], [40, 28]], { kind: 'oak' }).many('planter', [[24, 10], [29, 10], [34, 10], [38, 10]]).p('vending', 39, 10).p('parasol', 16, 12).p('board', 9, 11).p('trash', 26, 10);
  m.p('bay', 28, 18).p('bay', 34, 18).street({ y0: 18, y1: 23, west: 20, east: 22, limit: 5.2, stopE: 30, cross: [{ kind: 'signal', x: 16, posts: [[18, 17], [15, 24]] }] });
  m.edge(8, 0, 5, 1, 'lane', 'u').edge(0, 11, 1, 5, 'mu', 'l').s('bay', 30, 17).note(9, 11, 'HALDEN BUS NETWORK — School Loop · Harbour · Old Quarter · Saltmarsh · Civic. "Five lines, one town."');
});
inn('sn2', 'Station Platform', 38, 14, 'k', 'brick', { bgm: 'evening', amb: 'wind' }, (m) => {
  m.f(0, 8, 38, 3, 't').f(0, 11, 38, 3, 'k').p('clock', 15, 0).wd(9, 'stn', 'EXIT').many('bench', [[3, 1], [19, 1], [27, 1]]).p('vending', 24, 0).many('poster', [[4, -2], [20, -2], [28, -2]]).many('lamp', [[1, 6], [12, 6], [25, 6], [36, 6]]).many('planter', [[7, 0], [32, 0]]).p('train', 14, 9).p('sign', 30, 6, { text: 'SALTMARSH' });
  m.doors.push({ x: 24, y: 11, w: 2, h: 1, to: 'slt', kind: 'train', side: 'd', ask: 'Board the Saltmarsh local? (10 minutes)' }); m.s('board', 22, 6).s('bench', 21, 2);
});
out('slt', 'Saltmarsh Halt', 44, 28, { base: 'm', fog: 0.5, bgm: 'night', amb: 'night' }, (m) => {
  m.f(0, 8, 44, 3, 't').f(8, 11, 26, 4, 'p').f(20, 15, 4, 9, 'd').f(4, 18, 36, 3, 'd').f(2, 22, 12, 4, 'w').f(28, 23, 13, 4, 'w').f(34, 12, 8, 4, 'w').f(0, 0, 44, 8, 'm').f(5, 2, 8, 4, 'w');
  m.b(3, 12, 5, 5, { rh: 1.8, wall: 'wood', col: '#6f7f86', roof: 'gable', rcol: '#4a4a5e', sign: 'HALT', sc: '#2c3a4a', floors: 1, chimney: 1, doors: [{ x: 2, msg: 'The crossing-keeper\'s cottage. Clean curtains, no footprints. Pell sweeps it anyway.' }] });
  m.p('train', 12, 9).many('signal', [[18, 15], [26, 15]]).many('lamp', [[10, 15], [32, 11]]).many('bench', [[13, 12], [26, 12]]).many('tree', [[2, 6], [16, 3], [24, 5], [36, 4], [42, 7], [41, 19], [1, 20], [16, 25], [25, 26]], { kind: 'dusk' }).many('tree', [[30, 3], [20, 6], [42, 25]], { kind: 'bare' }).many('rock', [[14, 21], [33, 21], [9, 6]]).p('sign', 29, 14, { text: 'SALTMARSH' }).p('busstop', 36, 17).many('fencew', [[8, 17], [9, 17], [10, 17]]);
  m.doors.push({ x: 20, y: 10, w: 2, h: 1, to: 'sn2', kind: 'train', side: 'u', ask: 'Board the local back to Halden Station? (10 minutes)' }); m.s('cross', 22, 17).p('rail', 3, 18).note(3, 18, 'A height chart is cut into the fence post next to the bus stop. Two different knives. The last mark says NICO, 21 NOV. He has cheated by about an inch.');
});

// ================================ MANOR, SEWER, OLD HALDEN ================================
out('mnr', 'Old Blackwood Manor', 42, 34, { base: 'a', fog: 0.34, bgm: 'manor', amb: 'wind', gloom: 1 }, (m) => {
  m.f(19, 13, 4, 21, 'd').f(8, 14, 26, 3, 'd').f(28, 20, 8, 4, 'w');
  m.b(9, 2, 24, 11, { rh: 4, wall: 'stone', col: '#6d6678', roof: 'hip', rcol: '#33304a', floors: 2, dormer: 5, dark: 1, ivy: 1, trim: '#9a93a6', doors: [{ x: 11, w: 2, to: 'mni', col: '#4a3038', lock: (s) => M(s) < at(7, 4) && 'A chain runs through both handles. A new padlock, an old chain.' }] });
  m.row('fence', 0, 17, 27).row('fence', 24, 41, 27).many('pillar', [[18, 27], [23, 27]]).many('tree', [[3, 10], [6, 18], [37, 9], [36, 17], [12, 22], [2, 24], [39, 25], [10, 31], [32, 31]], { kind: 'bare' }).many('tree', [[5, 5], [38, 4], [1, 15], [40, 14], [15, 31], [27, 31], [4, 30], [37, 31]], { kind: 'dusk' }).many('grave', [[27, 25], [30, 25], [33, 25]]).many('rock', [[13, 17], [26, 18], [35, 19]]).p('statue', 14, 19).p('grate', 31, 18).many('bush', [[10, 14], [32, 14], [17, 24], [25, 22]], { kind: 'dusk' }).p('busstop', 26, 30).p('lamp', 17, 30);
  m.edge(19, 33, 4, 1, 'old', 'd').s('gate', 21, 26).s('door', 20, 14).note(31, 18, 'Cold air and the sound of moving water. Stamped in the iron: HALDEN FLOOD WORKS, 1902. TO BE KEPT CLEAR.');
});
inn('mni', 'Blackwood Manor Hall', 24, 14, 'D', 'manor', { bgm: 'manor', amb: 'dread', dark: '#6a5f92' }, (m) => {
  m.f(9, 3, 6, 12, 'R').p('clock', 17, 0).p('fireplace', 3, -2, { if: shut('study') }).st(3, 0, 'study', { if: sec('study') }).p('stairsu', 11, -2).p('fusebox', 1, -2).p('painting', 7, -2).p('painting', 19, -2).p('mirror', 21, 2).many('web', [[0, -2], [15, -2]]).many('candles', [[10, 0], [13, 0], [6, 7], [18, 7]]).p('sofa', 3, 4, { col: '#6a4a5e' }).p('rug', 2, 6, { col: '#5a3a4a' }).many('shelf', [[5, 0]], { col: '#4a3038' }).many('crate', [[0, 11], [1, 12], [22, 11]]).p('table', 18, 10, { col: '#6d4a3c' }).p('case', 3, 11);
  m.wd(22, 'sew', 'DOWN', { col: '#4a3a3a', lock: (s) => M(s) < at(10, 1) && 'The cellar door has a new lock on it and an old draught under it. Not tonight.' }).exit(11, 'mnr', 2).s('fuse', 1, 0).s('clock', 18, 1).s('mirror', 20, 3).s('hearth', 3, 1).note(11, 0, 'The stairs have given up halfway. Best to respect that.');
});
inn('sew', 'Halden Flood Works', 34, 16, 'U', 'sewer', { bgm: 'quiet', amb: 'water+dread', dark: '#4c5a80' }, (m) => {
  m.f(0, 6, 34, 3, 'e').f(8, 6, 2, 3, 'p').f(25, 6, 2, 3, 'p').st(2, 1, 'mni').p('plaque', 29, -2).many('pipes', [[6, -2], [12, -2], [19, -2], [24, -2]]).wd(32, 'grot', 'GATE', { col: '#5a3a2a', lock: (s) => !(s.sec && s.sec.grot) && 'An iron door as tall as a house. There is one wheel, and it is on this side.' }).many('barrel', [[0, 3], [16, 2], [33, 11], [12, 13]]).many('crate', [[21, 2], [22, 2], [3, 12], [30, 14]]).many('grate', [[14, 4], [28, 11], [5, 11]]).many('lanternf', [[5, 0], [15, 10], [30, 3], [23, 14]], { col: '#e8a83f' });
  m.s('plaque', 29, 0).s('gate', 32, 1).s('mid', 17, 11).note(16, 2, 'The tide mark on the wall is taller than you are. Above it, on every brick, somebody has scratched a date. They are all the same date. There are thirty-four of them.');
});
out('ohch', 'Old Halden Correctional House', 44, 30, { bgm: 'manor', fog: 0.18 }, (m) => {
  m.f(19, 13, 6, 10, 's').f(0, 29, 44, 1, 's').f(3, 22, 38, 2, 's').f(4, 15, 12, 5, 'f').f(28, 15, 12, 5, 'G');
  m.b(8, 2, 28, 11, { rh: 2.4, wall: 'stone', col: '#97909c', roof: 'flat', rcol: '#6f6b7d', floors: 3, skip: 3, sign: 'OLD HALDEN HOUSE - 1902', sc: '#5a3f36', doors: [{ x: 13, w: 2, to: 'ohch_w', col: '#5a4a44' }] });
  m.many('tree', [[3, 6], [5, 12], [39, 6], [41, 12], [2, 18], [41, 18]], { kind: 'oak' }).many('lamp', [[17, 15], [26, 15], [10, 22], [34, 22]]).many('bench', [[13, 14], [29, 14], [20, 22]]).many('flowers', [[10, 13], [12, 13], [30, 13], [32, 13]]).p('board', 16, 18).p('busstop', 25, 21).p('bay', 28, 23).p('bus', 28, 23, { text: 'CIVIC 5' }).p('statue', 27, 18).row('fence', 0, 16, 21).row('fence', 28, 43, 21); m.street({ y0: 23, y1: 28, west: 25, east: 27, limit: 5.4, cross: [] });
  m.s('desk', 21, 16).note(16, 18, 'HISTORY DAYS, Thursday to Sunday. "We keep the doors open so nobody can say they did not know."').note(27, 18, 'For the neighbours who formed a line and passed 1,964 folders out of a burning room, hand to hand. 1964.');
});
inn('ohch_w', '1964 Historical Wing', 28, 11, 'S', 'stone', { bgm: 'evening' }, (m) => { m.many('case', [[3, 3], [9, 3], [17, 3], [23, 3]]).many('shelf', [[0, 0], [25, 0]]).p('cabinet', 3, 0).p('cabinet', 24, 0).p('ltable', 5, 7).p('ltable', 18, 7).many('stool', [[5, 8], [8, 8], [18, 8], [21, 8]]).many('painting', [[5, -2], [11, -2], [20, -2]]).many('plaque', [[9, -2], [17, -2]]).many('window', [[8, -2], [14, -2], [23, -2]]).many('plant', [[0, 10], [27, 10]]).exit(13, 'ohch', 2).s('ledger', 14, 4).note(9, 3, 'Scorched at one corner: a duty roster, 1964. Every resident\'s name has been re-inked by a different hand.').note(17, 3, 'A child\'s mitten. The label says only: "passed along the line with folder 611."'); });


// ================================ EXPANSION DISTRICTS ================================
out('gh', 'Greenhill Cemetery', 44, 32, { base: 'a', fog: 0.2, bgm: 'hollow', amb: 'wind', gloom: 1 }, (m) => {
  m.f(19, 0, 6, 29, 'd').f(4, 12, 36, 2, 'd').f(28, 24, 12, 5, 'G').f(3, 26, 9, 3, 'f');
  m.b(5, 5, 10, 7, { rh: 2.4, wall: 'stone', col: '#8d8a99', roof: 'gable', rcol: '#4a4458', floors: 1, dark: 1, ivy: 1, sign: 'GREENHILL CHAPEL', sc: '#4a4560', doors: [{ x: 4, to: 'ghc', col: '#5a4a4a' }] });
  m.row('fence', 0, 17, 3).row('fence', 26, 43, 3).many('pillar', [[18, 3], [25, 3]]).p('maus', 35, 8).p('maus', 31, 8).p('statue', 21, 26);
  for (const y of [16, 19, 22]) for (const x of [4, 7, 10, 13, 16, 27, 30, 33, 36, 39]) if (y !== 22 || x > 20 || x < 5) m.p(y === 22 ? 'grave' : 'tomb', x, y);
  // The third row: five small stones, set closer together than the rest.
  const five = [['PILAR. A library book has been left here, wrapped in a bag against the rain. It is not due back.'], ['NICO. One brass token, and a second one, for the bus home.'], ['MARTEN VOSS, WHO CHEATED. A white bishop, lying on its side.'], ['TEODOR. A bus ticket, punched. Somebody has written “Captain” on it.'], ['AMA SERWAA OSEI, AND ONE. The heel of a loaf, still warm. There are no gulls.']], later = (s) => M(s) >= at(12), before = (s) => M(s) < at(12);
  five.forEach(([t], i) => { m.p('grave', 8 + i, 22).note(8 + i, 22, i === 1 ? 'UNKNOWN, FROM THE SEA. This one is shorter than the others.' : 'UNKNOWN, FROM THE SEA. 23 NOVEMBER 1991. The grass has been cut round it with scissors.', before).note(8 + i, 22, t, later); }); m.many('flowers', [[6, 23], [13, 23]], { if: later });
  m.many('urn', [[7, 17], [33, 17], [18, 15], [25, 15]]).many('lanternpost', [[18, 9], [25, 9], [18, 20], [25, 20]]).many('tree', [[2, 8], [41, 7], [2, 24], [42, 20], [15, 29], [29, 30]], { kind: 'bare' }).many('tree', [[41, 27], [8, 30], [36, 30]], { kind: 'dusk' }).many('bench', [[27, 14], [15, 14]]).many('hedge', [[16, 11], [27, 11]]).p('wheelbarrow', 38, 14).p('crate2', 41, 14).p('busstop', 26, 5).many('leaves', [[20, 8], [23, 17], [21, 22]], { kind: 'maple' });
  m.edge(19, 0, 6, 1, 'old', 'u').s('chapel', 9, 13).s('third', 10, 23).note(30, 19, 'A small stone with no name. Somebody has left a yellow button on it, and somebody else has kept it polished.').note(21, 26, 'An angel, put up by subscription in 1992. “In thanks that not one was lost.” It has its back to the third row.');
});
inn('ghc', 'Greenhill Chapel', 12, 9, 'D', 'stone', { bgm: 'chapelbell', dark: '#9a94b8' }, (m) => {
  m.p('altar', 5, 0).many('candles', [[3, 0], [8, 0], [0, 7], [11, 7]]).p('window', 1, -2).p('window', 10, -2).many('pew', [[1, 4], [8, 4], [1, 6], [8, 6]]).p('crib', 0, 1).exit(5, 'gh', 2).s('altar', 6, 1).note(0, 1, 'The visitors book. The same neat signature, every Saturday, for years. K. Osei. Under *Visiting*, he has always put a dash.');
});
out('gl', 'The Glasshouse', 34, 24, { base: 'g', bgm: 'petals', amb: 'wind' }, (m) => {
  m.f(3, 16, 31, 3, 'd').f(14, 14, 5, 3, 'd').f(2, 3, 7, 9, 'f').f(24, 3, 8, 9, 'G').f(4, 20, 26, 3, 'G');
  m.b(10, 4, 13, 11, { rh: 4, wall: 'glass', col: '#8fb7b2', roof: 'hip', rcol: '#7fa9a8', trim: '#e4efe8', floors: 1, win: 0, sign: 'GLASSHOUSE', sc: '#2f6a52', doors: [{ x: 6, to: 'gli', col: '#5f8a72' }] });
  m.many('planterbed', [[4, 14], [7, 14], [24, 14], [27, 14]]).many('fern', [[9, 13], [23, 13], [5, 19], [28, 19]]).many('tree', [[2, 2], [31, 2], [6, 6], [28, 6], [3, 21], [16, 22], [30, 21]], { kind: 'oak' }).many('lamp', [[12, 15], [20, 15]]).many('bench', [[8, 19], [22, 19]]).p('busstop', 30, 15).p('wheelbarrow', 25, 19).p('bush', 11, 20);
  m.edge(33, 16, 1, 3, 'riv', 'r').s('door', 16, 16);
});
inn('gli', 'Inside the Glasshouse', 18, 11, 'q', 'glass', { bgm: 'petals' }, (m) => {
  m.f(1, 1, 5, 8, 'G').f(12, 1, 5, 8, 'G').many('planterbed', [[1, 2], [4, 2], [12, 2], [15, 2], [1, 6], [4, 6], [12, 6], [15, 6]]).many('fern', [[2, 4], [5, 4], [13, 4], [16, 4], [7, 0], [10, 0], [0, 9], [17, 9]]).many('bigwin', [[2, -2], [8, -2], [14, -2]]).p('fountain', 7, 3).p('table', 0, 0, { v: 1 }).p('crate2', 16, 10).p('crates', 17, 10).exit(8, 'gl', 2).s('desk', 9, 7).note(16, 10, 'Crate 14. "Seed from the school greenhouse, 1991. No label. Do not throw away." Something in it has just begun to sprout.');
});
out('mu', 'Museum Square', 40, 26, { base: 'g', bgm: 'harbourlights' }, (m) => {
  m.f(2, 14, 38, 11, 's').f(9, 13, 4, 2, 's').f(27, 13, 4, 2, 's').f(3, 22, 6, 2, 'f').f(30, 22, 6, 2, 'f');
  m.b(3, 3, 16, 11, { rh: 3, wall: 'stone', col: '#c9c2b4', roof: 'hip', rcol: '#5b6470', floors: 2, dormer: 3, sign: 'HALDEN MUSEUM', sc: '#5a4a3a', doors: [{ x: 7, w: 2, to: 'mui', col: '#6a5a44' }] });
  m.b(23, 5, 12, 9, { rh: 2.2, wall: 'brick', col: '#a5644f', roof: 'gable', rcol: '#4a3a4a', floors: 2, chimney: 1, ivy: 1, sign: 'ARCHIVE ANNEX', sc: '#4a3f34', doors: [{ x: 5, to: 'arc' }] });
  m.p('fountain', 18, 17).many('lamp', [[5, 15], [15, 15], [22, 15], [35, 15], [10, 23], [28, 23]]).many('bench', [[14, 18], [24, 18], [14, 21], [24, 21]]).many('tree', [[1, 12], [21, 3], [37, 4], [37, 12], [12, 24], [26, 24]], { kind: 'oak' }).many('planter', [[8, 14], [13, 14], [27, 14], [30, 14]]).p('busstop', 32, 16).p('board', 6, 18).p('trash', 33, 19).edge(39, 16, 1, 6, 'stn', 'r').s('door', 11, 15).note(6, 18, 'HALDEN MUSEUM. Free entry. "Tea towels at the desk."');
});
inn('mui', 'Museum Gallery', 22, 12, 'T', 'archive', { bgm: 'evening' }, (m) => {
  m.f(9, 0, 4, 13, 'R').many('exhibit', [[1, 1], [5, 1], [15, 1], [19, 1], [1, 6], [19, 6]]).many('bust', [[8, 4], [13, 4], [8, 8], [13, 8]]).p('painting', 3, -2).p('painting', 10, -2).p('painting', 17, -2).many('case', [[5, 6], [15, 6], [5, 9], [15, 9]]).many('plant', [[0, 11], [21, 11]]).exit(10, 'mu', 2).s('east', 19, 3).note(19, 1, 'CASE 3. “THE COUNT, 1991. The bravest sheet of paper in Halden.” Two hundred and twelve names. The glass is worn where people have pointed at their grandmothers.').note(1, 1, 'CASE 1. A harbour lamp, 1702. The wick is still wet.').note(5, 6, 'A bus conductor\'s ticket punch. Every ticket it ever made has a tiny star-shaped hole.');
});
inn('bt', 'The Old Baths', 24, 14, 'q', 'clinic', { bgm: 'cellar', amb: 'water', dark: '#8fb0c4' }, (m) => {
  m.f(6, 3, 12, 7, 'w').many('locker3', [[0, -2], [1, -2], [2, -2], [3, -2], [20, -2], [21, -2], [22, -2], [23, -2]]).p('clock', 12, 0).many('window', [[6, -2], [9, -2], [14, -2], [17, -2]]).many('bench', [[1, 4], [1, 8], [21, 4], [21, 8]]).many('lanternpost', [[5, 2], [18, 2], [5, 10], [18, 10]]).p('barrel', 0, 11).p('crate2', 23, 11).p('sign', 4, 0, { text: 'DEEP' }).exit(11, 'old', 2).s('deep', 12, 2).note(4, 0, '"No running. No diving. MIND THE DRAIN." The last one has been painted over, and then painted again.');
});
out('bh', 'Beacon Hill', 34, 26, { base: 'g', bgm: 'harbourlights', amb: 'sea', fog: 0.22 }, (m) => {
  m.f(0, 0, 34, 4, 'w').f(0, 0, 4, 26, 'w').f(4, 4, 30, 1, 'n').f(9, 13, 25, 3, 'd').f(11, 12, 3, 2, 'd').f(20, 10, 4, 4, 'd').f(6, 18, 9, 6, 'G').f(20, 18, 11, 5, 'f');
  m.b(8, 6, 9, 7, { rh: 2.4, wall: 'plaster', col: '#e8e2d2', beam: '#5a4a4a', roof: 'gable', rcol: '#8a3f3a', floors: 1, chimney: 1, flowers: 1, sign: 'KEEPERS HOUSE', sc: '#3f5a7a', doors: [{ x: 4, to: 'bhi', col: '#3f5a7a' }] });
  m.p('lighthouse', 20, 7).row('rail', 5, 33, 5).many('tree', [[6, 12], [30, 10], [7, 24], [17, 24], [32, 21]], { kind: 'pine' }).many('rock', [[5, 9], [26, 7], [28, 16], [5, 20]]).many('bench', [[25, 11], [13, 17]]).p('telescope', 28, 7).many('lamp', [[18, 12], [27, 16]]).p('busstop', 30, 12).many('bush', [[10, 17], [24, 17]]).edge(33, 13, 1, 3, 'chpl', 'r').s('light', 22, 11).note(20, 7, 'HALDEN LIGHT. One white light, every twelve seconds, so that nobody could mistake it for a harbour lamp. It has been turned a little toward the town since 1991, and it is of no use to shipping like that.');
});
inn('bhi', 'Lamp Room', 12, 8, 'S', 'tech', { bgm: 'evening', dark: '#8a96b0' }, (m) => {
  m.p('lens', 5, 2).p('desk', 1, 1, { v: 1 }).p('chair', 1, 2).p('case', 8, 4).p('clock', 10, 0).p('shelf', 7, 0).p('bed', 0, 5, { col: '#6a7a8a' }).many('window', [[3, -2], [5, -2]]).exit(5, 'bh', 2).s('log', 2, 2).note(1, 1, 'THE LIGHT LOG. Every night the same line: "All clear. One light, not two." On 23 November 1991 there is a second line, gone over so hard the paper tore.');
});

// ================================ SECRET ROOMS (see gameplay/secrets.js for how they open) ================================
inn('r2m', 'Class 2-M', 14, 10, 'W', 'dark', { bgm: 'lullaby', dark: '#8a86b4' }, (m) => {
  m.p('blackboard', 4, -2, { text: 'WELCOME' }).p('tdesk', 5, 0).many('window', [[1, -2], [11, -2]]).p('clock', 13, 0, { frozen: 1 }); let k = 0; for (const y of [3, 5, 7]) for (const x of [2, 5, 8, 11]) m.p('desk87', x, y, { v: k++ % 3 }); m.p('desk87', 12, 9, { col: '#ffe39a' }).p('lanternf', 11, 9, { col: '#e8a83f' }).p('web', 0, -2).exit(1, 'h1').s('desk', 12, 8).note(12, 9, 'A desk that is much too small for this floor of the school. Somebody has got it ready. New pencils, a ruler, and a folded name card with nothing written on it. On the back of the card: “January”.').note(5, 0, 'A register, never used. One line has been ruled on the first page, in Principal Aldine\'s handwriting. No name. She has gone over the line so many times that it has cut through.');
});
inn('loft', 'The Ringer\'s Loft', 12, 8, 'D', 'wood', { bgm: 'thirteen', dark: '#b89a8a' }, (m) => {
  m.p('gong', 5, 1).many('candles', [[2, 0], [9, 0]]).p('shelf', 0, 0).p('shelf', 10, 0).p('bed', 0, 3, { col: '#8a5a4a' }).p('table', 9, 4, { v: 1 }).p('rug', 4, 4).p('chest', 11, 7, { if: shut('loot_loft') }).p('chest', 11, 7, { open: 1, if: sec('loot_loft') }).p('window', 6, -2).exit(4, 'lib').note(9, 4, 'The bell ringer\'s own book, 1911. "Forty boats out, forty back." You turn the pages. Every night for eleven years he has written a number, and he has never once written *and one*.');
});
inn('study', 'Blackwood Study', 12, 9, 'D', 'manor', { bgm: 'manor', dark: '#8a749a' }, (m) => {
  m.p('tdesk', 5, 2).many('shelf', [[0, 0], [2, 0], [8, 0], [10, 0]], { col: '#4a3038' }).many('candles', [[4, 0], [7, 0]]).p('painting', 5, -2).p('bust', 0, 5).p('bust', 11, 5).p('rug', 4, 5, { col: '#6a3a4a' }).p('chest', 0, 8, { if: shut('loot_study') }).p('chest', 0, 8, { open: 1, if: sec('loot_study') }).exit(5, 'mni', 2).s('desk', 5, 4).note(5, 2, 'Everything on the desk is square to the edge. There is one framed photograph, face down. It is of the harbour, before 1992. Somebody has scratched one of the houses out.');
});
// The same address as the gap in Fish Row, thirty-four years earlier. Entered and left only by the story.
inn('nl91', 'The Net Loft, Fish Row', 16, 9, 'D', 'wood', { bgm: 'lullaby', amb: 'sea', dark: '#c9a06a' }, (m) => {
  m.p('stove', 1, 0).many('window', [[4, -2], [9, -2], [13, -2]]).p('table', 7, 4, { v: 1 }).many('stool', [[7, 6], [9, 6]]).p('rug', 4, 7, { col: '#7a4a3a' }).many('sacks', [[0, 4], [14, 6]]).many('bench', [[0, 7], [13, 4]]).many('crate', [[5, 0], [15, 0]]).many('lanternf', [[13, 1], [4, 3]], { col: '#ffc46a' }).p('barrel', 15, 8);
  m.doors.push({ x: 10, y: 12, w: 1, h: 1, to: null, kind: 'door', side: 'd', msg: 'It is raining, and supper is nearly ready. There is no reason to go anywhere.' });
  m.s('stand', 8, 7).note(5, 0, 'A crate with a boy\'s boots under it and a girl\'s coat over it. Somebody has chalked a very straight line down the middle.');
});
inn('grot', 'Behind the Gate', 16, 9, 'S', 'stone', { bgm: 'harbourlights', amb: 'sea', dark: '#6a8ab4' }, (m) => {
  m.many('lanternf', [[1, 1], [14, 1]], { col: '#e8a83f' }).p('table', 10, 4, { v: 1 }).many('stool', [[9, 4], [12, 4], [10, 6], [11, 6], [5, 4]]).p('sacks', 2, 4).p('bench', 2, 6).p('chest', 14, 4, { if: shut('loot_grot') }).p('chest', 14, 4, { open: 1, if: sec('loot_grot') }).many('pipes', [[5, -2]]).exit(7, 'sew', 2).s('wall', 7, 1).note(10, 4, 'A chessboard. White is winning. White has cheated.').note(2, 4, 'Nets, folded into something like a bed. It is a small one.');
});
inn('tok', 'The Token Room', 13, 8, 'i', 'tech', { bgm: 'arcade2', dark: '#8a7ac4' }, (m) => {
  m.many('arcade', [[0, 0], [1, 0, { col: '#a03f5a' }], [2, 0, { col: '#3f8f6a' }], [10, 0, { col: '#c98f2f' }], [11, 0], [12, 0, { col: '#3f6fa0' }]]).p('scoreb', 5, -2).p('sofa', 0, 5, { col: '#4a3f86' }).p('vending', 12, 4, { col: '#6a3fa0' }).p('rug', 5, 3, { col: '#3f3a86' }).p('chest', 6, 0, { if: shut('loot_tok') }).p('chest', 6, 0, { open: 1, if: sec('loot_tok') }).exit(6, 'ksk');
});

// ================================ VIRTUAL GARDEN ================================
inn('sgar', 'Star Garden', 20, 12, 'i', 'dark', { bgm: 'lullaby', amb: 'night' }, (m) => {
  m.f(6, 3, 8, 6, 'B').p('rug', 6, 4, { col: '#3f3a86' });
  m.p('lanternf', 3, 2, { gi: 0, off: 1, col: '#8fd0ff' }).p('lanternf', 15, 2, { gi: 1, off: 1, col: '#ffd36b' }).p('lanternf', 9, 8, { gi: 2, off: 1, col: '#ff9ac0' });
  m.p('mirror', 15, 1, { open: 1 }).p('case', 2, 8).p('plant', 0, 0).p('plant', 19, 0);
  m.wd(10, 'lib', 'HOME', { col: '#6a5a9a' });
  m.note(9, 8, 'The middle flower burns coldest. Start anywhere; they only care that all three are lit.');
  m.note(15, 1, 'The glass door shows your own room, far away and the right way up. Step through to go back.');
});

// ================================ RUNTIME ================================
const built = {};
const inside = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h;
export const MAP_NAMES = {};

// Doorway Clearance Rule: a 2-tile apron in front of every door is kept free of solid props.
export function apron(d) {
  const r = [], dy = d.side === 'u' ? 1 : d.side === 'd' ? -1 : 0, dx = d.side === 'l' ? 1 : d.side === 'r' ? -1 : 0;
  for (let k = 1; k <= 2; k++) for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) r.push([d.x + i + dx * k, d.y + j + dy * k]);
  return r;
}
function finalize(m) {
  const block = new Set(); m.doors.filter((d) => !d.if).forEach((d) => apron(d).forEach(([x, y]) => block.add(`${x},${y}`)));
  m.props = m.props.filter((p) => {
    const d = PROPS[p.n]; if (d.wall || d.flat || d.free) return true;
    for (let i = 0; i < d.fw; i++) for (let j = 0; j < d.fh; j++) if (block.has(`${p.x + i},${p.y + j}`)) { m.audit.push(`${m.id}: removed ${p.n} at ${p.x},${p.y} (doorway apron)`); return false; }
    return true;
  });
  return m;
}
export function mapDef(id) { if (!built[id]) { built[id] = finalize(DEFS[id]()); MAP_NAMES[id] = built[id].name; } return built[id]; }

// Live instance for the current story state: conditional props applied, collision grid baked.
export function instance(def, s) {
  const { w, h, g } = def, solid = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (SOLID_G.has(g[y][x])) solid[y * w + x] = 1;
  const props = def.props.filter((p) => !p.o.if || p.o.if(s));
  def.blds.forEach((b) => { for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) if (inside(def, b.x + i, b.y + j)) solid[(b.y + j) * w + b.x + i] = 1; });
  props.forEach((p) => { const d = PROPS[p.n]; if (d.wall || d.flat || d.free) return; for (let j = 0; j < d.fh; j++) for (let i = 0; i < d.fw; i++) if (inside(def, p.x + i, p.y + j)) solid[(p.y + j) * w + p.x + i] = 1; });
  const doors = def.doors.filter((d) => !d.if || d.if(s));
  doors.forEach((d) => { for (let i = 0; i < d.w; i++) for (let j = 0; j < d.h; j++) solid[(d.y + j) * w + d.x + i] = d.to ? 0 : 1; });
  return { ...def, solid, props, doors, def };
}
// Tile and facing when arriving in map `to` from map `from`.
export function arrival(from, to) {
  const m = mapDef(to), d = m.doors.find((q) => q.to === from) || m.doors.find((q) => q.to);
  if (!d) return { x: m.w >> 1, y: m.h >> 1, dir: 'down' };
  const cx = d.side === 'u' || d.side === 'd' ? d.at ?? d.x + ((d.w - 1) >> 1) : d.x, cy = d.side === 'l' || d.side === 'r' ? d.at ?? d.y + ((d.h - 1) >> 1) : d.y;
  return { u: { x: cx, y: d.y + 1, dir: 'down' }, d: { x: cx, y: d.y - 1, dir: 'up' }, l: { x: d.x + 1, y: cy, dir: 'right' }, r: { x: d.x - 1, y: cy, dir: 'left' } }[d.side];
}
// First door to take on the shortest walking route (null when a map is reachable by bus only).
export function route(from, to, s) {
  if (from === to || !DEFS[from] || !DEFS[to]) return null; // generated Quiet Hour maps have no routes
  const prev = { [from]: null }, q = [from];
  while (q.length) {
    const id = q.shift();
    for (const d of mapDef(id).doors) {
      if (!d.to || d.to in prev || (d.if && !(s && d.if(s))) || (d.lock && s && d.lock(s))) continue;
      prev[d.to] = { id, d };
      if (d.to === to) { let e = prev[to]; while (e.id !== from) e = prev[e.id]; return e.d; }
      q.push(d.to);
    }
  }
  return null;
}
export { DEFS, MB, shuffle, SOLID_G };
