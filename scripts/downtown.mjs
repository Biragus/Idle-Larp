// The City stage, half-size pixels, in clear strips from back to front: sky, skyline (foot at y 240),
// monorail, one building per company (foot at 298), road, promenade, water.
import { building, cars as oldCars, GOLD, OUT, places as oldPlaces, statue as oldStatue, things as oldThings } from './city.mjs';
import { at, BLEED, H, put, scene, W, wide } from './fine.mjs';
import { Px } from './px.mjs';

const L = -BLEED, R = W + BLEED, FULL = R - L, BASE = 240;
const lit = (p, x, y, w, h, dark, on, seed = 0) => { for (let j = y; j < y + h; j += 4) for (let i = x; i < x + w; i += 3) p.rect(i, j, 1, 2, (i * 7 + j * 5 + seed) % 5 < 2 ? on : dark); return p; };
const tower = (p, x, w, h, c, hi, lo) => lit(p.rect(x, BASE - h, w, h, c).rect(x, BASE - h, 1, h, hi).rect(x + w - 3, BASE - h, 3, h, lo).rect(x, BASE - h, w, 1, hi), x + 2, BASE - h + 4, w - 6, h - 6, '#2f3a5a', '#ffe9a3', x);
const house = (p, x, y, c) => { p.rect(x, y - 9, 14, 9, '#f4efe4').rect(x + 10, y - 9, 4, 9, '#d9cfba'); for (let j = 0; j < 6; j++) p.rect(x - 1 + j, y - 10 - j, 16 - j * 2, 1, c); return p.rect(x + 2, y - 7, 3, 3, '#5f8ad0').rect(x + 7, y - 6, 3, 6, '#7a4a35'); };
const tree = (p, x, y) => p.rect(x, y - 6, 2, 7, '#7a4a35').oval(x + 0.5, y - 10, 5, 5, '#3f8a56').oval(x - 1, y - 12, 2.5, 2.5, '#58a86c');

export function sky() {
  const p = wide().bands(L, 0, FULL, 226, ['#3f6fc4', '#5a94d8', '#84b9e6', '#b9dcee', '#ffe3b8']);
  p.oval(232, 190, 17, 17, '#fff3c4');
  for (const [x, y, s] of [[34, 96, 1], [166, 78, 1.2], [262, 120, 0.9], [104, 138, 0.8], [-16, 60, 1], [304, 64, 1.1]]) p.oval(x, y, 19 * s, 3, '#ffffff').oval(x + 8 * s, y - 4, 11 * s, 5, '#ffffff').oval(x - 7 * s, y - 2, 8 * s, 4, '#ffffff').oval(x - 3 * s, y + 2, 14 * s, 1, '#dcebf6');
  for (let x = L; x < R; x++) p.rect(x, 216 - Math.round(Math.sin(x / 34) * 8 + Math.sin(x / 14) * 3), 1, 50, '#6fa889').rect(x, 230 - Math.round(Math.sin(x / 22 + 2) * 6), 1, 40, '#5a9474');
  // the plain, with the few houses that were here first
  p.bands(L, 240, FULL, 60, ['#6fae62', '#62a058']); for (let y = 240; y < 298; y++) for (let x = L; x < R; x++) if ((x * 7 + y * 13) % 31 === 0) p.set(x, y, '#7fbd6e');
  for (const [x, y, c] of [[-26, 276, '#d9a441'], [26, 266, '#e07a5f'], [68, 284, '#5fb7a5'], [176, 270, '#d9a441'], [222, 286, '#c9545a'], [300, 272, '#5fb7a5']]) house(p, x, y, c);
  for (const [x, y] of [[-8, 286], [10, 282], [50, 272], [94, 276], [118, 264], [150, 284], [204, 278], [250, 270], [272, 288], [318, 286]]) tree(p, x, y);
  // pavement, road, promenade, water
  p.rect(L, 298, FULL, 5, '#d8d2c8').rect(L, 302, FULL, 1, '#aaa49a').rect(L, 303, FULL, 17, '#4a4654').rect(L, 303, FULL, 1, '#35323e').rect(L, 320, FULL, 30, '#cfc6b8').rect(L, 320, FULL, 2, '#efe8da').rect(L, 324, FULL, 1, '#bdb3a4');
  for (let x = L + 4; x < R; x += 16) p.rect(x, 311, 8, 1, '#ffe9a3').rect(x, 325, 1, 24, '#c2b9aa'); p.rect(L, 336, FULL, 1, '#c2b9aa');
  p.rect(L, 349, FULL, 3, '#8a8078').rect(L, 349, FULL, 1, '#efe8da').bands(L, 352, FULL, 64, ['#3f9fd0', '#2f86bc', '#2570a6']);
  for (let i = 0; i < 44; i++) { const x = L + ((i * 83) % FULL), y = 356 + ((i * 37) % 58), w = 8 + ((i * 5) % 14); p.rect(x, y, w, 1, '#a8e0f0').rect(x + 3, y + 1, w - 7, 1, '#7cc8e6'); }
  return p;
}

