// The Galaxy and Universe stages. Scene is 144x208; with a menu open only y 80-170 shows,
// and tall phones hide 8 pixels on each side.
import { GOLD, OUT, small } from './city.mjs';
import { cut, EMPIRE } from './planet.mjs';
import { Px } from './px.mjs';

const W = 144, H = 208, scene = () => new Px(W, H), RAD = Math.PI / 180;
const own = (draw, line = OUT) => { const p = new Px(18, 18); draw(p); return p.outline(line); };
const lum = (c) => { const n = parseInt(c.slice(1, 7), 16); return ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10; };
/** Repaint a picture in a few shades, light to dark. */
const shades = (o, cols) => { const r = new Px(o.w, o.h); o.d.forEach((c, i) => { if (c) { const l = lum(c); r.d[i] = cols[l > 200 ? 0 : l > 150 ? 1 : l > 95 ? 2 : l > 45 ? 3 : 4]; } }); return r; };
const twice = (o) => { const r = new Px(o.w * 2, o.h * 2); for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) r.set(x, y, o.get(x >> 1, y >> 1)); return r; };
const stars = (p, n, cols, seed) => { for (let i = 0; i < n; i++) p.set((i * 61 + i * i * seed) % W, (i * 43 + i * i * 5) % H, cols[i % cols.length]); return p; };
const sparkle = (p, x, y, c, r = 1) => { p.set(x, y, '#ffffff'); for (let k = 1; k <= r; k++) p.set(x + k, y, c).set(x - k, y, c).set(x, y + k, c).set(x, y - k, c); return p; };
const plate = (c, d) => () => scene().rect(30, 186, 84, 13, '#241a3a').rect(30, 186, 84, 1, c).rect(30, 198, 84, 1, d).rect(28, 188, 2, 9, c).rect(114, 188, 2, 9, c).outline(OUT);

/** One tiny badge per business, in the usual order. */
const BADGE = [
  ['.....', '#...#', '#####', '#...#', '.....'], ['#####', '#.#.#', '#####', '#...#', '#####'], ['#....', '###..', '#####', '###..', '#....'],
  ['#.#.#', '#####', '.###.', '.###.', '.###.'], ['...##', '#####', '#####', '.#.##', '.#...'], ['....#', '..#.#', '..#.#', '#.#.#', '#.#.#'],
  ['..#..', '#####', '#.#.#', '#####', '.#.#.'], ['..#..', '#####', '.###.', '.###.', '....#'], ['.#.#.', '#...#', '#...#', '#...#', '.#.#.'], ['.###.', '#...#', '#.#.#', '#...#', '.###.'],
];
const badge = (p, i, x, y, c) => { BADGE[i].forEach((row, j) => [...row].forEach((b, k) => b === '#' && p.set(x + k, y + j, c))); return p; };
const mix = (c, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

// ================================================================ GALAXY

const GX = 72, GY = 124;
/** Paints a spiral galaxy. Colours run from the middle out. */
function swirl(p, cx, cy, rx, ry, tilt, cols, turns = 4.2) {
  const cs = Math.cos(tilt), sn = Math.sin(tilt);
  for (let y = Math.floor(cy - rx); y <= cy + rx; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const dx = x - cx, dy = y - cy, u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry, r = Math.hypot(u, v);
    if (r > 1) continue;
    const arm = (Math.cos(2 * Math.atan2(v, u) - turns * Math.log(r + 0.12) * 1.6) + 1) / 2, b = (1 - r) * 0.75 + arm * (0.62 - r * 0.28) * (1 - r ** 6) + ((x + y) % 2) * 0.07;
    const k = r < 0.12 ? 0 : b > 0.98 ? 1 : b > 0.78 ? 2 : b > 0.6 ? 3 : b > 0.44 ? 4 : b > 0.3 && (x + y) % 2 ? 5 : -1;
    if (k >= 0) p.set(x, y, cols[k]);
  }
  return p;
}
const PINK = ['#fff8e0', '#ffe3b8', '#ff9ccc', '#b070e8', '#6a4fc0', '#46368c'], BLUE = ['#ffffff', '#d6f4ff', '#7fd0ff', '#4f8ae0', '#3a5ab0', '#2c3f80'];

export function deepspace() {
  const p = scene().bands(0, 0, W, H, ['#140c2c', '#1c1040', '#28154e', '#1c1040', '#140c2c']);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = Math.sin(x / 17 + y / 29) + Math.sin(y / 13 - x / 31) + Math.sin((x + y) / 23); if (k > 1.7 && (x + y) % 2) p.set(x, y, '#3a1f66'); }
  stars(p, 190, ['#ffffff', '#c9b6ff', '#8a7ab8', '#ffe9a3', '#9fd8ff'], 3);
  for (const [x, y] of [[16, 90], [130, 104], [90, 20], [40, 180], [118, 190], [24, 40]]) sparkle(p, x, y, '#a890e0', 2);
  return p;
}
export const galaxy = () => swirl(scene(), GX, GY, 47, 29, -0.28, PINK);
/** Stars along the arms, taking turns. */
export function twinkle(f) {
  const p = scene();
  for (let i = 0; i < 44; i++) { const q = i * 2.4, r = 8 + ((i * 17) % 34), x = Math.round(GX + Math.cos(q) * r), y = Math.round(GY + Math.sin(q) * r * 0.6 - Math.cos(q) * r * 0.28); if (i % 2 === f) (i % 5 ? p.set(x, y, '#ffffff') : sparkle(p, x, y, '#ffd6ea')); }
  return p;
}

