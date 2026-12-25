// The Country and World stages. Scene is 144x208; with a menu open only y 80-170 shows,
// and tall phones hide 8 pixels on each side.
import { building, GOLD, OUT, small } from './city.mjs';
import { Px } from './px.mjs';

const W = 144, H = 208, scene = () => new Px(W, H);
const wobble = (q, a, b, c) => Math.sin(q * 3 + a) * 0.05 + Math.sin(q * 5 + b) * 0.04 + Math.sin(q * 9 + c) * 0.02;
const dist = (x, y, cx, cy, rx, ry, seed) => { const dx = (x - cx) / rx, dy = (y - cy) / ry; return Math.hypot(dx, dy) - wobble(Math.atan2(dy, dx), seed, seed * 2, seed * 3); };
const STONE = { hi: '#c9c4cf', a: '#9d98a8', lo: '#6f6a7c' };

// ================================================================ COUNTRY

const coast = (x, y) => dist(x, y, 72, 110, 61, 78, 1);
const pine = (p, x, y) => p.poly([[x, y - 7], [x - 3, y], [x + 3, y]], '#2f7a4e').rect(x, y - 6, 1, 4, '#4fa868').rect(x, y, 1, 2, '#6d4a34');
const peak = (p, x, y, r, h) => p.poly([[x, y - h], [x - r, y], [x + r, y]], STONE.a).poly([[x, y - h], [x + 1, y], [x + r, y]], STONE.lo).poly([[x, y - h], [x - r * 0.32, y - h * 0.66], [x, y - h * 0.58], [x + r * 0.32, y - h * 0.66]], '#ffffff');
const hut = (p, x, y, c) => p.rect(x, y - 4, 6, 4, '#f4efe4').poly([[x - 1, y - 4], [x + 2.5, y - 8], [x + 6, y - 4]], c).rect(x + 2, y - 3, 2, 3, '#7a4a35');

export function land() {
  const p = scene();
  p.bands(0, 0, W, H, ['#3f9fd0', '#3a96c8', '#358dc0', '#2f84b8']);
  for (let i = 0; i < 26; i++) { const x = (i * 53) % W, y = (i * 37) % H; if (coast(x, y) > 1.12) p.rect(x, y, 7, 1, '#7cc8e6').rect(x + 2, y + 1, 3, 1, '#7cc8e6'); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = coast(x, y);
    if (k < 1) p.set(x, y, k > 0.955 ? '#f3dfa8' : k > 0.94 ? '#d9c184' : (x * 7 + y * 13) % 11 === 0 ? '#8fce7a' : '#7bbf68');
    else if (k < 1.05) p.set(x, y, '#8fdcee');
  }
  // a drier south-east
  for (let y = 126; y < 180; y++) for (let x = 84; x < 140; x++) if (coast(x, y) < 0.94) { const k = dist(x, y, 122, 150, 34, 26, 4); if (k < 0.9 || (k < 1 && (x + y) % 2)) p.set(x, y, (x * 5 + y * 3) % 13 === 0 ? '#f0d088' : '#e2bf74'); }
  // mountains, then the river out of them
  for (const [x, y, r, h] of [[48, 62, 11, 18], [96, 60, 12, 20], [60, 66, 10, 14], [84, 66, 11, 16], [72, 60, 14, 26]]) peak(p, x, y, r, h);
  let x = 72; for (let y = 66; y < 192; y++) { x += Math.sin(y / 9) * 0.9; if (coast(x, y) < 1) p.rect(x, y, 3, 1, '#4fb0dc').set(x, y, '#a8e0f0'); }
  for (const [a, b] of [[26, 74], [32, 70], [20, 100], [38, 76], [118, 76], [112, 72], [124, 82], [50, 124], [86, 122], [40, 156], [58, 172], [66, 156]]) pine(p, a, b);
  hut(p, 30, 98, '#e07a5f'); hut(p, 104, 98, '#5b6bd8'); hut(p, 52, 146, '#d9a441'); hut(p, 98, 160, '#c9545a');
  return p;
}

