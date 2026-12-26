import { G, clamp, ri, pick } from '../core/context.js';
import { Input } from '../core/input_controller.js';
import { SaveManager } from '../core/save_manager.js';
import { AudioEngine as A } from '../core/audio_engine.js';
import { normLook, drawSheet, dropSheet, sheetFor } from '../world/art_characters.js';
import { vehicle, KIND, PAINT } from '../world/art_vehicles.js';
import { aim, sprite, blit, rect, label, sky, halo, sparkle } from './arcade_art.js';

const DIR = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let ship, rocks;

function spaceSprites() {
  ship = sprite([
    '........w........', '.......www.......', '.......wcw.......', '......wwcww......',
    '..g...wcccw...g..', '..w..wwbbbww..w..', '..w.wcbbbbbcw.w..',
    '.wwwccbcwcbccwww.', '.wggwwbbbbbwwggw.', 'wwwbddwwwwwddbwww', 'wbdd.bcgggcb.ddbw', 'b...gbbdddbbg...b', '.....dd...dd.....',
  ], { w: '#fff4db', c: '#71f1ff', b: '#5174c8', d: '#32295f', g: '#ffaf48' });
  const rock = ['...aaaaaa....', '..abbbbbba...', '.abbccbbbaa..', '.abccbbdddda.', 'abbcbbdabbbaa', 'abbbbbdbbbbaa', 'aabdbbbbccbaa', '.abddbbbabba.', '..aabbdabba..', '...aabbbba...', '.....aaa.....'];
  rocks = [
    sprite(rock, { a: '#dc4859', b: '#fc9551', c: '#ffe09a', d: '#ab3854' }),
    sprite(rock, { a: '#8142af', b: '#c078e6', c: '#ffcee2', d: '#582c94' }),
    sprite(rock, { a: '#238bac', b: '#47dce5', c: '#ffffff', d: '#3466ac' }),
  ];
}

function burst(g, x, y, color) {
  for (let i = 0; i < 13; i++) g.bits.push({ x, y, color, dx: ri(-65, 65), dy: ri(-65, 65), life: ri(16, 43) / 100 });
}

// Test the whole relative path so a bolt cannot skip a comet at low frame rates.
function shotHit(shot, rock, dt) {
  const x = shot.x - rock.x, y = shot.y - rock.y;
  const dx = shot.vx - rock.vx, dy = -294 - rock.vy;
  const back = clamp((x * dx + y * dy) / (dx * dx + dy * dy), 0, dt);
  return Math.hypot(x - dx * back, y - dy * back) <= rock.radius + 3;
}

