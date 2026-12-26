// Finishing touches for his rooms, his body and his things, in half-size pixels (288x416). art.mjs draws the shapes,
// these add the small stuff that big pixels had no room for.
import { OUT } from './city.mjs';
import { Fine } from './fine.mjs';

const W = 288, H = 416, FLOOR = 300;
const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
const shade = (c, k) => { const n = parseInt(c.slice(1, 7), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, '0')).join('') + c.slice(7); };
/** Paints only over what is there, never the outline. `c` is a colour, or a number to darken or lighten by. */
const dab = (p, x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const o = p.get(i, j); if (o && o !== OUT) p.set(i, j, typeof c === 'number' ? shade(o, c) : c); } return p; };
/** Repaints every pixel of the given colours with fn(x, y, colour). */
const repaint = (p, cols, fn) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = p.get(x, y); if (o && cols.includes(o)) { const c = fn(x, y, o); if (c) p.set(x, y, typeof c === 'number' ? shade(o, c) : c); } } return p; };

// ---------------------------------------------------------------- rooms

const grain = (p, n = 260) => { for (let i = 0; i < n; i++) { const x = Math.floor(hash(i, 1) * W), y = FLOOR + 3 + Math.floor(hash(i, 2) * 112); if (p.get(x, y) !== OUT) dab(p, x, y, 5 + Math.floor(hash(i, 3) * 14), 1, i % 3 ? 0.93 : 1.06); } return p; };
const speckle = (p, x, y, w, h, n, dark = 0.88, light = 1.1) => { for (let i = 0; i < n; i++) dab(p, x + Math.floor(hash(i, 7) * w), y + Math.floor(hash(i, 8) * h), i % 4 ? 1 : 2, 1, i % 2 ? dark : light); return p; };
const weave = (p, y0, y1, cols) => repaint(p, cols, (x, y) => (y >= y0 && y <= y1 && (x + y * 2) % 4 === 0 ? 0.93 : null));
/** Slanted light on glass. */
const glare = (p, x, y, w, h, k = 1.12) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = (i + j) % 74; if ((q > 20 && q < 29) || (q > 33 && q < 36)) dab(p, x + i, y + j, 1, 1, k); } return p; };

