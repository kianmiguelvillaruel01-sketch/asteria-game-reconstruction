import { rng, shuffle, pick } from '../core/context.js';
import { AudioEngine as A } from '../core/audio_engine.js';
import { canvas } from '../world/art_core.js';
import { aim, sprite, blit, rect, label, sky, halo, sparkle } from './arcade_art.js';

const COLS = 19, ROWS = 15, TILE = 16, SIZE = ROWS * COLS;
const DIRS = { left: -1, right: 1, up: -COLS, down: COLS };
const steps = Object.values(DIRS), at = (x, y) => x + COLS * y;
const home = at(9, 7), nests = [at(1, 1), at(17, 13), at(17, 1), at(1, 13)];
const blooms = [at(3, 5), at(15, 9), at(11, 1), at(5, 13)];

function sprites() {
  const pearl = { w: '#fff9e9', a: '#ffa1c6', g: '#ffca54', b: '#a458ba', p: '#592d78' };
  const moth = [
    sprite(['....g.....g....', 'www..g...g..www', 'waaw..ggg..waaw', 'waaawgwgwgwaaaw', '.wgbawgggwabgw.', '.wwbabwgwbabww.', '..waapwgwpaaw..', '....bbwgwbb....', '..baabpgpbaab..', '..waap.g.paaw..', '...ww.....ww...'], pearl),
    sprite(['..wwg.....gww..', '..wawg...gwaw..', '...wawgggwaw...', '...wbgwgwgbw...', '...wagggggaw...', '....wwgggww....', '....wapgpaw....', '....babgbab....', '....wapgpaw....', '....ww.g.ww....', '.......p.......'], pearl),
  ];
  const owl = ['#ff8056', '#ab85ff', '#ff626d', '#98e15e', '#63d8de'].map((a) => sprite([
    '.a.........a.', '.aaa.....aaa.', '.aaaaaaaaaaa.', '.aawwwawwwaa.', 'aawppwawppwaa', 'aawppwgwppwaa', 'aawwwgggwwwaa', 'aaappagappaaa', 'aaapabbbapaaa', 'apaabbbbbaapa', '.pppaaaaappp.', '...gg...gg...',
  ], { a, w: '#fff6d9', p: '#2b163e', b: '#65335d', g: '#ffcf50' }));
  const flower = sprite(['...ppp...', '...pwp...', '.pppwppp.', 'ppwgggwpp', 'pwwgwgwwp', 'ppwgggwpp', '.pppwppp.', '...pwp...', '...ppp...'], { p: '#ff82c1', w: '#fff2d4', g: '#ffb353' });
  return { moth, owl, flower };
}

// Carve a spanning tree of the garden, then open loops at dead ends. All sparks are reachable.
function garden(level) {
  const random = rng(911 + level * 719), paths = new Uint8Array(SIZE);
  const inside = (i, d) => {
    const x = i % COLS + (d === 1 || d === -1 ? d * 2 : 0);
    const y = Math.floor(i / COLS) + (Math.abs(d) === COLS ? d * 2 / COLS : 0);
    return x > 0 && x < COLS - 1 && y > 0 && y < ROWS - 1;
  };
  const carve = (i) => {
    paths[i] = 1;
    for (const d of shuffle(steps.slice(), random)) {
      if (inside(i, d) && !paths[i + 2 * d]) { paths[i + d] = 1; carve(i + d * 2); }
    }
  };
  carve(home);
  for (let y = 1; y < ROWS; y += 2) for (let x = 1; x < COLS; x += 2) {
    const i = at(x, y), blocked = steps.filter((d) => inside(i, d) && !paths[i + d]);
    if (blocked.length && (steps.filter((d) => paths[i + d]).length < 2 || random() < .18)) {
      paths[i + blocked[Math.floor(random() * blocked.length)]] = 1;
    }
  }
  for (const d of steps) paths[home + d] = 1;
  return paths;
}