export const CometGuard = {
  n: 'Comet Guard', i: 'comet',
  help: 'Fly with the arrows or drag your ship. Cannons fire automatically. Clear each wave and catch the cyan crystals for triple shots. Missed comets circle back!',
  init(g) {
    if (!ship) spaceSprites();
    g.ship = { x: 240, y: 206 }; g.target = null; g.safe = 1; g.triple = 0; g.bits = []; g.cool = 0;
    this.wave(g);
  },
  wave(g) {
    g.rocks = []; g.shots = []; g.crystals = []; g.spawn = .3;
    g.left = g.quota = 8 + g.diff * 2 + Math.min(16, g.level * 2); g.sent = 0;
  },
  tap(g, x, y) { g.target = { x, y }; },
  act(g, a) {
    if (!DIR[a]) return;
    const [dx, dy] = DIR[a]; g.target = { x: g.ship.x + dx * 24, y: g.ship.y + dy * 24 };
  },
  send(g) {
    const type = g.sent % 5 === 3 ? 2 : g.sent % 3 === 1 ? 1 : 0;
    const size = type === 1 ? 2 : 1;
    g.rocks.push({ x: ri(28, 452), y: -12, vx: ri(-22, 22), vy: 43 + Math.min(70, g.level * 4) + g.diff * 11 + ri(-12, 10),
      type, size, radius: 5.5 * size, hits: size, blink: 0 });
    g.sent++; g.spawn = Math.max(.36, 1 - g.diff * .08 - g.level * .043);
  },
  tick(g, dt) {
    const p = g.ship; g.safe -= dt; g.triple -= dt; g.cool -= dt;
    if (g.ptr) g.target = { x: g.ptr.x, y: g.ptr.y - 12 };
    const dx = Number(Input.down('right')) - Number(Input.down('left'));
    const dy = Number(Input.down('down')) - Number(Input.down('up'));
    if (dx || dy) { p.x += dx * 246 * dt; p.y += dy * 204 * dt; g.target = null; }
    if (g.target) {
      const k = Math.min(1, (380 * dt) / (distance(p, g.target) || 1));
      p.x += (g.target.x - p.x) * k; p.y += (g.target.y - p.y) * k;
    }
    p.x = clamp(p.x, 13, 467); p.y = clamp(p.y, 82, 244);
    if (g.cool <= 0) {
      for (const vx of g.triple > 0 ? [-52, 0, 52] : [0]) g.shots.push({ x: p.x, y: p.y - 9, vx });
      g.cool += .145;
    }
    if (g.sent < g.quota && (g.spawn -= dt) <= 0) this.send(g);
    for (const s of g.shots) { s.y -= 294 * dt; s.x += s.vx * dt; }
    for (const r of g.rocks) {
      r.blink -= dt; r.y += r.vy * dt; r.x += r.vx * dt;
      if ((r.x <= 18 && r.vx < 0) || (r.x >= 462 && r.vx > 0)) r.vx *= -1;
      if (r.y > 283) { r.y = -15; r.x = ri(20, 460); r.vx = clamp((p.x - r.x) / 3, -46, 46); }
      for (const s of g.shots) {
        if (s.used || !shotHit(s, r, dt)) continue;
        s.used = true; r.hits--; r.blink = .08; A.sfx('pop');
        if (r.hits < 1) {
          burst(g, r.x, r.y, ['#ffb055', '#e382fa', '#55edff'][r.type]);
          g.left--; g.add(r.size * 25);
          if (r.type === 2) g.crystals.push({ x: r.x, y: r.y });
          break;
        }
      }
      if (r.hits && g.safe <= 0 && distance(r, p) < r.radius + 7) {
        burst(g, p.x, p.y, '#ffeece'); g.lose(); A.sfx('hit'); g.safe = 1.8; g.triple = 0; r.y = -16;
        if (g.done) return;
      }
    }
    for (const q of g.crystals) {
      q.y += 80 * dt;
      if (distance(q, p) < 18) { g.triple = 6; q.y = 290; A.sfx('light'); g.say('Triple shot!'); }
    }
    for (const b of g.bits) { b.x += b.dx * dt; b.y += b.dy * dt; b.life -= dt; }
    g.rocks = g.rocks.filter((r) => r.hits > 0); g.shots = g.shots.filter((s) => !s.used && s.y > -6);
    g.crystals = g.crystals.filter((q) => q.y < 275); g.bits = g.bits.filter((b) => b.life > 0);
    if (g.left === 0) { g.add(200); g.up(); this.wave(g); }
  },
  draw(g, c) {
    sky(c, '#0e1031', '#633565');
    halo(c, 384, 91, 126, 'rgba(168,113,255,.35)');
    c.beginPath(); c.arc(384, 91, 50, 0, 7); c.fillStyle = '#735caa'; c.fill();
    c.beginPath(); c.arc(396, 84, 48, 0, 7); c.fillStyle = '#523b83'; c.fill();
    c.beginPath(); c.ellipse(384, 91, 79, 11, -.34, 0, 7); c.lineWidth = 3; c.strokeStyle = '#bc85b0'; c.stroke();
    for (let i = 0; i < 103; i++) {
      const x = (i * 197) % 480, y = (i * 51 + g.t * (12 + i % 6 * 10)) % 270;
      if (i % 15 === 0) sparkle(c, x, y, 2, '#b99be9'); else rect(c, x, y, 1, 1 + i % 2, i % 3 ? '#dacbf2' : '#8f76bd');
    }
    for (const s of g.shots) { rect(c, s.x - 1, s.y - 3, 3, 7, '#20b9ff'); rect(c, s.x, s.y - 3, 1, 6, '#fffec8'); }
    for (const r of g.rocks) {
      halo(c, r.x, r.y, 17 * r.size, ['#e25558', '#9648cf', '#34bfe1'][r.type]);
      for (let i = 1; i <= 5; i++) {
        const q = (i + g.t * 9) % 5;
        rect(c, r.x + Math.sin(i * 9) * r.radius * .6 - q * r.vx * .035, r.y - r.radius - 3 * q, 2, 5, ['#ffb557', '#df95ee', '#6bf8ff'][r.type]);
      }
      blit(c, rocks[r.type], r.x, r.y, r.size);
      if (r.blink > 0) sparkle(c, r.x, r.y, 8, '#ffffff');
    }
    for (const q of g.crystals) { halo(c, q.x, q.y, 15, '#3df4ff'); sparkle(c, q.x, q.y, 6, '#7dffff'); rect(c, q.x - 2, q.y - 2, 5, 5, '#d8ffff'); }
    for (const b of g.bits) rect(c, b.x, b.y, 2, 2, b.color);
    const p = g.ship;
    if (g.safe <= 0 || Math.floor(g.t * 10) % 3) {
      halo(c, p.x, p.y + 10, 24, '#6fc1ff');
      for (const dx of [-4, 4]) rect(c, p.x + dx - 1, p.y + 6, 3, Math.floor(6 + 3 * Math.sin(g.t * 40)), '#ffbc71');
      blit(c, ship, p.x, p.y, 1.5);
    }
    label(c, `Comets: ${g.left}`, 45, 9);
    if (g.triple > 0) label(c, `Triple: ${g.triple.toFixed(1)}s`, 431, 9, '#9ff7fd');
  },
};