export const countryPlaces = {
  farmbelt() {
    const p = scene(), field = (x, y, w, h, a, b) => { for (let j = 0; j < h; j++) p.rect(x + (j >> 2), y + j, w, 1, j % 3 ? a : b); };
    field(20, 118, 24, 8, '#e9c84a', '#c9a030'); field(46, 118, 20, 8, '#5fa84e', '#4a8c3e'); field(80, 118, 22, 8, '#e98a4a', '#c96f30'); field(106, 118, 22, 8, '#e9c84a', '#c9a030');
    field(24, 142, 22, 8, '#b98bd8', '#9a6cc0'); field(82, 94, 14, 6, '#5fa84e', '#4a8c3e'); field(46, 94, 13, 6, '#e9c84a', '#c9a030');
    p.rect(66, 112, 7, 8, '#c9545a').poly([[65, 112], [69, 107], [73, 112]], '#f4efe4').rect(68, 116, 3, 4, '#f4efe4').rect(74, 108, 4, 12, '#d8dde8').oval(75.5, 108, 2, 2, '#aab2c4');
    return p.outline(OUT);
  },
  capital() {
    const p = scene();
    for (const [x, w, h, c, d] of [[50, 6, 17, '#7a6fc0', '#5a4f9c'], [57, 5, 12, '#5f7fb8', '#48639a'], [84, 6, 20, '#5f7fb8', '#48639a'], [79, 5, 13, '#5fa0b0', '#467f90']]) { p.rect(x, 164 - h, w, h, c).rect(x + w - 2, 164 - h, 2, h, d); for (let y = 166 - h; y < 161; y += 3) p.set(x + 1, y, '#ffe9a3').set(x + 3, y, '#ffe9a3'); }
    p.rect(59, 154, 22, 10, '#fff6e6').rect(59, 163, 22, 2, '#c9bfa6').oval(70, 151, 7, 7, GOLD.a).rect(62, 152, 17, 3, '#fff6e6').oval(68, 148, 2, 2, GOLD.h).rect(70, 139, 1, 6, GOLD.d).rect(71, 139, 5, 3, '#ff6fae');
    for (let x = 61; x < 80; x += 4) p.rect(x, 156, 2, 7, '#c9bfa6');
    return p.outline(OUT);
  },
  country() { // name goes on the ribbon
    const p = scene();
    p.poly([[30, 183], [42, 183], [42, 195], [30, 195], [35, 189]], '#a83f4a').poly([[102, 183], [114, 183], [109, 189], [114, 195], [102, 195]], '#a83f4a').rect(38, 180, 68, 13, '#e8505f').rect(38, 180, 68, 1, '#ff8a90').rect(38, 192, 68, 1, '#a83f4a');
    return p.outline(OUT);
  },
};

const SITES = [[24, 94], [58, 92], [98, 94], [16, 117], [44, 117], [80, 117], [108, 117], [24, 141], [58, 139], [94, 141]];
/** An industrial complex: a works with a chimney, which gets a tower beside it at level 25. */
export function industry(i, tier) {
  const p = scene(), [x, y] = SITES[i];
  p.rect(x + 11, y - 13, 3, 13, '#8a94a8').rect(x + 11, y - 13, 1, 13, '#c4d2e6').rect(x + 11, y - 11, 3, 1, '#ff6b5e');
  if (tier) building(p, i, x + 13, y, 15 + (i % 3) * 2, 0);
  building(p, i, x, y, 8, 0);
  p.outline(OUT);
  return p.oval(x + 13, y - 17, 2, 1, '#ffffffcc').oval(x + 16, y - 20, 2, 1, '#ffffff88');
}

const stone = (face) => { const o = new Px(face.w, face.h), light = (c) => { const n = parseInt(c.slice(1, 7), 16); return ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10; }; face.d.forEach((c, i) => { if (c) { const l = light(c); o.d[i] = l > 200 ? '#e4dfe8' : l > 150 ? STONE.hi : l > 95 ? STONE.a : l > 45 ? STONE.lo : '#4a4658'; } }); return o; };

