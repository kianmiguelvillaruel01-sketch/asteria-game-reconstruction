// Release notes shown in game, plus a small error log so problems on a phone can be copied and reported.
import { Store } from './save_manager.js';
export const VERSION = '18.0';
export const NOTES = [
  [VERSION, 'World Beyond: The Uncounted', [
    ['A new story', ['Twelve chapters, start to finish. New mystery, new character arcs, new ending. The old fifteen-chapter story is not continued. It is kept, untouched, in the original v17 build.', 'Three choices change how people treat you, who speaks at the end, and what the town does next.']],
    ['Notebook', ['Thirty-nine clues, five deductions and leads you can follow in any order. Nothing can be missed for good. If you are stuck, the notebook will star the notes that matter.']],
    ['Side cases', ['Six short cases, played out in the world. One is about a kite.']],
    ['The town', ['All 53 residents have new lines, new secrets, and something to say before and after the ending. New books, email, websites and notes to find.']],
    ['Repairs', ['Leaving a Quiet Hour while it was still fading in could lock or crash the game. Fixed and tested.', 'Leaving to the title during dialogue no longer causes an error.']],
    ['Saves', ['World Beyond uses its own save slots. Your v17 saves are never changed. They do not carry over, because the story they belong to is a different one.']],
    ['Still open', ['Not tested on a physical Android phone or inside JoiPlay yet. Other worlds, time travel, space and New Game Plus are not in this version.']],
  ]],
];

export const notesHTML = () => NOTES.map(([v, t, g]) => `<h3 class="ver-h">v${v} · ${t}</h3>${g.map(([h, l]) => `<h4>${h}</h4><ul class="notes">${l.map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}`).join('');
const KEY = 'asteria.wb.errors.v1';
export const Log = {
  init() { const put = (m) => { const l = this.all(), t = String(m).slice(0, 400); if (l.length && l[l.length - 1].m === t) return; l.push({ m: t, v: VERSION, at: new Date().toISOString().slice(0, 19) }); Store.set(KEY, l.slice(-20)); }; addEventListener('error', (e) => put(`${e.message} @ ${(e.error && e.error.stack || '').split('\n')[1] || e.lineno}`)); addEventListener('unhandledrejection', (e) => put(`promise: ${e.reason && (e.reason.stack || e.reason.message) || e.reason}`)); },
  all: () => Store.get(KEY, []) || [], clear() { Store.del(KEY); },
  text() { return `Asteria v${VERSION}\n${navigator.userAgent}\n${innerWidth}x${innerHeight} @${devicePixelRatio}\n\n${this.all().map((e) => `[${e.at} v${e.v}] ${e.m}`).join('\n') || 'No errors recorded.'}`; },
};