const safeRows = [0, 4, 7, 10];
const rowY = (row) => 15 + row * 24;
const colX = (col) => 240 + col * 24;
const advance = (x, target, d) => x + clamp(target - x, -d, d);

export const StreetDash = {
  n: 'Street Dash', i: 'crossing', rep: 1, pad: 1, swipe: 1, tall: [314, 270],
  help: 'Reach the gold school gate before the bell. Step with arrows, taps or swipes. Confirm moves forward. Rest on the green islands and watch both ways!',
  init(g) {
    const save = G.s || (SaveManager.latest() || [])[1];
    dropSheet('street-runner'); g.runner = sheetFor('street-runner', normLook((save && save.look) || {}));
    this.street(g);
  },
  street(g) {
    g.lanes = []; g.bestRow = 10;
    for (let row = 1; row < 10; row++) {
      if (safeRows.includes(row)) continue;
      const dir = (row + g.level) % 2 === 0 ? 1 : -1;
      const cycle = 152 - 9 * g.diff - Math.min(g.level * 2, 21) + ri(-9, 15);
      const kind = row === 3 ? 'bus' : pick(['taxi', 'van', 'hatch', 'pickup', 'sedan', 'scooter']);
      const col = kind === 'bus' ? '#d9694f' : kind === 'taxi' ? '#ffc74d' : kind === 'van' ? '#fff2da' : pick(PAINT);
      const images = [0, 1].map((f) => vehicle(kind, col, dir, f, row + 12, false));
      const speed = 24 + ri(0, 24) + 10 * g.diff + Math.min(g.level * 4, 56);
      const scale = kind === 'bus' ? .365 : .42;
      g.lanes.push({ y: rowY(row), cycle, offset: ri(0, cycle), travel: 0, dir, speed, images, w: Math.round(KIND[kind].len * scale), h: Math.round(KIND[kind].h * scale) });
    }
    this.reset(g);
  },
  reset(g) {
    g.row = 10; g.col = 0; g.x = colX(0); g.y = rowY(10); g.d = 'up'; g.pending = null;
    g.timer = 38 - g.diff * 4 - Math.min(8, g.level); g.go = false;
  },
  tap(g, x, y) { this.act(g, aim(x + g.crop - g.x, y - g.y)); },
  act(g, a) {
    const dir = a === 'a' ? 'up' : a;
    if (!DIR[dir]) return;
    if (g.x !== colX(g.col) || g.y !== rowY(g.row)) { g.pending = dir; return; }
    const [dx, dy] = DIR[dir]; g.d = dir;
    g.col = clamp(g.col + dx, -5, 5); g.row = clamp(g.row + dy, 0, 10); g.go = true;
    A.sfx('step');
  },
  tick(g, dt) {
    if (g.go) g.timer -= dt;
    g.x = advance(g.x, colX(g.col), 228 * dt); g.y = advance(g.y, rowY(g.row), 228 * dt);
    let hit = false;
    for (const l of g.lanes) {
      l.travel += dt * l.speed;
      l.offset = (l.offset + l.dir * dt * l.speed + l.cycle) % l.cycle;
      const dx = Math.abs(g.x - l.offset) % l.cycle;
      if (Math.abs(g.y - l.y) < 9 && Math.min(dx, l.cycle - dx) < l.w / 2 + 4) hit = true;
    }
    if (hit || g.timer <= 0) { A.sfx(hit ? 'horn' : 'bell'); g.lose(); this.reset(g); return; }
    if (g.x !== colX(g.col) || g.y !== rowY(g.row)) return;
    if (g.row < g.bestRow) { g.bestRow = g.row; g.add(10); }
    if (!g.row && !g.col) { g.add(100 + Math.floor(g.timer * 4)); g.up(); this.street(g); return; }
    if (g.pending) { const d = g.pending; g.pending = null; this.act(g, d); }
  },
  draw(g, c) {
    g.crop = (480 - c.canvas.width / 2) / 2;
    c.save(); c.translate(-g.crop, 0);
    rect(c, 0, 0, 480, 270, '#374058');
    for (const l of g.lanes) {
      rect(c, 0, l.y - 12, 480, 24, l.dir > 0 ? '#444a68' : '#373c57');
      for (let x = 0; x < 480; x += 27) rect(c, x, l.y + 11, 15, 1, '#e4d9b8');
    }
    for (const row of safeRows) {
      const y = rowY(row);
      rect(c, 0, y - 12, 480, 24, '#4d9169'); rect(c, 0, y - 12, 480, 3, '#8bc075');
      rect(c, 0, y + 8, 480, 4, '#d0ba9c'); rect(c, 0, y + 11, 480, 2, '#665c71');
      for (let i = 0; i < 40; i++) {
        const x = i * 12; rect(c, x + 2, y + (i * 3 % 9) - 6, 4, 2, '#68ac6d');
        if (i % 4 === 1) sparkle(c, x, y + 1, 1, '#ffdb74');
        if (i % 2 === 0) rect(c, x - 12, y + 8, 1, 3, '#817880');
      }
    }
    for (const l of g.lanes) {
      const frame = l.images[Math.floor(l.travel / 3) % 2];
      for (let x = l.offset - l.cycle; x < 480 + l.w; x += l.cycle) {
        rect(c, x - l.w / 2, l.y + 4, l.w, 6, '#25283d');
        c.drawImage(frame, Math.round(x - l.w / 2), l.y + 10 - l.h, l.w, l.h);
      }
    }
    for (const x of [220, 256]) {
      rect(c, x, 2, 5, 21, '#8b4e3b'); rect(c, x, 2, 3, 20, '#ffc363'); rect(c, x - 1, 1, 7, 5, '#fff3af');
    }
    halo(c, 240, 12, 23, '#fff297'); sparkle(c, 240, 12, Math.floor(6 + 2 * Math.sin(g.t * 5)), '#ffffba');
    label(c, 'GATE', 194, 10); label(c, `${Math.ceil(g.timer)} s`, 287, 10, g.timer < 6 ? '#ffb0a1' : '#fffbd4');
    const moving = g.x !== colX(g.col) || g.y !== rowY(g.row);
    rect(c, g.x - 7, g.y + 7, 14, 3, '#262340'); c.translate(Math.round(g.x), Math.round(g.y + 9)); c.scale(.56, .56);
    drawSheet(c, g.runner, g.d, moving ? 1 + (Math.floor(g.t * 16) % 4) : 0, -16, -48);
    c.restore();
  },
};