// The City stage: sky, districts, one building per company, and everything you can buy.
// Scene is 144x208. Back row runs down behind the companies, companies on y 150, road 152-162, water from 184.
import { Px } from './px.mjs';

const W = 144, H = 208;
export const OUT = '#17121f';
const scene = () => new Px(W, H);
export const GOLD = { a: '#f2b632', d: '#b87a1e', h: '#ffe08a' };

/** Windows that look lived in: some lit, some not. */
const windows = (p, x, y, w, h, dark, lit, seed = 0) => {
  for (let j = y; j < y + h - 1; j += 3) for (let i = x; i < x + w; i += 2) p.set(i, j, (i * 7 + j * 5 + seed) % 5 < 2 ? lit : dark);
};
const tower = (p, x, base, w, h, c, hi, lo, lit = '#ffe9a3', dark = '#2f3a5a') => {
  p.rect(x, base - h, w, h, c).rect(x, base - h, 1, h, hi).rect(x + w - 2, base - h, 2, h, lo).rect(x, base - h, w, 1, hi);
  windows(p, x + 2, base - h + 3, w - 4, h - 4, dark, lit, x);
};

export function sky() {
  const p = scene();
  p.bands(0, 0, W, 118, ['#3f6fc4', '#5a94d8', '#84b9e6', '#b9dcee', '#ffe3b8']);
  p.oval(118, 98, 10, 10, '#fff3c4');
  for (const [x, y, s] of [[20, 44, 1], [74, 28, 1.2], [124, 62, 0.9], [44, 70, 0.8]]) p.oval(x, y, 10 * s, 2, '#ffffff').oval(x + 5 * s, y - 2, 6 * s, 3, '#ffffff').oval(x - 4 * s, y - 1, 4 * s, 2, '#e9f4fb');
  // hills
  for (let x = 0; x < W; x++) p.rect(x, 112 - Math.round(Math.sin(x / 17) * 4 + Math.sin(x / 7) * 1.5), 1, 24, '#6fa889').rect(x, 118 - Math.round(Math.sin(x / 11 + 2) * 3), 1, 20, '#5a9474');
  // the plain, with the few houses that were here first
  p.bands(0, 124, W, 28, ['#6fae62', '#62a058']).dots(0, 124, W, 28, '#7fbd6e', 7);
  for (const [x, c] of [[8, '#e07a5f'], [30, '#5fb7a5'], [104, '#d9a441'], [126, '#c9545a']]) p.rect(x, 136, 10, 8, '#f4efe4').poly([[x - 2, 136], [x + 5, 130], [x + 11, 136]], c).rect(x + 4, 139, 3, 5, '#7a4a35').rect(x + 1, 138, 2, 2, '#5f8ad0');
  for (const x of [22, 46, 52, 92, 98, 118, 140]) p.rect(x, 140, 2, 6, '#7a4a35').oval(x + 1, 137, 4, 4, '#3f8a56').oval(x, 136, 2, 2, '#58a86c');
  // pavement, road, promenade, water
  p.rect(0, 150, W, 2, '#d8d2c8').rect(0, 152, W, 11, '#4a4654').rect(0, 152, W, 1, '#35323e').rect(0, 163, W, 21, '#cfc6b8').rect(0, 163, W, 1, '#efe8da').rect(0, 166, W, 1, '#bdb3a4');
  for (let x = 3; x < W; x += 12) p.rect(x, 157, 6, 1, '#ffe9a3').rect(x, 166, 1, 16, '#bdb3a4');
  p.rect(0, 182, W, 2, '#8a8078').bands(0, 184, W, 24, ['#3f9fd0', '#2f86bc', '#2570a6']);
  for (const [x, y, w] of [[8, 188, 12], [60, 190, 9], [92, 187, 14], [30, 198, 16], [112, 202, 12], [70, 204, 10], [4, 205, 8]]) p.rect(x, y, w, 1, '#a8e0f0');
  return p;
}

// ---------------------------------------------------------------- districts