export const galaxyPlaces = {
  spiral() { // little villas with a gate, along the arms
    const p = scene();
    for (const [x, y, c] of [[42, 128, '#ff9ccc'], [52, 141, '#7fe8e0'], [70, 144, '#ffd84a'], [92, 134, '#ff9ccc'], [101, 116, '#7fe8e0'], [90, 105, '#ffd84a'], [54, 108, '#c79bff']]) p.rect(x, y - 3, 6, 4, '#fff6e6').rect(x - 1, y - 5, 8, 2, c).rect(x + 1, y - 2, 1, 2, '#5fb7e0').rect(x + 4, y - 2, 1, 3, '#7a4a35');
    p.rect(30, 113, 2, 10, GOLD.a).rect(39, 113, 2, 10, GOLD.a).rect(30, 112, 11, 2, GOLD.h).rect(33, 115, 1, 8, GOLD.d).rect(35, 115, 1, 8, GOLD.d).rect(37, 115, 1, 8, GOLD.d);
    return p.outline(OUT);
  },
  core() {
    const p = scene();
    for (let k = 0; k < 16; k++) { const q = k * 22.5 * RAD, n = k % 2 ? 11 : 17; for (let r = 7; r < n; r++) if (r % 2 || r < 11) p.set(GX + Math.cos(q) * r, GY + Math.sin(q) * r * 0.75, '#ffe08a'); }
    return p.oval(GX, GY, 8, 6, '#ffd84a').oval(GX, GY, 6, 4, '#fff3c4').oval(GX, GY, 3, 2, '#ffffff');
  },
  galaxy: plate('#ff9ccc', '#a84f88'), // the name goes on it
};

const ORBIT = [22, 50, 78, 104, 132, 228, 256, 282, 310, 338];
/** A federation is a planet with its badge. From level 25 it is bigger and has a ring. */
export function federation(i, tier) {
  const q = (ORBIT[i] - 90) * RAD, x = Math.round(GX + Math.cos(q) * 53), y = Math.round(GY + Math.sin(q) * 46), [c, hi] = EMPIRE[i];
  return world(scene(), i, x, y, tier ? 8 : 5.5, tier, c, hi).outline(OUT);
}
function world(p, i, x, y, r, tier, c, hi) {
  p.oval(x, y, r, r, mix(c, 0.72)).oval(x - 1, y - 1, r - 1, r - 1, c).oval(x - r * 0.35, y - r * 0.4, r * 0.4, r * 0.35, hi);
  badge(p, i, x - 2, y - 2, '#2a1f3d');
  if (tier) for (let k = 0; k < 90; k++) { const a = k * 4 * RAD, u = Math.cos(a) * (r + 5), v = Math.sin(a) * 3.2 - Math.cos(a) * 2; if (Math.sin(a) > -0.1 || Math.abs(u) > r) p.set(x + u, y + 4 + v, hi); }
  return p;
}

