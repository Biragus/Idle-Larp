// The Country stage, drawn with pixels half the size of the other stages: 288x416 for the same screen.
// Everything has its own spot, so a finished country never piles up. From the top: the mountains, the
// farms, the bullet train, two rows of industry, then the capital with the theme park and the town.
// The game's buttons cover the top corners, tall phones hide 16 pixels on each side, wide ones the first 50 rows.
import { GOLD, looks, OUT } from './city.mjs';
import { Px } from './px.mjs';

export const W = 288, H = 416;
const scene = () => new Px(W, H);
const STONE = { hi: '#c9c4cf', a: '#9d98a8', lo: '#6f6a7c', dk: '#565163' };

/** 1 on the shore, less inland. A rounded box, so the corners of the island are usable. */
const wobble = (q) => Math.sin(q * 3 + 1) * 0.022 + Math.sin(q * 5 + 2) * 0.02 + Math.sin(q * 9 + 3) * 0.012 + Math.sin(q * 17) * 0.006;
const coast = (x, y) => { const dx = (x - 144) / 126, dy = (y - 236) / 160; return (Math.abs(dx) ** 3.4 + Math.abs(dy) ** 3.4) ** (1 / 3.4) - wobble(Math.atan2(dy, dx)); };
const mix = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0;

const pine = (p, x, y, s = 1) => { p.rect(x, y - 1, 1, 3, '#6d4a34'); for (let j = 0; j < 9 * s; j++) { const r = Math.floor(((j % 4) + j / 2) / 2.2); p.rect(x - r, y - 9 * s + j, r * 2 + 1, 1, '#2f7a4e').rect(x - r, y - 9 * s + j, Math.max(1, r), 1, '#4fa868'); } return p; };
const tree = (p, x, y) => p.rect(x, y - 2, 1, 3, '#6d4a34').oval(x, y - 5, 3, 3, '#4a9a50').oval(x - 1, y - 6, 1.5, 1.5, '#78c46a');
const hut = (p, x, y, c, w = 11) => {
  p.rect(x, y - 7, w, 7, '#fff6e6').rect(x + w - 3, y - 7, 3, 7, '#dccfb4');
  for (let j = 0; j < 5; j++) p.rect(x - 1 + j, y - 8 - j, w + 2 - j * 2, 1, c);
  return p.rect(x + 2, y - 5, 2, 2, '#5f8fb8').rect(x + 6, y - 4, 2, 4, '#7a4a35');
};
/** A mountain with a lit left side, a rough ridge and snow. */
const peak = (p, x, y, r, h, snow = 0.34) => {
  for (let j = 0; j < h; j++) {
    const half = (r * j) / h + (mix(j >> 1, x) % 3) - 1, ridge = x + Math.sin(j / 4 + x) * 2 + j * 0.12;
    for (let i = Math.round(x - half); i <= x + half; i++) {
      const lit = i < ridge, white = j < h * snow + Math.sin(i * 1.1) * 3;
      p.set(i, y - h + j, white ? (lit ? '#ffffff' : '#c8d6ea') : lit ? ((i * 3 + j) % 17 === 0 ? STONE.hi : STONE.a) : ((i + j * 2) % 13 === 0 ? STONE.dk : STONE.lo));
    }
  }
  return p;
};
const riverAt = (y) => 146 + Math.sin(y / 11) * 5;