export const places = {
  city() { // the welcome sign; the app writes the name on it
    const p = scene();
    p.rect(13, 176, 3, 7, '#6d4a34').rect(43, 176, 3, 7, '#6d4a34').rect(9, 165, 41, 13, '#2f7a56').frame(10, 166, 39, 11, '#e9f6e4');
    return p.outline(OUT);
  },
  harbour() {
    const p = scene();
    p.rect(2, 192, 44, 3, '#c9545a').poly([[2, 192], [48, 192], [43, 201], [6, 201]], '#a83f4a').rect(5, 199, 38, 2, '#5f2430');
    ['#5fb7a5', '#ffd84a', '#5b6bd8', '#e07a5f', '#8df07c'].forEach((c, i) => p.rect(9 + i * 5, 187, 5, 5, c).rect(9 + i * 5, 191, 5, 1, OUT + '55'));
    ['#e07a5f', '#5fb7a5', '#ffd84a'].forEach((c, i) => p.rect(11 + i * 5, 182, 5, 5, c).rect(11 + i * 5, 186, 5, 1, OUT + '55'));
    p.rect(37, 182, 7, 10, '#f4efe4').rect(38, 184, 5, 2, '#22405a');
    p.rect(54, 168, 2, 24, '#e07a1e').rect(59, 168, 2, 24, '#e07a1e').rect(28, 167, 36, 3, '#ffb03a').line(55, 162, 34, 167, '#e07a1e').line(55, 162, 63, 167, '#e07a1e').rect(54, 161, 3, 6, '#e07a1e').rect(33, 170, 1, 8, OUT).rect(31, 177, 5, 4, '#5b6bd8').rect(51, 184, 13, 4, '#8a8078');
    return p.outline(OUT);
  },
  downtown() {
    const p = scene();
    for (const [x, w, h, c, hi, lo] of [
      [1, 11, 52, '#5f7fb8', '#8fb0de', '#48639a'], [13, 9, 66, '#7a6fc0', '#a89fe0', '#5a4f9c'], [23, 10, 44, '#5fa0b0', '#8fcfd8', '#467f90'], [50, 9, 60, '#5f7fb8', '#8fb0de', '#48639a'],
      [85, 10, 50, '#7a6fc0', '#a89fe0', '#5a4f9c'], [96, 20, 72, '#4a6aa8', '#7fa2d8', '#36508a'], [117, 9, 56, '#5fa0b0', '#8fcfd8', '#467f90'], [128, 13, 46, '#8a7ab8', '#b8aae0', '#685a94'],
    ]) tower(p, x, 149, w, h + 19, c, hi, lo);
    p.rect(17, 58, 1, 6, '#c9cfdb').rect(105, 50, 1, 8, '#c9cfdb').rect(105, 49, 1, 1, '#ff5f7a').poly([[50, 70], [54, 63], [58, 70]], '#48639a');
    return p.outline(OUT);
  },
};

/** Ninety metres of you, taking a selfie, in whatever you wear. Same outfits as the player. */
export function statue(outfit) {
  const p = scene(), { a, d, h } = GOLD;
  p.rect(60, 138, 25, 12, '#d8dde8').rect(60, 138, 25, 1, '#ffffff').rect(60, 147, 25, 3, '#aab2c4').rect(63, 134, 19, 4, '#eef2f8').rect(66, 141, 13, 4, d);
  p.rect(66, 104, 6, 30, a).rect(74, 104, 6, 30, a).rect(70, 104, 2, 30, d).rect(78, 104, 2, 30, d).rect(66, 104, 1, 30, h).rect(64, 131, 8, 3, a).rect(73, 131, 8, 3, a);
  p.poly([[62, 74], [83, 74], [81, 106], [65, 106]], a).rect(63, 75, 2, 22, h).rect(79, 78, 2, 28, d);
  p.line(82, 75, 87, 90, a, 4).line(87, 90, 80, 100, a, 4).line(86, 76, 90, 91, d, 1);                 // hand on hip
  p.line(62, 75, 56, 66, a, 4).line(56, 66, 58, 50, a, 4).rect(57, 44, 5, 8, '#fff3c4').rect(58, 45, 3, 6, '#5fd0ff'); // phone up
  p.rect(70, 68, 6, 7, d);
  p.rect(66, 50, 14, 19, a).rect(66, 50, 2, 17, h).rect(77, 53, 3, 16, d).rect(65, 46, 16, 6, d).rect(66, 46, 11, 2, a).rect(67, 57, 4, 3, OUT).rect(74, 57, 4, 3, OUT).rect(71, 58, 3, 1, OUT).rect(70, 61, 2, 2, d).rect(70, 65, 6, 1, d).rect(75, 64, 1, 1, d);
  if (outfit === 0) p.rect(66, 74, 4, 5, d).rect(75, 74, 4, 5, d);
  if (outfit === 1) p.rect(66, 72, 14, 4, d).rect(68, 92, 10, 6, d).rect(70, 77, 1, 8, h).rect(75, 77, 1, 8, h);
  if (outfit === 2) p.rect(68, 70, 10, 5, h).rect(72, 72, 2, 12, d).rect(65, 104, 16, 2, d);
  if (outfit === 3) p.poly([[68, 74], [78, 74], [73, 90]], d).rect(72, 75, 2, 11, h).rect(73, 94, 1, 1, OUT).rect(73, 99, 1, 1, OUT).rect(77, 82, 3, 1, h);
  return p.outline(OUT);
}

