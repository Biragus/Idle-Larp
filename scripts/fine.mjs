// Shared by the stages drawn with half-size pixels (everything after Home). Their scene is 288x416.
// Phones differ in shape, so backgrounds are 368 wide: the extra 40 on each side fills short, wide views,
// and the narrowest phones hide 14 on each side. The game's buttons cover the top corners: x < 60 and y < 56, x > 234 and y < 48.
import { OUT } from './city.mjs';
import { Px } from './px.mjs';

export const W = 288, H = 416, BLEED = 40;
export const scene = () => new Px(W, H);
export const wide = () => new Px(W + BLEED * 2, H, BLEED);

/** Enlarges three times without blocky edges (Scale3x). */
export const triple = (o) => {
  const t = new Px(o.w * 3, o.h * 3), eq = (a, b) => a === b;
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const g = (i, j) => o.get(x + i, y + j), e = g(0, 0), b = g(0, -1), d = g(-1, 0), f = g(1, 0), h = g(0, 1), odd = !eq(b, h) && !eq(d, f);
    [odd && eq(d, b) ? d : e, odd && ((eq(d, b) && !eq(e, g(1, -1))) || (eq(b, f) && !eq(e, g(-1, -1)))) ? b : e, odd && eq(b, f) ? f : e,
      odd && ((eq(d, b) && !eq(e, g(-1, 1))) || (eq(d, h) && !eq(e, g(-1, -1)))) ? d : e, e, odd && ((eq(b, f) && !eq(e, g(1, 1))) || (eq(h, f) && !eq(e, g(1, -1)))) ? f : e,
      odd && eq(d, h) ? d : e, odd && ((eq(d, h) && !eq(e, g(1, 1))) || (eq(h, f) && !eq(e, g(-1, 1)))) ? h : e, odd && eq(h, f) ? f : e]
      .forEach((c, k) => t.set(x * 3 + (k % 3), y * 3 + Math.floor(k / 3), c));
  }
  return t;
};
/** Enlarges by 1.5. */
export const grow = (o) => { const t = triple(o), r = new Px((o.w * 3) >> 1, (o.h * 3) >> 1); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) r.set(x, y, t.get(x * 2, y * 2)); return r; };
/** Doubles without blocky edges (Scale2x). */
export const double = (o) => {
  const t = new Px(o.w * 2, o.h * 2);
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const e = o.get(x, y), b = o.get(x, y - 1), d = o.get(x - 1, y), f = o.get(x + 1, y), h = o.get(x, y + 1), odd = b !== h && d !== f;
    t.set(x * 2, y * 2, odd && d === b ? d : e).set(x * 2 + 1, y * 2, odd && b === f ? f : e).set(x * 2, y * 2 + 1, odd && d === h ? d : e).set(x * 2 + 1, y * 2 + 1, odd && h === f ? f : e);
  }
  return t;
};
const trim = (o) => o.crop(...o.bounds());
/** Takes a sprite drawn in big pixels, enlarges it k times, and gives it a thin outline again. */
export function refine(o, k, line = OUT) {
  const s = trim(o); if (k === 1) return s;
  const edge = []; s.d.forEach((c, i) => { const x = i % s.w, y = Math.floor(i / s.w); if (c === line && !(s.get(x - 1, y) && s.get(x + 1, y) && s.get(x, y - 1) && s.get(x, y + 1))) edge.push(i); });
  edge.forEach((i) => { s.d[i] = null; });
  const g = k === 2 ? double(s) : grow(s), r = new Px(g.w + 2, g.h + 2).stamp(g, 1, 1);
  return trim(edge.length ? r.outline(line) : r);
}
/** Puts it down with its middle at x and its foot at y. */
export const put = (p, o, k, x, y, line) => { const r = refine(o, k, line); return p.stamp(r, Math.round(x - r.w / 2), Math.round(y - r.h + 1)); };
export const at = (o, k, x, y, line) => put(scene(), o, k, x, y, line);

/** The nameplate of the space stages; the app writes the name on it. */
export const plate = (c, d) => () => scene().rect(62, 374, 164, 24, '#241a3a').rect(62, 374, 164, 1, c).rect(62, 397, 164, 1, d).rect(66, 377, 156, 1, d + '88').rect(66, 394, 156, 1, d + '88').rect(58, 378, 4, 16, c).rect(226, 378, 4, 16, c).outline(OUT);

/**
 * Takes the same drawing calls as Px on the 144x208 scene, but paints half-size pixels, so shapes come out finer.
 * Coordinates may be halves.
 */
export class Fine {
  constructor(w = W / 2, h = H / 2) { this.f = new Px(w * 2, h * 2); this.step = 0.5; }
  set(x, y, c) { return this.rect(x, y, 1, 1, c); }
  get(x, y) { return this.f.get(x * 2, y * 2); }
  rect(x, y, w, h, c) { this.f.rect(Math.round(x * 2), Math.round(y * 2), Math.round(w * 2), Math.round(h * 2), c); return this; }
  frame(x, y, w, h, c) { return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c); }
  line(x0, y0, x1, y1, c, t = 1) { this.f.line(x0 * 2, y0 * 2, x1 * 2, y1 * 2, c, t * 2); return this; }
  oval(x, y, rx, ry, c) { this.f.oval(x * 2 + 0.5, y * 2 + 0.5, rx * 2 + 0.5, ry * 2 + 0.5, c); return this; }
  ring(x, y, r, t, c) { this.f.ring(x * 2 + 0.5, y * 2 + 0.5, r * 2 + 0.5, t * 2, c); return this; }
  poly(pts, c) {
    const ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let j = y0 * 2; j <= y1 * 2 + 1; j++) {
      const m = Math.min(y1 - 0.01, y0 + 0.01 + ((j - y0 * 2) * (y1 - y0)) / ((y1 - y0) * 2 + 1)), xs = [];
      pts.forEach(([ax, ay], i) => { const [bx, by] = pts[(i + 1) % pts.length]; if (ay <= m !== by <= m) xs.push(ax + ((m - ay) / (by - ay)) * (bx - ax)); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i] * 2); this.f.rect(a, j, Math.round(xs[i + 1] * 2) + 2 - a, 1, c); }
    }
    return this;
  }
  bands(x, y, w, h, cols) { this.f.bands(x * 2, y * 2, w * 2, h * 2, cols); return this; }
  dots(x, y, w, h, c, mod) { this.f.dots(x * 2, y * 2, w * 2, h * 2, c, mod); return this; }
  each(x, y, w, h, fn) { this.f.each(x * 2, y * 2, w * 2, h * 2, (a, b) => fn(a / 2, b / 2, a, b)); return this; }
  text(s, x, y, c, k = 1) { this.f.text(s, x * 2, y * 2, c, k * 2); return this; }
  outline(c) { this.f.outline(c); return this; }
  stamp(o, x, y) { this.f.stamp(o.f ?? o, x * 2, y * 2); return this; }
}
/** Doubles a big-pixel scene sprite in place: rounded steps, and a thin outline. */
export function smooth(o, line = OUT) {
  const edge = (x, y) => o.get(x, y) === line && !(o.get(x - 1, y) && o.get(x + 1, y) && o.get(x, y - 1) && o.get(x, y + 1));
  const s = new Px(o.w, o.h); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) if (!edge(x, y)) s.set(x, y, o.get(x, y));
  const r = new Fine(); r.f = double(s).outline(line); return r;
}