export const places = {
  city: () => scene().rect(22, 344, 4, 7, '#6d4a34').rect(84, 344, 4, 7, '#6d4a34').rect(16, 324, 78, 21, '#2f7a56').frame(18, 326, 74, 17, '#e9f6e4').outline(OUT), // the app writes the name on it
  harbour: () => at(oldPlaces.harbour(), 1.5, 58, 408),
  downtown() {
    const p = wide();
    for (const [x, w, h, c] of [[-38, 17, 60, 1], [-18, 15, 84, 0], [2, 17, 66, 2], [22, 17, 92, 1], [42, 15, 74, 0], [60, 18, 104, 2], [100, 16, 88, 1], [164, 17, 96, 0], [184, 15, 76, 2], [202, 26, 112, 3], [231, 16, 84, 0], [250, 18, 100, 1], [271, 15, 70, 2], [290, 17, 90, 0], [310, 15, 62, 1]]) tower(p, x, w, h, ...[['#5f7fb8', '#8fb0de', '#48639a'], ['#7a6fc0', '#a89fe0', '#5a4f9c'], ['#5fa0b0', '#8fcfd8', '#467f90'], ['#4a6aa8', '#7fa2d8', '#36508a']][c]);
    p.rect(30, 136, 1, 12, '#c9cfdb').rect(258, 130, 1, 10, '#c9cfdb').rect(258, 129, 1, 1, '#ff5f7a').poly([[100, 152], [108, 142], [115, 152]], '#5a4f9c').poly([[60, 136], [69, 126], [77, 136]], '#467f90');
    return p.outline(OUT);
  },
};

/** Ninety metres of you, taking a selfie, in whatever you wear. */
const STATUE = [138, BASE];
export const statue = (outfit) => at(oldStatue(outfit), 1, ...STATUE);

const SLOT = [22, 47, 72, 97, 122, 147, 172, 197, 222, 247];
/** One building per company, in a row; taller from level 25. */
export const company = (i, tier) => { const p = new Px(40, 60); building(p, i, 14, 59, (tier ? 24 : 13) + ((i * 5) % 7), tier); return at(p.outline(OUT), 1.5, SLOT[i] + 1, 299); };