export function land() {
  const p = scene();
  p.bands(0, 0, W, H, ['#3f9fd0', '#3a96c8', '#358dc0', '#2f84b8']);
  for (let i = 0; i < 80; i++) { const x = (i * 53) % W, y = (i * 97) % H; if (coast(x + 4, y) > 1.12) p.rect(x, y, 7, 1, '#7cc8e6').rect(x + 2, y + 1, 3, 1, '#7cc8e6'); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = coast(x, y);
    if (k < 1) p.set(x, y, k > 0.972 ? '#f3dfa8' : k > 0.94 ? '#ecd498' : k > 0.93 ? '#67a858' : mix(x, y) % 23 === 0 ? '#8fce7a' : '#7bbf68');
    else if (k < 1.03) p.set(x, y, '#c4f0f4'); else if (k < 1.06) p.set(x, y, '#6cc4e4');
  }
  // the river runs from the mountains to a lake in the farms
  for (let y = 150; y < 206; y++) { const x = Math.round(riverAt(y)); p.rect(x - 1, y, 6, 1, '#67a858').rect(x, y, 4, 1, '#4fb0dc').set(x, y, '#a8e0f0'); }
  p.oval(146, 212, 13, 8, '#67a858').oval(146, 212, 12, 7, '#4fb0dc').rect(138, 209, 8, 1, '#a8e0f0').rect(147, 214, 6, 1, '#a8e0f0');
  // foothills on both sides
  for (const [x, y, r, h] of [[104, 134, 22, 36], [188, 136, 22, 38], [122, 142, 20, 30], [170, 144, 20, 32], [146, 150, 34, 58]]) peak(p, x, y, r, h);
  for (const [x, y] of [[92, 150], [100, 156], [198, 150], [205, 156], [116, 158], [176, 160], [36, 172], [42, 168], [250, 176], [244, 180], [128, 160], [30, 250], [258, 236], [262, 244]]) pine(p, x, y);
  for (const [x, y] of [[34, 330], [40, 340], [252, 334], [246, 346], [92, 376], [198, 374], [30, 294], [259, 300], [104, 334], [182, 330]]) tree(p, x, y);
  hut(p, 60, 200, '#e07a5f'); hut(p, 226, 206, '#5b6bd8'); hut(p, 92, 224, '#d9a441');
  return p;
}

export const places = {
  farmbelt() {
    const p = scene();
    const field = (x, y, w, h, a, b, c) => { p.rect(x - 1, y - 1, w + 2, h + 2, '#5f9a50'); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(x + i, y + j, j % 4 === 3 ? b : (i + (j >> 2) * 2) % 4 === 0 ? c : a); };
    field(34, 182, 44, 19, '#e9c84a', '#b98f2c', '#fbe48a'); field(82, 182, 44, 19, '#5fa84e', '#3f7f38', '#8ed070');
    field(34, 206, 26, 19, '#b98bd8', '#8a5cb0', '#dcb8f0'); field(64, 206, 48, 19, '#e98a4a', '#b8622a', '#ffb878');
    field(202, 184, 52, 39, '#e9c84a', '#c9a030', '#fbe48a');
    // barn, silo and a windmill on the right bank
    p.rect(169, 187, 16, 13, '#c9545a').rect(182, 187, 3, 13, '#96363f').poly([[167, 187], [171, 181], [182, 181], [187, 187]], '#f4efe4').rect(174, 192, 6, 8, '#f4efe4').line(174, 192, 179, 199, '#c9545a').line(179, 192, 174, 199, '#c9545a');
    p.rect(189, 182, 6, 18, '#d8dde8').rect(193, 182, 2, 18, '#aab2c4').oval(191.5, 182, 3, 3, '#aab2c4');
    return p.outline(OUT);
  },
  capital() {
    const p = scene();
    // skyline behind the capitol
    for (const [x, w, h, c, d] of [[106, 9, 28, '#7a6fc0', '#5a4f9c'], [116, 9, 40, '#5f7fb8', '#48639a'], [126, 8, 32, '#5fa0b0', '#467f90'], [156, 8, 36, '#7a6fc0', '#5a4f9c'], [165, 9, 44, '#5f7fb8', '#48639a'], [175, 8, 26, '#5fa0b0', '#467f90']]) {
      p.rect(x, 366 - h, w, h, c).rect(x + w - 3, 366 - h, 3, h, d).rect(x, 366 - h, w, 1, '#c4d2e6');
      for (let y = 369 - h; y < 362; y += 4) for (let i = 1; i < w - 3; i += 3) p.rect(x + i, y, 1, 2, mix(i + x, y) % 3 ? '#ffe9a3' : '#3a3f68');
    }
    // capitol: steps, columns, gold dome
    p.rect(121, 350, 48, 16, '#fff6e6').rect(163, 350, 6, 16, '#dccfb4').rect(119, 364, 52, 2, '#c9bfa6').rect(121, 350, 48, 1, '#c9bfa6');
    for (let x = 124; x < 164; x += 5) p.rect(x, 353, 2, 10, '#c9bfa6');
    p.rect(133, 344, 24, 6, '#fff6e6').rect(133, 344, 24, 1, '#c9bfa6').rect(141, 356, 8, 10, '#7a4a35').rect(145, 356, 1, 10, '#5a3426');
    for (let y = 331; y < 344; y++) { const r = Math.round(Math.sqrt(1 - ((344 - y) / 14) ** 2) * 11); p.rect(145 - r, y, r * 2, 1, GOLD.a).rect(145 + Math.round(r * 0.45), y, Math.ceil(r * 0.55), 1, GOLD.d).rect(145 - Math.round(r * 0.7), y, 3, 1, GOLD.h); }
    p.rect(144, 318, 1, 13, '#d8dde8').rect(145, 318, 8, 5, '#ff6fae');
    return p.outline(OUT);
  },
  country() { // the name goes on this ribbon
    const p = scene();
    p.poly([[76, 385], [92, 385], [92, 404], [76, 404], [83, 394]], '#a83f4a').poly([[196, 385], [212, 385], [205, 394], [212, 404], [196, 404]], '#a83f4a');
    return p.rect(88, 380, 112, 20, '#e8505f').rect(88, 380, 112, 1, '#ff8a90').rect(88, 399, 112, 1, '#a83f4a').outline(OUT);
  },
};