const bigDollar = (p, x, y, c) => p.rect(x + 2, y, 12, 4, c).rect(x, y + 2, 4, 8, c).rect(x + 2, y + 8, 10, 4, c).rect(x + 10, y + 10, 4, 8, c).rect(x, y + 16, 12, 4, c).rect(x + 6, y - 3, 3, 26, c);
export const galaxyThings = (face) => ({
  starname() { // a face in profile, dot to dot
    const p = scene(), c = '#8f9cf0', join = (pts) => { for (let k = 0; k + 1 < pts.length; k++) p.line(...pts[k], ...pts[k + 1], c); return pts; };
    const pts = [...join([[17, 10], [35, 9], [39, 15], [38, 35], [31, 41], [18, 41], [17, 35], [14, 32], [16, 29], [11, 27], [16, 20], [17, 10]]), ...join([[15, 19], [26, 19], [26, 24], [17, 24]]), ...join([[26, 20], [36, 20]])];
    for (const [x, y] of pts) sparkle(p, x, y, '#fff3b0');
    return p;
  },
  spaceyacht() {
    const p = scene();
    p.poly([[96, 22], [134, 20], [127, 30], [102, 30]], '#ffffff').rect(100, 25, 30, 1, '#ff6fae').poly([[104, 21], [108, 15], [122, 15], [126, 20]], '#e6ecf6').rect(109, 17, 13, 2, '#22405a').rect(112, 11, 7, 4, '#ffffff').rect(118, 6, 1, 5, '#8a94a8').rect(119, 6, 4, 2, '#ff6fae').rect(92, 23, 5, 5, '#8a94a8').rect(88, 24, 4, 3, '#ffb35c').rect(86, 25, 2, 1, '#ff6b5e');
    return p.outline(OUT);
  },
  beltbuckle() {
    const p = scene();
    for (let k = 0; k < 74; k++) { const a = (14 + k * 2.05) * RAD, r = k % 3, x = GX + Math.cos(a) * 62, y = GY + 4 + Math.sin(a) * 34; p.oval(x, y + (k % 2), 1 + (r ? 0 : 1), 1, ['#a98a6a', '#8a6c50', '#c9a884'][r]); }
    p.rect(64, 151, 17, 13, GOLD.a).rect(64, 151, 17, 2, GOLD.h).rect(64, 162, 17, 2, GOLD.d).rect(67, 154, 11, 7, '#4a3426').text('$', 71, 155, GOLD.h);
    return p.outline(OUT);
  },
  alienfans() {
    const p = scene();
    for (const [x, y, c] of [[13, 172, '#8df07c'], [22, 169, '#7fe8e0'], [31, 172, '#c79bff']]) p.rect(x, y, 6, 5, c).rect(x + 1, y + 5, 4, 5, c).rect(x + 1, y + 1, 1, 2, OUT).rect(x + 4, y + 1, 1, 2, OUT).set(x + 2, y + 4, OUT).set(x + 3, y + 4, OUT).rect(x + 2, y - 3, 1, 3, c).rect(x - 1, y + 3, 2, 1, c).rect(x - 1, y - 1, 1, 4, c).rect(x + 6, y - 1, 1, 5, c);
    return p.outline(OUT);
  },
  lampshade() {
    const p = scene();
    for (let k = 0; k < 9; k++) { const a = (20 + k * 17.5) * RAD; p.line(118 + Math.cos(a) * 11, 56 + Math.sin(a) * 11, 118 + Math.cos(a) * 15, 56 + Math.sin(a) * 15, '#ffd84a'); }
    p.oval(118, 56, 9, 9, '#ffd84a').oval(117, 57, 6, 6, '#fff3c4').poly([[111, 38], [125, 38], [132, 55], [104, 55]], '#ff9ccc').rect(105, 53, 27, 2, '#fff6e6').poly([[121, 39], [125, 39], [131, 53], [124, 53]], '#e070a8').rect(117, 34, 2, 4, GOLD.a);
    return p.outline(OUT);
  },
  pluto() {
    const p = scene();
    p.oval(23, 62, 9, 9, '#c9a88a').oval(21, 60, 7, 7, '#e6cbb0').oval(23, 65, 3, 3, '#fff3e6').oval(27, 64, 3, 3, '#fff3e6').poly([[20, 66], [30, 66], [25, 70]], '#fff3e6').rect(23, 44, 1, 10, '#d8dde8').rect(24, 44, 9, 5, '#ff6fae').rect(26, 46, 5, 1, '#ffffff');
    return p.outline(OUT);
  },
  supernova() {
    const p = scene();
    for (let k = 0; k < 24; k++) { const a = k * 15 * RAD, n = [16, 9, 12][k % 3]; p.line(50, 54, 50 + Math.cos(a) * n, 54 + Math.sin(a) * n, ['#ff8ac6', '#ffd84a', '#7fe8e0'][k % 3]); }
    p.oval(50, 54, 6, 6, '#ffd84a').oval(50, 54, 4, 4, '#ffffff');
    for (let k = 0; k < 10; k++) { const a = k * 36 * RAD; p.set(50 + Math.cos(a) * 18, 54 + Math.sin(a) * 18, '#ffffff'); }
    return p;
  },
  starlogo() {
    const p = scene();
    bigDollar(p, 78, 47, '#8df07c');
    p.outline('#2c7a4a');
    for (const [x, y] of [[81, 51], [90, 50], [80, 56], [88, 59], [91, 63], [82, 67], [86, 45]]) p.set(x, y, '#ffffff');
    return p;
  },
  wormhole() {
    const p = scene();
    for (let y = 154; y < 184; y++) for (let x = 104; x < 134; x++) { const dx = x - 121, dy = (y - 171) * 0.9, r = Math.hypot(dx, dy); if (r > 11) continue; const k = Math.sin(Math.atan2(dy, dx) * 2 + r * 0.95); p.set(x, y, r < 2.4 ? '#ffffff' : k > 0.35 ? '#7fe8e0' : k > -0.4 ? '#5b6bd8' : '#3a2a80'); }
    p.outline('#c79bff');
    return p.rect(106, 183, 30, 3, '#8a94a8').rect(106, 183, 30, 1, '#d8dde8');
  },
  ufos() {
    const p = scene();
    for (let y = 172; y < 183; y++) { const w = 4 + (y - 172) * 0.5; for (let x = Math.round(52 - w); x <= 52 + w; x++) if ((x + y) % 2) p.set(x, y, '#d6ffc9aa'); }
    const s = scene().oval(52, 164, 5, 4, '#9fe8ff').oval(52, 168, 12, 3, '#c4cbe0').rect(42, 168, 21, 1, '#8a94a8').set(44, 169, '#ff6fae').set(49, 170, '#ffd84a').set(55, 170, '#8df07c').set(60, 169, '#ff6fae').rect(48, 176, 7, 4, '#ffffff').rect(50, 176, 2, 2, '#3a3350').rect(54, 175, 3, 3, '#ffffff').rect(48, 180, 1, 2, '#ffffff').rect(53, 180, 1, 2, '#ffffff').set(56, 177, '#ff9ccc');
    return p.stamp(s.outline(OUT), 0, 0);
  },
  infinitypool() {
    const p = scene();
    p.oval(GX, GY, 19, 9, '#ff8a3d').oval(GX, GY, 17, 8, '#ffd84a').oval(GX, GY, 15, 7, '#fff3c4').oval(GX, GY - 1, 12, 9, '#ffb35c').oval(GX, GY - 1, 10, 8, '#0b0716');
    p.oval(GX, GY + 4, 14, 2, '#5fd0ff').rect(GX - 10, GY + 3, 6, 1, '#d6f4ff').rect(GX + 3, GY + 4, 5, 1, '#d6f4ff');
    p.rect(GX + 13, GY - 3, 1, 9, '#ffffff').rect(GX + 16, GY - 3, 1, 9, '#ffffff').rect(GX + 13, GY - 1, 4, 1, '#ffffff').rect(GX + 13, GY + 2, 4, 1, '#ffffff');
    p.rect(GX - 4, GY + 1, 3, 2, '#eeb48e').rect(GX - 5, GY + 3, 5, 1, '#ff6fae');
    return p.outline(OUT);
  },
  galaxychain() {
    const p = scene();
    for (const [x0, x1, y1] of [[5, 26, 116], [139, 118, 104]]) for (let y = 0; y < y1; y += 5) { const x = Math.round(x0 + ((x1 - x0) * y) / y1); p.oval(x, y + 2, 2, 2, GOLD.a).set(x, y + 2, null).set(x - 1, y + 1, GOLD.h).set(x + 1, y + 3, GOLD.d); }
    return p.outline('#5a3a10');
  },
  nebulaface: () => { const f = shades(face, ['#ffe3f4', '#ffb0dc', '#e070c8', '#8f4fc0', '#4a2c88']), p = scene(); for (let y = 0; y < 208; y++) for (let x = 40; x < 112; x++) { const k = Math.hypot((x - 65) / 23, (y - 22) / 24); if (k < 1 && k > 0.5 && ((x + y) % 2 || k < 0.7)) p.set(x, y, k < 0.75 ? '#8f4fc0' : '#5a3a9c'); } p.stamp(f, 50, 5); for (const [x, y] of [[54, 12], [72, 9], [62, 30], [74, 26]]) sparkle(p, x, y, '#ffffff'); return p; },
  andromeda: () => { const p = swirl(scene(), 118, 84, 23, 12, 0.5, BLUE, 3.6); for (let k = 0; k < 8; k++) sparkle(p, 98 + ((k * 7) % 14), 92 + ((k * 5) % 13), '#ffd84a'); return p; },
});

