// One file, two games that never share state. The original always opens first.
import { boot as original } from './js/boot.js';
import { boot as uncounted } from './uncounted/js/boot.js';
import { downloadGame } from './download.js';

const TAG = '#uncounted';
// A reload is the clean way across: one engine, one loop and one set of listeners at a time.
function open(hash) {
  if (hash) location.hash = hash; else history.replaceState(null, '', location.href.split('#')[0]);
  location.reload();
}
export function start(root) {
  const second = location.hash === TAG, pack = /^https?:$/.test(location.protocol) ? downloadGame : null;
  return second ? uncounted(root, { pack, other: () => open('') }) : original(root, { pack, other: () => open(TAG) });
}
