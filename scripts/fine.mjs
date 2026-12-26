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