// ---------------------------------------------------------------- companies: 12 wide, taller at level 25

const SLOT = [0, 12, 24, 36, 48, 85, 97, 109, 121, 132];
export const looks = [
  ['#c9545a', '#e8888a', '#96363f', (p, x, y) => p.rect(x + 3, y - 4, 6, 1, '#c9cfdb').rect(x + 1, y - 6, 2, 5, '#26222f').rect(x + 9, y - 6, 2, 5, '#26222f')],
  ['#b98a58', '#dcb27f', '#8a6238', (p, x, y) => p.rect(x + 2, y - 4, 5, 4, '#e4b67a').rect(x + 4, y - 4, 1, 4, '#8a5a30').rect(x + 6, y - 7, 4, 3, '#e4b67a')],
  ['#d84a5a', '#ff8a90', '#9c2f40', (p, x, y) => p.rect(x + 1, y - 6, 9, 6, '#7a5fd0').rect(x + 2, y - 5, 7, 4, '#a6e27a').set(x + 4, y - 4, OUT).set(x + 7, y - 4, OUT).rect(x + 4, y - 2, 4, 1, OUT)],
  ['#e9e0cc', '#ffffff', '#bfb294', (p, x, y) => p.poly([[x, y], [x + 5, y - 5], [x + 11, y]], '#a8483f').line(x + 1, y - 9, x + 9, y - 1, '#7a5236').line(x + 9, y - 9, x + 1, y - 1, '#7a5236')],
  ['#f0983a', '#ffc27a', '#b86a1e', (p, x, y) => p.poly([[x + 2, y - 3], [x + 8, y - 6], [x + 8, y - 1]], '#fff3c4').rect(x + 8, y - 6, 2, 6, '#a8528f')],
  ['#e4e8ee', '#ffffff', '#aab2c4', (p, x, y) => p.poly([[x, y], [x + 5, y - 4], [x + 11, y]], '#c9cfdb').line(x + 2, y - 5, x + 5, y - 7, '#3fc070').line(x + 5, y - 7, x + 10, y - 10, '#3fc070')],
  ['#8fa0ba', '#c4d2e6', '#66768f', (p, x, y) => p.rect(x + 2, y - 5, 8, 5, '#c4d2e6').rect(x + 3, y - 4, 2, 2, '#5fd0ff').rect(x + 7, y - 4, 2, 2, '#5fd0ff').rect(x + 5, y - 8, 1, 3, '#66768f').rect(x + 5, y - 9, 2, 2, '#ff6fae')],
  ['#7a6fe0', '#aaa2ff', '#544ab0', (p, x, y) => p.poly([[x, y - 3], [x + 5, y - 6], [x + 11, y - 3], [x + 5, y]], '#3f3590').rect(x + 10, y - 3, 1, 4, '#ffd84a')],
  ['#f08ac0', '#ffc0de', '#b85a90', (p, x, y) => p.poly([[x, y], [x + 5, y - 4], [x + 11, y]], '#ffffff').poly([[x + 4, y - 3], [x + 6, y - 11], [x + 7, y - 3]], '#ffd84a')],
  ['#3a3350', '#5a5078', '#241f36', (p, x, y) => p.poly([[x, y], [x + 5, y - 9], [x + 11, y]], '#d9ac55').rect(x + 4, y - 4, 4, 2, '#ffffff').rect(x + 5, y - 4, 2, 2, OUT)],
];
export const COMPANIES = looks.length;
export function building(p, i, x, base, h, tall) {
  const [c, hi, lo, roof] = looks[i], y = base - h;
  p.rect(x, y, 11, h, c).rect(x, y, 1, h, hi).rect(x + 9, y, 2, h, lo).rect(x, y, 11, 1, hi);
  windows(p, x + 2, y + 3, 7, h - 7, '#2f3a5a', '#fff0b0', i);
  p.rect(x + 4, base - 4, 3, 4, OUT);
  if (tall) p.rect(x, base - 16, 11, 1, lo);
  roof(p, x, y);
}
export function company(i, tier) {
  const p = scene();
  building(p, i, SLOT[i], 150, (tier ? 29 : 15) + ((i * 5) % 7), tier);
  return p.outline(OUT);
}
export const companyIcon = (i) => { const p = new Px(18, 18); building(p, i, 3, 17, i === 8 || i === 3 || i === 5 ? 6 : 8); p.rect(7, 13, 3, 4, OUT); return p.outline(OUT); };

