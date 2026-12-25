// How the guy looks at every place from the city on: one picture each, in two frames.
// He is drawn at the size and angle he has at his desk (facing left, feet on y 118).
import { GOLD, OUT, small } from './city.mjs';
import { Px } from './px.mjs';

export const PW = 112, PH = 128;
const RAD = Math.PI / 180, px = () => new Px(PW, PH);
const SKIN = { a: '#eeb48e', d: '#c9825f' }, AURA = { a: '#8fd8e8', d: '#5f8fd0' }, LILAC = { a: '#d8b0f0', d: '#a878d0' }, GILT = { a: '#ffd84a', d: '#e0a030' };
const HX = 39, HY = 16; // where the head goes
const stars = (p, n, cols, x0 = 0, y0 = 0, w = PW, h = PH) => { for (let i = 0; i < n; i++) p.set(x0 + ((i * 61 + i * i * 3) % w), y0 + ((i * 43 + i * i * 5) % h), cols[i % cols.length]); return p; };
const twinkle = (p, x, y, c = '#ffffff', r = 2) => { for (let k = 1; k <= r; k++) p.set(x + k, y, c).set(x - k, y, c).set(x, y + k, c).set(x, y - k, c); return p.set(x, y, '#ffffff'); };
const layer = (p, draw, line = OUT) => { const o = px(); draw(o); return p.stamp(line ? o.outline(line) : o, 0, 0); };

/** The head in another skin. Hair and shades stay unless the skin is made of stars. */
const HAIRS = { '#4a2c22': 1, '#6b4232': 1, '#9a6248': 1 };
function tinted(face, skin, hair) {
  if (skin === SKIN && !hair) return face;
  const o = new Px(face.w, face.h), map = { '#eeb48e': skin.a, '#ffd3b0': '#ffffff', '#c9825f': skin.d, '#8a4038': skin.d };
  face.d.forEach((c, i) => { if (c) o.d[i] = hair && HAIRS[c] ? (c === '#4a2c22' ? hair : skin.d) : map[c] ?? c; });
  return o;
}

/**
 * o: { c: {a,d,h} clothes, legs: {a,d}, shoe, skin, hair, sit, arm: 'rest' | 'hold' | 'raise', chest(p), up }
 * Returns where the hand is, for whatever he holds.
 */
function guy(p, face, o) {
  const { c, legs = c, shoe = '#6b3f2a', skin = SKIN, sit, arm = 'rest', up = 0 } = o, y = -up;
  if (sit) layer(p, (q) => q.rect(43, y + 86, 30, 11, legs.a).rect(43, y + 94, 30, 3, legs.d).rect(41, y + 88, 10, 26, legs.a).rect(48, y + 96, 3, 18, legs.d).rect(33, y + 113, 18, 5, shoe));
  else layer(p, (q) => q.rect(58, y + 88, 10, 26, legs.d).rect(47, y + 88, 11, 26, legs.a).rect(55, y + 92, 3, 22, legs.d).rect(54, y + 113, 15, 5, shoe).rect(39, y + 113, 19, 5, shoe));
  layer(p, (q) => {
    q.rect(51, y + 45, 13, 8, skin.d); // neck
    const front = [[51, 48], [57, 41], [64, 40], [71, 45], [80, 48], [92, 48]];
    for (let i = 0; i + 1 < front.length; i++) for (let j = front[i][0]; j < front[i + 1][0]; j++) {
      const x = Math.round(front[i][1] + ((front[i + 1][1] - front[i][1]) * (j - front[i][0])) / (front[i + 1][0] - front[i][0])), back = 72 - (j < 54 ? 54 - j : 0) - (j > 69 ? 3 : 0);
      q.rect(x, y + j, back - x, 1, c.a).rect(back - 5, y + j, 5, 1, c.d).rect(x, y + j, 2, 1, c.h);
    }
    o.chest?.(q, y);
  });
  p.stamp(tinted(face, skin, o.hair), HX, HY + y);
  const [ex, ey, hx, hy] = arm === 'hold' ? [54, 71, 33, 68] : arm === 'raise' ? [48, 68, 32, 50] : [55, 72, 40, 80];
  layer(p, (q) => q.line(59, y + 56, ex, y + ey, c.a, 9).line(66, y + 57, ex + 7, y + ey + 1, c.d, 2).line(ex, y + ey, hx + 5, y + hy, c.a, 7).rect(59, y + 56, 2, 8, c.h).rect(hx, y + hy, 6, 6, skin.a).rect(hx, y + hy + 5, 6, 1, skin.d).rect(hx + 6, y + hy, 2, 7, c.h));
  return [hx + 2, hy + y + 2];
}

