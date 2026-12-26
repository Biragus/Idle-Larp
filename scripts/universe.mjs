// The Universe stage, half-size pixels. The universe is a bubble in the middle, realities hang round it,
// he looms behind it, and it all stands on a boardwalk at the edge of everything.
import { GOLD, OUT } from './city.mjs';
import { BLUE, mix, PINK, shades, sparkle, swirl, universeThings } from './cosmos.mjs';
import { at, BLEED, double, H, plate, put, scene, triple, W, wide } from './fine.mjs';
import { bigBadge } from './galaxy.mjs';
import { EMPIRE } from './planet.mjs';

const UX = 144, UY = 242, R = 64, RAD = Math.PI / 180;
const inside = (x, y) => Math.hypot(x - UX, y - UY) <= R;
const KNOTS = Array.from({ length: 70 }, (_, i) => [((i * 97 + 11) % 368) - BLEED, (i * 71 + i * i * 3) % H]);

export function sky() {
  const p = wide().bands(-BLEED, 0, W + BLEED * 2, H, ['#0a1420', '#0d1c2c', '#12263a', '#0d1c2c', '#0a1420']);
  KNOTS.forEach(([x, y], i) => KNOTS.forEach(([a, b], j) => { if (j > i && Math.hypot(a - x, b - y) < 56) { const n = Math.max(Math.abs(a - x), Math.abs(b - y)); for (let k = 0; k < n; k++) if (k % 3) p.set(x + ((a - x) * k) / n, y + ((b - y) * k) / n, '#1f4058'); } }));
  for (const [x, y] of KNOTS) p.oval(x, y, 1, 1, '#2f6478').set(x, y, '#7fc8d0');
  for (let i = 0; i < 240; i++) p.set(((i * 61 + i * i * 7) % 368) - BLEED, (i * 43 + i * i * 5) % H, ['#3f7088', '#7fc8d0', '#2f5468'][i % 3]);
  return p;
}
export function bubble() {
  const p = scene();
  for (let y = UY - R - 5; y <= UY + R + 5; y++) for (let x = UX - R - 5; x <= UX + R + 5; x++) {
    const d = Math.hypot(x - UX, y - UY), k = Math.sin(x / 17 + y / 26) + Math.sin(y / 15 - x / 24) + ((x + y) % 2) * 0.2; if (d > R + 3.4) continue;
    p.set(x, y, d > R + 1.6 ? '#7fe8e066' : d > R ? '#c9fff6' : d > R - 2 ? '#3f8fb0' : k > 1.3 ? '#7a3f98' : k > 0.4 ? '#4f3490' : k > -0.7 ? '#2f2a78' : '#1f1c58');
  }
  for (let i = 0; i < 190; i++) { const x = UX - 62 + ((i * 29) % 125), y = UY - 62 + ((i * 47) % 125); if (Math.hypot(x - UX, y - UY) < R - 5) p.set(x, y, ['#ffffff', '#c9b6ff', '#ffe9a3'][i % 3]); }
  const g = scene(), WARM = ['#fff8e0', '#ffe9a3', '#ffc27a', '#e0803a', '#a04a40', '#6a3040'];
  swirl(g, 114, 220, 20, 11, -0.4, PINK, 3.4); swirl(g, 178, 232, 18, 10, 0.5, BLUE, 3.4); swirl(g, 130, 274, 18, 9, 0.2, WARM, 3.4); swirl(g, 154, 198, 13, 7, -0.2, BLUE, 3); swirl(g, 178, 272, 13, 7, -0.5, PINK, 3); swirl(g, 100, 254, 9, 5, 0.6, WARM, 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g.get(x, y); if (c && inside(x, y)) p.set(x, y, c); }
  for (let k = 0; k < 90; k++) { const a = (198 + k * 0.8) * RAD; for (const [r, c] of [[6, '#e6fffb'], [7, '#e6fffb'], [9, '#a8e8f0']]) p.set(UX + Math.cos(a) * (R - r), UY + Math.sin(a) * (R - r), c); }
  return p.oval(104, 282, 2, 2, '#a8e8f0');
}
export function sparks(f) {
  const p = wide();
  KNOTS.forEach(([x, y], i) => { if (i % 2 === f && !inside(x, y)) sparkle(p, x, y, '#7fe8e0', i % 4 ? 1 : 3); });
  for (let i = 0; i < 44; i++) { const x = UX - 54 + ((i * 23) % 109), y = UY - 54 + ((i * 37) % 109); if (i % 2 === f && Math.hypot(x - UX, y - UY) < R - 9) sparkle(p, x, y, '#ffffff', i % 5 ? 1 : 2); }
  return p;
}

