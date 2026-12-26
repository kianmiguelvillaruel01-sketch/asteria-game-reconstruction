// Makes the JoiPlay ZIP from the page that is already running, so the button cannot point at a missing file.
import pad from '../scripts/pack/gamepad.json';
import keys from './config/keymap.json';

const NAME = 'Asteria_Rebuilt_joiplay', README = 'ASTERIA INTERNATIONAL SCHOOL v21.0\r\n\r\nExtract this ZIP. In JoiPlay tap + and choose index.html in this folder.\r\nPlay in landscape. On a computer, open index.html in a browser.\r\nNo internet connection is needed.\r\n';
const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = (b) => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

// Module scripts do not run from file:// in some WebViews. The pack gets one plain script at the end of the body.
export function classicPage(html) {
  const a = html.search(/<script type="module"/); if (a < 0) return html;
  const b = html.indexOf('>', a) + 1, c = html.indexOf('</script>', b), js = html.slice(b, c);
  const rest = html.slice(0, a) + html.slice(c + 9), end = rest.lastIndexOf('</body>');
  return `${rest.slice(0, end)}<script>(function(){"use strict";${js}\n})();</script>${rest.slice(end)}`;
}
export function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = []; let at = 0;
  for (const [name, text] of files) {
    const n = enc.encode(`${NAME}/${name}`), d = enc.encode(text), crc = crc32(d), head = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    head.setUint32(0, 0x04034b50, true); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true);
    for (const [v, o] of [[head, 4], [c, 6]]) { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x0800, true); v.setUint16(o + 8, 0x5c21, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, d.length, true); v.setUint32(o + 18, d.length, true); v.setUint16(o + 22, n.length, true); }
    c.setUint32(42, at, true); parts.push(head.buffer, n, d); dir.push(c.buffer, n); at += 30 + n.length + d.length;
  }
  const size = dir.reduce((q, p) => q + p.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...parts, ...dir, e.buffer], { type: 'application/zip' });
}
export async function downloadGame(event) {
  const b = event && event.currentTarget, label = b && b.textContent;
  try {
    if (b) { b.disabled = true; b.textContent = 'Preparing...'; }
    const r = await fetch(location.href.split('#')[0]); if (!r.ok) throw Error(String(r.status));
    const url = URL.createObjectURL(zip([['index.html', classicPage(await r.text())], ['gamepad.json', JSON.stringify(pad, null, 2)], ['keyboard_map.json', JSON.stringify(keys, null, 2)], ['README.txt', README]]));
    const a = document.createElement('a'); a.href = url; a.download = `${NAME}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    if (b) b.textContent = 'Download again';
  } catch (e) { console.warn(e); if (b) b.textContent = 'Could not download. Try again'; }
  if (b) { b.disabled = false; if (!b.textContent) b.textContent = label; }
}