export const countryThings = (face) => ({
  interns() {
    const p = scene();
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const x = 90 + i * 5 + r, y = 168 + r * 4 - 1; if (coast(x, y + 3) < 0.97) p.rect(x, y, 2, 1, '#eeb48e').rect(x, y + 1, 2, 2, i % 3 ? '#5b6bd8' : '#ff6fae'); }
    return p.outline(OUT);
  },
  money() {
    const p = scene();
    p.poly([[14, 8], [58, 4], [58, 27], [14, 31]], '#8fd08a').poly([[17, 11], [55, 8], [55, 24], [17, 28]], '#6fbf6a').oval(36, 17, 10, 11, '#d6f5c9').stamp(small(face), 29, 10).text('$', 19, 16, '#2f6a3a').text('$', 49, 13, '#2f6a3a');
    return p.outline(OUT);
  },
  highways() {
    const p = scene(), road = (...pts) => { for (let k = 0; k + 1 < pts.length; k++) p.line(...pts[k], ...pts[k + 1], '#4a4654', 4); for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = pts[k], [c, d] = pts[k + 1], n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let q = 1; q < n; q += 5) p.rect(a + ((c - a) * q) / n + 1, b + ((d - b) * q) / n + 1, 2, 1, '#ffe9a3'); } };
    road([16, 96], [126, 96]); road([14, 120], [130, 120]); road([20, 144], [122, 144]); road([40, 96], [40, 144]); road([76, 96], [76, 144], [76, 168]); road([104, 96], [104, 144]);
    p.ring(77, 121, 6, 3, '#4a4654').ring(41, 121, 5, 3, '#4a4654');
    return p;
  },
  crops() {
    const p = scene();
    p.oval(122, 130, 9, 7, '#e9c84a').ring(122, 130, 6, 1, '#a8842a').text('$', 119, 127, '#a8842a');
    return p.outline('#c9a030');
  },
  town() {
    const p = scene();
    for (const [x, y, c] of [[92, 156, '#ff6fae'], [101, 153, '#5fd0ff'], [110, 156, '#ffd84a'], [119, 153, '#ff6fae'], [97, 150, '#8df07c'], [113, 149, '#e07a5f']]) hut(p, x, y, c);
    p.rect(106, 140, 4, 14, '#fff6e6').poly([[105, 140], [108, 134], [111, 140]], '#5b6bd8').rect(94, 164, 2, 4, '#6d4a34').rect(121, 164, 2, 4, '#6d4a34').rect(88, 157, 42, 8, '#2f7a56').rect(88, 157, 42, 1, '#6fc49a');
    return p.outline(OUT);
  },
  anthem() {
    const p = scene();
    for (const [x, y] of [[13, 110], [126, 110], [68, 86]]) { p.rect(x + 1, y - 12, 2, 14, '#6d6880').rect(x - 1, y - 20, 6, 9, '#26222f').oval(x + 1.5, y - 18, 1, 1, '#ff8ac6').oval(x + 1.5, y - 14, 2, 2, '#ff8ac6').set(x + 1, y - 14, '#ffffff'); }
    return p.outline(OUT);
  },
  train() {
    const p = scene();
    p.rect(11, 131, 122, 2, '#d8dde8').rect(11, 133, 122, 1, '#8a94a8');
    for (let x = 14; x < 132; x += 14) p.rect(x, 134, 2, 3, '#aab2c4');
    p.rect(52, 125, 44, 6, '#ffffff').poly([[52, 125], [44, 131], [52, 131]], '#ffffff').rect(48, 129, 48, 1, '#ff6fae');
    for (let x = 54; x < 95; x += 5) p.rect(x, 126, 3, 2, '#22405a');
    return p.outline(OUT);
  },
  larpland() {
    const p = scene();
    p.rect(26, 160, 24, 10, '#ffc0de').rect(26, 160, 24, 1, '#ffffff');
    for (const [x, h, c] of [[25, 17, '#5b6bd8'], [46, 17, '#5b6bd8'], [31, 22, '#ff6fae'], [40, 22, '#ff6fae'], [35, 27, '#ffd84a']]) p.rect(x, 170 - h, 5, h, '#ffe6f0').rect(x + 3, 170 - h, 2, h, '#f0b0cc').poly([[x - 1, 170 - h], [x + 2, 162 - h], [x + 5, 170 - h]], c).rect(x + 2, 174 - h, 1, 2, '#5a4f9c');
    p.rect(35, 164, 5, 6, '#7a4a35');
    p.outline(OUT);
    for (let k = 0; k < 24; k++) { const y = 176 - Math.round(Math.abs(Math.sin(k / 4)) * 5); if (coast(26 + k, 176) < 0.99) p.rect(26 + k, y, 1, 2, '#e8505f'); }
    return p;
  },
  flag() {
    const p = scene();
    p.rect(110, 12, 2, 58, '#d8dde8').oval(110.5, 11, 2, 2, GOLD.a);
    for (let x = 0; x < 30; x++) { const w = Math.round(Math.sin(x / 5) * 1.6); p.rect(112 + x, 14 + w, 1, 8, '#ff6fae').rect(112 + x, 22 + w, 1, 8, '#ffffff').rect(112 + x, 30 + w, 1, 7, '#5fd0ff'); }
    p.stamp(small(face), 118, 17);
    return p.outline(OUT);
  },
  weather() {
    const p = scene();
    p.oval(132, 176, 11, 4, '#6d7a94').oval(128, 173, 6, 4, '#8a98b4').oval(136, 172, 5, 4, '#7d8aa6').outline(OUT);
    for (let i = 0; i < 9; i++) p.rect(123 + i * 2.4, 182 + (i * 5) % 7, 1, 4, '#a8e0f0');
    return p.line(131, 181, 128, 188, '#ffd84a').line(128, 188, 132, 188, '#ffd84a').line(132, 188, 129, 195, '#ffd84a');
  },
  ringwall() {
    const p = scene();
    for (let k = 0; k < 46; k++) { const q = (k / 46) * Math.PI * 2, r = 0.99 + wobble(q, 1, 2, 3), x = 72 + Math.cos(q) * 61 * r, y = 110 + Math.sin(q) * 78 * r; p.ring(x, y, 2.4, 1.2, k % 2 ? '#fff8e0' : '#ffe08a'); }
    return p.outline('#8a6224');
  },
  volcano() {
    const p = scene();
    p.poly([[31, 48], [39, 48], [50, 72], [19, 72]], '#7a4a48').poly([[36, 48], [39, 48], [50, 72], [38, 72]], '#5a3438').rect(31, 47, 9, 2, '#ff8a3d').line(34, 49, 31, 62, '#ff8a3d', 2).line(37, 49, 40, 58, '#ffd84a', 1).rect(24, 66, 9, 1, '#ff6fae').rect(24, 64, 1, 5, GOLD.a).rect(32, 64, 1, 5, GOLD.a).outline(OUT);
    return p.oval(35, 41, 4, 3, '#6d6880').oval(39, 36, 5, 3, '#8a859c').oval(33, 33, 3, 2, '#a8a3b8').rect(30, 43, 1, 2, '#ff8a3d').rect(42, 44, 1, 2, '#ffd84a');
  },
  mount() {
    const p = scene();
    p.poly([[54, 70], [58, 42], [66, 31], [82, 31], [89, 44], [94, 70]], STONE.a).poly([[84, 34], [89, 44], [94, 70], [84, 70]], STONE.lo).stamp(stone(face), 59, 34);
    for (let x = 56; x < 93; x += 3) p.rect(x, 66 + ((x * 5) % 4), 3, 4, x % 2 ? STONE.lo : '#847f90');
    return p.outline(OUT);
  },
  launchpad() {
    const p = scene();
    p.rect(110, 78, 18, 3, '#8a94a8').rect(123, 54, 3, 24, '#e8505f').rect(119, 58, 5, 1, '#e8505f').rect(119, 68, 5, 1, '#e8505f').rect(113, 55, 6, 20, '#ffffff').rect(117, 55, 2, 20, '#c9cfdb').poly([[113, 55], [116, 47], [118, 55]], '#ff6fae').poly([[113, 68], [110, 76], [113, 76]], '#ff6fae').poly([[118, 68], [122, 76], [118, 76]], '#ff6fae').rect(115, 58, 2, 3, '#5fd0ff').rect(114, 75, 4, 3, '#ffb35c');
    return p.outline(OUT);
  },
});