const crown = (p, up = 0, c = GOLD, gem = '#ff6fae') => layer(p, (q) => q.poly([[42, 19 - up], [40, 7 - up], [47, 13 - up], [53, 4 - up], [59, 13 - up], [65, 7 - up], [63, 19 - up]], c.a).rect(42, 17 - up, 22, 3, c.d).rect(43, 17 - up, 20, 1, c.h).rect(52, 17 - up, 2, 2, gem).rect(45, 17 - up, 2, 2, '#5fd0ff').rect(59, 17 - up, 2, 2, '#8df07c').rect(52, 3 - up, 2, 2, gem));
const cape = (p, c, d, trim, up = 0) => layer(p, (q) => { q.poly([[60, 50 - up], [73, 52 - up], [90, 118 - up], [62, 118 - up]], c).poly([[70, 54 - up], [74, 54 - up], [90, 118 - up], [80, 118 - up]], d); if (trim) q.rect(61, 114 - up, 30, 5, trim).rect(57, 49 - up, 17, 5, trim).set(66, 116 - up, OUT).set(74, 116 - up, OUT).set(82, 116 - up, OUT).set(62, 51 - up, OUT).set(69, 51 - up, OUT); });
const staff = (p, x, y0, y1, c, top) => { layer(p, (q) => { q.rect(x, y0, 2, y1 - y0, c); top?.(q, x, y0); }); return p; };
/** Phone on a stick: his sceptre. */
const selfie = (q, x, y) => q.rect(x - 4, y - 12, 9, 13, '#26222f').rect(x - 3, y - 10, 7, 9, '#ff6fae').rect(x - 1, y - 8, 3, 3, '#eeb48e').rect(x - 2, y - 5, 5, 3, '#ffffff');
const throne = (p, a, d, h, seat, up = 0) => layer(p, (q) => q.rect(74, 34 - up, 14, 82, a).rect(84, 34 - up, 4, 82, d).poly([[72, 36 - up], [81, 20 - up], [90, 36 - up]], a).oval(81, 22 - up, 3, 3, h).rect(76, 42 - up, 7, 44, seat).rect(46, 97 - up, 42, 7, a).rect(46, 97 - up, 42, 2, h).rect(52, 104 - up, 5, 13, d).rect(80, 104 - up, 6, 13, d).rect(56, 82 - up, 20, 4, a));

const TOWERS = (p, base, cols, lit, seed) => { let x = -3; for (let i = 0; x < PW; i++) { const w = 9 + ((i * 5 + seed) % 7), h = 16 + ((i * 17 + seed * 3) % 30); p.rect(x, base - h, w, PH, cols[i % cols.length]); for (let a = x + 2; a < x + w - 1; a += 3) for (let b = base - h + 3; b < PH; b += 4) if ((a * 7 + b * 3 + i) % 5 < 3) p.set(a, b, lit); x += w + 1; } return p; };
const roof = (p) => layer(p, (q) => q.rect(18, 118, 78, 10, '#8a94a8').rect(18, 118, 78, 2, '#c4d2e6').rect(22, 123, 70, 5, '#6d7a94')).rect(28, 124, 5, 4, '#ffe9a3').rect(44, 124, 5, 4, '#ffe9a3').rect(60, 124, 5, 4, '#5a6478').rect(76, 124, 5, 4, '#ffe9a3');
const night = () => px().bands(0, 0, PW, PH, ['#140c2c', '#1c1040', '#28154e', '#1c1040']);

const NAVY = { a: '#33447a', d: '#232f58', h: '#4d62a0' }, WHITE = { a: '#f6f1ea', d: '#c4bccb', h: '#ffffff' }, RED = { a: '#c23a4a', d: '#8a2638', h: '#e8606a' }, SILVER = { a: '#c9d4e2', d: '#8a98b4', h: '#ffffff' };