// ================================================================ UNIVERSE

const UX = 72, UY = 126, UR = 36;
export function voidspace() {
  const p = scene().bands(0, 0, W, H, ['#0a1420', '#0d1c2c', '#12263a', '#0d1c2c', '#0a1420']);
  // the web everything hangs in
  const knots = Array.from({ length: 34 }, (_, i) => [(i * 47 + 11) % W, (i * 71 + i * i * 3) % H]);
  knots.forEach(([x, y], i) => knots.forEach(([a, b], j) => { if (j > i && Math.hypot(a - x, b - y) < 34) { const n = Math.max(Math.abs(a - x), Math.abs(b - y)); for (let k = 0; k < n; k++) if (k % 2) p.set(x + ((a - x) * k) / n, y + ((b - y) * k) / n, '#1f4058'); } }));
  for (const [x, y] of knots) p.set(x, y, '#5fa0b0').set(x + 1, y, '#2f6478').set(x - 1, y, '#2f6478').set(x, y + 1, '#2f6478').set(x, y - 1, '#2f6478');
  return stars(p, 90, ['#3f7088', '#7fc8d0', '#2f5468'], 7);
}
const inside = (x, y) => Math.hypot(x - UX, y - UY) <= UR;
export function bubble() {
  const p = scene();
  for (let y = UY - UR - 3; y <= UY + UR + 3; y++) for (let x = UX - UR - 3; x <= UX + UR + 3; x++) {
    const d = Math.hypot(x - UX, y - UY), k = Math.sin(x / 9 + y / 14) + Math.sin(y / 8 - x / 13) + ((x + y) % 2) * 0.25;
    if (d > UR + 2.3) continue;
    p.set(x, y, d > UR + 1 ? '#7fe8e066' : d > UR ? '#c9fff6' : d > UR - 2 ? '#3f8fb0' : k > 1.2 ? '#7a3f98' : k > 0.4 ? '#4f3490' : k > -0.7 ? '#2f2a78' : '#1f1c58');
  }
  for (let i = 0; i < 80; i++) { const x = UX - 34 + ((i * 29) % 69), y = UY - 34 + ((i * 47) % 69); if (Math.hypot(x - UX, y - UY) < UR - 3) p.set(x, y, ['#ffffff', '#c9b6ff', '#ffe9a3'][i % 3]); }
  const g = scene();
  swirl(g, 56, 114, 11, 6, -0.4, PINK, 3); swirl(g, 90, 121, 10, 6, 0.5, BLUE, 3); swirl(g, 66, 143, 10, 5, 0.2, ['#fff8e0', '#ffe9a3', '#ffc27a', '#e0803a', '#a04a40', '#6a3040'], 3); swirl(g, 78, 102, 7, 4, -0.2, BLUE, 3); swirl(g, 91, 143, 7, 4, -0.5, PINK, 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = g.get(x, y); if (c && inside(x, y)) p.set(x, y, c); }
  return glare(p);
}
const glare = (p) => { for (let k = 0; k < 40; k++) { const a = (200 + k * 1.6) * RAD; p.set(UX + Math.cos(a) * (UR - 4), UY + Math.sin(a) * (UR - 4), '#e6fffb').set(UX + Math.cos(a) * (UR - 5), UY + Math.sin(a) * (UR - 5), '#a8e8f0'); } return p.rect(49, 145, 2, 2, '#a8e8f0'); };
/** Light running along the web. */
export function sparks(f) {
  const p = scene();
  for (let i = 0; i < 34; i++) { const x = (i * 47 + 11) % W, y = (i * 71 + i * i * 3) % H; if (i % 2 === f && !inside(x, y)) sparkle(p, x, y, '#7fe8e0', i % 4 ? 1 : 2); }
  for (let i = 0; i < 26; i++) { const x = UX - 30 + ((i * 23) % 61), y = UY - 30 + ((i * 37) % 61); if (i % 2 === f && Math.hypot(x - UX, y - UY) < UR - 5) sparkle(p, x, y, '#ffffff'); }
  return p;
}