function drawGarden(paths, level) {
  const field = canvas(COLS * TILE, ROWS * TILE), c = field.getContext('2d');
  const colors = [['#1d4d56', '#357d77', '#78c399'], ['#442659', '#784784', '#e28fc1'], ['#203962', '#406798', '#6bc3d1']][(level - 1) % 3];
  const random = rng(910 + level);
  rect(c, 0, 0, field.width, field.height, '#191632');
  for (let i = 0; i < SIZE; i++) {
    const x = (i % COLS) * TILE, y = Math.floor(i / COLS) * TILE;
    if (paths[i]) {
      if (i % 2) rect(c, x, y, TILE, TILE, '#1e1939');
      continue;
    }
    rect(c, x, y, TILE, TILE, colors[0]);
    rect(c, x, y, TILE, paths[i + COLS] ? 11 : 15, colors[1]);
    for (let j = 0; j < 9; j++) {
      const X = x + random() * 13, Y = y + random() * 11;
      rect(c, X, Y, 3, 2, colors[random() > .78 ? 2 : 0]);
      if (random() < .045) { rect(c, X + 1, Y - 1, 2, 2, '#ffb0cd'); rect(c, X, Y, 2, 1, '#fff2b8'); }
    }
    if (paths[i - COLS]) rect(c, x, y, TILE, 2, colors[2]);
    if (paths[i + COLS]) rect(c, x, y + 14, TILE, 2, '#10152a');
    if (paths[i - 1]) rect(c, x, y, 1, 14, colors[2]);
    if (paths[i + 1]) rect(c, x + 14, y, 2, TILE, colors[0]);
  }
  return field;
}

function distances(g) {
  const start = g.moth.cell, dist = new Int16Array(SIZE).fill(-1), queue = [start];
  dist[start] = 0;
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    for (const d of steps) {
      const j = cell + d;
      if (g.paths[j] && dist[j] < 0) { dist[j] = dist[cell] + 1; queue.push(j); }
    }
  }
  g.dist = dist;
}

const flyer = (cell) => ({ cell, dir: 0, along: 0, x: cell % COLS, y: Math.floor(cell / COLS), rest: 0 });
function fly(f, amount, turn) {
  if (!f.along) f.dir = turn();
  if (!f.dir) return false;
  f.along += amount;
  const landed = f.along >= 1;
  if (landed) { f.cell += f.dir; f.along -= 1; f.dir = turn(); if (!f.dir) f.along = 0; }
  f.x = (f.cell % COLS) + (Math.abs(f.dir) === 1 ? f.dir * f.along : 0);
  f.y = Math.floor(f.cell / COLS) + (Math.abs(f.dir) === COLS ? f.dir * f.along / COLS : 0);
  return landed;
}