export const places = {
  edge() { // a boardwalk at the end of everything
    const p = wide(), L = -BLEED, n = W + BLEED * 2;
    p.rect(L, 404, n, 12, '#a8744a').rect(L, 404, n, 1, '#e0ac78').rect(L, 410, n, 1, '#7a5236'); for (let x = L; x < W + BLEED; x += 14) p.rect(x, 405, 1, 5, '#7a5236').rect(x + 7, 411, 1, 5, '#7a5236');
    for (let x = L + 4; x < W + BLEED; x += 16) p.rect(x, 389, 2, 15, '#f4efe4'); p.rect(L, 389, n, 2, '#ffffff').rect(L, 396, n, 1, '#d9cfc0');
    for (const [x, c, d] of [[22, '#ff6fae', '#ffc0de'], [240, '#5fd0ff', '#c4f0ff']]) { p.line(x, 386, x + 8, 400, c, 3).line(x, 386, x + 8, 400, d).rect(x + 8, 399, 16, 3, c).rect(x + 8, 399, 16, 1, d).rect(x + 9, 402, 2, 4, '#7a5236').rect(x + 21, 402, 2, 4, '#7a5236'); }
    return p.outline(OUT);
  },
  outside() { // a door, slightly open. Stairs go down.
    const p = scene();
    for (let y = 296; y < 384; y++) for (let x = 200; x < 284; x++) { const d = Math.hypot(x - 244, (y - 338) * 0.8); if (d < 32 && (x + y) % 2) p.set(x, y, d < 24 ? '#ffb35c77' : '#ffb35c33'); }
    const d = scene().rect(228, 310, 30, 54, '#7a4a35').rect(231, 313, 24, 51, '#ffd08a').rect(231, 313, 24, 14, '#ffe3b0');
    [['#e0a050', 0], ['#c08040', 3], ['#a06830', 6], ['#7a4a28', 9]].forEach(([c, k], i) => d.rect(231 + k, 342 + i * 6, 24 - k, 6, c).rect(231 + k, 342 + i * 6, 24 - k, 1, '#ffe3b0'));
    d.rect(238, 317, 11, 9, '#8a5a40').rect(239, 318, 9, 7, '#8fd8f0').rect(242, 320, 3, 5, '#eeb48e').rect(242, 319, 3, 1, '#4a2c22');
    d.poly([[214, 306], [229, 313], [229, 364], [214, 372]], '#a8744a').poly([[217, 314], [225, 318], [225, 334], [217, 334]], '#8a5a38').poly([[217, 340], [225, 340], [225, 358], [217, 361]], '#8a5a38').oval(226.5, 338, 1, 1, GOLD.h).rect(231, 362, 12, 3, '#ff6b5e');
    return p.stamp(d.outline(OUT), 0, 0);
  },
  universe: plate('#7fe8e0', '#3a8a98'),
};

const NODES = [36, 58, 79, 100, 120, 240, 260, 281, 302, 324];
/** A reality is a small universe on a thread. From level 25 it is bigger and glows. */
export function reality(i, tier) {
  const q = (NODES[i] - 90) * RAD, x = Math.round(UX + Math.cos(q) * 102), y = Math.round(UY + Math.sin(q) * 94), [c, hi] = EMPIRE[i], p = scene(), r = tier ? 15 : 10;
  for (let k = R + 2; k < 100; k++) p.set(UX + Math.cos(q) * k, UY + Math.sin(q) * k * 0.96, k % 3 ? hi : c);
  if (tier) for (let b = -21; b <= 21; b++) for (let a = -21; a <= 21; a++) { const d = Math.hypot(a, b); if (d > r + 1 && d < r + 5 && (a + b) % 2 === 0) p.set(x + a, y + b, d < r + 3 ? c : c + '88'); }
  p.oval(x, y, r + 1, r + 1, OUT).oval(x, y, r, r, hi).oval(x, y, r - 1.5, r - 1.5, mix(c, 0.42)).oval(x - 1, y - 1, r - 4, r - 4, mix(c, 0.6));
  p.stamp(bigBadge(i, '#ffffff'), x - 5, y - 5);
  if (tier) for (const [a, b] of [[-10, -6], [9, -7], [8, 8], [-8, 9], [0, -11], [11, 2]]) p.set(x + a, y + b, hi);
  return p.rect(x - r + 5, y - r + 4, 2, 1, '#ffffff').set(x - r + 4, y - r + 5, '#ffffff');
}