/** Two tidy rows: left corner of every lot, and the ground under it. */
const SITES = [[46, 276], [80, 276], [114, 276], [148, 276], [182, 276], [216, 276], [46, 312], [80, 312], [182, 312], [216, 312]];
/** A works hall with a chimney and the business's own building, which grows at level 25. */
export function industry(i, tier) {
  const p = scene(), [x, y] = SITES[i], [c, hi, lo, roof] = looks[i], h = tier ? 18 : 10;
  p.rect(x + 23, y - 20, 3, 20, '#aab2c4').rect(x + 25, y - 20, 1, 20, '#7d879c').rect(x + 23, y - 18, 3, 2, '#ff6b5e');
  p.rect(x + 10, y - 8, 17, 8, '#d8dde8').rect(x + 24, y - 8, 3, 8, '#aab2c4');
  for (let k = 0; k < 3; k++) p.poly([[x + 11 + k * 5, y - 8], [x + 15 + k * 5, y - 12], [x + 15 + k * 5, y - 8]], lo);
  p.rect(x + 13, y - 5, 2, 2, '#ffe9a3').rect(x + 17, y - 5, 2, 2, '#ffe9a3').rect(x + 21, y - 5, 2, 5, '#4a4654');
  p.rect(x, y - h, 11, h, c).rect(x, y - h, 1, h, hi).rect(x + 9, y - h, 2, h, lo).rect(x, y - h, 11, 1, hi).rect(x + 4, y - 4, 3, 4, OUT);
  for (let j = y - h + 3; j < y - 5; j += 4) p.rect(x + 2, j, 2, 2, '#fff0b0').rect(x + 6, j, 2, 2, (j + i) % 3 ? '#fff0b0' : '#2f3a5a');
  roof(p, x, y - h);
  p.outline(OUT);
  return tier ? p.oval(x + 26, y - 24, 2, 1, '#ffffffcc').oval(x + 29, y - 28, 3, 1.5, '#ffffff88') : p;
}

