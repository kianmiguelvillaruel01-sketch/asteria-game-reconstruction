// Original Asteria board pieces, shared with the promotion picker.
import { PB } from './art_core.js';

const pieces = {};
export function chessPiece(k) { // distinct silhouettes: crowned queen, cross-topped king, crenellated rook, mitred bishop
  if (pieces[k]) return pieces[k]; const w = k < 'a', col = w ? '#f7ecd6' : '#5a4a86', gold = w ? '#e0a83f' : '#c9b4f4', ink = w ? '#6a4a3a' : '#e8e0ff', p = new PB(24, 29), q = k.toLowerCase();
  p.rect(4, 25, 16, 3, col, 1); p.rect(6, 23, 12, 2, col, 1);
  if (q === 'p') { p.ell(12, 11, 4, 4, col, 1); p.rect(8, 15, 8, 2, col, 1); p.spans(17, [[10, 13], [10, 13], [9, 14], [9, 14], [8, 15], [7, 16]], col, 1); }
  else if (q === 'r') { p.rect(4, 6, 4, 5, col, 1); p.rect(10, 6, 4, 5, col, 1); p.rect(16, 6, 4, 5, col, 1); p.rect(4, 10, 16, 3, col, 1); p.rect(7, 13, 10, 10, col, 1); p.rect(7, 14, 10, 1, ink, 3); }
  else if (q === 'n') { p.spans(5, [[10, 11], [10, 14], [8, 16], [7, 17], [5, 17], [4, 17], [4, 17], [5, 9], [11, 17], [10, 17], [9, 17], [8, 16], [8, 16], [7, 16], [7, 16], [7, 17], [6, 17], [6, 17]], col, 1); p.set(11, 9, ink, 3); p.set(12, 9, ink, 3); p.set(6, 11, ink, 3); }
  else if (q === 'b') { p.ell(12, 3, 1.6, 1.6, col, 1); p.spans(5, [[11, 12], [10, 13], [9, 14], [8, 15], [7, 16], [7, 16], [7, 16], [7, 16], [8, 15], [9, 14]], col, 1); p.line(14, 8, 11, 13, ink, 3); p.rect(8, 15, 8, 2, col, 1); p.spans(17, [[10, 13], [10, 13], [10, 13], [9, 14], [9, 14], [8, 15]], col, 1); }
  else if (q === 'q') { for (const [x, y] of [[3, 7], [7, 4], [12, 2], [17, 4], [21, 7]]) { p.line(x, y + 2, Math.round(12 + (x - 12) * 0.4), 13, col, 1); p.line(x < 12 ? x + 1 : x > 12 ? x - 1 : x, y + 2, Math.round(12 + (x - 12) * 0.25), 13, col, 1); p.ell(x, y, 1.6, 1.6, gold, 2); } p.spans(12, [[6, 17], [7, 16], [8, 15], [9, 14], [9, 14], [9, 14], [9, 14], [8, 15], [8, 15], [7, 16], [6, 17]], col, 1); p.rect(7, 13, 10, 1, gold, 2); }
  else { p.rect(11, 1, 2, 9, gold, 2); p.rect(8, 3, 8, 2, gold, 2); p.spans(10, [[9, 14], [6, 17], [5, 18], [4, 19], [4, 19], [5, 18], [6, 17], [8, 15], [8, 15], [8, 15], [8, 15], [7, 16], [6, 17]], col, 1); p.rect(8, 17, 8, 2, gold, 2); }
  p.rim(1, 0.3, 0.32); p.rim(2, 0.35, 0.3); p.outline(0.92); return (pieces[k] = p.toCanvas());
}