const plane = (p) => { p.rect(224, 80, 30, 5, '#ffffff').rect(220, 81, 4, 3, '#ffffff').poly([[247, 80], [255, 70], [255, 80]], '#5b6bd8').poly([[232, 84], [239, 84], [247, 92], [242, 92]], '#aab2c4').rect(222, 81, 2, 1, '#22405a'); for (let x = 226; x < 247; x += 3) p.set(x, 82, '#22405a'); return p; };
export function things(face) {
  const old = oldThings(face);
  return {
    stadium() {
      const p = scene(), x0 = 236, y0 = 206;
      for (const x of [200, 271]) { p.rect(x, 172, 2, 36, '#7f8aa0').rect(x - 4, 166, 10, 7, '#5a6478'); for (let i = 0; i < 3; i++) p.rect(x - 3 + i * 3, 167, 2, 2, '#fff8d0').rect(x - 3 + i * 3, 170, 2, 2, '#fff8d0'); }
      p.rect(200, y0, 73, BASE - y0, '#aab2c4'); for (let x = 203; x < 272; x += 6) p.rect(x, y0 + 14, 3, BASE - y0 - 14, '#7f8aa0');
      p.oval(x0, y0, 37, 13, '#eef2f8').oval(x0, y0, 32, 10, '#5b6bd8'); for (let i = 0; i < 90; i++) { const a = i * 2.4, k = 0.72 + ((i * 7) % 20) / 80; p.set(x0 + Math.cos(a) * 32 * k, y0 + Math.sin(a) * 10 * k, ['#ffd84a', '#ffffff', '#ff8ac6'][i % 3]); }
      p.oval(x0, y0 + 2, 22, 6, '#5fc06a').rect(x0, y0 - 4, 1, 12, '#d6f5c9').oval(x0, y0 + 2, 4, 2, '#d6f5c9').oval(x0, y0 + 2, 3, 1, '#5fc06a');
      return p.outline(OUT);
    },
    airport: () => plane(put(scene(), old.airport().crop(0, 70, 13, 80), 1, 108, BASE)).outline(OUT),
    billboard() { const p = scene(); return p.rect(196, 344, 3, 7, '#6d6880').rect(221, 344, 3, 7, '#6d6880').rect(191, 306, 38, 39, '#f4efe4').rect(193, 308, 34, 35, '#ff8ac6').rect(193, 332, 34, 11, '#ff6fae').stamp(face, 196, 311).outline(OUT); },
    park: () => at(old.park(), 1.5, 126, 350),
    hq: () => at(old.hq(), 1, 88, BASE),
    lighthouse: () => at(old.lighthouse(), 1, 255, 350),
    yacht: () => at(old.yacht(), 1.5, 142, 407),
    bridge() {
      const p = wide();
      p.rect(196, 386, R - 196, 4, '#ff6b5e').rect(196, 390, R - 196, 2, '#a83f4a'); for (const x of [218, 280]) p.rect(x, 354, 5, 60, '#ff6b5e').rect(x, 354, 1, 60, '#ffa090').rect(x - 1, 366, 7, 2, '#e8505f').rect(x - 2, 408, 9, 6, '#8a8078');
      p.outline(OUT);
      for (let x = 196; x < R; x++) { const y = x < 220 ? 355 + ((220 - x) / 24) ** 1.3 * 30 : x > 282 ? 355 + ((x - 282) / 46) ** 1.5 * 30 : 382 - ((x - 251) / 31) ** 2 * 27; p.rect(x, y, 1, 2, '#ffa090'); if (x % 5 === 0) p.rect(x, y + 2, 1, Math.max(0, 384 - y), '#ffc0b0'); }
      return p;
    },
    screen: () => at(old.screen(), 1, 215, 152),
    biceps: () => at(old.biceps(), 1, 180, BASE),
    monorail(part) { // part: see moves.mjs
      const p = wide(); if (part !== 2) p.rect(L, 248, FULL, 3, '#d8dde8').rect(L, 250, FULL, 1, '#8a94a8'); if (part !== 2) for (let x = L + 10; x < R; x += 28) p.rect(x, 251, 3, 12, '#aab2c4').rect(x + 2, 251, 1, 12, '#7d879c');
      if (part === 1) return p.outline(OUT);
      p.rect(28, 238, 66, 10, '#ffffff').poly([[28, 238], [20, 247], [28, 247]], '#ffffff').poly([[94, 238], [102, 247], [94, 247]], '#ffffff').rect(23, 245, 77, 2, '#ff6fae'); for (let x = 32; x < 92; x += 7) p.rect(x, 240, 5, 3, '#22405a').set(x, 240, '#8fd0f0');
      return p.outline(OUT);
    },
    wheel(part) {
      const p = scene(), x0 = 40, y0 = 192, n = 12, spots = [...Array(n)].map((_, k) => [x0 + Math.cos((k * 2 * Math.PI) / n) * 28, y0 + Math.sin((k * 2 * Math.PI) / n) * 28]);
      if (part !== 2) p.line(x0, y0, 26, BASE, '#e9e4f0', 2).line(x0, y0, 54, BASE, '#e9e4f0', 2);
      if (part === 1) return p.outline(OUT);
      p.ring(x0, y0, 29, 2, '#ff8ac6').outline(OUT); spots.forEach(([x, y]) => p.line(x0, y0, x, y, '#ffd6ea'));
      const c = scene(); spots.forEach(([x, y], k) => c.rect(Math.round(x) - 3, Math.round(y) - 2, 7, 6, ['#ffd84a', '#5fd0ff', '#8df07c', '#ff6b5e', '#b98bff'][k % 5]).rect(Math.round(x) - 2, Math.round(y) - 1, 5, 2, '#ffffff')); c.oval(x0, y0, 3, 3, '#ffd84a');
      return p.stamp(c.outline(OUT), 0, 0);
    },
    taxis() { const cab = old.taxis().crop(8, 152, 22, 13); return [34, 100, 166, 242].reduce((p, x) => put(p, cab, 1.5, x, 317), scene()); },
    blimp: () => at(old.blimp(), 1.5, 112, 82),
    cannon(part) {
      const p = put(scene(), old.cannon().crop(128, 160, 16, 23), 1.5, 170, 350), q = scene();
      if (part === 1) return p;
      for (const [x, y] of [[182, 316], [192, 300], [178, 296], [186, 282], [198, 276], [176, 272], [190, 262]]) q.rect(x, y, 8, 5, '#6fbf6a').rect(x + 1, y + 1, 6, 3, '#8fd08a').rect(x + 3, y + 2, 2, 1, '#2f6a3a');
      return p.stamp(q.outline(OUT), 0, 0);
    },
    bigjet: () => at(old.bigjet(), 1.5, 186, 46),
    dome() {
      const p = scene();
      for (let y = 88; y < 298; y++) for (let x = 0; x < W; x++) { const q = Math.hypot((x - 144) / 134, (y - 298) / 208); if (q <= 1 && q > 0.985) p.set(x, y, '#e6fbffdd'); else if (q <= 0.985 && q > 0.968) p.set(x, y, '#a8f0ff55'); }
      for (const k of [0.35, 0.68]) for (let y = 92; y < 298; y++) { const r = Math.sqrt(1 - ((y - 298) / 208) ** 2) * 134 * k; p.set(144 - r, y, '#e6fbff66').set(144 + r, y, '#e6fbff66'); }
      return p;
    },
    lasers() {
      const s = oldStatue(3).bounds(), ex = Math.round(STATUE[0] - s[2] / 2) - s[0], ey = BASE - s[3] + 1 - s[1], x = 67 + ex, y = 58 + ey, p = wide();
      for (let i = x; i > L - 1; i--) { const j = y + (x - i) * 0.36; p.rect(i, j - 1, 1, 3, '#ff3f5a').rect(i, j, 1, 1, '#ffd0d8'); }
      return p.rect(x - 1, y - 1, 5, 3, '#ff3f5a').rect(x + 7, y - 1, 4, 3, '#ff3f5a').rect(x + 1, y, 1, 1, '#ffffff').rect(x + 8, y, 1, 1, '#ffffff');
    },
  };
}
export function fireworks(frame) {
  const p = wide();
  for (const [x, y, r, c] of frame ? [[36, 128, 18, '#ff8ac6'], [196, 98, 20, '#ffd84a'], [268, 150, 15, '#8df07c'], [310, 90, 16, '#5fd0ff']] : [[170, 122, 15, '#5fd0ff'], [262, 110, 18, '#ff8ac6'], [22, 104, 15, '#ffd84a'], [-20, 130, 14, '#8df07c']])
    for (let k = 0; k < 14; k++) { const q = (k / 14) * Math.PI * 2, u = Math.cos(q), v = Math.sin(q), n = k % 2 ? r : r * 0.75; p.line(x + u * n * 0.4, y + v * n * 0.4, x + u * n, y + v * n, c).rect(x + u * (n + 2), y + v * (n + 2), k % 2 ? 2 : 1, k % 2 ? 2 : 1, '#ffffff'); }
  return p;
}
export function cars(frame) { const o = oldCars(0), p = scene(); [[26, 40], [60, 128], [106, 214]].forEach(([x, to]) => put(p, o.crop(x - 1, 153, 17, 11), 1.5, to, 317 - frame)); return p; }

/** The picture in menus shows every district so far. */
export function thumb(id) {
  const p = sky(), seen = ['city', 'harbour', 'downtown'].slice(0, ['city', 'harbour', 'downtown'].indexOf(id) + 1);
  if (seen.includes('downtown')) { const d = places.downtown(); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d.get(x, y)) p.set(x, y, d.get(x, y)); }
  for (const k of ['harbour', 'city']) if (seen.includes(k)) p.stamp(places[k](), 0, 0);
  return p.crop(0, id === 'downtown' ? 118 : 214, W, 200);
}