export function portraits({ face, room, stool, desk, laptop, body, bigHead, dayOne }) {
  const starry = (p, f) => { for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) if (p.get(x, y) && p.get(x, y) !== OUT && (x * 13 + y * 29 + f * 7) % 47 === 0) p.set(x, y, (x + y) % 3 ? '#ffffff' : '#ffe9a3'); return p; };
  return {
    basement: (f) => dayOne(f),

    // ---------------------------------------------------------------- city
    city(f) { // the mayor, on his tower, with the key to his own city
      const p = px().bands(0, 0, PW, PH, ['#5b6bd8', '#b070c8', '#ff9c9c', '#ffd08a']);
      p.oval(20, 74, 12, 12, '#fff3c4');
      TOWERS(p, 112, ['#5a4f8c', '#6d5a9c', '#4a4478'], '#ffe08a', 2); roof(p);
      const [x, y] = guy(p, face, { c: NAVY, arm: 'hold', chest: (q, k) => q.poly([[49, k + 51], [55, k + 51], [50, k + 64]], '#ffffff').rect(51, k + 53, 2, 10, '#ff6fae').line(60, k + 52, 49, k + 84, GOLD.a, 4).line(60, k + 52, 49, k + 84, GOLD.h, 1) });
      layer(p, (q) => q.ring(x - 9, y - 1, 5, 2, GOLD.a).rect(x - 5, y - 2, 22, 3, GOLD.a).rect(x + 11, y + 1, 2, 5, GOLD.a).rect(x + 15, y + 1, 2, 4, GOLD.a).rect(x - 4, y - 2, 20, 1, GOLD.h));
      layer(p, (q) => q.rect(41, 14, 25, 3, '#26222f').rect(45, 3, 17, 11, '#26222f').rect(45, 10, 17, 3, '#ff6fae').rect(46, 4, 2, 6, '#4a4458'));
      return f ? twinkle(p, x - 12, y - 8, '#fff3b0') : twinkle(p, x + 14, y - 7, '#fff3b0');
    },
    harbour(f) { // the captain, spyglass and a seagull
      const p = px().bands(0, 0, PW, 88, ['#4fb8ea', '#8fd8f0', '#d6f4ff']).bands(0, 84, PW, 44, ['#2f8fc0', '#2478a8']);
      p.oval(88, 20, 9, 3, '#ffffff').oval(94, 17, 6, 3, '#ffffff').oval(18, 34, 8, 2, '#ffffff');
      for (const [x, y] of [[6, 92], [24, 100], [92, 94], [84, 108], [4, 112]]) p.rect(x + f * 2, y, 10, 1, '#8fdcee');
      layer(p, (q) => q.rect(88, 46, 8, 42, '#ffffff').rect(88, 54, 8, 6, '#ff6b5e').rect(88, 68, 8, 6, '#ff6b5e').rect(86, 40, 12, 7, '#ffd84a').poly([[85, 40], [92, 33], [99, 40]], '#e8505f').rect(82, 86, 20, 4, '#8a7a6a'));
      layer(p, (q) => q.poly([[8, 118], [104, 118], [94, 128], [18, 128]], '#ffffff').rect(8, 118, 96, 2, '#d9ac55'));
      const [x, y] = guy(p, face, { c: WHITE, legs: NAVY, shoe: '#26222f', arm: 'raise', chest: (q, k) => { for (const j of [58, 66, 74]) q.rect(48, k + j, 2, 2, GOLD.a).rect(54, k + j, 2, 2, GOLD.a); } });
      layer(p, (q) => q.rect(x - 18, y - 6, 12, 7, '#a8744a').rect(x - 6, y - 5, 10, 5, GOLD.a).rect(x - 19, y - 7, 3, 9, GOLD.d));
      layer(p, (q) => q.oval(53, 11, 14, 5, '#ffffff').rect(41, 13, 24, 4, NAVY.a).rect(36, 16, 14, 2, '#26222f').rect(49, 9, 5, 4, GOLD.a));
      return layer(p, (q) => q.oval(93, 28, 4, 2, '#ffffff').rect(88, 25, 3, 3, '#ffffff').rect(86, 26, 2, 1, '#ffb35c').rect(94, f ? 24 : 27, 5, 2, '#aab2c4').rect(92, 31, 1, 2, '#ffb35c'));
    },
    downtown(f) { // fur coat, gold hat, helicopter waiting
      const p = px().bands(0, 0, PW, PH, ['#120d26', '#2a1a4c', '#5a2a68', '#8a3a70']);
      stars(p, 40, ['#ffffff', '#8a7ab8'], 0, 0, PW, 50);
      TOWERS(p, 108, ['#2a2050', '#3a2a68', '#221a44'], '#ff8ac6', 5);
      layer(p, (q) => q.oval(92, 26, 10, 7, '#e8505f').rect(100, 23, 12, 3, '#e8505f').oval(87, 26, 5, 5, '#8fe0ff').rect(91, 16, 2, 4, '#8a94a8').rect(84, 35, 17, 2, '#8a94a8')).rect(f ? 78 : 86, 15, f ? 28 : 12, 1, '#d8dde8');
      for (let y = 38; y < 118; y += 2) for (let x = 90 - (y - 38) * 0.15; x < 94 + (y - 38) * 0.2; x += 2) p.set(x + ((y / 2) % 2), y, '#fff3b055');
      roof(p); p.rect(24, 119, 14, 1, '#ffd84a').rect(80, 119, 12, 1, '#ffd84a');
      cape(p, '#7a5236', '#5a3a26', null);
      const fur = (q, x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.set(x + i, y + j, (i * 3 + j * 5) % 7 < 3 ? '#fff6e6' : '#d8c8b0'); };
      const [x, y] = guy(p, face, { c: { a: '#8a5f40', d: '#6a452c', h: '#a87a54' }, legs: { a: '#2a2636', d: '#1c1a28' }, shoe: GOLD.a, arm: 'hold', chest: (q, k) => { fur(q, 47, k + 50, 25, 7); fur(q, 46, k + 57, 6, 34); q.ring(48, k + 66, 5, 2, GOLD.a).text('$', 46, k + 68, GOLD.h); } });
      staff(p, x, 34, 118, '#26222f', (q, a, b) => q.oval(a + 1, b - 1, 4, 4, GOLD.a).oval(a, b - 2, 1, 1, GOLD.h));
      return layer(p, (q) => q.rect(40, 14, 27, 3, GOLD.a).rect(45, 2, 17, 12, GOLD.a).rect(45, 10, 17, 3, '#7a3f98').rect(46, 3, 2, 7, GOLD.h).rect(58, 3, 4, 7, GOLD.d));
    },

    // ---------------------------------------------------------------- country
    country(f) { // king on a throne, selfie stick for a sceptre
      const p = px().bands(0, 0, PW, 112, ['#4a2a50', '#6a3a60', '#7a4668']).rect(0, 104, PW, 24, '#5a3a4a');
      for (const x of [4, 96]) p.rect(x, 0, 12, 106, '#d8c8b0').rect(x + 8, 0, 4, 106, '#b0a088').rect(x + 2, 0, 2, 106, '#fff6e6').rect(x - 2, 100, 16, 6, '#c8b8a0');
      layer(p, (q) => q.rect(22, 6, 16, 44, '#c23a4a').poly([[22, 50], [38, 50], [30, 58]], '#c23a4a').rect(22, 6, 16, 2, GOLD.a).text('$', 28, 22, GOLD.a));
      p.poly([[20, 128], [104, 128], [92, 110], [38, 110]], '#c23a4a').line(20, 127, 38, 110, GOLD.a).line(104, 127, 92, 110, GOLD.a);
      layer(p, (q) => q.ring(80, 26, 17, 3, f ? '#fff8e0' : '#ffe9b0'), '#a8842a');
      throne(p, GOLD.a, GOLD.d, GOLD.h, '#c23a4a');
      const [x] = guy(p, face, { c: RED, legs: { a: '#fff6e6', d: '#d8c8b0' }, sit: true, arm: 'hold', chest: (q, k) => { q.rect(45, k + 51, 27, 6, '#ffffff').rect(48, k + 57, 5, 32, '#ffffff'); for (const [a, b] of [[49, 53], [56, 54], [63, 53], [50, 62], [51, 70], [50, 78]]) q.rect(a, k + b, 1, 2, OUT); } });
      staff(p, x, 40, 118, GOLD.a, selfie); crown(p);
      return f ? twinkle(p, 30, 28, '#ffffff') : p;
    },
    farmbelt(f) { // a throne with wheels
      const p = px().bands(0, 0, PW, 80, ['#5fc0ea', '#a8e0f0', '#fff0c0']).bands(0, 78, PW, 50, ['#e9c84a', '#d9ac3a', '#c9952e']);
      p.oval(18, 18, 8, 8, '#fff3c4');
      for (let i = 0; i < 90; i++) { const x = (i * 37) % PW, y = 82 + ((i * 19) % 44); p.rect(x + ((f + i) % 2), y, 1, 4, i % 2 ? '#fff0a0' : '#a87a20'); }
      layer(p, (q) => q.rect(94, 58, 14, 22, '#c9545a').poly([[92, 58], [101, 50], [110, 58]], '#f4efe4').rect(99, 68, 5, 12, '#f4efe4'));
      throne(p, '#5fa84e', '#3f7a34', GOLD.a, GOLD.a);
      layer(p, (q) => q.rect(14, 88, 34, 16, '#5fa84e').rect(14, 88, 34, 3, '#8fce7a').rect(16, 94, 12, 7, GOLD.a).rect(22, 72, 4, 16, '#4a4458'));
      const [x] = guy(p, face, { c: { a: '#e8e0d0', d: '#c0b4a0', h: '#ffffff' }, legs: { a: '#4a6ab8', d: '#34508c' }, shoe: GOLD.a, sit: true, arm: 'hold', chest: (q, k) => q.rect(49, k + 66, 20, 26, '#4a6ab8').line(54, k + 52, 51, k + 66, '#4a6ab8', 3).rect(51, k + 66, 2, 2, GOLD.a) });
      staff(p, x, 40, 116, '#a8744a', (q, a, b) => q.rect(a - 5, b - 2, 12, 2, GOLD.a).rect(a - 5, b - 12, 2, 10, GOLD.a).rect(a, b - 12, 2, 10, GOLD.a).rect(a + 5, b - 12, 2, 10, GOLD.a));
      const wheel = (cx, cy, r) => { layer(p, (q) => q.oval(cx, cy, r, r, '#2a2636').oval(cx, cy, r * 0.55, r * 0.55, GOLD.a).oval(cx, cy, r * 0.2, r * 0.2, GOLD.d)); for (let k = 0; k < 8; k++) { const a = (k * 45 + f * 22) * RAD; p.rect(cx + Math.cos(a) * r * 0.85 - 1, cy + Math.sin(a) * r * 0.85 - 1, 2, 2, '#5a5078'); } };
      wheel(78, 107, 18); wheel(22, 113, 11);
      p.oval(24, 66 - f * 3, 3, 2, '#ffffffcc').oval(21, 60 - f * 3, 4, 3, '#ffffff99');
      crown(p, 2); return layer(p, (q) => q.oval(53, 17, 19, 2, '#f0d078').rect(43, 13, 21, 4, '#f0d078').rect(43, 15, 21, 2, '#c23a4a'));
    },
    capital(f) { // all of the medals
      const p = px().bands(0, 0, PW, PH, ['#7fc8f0', '#c0e8f8', '#fff3d8']);
      layer(p, (q) => q.rect(66, 0, 46, 128, '#fff6e6').rect(80, 18, 22, 80, '#5a7ab0').oval(91, 18, 11, 9, '#5a7ab0').rect(90, 10, 2, 88, '#fff6e6').rect(80, 50, 22, 2, '#fff6e6'));
      layer(p, (q) => q.poly([[0, 0], [22, 0], [14, 40], [8, 90], [0, 90]], '#c23a4a').rect(0, 0, 112, 6, '#c23a4a').rect(0, 6, 112, 2, GOLD.a));
      for (let i = 0; i < 34; i++) p.rect((i * 41) % PW, ((i * 29) + f * 5) % 100, 2, 2, ['#ff6fae', '#5fd0ff', '#ffd84a', '#8df07c'][i % 4]);
      guy(p, face, { c: WHITE, arm: 'rest', chest: (q, k) => { for (let i = 0; i < 12; i++) q.rect(43 + (i % 3) * 5, k + 57 + Math.floor(i / 3) * 6, 3, 2, ['#ff6fae', '#5fd0ff', '#8df07c', '#c23a4a'][i % 4]).rect(43 + (i % 3) * 5, k + 59 + Math.floor(i / 3) * 6, 3, 2, GOLD.a); q.line(62, k + 53, 48, k + 88, '#c23a4a', 3); } });
      layer(p, (q) => q.rect(56, 52, 15, 4, GOLD.a).rect(56, 56, 2, 4, GOLD.d).rect(60, 56, 2, 4, GOLD.d).rect(64, 56, 2, 4, GOLD.d).rect(68, 56, 2, 4, GOLD.d));
      layer(p, (q) => q.poly([[34, 6], [70, 2], [66, 14], [41, 14]], '#ffffff').rect(41, 13, 24, 5, '#c23a4a').rect(35, 17, 14, 2, '#26222f').rect(49, 5, 6, 6, GOLD.a));
      layer(p, (q) => { q.rect(0, 98, PW, 5, '#fff6e6').rect(0, 122, PW, 6, '#e6d8c0'); for (let x = 3; x < PW; x += 11) q.rect(x, 103, 5, 19, '#fff6e6').rect(x + 3, 103, 2, 19, '#d0c0a8'); });
      return layer(p, (q) => { for (const [x, c] of [[12, '#5fd0ff'], [20, '#ff6fae'], [28, '#8df07c']]) q.rect(x, 86, 2, 12, '#4a4458').rect(x - 1, 80, 4, 7, c); });
    },

    // ---------------------------------------------------------------- world
    world(f) { // a throne that flies
      const p = night(); stars(p, 90, ['#ffffff', '#8a7ab8', '#ffe9a3']);
      for (let y = 92; y < PH; y++) for (let x = 0; x < PW; x++) { const d = Math.hypot(x - 40, (y - 190)); if (d < 90) p.set(x, y, d > 88 ? '#8fe0ff' : (Math.sin(x / 7) + Math.sin(y / 5 + x / 11)) > 0.5 ? '#5fae58' : '#3a9ad4'); }
      const u = f;
      layer(p, (q) => q.poly([[52, 112 - u], [60, 112 - u], [56, (f ? 126 : 122) - u]], '#5fd0ff').poly([[78, 112 - u], [86, 112 - u], [82, (f ? 126 : 122) - u]], '#5fd0ff'), '#ffffff');
      throne(p, SILVER.a, SILVER.d, '#7fe8e0', '#7a6fe0', u);
      layer(p, (q) => q.poly([[86, 74 - u], [106, 62 - u], [104, 80 - u], [88, 92 - u]], SILVER.a).poly([[90, 80 - u], [104, 72 - u], [103, 78 - u], [90, 88 - u]], '#ff6fae'));
      const [x, y] = guy(p, face, { c: { a: '#5a4fc0', d: '#40368c', h: '#8f7bff' }, legs: { a: '#40368c', d: '#2c2468' }, shoe: SILVER.a, sit: true, arm: 'hold', up: u, chest: (q, k) => q.rect(46, k + 51, 26, 4, GOLD.a).rect(49, k + 60, 6, 6, '#7fe8e0').rect(47, k + 72, 22, 2, '#7fe8e0') });
      layer(p, (q) => q.oval(x + 1, y - 6, 6, 6, '#3a9ad4').oval(x - 1, y - 7, 3, 2, '#7fcf6e').oval(x + 3, y - 4, 2, 2, '#5fae58')); crown(p, u, SILVER, '#7fe8e0');
      for (let k = 0; k < 46; k++) { const a = (150 + k * 5.4) * RAD; p.set(54 + Math.cos(a) * 24, 31 - u + Math.sin(a) * 25, '#c9f4ff'); }
      return p.rect(38, 18 - u, 2, 7, '#ffffff').rect(41, 13 - u, 2, 3, '#ffffff');
    },
    seas(f) { // on a whale, obviously
      const p = px().bands(0, 0, PW, 84, ['#2a4a9c', '#4f8ad0', '#ffb0a0', '#ffd8a0']).bands(0, 82, PW, 46, ['#2478a8', '#1c5f90', '#174c78']);
      p.oval(94, 66, 12, 12, '#fff0c0').rect(0, 82, PW, 46, '#2478a8');
      layer(p, (q) => q.poly([[2, 100], [10, 90], [40, 88], [84, 90], [100, 98], [106, 82], [111, 80], [110, 108], [84, 122], [22, 124], [6, 116]], '#4a7ac0').poly([[4, 112], [30, 116], [70, 116], [22, 124], [8, 118]], '#d6e8f8').rect(14, 102, 3, 3, OUT).set(14, 102, '#ffffff').line(4, 110, 20, 111, '#2c4f88').rect(18, 88, 12, 1, '#7fa8e0'));
      for (let k = 0; k < 9; k++) { const s = (k - 4) * 2, h = 16 - Math.abs(k - 4) * 3 + f * 2; p.rect(18 + s, 86 - h, 2, k === 4 ? h : 5, '#d6f4ff'); }
      cape(p, '#2fa8a0', '#1f7a78', null, 2);
      const [x] = guy(p, face, { c: { a: '#3cc0b0', d: '#2a8f88', h: '#8ff0e0' }, legs: { a: '#2f8f98', d: '#1f6a78' }, shoe: '#ff9c7a', sit: true, arm: 'hold', up: 2, chest: (q, k) => { for (let j = 58; j < 90; j += 4) for (let i = 47; i < 66; i += 4) q.rect(i + ((j / 2) % 4 ? 2 : 0), k + j, 2, 1, '#8ff0e0'); q.rect(46, k + 51, 26, 4, '#ff9c7a'); } });
      staff(p, x, 40, 116, GOLD.a, (q, a, b) => q.rect(a - 6, b, 14, 2, GOLD.a).rect(a - 6, b - 10, 2, 10, GOLD.a).rect(a, b - 13, 2, 13, GOLD.a).rect(a + 6, b - 10, 2, 10, GOLD.a).set(a - 7, b - 9, GOLD.a).set(a + 8, b - 9, GOLD.a));
      crown(p, 2, { a: '#ff9c7a', d: '#d86a50', h: '#ffd0b8' }, '#ffffff');
      for (const [a, b] of [[4, 124], [40, 125], [78, 123], [94, 116]]) p.rect(a + f * 3, b, 14, 1, '#8fdcee');
      return p;
    },
    orbit(f) { // golden astronaut on his own moon
      const p = night(); stars(p, 100, ['#ffffff', '#8a7ab8', '#9fd8ff']);
      layer(p, (q) => q.oval(92, 28, 13, 13, '#ff9ccc').oval(88, 24, 5, 4, '#7fcf6e').oval(97, 32, 4, 5, '#5fae58').rect(81, 25, 22, 2, OUT).rect(83, 27, 7, 4, OUT).rect(93, 27, 7, 4, OUT), '#8fe0ff');
      for (let y = 100; y < PH; y++) for (let x = 0; x < PW; x++) if (Math.hypot(x - 56, (y - 230) * 0.98) < 116) p.set(x, y, (x * 3 + y * 7) % 23 === 0 ? '#aba5ba' : '#d8d4e0');
      p.oval(18, 124, 7, 2, '#aba5ba').oval(90, 122, 8, 2, '#aba5ba').oval(98, 127, 4, 1, '#aba5ba');
      layer(p, (q) => q.rect(16, 62, 2, 56, '#d8dde8').rect(18, 62 + f, 20, 13, '#8df07c').text('$', 26, 66 + f, '#1f5a32'));
      layer(p, (q) => q.rect(68, 54, 14, 34, SILVER.a).rect(78, 54, 4, 34, SILVER.d).rect(70, 60, 6, 3, '#ff6fae'));
      const suit = { a: GOLD.a, d: GOLD.d, h: GOLD.h };
      const [x, y] = guy(p, face, { c: suit, shoe: SILVER.a, arm: 'raise', chest: (q, k) => q.rect(43, k + 60, 11, 9, SILVER.a).rect(45, k + 62, 2, 2, '#ff6fae').rect(49, k + 62, 2, 2, '#8df07c').rect(45, k + 66, 6, 1, OUT).rect(47, k + 82, 21, 2, SILVER.a).rect(46, k + 51, 25, 3, SILVER.a) });
      layer(p, (q) => q.rect(47, 100, 11, 3, SILVER.a).rect(58, 100, 10, 3, SILVER.d)); layer(p, (q) => selfie(q, x, y - 4));
      for (let k = 0; k < 72; k++) { const a = k * 5 * RAD; p.set(54 + Math.cos(a) * 23, 29 + Math.sin(a) * 25, k > 20 && k < 52 ? '#ffffff' : '#c9f4ff'); }
      return p.rect(35, 20, 2, 8, '#ffffff').rect(38, 14, 2, 4, '#ffffff');
    },

    // ---------------------------------------------------------------- galaxy
    galaxy(f) { // crystal throne, robe of nebula
      const p = night(); stars(p, 120, ['#ffffff', '#c9b6ff', '#ffe9a3']);
      for (let y = 0; y < 108; y++) for (let x = 0; x < PW; x++) { const dx = x - 62, dy = (y - 48) * 1.15, r = Math.hypot(dx, dy); if (r < 54) { const k = Math.cos(2 * Math.atan2(dy, dx) - r / 7 + f * 0.5) + (1 - r / 54) * 0.8; if (k > 0.9) p.set(x, y, r < 24 ? '#ffb0dc' : '#b070e8'); else if (k > 0.35 && (x + y) % 2) p.set(x, y, '#6a4fc0'); } }
      layer(p, (q) => { for (const [x, h] of [[72, 70], [79, 92], [87, 78], [95, 56]]) q.poly([[x, 116], [x, 116 - h], [x + 4, 106 - h], [x + 8, 116 - h], [x + 8, 116]], '#9f8cff').rect(x + 1, 116 - h, 2, h, '#e0d8ff').rect(x + 6, 116 - h, 2, h, '#6a58c8'); q.rect(44, 97, 50, 8, '#9f8cff').rect(44, 97, 50, 2, '#e0d8ff').poly([[50, 105], [90, 105], [78, 119], [60, 119]], '#6a58c8'); });
      const o = px(); cape(o, '#5a2f98', '#3f2070', '#e070c8');
      const [x, y] = guy(o, face, { c: { a: '#7a3fb0', d: '#54288a', h: '#b070e8' }, legs: { a: '#54288a', d: '#3a1a68' }, shoe: '#e070c8', skin: LILAC, sit: true, arm: 'hold', chest: (q, k) => q.rect(45, k + 51, 27, 4, '#ffb0dc').rect(50, k + 62, 5, 5, '#ffd84a') });
      p.stamp(starry(o, f), 0, 0);
      staff(p, x, 42, 118, '#e0d8ff', (q, a, b) => q.oval(a + 1, b - 6, 8, 5, '#8f4fc0').oval(a + 1, b - 6, 5, 3, '#ff9ccc').oval(a + 1, b - 6, 2, 1, '#ffffff'));
      crown(p, 0, { a: '#ffe3f4', d: '#e070c8', h: '#ffffff' }, '#8f7bff');
      for (const [a, b] of [[40, 5], [53, 1], [66, 5]]) twinkle(p, a, b, '#fff3b0', f ? 2 : 1);
      return p;
    },
    spiral(f) { // the landlord: floating, planets on call, a lot of keys
      const p = px().bands(0, 0, PW, PH, ['#1c1040', '#46288c', '#8a4ab0', '#46288c']); stars(p, 130, ['#ffffff', '#ffb0dc', '#ffe9a3']);
      const ringed = (back) => { for (let k = 0; k < 6; k++) { const a = (k * 60 + f * 14) * RAD, x = 56 + Math.cos(a) * 46, y = 66 + Math.sin(a) * 13 - Math.cos(a) * 9; if (Math.sin(a) < 0 === back) layer(p, (q) => q.oval(x, y, 5, 5, ['#ff9ccc', '#7fe8e0', '#ffd84a', '#8df07c', '#f0983a', '#7a6fe0'][k]).oval(x - 1.5, y - 2, 2, 1, '#ffffff')); } for (let k = 0; k < 180; k++) { const a = k * 2 * RAD; if (Math.sin(a) < 0 === back && k % 3) p.set(56 + Math.cos(a) * 46, 66 + Math.sin(a) * 13 - Math.cos(a) * 9, '#ffe3f4'); } };
      ringed(true);
      const u = f * 2, o = px(); cape(o, '#33206a', '#241650', '#7fe8e0', u);
      const [x, y] = guy(o, face, { c: { a: '#46308c', d: '#2f2068', h: '#7a5fd0' }, legs: { a: '#33206a', d: '#241650' }, shoe: '#7fe8e0', skin: AURA, arm: 'hold', up: u, chest: (q, k) => q.rect(45, k + 51, 27, 4, '#7fe8e0').rect(47, k + 78, 22, 3, GOLD.a) });
      p.stamp(starry(o, f), 0, 0); ringed(false);
      layer(p, (q) => { q.ring(x - 1, y + 9, 7, 2, GOLD.a); for (const [a, b] of [[-9, 14], [-4, 18], [2, 18], [6, 14]]) q.rect(x + a, y + b, 2, 9, GOLD.a).rect(x + a, y + b + 6, 4, 2, GOLD.a); });
      crown(p, u, { a: '#7fe8e0', d: '#3a9aa8', h: '#ffffff' }, '#ff6fae');
      for (let k = 0; k < 16; k++) p.set(44 + ((k * 7) % 28), 116 + ((k * 5 + f * 3) % 11), '#c9b6ff');
      return p;
    },
    core(f) { // sitting on the edge of a black hole, solid gold by now
      const p = px().bands(0, 0, PW, PH, ['#0b0716', '#1c0f2c', '#3a1838', '#5a2030']); stars(p, 80, ['#ffffff', '#ffb35c']);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const r = Math.hypot(x - 56, (y - 112) * 2.7), w = Math.sin(Math.atan2(y - 112, x - 56) * 3 + r / 6 - f * 1.4) * 4; if (r < 24) p.set(x, y, '#050308'); else if (r < 58 + w) p.set(x, y, r < 29 ? '#ffffff' : r < 37 ? '#fff3c4' : r < 46 ? '#ffd84a' : (x + y) % 2 ? '#ff8a3d' : '#e0502a'); }
      for (let k = 0; k < 20; k++) { const a = (k * 18 + f * 9) * RAD, n = k % 2 ? 34 : 42; for (let r = 28; r < n; r += 1) if (r % 2) p.set(56 + Math.cos(a) * r, 34 + Math.sin(a) * r, '#ffd84a'); }
      p.ring(56, 34, 27, 1, '#fff3c4');
      const u = 2 + f, o = px(); cape(o, '#26222f', '#17121f', GOLD.a, u);
      const [x, y] = guy(o, face, { c: { a: '#3a3048', d: '#26202f', h: '#6a5a80' }, legs: { a: '#3a3048', d: '#26202f' }, shoe: GOLD.a, skin: GILT, sit: true, arm: 'raise', up: u, chest: (q, k) => q.rect(45, k + 51, 27, 5, GOLD.a).text('$', 48, k + 62, GOLD.a).rect(47, k + 80, 22, 3, GOLD.a) });
      p.stamp(o, 0, 0);
      p.oval(x, y - 10, 7, 7, '#ffb35c').oval(x, y - 10, 5, 5, '#050308'); for (let k = -10; k <= 10; k++) p.set(x + k, y - 10 + Math.round(k * 0.3), '#fff3c4');
      return crown(p, u, GOLD, '#050308');
    },

    // ---------------------------------------------------------------- universe
    universe(f) { // made of stars, holding everything
      const p = px().bands(0, 0, PW, PH, ['#0a1420', '#12263a', '#1f4058', '#12263a']); stars(p, 70, ['#5fa0b0', '#ffffff', '#2f6478']);
      for (let k = 0; k < 60; k++) { const a = k * 6 * RAD; for (let r = 44; r < 60; r += 3) if ((k + r + f) % 3 === 0) p.set(56 + Math.cos(a) * r, 64 + Math.sin(a) * r, '#3a8a98'); }
      const o = px(), c = { a: '#2f2a78', d: '#1c1850', h: '#7a5fd0' };
      const [x, y] = guy(o, face, { c, legs: { a: '#2f2a78', d: '#1c1850' }, shoe: '#7a3f98', skin: AURA, hair: '#4a3f98', arm: 'hold', up: 4 + f, chest: (q, k) => { for (let i = 0; i < 26; i++) { const a = i * 0.7, r = i / 2.6; q.set(57 + Math.cos(a) * r, k + 72 + Math.sin(a) * r * 0.7, i < 8 ? '#fff3c4' : '#ff9ccc'); } } });
      for (let i = 0; i < 90; i++) { const a = 40 + ((i * 13) % 34), b = 16 + ((i * 29) % 100); if (o.get(a, b) && o.get(a, b) !== OUT) o.set(a, b, i % 4 === f ? '#ffe9a3' : '#ffffff'); }
      o.d.forEach((v, i) => { if (v === OUT && (i % PW < 1)) o.d[i] = null; }); p.stamp(o.outline('#7fe8e0'), 0, 0);
      p.oval(x - 5, y - 8, 11, 11, '#c9fff6').oval(x - 5, y - 8, 10, 10, '#2f2a78').oval(x - 5, y - 8, 6, 3, '#8f4fc0').oval(x - 5, y - 8, 4, 2, '#ff9ccc').oval(x - 5, y - 8, 1, 1, '#ffffff').rect(x - 12, y - 14, 3, 1, '#ffffff').rect(x - 13, y - 13, 1, 3, '#ffffff');
      for (const [a, b] of [[46, 7], [54, 3], [62, 7]]) twinkle(p, a, b - f, '#fff3b0', 3);
      return p;
    },
    edge(f) { // bathrobe, cocktail, nothing to look at
      const p = px(); for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const k = x + Math.sin(y / 9) * 5; p.set(x, y, k < 22 ? '#f4fbff' : k < 30 ? ((x + y) % 2 ? '#f4fbff' : '#8fb8ff') : k < 46 ? ((x + y) % 2 ? '#8fb8ff' : '#4a5fb8') : k < 62 ? '#33408c' : '#1c2458'); }
      stars(p, 50, ['#ffffff', '#9fd8ff'], 60, 0, 52, 110);
      layer(p, (q) => q.line(92, 60, 92, 118, '#d8dde8', 2).poly([[72, 62], [93, 44], [111, 60]], '#ff6fae').poly([[86, 60], [93, 44], [99, 60]], '#ffffff'));
      p.rect(0, 118, PW, 10, '#a8744a').rect(0, 118, PW, 2, '#d8a070'); for (let x = 5; x < PW; x += 14) p.rect(x, 120, 1, 8, '#7a5236');
      layer(p, (q) => { q.rect(0, 92, 30, 2, '#f4efe4').rect(0, 104, 30, 2, '#f4efe4'); for (const x of [2, 14, 27]) q.rect(x, 90, 3, 28, '#f4efe4'); });
      const [x, y] = guy(p, face, { c: { a: '#fff6e6', d: '#d8c8b0', h: '#ffffff' }, legs: AURA, shoe: '#ff9ccc', skin: AURA, hair: '#4a3f98', arm: 'hold', chest: (q, k) => q.poly([[48, k + 51], [56, k + 51], [50, k + 68]], AURA.a).line(57, k + 51, 50, k + 70, GOLD.a, 2).rect(47, k + 80, 22, 4, GOLD.a).rect(49, k + 84, 3, 8, GOLD.a) });
      layer(p, (q) => q.rect(46, 91, 26, 14, '#fff6e6').rect(66, 91, 6, 14, '#d8c8b0'));
      layer(p, (q) => q.rect(x - 5, y - 9, 9, 10, '#ffb35c').rect(x - 5, y - 9, 9, 2, '#ffffff').rect(x - 2, y + 1, 2, 4, '#c9fff6').line(x + 2, y - 10, x + 5, y - 18, '#ff6fae').poly([[x - 7, y - 12], [x - 3, y - 16], [x + 1, y - 12]], '#8df07c'));
      layer(p, (q) => q.oval(54, 9, 14, 3, '#fff3c4').oval(54, 9, 10, 1, '#ffd84a'), '#e0a030');
      return twinkle(twinkle(p, 8, 30 + f * 4, '#8fb8ff'), 14, 70 - f * 4, '#8fb8ff');
    },
    outside(f) { // back where it started
      const p = room().crop(18, 58, PW, PH), at = (o) => p.stamp(o, -18, -58);
      for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) { const r = Math.hypot(x - 78, y - 46); if (r < 44 && (x + y) % 2 && r > 20) p.set(x, y, r < 32 ? '#5f8fd0' : '#4a3f78'); }
      at(stool()); at(desk());
      const map = { '#f6f1ea': '#2f2a78', '#c4bccb': '#1c1850', '#ffffff': '#7a5fd0', '#eeb48e': AURA.a, '#c9825f': AURA.d, '#ffd3b0': '#d6fff6', '#4a2c22': '#4a3f98', '#6b4232': '#7a5fd0', '#9a6248': AURA.d, '#6b3f2a': '#a86f8c', '#3d2218': '#8a8494', '#8a4038': '#4a3f98' };
      const o = px(); o.stamp(body(f), -18, -58).stamp(bigHead(), -18, -58); o.d = o.d.map((c) => (c ? map[c] ?? c : c));
      for (let i = 0; i < 70; i++) { const a = 50 + ((i * 23) % 44), b = 52 + ((i * 31) % 60); if (o.get(a, b) && o.get(a, b) !== OUT) o.set(a, b, i % 3 === f ? '#ffe9a3' : '#ffffff'); }
      p.stamp(o, 0, 0); at(laptop());
      layer(p, (q) => q.poly([[4, 68], [18, 68], [16, 74], [6, 74]], '#ffffff').rect(5, 68, 12, 2, '#e08a3a')).set(8 + f, 64, '#ffffff').set(9 - f, 62, '#ffffff').set(13 - f, 63, '#ffffff').set(13 + f, 60, '#ffffff');
      return layer(p, (q) => { for (let y = 2; y < 14; y++) for (let x = 60; x < 92; x++) { const k = Math.hypot((x - 76) / 14, (y - 8 - f) / 4); if (k <= 1 && k > 0.62) q.set(x, y, y > 8 ? '#ffd84a' : '#fff3c4'); } }, '#e0a030');
    },
  };
}

/** The button in the corner: his head, cut from the picture. */
export const mini = (p, id) => { const [x, y] = { basement: [57, 12], outside: [58, 0], orbit: [34, 13], universe: [35, 9], galaxy: [34, 6] }[id] ?? [34, 4]; return p.crop(x, y, 40, 40); };