/** Little boats, so the map is never still. */
export function boats(f) {
  const p = scene();
  for (const [x, y, c] of [[16, 178, '#ff6b5e'], [92, 12, '#ffd84a'], [128, 58, '#8df07c'], [70, 200, '#ff8ac6']]) p.rect(x, y + 3 + f, 9, 2, '#f4efe4').rect(x + 1, y + 5 + f, 7, 1, '#a87345').rect(x + 4, y - 3 + f, 1, 6, '#7a5236').poly([[x + 5, y - 3 + f], [x + 9, y + 2 + f], [x + 5, y + 2 + f]], c);
  return p.outline(OUT);
}

// ================================================================ WORLD

const PX = 72, PY = 122, R = 43;
const inPlanet = (x, y) => Math.hypot(x - PX, y - PY) <= R;
const isLand = (x, y) => dist(x, y, 54, 104, 17, 15, 2) < 1 || dist(x, y, 63, 137, 10, 17, 5) < 1 || dist(x, y, 95, 112, 15, 21, 3) < 1 || dist(x, y, 97, 146, 10, 6, 7) < 1 || dist(x, y, 77, 92, 8, 5, 6) < 1;
const shade = (x, y) => Math.hypot(x - PX + 14, y - PY + 16) / R; // light from the upper left

export function space() {
  const p = scene();
  p.bands(0, 0, W, H, ['#120d26', '#1a1236', '#231746', '#1a1236', '#120d26']);
  for (let i = 0; i < 130; i++) { const x = (i * 67 + i * i * 3) % W, y = (i * 41 + i * i * 7) % H; p.set(x, y, ['#ffffff', '#b9a8e8', '#8a7ab8', '#ffe9a3'][i % 4]); if (i % 17 === 0) p.set(x + 1, y, '#8a7ab8').set(x - 1, y, '#8a7ab8').set(x, y + 1, '#8a7ab8').set(x, y - 1, '#8a7ab8'); }
  // the moon, still blank
  p.oval(112, 36, 15, 15, '#d8d4e0').oval(115, 39, 12, 12, '#c4bfd0').oval(109, 33, 11, 11, '#d8d4e0');
  for (const [x, y, r] of [[104, 30, 2], [116, 27, 3], [108, 42, 3], [120, 40, 2], [113, 35, 1]]) p.oval(x, y, r, r, '#aba5ba').oval(x + 0.6, y + 0.6, Math.max(0, r - 1), Math.max(0, r - 1), '#bdb7ca');
  return p;
}
const paint = (sea, seaLo, seaDeep) => {
  const p = scene();
  for (let y = PY - R - 3; y <= PY + R + 3; y++) for (let x = PX - R - 3; x <= PX + R + 3; x++) {
    const d = Math.hypot(x - PX, y - PY), k = shade(x, y) + ((x + y) % 2) * 0.05;
    if (d > R + 0.3) { if (d < R + 2.4) p.set(x, y, '#8fe0ff66'); continue; }
    p.set(x, y, k < 0.85 ? sea : k < 1.18 ? seaLo : seaDeep);
  }
  return p;
};
export function planet() {
  const p = paint('#4fb8ea', '#3a9ad4', '#2b74ac');
  p.stamp(continents(), 0, 0);
  for (let y = PY - R; y <= PY + R; y++) for (let x = PX - R; x <= PX + R; x++) if (inPlanet(x, y) && (y < PY - 37 + Math.sin(x / 3) * 1.5 || y > PY + 38 + Math.sin(x / 4))) p.set(x, y, '#f4fbff');
  return p.stamp(clouds(), 0, 0);
}
function continents() {
  const p = scene();
  for (let y = PY - R; y <= PY + R; y++) for (let x = PX - R; x <= PX + R; x++) if (inPlanet(x, y) && isLand(x, y)) { const k = shade(x, y) + ((x + y) % 2) * 0.05, dry = dist(x, y, 97, 108, 9, 9, 1) < 1; p.set(x, y, dry ? (k < 1.1 ? '#e9c98a' : '#b99a60') : k < 0.85 ? '#7fcf6e' : k < 1.18 ? '#5fae58' : '#417f48'); }
  return p;
}
function clouds() {
  const p = scene(), puff = (x, y, w) => { for (let i = 0; i < w; i++) if (inPlanet(x + i, y)) p.set(x + i, y, '#ffffffdd'); for (let i = 2; i < w - 3; i++) if (inPlanet(x + i, y - 1)) p.set(x + i, y - 1, '#ffffffdd'); };
  puff(36, 118, 13); puff(66, 100, 14); puff(84, 132, 15); puff(48, 152, 14); puff(78, 160, 10); puff(100, 98, 9);
  return p;
}
const lit = (f) => { const p = scene(); for (let i = 0; i < 90; i++) { const x = 34 + ((i * 29 + f * 3) % 80), y = 84 + ((i * 47) % 78); if (inPlanet(x, y) && isLand(x, y) && shade(x, y) > 0.75) p.set(x, y, i % 3 ? '#ffe9a3' : '#ffffff'); } return p; };

