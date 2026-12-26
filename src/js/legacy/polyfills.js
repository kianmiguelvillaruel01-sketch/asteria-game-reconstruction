// Small shims so the game also runs on old Android WebViews (and JoiPlay's optional Crosswalk engine).
// On a modern browser every check passes and nothing here does anything.
const def = (target, name, value) => { if (target && !target[name]) Object.defineProperty(target, name, { value, writable: true, configurable: true }); };

def(Object, 'entries', (o) => Object.keys(o).map((k) => [k, o[k]]));
def(Object, 'values', (o) => Object.keys(o).map((k) => o[k]));
def(Object, 'fromEntries', (list) => { const o = {}; for (const [k, v] of list) o[k] = v; return o; });
const pad = (s, n, f, start) => { const str = String(s); if (str.length >= n) return str; let p = ''; while (p.length < n - str.length) p += f; p = p.slice(0, n - str.length); return start ? p + str : str + p; };
def(String.prototype, 'padStart', function padStart(n, f = ' ') { return pad(this, n, f, true); });
def(String.prototype, 'padEnd', function padEnd(n, f = ' ') { return pad(this, n, f, false); });
def(String.prototype, 'replaceAll', function replaceAll(a, b) { return typeof a === 'string' ? this.split(a).join(b) : this.replace(a, b); });
if (typeof Element !== 'undefined') def(Element.prototype, 'append', function append(...nodes) { nodes.forEach((n) => this.appendChild(typeof n === 'string' ? document.createTextNode(n) : n)); });
if (typeof CanvasRenderingContext2D !== 'undefined') {
  def(CanvasRenderingContext2D.prototype, 'roundRect', function roundRect(x, y, w, h, r = 0) {
    const k = Math.min(Array.isArray(r) ? r[0] : r, w / 2, h / 2);
    this.moveTo(x + k, y); this.lineTo(x + w - k, y); this.quadraticCurveTo(x + w, y, x + w, y + k); this.lineTo(x + w, y + h - k);
    this.quadraticCurveTo(x + w, y + h, x + w - k, y + h); this.lineTo(x + k, y + h); this.quadraticCurveTo(x, y + h, x, y + h - k); this.lineTo(x, y + k); this.quadraticCurveTo(x, y, x + k, y); this.closePath();
  });
}

// Pointer events arrived after Chrome 53, so build them from touch and mouse events when missing.
if (typeof window !== 'undefined' && !window.PointerEvent) {
  const fire = (type, point, target, source) => {
    const ev = new MouseEvent(type, { bubbles: true, cancelable: true, clientX: point.clientX, clientY: point.clientY, buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1 });
    ev.pointerId = point.identifier || 1; ev.pointerType = source;
    if (!target.dispatchEvent(ev)) return false;
    return true;
  };
  [['touchstart', 'pointerdown'], ['touchmove', 'pointermove'], ['touchend', 'pointerup'], ['touchcancel', 'pointercancel']].forEach(([from, to]) => {
    document.addEventListener(from, (e) => { for (const t of e.changedTouches) if (!fire(to, t, t.target, 'touch')) e.preventDefault(); }, { passive: false, capture: true });
  });
  let down = false;
  [['mousedown', 'pointerdown'], ['mousemove', 'pointermove'], ['mouseup', 'pointerup']].forEach(([from, to]) => {
    document.addEventListener(from, (e) => { if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return; if (from === 'mousedown') down = true; if (from === 'mouseup') down = false; if (from !== 'mousemove' || down) fire(to, e, e.target, 'mouse'); }, true);
  });
}