export const universePlaces = {
  edge() { // a boardwalk at the end of everything
    const p = scene();
    p.rect(0, 203, W, 5, '#a8744a').rect(0, 203, W, 1, '#d8a070');
    for (let x = 0; x < W; x += 9) p.rect(x, 204, 1, 4, '#7a5236').rect(x + 3, 196, 1, 7, '#f4efe4');
    p.rect(0, 196, W, 1, '#f4efe4').rect(0, 199, W, 1, '#d9cfc0');
    for (const [x, c] of [[14, '#ff6fae'], [118, '#5fd0ff']]) p.line(x, 193, x + 5, 201, c, 2).rect(x + 5, 200, 7, 2, c).rect(x + 4, 202, 1, 2, '#7a5236').rect(x + 10, 202, 1, 2, '#7a5236');
    return p.outline(OUT);
  },
  outside() { // a door, slightly open. Stairs go down.
    const p = scene();
    for (let y = 150; y < 186; y++) for (let x = 100; x < 144; x++) if (Math.hypot(x - 121, (y - 169) * 0.8) < 17 && (x + y) % 2) p.set(x, y, '#ffb35c66');
    const d = scene().rect(112, 154, 18, 30, '#7a4a35').rect(114, 156, 14, 28, '#ffd08a').rect(114, 172, 14, 3, '#e0a050').rect(116, 175, 12, 3, '#c08040').rect(118, 178, 10, 3, '#a06830').rect(120, 181, 8, 3, '#7a4a28').rect(119, 159, 6, 5, '#8a5a40').rect(120, 160, 4, 3, '#eeb48e').poly([[106, 152], [113, 156], [113, 184], [106, 188]], '#a8744a').rect(108, 158, 3, 9, '#8a5a38').rect(108, 172, 3, 9, '#8a5a38').set(111, 170, GOLD.h).rect(114, 182, 5, 2, '#ff6b5e');
    return p.stamp(d.outline(OUT), 0, 0);
  },
  universe: plate('#7fe8e0', '#3a8a98'),
};

const NODES = [34, 60, 84, 108, 132, 228, 252, 276, 300, 326];
/** A reality is a small universe on a thread. From level 25 it is bigger and glows. */
export function reality(i, tier) {
  const q = (NODES[i] - 90) * RAD, x = Math.round(UX + Math.cos(q) * 54), y = Math.round(UY + Math.sin(q) * 52), [c, hi] = EMPIRE[i], p = scene();
  for (let r = UR + 1; r < 52; r++) p.set(UX + Math.cos(q) * r, UY + Math.sin(q) * r, r % 2 ? hi : c);
  return orb(p, i, x, y, tier ? 9 : 6, tier, c, hi);
}
function orb(p, i, x, y, r, tier, c, hi) {
  if (tier) for (let b = -13; b <= 13; b++) for (let a = -13; a <= 13; a++) { const d = Math.hypot(a, b); if (d > r + 1 && d < r + 3.6 && (a + b) % 2 === 0) p.set(x + a, y + b, c); }
  p.oval(x, y, r + 1, r + 1, OUT).oval(x, y, r, r, hi).oval(x, y, r - 1, r - 1, mix(c, 0.42)).oval(x - 1, y - 1, r - 2.4, r - 2.4, mix(c, 0.6));
  badge(p, i, x - 2, y - 2, '#ffffff');
  if (tier) p.set(x - 5, y - 4, hi).set(x + 5, y - 3, hi).set(x + 4, y + 5, hi).set(x - 4, y + 5, hi);
  return p.set(x - r + 3, y - r + 3, '#ffffff');
}