/** Enlarges a sprite by 3/2 without blocky edges (Scale3x, then every second pixel). */
const grow = (o) => {
  const t = new Px(o.w * 3, o.h * 3), eq = (a, b) => a === b;
  for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
    const g = (i, j) => o.get(x + i, y + j), e = g(0, 0), b = g(0, -1), d = g(-1, 0), f = g(1, 0), h = g(0, 1), odd = !eq(b, h) && !eq(d, f);
    const out = [odd && eq(d, b) ? d : e, odd && ((eq(d, b) && !eq(e, g(1, -1))) || (eq(b, f) && !eq(e, g(-1, -1)))) ? b : e, odd && eq(b, f) ? f : e,
      odd && ((eq(d, b) && !eq(e, g(-1, 1))) || (eq(d, h) && !eq(e, g(-1, -1)))) ? d : e, e, odd && ((eq(b, f) && !eq(e, g(1, 1))) || (eq(h, f) && !eq(e, g(1, -1)))) ? f : e,
      odd && eq(d, h) ? d : e, odd && ((eq(d, h) && !eq(e, g(1, 1))) || (eq(h, f) && !eq(e, g(-1, 1)))) ? h : e, odd && eq(h, f) ? f : e];
    out.forEach((c, k) => t.set(x * 3 + (k % 3), y * 3 + Math.floor(k / 3), c));
  }
  const r = new Px((o.w * 3) >> 1, (o.h * 3) >> 1);
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) r.set(x, y, t.get(x * 2, y * 2));
  return r;
};
export const carved = (face) => { const o = new Px(face.w, face.h); face.d.forEach((c, i) => { if (!c) return; const n = parseInt(c.slice(1, 7), 16), l = ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10; o.d[i] = l > 200 ? '#e4dfe8' : l > 150 ? STONE.hi : l > 95 ? STONE.a : l > 45 ? STONE.lo : '#4a4658'; }); return o; };

