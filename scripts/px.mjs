// Tiny pixel canvas: just enough to draw sprites in code and write PNGs.
import fs from 'node:fs';
import { PNG } from 'pngjs';

const hex = (c) => {
  const n = parseInt(c.slice(1, 7), 16);
  return [n >> 16, (n >> 8) & 255, n & 255, c.length === 9 ? parseInt(c.slice(7), 16) : 255];
};

export class Px {
  /** `ox` moves the origin right, so a wide background can be drawn in scene coordinates from -ox. */
  constructor(w, h, ox = 0) { this.w = w; this.h = h; this.ox = ox; this.step = 1; this.d = new Array(w * h).fill(null); }
  get(x, y) { x += this.ox; return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  set(x, y, c) {
    x = Math.round(x) + this.ox; y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this;
    this.d[y * this.w + x] = c; return this;
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  frame(x, y, w, h, c) { return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c); }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), t, t, c);
    return this;
  }
  oval(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / (rx + 0.3)) ** 2 + ((y - cy) / (ry + 0.3)) ** 2 <= 1) this.set(x, y, c);
    return this;
  }
  ring(cx, cy, r, t, c) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
      const q = Math.hypot(x - cx, y - cy);
      if (q <= r + 0.3 && q > r - t + 0.3) this.set(x, y, c);
    }
    return this;
  }
  poly(pts, c) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], m = y + 0.01;
        if (ay <= m !== by <= m) xs.push(ax + ((m - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.set(x, y, c);
    }
    return this;
  }
  /** Vertical bands of colour, joined with a dithered row pair. */
  bands(x, y, w, h, cols) {
    for (let j = 0; j < h; j++) {
      const f = (j / h) * cols.length, k = Math.floor(f), near = f - k > 1 - (2.2 * cols.length) / h;
      for (let i = 0; i < w; i++) this.set(x + i, y + j, near && k + 1 < cols.length && (i + j) % 2 ? cols[k + 1] : cols[k]);
    }
    return this;
  }
  dots(x, y, w, h, c, mod = 2) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j * (mod > 2 ? 3 : 1)) % mod === 0) this.set(x + i, y + j, c); return this; }
  /** Colours every pixel of an area with fn(x, y, column, row); null leaves it alone. */
  each(x, y, w, h, fn) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = fn(i, j, i, j); if (c) this.set(i, j, c); } return this; }
  /** Recolour only what is already painted (for shading). */
  tint(x, y, w, h, map) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = this.get(x + i, y + j); if (c && map[c]) this.set(x + i, y + j, map[c]); } return this; }
  outline(c) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = -this.ox; x < this.w - this.ox; x++)
      if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push([x, y]);
    for (const [x, y] of add) this.set(x, y, c);
    return this;
  }
  text(str, x, y, c, s = 1) {
    for (const ch of str) {
      const g = FONT[ch];
      if (g) g.forEach((row, j) => [...row].forEach((b, i) => b === '#' && this.rect(x + i * s, y + j * s, s, s, c)));
      x += (g ? g[0].length + 1 : 3) * s;
    }
    return this;
  }
  stamp(o, x, y) { for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = o.get(i, j); if (c) this.set(x + i, y + j, c); } return this; }
  /** Smallest box holding every painted pixel: [x, y, w, h]. */
  bounds() {
    let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1;
    this.d.forEach((c, i) => { if (!c) return; const x = i % this.w, y = Math.floor(i / this.w); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
    return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  }
  crop(x, y, w, h) { const o = new Px(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) o.set(i, j, this.get(x + i, y + j)); return o; }
  save(file, s = 1, opaque) {
    const p = new PNG({ width: this.w * s, height: this.h * s, colorType: opaque ? 2 : 6 });
    for (let y = 0; y < p.height; y++) for (let x = 0; x < p.width; x++) {
      const c = this.get(Math.floor(x / s), Math.floor(y / s)), k = (y * p.width + x) * 4;
      const [r, g, b, a] = c ? hex(c) : [0, 0, 0, 0];
      p.data[k] = r; p.data[k + 1] = g; p.data[k + 2] = b; p.data[k + 3] = a;
    }
    fs.writeFileSync(file, PNG.sync.write(p, { colorType: opaque ? 2 : 6, deflateLevel: 9 }));
  }
}

const F = (s) => s.split('/');
const FONT = {
  H: F('#.#/#.#/###/#.#/#.#'), U: F('#.#/#.#/#.#/#.#/###'), S: F('###/#../###/..#/###'), T: F('###/.#./.#./.#./.#.'),
  L: F('#../#../#../#../###'), E: F('###/#../##./#../###'), A: F('###/#.#/###/#.#/#.#'), I: F('#/#/#/#/#'),
  $: F('.###./#.#../.###./..#.#/.###.'), 1: F('.#./##./.#./.#./###'), 0: F('###/#.#/#.#/#.#/###'),
  R: F('##./#.#/##./#.#/#.#'), P: F('##./#.#/##./#../#..'),
};