export const worldPlaces = {
  seas() { // shipping lanes and cruise ships
    const p = scene();
    for (const pts of [[[40, 128], [50, 134], [72, 122], [82, 128]], [[74, 104], [80, 116], [76, 136], [84, 150]], [[44, 120], [34, 124]]]) for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = pts[k], [c, d] = pts[k + 1], n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let q = 0; q < n; q += 3) p.set(a + ((c - a) * q) / n, b + ((d - b) * q) / n, '#ffffff'); }
    const ships = scene();
    for (const [x, y] of [[42, 127], [74, 112], [76, 142]]) ships.rect(x, y, 8, 2, '#ffffff').rect(x + 1, y + 2, 6, 1, '#ff6b5e').rect(x + 2, y - 2, 4, 2, '#ffd84a');
    return p.stamp(ships.outline(OUT), 0, 0);
  },
  orbit() {
    const p = scene();
    for (let k = 0; k < 220; k++) { const q = (k / 220) * Math.PI * 2, x = PX + Math.cos(q) * 62, y = PY + Math.sin(q) * 50 - Math.cos(q) * 10; if (k % 4 < 2 && !inPlanet(x, y)) p.set(x, y, '#b98bff'); }
    return p;
  },
  world() { // nameplate
    const p = scene();
    p.rect(30, 186, 84, 13, '#2e2540').rect(30, 186, 84, 1, '#b98bff').rect(30, 198, 84, 1, '#6d4fb0').rect(28, 188, 2, 9, '#b98bff').rect(114, 188, 2, 9, '#b98bff');
    return p.outline(OUT);
  },
};

const ANGLES = [40, 66, 92, 118, 144, 216, 242, 268, 294, 320];
export const EMPIRE = [['#e8606a', '#ff9a9a'], ['#c99a62', '#ecc890'], ['#e8384f', '#ff8a90'], ['#e9e0cc', '#ffffff'], ['#f0983a', '#ffc27a'], ['#c9d4e2', '#ffffff'], ['#8fa0ba', '#c4d2e6'], ['#7a6fe0', '#aaa2ff'], ['#f08ac0', '#ffc0de'], ['#ffd84a', '#fff3c4']];
/** Towers so tall they stick out of the planet. Longer from level 25. */
export function empire(i, tier) {
  const p = scene(), q = ((ANGLES[i] - 90) * Math.PI) / 180, len = tier ? 15 : 8, [c, hi] = EMPIRE[i];
  const at = (r) => [PX + Math.cos(q) * r, PY + Math.sin(q) * r], nx = -Math.sin(q), ny = Math.cos(q);
  for (let r = R - 3; r < R + len; r += 0.5) for (let t = -3; t <= 3; t += 0.5) {
    const w = r > R + len * 0.6 ? 2 : 3; if (Math.abs(t) > w) continue;
    const [x, y] = at(r); p.set(x + nx * t, y + ny * t, t < -1 ? hi : c);
  }
  for (let r = R + 1; r < R + len - 2; r += 3) { const [x, y] = at(r); p.set(x, y, '#fff3b0').set(x + nx * 2, y + ny * 2, '#3a3350'); }
  const [x, y] = at(R + len + 1); p.oval(x, y, tier ? 2 : 1, tier ? 2 : 1, hi);
  return p.outline(OUT);
}

/** Both halves of an ellipse around the planet; the far half is hidden behind it. */
const halo = (p, rx, ry, t, cols) => { for (let y = PY - ry - 4; y <= PY + ry + 4; y++) for (let x = 0; x < W; x++) { const k = Math.hypot((x - PX) / rx, (y - PY - 6) / ry); if (k <= 1 && k > 1 - t && !(y < PY + 6 && inPlanet(x, y))) p.set(x, y, cols[Math.min(cols.length - 1, Math.floor(((1 - k) / t) * cols.length))]); } return p; };