export const things = (face) => ({
  interns() { // a parade along the avenue
    const p = scene();
    for (let i = 0; i < 13; i++) { const x = 92 + i * 9, y = 367; p.rect(x, y, 4, 3, '#eeb48e').rect(x, y - 1, 4, 1, '#4a2c22').rect(x, y + 3, 4, 4, i % 3 ? '#5b8bff' : '#ff6fae').rect(x + 1, y + 7, 1, 2, '#26222f').rect(x + 3 - (i & 1), y + 7, 1, 2, '#26222f'); }
    p.rect(86, 358, 1, 18, '#6d4a34').rect(78, 358, 8, 6, '#ff6fae').rect(80, 360, 4, 1, '#ffffff');
    return p.outline(OUT);
  },
  money() { // a giant note towed by a little plane
    const p = scene();
    p.poly([[70, 60], [128, 56], [128, 84], [70, 88]], '#8fd08a').poly([[73, 63], [125, 59], [125, 81], [73, 85]], '#6fbf6a').oval(99, 72, 14, 12, '#d6f5c9');
    const head = face.crop(0, 0, 28, 26); p.stamp(head, 86, 59).text('$', 76, 70, '#2f6a3a').text('$', 117, 67, '#2f6a3a');
    p.line(128, 70, 138, 68, '#fff6e6').rect(139, 65, 14, 5, '#e8505f').rect(139, 65, 14, 1, '#ff8a90').rect(138, 60, 3, 5, '#e8505f').rect(144, 69, 6, 2, '#fff6e6').rect(147, 63, 3, 2, '#5fd0ff').rect(154, 62, 1, 11, '#d8dde8');
    return p.outline(OUT);
  },
  highways() {
    const p = scene(), T = 6;
    const road = (x0, y0, x1, y1) => { const flat = y0 === y1; if (flat) p.rect(x0, y0, x1 - x0, T, '#4a4654').rect(x0, y0, x1 - x0, 1, '#6d6880').rect(x0, y0 + T - 1, x1 - x0, 1, '#37333f'); else p.rect(x0, y0, T, y1 - y0, '#4a4654').rect(x0, y0, 1, y1 - y0, '#6d6880'); };
    const dash = (x0, y0, x1, y1) => { const flat = y0 === y1; for (let q = 4; q < (flat ? x1 - x0 : y1 - y0) - 3; q += 8) flat ? p.rect(x0 + q, y0 + 3, 4, 1, '#ffe9a3') : p.rect(x0 + 3, y0 + q, 1, 4, '#ffe9a3'); };
    const all = [[34, 279, 254, 279], [34, 315, 254, 315], [80, 370, 208, 370], [36, 279, 36, 320], [246, 279, 246, 320], [142, 282, 142, 316]];
    all.forEach((r) => road(...r)); all.forEach((r) => dash(...r));
    for (const x of [36, 142, 246]) for (const y of [279, 315]) p.rect(x, y + 1, T, T - 2, '#4a4654');
    // the one to nowhere: over the beach, out to sea, and stop
    p.rect(252, 279, 26, T, '#4a4654').rect(252, 279, 26, 1, '#d8dde8').rect(252, 284, 26, 1, '#d8dde8').rect(260, 285, 2, 8, '#aab2c4').rect(270, 285, 2, 8, '#aab2c4').rect(278, 280, 1, 2, '#4a4654').rect(278, 283, 2, 1, '#4a4654').rect(272, 274, 6, 5, '#ffd84a').rect(274, 275, 1, 2, OUT).set(274, 278, OUT);
    for (let q = 256; q < 272; q += 8) p.rect(q, 282, 4, 1, '#ffe9a3');
    return p;
  },
  crops() { // pressed into the big wheat field
    const p = scene();
    for (const [r, t] of [[17, 2], [11, 2]]) p.ring(228, 203, r, t, '#8a6a20');
    p.text('$', 223, 198, '#8a6a20', 2);
    for (const [x, y] of [[207, 189], [249, 189], [207, 217], [249, 217]]) p.oval(x, y, 2.5, 2.5, '#8a6a20');
    return p;
  },
  town() {
    const p = scene(), C = ['#ff6fae', '#5fd0ff', '#ffd84a', '#8df07c', '#e07a5f', '#b98bff'];
    [[194, 340], [208, 337], [230, 338], [243, 342]].forEach(([x, y], i) => hut(p, x, y, C[i]));
    p.rect(221, 325, 8, 20, '#fff6e6').rect(226, 325, 3, 20, '#dccfb4').poly([[219, 325], [224.5, 314], [230, 325]], '#5b6bd8').oval(224, 331, 2, 2, '#ffffff').rect(224, 329, 1, 2, OUT).rect(224, 331, 2, 1, OUT);
    [[190, 353], [204, 351], [231, 351], [245, 354]].forEach(([x, y], i) => hut(p, x, y, C[(i + 3) % 6]));
    p.rect(197, 366, 2, 5, '#6d4a34').rect(247, 366, 2, 5, '#6d4a34').rect(188, 354, 70, 13, '#2f7a56').rect(188, 354, 70, 1, '#6fc49a').rect(188, 366, 70, 1, '#1f5a3e');
    return p.outline(OUT);
  },
  anthem() { // three masts of loudspeakers, singing
    const p = scene(), at = [[128, 312], [163, 312], [122, 234]];
    for (const [x, y] of at) {
      for (let j = 0; j < 22; j++) { const r = Math.round(1 + j / 8); p.set(x - r, y - j + 0, '#d8dde8'); p.set(x - 1 - (r >> 1), y - 22 + j, '#d8dde8').set(x + 1 + (r >> 1), y - 22 + j, '#aab2c4'); if (j % 4 === 0) p.rect(x - 1 - (r >> 1), y - 22 + j, 3 + (r >> 1) * 2, 1, '#8a94a8'); }
      for (const j of [22, 29]) p.poly([[x - 7, y - j - 3], [x - 2, y - j - 1], [x - 2, y - j + 1], [x - 7, y - j + 3]], '#ff6fae').poly([[x + 7, y - j - 3], [x + 2, y - j - 1], [x + 2, y - j + 1], [x + 7, y - j + 3]], '#ff6fae').rect(x - 8, y - j - 3, 1, 7, '#ffc0de').rect(x + 8, y - j - 3, 1, 7, '#ffc0de').rect(x - 1, y - j - 2, 3, 5, '#6d6880');
    }
    p.outline(OUT);
    for (const [x, y] of at) for (const s of [-1, 1]) for (const [d, h] of [[11, 3], [14, 5]]) for (let k = -h; k <= h; k++) p.set(x + s * (d + (Math.abs(k) > h - 2 ? -1 : 0)), y - 26 + k, '#ffffffcc');
    return p;
  },
  train() { // a clear line of its own, coast to coast
    const p = scene();
    p.rect(27, 246, 234, 3, '#d8dde8').rect(27, 248, 234, 1, '#8a94a8');
    for (let x = 34; x < 258; x += 16) p.rect(x, 249, 3, 5, '#aab2c4').rect(x + 2, 249, 1, 5, '#7d879c');
    p.rect(92, 236, 112, 10, '#ffffff').poly([[92, 236], [76, 245], [92, 245]], '#ffffff').poly([[204, 236], [220, 245], [204, 245]], '#ffffff').rect(80, 243, 136, 2, '#ff6fae').poly([[91, 238], [85, 241], [91, 241]], '#22405a').poly([[205, 238], [211, 241], [205, 241]], '#22405a');
    for (let x = 96; x < 200; x += 7) p.rect(x, 238, 4, 3, '#22405a').rect(x, 238, 1, 1, '#8fd0f0');
    for (const x of [129, 166]) p.rect(x, 236, 1, 10, '#aab2c4');
    return p.outline(OUT);
  },
  larpland() {
    const p = scene();
    // ferris wheel, then the castle
    p.ring(90, 340, 12, 1, '#b98bff'); for (let k = 0; k < 8; k++) { const q = (k / 8) * Math.PI * 2, x = 90 + Math.cos(q) * 12, y = 340 + Math.sin(q) * 12; p.line(90, 340, x, y, '#dcd0ff').rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, ['#ff6fae', '#ffd84a', '#5fd0ff', '#8df07c'][k % 4]); }
    p.line(90, 340, 85, 364, '#8a94a8', 2).line(90, 340, 95, 364, '#8a94a8', 2);
    p.rect(46, 350, 30, 15, '#ffd6e8').rect(46, 350, 30, 1, '#ffffff');
    for (const [x, h, c] of [[44, 21, '#5b6bd8'], [71, 21, '#5b6bd8'], [51, 28, '#ff6fae'], [64, 28, '#ff6fae'], [57, 34, '#ffd84a']]) { p.rect(x, 365 - h, 7, h, '#ffe6f0').rect(x + 5, 365 - h, 2, h, '#f0b0cc').rect(x + 2, 369 - h, 2, 3, '#5a4f9c'); for (let j = 0; j < 9; j++) p.rect(x + 3 - Math.floor(j / 2), 356 - h + j, 1 + Math.floor(j / 2) * 2, 1, c); }
    p.rect(58, 356, 6, 9, '#7a4a35').rect(60, 356, 1, 9, '#5a3426');
    p.outline(OUT);
    // rollercoaster in front, on proper supports, with a little train
    const rail = (x) => 362 - Math.round(Math.sin((x - 36) / 7) * 7 + 3);
    for (let x = 36; x < 82; x++) { if (x % 5 === 0) p.rect(x, rail(x), 1, 376 - rail(x), '#fff6e6'); }
    for (let x = 36; x < 82; x++) p.rect(x, Math.min(rail(x), rail(x + 1)), 1, Math.abs(rail(x + 1) - rail(x)) + 2, '#e8505f');
    for (const x of [44, 48, 52]) p.rect(x, rail(x) - 3, 3, 3, '#ffd84a').rect(x + 1, rail(x) - 4, 1, 1, '#eeb48e');
    return p;
  },
  flag() {
    const p = scene();
    p.rect(172, 57, 2, 60, '#d8dde8').rect(173, 57, 1, 60, '#aab2c4').oval(172.5, 55, 2, 2, GOLD.a);
    for (let x = 0; x < 56; x++) { const w = Math.round(Math.sin(x / 9) * 2.2); for (const [y, c, d] of [[58, '#ff6fae', '#d9508e'], [70, '#ffffff', '#dfe4ee'], [82, '#5fd0ff', '#3fa8dc']]) p.rect(174 + x, y + w, 1, 12, Math.cos(x / 9) > 0.55 ? d : c); }
    p.stamp(face, 188, 60);
    return p.outline(OUT);
  },
  weather() { // over the neighbours: a tiny island of their own
    const p = scene();
    p.oval(250, 403, 17, 5, '#8fdcee').oval(250, 402, 14, 4, '#f3dfa8').oval(250, 401, 12, 3, '#7bbf68'); hut(p, 244, 401, '#8a94a8');
    const q = scene(); q.oval(250, 379, 16, 5, '#6d7a94').oval(243, 375, 7, 5, '#8a98b4').oval(254, 373, 8, 6, '#7d8aa6').rect(238, 382, 24, 1, '#566380').outline(OUT); p.stamp(q, 0, 0);
    for (let i = 0; i < 12; i++) p.rect(236 + i * 2.6, 386 + ((i * 5) % 9), 1, 4, '#c4f0ff');
    return p.line(261, 385, 257, 391, '#ffd84a', 2).line(257, 391, 262, 391, '#ffd84a').line(262, 391, 258, 398, '#ffd84a', 2);
  },
  ringwall() { // real ring lights: a hollow white hoop on a stand, facing the sea
    const p = scene();
    for (let k = 0; k < 40; k++) {
      const q = (k / 40) * Math.PI * 2 + 0.04; let r = 60; const c = Math.cos(q), s = Math.sin(q);
      while (coast(144 + c * r, 236 + s * r) < 0.965) r++;
      const x = Math.round(144 + c * r), y = Math.round(236 + s * r);
      if (y > 350 && x < 222) continue;
      p.rect(x, y - 3, 1, 5, OUT).set(x - 1, y + 2, OUT).set(x + 1, y + 2, OUT);
      p.ring(x, y - 7, 4.4, 1, '#ffb8dc').ring(x, y - 7, 3.4, 1.2, '#ffffff');
    }
    return p;
  },
  volcano() {
    const p = scene();
    for (let j = 0; j < 46; j++) { const half = 8 + (j / 46) ** 1.4 * 24 + (mix(j >> 1, 3) % 2); for (let i = Math.round(66 - half); i <= 66 + half; i++) p.set(i, 122 + j, i < 66 + Math.sin(j / 5) * 3 ? ((i + j * 2) % 11 === 0 ? '#96605a' : '#7a4a48') : '#5a3438'); }
    p.outline(OUT).oval(66, 122, 8, 2, '#ff8a3d').oval(66, 122, 5, 1, '#ffd84a');
    for (const [x0, n, k] of [[62, 24, 0.3], [70, 32, 0.9], [66, 16, 2]]) for (let j = 0; j < n; j++) p.rect(x0 + Math.round(Math.sin(j / 5 + k) * 2 + (x0 - 66) * j * 0.05), 123 + j, 2, 1, j % 7 < 2 ? '#ffd84a' : '#ff8a3d');
    // the VIP terrace: rope, sofa, bottle
    p.rect(44, 157, 24, 4, '#26222f').rect(44, 156, 24, 1, '#ff6fae'); for (const x of [45, 52, 59, 66]) p.rect(x, 149, 1, 7, GOLD.a); for (let x = 46; x < 66; x++) if ((x - 45) % 7) p.set(x, 151 + ((x - 45) % 7 === 3 || (x - 45) % 7 === 4 ? 1 : 0), '#e8384f');
    p.rect(54, 153, 5, 3, '#b98bff').rect(62, 152, 1, 4, '#8df07c');
    return p.oval(68, 114, 5, 3, '#6d6880').oval(74, 107, 6, 4, '#8a859c').oval(80, 99, 5, 3, '#a8a3b8').rect(58, 116, 2, 2, '#ff8a3d').rect(75, 117, 2, 2, '#ffd84a').set(62, 111, '#ffd84a');
  },
  mount() { // the middle mountain, with his face carved into it
    const p = scene();
    for (let j = 0; j < 80; j++) {
      const half = j < 12 ? 7 + j * 1.25 : 21 + (j - 12) * 0.36 + (j > 52 ? (j - 52) * 0.75 : 0), n = (mix(j >> 1, 7) % 4) - 1;
      for (let i = Math.round(142 - half - n); i <= 142 + half + (mix(j >> 1, 9) % 4); i++) p.set(i, 86 + j, i < 158 + Math.sin(j / 6) * 3 ? ((i * 3 + j) % 19 === 0 ? STONE.hi : STONE.a) : ((i + j * 2) % 13 === 0 ? STONE.dk : STONE.lo));
    }
    // cracks down the rock, snow on the hair, rubble and pines at the foot
    for (const [x, y, n] of [[126, 140, 18], [160, 116, 26], [152, 146, 14]]) for (let j = 0; j < n; j++) p.set(x + Math.round(Math.sin(j / 3) * 1.5), y + j, STONE.dk);
    p.stamp(grow(carved(face)), 121, 92);
    for (let i = 128; i < 160; i++) { const y = 86 + Math.max(0, Math.round((Math.abs(i - 142) - 7) / 1.25)); p.rect(i, y, 1, 3 + (mix(i, 1) % 3), i < 150 ? '#ffffff' : '#c8d6ea'); }
    p.outline(STONE.dk);
    for (let i = 0; i < 15; i++) p.oval(112 + i * 4.4, 164 + (mix(i, 5) % 4), 2 + (i % 2), 1.6, i % 3 ? STONE.a : STONE.lo);
    for (const [x, y] of [[110, 168], [118, 171], [168, 171], [176, 167], [184, 170]]) pine(p, x, y);
    return p;
  },
  launchpad() {
    const p = scene();
    p.poly([[206, 170], [212, 162], [252, 162], [258, 170]], '#8a94a8').rect(206, 169, 52, 3, '#66708a').rect(212, 162, 40, 1, '#c4d2e6'); for (let x = 208; x < 256; x += 8) p.rect(x, 170, 4, 1, '#ffd84a');
    for (let y = 112; y < 162; y++) p.set(243, y, '#e8505f').set(249, y, '#e8505f').set(243 + ((y * 1) % 7), y, '#c23848'); p.rect(242, 110, 9, 2, '#e8505f').rect(246, 104, 1, 6, '#e8505f');
    for (const y of [122, 140]) p.rect(234, y, 9, 2, '#d8dde8');
    p.rect(222, 116, 12, 40, '#ffffff').rect(230, 116, 4, 40, '#c9cfdb').rect(222, 134, 12, 2, '#ff6fae').rect(222, 150, 12, 2, '#ff6fae');
    for (let j = 0; j < 16; j++) { const r = Math.round(Math.sqrt(j / 16) * 6); p.rect(228 - r, 100 + j, r * 2, 1, '#ff6fae').rect(228, 100 + j, r, 1, '#d9508e'); }
    p.poly([[222, 142], [215, 157], [222, 157]], '#ff6fae').poly([[233, 142], [240, 157], [233, 157]], '#d9508e').oval(227.5, 124, 3, 3, '#26405a').oval(227.5, 124, 2, 2, '#5fd0ff').rect(224, 156, 8, 4, '#6d6880');
    p.outline(OUT);
    return p.oval(214, 160, 4, 2, '#ffffffcc').oval(242, 160, 4, 2, '#ffffffcc');
  },
});

/** Little boats, so the map is never still. */
export function boats(f) {
  const p = scene();
  for (const [x, y, c] of [[30, 392, '#ff6b5e'], [54, 402, '#8df07c'], [150, 40, '#ffd84a']]) p.rect(x, y + 5 + f, 13, 2, '#f4efe4').rect(x + 1, y + 7 + f, 11, 1, '#a87345').rect(x + 6, y - 5 + f, 1, 10, '#7a5236').poly([[x + 8, y - 5 + f], [x + 13, y + 3 + f], [x + 8, y + 3 + f]], c).poly([[x + 4, y - 2 + f], [x + 4, y + 3 + f], [x + 1, y + 3 + f]], '#ffffff');
  return p.outline(OUT);
}

/** The picture in menus: the land plus the places you own. */
export const thumb = (id) => { const p = land(); if (id !== 'country') p.stamp(places.farmbelt(), 0, 0); if (id === 'capital') p.stamp(places.capital(), 0, 0); return p.crop(0, 180, W, 200); };