// ---------------------------------------------------------------- things to buy

/** Half-size portrait, for blimps and other places your face does not belong. */
export const small = (face) => { const o = new Px(face.w >> 1, face.h >> 1); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.set(x, y, face.get(x * 2 + 1, y * 2) ?? face.get(x * 2, y * 2 + 1)); return o; };

export const things = (face) => ({
  stadium() {
    const p = scene();
    p.rect(94, 104, 49, 45, '#aab2c4').oval(118, 103, 24, 9, '#eef2f8').oval(118, 103, 20, 6, '#5b6bd8').oval(118, 105, 15, 3, '#5fc06a').rect(118, 102, 1, 7, '#d6f5c9');
    for (let x = 97; x < 142; x += 5) p.rect(x, 113, 2, 35, '#7f8aa0');
    for (const x of [95, 140]) p.rect(x, 88, 2, 14, '#7f8aa0').rect(x - 2, 84, 5, 4, '#fff8d0');
    return p.outline(OUT);
  },
  airport() {
    const p = scene();
    p.rect(3, 92, 5, 57, '#d8dde8').rect(3, 92, 1, 57, '#ffffff').poly([[0, 82], [11, 82], [9, 92], [2, 92]], '#22405a').rect(1, 84, 9, 3, '#8fd8f0').rect(0, 80, 12, 2, '#eef2f8').rect(5, 73, 1, 7, '#c9cfdb').rect(5, 72, 1, 1, '#ff5f7a');
    // a plane coming in
    p.rect(112, 27, 20, 3, '#ffffff').rect(109, 28, 3, 2, '#ffffff').poly([[128, 27], [133, 20], [133, 27]], '#5b6bd8').poly([[118, 29], [123, 29], [128, 34], [125, 34]], '#aab2c4');
    for (let x = 113; x < 128; x += 2) p.set(x, 28, '#22405a');
    return p.outline(OUT);
  },
  billboard() {
    const p = scene();
    p.rect(105, 176, 2, 8, '#6d6880').rect(125, 176, 2, 8, '#6d6880').rect(100, 143, 32, 34, '#f4efe4').rect(102, 145, 28, 30, '#ff8ac6').rect(102, 163, 28, 12, '#ff6fae');
    p.stamp(face.crop(0, 2, 28, 30), 102, 145);
    return p.outline(OUT);
  },
  park() {
    const p = scene();
    p.rect(64, 167, 34, 15, '#62a858').rect(64, 167, 34, 1, '#8fce7a').oval(81, 176, 8, 3, '#e9e4da').oval(81, 176, 6, 2, '#5fd0ff').rect(80, 170, 2, 6, '#e9e4da').rect(78, 169, 1, 4, '#d6fbff').rect(83, 169, 1, 4, '#d6fbff');
    for (const x of [67, 93]) p.rect(x, 172, 2, 7, '#7a4a35').oval(x + 1, 169, 4, 5, '#3f9a5a').oval(x, 167, 2, 2, '#6fc47c');
    return p.outline(OUT);
  },
  hq() {
    const p = scene();
    p.rect(35, 54, 14, 95, '#26304a').rect(35, 54, 1, 95, '#5f78b0').rect(47, 54, 2, 95, '#182036').rect(37, 46, 10, 8, '#26304a').rect(41, 36, 2, 10, '#d9ac55').rect(35, 54, 14, 1, '#d9ac55');
    windows(p, 37, 70, 10, 78, '#3f5488', '#ffe08a', 3);
    p.rect(37, 57, 10, 10, '#d9ac55').text('$', 40, 59, '#26304a');
    return p.outline(OUT);
  },
  lighthouse() {
    const p = scene();
    for (let y = 88; y < 149; y++) p.rect(127 - Math.floor((y - 88) / 20), y, 6 + 2 * Math.floor((y - 88) / 20), 1, Math.floor(y / 7) % 2 ? '#ffffff' : '#ff8ac6');
    p.rect(125, 86, 10, 2, '#6d6880').ring(130, 78, 6, 3, '#fff8e0').ring(130, 78, 6, 1, '#ffe08a');
    return p.outline(OUT);
  },
  yacht() {
    const p = scene();
    p.poly([[62, 198], [108, 198], [101, 206], [68, 206]], '#ffffff').rect(70, 193, 30, 5, '#f0f4f5').rect(75, 189, 20, 4, '#ffffff').rect(80, 186, 10, 3, '#f0f4f5').rect(72, 195, 26, 1, '#22405a').rect(77, 190, 16, 2, '#22405a').rect(84, 180, 1, 6, '#8aa0ad').rect(63, 200, 44, 1, '#d9ac55').oval(97, 192, 2, 1, '#5fd0ff');
    return p.outline(OUT);
  },
  bridge() {
    const p = scene();
    p.rect(100, 194, 44, 3, '#ff6b5e').rect(100, 197, 44, 1, '#a83f4a');
    for (const x of [110, 134]) p.rect(x, 176, 3, 32, '#ff6b5e').rect(x, 176, 1, 32, '#ffa090');
    p.outline(OUT);
    for (let x = 100; x < 144; x++) { const m = x < 111 ? 111 - x : x > 135 ? x - 135 : 12 - Math.abs(x - 123), y = 177 + Math.round(x < 111 || x > 135 ? m * 1.4 : m * m / 11); p.rect(x, y, 1, 2, '#ffa090'); if (x % 4 === 0) p.rect(x, y, 1, Math.max(0, 193 - y), '#ffc0b0'); }
    return p;
  },
  screen() {
    const p = scene();
    p.rect(112, 48, 22, 20, '#26222f').rect(114, 50, 18, 16, '#5fd0ff').rect(114, 62, 18, 4, '#3d8fd6').stamp(small(face), 116, 50).rect(115, 63, 9, 1, '#ffffff').rect(122, 68, 2, 8, '#6d6880').rect(129, 51, 2, 2, '#ff3f5a');
    return p.outline(OUT);
  },
  biceps() {
    const q = scene(), a = '#eeb48e', d = '#c9825f', h = '#ffd3b0';
    const p = new Px(W, H);
    p.rect(87, 92, 9, 57, a).rect(94, 92, 2, 57, d).rect(87, 92, 1, 57, h);              // forearm-sized trunk
    p.oval(92, 88, 8, 8, a).oval(89, 84, 4, 4, h).oval(90, 85, 4, 4, a).rect(98, 82, 2, 12, d);
    p.rect(82, 60, 7, 26, a).rect(82, 60, 1, 26, h).rect(81, 50, 10, 11, a).rect(81, 53, 10, 1, d).rect(81, 56, 10, 1, d).rect(88, 50, 3, 4, d);
    windows(p, 89, 100, 5, 48, '#a8604a', '#fff0b0');
    return q.stamp(p.outline(OUT), 12, 0);
  },
  monorail() {
    const p = scene();
    p.rect(0, 118, W, 2, '#d8dde8').rect(0, 120, W, 1, '#8a94a8');
    for (let x = 6; x < W; x += 22) p.rect(x, 120, 2, 14, '#aab2c4');
    p.rect(14, 111, 32, 7, '#ffffff').rect(11, 113, 3, 5, '#ffffff').rect(14, 116, 32, 1, '#ff6fae');
    for (let x = 16; x < 45; x += 5) p.rect(x, 112, 3, 3, '#22405a');
    return p.outline(OUT);
  },
  wheel() {
    const p = scene(), cx = 23, cy = 82, spots = [...Array(10)].map((_, k) => [cx + Math.cos(k * Math.PI / 5) * 18, cy + Math.sin(k * Math.PI / 5) * 18]);
    p.line(cx, cy, 13, 148, '#e9e4f0', 2).line(cx, cy, 33, 148, '#e9e4f0', 2).ring(cx, cy, 19, 2, '#ff8ac6').outline(OUT);
    spots.forEach(([x, y]) => p.line(cx, cy, x, y, '#ffd6ea'));
    const cabins = scene();
    spots.forEach(([x, y], k) => cabins.rect(x - 2, y - 2, 5, 5, ['#ffd84a', '#5fd0ff', '#8df07c', '#ff6b5e', '#b98bff'][k % 5]).rect(x - 1, y - 1, 3, 1, '#ffffff'));
    cabins.oval(cx, cy, 2, 2, '#ffd84a');
    return p.stamp(cabins.outline(OUT), 0, 0);
  },
  taxis() {
    const p = scene();
    for (const x of [10, 38, 88, 120]) p.poly([[x, 160], [x + 5, 156], [x + 11, 156], [x + 17, 159], [x + 17, 161], [x, 161]], '#ffd84a').rect(x + 6, 157, 5, 1, '#22303a').rect(x + 7, 154, 4, 2, '#ffffff').rect(x + 3, 160, 3, 3, OUT).rect(x + 12, 160, 3, 3, OUT);
    return p.outline(OUT);
  },
  blimp() {
    const p = scene();
    p.oval(36, 26, 26, 13, '#e9e4f0').oval(35, 23, 22, 8, '#ffffff').poly([[58, 26], [66, 16], [66, 36]], '#ff6fae').rect(30, 39, 13, 4, '#6d6880').rect(32, 40, 2, 1, '#ffe9a3').rect(37, 40, 2, 1, '#ffe9a3').stamp(small(face), 27, 18).rect(15, 30, 8, 1, '#ff6fae').rect(46, 30, 8, 1, '#ff6fae');
    return p.outline(OUT);
  },
  cannon() {
    const p = scene();
    p.line(134, 174, 140, 164, '#3a3547', 6).rect(131, 178, 12, 4, '#8a5434').oval(137, 178, 3, 3, '#d9ac55');
    for (const [x, y] of [[133, 152], [139, 146], [126, 142], [136, 138], [141, 157], [130, 134], [122, 150]]) p.rect(x, y, 5, 3, '#6fbf6a').rect(x + 2, y + 1, 1, 1, '#d6f5c9');
    return p.outline(OUT);
  },
  bigjet() {
    const p = scene();
    p.rect(72, 9, 42, 6, '#ffffff').rect(68, 11, 4, 4, '#ffffff').poly([[106, 9], [115, 0], [115, 9]], '#ffd84a').poly([[84, 13], [95, 13], [104, 22], [97, 22]], '#c9d4d9').rect(72, 13, 42, 1, '#d9ac55').rect(69, 11, 3, 1, '#22405a');
    for (let x = 75; x < 110; x += 3) p.rect(x, 11, 1, 1, '#22405a');
    return p.outline(OUT);
  },
  dome() {
    const p = scene();
    for (let x = 0; x < W; x++) for (let y = 34; y < 150; y++) {
      const q = Math.hypot((x - 72) / 73, (y - 150) / 114);
      if (q <= 1 && q > 0.978) p.set(x, y, '#e6fbffcc');
      else if (q <= 0.978 && q > 0.955) p.set(x, y, '#a8f0ff55');
    }
    for (const k of [0.35, 0.68]) for (let y = 36; y < 150; y++) { const r = Math.sqrt(1 - ((y - 150) / 114) ** 2) * 73 * k; p.set(72 - r, y, '#e6fbff55').set(72 + r, y, '#e6fbff55'); }
    return p;
  },
  lasers() {
    const p = scene();
    for (const y of [58, 59]) p.line(66, y, 0, y + 24, '#ff3f5a', 2);
    p.line(66, 59, 0, 83, '#ffd0d8').rect(66, 57, 5, 3, '#ff3f5a').rect(74, 57, 4, 3, '#ff3f5a').rect(68, 58, 1, 1, '#ffffff').rect(75, 58, 1, 1, '#ffffff');
    return p;
  },
});
export function fireworks(frame) {
  const p = scene();
  for (const [x, y, r, c] of frame ? [[18, 60, 9, '#ff8ac6'], [96, 34, 11, '#ffd84a'], [130, 66, 8, '#8df07c']] : [[92, 40, 8, '#5fd0ff'], [134, 48, 10, '#ff8ac6'], [10, 54, 8, '#ffd84a']])
    for (let k = 0; k < 10; k++) { const q = (k / 10) * Math.PI * 2; p.line(x + Math.cos(q) * r * 0.45, y + Math.sin(q) * r * 0.45, x + Math.cos(q) * r, y + Math.sin(q) * r, c).set(x + Math.cos(q) * (r + 2), y + Math.sin(q) * (r + 2), '#ffffff'); }
  return p;
}
export function cars(frame) {
  const p = scene();
  for (const [x, c] of [[26, '#5b6bd8'], [60, '#e9e4da'], [106, '#c9545a']]) p.rect(x, 158 - frame, 14, 3, c).rect(x + 3, 155 - frame, 8, 3, c).rect(x + 4, 156 - frame, 6, 1, '#22303a').rect(x + 2, 160, 3, 2, OUT).rect(x + 9, 160, 3, 2, OUT);
  return p.outline(OUT);
}