export const worldThings = (face) => ({
  satellites() {
    const p = scene();
    for (const [x, y] of [[14, 84], [122, 78], [16, 160], [120, 168]]) p.rect(x + 5, y, 5, 5, '#d8dde8').rect(x, y + 1, 4, 3, '#5b8ad8').rect(x + 11, y + 1, 4, 3, '#5b8ad8').rect(x + 4, y + 2, 1, 1, '#ffffff').rect(x + 10, y + 2, 1, 1, '#ffffff').oval(x + 7, y + 2, 1, 1, '#ff6fae');
    return p.outline(OUT);
  },
  alienboard() {
    const p = scene();
    p.rect(18, 34, 34, 20, '#26222f').rect(20, 36, 30, 16, '#8df07c').stamp(small(face), 21, 36).text('$', 38, 39, '#1f5a32').rect(38, 46, 9, 1, '#1f5a32').rect(38, 48, 6, 1, '#1f5a32').rect(26, 54, 2, 6, '#8a94a8').rect(42, 54, 2, 6, '#8a94a8').rect(24, 60, 22, 2, '#8a94a8');
    return p.outline(OUT);
  },
  smile() {
    const p = scene();
    for (let x = 52; x <= 92; x++) { const y = 143 + Math.round(11 * (1 - ((x - 72) / 20) ** 2)); p.rect(x, y, 1, 3, '#ffffff').set(x, y + 3, '#2b74ac'); }
    return p.rect(50, 141, 3, 4, '#ffffff').rect(92, 141, 3, 4, '#ffffff');
  },
  aurora() {
    const p = scene();
    for (let x = 42; x < 104; x++) { const y = PY - Math.sqrt(Math.max(0, (R + 5) ** 2 - (x - PX) ** 2)) + Math.sin(x / 4) * 2; for (let j = 0; j < 11; j++) if ((x + j) % 2 || j < 4) p.set(x, y - j + 3, (j < 4 ? '#8df07c' : j < 8 ? '#5fd0ff' : '#ff8ac6') + (j < 4 ? 'cc' : '88')); }
    return p;
  },
  pinksea() {
    const p = scene(), sea = paint('#ff9ccc', '#f078b0', '#b8528a');
    for (let y = PY - 36; y <= PY + 37; y++) for (let x = PX - R; x <= PX + R; x++) if (inPlanet(x, y) && !isLand(x, y)) p.set(x, y, sea.get(x, y));
    return p.stamp(clouds(), 0, 0);
  },
  orbitlambo() {
    const p = scene();
    p.poly([[14, 178], [21, 172], [30, 172], [39, 176], [39, 180], [14, 180]], '#a6e22e').rect(22, 173, 8, 3, '#22303a').oval(19, 180, 2, 2, '#4a4458').oval(34, 180, 2, 2, '#4a4458').rect(14, 177, 2, 1, '#fff8e0').rect(40, 177, 4, 2, '#ff8a3d').rect(44, 177, 2, 1, '#ffd84a');
    return p.outline(OUT);
  },
  station() {
    const p = scene();
    p.rect(98, 178, 26, 3, '#d8dde8').rect(107, 171, 8, 14, '#ffffff').rect(107, 171, 8, 2, GOLD.a).rect(109, 175, 4, 3, '#5fd0ff').rect(94, 174, 5, 11, '#5b8ad8').rect(123, 174, 5, 11, '#5b8ad8').rect(94, 179, 5, 1, '#c4d2e6').rect(123, 179, 5, 1, '#c4d2e6').rect(110, 166, 1, 5, '#8a94a8').rect(109, 165, 3, 1, '#ff6fae');
    return p.outline(OUT);
  },
  goldyou() {
    const p = scene(), { a, d, h } = GOLD, x = 53, y = 84;
    p.rect(x - 1, y - 2, 12, 4, '#eef2f8').rect(x + 1, y - 10, 3, 8, a).rect(x + 6, y - 10, 3, 8, a).rect(x, y - 21, 10, 11, a).rect(x + 8, y - 21, 2, 11, d).rect(x + 2, y - 30, 7, 9, a).rect(x + 2, y - 32, 7, 3, d).rect(x + 2, y - 27, 3, 2, OUT).rect(x + 6, y - 27, 2, 2, OUT).line(x, y - 20, x - 4, y - 28, a, 2).rect(x - 6, y - 32, 3, 4, '#5fd0ff').rect(x, y - 21, 1, 9, h);
    return p.outline(OUT);
  },
  comet() {
    const p = scene();
    for (let i = 0; i < 46; i++) { const w = Math.round(6 * (1 - i / 46)); for (let j = -w; j <= w; j++) if ((i + j) % 2 === 0 || i < 14) p.set(20 + i, 18 - i * 0.32 + j, i < 14 ? '#ffd6ea' : i < 28 ? '#ff8ac6bb' : '#b98bff77'); }
    return p.stamp(scene().oval(18, 19, 7, 7, '#fff3e0').oval(20, 21, 5, 5, '#ffd84a').text('$', 16, 17, '#8a5a14').outline(OUT), 0, 0);
  },
  ring: () => halo(scene(), 66, 15, 0.2, ['#ffe08a', '#fffbe8', '#ffffff', '#fffbe8', '#ffe08a']).outline('#8a6224'),
  elevator() {
    const p = scene();
    p.rect(71, 0, 1, 80, '#d8dde8').rect(74, 0, 1, 80, '#d8dde8');
    for (let y = 2; y < 80; y += 5) p.rect(72, y, 2, 1, '#8a94a8');
    p.rect(69, 40, 8, 11, '#ff6fae').rect(69, 40, 8, 2, '#ffc0de').rect(71, 44, 4, 4, '#5fd0ff').rect(68, 76, 10, 5, '#eef2f8');
    return p.outline(OUT);
  },
  planetshades() {
    const p = scene();
    p.rect(37, 106, 71, 4, '#26222f').poly([[42, 107], [68, 107], [65, 122], [59, 126], [49, 126], [43, 121]], '#26222f').poly([[76, 107], [103, 107], [101, 121], [95, 126], [85, 126], [79, 122]], '#26222f');
    p.poly([[46, 110], [55, 110], [48, 118]], '#8f7bff').poly([[80, 110], [89, 110], [82, 118]], '#8f7bff').rect(53, 121, 7, 1, '#ff6fae').rect(88, 121, 7, 1, '#ff6fae').rect(40, 107, 66, 1, '#5a5078');
    return p.outline(OUT);
  },
  goldenhour() {
    const p = scene();
    for (let y = 0; y < 208; y++) for (let x = 0; x < 100; x++) { const k = Math.hypot(x + 6, (y - 120) * 1.05); if (k < 34) p.set(x, y, k < 24 ? '#fff3c4' : k < 29 ? '#ffd84a' : '#ffb35c'); else if (k < 52 && (x + y) % 2) p.set(x, y, '#ffb35c66'); }
    return p;
  },
  moon() {
    const p = scene();
    p.oval(112, 34, 19, 19, '#e9e4f0').oval(115, 37, 15, 15, '#d0cadb').oval(109, 31, 14, 14, '#e9e4f0').stamp(stone(face), 98, 18);
    for (let y = 14; y < 56; y++) for (let x = 90; x < 134; x++) if (Math.hypot(x - 112, y - 34) > 19.4) p.set(x, y, null);
    return p.outline(OUT);
  },
});
export { lit as cityLights };

