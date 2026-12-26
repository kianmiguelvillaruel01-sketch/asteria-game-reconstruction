import { clamp } from '../core/context.js';
import { AudioEngine as A } from '../core/audio_engine.js';
import { UI, el } from '../ui/ui_kit.js';
import { chessPiece } from '../world/chess_art.js';
import { pixText, textW } from '../world/art_core.js';

const PROMOTIONS = { Q: 'Queen', R: 'Rook', B: 'Bishop', N: 'Knight' };
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const STRAIGHT = Object.values(DIR), DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const KING = STRAIGHT.concat(DIAGONAL);
const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const square = (s) => 'abcdefgh'[s % 8] + (8 - (s >> 3));
const inside = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8;
const rights = (cast, m) => {
  const next = { ...cast };
  for (const [s, keys] of [[60, 'KQ'], [63, 'K'], [56, 'Q'], [4, 'kq'], [7, 'k'], [0, 'q']]) {
    if (m.f === s || m.t === s) for (const k of keys) next[k] = 0;
  }
  return next;
};

export const Chess = {
  n: 'Chess', i: 'chess', rep: 1, tall: [288, 343], practiceLabel: 'Practice promotion',
  help: 'Play White. Tap a piece and its destination, or use arrows and Confirm. At the last rank, choose a queen, rook, bishop or knight.',
  init(g) { g.lives = 1; this.fresh(g); },
  fresh(g) {
    g.b = [...'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'];
    g.w = true; g.cast = { K: 1, Q: 1, k: 1, q: 1 }; g.ep = -1;
    g.sel = -1; g.cx = 4; g.cy = 6; g.last = null; g.promoting = false;
    g.note = 'Your move'; g.wait = g.half = g.fin = 0;
  },
  practice(g) {
    // A legal endgame with both a capture and a straight promotion available immediately.
    g.practice = true; g.b.fill('.'); g.b[0] = 'r'; g.b[6] = 'k'; g.b[9] = 'P'; g.b[15] = 'p'; g.b[60] = 'K';
    g.cast = {}; g.sel = 9; g.cx = 1; g.cy = 0; g.note = 'Promote b7';
  },
  white: (p) => p !== '.' && p < 'a',
  atk(b, s, byW) {
    const x = s % 8, y = s >> 3;
    const at = (X, Y) => inside(X, Y) ? b[Y * 8 + X] : '';
    const is = (p, k) => p === (byW ? k.toUpperCase() : k);
    const f = byW ? 1 : -1;
    if (is(at(x - 1, y + f), 'p') || is(at(x + 1, y + f), 'p')) return true;
    for (const [dx, dy] of KNIGHT) if (is(at(x + dx, y + dy), 'n')) return true;
    for (const [dx, dy] of KING) {
      if (is(at(x + dx, y + dy), 'k')) return true;
      for (let i = 1; i < 8; i++) {
        const p = at(x + dx * i, y + dy * i);
        if (p === '.') continue;
        if (is(p, 'q') || is(p, dx && dy ? 'b' : 'r')) return true;
        break;
      }
    }
    return false;
  },
  check(b, w) { return this.atk(b, b.indexOf(w ? 'K' : 'k'), !w); },
  moves(g, w, b = g.b, ep = g.ep, cast = g.cast) {
    const out = [], mine = (p) => p !== '.' && this.white(p) === w;
    const add = (f, t, extra) => {
      if (!b[t] || mine(b[t]) || b[t].toLowerCase() === 'k') return;
      const m = { f, t, ...extra };
      if (this.check(this.play(b, m), w)) return;
      // All four choices occupy the same square for king safety, but have distinct checks and replies.
      if (b[f].toLowerCase() === 'p' && (t < 8 || t > 55)) {
        for (const promotion of Object.keys(PROMOTIONS)) out.push({ ...m, promotion });
      } else out.push(m);
    };
    for (let f = 0; f < 64; f++) {
      if (!mine(b[f])) continue;
      const x = f % 8, y = f >> 3, k = b[f].toLowerCase();
      if (k === 'p') {
        const step = w ? -8 : 8, t = f + step;
        if (b[t] === '.') {
          add(f, t);
          if (y === (w ? 6 : 1) && b[t + step] === '.') add(f, t + step, { dbl: true });
        }
        for (const side of [-1, 1]) {
          if (x + side < 0 || x + side > 7) continue;
          const target = t + side;
          if (b[target] !== '.') add(f, target);
          else if (target === ep && b[target - step] === (w ? 'p' : 'P')) add(f, target, { ep: true });
        }
        continue;
      }
      const dirs = k === 'b' ? DIAGONAL : k === 'r' ? STRAIGHT : k === 'n' ? KNIGHT : KING;
      for (const [dx, dy] of dirs) {
        for (let i = 1; i < 8; i++) {
          const X = x + dx * i, Y = y + dy * i;
          if (!inside(X, Y)) break;
          const t = Y * 8 + X; add(f, t);
          if (k === 'k' || k === 'n' || b[t] !== '.') break;
        }
      }
      if (k !== 'k' || f !== (w ? 60 : 4) || this.check(b, w)) continue;
      for (const d of [-1, 1]) {
        const side = d === 1 ? 'k' : 'q', rook = f + (d === 1 ? 3 : -4);
        if (!cast[w ? side.toUpperCase() : side] || b[rook] !== (w ? 'R' : 'r')) continue;
        if (b[f + d] !== '.' || b[f + 2 * d] !== '.' || (d < 0 && b[f - 3] !== '.')) continue;
        if (!this.atk(b, f + d, !w)) add(f, f + 2 * d, { cs: true });
      }
    }
    return out;
  },
  play(b, m) {
    const n = b.slice(), p = n[m.f]; n[m.f] = '.';
    n[m.t] = m.promotion ? (this.white(p) ? m.promotion : m.promotion.toLowerCase()) : p;
    if (m.ep) n[m.t + (this.white(p) ? 8 : -8)] = '.';
    if (m.cs) {
      const [a, z] = m.t > m.f ? [m.f + 3, m.f + 1] : [m.f - 4, m.f - 1];
      n[z] = n[a]; n[a] = '.';
    }
    return n;
  },
  V: { p: 1, n: 3, b: 3.2, r: 5, q: 9, k: 0, '.': 0 },
  val(b) {
    let v = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (p === '.') continue;
      const k = p.toLowerCase(), x = i % 8, y = i >> 3;
      const value = this.V[k] + (3.5 - Math.abs(x - 3.5)) * .04 + (k !== 'k' ? (3.5 - Math.abs(y - 3.5)) * .05 : 0);
      v += this.white(p) ? -value : value;
    }
    return v;
  },
  ai(g) {
    const moves = this.moves(g, false), lv = g.diff + (g.level > 2 ? 1 : 0);
    const scores = moves.map((m) => {
      const n = this.play(g.b, m), cap = this.V[g.b[m.t].toLowerCase()];
      if (lv <= 1) return cap * .7 + Math.random() * 3 + (m.promotion ? 5 : 0);
      const v = this.val(n) + (this.check(n, true) ? .3 : 0);
      if (lv === 2) return v + (this.atk(n, m.t, true) ? -this.V[n[m.t].toLowerCase()] * .7 : 0) + Math.random() * .5;
      const replies = this.moves(g, true, n, m.dbl ? (m.f + m.t) / 2 : -1, rights(g.cast, m));
      if (!replies.length) return this.check(n, true) ? 999 : -5;
      let worst = Infinity;
      for (const reply of replies) worst = Math.min(worst, this.val(this.play(n, reply)));
      return worst + Math.random() * .12;
    });
    return moves[scores.indexOf(Math.max(...scores))];
  },
  apply(g, m) {
    const p = g.b[m.f], t = g.b[m.t], captured = t !== '.' || m.ep;
    if (captured && g.w && !g.practice) g.add(Math.round(this.V[m.ep ? 'p' : t.toLowerCase()] * 20));
    A.sfx(m.promotion ? 'good' : captured ? 'hit' : 'click');
    g.half = captured || p.toLowerCase() === 'p' ? 0 : g.half + 1;
    g.b = this.play(g.b, m); g.ep = m.dbl ? (m.f + m.t) / 2 : -1; g.cast = rights(g.cast, m);
    g.last = m; g.w = !g.w; g.sel = -1;
    const legal = this.moves(g, g.w), check = this.check(g.b, g.w);
    if (!legal.length || g.half >= 100) {
      const mate = !legal.length && check;
      g.note = mate ? (g.w ? 'Checkmate' : 'You win!') : !legal.length ? 'Stalemate' : 'Draw';
      if (!g.practice && !(mate && g.w)) g.add(mate ? 400 : 100);
      g.fin = g.practice || (mate && g.w) ? 1 : 2; g.wait = 1.8;
    } else {
      g.note = check ? 'Check!' : g.w ? 'Your move' : 'Thinking...';
      g.wait = g.w ? 0 : m.promotion ? 1.15 : .45;
    }
  },
  promote(g, choices) {
    const n = el(`<div class="scene dimmed"><div class="win panel promotion" role="dialog" aria-label="Promote pawn">
      <h2>Promote pawn</h2><p>Choose a piece for <b>${square(choices[0].t)}</b>.</p>
      <div class="pieces">${choices.map((m) => `<button class="sel" data-promote="${m.promotion}"><canvas width="24" height="29"></canvas>${PROMOTIONS[m.promotion]}</button>`).join('')}</div>
      <button class="sel btn small cancel" data-sfx="cancel">Cancel</button>
    </div></div>`);
    // Do not commit a capture, score, or start the AI until a piece is confirmed.
    g.promoting = true;
    const modal = UI.open({ el: n, name: 'promotion', cover: true, onClose: () => { g.promoting = false; } });
    n.querySelectorAll('[data-promote]').forEach((b, i) => {
      b.querySelector('canvas').getContext('2d').drawImage(chessPiece(choices[i].promotion), 0, 0);
      b.onclick = () => { if (g.promoting) { UI.close(modal); this.apply(g, choices[i]); } };
    });
    n.querySelector('.cancel').onclick = () => UI.close(modal);
  },
  pickSq(g) {
    if (!g.w || g.fin || g.promoting) return;
    const s = g.cy * 8 + g.cx;
    if (g.sel >= 0) {
      const choices = this.moves(g, true).filter((m) => m.f === g.sel && m.t === s);
      if (choices.length > 1) return this.promote(g, choices);
      if (choices.length) return this.apply(g, choices[0]);
    }
    g.sel = this.white(g.b[s]) && s !== g.sel ? s : -1; A.sfx('cursor');
  },
  act(g, a) {
    const d = DIR[a];
    if (d) { g.cx = clamp(g.cx + d[0], 0, 7); g.cy = clamp(g.cy + d[1], 0, 7); A.sfx('cursor'); }
    else if (a === 'a') this.pickSq(g);
  },
  tap(g, x, y) {
    const X = Math.floor((x - 20) / 31), Y = Math.floor((y - 11) / 31);
    if (inside(X, Y)) { g.cx = X; g.cy = Y; this.pickSq(g); }
  },
  back(g) { if (g.sel < 0) return false; g.sel = -1; return true; },
  tick(g, dt) {
    if (g.promoting || g.wait <= 0 || (g.wait -= dt) > 0) return;
    if (g.fin === 1) return g.end();
    if (g.fin === 2) { g.up(); return this.fresh(g); }
    if (!g.w) { const m = this.ai(g); if (m) this.apply(g, m); }
  },
  draw(g, c) {
    const tall = c.canvas.width === this.tall[0] * 2;
    const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const text = (s, x, y, col = '#f9ead1', k = 1) => pixText(c, s, Math.round(x - textW(s, k) / 2), y, col, k);
    box(0, 0, 480, 345, '#181735'); box(16, 7, 256, 256, '#b78150'); box(17, 8, 254, 254, '#64442e');
    const targets = g.sel >= 0 ? new Set(this.moves(g, true).filter((m) => m.f === g.sel).map((m) => m.t)) : null;
    for (let i = 0; i < 64; i++) {
      const x = 20 + (i % 8) * 31, y = 11 + (i >> 3) * 31;
      box(x, y, 31, 31, (i + (i >> 3)) % 2 ? '#ac7650' : '#ecd9b4');
      if (g.last && (i === g.last.f || i === g.last.t)) box(x, y, 31, 31, '#f2c66a');
      if (i === g.sel) box(x, y, 31, 31, '#78c6a4');
      if (g.b[i] !== '.') c.drawImage(chessPiece(g.b[i]), x + 3.5, y + 1);
      if (targets && targets.has(i)) {
        c.fillStyle = c.strokeStyle = '#298863'; c.lineWidth = 2; c.beginPath();
        if (g.b[i] === '.') { c.arc(x + 15.5, y + 15.5, 4, 0, 7); c.fill(); }
        else { c.arc(x + 15.5, y + 15.5, 14.3, 0, 7); c.stroke(); }
      }
      if (i < 8) { text(String(8 - i), 8, 23 + 31 * i, '#d6b48a'); text('abcdefgh'[i], 35 + 31 * i, 263, '#d6b48a'); }
    }
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(21 + g.cx * 31, 12 + g.cy * 31, 29, 29);
    const difficulty = ['Easy', 'Normal', 'Hard'][Math.min(2, g.diff - 1 + (g.level > 2 ? 1 : 0))];
    const m = g.last, last = m ? `${square(m.f)} - ${square(m.t)}${m.promotion ? ' = ' + PROMOTIONS[m.promotion] : ''}` : '';
    const hint = g.practice && !m ? 'Choose a8 or b8' : g.sel >= 0 ? 'Pick a destination' : 'Select a white piece';
    if (tall) {
      text(g.note, 144, 280, '#ffde91', 2); text(`White   /   CPU: ${difficulty}`, 144, 304);
      text(last || hint, 144, 323, '#cac1ed');
    } else {
      text(g.note, 376, 32, '#ffde91', 2); box(303, 62, 146, 1, '#514067');
      c.drawImage(chessPiece('K'), 311, 77); c.drawImage(chessPiece('k'), 311, 116);
      text('You: White', 385, 89); text(`CPU: ${difficulty}`, 385, 128, '#d3bbff');
      box(303, 161, 146, 1, '#514067'); text(last || hint, 376, 180, '#ffde91');
      text(g.practice ? 'Practice' : 'Arrows + A or tap', 376, 221, '#cac1ed');
      text(g.sel >= 0 ? 'Back: deselect' : 'Back: pause', 376, 237, '#a69abe');
    }
  },
};