let art;
export const MothMaze = {
  n: 'Moth Maze', i: 'moth', pad: 1, swipe: 1, tall: [316, 270],
  help: 'Steer the moth with arrows, swipes or taps. Gather every spark in the hedge maze. Pink flowers give you a few seconds to chase off the owls!',
  init(g) {
    if (!art) art = sprites();
    g.paths = garden(g.level); g.field = drawGarden(g.paths, g.level); g.sparks = g.paths.slice();
    g.sparks[home] = 0; for (const cell of blooms) g.sparks[cell] = 2;
    g.left = g.sparks.filter(Boolean).length; this.reset(g);
  },
  reset(g) {
    g.moth = flyer(home); g.owls = nests.slice(0, Math.min(4, 1 + g.diff + Math.floor(g.level / 3))).map(flyer);
    g.want = 0; g.go = false; g.bloom = 0; g.safe = 1.2; distances(g);
  },
  act(g, a) {
    const d = DIRS[a], f = g.moth; if (!d) return;
    g.want = d;
    if (g.paths[f.cell + d]) g.go = true;
    if (f.along && f.dir === -d) { f.cell += f.dir; f.along = 1 - f.along; f.dir = d; g.want = 0; distances(g); }
  },
  tap(g, x, y) { this.act(g, aim(x - g.ox - (g.moth.x + .5) * TILE, y - 23 - g.moth.y * TILE)); },
  turn(g, owl, i) {
    const options = steps.filter((d) => g.paths[owl.cell + d]);
    const onward = options.filter((d) => d !== -owl.dir);
    if (!onward.length) return options[0];
    if (!g.bloom && Math.random() < .18 + .12 * i) return pick(onward);
    const sign = g.bloom ? -1 : 1;
    return onward.sort((a, b) => (g.dist[owl.cell + a] - g.dist[owl.cell + b]) * sign)[0];
  },
  tick(g, dt) {
    if (!g.go) return;
    g.bloom = Math.max(0, g.bloom - dt); g.safe -= dt;
    const f = g.moth, speed = Math.min(7, 5.7 + g.level * .12);
    const landed = fly(f, dt * speed, () => {
      if (g.want && g.paths[f.cell + g.want]) { const d = g.want; g.want = 0; return d; }
      return g.paths[f.cell + f.dir] ? f.dir : 0;
    });
    if (landed) {
      distances(g);
      const gem = g.sparks[f.cell];
      if (gem) {
        g.sparks[f.cell] = 0; g.left--; g.add(gem === 2 ? 40 : 10);
        if (gem === 2) { g.bloom = 6 - .5 * g.diff; A.sfx('light'); } else A.sfx('tick');
        if (!g.left) { g.add(250); g.up(); this.init(g); return; }
      }
    }
    for (let i = 0; i < g.owls.length; i++) {
      const owl = g.owls[i]; if ((owl.rest -= dt) > 0) continue;
      const rate = Math.min(speed * .9, 2.4 + g.diff * .55 + g.level * .18 + i * .1);
      fly(owl, dt * rate * (g.bloom ? .73 : 1), () => this.turn(g, owl, i));
      if (Math.hypot(owl.x - f.x, owl.y - f.y) > .74) continue;
      if (g.bloom) {
        g.owls[i] = { ...flyer(nests[i]), rest: 2.8 }; g.add(100); g.say('+100'); A.sfx('good');
      } else if (g.safe <= 0) {
        A.sfx('hit'); g.lose(); this.reset(g); return;
      }
    }
  },
  draw(g, c) {
    const compact = c.canvas.width / 2 === this.tall[0], w = c.canvas.width / 2, ox = (w - COLS * TILE) / 2;
    g.ox = ox;
    const X = (x) => ox + 8 + x * TILE, Y = (y) => 23 + y * TILE;
    sky(c, '#0c1430', '#412555');
    for (let i = 0; i < 48; i++) sparkle(c, (i * 137) % w, (i * 47) % 270, Math.sin(i + g.t * 2) > .85 ? 1 : 0, '#b497df');
    rect(c, ox - 2, 13, COLS * TILE + 4, ROWS * TILE + 4, '#ceae72');
    c.drawImage(g.field, ox, 15);
    for (let i = 0; i < SIZE; i++) {
      if (!g.sparks[i]) continue;
      const x = X(i % COLS), y = Y(Math.floor(i / COLS));
      if (g.sparks[i] === 2) { halo(c, x, y, 13, '#ff9abd'); blit(c, art.flower, x, y + Math.sin(g.t * 5)); }
      else sparkle(c, x, y, Math.sin(g.t * 3 + i) > .94 ? 2 : 1, '#ffce72');
    }
    g.owls.forEach((owl, i) => {
      if (owl.rest > 0) return;
      const x = X(owl.x), y = Y(owl.y) + Math.sin(g.t * 6 + i);
      blit(c, art.owl[g.bloom ? 4 : i], x, y);
    });
    const f = g.moth, x = X(f.x), y = Y(f.y);
    halo(c, x, y, g.bloom ? 26 : 14, g.bloom ? '#ffc2f8' : '#ffbb69'); blit(c, art.moth[Math.floor(g.t * 8) % 2], x, y);
    const power = g.bloom ? `Bloom ${g.bloom.toFixed(1)}s` : 'Pink blooms';
    if (compact) { label(c, `Sparks: ${g.left}`, 60, 3); label(c, power, 249, 3, '#ffb3d4'); }
    else {
      blit(c, art.moth[0], 43, 63, 2); label(c, 'SPARKS', 43, 85); label(c, String(g.left), 43, 103, '#ffd773', 2);
      blit(c, art.flower, 437, 63, 2); label(c, power, 437, 85, '#ffb3d4');
      if (g.bloom) rect(c, 406, 104, Math.round(g.bloom * 11), 3, '#f49cc9');
    }
    if (!g.go) label(c, 'Move to start', w / 2, 259, '#ffda8b');
  },
};