/** The world picture used in menus: planet plus whatever you own of it so far. */
export const worldThumb = (id) => { const p = space().stamp(planet(), 0, 0); if (id !== 'world') p.stamp(worldPlaces.seas(), 0, 0); if (id === 'orbit') p.stamp(worldPlaces.orbit(), 0, 0).stamp(empire(0, 1), 0, 0).stamp(empire(8, 1), 0, 0); return p; };
export const countryThumb = (id) => { const p = land(); if (id !== 'country') p.stamp(countryPlaces.farmbelt(), 0, 0); if (id === 'capital') p.stamp(countryPlaces.capital(), 0, 0); return p; };

// ================================================================ icons, 18x18

const industryIcon = (i) => { const p = new Px(18, 18); p.rect(12, 5, 3, 12, '#8a94a8').rect(12, 7, 3, 1, '#ff6b5e').oval(14, 2, 2, 1, '#ffffff'); building(p, i, 1, 17, 5, 0); return p.outline(OUT); };
const empireIcon = (i) => { const p = new Px(18, 18), [c, hi] = EMPIRE[i]; p.oval(9, 19, 9, 7, '#3a9ad4').oval(6, 15, 4, 2, '#5fae58').rect(6, 5, 6, 10, c).rect(6, 5, 2, 10, hi).rect(7, 2, 4, 3, c).rect(8, 0, 2, 3, hi).rect(8, 7, 1, 2, '#3a3350').rect(10, 7, 1, 2, '#fff3b0').rect(8, 11, 1, 2, '#fff3b0').rect(10, 11, 1, 2, '#3a3350'); return p.outline(OUT); };
export { empireIcon, industryIcon };