// ---------------------------------------------------------------- icons, drawn on 18x18

export const icons = (face) => ({
  stadium: (p) => p.rect(1, 8, 16, 7, '#aab2c4').oval(9, 8, 8, 4, '#eef2f8').oval(9, 8, 6, 3, '#5b6bd8').oval(9, 9, 4, 1, '#5fc06a').rect(3, 12, 2, 3, '#7f8aa0').rect(8, 13, 2, 2, '#7f8aa0').rect(13, 12, 2, 3, '#7f8aa0').rect(2, 1, 3, 2, '#fff8d0').rect(13, 1, 3, 2, '#fff8d0').rect(3, 3, 1, 3, '#7f8aa0').rect(14, 3, 1, 3, '#7f8aa0'),
  airport: (p) => p.rect(4, 8, 4, 9, '#d8dde8').poly([[1, 3], [10, 3], [8, 8], [3, 8]], '#22405a').rect(2, 4, 8, 2, '#8fd8f0').rect(1, 2, 10, 1, '#eef2f8').rect(10, 12, 7, 2, '#ffffff').poly([[14, 12], [17, 8], [17, 12]], '#5b6bd8').rect(12, 14, 3, 1, '#aab2c4'),
  statue: (p) => p.rect(5, 14, 9, 3, '#d8dde8').rect(6, 8, 7, 6, GOLD.a).rect(9, 11, 1, 3, GOLD.d).rect(7, 2, 5, 6, GOLD.a).rect(7, 1, 5, 2, GOLD.d).rect(7, 4, 2, 1, OUT).rect(10, 4, 2, 1, OUT).rect(6, 8, 1, 6, GOLD.h).line(5, 9, 3, 6, GOLD.a, 2).rect(3, 3, 2, 3, GOLD.a).rect(2, 1, 3, 3, '#5fd0ff'),
  city: (p) => p.rect(2, 7, 5, 10, '#5f7fb8').rect(7, 2, 5, 15, '#7a6fc0').rect(12, 9, 4, 8, '#5fa0b0').rect(3, 9, 1, 2, '#ffe9a3').rect(5, 12, 1, 2, '#ffe9a3').rect(8, 4, 1, 2, '#ffe9a3').rect(10, 7, 1, 2, '#ffe9a3').rect(8, 10, 1, 2, '#ffe9a3').rect(13, 11, 1, 2, '#ffe9a3'),
  companies: (p) => p.rect(1, 9, 16, 8, '#c9545a').poly([[1, 9], [1, 5], [6, 9]], '#e8888a').poly([[6, 9], [6, 5], [11, 9]], '#e8888a').rect(12, 1, 4, 8, '#8a94a8').rect(12, 3, 4, 1, '#ff6b5e').rect(3, 12, 3, 3, '#fff0b0').rect(8, 12, 3, 3, '#fff0b0').rect(13, 12, 2, 5, OUT),
  billboard: (p) => p.rect(1, 1, 16, 12, '#ff8ac6').stamp(small(face).crop(1, 1, 14, 12), 3, 1).rect(4, 13, 2, 4, '#6d6880').rect(12, 13, 2, 4, '#6d6880'),
  park: (p) => p.rect(1, 13, 16, 4, '#62a858').rect(8, 9, 2, 5, '#7a4a35').oval(9, 6, 5, 5, '#3f9a5a').oval(7, 5, 2, 2, '#6fc47c').rect(2, 12, 4, 1, '#8a5434'),
  hq: (p) => p.rect(5, 3, 8, 14, '#26304a').rect(8, 1, 2, 2, '#d9ac55').rect(5, 3, 8, 1, '#d9ac55').rect(6, 6, 2, 2, '#ffe08a').rect(10, 6, 2, 2, '#ffe08a').rect(6, 10, 2, 2, '#ffe08a').rect(10, 10, 2, 2, '#3f5488').rect(8, 14, 2, 3, '#d9ac55'),
  lighthouse: (p) => p.ring(9, 5, 4, 2, '#fff8e0').rect(7, 9, 5, 3, '#ff8ac6').rect(7, 12, 5, 2, '#ffffff').rect(6, 14, 7, 3, '#ff8ac6'),
  yacht: (p) => p.poly([[1, 11], [17, 11], [14, 16], [4, 16]], '#ffffff').rect(4, 8, 10, 3, '#f0f4f5').rect(6, 5, 6, 3, '#ffffff').rect(5, 9, 8, 1, '#22405a').rect(9, 1, 1, 4, '#8aa0ad').rect(2, 12, 14, 1, '#d9ac55'),
  bridge: (p) => p.rect(1, 12, 16, 2, '#ff6b5e').rect(4, 3, 2, 14, '#ff6b5e').rect(12, 3, 2, 14, '#ff6b5e').line(5, 4, 9, 10, '#ffa090').line(9, 10, 13, 4, '#ffa090').line(1, 9, 4, 4, '#ffa090').line(17, 9, 14, 4, '#ffa090'),
  screen: (p) => p.rect(1, 2, 16, 12, '#26222f').rect(2, 3, 14, 10, '#5fd0ff').stamp(small(face).crop(1, 2, 14, 10), 3, 3).rect(13, 4, 2, 2, '#ff3f5a').rect(7, 14, 4, 3, '#6d6880'),
  biceps: (p) => p.rect(2, 2, 5, 5, '#eeb48e').rect(2, 6, 4, 8, '#eeb48e').oval(10, 9, 5, 4, '#eeb48e').rect(3, 12, 14, 4, '#eeb48e').rect(3, 15, 14, 1, '#c9825f').rect(8, 6, 4, 1, '#ffd3b0').rect(2, 4, 5, 1, '#c9825f'),
  monorail: (p) => p.rect(1, 5, 15, 7, '#ffffff').rect(1, 10, 15, 1, '#ff6fae').rect(3, 6, 3, 3, '#22405a').rect(8, 6, 3, 3, '#22405a').rect(13, 6, 3, 3, '#22405a').rect(1, 13, 16, 1, '#8a94a8').rect(4, 14, 2, 3, '#aab2c4').rect(12, 14, 2, 3, '#aab2c4'),
  wheel: (p) => { p.line(9, 8, 5, 16, '#8a94a8').line(9, 8, 13, 16, '#8a94a8').ring(9, 8, 6, 1, '#ffffff'); [[9, 2], [15, 8], [3, 8], [5, 4], [13, 4], [9, 14]].forEach(([x, y], i) => p.rect(x - 1, y - 1, 3, 3, ['#ffd84a', '#5fd0ff', '#8df07c', '#ff6b5e', '#b98bff', '#ff8ac6'][i])); },
  taxis: (p) => p.poly([[1, 12], [6, 7], [11, 7], [17, 10], [17, 14], [1, 14]], '#ffd84a').rect(7, 8, 4, 2, '#22303a').rect(6, 4, 6, 3, '#ffffff').oval(4, 14, 2, 2, '#26222f').oval(14, 14, 2, 2, '#26222f'),
  blimp: (p) => p.oval(8, 8, 7, 5, '#e9e4f0').oval(7, 7, 5, 2, '#ffffff').poly([[14, 8], [17, 4], [17, 12]], '#ff6fae').rect(6, 13, 5, 2, '#6d6880').rect(3, 9, 9, 1, '#ff6fae'),
  cannon: (p) => p.line(5, 11, 10, 6, '#3a3547', 5).rect(2, 14, 10, 2, '#8a5434').oval(6, 14, 2, 2, '#d9ac55').rect(13, 2, 4, 3, '#6fbf6a').rect(9, 1, 3, 2, '#6fbf6a'),
  bigjet: (p) => p.rect(3, 8, 13, 3, '#ffffff').rect(1, 9, 2, 2, '#ffffff').poly([[12, 8], [16, 2], [16, 8]], '#ffd84a').poly([[6, 10], [10, 10], [14, 16], [11, 16]], '#d9ac55').rect(5, 9, 8, 1, '#22405a'),
  fireworks: (p) => { for (let k = 0; k < 8; k++) { const q = (k / 8) * Math.PI * 2; p.line(9 + Math.cos(q) * 3, 9 + Math.sin(q) * 3, 9 + Math.cos(q) * 7, 9 + Math.sin(q) * 7, k % 2 ? '#ff8ac6' : '#ffd84a'); } p.rect(8, 8, 2, 2, '#ffffff'); },
  dome: (p) => p.oval(9, 13, 7, 10, '#a8f0ff').rect(0, 14, 18, 4, null).rect(2, 14, 15, 3, '#8a94a8').rect(5, 9, 3, 5, '#5f7fb8').rect(9, 6, 3, 8, '#7a6fc0').rect(4, 6, 1, 3, '#ffffff'),
  lasers: (p) => p.oval(11, 9, 5, 6, GOLD.a).rect(7, 3, 9, 3, GOLD.d).rect(1, 8, 9, 2, '#ff3f5a').rect(12, 8, 3, 2, '#ff3f5a').rect(9, 13, 4, 1, GOLD.d),
});