const rooms = {
  basement(p) {
    speckle(p, 0, 48, W, 250, 420, 0.86, 1.13);
    for (let r = 0, y = 24; y < FLOOR; r++, y += 22) for (let x = r % 2 ? 12 : 36; x < W; x += 48) if (hash(x, y) > 0.35) dab(p, x + 4, y + 3, 14 + Math.floor(hash(y, x) * 18), 1, 1.12);
    for (let i = 0; i < 6; i++) p.line(0, 48 + i * 7, 6 + i * 7, 48, '#8d8494'); for (const [x, y] of [[20, 74], [34, 60]]) p.line(0, 48, x, y, '#8d8494'); // cobweb
    for (let x = 4; x < W; x += 52) dab(p, x + 5, 6, 2, 2, 0.6);
    for (const x of [196, 210, 224, 238]) dab(p, x + 6, 114, 2, 7, '#f4efe4');
    for (let y = 176; y < 288; y += 28) dab(p, 6, y, 36, 1, 0.85); dab(p, 18, 262, 8, 1, '#ffd84a'); dab(p, 20, 264, 4, 1, '#ffffff');
    speckle(p, 0, 304, W, 110, 260, 0.88, 1.12); weave(p, 330, 392, ['#7c3b46', '#c98f6b', '#8a4550']);
    for (const [x, y] of [[250, 322], [262, 306]]) dab(p, x, y, 14, 1, '#a8483f');
    return p.line(176, 74, 173, 70, '#fff3c4').line(186, 74, 189, 70, '#fff3c4').line(181, 86, 181, 90, '#fff3c4');
  },
  hacker(p) {
    for (let y = 12; y < 290; y += 14) for (let x = (y / 14) % 2 ? 6 : 18; x < W; x += 24) { const o = p.get(x, y); if (['#2c4a63', '#345a74', '#3d6a83'].includes(o)) dab(p, x, y, 2, 1, 1.12); }
    glare(p, 28, 116, 92, 36, 1.2);
    p.rect(156, 75, 20, 1, '#7a8a96').rect(156, 78, 14, 1, '#7a8a96').rect(224, 58, 14, 1, '#d8504f').line(238, 58, 234, 55, '#d8504f').line(238, 58, 234, 61, '#d8504f'); // whiteboard notes
    p.rect(222, 88, 13, 13, '#ffe08a').rect(224, 91, 8, 1, '#a8863a').rect(224, 94, 6, 1, '#a8863a').rect(204, 92, 13, 13, '#ff9ccc').rect(206, 95, 8, 1, '#a84f78').rect(206, 98, 5, 1, '#a84f78');
    for (let x = 210; x < 280; x += 9) dab(p, x, 132, 1, 10, 0.88); for (let x = 212; x < 280; x += 9) dab(p, x, 224, 1, 10, 0.9);
    dab(p, 268, 124, 8, 1, 0.85); dab(p, 268, 216, 8, 1, 0.85);
    p.rect(14, 262, 8, 7, '#ffe08a').rect(15, 264, 5, 1, '#a8863a').rect(12, 238, 2, 2, '#5fd0ff').rect(17, 240, 2, 2, '#8df07c');
    dab(p, 28, 372, 10, 1, '#ffffff'); dab(p, 30, 376, 6, 5, '#2f9a5c'); dab(p, 210, 378, 14, 1, 0.8); dab(p, 216, 370, 1, 8, 0.8);
    return grain(p);
  },
  studio(p) {
    for (let y = 18; y < 280; y += 16) for (let x = (y / 16) % 2 ? 8 : 16; x < W; x += 16) { const o = p.get(x, y); if (['#c98f5a', '#d9a469', '#e4b67a'].includes(o)) { dab(p, x, y, 1, 3, 1.1); dab(p, x - 1, y + 1, 3, 1, 1.1); } }
    glare(p, 26, 66, 96, 92, 1.09);
    p.rect(190, 146, 98, 42, '#f3efe2'); for (let x = 190; x < W; x += 12) p.rect(x, 146, 1, 42, '#d6cdb8'); for (let y = 146; y < 188; y += 12) p.rect(190, y, 98, 1, '#d6cdb8'); // tiles behind the sink
    p.rect(256, 152, 2, 36, '#a9b4ba').rect(240, 152, 18, 2, '#a9b4ba').rect(238, 153, 6, 7, '#a9b4ba').rect(238, 153, 6, 1, '#dfe6ea'); for (let i = 0; i < 4; i++) p.rect(238 + i * 2, 163 + (i % 2) * 4, 1, 4, '#8fd0f0'); // shower head over it
    p.rect(208, 176, 24, 12, '#4a5560').rect(212, 168, 16, 8, '#6d7d84').rect(212, 168, 16, 1, '#9aa8ad').rect(232, 179, 7, 2, '#26222f');
    for (const x of [222, 256]) p.frame(x === 222 ? 204 : 242, 204, x === 222 ? 28 : 40, 86, '#ddd5c2');
    weave(p, 340, 396, ['#2f6f73', '#3d8a8c', '#e9d8a6']);
    for (let x = 14; x < 252; x += 6) if (p.get(x, 396) === '#2f6f73') p.rect(x, 397, 1, 4, '#e9d8a6');
    return grain(p);
  },
  loft(p) {
    speckle(p, 0, 34, W, 262, 520, 0.84, 1.14); glare(p, 18, 58, 112, 172, 1.1);
    for (const y0 of [188, 224, 260]) for (let i = 0; i < 9; i++) { const x = 222 + i * 6 + (i > 4 ? 8 : 0), y = y0 + 10 + (i % 3) * 2; dab(p, x + 1, y + 3, 2, 1, '#fff3c4'); dab(p, x + 3, y, 1, 18 - (i % 3) * 2, 0.8); } // spines
    p.rect(253, 204, 8, 13, '#e8e4da').rect(255, 207, 4, 5, '#8a7a6a').rect(254, 244, 7, 8, '#4a8a8c').line(257, 243, 253, 237, '#5fb878').line(257, 243, 261, 236, '#5fb878').line(257, 243, 257, 235, '#5fb878');
    p.rect(176, 50, 1, 4, '#fff0b8').oval(181, 58, 3, 2, '#ffffff'); for (let y = 60; y < 96; y++) for (let x = 162 - (y - 60); x < 202 + (y - 60); x++) if ((x + y) % 2 === 0) dab(p, x, y, 1, 1, 1.16);
    for (let i = 0; i < 4; i++) p.rect(20 + i * 70, 30, 6, 7, '#6d6068').rect(20 + i * 70, 30, 6, 1, '#8a7d86');
    for (let y = 348; y < 398; y += 10) dab(p, 28, y, 232, 1, 0.8);
    return grain(p);
  },
  penthouse(p) {
    glare(p, 0, 34, 138, 260, 1.07);
    for (let y = 30; y < 290; y += 18) for (let x = 154 + ((y / 18) % 2) * 9; x < W; x += 18) if (['#fbe4e4', '#fdd5dd', '#f9c3d2'].includes(p.get(x, y))) p.rect(x, y, 1, 3, '#fff6f4').rect(x - 1, y + 1, 3, 1, '#fff6f4');
    dab(p, 208, 238, 80, 1, '#f3dfe0'); dab(p, 246, 254, 1, 28, '#eac4d0'); dab(p, 212, 258, 76, 1, '#ffffff'); dab(p, 248, 236, 16, 1, '#ff9ccc'); dab(p, 255, 241, 2, 2, '#ffffff');
    repaint(p, ['#ff8fb8', '#ffb3cd'], (x, y) => (hash(x, y) > 0.86 ? 1.08 : hash(y, x) > 0.88 ? 0.94 : null));
    for (const [x, y] of [[20, 326], [120, 316], [214, 330], [262, 380], [40, 396]]) p.line(x, y, x + 14, y + 4, '#f4e2dc').line(x + 14, y + 4, x + 20, y + 3, '#f4e2dc');
    return p.rect(0, 14, W, 1, '#ffffff').rect(0, 16, W, 1, '#f3d2dc');
  },
  villa(p) {
    glare(p, 12, 50, 114, 220, 1.05);
    for (let y = 40; y < 286; y += 20) for (let x = 142 + ((y / 20) % 2) * 10; x < 258; x += 20) if (['#f3e3c0', '#ecd6aa', '#e3c892'].includes(p.get(x, y))) { dab(p, x - 1, y, 3, 1, '#d9b877'); dab(p, x, y - 2, 1, 5, '#d9b877'); }
    for (let x = 268; x < W; x += 5) dab(p, x, 36, 1, 250, '#e6d9b8'); dab(p, 258, 28, 30, 1, '#ffe9a3'); dab(p, 258, 287, 30, 1, '#ffe9a3');
    for (let i = 0; i < 6; i++) p.rect(176 + i * 8, 24, 2, 3, '#ffb35c').rect(176 + i * 8, 23, 1, 1, '#ffffff').rect(177 + i * 8, 44 + (i % 2) * 4, 1, 2, '#ffffff');
    for (let x = 206; x < 236; x += 10) for (const y of [252, 260]) dab(p, x, y, 1, 1, '#d9ac55'); dab(p, 196, 278, 64, 1, 0.85); dab(p, 238, 250, 14, 1, '#ffe9a3'); dab(p, 244, 256, 3, 3, '#d9ac55');
    for (const [x, y] of [[20, 322], [130, 316], [30, 402]]) p.line(x, y, x + 16, y + 5, '#e4d5ae').line(x + 16, y + 5, x + 24, y + 3, '#e4d5ae');
    weave(p, 340, 400, ['#8a2f3a', '#a83f4a']); for (let y = 342; y < 400; y += 2) { const k = (y - 340) / 60, a = Math.round(44 - 24 * k), b = Math.round(256 + 24 * k); p.rect(a - 5, y, 4, 1, '#f7d98a').rect(b + 2, y, 4, 1, '#f7d98a'); }
    return p;
  },
  island(p) {
    for (let i = 0; i < 70; i++) { const x = Math.floor(hash(i, 4) * W), y = 204 + Math.floor(hash(i, 5) * 66); if (/^#(1c86b8|22a3c4|3cc8cc|7fe6d6)$/.test(p.get(x, y) ?? '')) dab(p, x, y, 4 + Math.floor(hash(i, 6) * 8), 1, 1.18); }
    repaint(p, ['#ffe9b0', '#f7d58c'], (x, y) => (hash(x, y) > 0.9 ? 0.92 : null)); for (let x = 0; x < W; x++) if (p.get(x, 272) === '#ffe9b0') p.rect(x, 270 + Math.round(Math.sin(x / 9) * 1.5), 1, 2, '#ffffff');
    for (let i = 0; i < 260; i++) dab(p, Math.floor(hash(i, 9) * W), Math.floor(hash(i, 10) * 32), 1, 4 + Math.floor(hash(i, 11) * 7), i % 2 ? 0.86 : 1.12);
    for (let x = 148; x < W; x += 10) for (const y of [100, 132]) dab(p, x + 1, y + ((x / 10) % 3) * 5, 8, 1, 0.8); // bamboo knuckles
    for (let y = 40; y < 296; y += 9) dab(p, 148 + ((y * 7) % 6), y, 2, 5, 0.86);
    for (const [x, y] of [[96, 70], [108, 62]]) p.line(x, y, x + 3, y + 3, '#22405a').line(x + 3, y + 3, x + 6, y, '#22405a'); // birds
    weave(p, 340, 396, ['#2f8f8a', '#3aa8a0', '#f3e3c0']);
    return grain(p);
  },
};

// ---------------------------------------------------------------- him

const HAIR = '#4a2c22', SKIN = '#eeb48e', SKIN_D = '#c9825f';
function head(p, { fat, hair, skin, shades, jacked }) {
  repaint(p, [HAIR], (x, y) => { const q = (x * 2 + y + Math.floor(hash(x >> 2, y >> 3) * 3)) % 13; return q < 2 ? '#6b4232' : q === 7 ? '#38201a' : null; });
  dab(p, 166, 190, 2, 1, SKIN_D); dab(p, 172, 194, 1, 3, 0.94); // nostril, and the line down from it
  dab(p, 196, 185, 1, 7, '#b06f50'); dab(p, 197, 184, 4, 1, SKIN_D); dab(p, 198, 189, 2, 3, '#dba07c'); // ear
  dab(p, 184, 194, 6, 2, 1.05); dab(p, 170, 170, 8, 1, 1.07); dab(p, 172, 173, 9, 1, 0.94);
  dab(p, 171, 200, 9, 1, '#7a3630'); dab(p, 172, 203, 6, 1, 0.92);
  if (shades) { for (let i = 0; i < 5; i++) dab(p, 173 + i, 187 - i, 1, 1, '#b9a8ff'); dab(p, 167, 180, 18, 1, '#5a5078'); dab(p, 176, 188, 6, 1, '#4a4068'); }
  else { dab(p, 170, 180, 12, 10, 1.07); p.rect(174, 182, 4, 6, '#ffffff').rect(174, 183, 3, 4, '#5a3a26').rect(174, 184, 2, 2, OUT).set(176, 183, '#ffffff'); dab(p, 170, 181, 2, 1, '#ffffff'); dab(p, 179, 188, 2, 1, '#ffffff'); }
  if (!skin) for (const [x, y] of [[185, 197], [189, 201], [177, 195], [187, 177], [179, 173]]) dab(p, x, y, 1, 1, '#ffd3b0');
  if (fat) { dab(p, 178, 212, 20, 1, 0.9); dab(p, 200, 200, 1, 8, 0.92); }
  if (jacked) { p.line(190, 212, 186, 219, '#b06f50').line(200, 209, 198, 219, '#b06f50'); dab(p, 188, 202, 1, 4, 0.9); }
  if (hair) dab(p, 176, 154, 14, 1, '#8a5a44');
  return p;
}

function body(p, { f, fit, frame }) {
  const u = frame ? 2 : 0;
  if (f === 0) { // ribbed vest, plaid pyjamas
    repaint(p, [fit.a, fit.d, fit.h], (x) => (x % 5 === 0 ? 0.94 : null));
    for (const [x, y, w] of [[182, 236, 5], [170, 262, 4], [186, 270, 3]]) dab(p, x, y, w, 2, 0.88);
    repaint(p, [fit.pants], (x, y) => (x % 9 === 3 ? '#8a97b2' : y % 9 === 4 ? '#5f6c88' : null));
    for (let i = 0; i < 7; i++) p.line(162 + i * 5, 258 + (i % 2) * 3 - u, 163 + i * 5, 260 + (i % 2) * 3 - u, SKIN_D); // arm hair
    dab(p, 138, 342, 14, 1, '#c98fac'); dab(p, 140, 339, 3, 3, '#ffd6ea');
  } else if (f === 1) {
    for (const [x, y, w] of [[166, 262, 22], [172, 268, 18], [184, 246, 10], [186, 286, 26]]) dab(p, x, y, w, 1, fit.d);
    repaint(p, [fit.a], (x, y) => (y > 288 && x % 3 === 0 ? fit.d : (x * 3 + y * 5) % 23 === 0 ? 1.07 : null));
    dab(p, 179, 240, 3, 2, '#d8d4e0'); p.rect(186, 224, 1, 14, '#ffffff').rect(185, 237, 3, 2, '#d8d4e0');
  } else if (f === 2) {
    repaint(p, [fit.a], (x, y) => ((x + (y >> 1)) % 4 === 0 && y % 2 ? 1.14 : null));
    for (let y = 222; y < 240; y += 2) dab(p, 184, y, 2, 1, '#8a8478'); dab(p, 183, 239, 4, 3, '#c9cfdb'); dab(p, 200, 230, 7, 4, '#e9e4da'); dab(p, 202, 231, 3, 1, fit.d);
  } else {
    repaint(p, [fit.a], (x) => (x % 6 === 0 ? 0.965 : null));
    dab(p, 182, 262, 2, 2, '#b8aebf'); dab(p, 182, 274, 2, 2, '#b8aebf'); dab(p, 192, 240, 11, 1, '#b8aebf'); p.rect(182, 218, 3, 1, '#ffb0d4'); dab(p, 183, 226, 2, 1, '#ffb0d4'); dab(p, 183, 232, 2, 1, '#ffb0d4');
    dab(p, 192, 268, 16, 1, fit.d);
  }
  if (f) { // creases at the elbow, the knee and the lap
    for (const [x, y, w] of [[188, 250, 7], [191, 254, 5], [166, 254, 8]]) dab(p, x, y - u / 2, w, 1, 0.88);
    repaint(p, [fit.pants], (x, y) => (y > 291 && (x * 5 + y * 3) % 31 === 0 ? 0.95 : null));
    dab(p, 158, 304, 12, 1, 0.88); dab(p, 160, 308, 8, 1, 0.9); dab(p, 158, 330, 9, 1, 0.92); dab(p, 184, 290, 20, 1, 0.92);
    for (const x of [142, 146, 150]) dab(p, x, 341, 2, 1, f === 3 ? '#8a5a40' : '#a8a2b4');
  }
  for (const x of [137, 141, 145]) dab(p, x, 255 - u, 1, 4, '#dba07c'); // fingers
  return p;
}

// ---------------------------------------------------------------- things

const things = {
  desk(p) {
    for (let i = 0; i < 16; i++) dab(p, 38 + ((i * 37) % 108), 266 + (i % 4) * 2, 6 + ((i * 5) % 12), 1, i % 2 ? 0.9 : 1.08);
    for (let i = 0; i < 9; i++) dab(p, 54 + ((i * 29) % 74), 284 + ((i * 5) % 14), 7 + ((i * 3) % 9), 1, 0.9);
    p.frame(56, 284, 74, 14, '#5f3826'); dab(p, 84, 288, 16, 1, '#ffe08a'); dab(p, 84, 291, 16, 1, '#a87a34');
    for (let y = 280; y < 350; y += 11) dab(p, 43 + (y % 3), y, 1, 7, 0.86);
    return p;
  },
  laptop(p) {
    for (let x = 108; x < 140; x += 3) dab(p, x, 259, 2, 1, '#6d7386'); dab(p, 100, 262, 44, 1, '#7d8396');
    return dab(dab(p, 90, 236, 2, 2, '#c9cfdb'), 97, 230, 1, 6, '#ffffff');
  },
  chair_0(p) { for (let y = 218; y < 346; y += 12) dab(p, 219 + (y % 5), y, 1, 8, 0.85); for (let i = 0; i < 5; i++) dab(p, 176 + i * 9, 310 + (i % 3), 6, 1, 0.88); return p; },
  chair_1(p) {
    for (let y = 178; y < 296; y += 4) dab(p, 226, y, 1, 2, '#6d6880'); for (let y = 200; y < 290; y += 14) dab(p, 229, y, 4, 1, '#a8283a');
    for (let x = 172; x < 238; x += 4) dab(p, x, 309, 2, 1, '#6d6880'); dab(p, 218, 172, 8, 1, '#ff8a98'); dab(p, 218, 178, 9, 4, '#ff8a98'); dab(p, 219, 179, 7, 2, '#ffffff');
    for (const x of [176, 202, 226]) dab(p, x + 2, 346, 3, 2, '#6d6880'); dab(p, 202, 322, 2, 18, '#a9a4bc'); return dab(p, 210, 277, 26, 1, '#6d6880');
  },
  lambo(p) { dab(p, 166, 114, 6, 1, '#ffffff'); dab(p, 160, 124, 3, 1, '#fff3c4'); dab(p, 158, 128, 40, 1, '#d8d2dc'); dab(p, 165, 126, 2, 2, '#c9cfdb'); dab(p, 189, 126, 2, 2, '#c9cfdb'); dab(p, 176, 119, 1, 6, 0.8); return dab(p, 153, 97, 52, 1, '#ffe9a3'); },
  jet(p) { for (let x = 230; x < 256; x += 3) dab(p, x, 118, 1, 1, '#22405a'); dab(p, 228, 121, 32, 1, '#ff6fae'); dab(p, 222, 128, 40, 1, '#d8d2dc'); return dab(p, 219, 97, 52, 1, '#ffe9a3'); },
  plaque(p) { dab(p, 245, 149, 28, 1, '#5a4a56'); dab(p, 252, 177, 14, 1, '#7a5a1a'); for (const [x, y] of [[244, 148], [273, 148], [244, 183], [273, 183]]) dab(p, x, y, 1, 1, '#d9ac55'); return dab(p, 248, 168, 22, 1, '#d99a24'); },
  plant(p) { repaint(p, ['#2f8f5a', '#3aa86a', '#55c484'], (x, y) => ((x + y) % 7 === 0 ? 0.86 : (x - y + 700) % 9 === 0 ? 1.12 : null)); dab(p, 250, 324, 22, 1, '#cfc6b8'); dab(p, 252, 330, 2, 14, '#ffffff'); return dab(p, 248, 313, 30, 2, '#5a3a2a'); },
  monitor(p) { for (const [x, y, w, c] of [[56, 214, 7, '#ffffff'], [56, 217, 5, '#5fd0ff'], [66, 219, 5, '#ffd84a'], [56, 238, 12, '#2f6a5a'], [57, 230, 8, '#1f4a50'], [57, 224, 10, '#1f4a50']]) dab(p, x, y, w, 1, c); dab(p, 63, 246, 2, 1, '#7dff9a'); return dab(p, 45, 206, 1, 36, '#6d6880'); },
  keyboard(p) { for (let x = 113; x < 141; x += 3) dab(p, x, 255, 2, 1, '#5a5468'); return p; },
  ringlight(p) { for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12; dab(p, Math.round(22 + Math.cos(a) * 18), Math.round(184 + Math.sin(a) * 18), 1, 1, '#ffffff'); } dab(p, 20, 226, 1, 90, '#7a7490'); dab(p, 19, 262, 5, 4, '#26222f'); dab(p, 21, 181, 4, 3, '#eeb48e'); return dab(p, 21, 184, 4, 4, '#ffffff'); },
  plunge(p) { for (let i = 0; i < 22; i++) dab(p, 20 + ((i * 17) % 74), 378 + ((i * 7) % 26), 1, 4, 0.82); dab(p, 16, 380, 80, 1, '#9a94b0'); dab(p, 16, 398, 80, 1, '#9a94b0'); for (const x of [24, 54, 84]) dab(p, x, 382, 1, 1, OUT); dab(p, 30, 369, 9, 1, '#ffffff'); dab(p, 66, 371, 8, 1, '#ffffff'); return dab(p, 40, 366, 4, 1, '#c4f4ff'); },
  cash(p) { for (const [x, y] of [[62, 194], [76, 194], [90, 194], [69, 188], [83, 188], [76, 182]]) { dab(p, x * 2 + 2, y * 2 + 4, 6, 1, '#4f9a58'); dab(p, x * 2 + 18, y * 2 + 4, 6, 1, '#4f9a58'); dab(p, x * 2 + 2, y * 2 + 6, 6, 1, '#4f9a58'); dab(p, x * 2 + 18, y * 2 + 6, 6, 1, '#4f9a58'); dab(p, x * 2 + 12, y * 2 + 3, 2, 4, '#c9a24a'); } return p; },
  lion(p) {
    for (let k = 0; k < 26; k++) { const a = (k * Math.PI * 2) / 26, c = Math.cos(a), s = Math.sin(a); for (let r = 14; r < 19; r++) dab(p, Math.round(236.5 + c * r), Math.round(344.5 + s * r), 1, 1, k % 2 ? '#9a6414' : '#d99a24'); }
    dab(p, 219, 356, 9, 1, '#8a5a14'); dab(p, 226, 341, 3, 1, OUT); dab(p, 227, 340, 1, 1, '#ffffff'); for (const y of [351, 354]) dab(p, 222, y, 6, 1, '#fff3c4');
    for (const x of [222, 226, 230, 248, 252]) dab(p, x, 393, 1, 3, '#8a5a14'); dab(p, 246, 366, 12, 1, '#ffe08a'); dab(p, 262, 372, 1, 12, '#d99a24');
    dab(p, 228, 400, 40, 6, '#d9ac55'); for (let x = 231; x < 266; x += 4) dab(p, x, 402, 2, 1, '#7a5a1a'); return dab(p, 231, 404, 30, 1, '#7a5a1a');
  },
};

/** How far each thing moves (in scene units) so the narrowest phones show all of it. */
const NUDGE = { lambo: -3, jet: -5, plaque: -4, plant: -4, lion: -4, ringlight: 4 };

/** Adds the small stuff to a half-size drawing from art.mjs. */
export function finish(kind, name, p, info) {
  const draw = { room: rooms[name], head, body, thing: things[name] }[kind];
  if (draw) draw(p.f, info);
  if (!NUDGE[name]) return p;
  return new Fine().stamp(p, NUDGE[name], 0);
}