/** Icons cut from the full-size sprites: [things, name, x, y, size]; bigger cuts are halved. */
export const cut = (p, x, y, w) => { const c = p.crop(x, y, w, w); if (w <= 18) return c; const k = w / 18, o = new Px(18, 18); for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) o.set(i, j, c.get(Math.floor((i + 0.5) * k), Math.floor((j + 0.5) * k))); return o; };
export function icons(face) {
  const c = countryThings(face), w = worldThings(face), own = (draw) => { const p = new Px(18, 18); draw(p); return p.outline(OUT); };
  return {
    country: own((p) => p.oval(9, 10, 7, 6, '#7bbf68').oval(6, 12, 3, 2, '#e2bf74').poly([[9, 8], [6, 12], [12, 12]], STONE.a).rect(11, 1, 1, 9, '#d8dde8').rect(12, 1, 5, 4, '#ff6fae')),
    industries: own((p) => p.rect(1, 10, 16, 7, '#8fa0ba').rect(1, 10, 16, 1, '#c4d2e6').rect(2, 3, 3, 7, '#8a94a8').rect(7, 5, 3, 5, '#8a94a8').rect(2, 5, 3, 1, '#ff6b5e').rect(7, 7, 3, 1, '#ff6b5e').rect(12, 6, 5, 4, '#e8606a').rect(3, 12, 3, 3, '#fff0b0').rect(8, 12, 3, 3, '#fff0b0').rect(13, 12, 3, 5, OUT)),
    world: own((p) => p.oval(9, 9, 7, 7, '#3a9ad4').oval(7, 7, 4, 4, '#4fb8ea').oval(6, 7, 3, 2, '#7fcf6e').oval(12, 10, 2, 4, '#5fae58').rect(6, 13, 4, 1, '#ffffff').rect(9, 4, 4, 1, '#ffffff')),
    empires: own((p) => p.poly([[2, 13], [1, 4], [5, 8], [9, 2], [13, 8], [17, 4], [16, 13]], '#ffd84a').rect(2, 13, 15, 3, '#f2b632').oval(9, 11, 2, 2, '#3a9ad4').rect(8, 10, 2, 1, '#7fcf6e')),
    interns: own((p) => { for (const [x, y, k] of [[3, 3, '#5b6bd8'], [11, 3, '#ff6fae'], [1, 10, '#ff6fae'], [7, 10, '#5b6bd8'], [13, 10, '#5b6bd8']]) p.rect(x, y, 3, 2, '#eeb48e').rect(x, y + 2, 3, 4, k); }),
    money: own((p) => p.rect(1, 4, 16, 10, '#8fd08a').rect(2, 5, 14, 8, '#6fbf6a').oval(9, 9, 4, 4, '#d6f5c9').rect(7, 6, 4, 2, '#4a2c22').rect(7, 8, 4, 3, '#eeb48e').rect(7, 8, 3, 1, OUT).rect(3, 8, 1, 2, '#2f6a3a').rect(14, 8, 1, 2, '#2f6a3a')),
    highways: own((p) => p.poly([[6, 1], [11, 1], [17, 17], [1, 17]], '#4a4654').rect(8, 3, 2, 2, '#ffe9a3').rect(8, 7, 2, 3, '#ffe9a3').rect(8, 12, 2, 4, '#ffe9a3')),
    crops: own((p) => p.rect(1, 1, 16, 16, '#e9c84a').ring(9, 9, 7, 1, '#a8842a').ring(9, 9, 5, 1, '#a8842a').text('$', 7, 7, '#a8842a')),
    town: own((p) => { hut(p, 2, 10, '#ff6fae'); hut(p, 10, 10, '#5fd0ff'); p.rect(1, 12, 16, 5, '#2f7a56').rect(3, 14, 12, 1, '#ffffff'); }),
    anthem: cut(c.anthem(), 60, 65, 18), train: cut(c.train(), 42, 120, 18), larpland: cut(c.larpland(), 21, 134, 36), flag: cut(c.flag(), 107, 8, 36),
    weather: own((p) => p.oval(9, 7, 7, 3, '#6d7a94').oval(6, 5, 4, 3, '#8a98b4').oval(12, 5, 3, 3, '#7d8aa6').rect(4, 12, 1, 4, '#5fd0ff').rect(13, 12, 1, 4, '#5fd0ff').line(9, 11, 7, 14, '#ffd84a').line(7, 14, 11, 14, '#ffd84a').line(11, 14, 9, 17, '#ffd84a')),
    ringwall: own((p) => p.ring(5, 6, 4, 2, '#fff8e0').ring(13, 6, 4, 2, '#ffe08a').rect(4, 10, 2, 6, '#6d6880').rect(12, 10, 2, 6, '#6d6880').rect(1, 15, 16, 2, '#f3dfa8')),
    volcano: cut(c.volcano(), 17, 38, 36), mount: cut(c.mount(), 54, 30, 40), launchpad: cut(c.launchpad(), 102, 46, 36),
    satellites: cut(w.satellites(), 13, 78, 18), alienboard: cut(w.alienboard(), 17, 30, 36),
    smile: own((p) => { p.oval(9, 9, 7, 7, '#3a9ad4').oval(5, 6, 2, 2, '#5fae58').oval(13, 6, 2, 2, '#5fae58'); for (let x = 4; x <= 14; x++) p.rect(x, 10 + Math.round(3 * (1 - ((x - 9) / 5) ** 2)), 1, 2, '#ffffff'); }),
    aurora: own((p) => { for (let x = 1; x < 17; x++) { const y = 5 + Math.round(Math.sin(x / 2.5) * 2); p.rect(x, y, 1, 3, '#ff8ac6').rect(x, y + 3, 1, 3, '#5fd0ff').rect(x, y + 6, 1, 4, '#8df07c'); } }),
    pinksea: own((p) => p.oval(9, 9, 7, 7, '#f078b0').oval(7, 7, 4, 4, '#ff9ccc').oval(6, 7, 3, 2, '#7fcf6e').oval(12, 10, 2, 4, '#5fae58')),
    orbitlambo: cut(w.orbitlambo(), 13, 160, 34), station: cut(w.station(), 93, 159, 36), goldyou: cut(w.goldyou(), 38, 50, 38),
    comet: own((p) => { for (let i = 0; i < 12; i++) p.rect(5 + i, 11 - i * 0.7, 1, Math.max(1, 6 - i / 2), i < 6 ? '#ff8ac6' : '#b98bff'); p.oval(5, 12, 4, 4, '#ffd84a').oval(4, 11, 2, 2, '#fff3e0'); }),
    ring: own((p) => { p.oval(9, 9, 5, 5, '#3a9ad4').oval(7, 7, 2, 2, '#7fcf6e'); for (let x = 0; x < 18; x++) for (let y = 5; y < 16; y++) { const k = Math.hypot((x - 9) / 8.5, (y - 10) / 3.5); if (k <= 1.02 && k > 0.66 && !(y < 10 && Math.hypot(x - 9, y - 9) < 5.4)) p.set(x, y, '#fff3c4'); } }),
    elevator: cut(w.elevator(), 64, 37, 18),
    planetshades: own((p) => p.oval(9, 9, 7, 7, '#3a9ad4').oval(6, 13, 3, 1, '#7fcf6e').rect(1, 6, 16, 2, '#26222f').rect(3, 7, 5, 4, '#26222f').rect(10, 7, 5, 4, '#26222f').rect(4, 8, 2, 1, '#8f7bff').rect(11, 8, 2, 1, '#8f7bff')),
    goldenhour: own((p) => { for (let k = 0; k < 8; k++) { const q = (k / 8) * Math.PI * 2; p.line(9 + Math.cos(q) * 6, 9 + Math.sin(q) * 6, 9 + Math.cos(q) * 7, 9 + Math.sin(q) * 7, '#ffb35c', 2); } p.oval(9, 9, 4, 4, '#ffd84a').oval(8, 8, 2, 2, '#fff3c4'); }),
    moon: cut(w.moon(), 92, 14, 40),
  };
}
