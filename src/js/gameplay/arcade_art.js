import { canvas, pixText, textW } from '../world/art_core.js';

// Native 480 x 270 arcade pixels. Build the little animated sprites only once.
export function sprite(rows, palette) {
  const out = canvas(rows[0].length, rows.length), c = out.getContext('2d');
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (palette[row[x]]) rect(c, x, y, 1, 1, palette[row[x]]);
    }
  });
  return out;
}

export function blit(c, image, x, y, size = 1) {
  const w = image.width * size, h = image.height * size;
  c.drawImage(image, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
}

export function rect(c, x, y, w, h, k) {
  c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h);
}

export function label(c, text, x, y, color = '#fbecd2', scale = 1) {
  pixText(c, text, Math.round(x - textW(text, scale) / 2), Math.round(y), color, scale, '#131025');
}

export function sky(c, top, bottom) {
  const grad = c.createLinearGradient(0, 0, 0, 270);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  rect(c, 0, 0, 480, 270, grad);
}

export function halo(c, x, y, radius, color) {
  const grad = c.createRadialGradient(x, y, 0, x, y, radius);
  grad.addColorStop(0, color); grad.addColorStop(1, 'rgba(20,8,48,0)');
  rect(c, x - radius, y - radius, radius * 2, radius * 2, grad);
}

export function sparkle(c, x, y, size, color) {
  rect(c, x - size, y, size * 2 + 1, 1, color);
  rect(c, x, y - size, 1, size * 2 + 1, color);
  rect(c, x, y, 1, 1, '#ffffff');
}

export function aim(dx, dy) {
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
}