export const universeThings = (face) => ({
  spares() {
    const p = scene();
    for (const [x, y, r, c, d] of [[20, 34, 7, '#ff9ccc', '#8a3f78'], [34, 44, 8, '#8df07c', '#2f6a48'], [19, 52, 6, '#ffd84a', '#8a5f20']]) p.oval(x, y, r, r, c).oval(x, y, r - 1, r - 1, d).oval(x, y, r - 4, 1, c).set(x, y, '#ffffff').set(x - 2, y - 3, '#ffffff').set(x + 2, y + 3, c).rect(x - r + 2, y - 2, 1, 2, '#ffffff');
    return p.outline(OUT);
  },
  bigbang() {
    const p = scene();
    for (let k = 0; k < 32; k++) { const a = k * 11.25 * RAD, n = [30, 15, 22, 15][k % 4]; for (let r = 4; r < n; r++) if (r < n * 0.6 || r % 2) p.set(UX + Math.cos(a) * r, UY + Math.sin(a) * r, r < n * 0.4 ? '#fff3c4' : r < n * 0.7 ? '#ffd84a' : '#ff8a3d'); }
    return p.oval(UX, UY, 7, 7, '#ffd84a').oval(UX, UY, 5, 5, '#fff3c4').oval(UX, UY, 3, 3, '#ffffff');
  },
  autograph() {
    const p = scene(), c = '#ff8ac6', pts = [[76, 152], [79, 141], [82, 152], [85, 145], [87, 151], [89, 146], [91, 151], [93, 146], [95, 150], [100, 146]];
    for (let k = 0; k + 1 < pts.length; k++) p.line(...pts[k], ...pts[k + 1], c);
    return p.line(74, 155, 98, 152, c, 1).outline('#5a1f48');
  },
  timewatch() {
    const p = scene();
    p.rect(114, 6, 10, 30, GOLD.d).rect(115, 6, 8, 30, GOLD.a).rect(115, 9, 8, 1, GOLD.d).rect(115, 32, 8, 1, GOLD.d).oval(119, 21, 10, 10, GOLD.a).oval(119, 21, 8, 8, '#f4fbff').rect(119, 15, 1, 7, OUT).rect(119, 21, 5, 1, OUT).rect(129, 20, 2, 3, GOLD.h);
    for (const [x, y] of [[119, 14], [119, 28], [112, 21], [126, 21]]) p.set(x, y, GOLD.d);
    p.outline(OUT);
    for (const [x, y] of [[106, 12], [132, 30], [108, 33]]) sparkle(p, x, y, '#fff3b0', 2);
    return p;
  },
  goldinfinity() {
    const p = scene();
    p.ring(19, 15, 6, 3, GOLD.a).ring(33, 15, 6, 3, GOLD.a).line(23, 11, 29, 18, GOLD.a, 3).ring(19, 14, 6, 1, GOLD.h).ring(33, 14, 6, 1, GOLD.h);
    return p.outline(OUT);
  },
  hands() {
    const p = scene(), s = '#eeb48e', d = '#c98a68', n = '#ff6fae';
    for (const m of [1, -1]) {
      const X = (x) => UX + m * x;
      p.poly([[X(2), 184], [X(2), 172], [X(14), 170], [X(26), 158], [X(31), 160], [X(24), 176], [X(14), 184]], s).poly([[X(2), 184], [X(2), 180], [X(14), 180], [X(24), 174], [X(14), 184]], d);
      for (const [a, b] of [[30, 154], [35, 147], [38, 139]]) p.line(X(a - 6), b + 14, X(a), b, s, 3).rect(X(a), b - 1, 3, 3, n);
    }
    return p.outline(OUT);
  },
  parking() {
    const p = scene();
    p.poly([[106, 60], [134, 60], [130, 68], [102, 68]], '#4a4654').line(111, 60, 107, 68, '#ffffff').line(131, 60, 127, 68, '#ffffff').rect(112, 60, 15, 4, '#a6e22e').rect(115, 57, 8, 3, '#7fe8e0').oval(115, 64, 1, 1, OUT).oval(124, 64, 1, 1, OUT).rect(130, 46, 1, 15, '#8a94a8').rect(125, 41, 10, 9, '#3a6ad8').text('P', 129, 43, '#ffffff');
    p.outline(OUT);
    return p.rect(109, 59, 2, 1, '#a6e22e88').rect(108, 62, 3, 1, '#a6e22e88');
  },
  rainbow() { // round the whole universe, then into the garage
    const p = scene();
    ['#ff6b5e', '#ffb35c', '#ffe08a', '#8df07c', '#5fd0ff', '#c79bff'].forEach((c, k) => { for (let a = 125; a <= 405; a += 0.5) p.set(UX + Math.cos(a * RAD) * (45 - k), UY + Math.sin(a * RAD) * (45 - k), c); for (let y = 160; y < 176; y++) p.set(45 - k - (y - 160) * 1.1, y, c).set(46 - k - (y - 160) * 1.1, y, c); });
    const g = scene().rect(13, 172, 20, 13, '#f4efe4').poly([[11, 172], [23, 164], [35, 172]], '#c9545a').rect(16, 176, 14, 9, '#8a94a8').rect(16, 178, 14, 1, '#c4cbe0').rect(16, 181, 14, 1, '#c4cbe0');
    return p.stamp(g.outline(OUT), 0, 0);
  },
  dice() {
    const p = scene();
    const die = (x, y, c, d, pips) => { p.rect(x, y, 11, 11, c).rect(x + 9, y, 2, 11, d).rect(x, y + 9, 11, 2, d); for (const [a, b] of pips) p.rect(x + a, y + b, 2, 2, OUT); };
    const six = [[1, 1], [1, 4], [1, 7], [6, 1], [6, 4], [6, 7]];
    die(12, 66, '#ffffff', '#c4cbe0', six); die(25, 63, '#ff6fae', '#b84f80', six);
    return p.outline(OUT);
  },
  boxcat() {
    const p = scene(), f = '#e0954a';
    p.poly([[90, 172], [90, 165], [94, 169]], f).poly([[101, 172], [101, 165], [97, 169]], f).rect(89, 169, 13, 8, f).rect(90, 171, 5, 2, OUT).rect(96, 171, 5, 2, OUT).rect(95, 171, 1, 1, OUT).set(95, 174, '#ff9ccc').rect(86, 177, 19, 8, '#c99a62').rect(86, 177, 19, 1, '#ecc890').rect(83, 176, 4, 2, '#ecc890').rect(104, 176, 4, 2, '#ecc890').text('$', 93, 179, '#7a5230');
    return p.outline(OUT);
  },
  crown() {
    const p = scene();
    p.poly([[56, 94], [53, 78], [62, 86], [72, 73], [82, 86], [91, 78], [88, 94]], GOLD.a).rect(56, 91, 33, 4, GOLD.d).rect(57, 91, 31, 1, GOLD.h);
    swirl(p, 72, 86, 5, 3, -0.3, PINK, 3);
    for (const [x, y, c] of [[53, 77, '#ff6fae'], [72, 72, '#5fd0ff'], [91, 77, '#8df07c'], [62, 93, '#ff6fae'], [72, 93, '#5fd0ff'], [82, 93, '#8df07c']]) p.oval(x, y, 1, 1, c);
    return p.outline(OUT);
  },
  snowglobe() {
    const p = scene();
    p.poly([[48, 156], [96, 156], [102, 169], [42, 169]], '#8a4a3a').rect(42, 167, 61, 3, '#6a3428').rect(47, 155, 50, 2, GOLD.a).rect(60, 160, 24, 6, GOLD.a).rect(60, 165, 24, 1, GOLD.d).rect(63, 162, 18, 1, '#7a5a1a').outline(OUT);
    for (let i = 0; i < 46; i++) { const x = UX - 30 + ((i * 31) % 61), y = UY - 30 + ((i * 17 + i * i) % 58); if (Math.hypot(x - UX, y - UY) < UR - 4) p.rect(x, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#ffffff'); }
    return p;
  },
  halo() {
    const p = scene();
    for (let y = 2; y < 22; y++) for (let x = 40; x < 104; x++) { const k = Math.hypot((x - 72) / 25, (y - 11) / 6); if (k <= 1 && k > 0.72) p.set(x, y, y > 13 ? '#ffd84a' : '#fff3c4'); else if (k > 1 && k < 1.22 && (x + y) % 2) p.set(x, y, '#ffe08a88'); }
    return p;
  },
  giantyou() {
    const f = twice(face), p = scene().stamp(shades(f, ['#d6fff6', '#8fd8e8', '#5f8fd0', '#4a3f98', '#1c1840']), 44, 18);
    for (let i = 0; i < 60; i++) { const x = 44 + ((i * 31) % 56), y = 18 + ((i * 23) % 64); if (p.get(x, y)) p.set(x, y, i % 3 ? '#ffffff' : '#ffe9a3'); }
    return p.outline('#7fe8e0');
  },
});

export const galaxyThumb = (id) => { const p = deepspace().stamp(galaxy(), 0, 0); if (id !== 'galaxy') p.stamp(galaxyPlaces.spiral(), 0, 0); if (id === 'core') p.stamp(galaxyPlaces.core(), 0, 0); return p.stamp(twinkle(0), 0, 0).crop(0, 74, W, 100); };
export function universeThumb(id) {
  const p = voidspace().stamp(sparks(0), 0, 0);
  if (id === 'outside') { // a close-up
    const o = p.crop(20, 20, 72, 50), door = universePlaces.outside().crop(82, 145, 62, 50);
    door.d.forEach((c, i) => { if (c?.length === 9) door.d[i] = '#5a4030'; });
    return twice(o.stamp(door, 0, 0));
  }
  p.stamp(bubble(), 0, 0);
  if (id === 'edge') { p.stamp(universePlaces.edge(), 0, -36); return p.crop(0, 74, W, 100); }
  return p.crop(0, 76, W, 100);
}

// ================================================================ icons, 18x18

export const federationIcon = (i) => { const [c, hi] = EMPIRE[i]; return world(new Px(18, 18), i, 9, 9, 7, 0, c, hi).outline(OUT); };
export const realityIcon = (i) => { const [c, hi] = EMPIRE[i]; return orb(new Px(18, 18), i, 9, 9, 7, 0, c, hi); };
export function icons(face) {
  const g = galaxyThings(face), u = universeThings(face);
  return {
    galaxy: own((p) => swirl(p, 9, 9, 8, 6, -0.3, PINK.slice(0, 5).concat('#6a4fc0'), 3)),
    federations: own((p) => p.oval(9, 9, 3, 3, '#ffd84a').oval(3, 4, 2, 2, '#ff9ccc').oval(14, 4, 2, 2, '#7fe8e0').oval(3, 14, 2, 2, '#8df07c').oval(14, 14, 2, 2, '#c79bff').line(5, 6, 7, 8, '#ffffff').line(12, 6, 11, 7, '#ffffff').line(5, 12, 7, 10, '#ffffff').line(12, 12, 11, 11, '#ffffff')),
    universe: own((p) => { p.oval(9, 9, 7, 7, '#7fe8e0').oval(9, 9, 6, 6, '#2f2a78'); swirl(p, 9, 9, 5, 3, -0.4, PINK, 3); p.rect(5, 4, 3, 1, '#ffffff').rect(4, 5, 1, 2, '#ffffff'); }),
    realities: own((p) => { for (const [x, y, c, d] of [[6, 6, '#ff9ccc', '#8a3f78'], [12, 7, '#ffd84a', '#8a5f20'], [8, 12, '#7fe8e0', '#2a5f78']]) p.oval(x, y, 4, 4, c).oval(x, y, 3, 3, d).set(x, y, '#ffffff').set(x - 1, y - 1, '#ffffff'); }),
    starname: own((p) => { const pts = [[2, 4], [6, 3], [9, 6], [13, 8], [16, 13], [10, 15], [9, 10], [13, 8]]; for (let k = 0; k + 1 < pts.length; k++) p.line(...pts[k], ...pts[k + 1], '#8f9cf0'); for (const [x, y] of pts) p.rect(x, y, 2, 2, '#fff3b0'); }), spaceyacht: cut(g.spaceyacht(), 92, 2, 42), beltbuckle: cut(g.beltbuckle(), 63, 149, 19),
    alienfans: own((p) => p.oval(9, 8, 6, 5, '#8df07c').rect(6, 13, 6, 4, '#8df07c').rect(5, 7, 3, 3, OUT).rect(10, 7, 3, 3, OUT).set(5, 7, '#ffffff').set(10, 7, '#ffffff').rect(8, 11, 3, 1, OUT).rect(1, 9, 2, 5, '#8df07c').rect(15, 9, 2, 5, '#8df07c')),
    lampshade: cut(g.lampshade(), 100, 34, 36), pluto: cut(g.pluto(), 9, 42, 30), supernova: cut(g.supernova(), 32, 36, 36), starlogo: own((p) => p.rect(5, 3, 8, 2, '#8df07c').rect(4, 4, 2, 5, '#8df07c').rect(5, 8, 8, 2, '#8df07c').rect(12, 9, 2, 5, '#8df07c').rect(4, 13, 9, 2, '#8df07c').rect(8, 1, 2, 16, '#8df07c').set(5, 4, '#ffffff').set(12, 11, '#ffffff'), '#2c7a4a'),
    wormhole: cut(g.wormhole(), 109, 159, 25), ufos: cut(g.ufos(), 39, 158, 27), infinitypool: cut(g.infinitypool(), 53, 105, 38),
    galaxychain: own((p) => { for (const [x, y] of [[2, 1], [4, 4], [6, 7], [15, 1], [13, 4], [11, 7]]) p.oval(x, y, 1, 1, GOLD.a); swirl(p, 9, 12, 7, 4, -0.2, PINK, 3); }),
    nebulaface: cut(g.nebulaface(), 46, 3, 36), andromeda: own((p) => { swirl(p, 6, 6, 6, 4, 0.5, BLUE, 3); swirl(p, 11, 12, 6, 4, -0.4, PINK, 3); }),
    spares: cut(u.spares(), 11, 25, 34), bigbang: cut(u.bigbang(), 54, 108, 36), autograph: own((p) => { p.rect(2, 3, 14, 12, '#3a3490').line(4, 11, 6, 5, '#ff6fae').line(6, 5, 8, 11, '#ff6fae').line(8, 11, 10, 7, '#ff6fae').line(10, 7, 12, 11, '#ff6fae').line(12, 11, 14, 8, '#ff6fae').line(4, 13, 14, 13, '#ff6fae'); }),
    timewatch: cut(u.timewatch(), 103, 5, 32), goldinfinity: own((p) => p.ring(5, 9, 4, 2, GOLD.a).ring(13, 9, 4, 2, GOLD.a).ring(5, 8, 4, 1, GOLD.h).ring(13, 8, 4, 1, GOLD.h)),
    hands: own((p) => { p.oval(9, 6, 5, 5, '#7fe8e0').oval(9, 6, 4, 4, '#4f3490').set(8, 5, '#ffffff').set(11, 7, '#ffe9a3').poly([[2, 8], [4, 8], [8, 13], [8, 17], [4, 16]], '#eeb48e').poly([[16, 8], [14, 8], [10, 13], [10, 17], [14, 16]], '#eeb48e').rect(2, 7, 2, 2, '#ff6fae').rect(15, 7, 2, 2, '#ff6fae'); }),
    parking: own((p) => p.rect(3, 1, 12, 11, '#3a6ad8').text('P', 6, 2, '#ffffff', 2).rect(8, 12, 2, 5, '#8a94a8')),
    rainbow: own((p) => ['#ff6b5e', '#ffb35c', '#ffe08a', '#8df07c', '#5fd0ff'].forEach((c, k) => { for (let a = 180; a <= 360; a += 3) p.set(9 + Math.cos(a * RAD) * (8 - k), 14 + Math.sin(a * RAD) * (10 - k), c); })),
    dice: cut(u.dice(), 10, 57, 27), boxcat: cut(u.boxcat(), 82, 162, 27), crown: cut(u.crown(), 50, 64, 44),
    snowglobe: own((p) => p.oval(9, 7, 6, 6, '#c9fff6').oval(9, 7, 5, 5, '#2f2a78').set(7, 5, '#ffffff').set(11, 6, '#ffffff').set(8, 9, '#ffffff').set(12, 9, '#ffffff').oval(9, 8, 2, 1, '#ff9ccc').rect(4, 13, 11, 4, '#8a4a3a').rect(4, 13, 11, 1, GOLD.a)),
    halo: own((p) => { for (let y = 0; y < 18; y++) for (let x = 0; x < 18; x++) { const k = Math.hypot((x - 9) / 8, (y - 8) / 4); if (k <= 1 && k > 0.6) p.set(x, y, y > 9 ? '#ffd84a' : '#fff3c4'); } p.rect(4, 14, 1, 2, '#ffe08a').rect(9, 15, 1, 2, '#ffe08a').rect(14, 14, 1, 2, '#ffe08a'); }),
    giantyou: cut(u.giantyou(), 40, 18, 64),
  };
}