export function things(face) {
  const old = universeThings(face);
  return {
    spares: () => at(old.spares(), 1.5, 48, 128),
    bigbang() {
      const p = scene();
      for (let k = 0; k < 48; k++) { const a = k * 7.5 * RAD, n = [54, 24, 38, 24][k % 4]; for (let r = 7; r < n; r++) if (r < n * 0.6 || r % 2) p.set(UX + Math.cos(a) * r, UY + Math.sin(a) * r, r < n * 0.4 ? '#fff3c4' : r < n * 0.7 ? '#ffd84a' : '#ff8a3d'); }
      return p.oval(UX, UY, 13, 13, '#ffb35c').oval(UX, UY, 12, 12, '#ffd84a').oval(UX, UY, 9, 9, '#fff3c4').oval(UX, UY, 6, 6, '#ffffff');
    },
    autograph: () => at(old.autograph(), 1.5, 164, 292, '#5a1f48'),
    timewatch: () => at(old.timewatch(), 1.5, 208, 62),
    goldinfinity: () => at(old.goldinfinity(), 1.5, 54, 78),
    hands() {
      const p = scene(), s = '#eeb48e', d = '#c98a68', n = '#ff6fae';
      for (const m of [1, -1]) {
        const X = (x) => UX + m * x, P = (pts, c) => p.poly(pts.map(([a, b]) => [X(a), b]), c);
        P([[2, 368], [2, 346], [24, 342], [46, 318], [58, 320], [46, 352], [26, 368]], s); P([[2, 368], [2, 361], [26, 361], [45, 348], [46, 352], [26, 368]], d);
        for (const [a, b, w] of [[56, 308, 5], [66, 296, 5], [72, 282, 4]]) { const r = w >> 1; for (let k = 0; k <= 26; k++) p.oval(X(a - 12 + (12 * k) / 26), b + 26 - k, r, r, s); p.oval(X(a), b - 1, r - 0.5, r, n).set(X(a), b - 2, '#ffc0de'); }
        P([[30, 344], [32, 344], [46, 326], [45, 325]], d);
      }
      return p.outline(OUT);
    },
    parking: () => at(old.parking(), 1.5, 230, 138),
    rainbow() { // round the whole universe, then into the garage
      const p = scene();
      ['#ff6b5e', '#ffb35c', '#ffe08a', '#8df07c', '#5fd0ff', '#c79bff'].forEach((c, k) => { for (let a = 130; a <= 405; a += 0.4) p.rect(UX + Math.cos(a * RAD) * (80 - k * 2), UY + Math.sin(a * RAD) * (80 - k * 2), 2, 2, c); for (let y = 302; y < 350; y++) p.rect(92 - k * 2 - (y - 302) * 0.75, y, 3, 1, c); });
      return put(p, old.rainbow().crop(8, 162, 30, 25).stamp(scene().rect(28, 0, 2, 10, null), 0, 0), 1.5, 40, 372);
    },
    dice: () => at(old.dice(), 1.5, 42, 166),
    boxcat: () => at(old.boxcat(), 1.5, UX, 370),
    crown: () => at(old.crown(), 1.5, UX, 190),
    snowglobe(part) {
      const p = scene();
      if (part !== 2) p.poly([[98, 302], [190, 302], [200, 328], [88, 328]], '#8a4a3a').rect(87, 324, 115, 6, '#6a3428').rect(94, 300, 100, 3, GOLD.a).rect(94, 300, 100, 1, GOLD.h).rect(120, 309, 48, 11, GOLD.a).rect(120, 319, 48, 1, GOLD.d).rect(120, 309, 48, 1, GOLD.h).rect(127, 314, 34, 1, '#7a5a1a').outline(OUT);
      if (part !== 1) for (let i = 0; i < 100; i++) { const x = UX - 56 + ((i * 31) % 113), y = UY - 56 + ((i * 17 + i * i) % 108); if (Math.hypot(x - UX, y - UY) < R - 7) p.rect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#ffffff'); }
      return p;
    },
    halo() {
      const p = scene();
      for (let y = 2; y < 42; y++) for (let x = 80; x < 208; x++) { const k = Math.hypot((x - UX) / 46, (y - 20) / 10); if (k <= 1 && k > 0.76) p.set(x, y, y > 23 ? '#ffd84a' : k > 0.92 ? '#ffe08a' : '#fff3c4'); else if (k > 1 && k < 1.2 && (x + y) % 2) p.set(x, y, '#ffe08a88'); }
      return p;
    },
    giantyou() {
      const p = scene().stamp(shades(triple(face), ['#d6fff6', '#8fd8e8', '#5f8fd0', '#4a3f98', '#1c1840']), 104, 36);
      for (let i = 0; i < 130; i++) { const x = 104 + ((i * 31) % 84), y = 36 + ((i * 23) % 96); if (p.get(x, y)) p.set(x, y, i % 3 ? '#ffffff' : '#ffe9a3'); }
      return p.outline('#7fe8e0');
    },
  };
}
export function thumb(id) {
  if (id === 'outside') { const o = sky().stamp(places.outside(), 0, 0).crop(172, 292, 144, 100); o.d.forEach((c, i) => { if (c?.length === 9) o.d[i] = '#5a4030'; }); return double(o); }
  const p = sky().stamp(bubble(), 0, 0); if (id === 'edge') p.stamp(places.edge().crop(0, 380, W, 36), 0, 306);
  return p.crop(0, 142, W, 200);
}
