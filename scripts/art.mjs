// Draws every sprite in the game. `npm run art` rewrites assets/art and src/art.ts.
import fs from 'node:fs';
import * as city from './city.mjs';
import * as cosmos from './cosmos.mjs';
import * as country from './country.mjs';
import * as downtown from './downtown.mjs';
import { Fine, smooth } from './fine.mjs';
import * as galaxy from './galaxy.mjs';
import { finish } from './home.mjs';
import { moves } from './moves.mjs';
import * as planet from './planet.mjs';
import { mini, portraits } from './portraits.mjs';
import { Px } from './px.mjs';
import * as universe from './universe.mjs';
import * as world from './world.mjs';

const W = 144, H = 208, S = 5;      // scene size, export scale
const OUT = '#17121f';              // outline
const FLOOR = 150;
const dir = new URL('../assets/art/', import.meta.url).pathname;
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const names = [];
const boxes = {};
const save = (name, p, s = S, opaque) => {
  p = p.f ?? p;
  // Scene layers are stored trimmed, with their position, so phones never blend empty pixels.
  // Half-size pixels (twice the scene size, or wider for backgrounds) are placed in the same units.
  const k = p.h === H * 2 ? 2 : 1;
  if (p.h === H * k && p.w === W * k + p.ox * 2) { const { ox } = p; p.ox = 0; const b = p.bounds(); boxes[name] = [(b[0] - ox) / k, ...b.slice(1).map((v) => v / k)]; p = p.crop(...b); if (k === 2) s = 3; }
  p.save(`${dir}${name}.png`, s, opaque); names.push(name);
};
/** His rooms are saved with half-size pixels; portraits and icons reuse the same drawings in big ones. */
let half = false;
const fine = (draw) => { half = true; try { return draw(); } finally { half = false; } };
const scene = () => (half ? new Fine() : new Px(W, H));

// ---------------------------------------------------------------- rooms

const planks = (p, base, line, hi) => {
  p.rect(0, FLOOR, W, H - FLOOR, base);
  for (let r = 0, y = FLOOR; y < H; r++, y += 5 + r) {
    p.rect(0, y, W, 1, line);
    for (let x = (r * 37) % 41; x < W; x += 41 + r * 3) { p.rect(x, y, 1, 5 + r, line); p.rect(x + 3, y + 2, 11, 1, hi); }
  }
  p.rect(0, FLOOR, W, 1, line);
};
const tiles = (p, base, line, hi) => {
  p.rect(0, FLOOR, W, H - FLOOR, base);
  for (let r = 0, y = FLOOR; y < H; r++, y += 6 + r * 2) {
    p.rect(0, y, W, 1, line);
    for (let k = -8; k <= 8; k++) {
      const x0 = 72 + k * (15 + r * 3), x1 = 72 + k * (18 + r * 3);
      p.line(x0, y, x1, y + 6 + r * 2, line);
      if ((k + r) % 3 === 0) p.rect(x0 + 5, y + 2, 5, 1, hi);
    }
  }
};
const skirting = (p, c, d) => p.rect(0, FLOOR - 4, W, 4, c).rect(0, FLOOR - 4, W, 1, d);
const skyline = (p, x, w, base, hs, c, lit) => hs.forEach((h, i) => {
  const bw = Math.ceil(w / hs.length), bx = x + i * bw;
  p.rect(bx, base - h, Math.min(bw, x + w - bx), h, c);
  for (let y = base - h + 2; y < base - 1; y += 3) for (let q = bx + 1; q < Math.min(bx + bw - 1, x + w); q += 2)
    if ((q * 7 + y * 5 + i) % 4 === 0) p.set(q, y, lit);
});
const palm = (p, x, y, h, trunk, leaf, dark) => {
  for (let i = 0; i < h; i++) p.rect(x + Math.round(Math.sin(i / h * 1.6) * 3), y - i, 2, 1, i % 3 ? trunk : dark);
  const tx = x + 3, ty = y - h;
  for (const [dx, dy] of [[-11, 4], [-9, -3], [-3, -7], [5, -6], [11, -1], [10, 6]]) {
    p.line(tx, ty, tx + dx / 2, ty + dy / 2 - 2, leaf, 2).line(tx + dx / 2, ty + dy / 2 - 2, tx + dx, ty + dy, leaf, 2).set(tx + dx, ty + dy + 1, dark);
  }
};

const rooms = [
  function basement() {
    const p = scene();
    p.bands(0, 0, W, FLOOR, ['#2b2430', '#3a2f38', '#4a3b3f', '#554344']);
    for (let r = 0, y = 12; y < FLOOR; r++, y += 11) {
      p.rect(0, y, W, 1, '#2f2630');
      for (let x = r % 2 ? 6 : 18; x < W; x += 24) p.rect(x, y, 1, 11, '#2f2630');
    }
    p.rect(98, 24, 9, 4, '#5f4c4a').rect(20, 118, 9, 4, '#5f4c4a').rect(118, 100, 7, 3, '#5f4c4a');
    // joists and pipes
    p.rect(0, 0, W, 9, '#3d2a22').rect(0, 8, W, 1, '#1f1518');
    for (let x = 4; x < W; x += 26) p.rect(x, 0, 6, 13, '#573a2a').rect(x, 12, 6, 1, '#2a1b18');
    p.rect(0, 20, W, 4, '#8a6a4e').rect(0, 20, W, 1, '#b08a63').rect(0, 23, W, 1, '#5a4334');
    p.rect(126, 20, 5, 130, '#8a6a4e').rect(126, 20, 1, 130, '#b08a63').rect(124, 19, 9, 6, '#6e533f').rect(124, 90, 9, 5, '#6e533f');
    // tiny window at lawn height, moonlight
    p.rect(14, 32, 42, 20, '#241c22').rect(16, 34, 38, 16, '#25345c').rect(16, 34, 38, 5, '#1c2748').oval(44, 39, 3, 3, '#f1e9c6').set(43, 38, '#cfc49a');
    for (let x = 16; x < 54; x++) p.rect(x, 50 - 2 - ((x * 7) % 5), 1, 3 + ((x * 7) % 5), x % 2 ? '#2f5a3a' : '#23462f');
    p.rect(34, 34, 2, 16, '#241c22').rect(12, 52, 46, 3, '#6b5450');
    // bulb
    p.rect(90, 9, 1, 24, '#17121f').rect(89, 33, 3, 3, '#6b5450').oval(90, 38, 2, 2, '#ffe9a3');
    p.oval(90, 38, 1, 1, '#ffffff');
    // shelf of jars
    p.rect(98, 62, 28, 3, '#7a5236').rect(98, 65, 28, 1, '#3d2a22');
    [['#a8483f', 100], ['#7f9a4a', 107], ['#c98a3a', 114], ['#a8483f', 120]].forEach(([c, x]) => p.rect(x, 54, 5, 8, c).rect(x, 53, 5, 2, '#cbb79c').rect(x + 1, 56, 1, 4, '#ffffff55'));
    // water heater
    p.rect(2, 84, 20, 62, '#b9b2a6').rect(2, 84, 4, 62, '#d8d2c4').rect(17, 84, 5, 62, '#8d867e').rect(4, 81, 16, 3, '#8d867e').rect(8, 24, 4, 57, '#8d867e').rect(8, 24, 1, 57, '#b9b2a6').rect(8, 126, 8, 8, '#4a4048').rect(10, 129, 4, 2, '#ff8a3d').rect(4, 146, 3, 4, '#4a4048').rect(16, 146, 3, 4, '#4a4048');
    // concrete floor and grandma's rug
    p.bands(0, FLOOR, W, H - FLOOR, ['#4d464d', '#443e46', '#3a353e']).rect(0, FLOOR, W, 1, '#2a2229');
    p.line(8, 168, 22, 176, '#332d36').line(22, 176, 19, 186, '#332d36');
    p.oval(78, 181, 52, 13, '#7c3b46').oval(78, 181, 46, 10, '#c98f6b').oval(78, 181, 39, 8, '#8a4550').oval(78, 181, 20, 4, '#c98f6b');
    // pizza boxes
    for (let i = 0; i < 4; i++) p.rect(122 + (i % 2) * 2, 160 - i * 4, 20, 3, '#c9a878').rect(122 + (i % 2) * 2, 163 - i * 4, 20, 1, '#8a6a48');
    p.rect(127, 150, 9, 1, '#a8483f');
    return p;
  },
  function hacker() {
    const p = scene();
    p.bands(0, 0, W, FLOOR, ['#2c4a63', '#345a74', '#3d6a83']);
    p.rect(0, 0, W, 6, '#223a50');
    p.rect(12, 32, 50, 46, '#1c2f42').rect(14, 34, 46, 42, '#16243c').bands(14, 34, 46, 42, ['#16243c', '#1f3357', '#31508a']);
    skyline(p, 14, 46, 76, [14, 22, 12, 26, 18, 10], '#0f1a2e', '#ffd87a');
    for (let y = 36; y < 58; y += 4) p.rect(14, y, 46, 2, '#a9c0cc').rect(14, y + 1, 46, 1, '#7f98a8');
    p.rect(10, 78, 54, 3, '#a9c0cc');
    // whiteboard
    p.rect(74, 26, 52, 16, '#8aa0ad').rect(75, 27, 50, 14, '#eef4f5').text('IPA', 79, 31, '#d8504f').line(96, 38, 104, 34, '#3d8fd6').line(104, 34, 110, 36, '#3d8fd6').line(110, 36, 120, 29, '#3d8fd6').rect(94, 39, 28, 1, '#33404c');
    // bunk beds
    p.rect(100, 72, 44, 4, '#c08a55').rect(100, 118, 44, 4, '#c08a55').rect(100, 66, 4, 84, '#a87345').rect(100, 66, 1, 84, '#d9a56c').rect(140, 66, 4, 84, '#a87345');
    p.rect(104, 64, 36, 8, '#5fb7a5').rect(104, 64, 36, 2, '#7fd3c1').rect(130, 60, 10, 6, '#eef4f5').rect(104, 110, 36, 8, '#e07a5f').rect(104, 110, 36, 2, '#f29a80').rect(130, 106, 10, 6, '#eef4f5').rect(112, 72, 12, 14, '#5fb7a5').rect(112, 85, 12, 2, '#469080');
    // laundry line
    skirting(p, '#24405a', '#1c2f42');
    planks(p, '#8b6a50', '#6d503c', '#a07d60');
    p.rect(0, 176, 0, 0, OUT);
    p.poly([[96, 186], [112, 182], [122, 186], [116, 192], [100, 192]], '#4a6fa0').rect(102, 186, 8, 2, '#6d92c4');
    p.rect(14, 184, 5, 9, '#4be08a').rect(14, 184, 5, 2, '#c9d4d9').rect(22, 187, 9, 4, '#4be08a').rect(22, 187, 2, 4, '#c9d4d9');
    p.rect(4, 110, 16, 40, '#d9dfe0').rect(4, 110, 3, 40, '#f4f7f7').rect(4, 126, 16, 1, '#9aa8ad').rect(16, 116, 1, 6, '#6d7d84').rect(16, 130, 1, 8, '#6d7d84').rect(8, 114, 4, 3, '#ff6b5e');
    return p;
  },
  function studio() {
    const p = scene();
    p.bands(0, 0, W, FLOOR, ['#c98f5a', '#d9a469', '#e4b67a']);
    p.rect(0, 0, W, 5, '#f0d9b0').rect(0, 5, W, 1, '#a87345');
    p.rect(10, 30, 54, 54, '#f7ead0').bands(13, 33, 48, 46, ['#6fb6d8', '#93cbe0', '#c2e2e4', '#f3e3b8']);
    p.oval(24, 42, 5, 2, '#ffffff').oval(29, 41, 4, 3, '#ffffff').oval(50, 48, 5, 2, '#ffffff');
    skyline(p, 13, 48, 79, [16, 24, 14, 30, 20, 12], '#7f7a9c', '#ffe9a3');
    p.rect(36, 33, 2, 46, '#f7ead0').rect(13, 55, 48, 2, '#f7ead0').rect(8, 84, 58, 3, '#fff6e0').rect(8, 87, 58, 1, '#a87345');
    // curtain
    p.rect(4, 26, 66, 2, '#7a4a35');
    for (const x of [5, 60]) for (let i = 0; i < 10; i++) p.rect(x + i, 28, 1, 62, i % 3 === 0 ? '#a83f4a' : i % 3 === 1 ? '#c9545a' : '#da6f6c');
    // the kitchen, with the shower in it
    p.rect(100, 98, 44, 52, '#f3efe2').rect(98, 94, 46, 5, '#8a5a40').rect(98, 94, 46, 1, '#b07a55').rect(118, 99, 1, 51, '#cfc7b2').rect(114, 112, 2, 8, '#8a8478').rect(121, 112, 2, 8, '#8a8478');
    p.rect(128, 76, 1, 18, '#a9b4ba').rect(120, 76, 9, 1, '#a9b4ba').rect(119, 77, 3, 5, '#a9b4ba');
    p.rect(104, 88, 12, 6, '#4a5560').rect(106, 84, 8, 4, '#6d7d84');
    skirting(p, '#f0d9b0', '#c79f68');
    planks(p, '#a8683f', '#83492b', '#c0804f');
    p.poly([[18, 170], [126, 170], [138, 198], [6, 198]], '#2f6f73').poly([[24, 173], [120, 173], [130, 195], [14, 195]], '#e9d8a6').poly([[28, 176], [116, 176], [124, 192], [20, 192]], '#3d8a8c');
    p.rect(4, 116, 24, 30, '#eee6d2');
    for (let x = 5; x < 28; x += 4) p.rect(x, 117, 2, 28, '#c9bfa6');
    return p;
  },
  function loft() {
    const p = scene();
    p.rect(0, 0, W, FLOOR, '#8a3f33');
    for (let r = 0, y = 0; y < FLOOR; r++, y += 5) {
      p.rect(0, y, W, 1, '#64291f');
      for (let x = r % 2 ? 0 : 6; x < W; x += 12) { p.rect(x, y, 1, 5, '#64291f'); if ((x * 3 + r * 7) % 5 === 0) p.rect(x + 1, y + 1, 11, 4, '#a5533f'); if ((x + r * 5) % 7 === 0) p.rect(x + 1, y + 1, 11, 4, '#742f27'); }
    }
    p.rect(0, 0, W, 8, '#2a2228').rect(0, 14, W, 3, '#4a4048').rect(0, 14, W, 1, '#6d6068');
    p.rect(6, 26, 62, 92, '#1e191f').bands(9, 29, 56, 86, ['#2a2350', '#4a2f6b', '#8a3f74', '#d8605f', '#f59a5a']);
    skyline(p, 9, 56, 115, [34, 52, 28, 60, 44, 38, 24], '#1c1633', '#ffd166');
    for (const x of [27, 46]) p.rect(x, 29, 2, 86, '#1e191f');
    for (const y of [50, 72, 94]) p.rect(9, y, 56, 2, '#1e191f');
    // pendant lamp
    p.rect(90, 0, 1, 20, '#17121f').poly([[86, 20], [95, 20], [100, 27], [81, 27]], '#e0a030').rect(81, 27, 20, 1, '#fff0b8');
    // shelf + sofa
    p.rect(108, 92, 36, 58, '#3d2a26');
    for (const y of [94, 112, 130]) { p.rect(110, y, 34, 15, '#241a1c'); for (let i = 0; i < 9; i++) p.rect(111 + i * 3 + (i > 4 ? 4 : 0), y + 5 + (i % 3), 2, 10 - (i % 3), ['#d8605f', '#e9d8a6', '#4a8a8c', '#e0a030'][(i + y) % 4]); }
    planks(p, '#5f3b2e', '#452720', '#77503e');
    p.poly([[14, 172], [130, 172], [142, 200], [2, 200]], '#26222c').dots(16, 176, 112, 20, '#3a3442', 7);
    return p;
  },
  function penthouse() {
    const p = scene();
    p.bands(0, 0, W, FLOOR, ['#fbe4e4', '#fdd5dd', '#f9c3d2']);
    p.rect(0, 0, W, 9, '#fff6f4').rect(0, 9, W, 1, '#e59ab4');
    p.rect(0, 14, 72, FLOOR - 14, '#fff6f4').bands(0, 17, 69, 72, ['#3f2f7a', '#7a3f96', '#d8508f', '#ff7f7a', '#ffb56b', '#ffe08a']);
    p.oval(38, 86, 11, 11, '#fff3b8').bands(0, 89, 69, 44, ['#e0708f', '#a8508f', '#6b4596', '#4a3a86']);
    for (let i = 0; i < 14; i++) p.rect(30 + ((i * 5) % 15) - 2, 90 + i * 3, 12 - (i % 5), 1, '#ffd98a');
    skyline(p, 0, 26, 92, [22, 34, 28, 14], '#43286b', '#ffd98a');
    palm(p, 56, 132, 38, '#3a1f4f', '#2a1a48', '#1e1238');
    p.bands(0, 133, 69, 13, ['#4fd0d8', '#38b4c8']).rect(0, 133, 69, 1, '#c9fbf5').rect(8, 138, 12, 1, '#a8f0ee').rect(40, 141, 14, 1, '#a8f0ee');
    p.rect(22, 14, 2, FLOOR - 14, '#fff6f4').rect(46, 14, 2, FLOOR - 14, '#fff6f4').rect(69, 14, 3, FLOOR - 14, '#fff6f4').rect(72, 14, 1, FLOOR - 14, '#e59ab4');
    // curved sofa
    p.rect(104, 112, 40, 30, '#fff6f4').oval(106, 118, 6, 8, '#fff6f4').rect(104, 126, 40, 16, '#ffe3e8').rect(104, 126, 40, 1, '#e59ab4').rect(122, 116, 12, 10, '#ff6fae').rect(100, 142, 44, 4, '#d9a441');
    tiles(p, '#fdf3ee', '#ecd0d2', '#ffffff');
    p.oval(76, 184, 54, 13, '#ff8fb8').oval(76, 184, 49, 11, '#ffb3cd');
    return p;
  },
  function villa() {
    const p = scene();
    p.bands(0, 0, W, FLOOR, ['#f3e3c0', '#ecd6aa', '#e3c892']);
    p.rect(0, 0, W, 8, '#c9973f').rect(0, 7, W, 1, '#8a6224').rect(0, 11, W, 2, '#d9ac55');
    for (let x = 2; x < W; x += 8) p.rect(x, 2, 4, 4, '#f7d98a');
    const arch = (x, w, y) => {
      p.oval(x + w / 2, y + w / 2, w / 2 + 3, w / 2 + 3, '#c9973f').rect(x - 3, y + w / 2, w + 7, FLOOR - y - w / 2, '#c9973f');
      p.oval(x + w / 2, y + w / 2, w / 2, w / 2, '#5fc4e0');
      p.bands(x, y + w / 2, w + 1, 124 - y - w / 2, ['#5fc4e0', '#8fd9e6', '#cdeee6', '#fbeec2']);
    };
    arch(6, 56, 24);
    // tower skyline
    p.poly([[33, 40], [35, 40], [40, 122], [28, 122]], '#8fa9b8').rect(34, 30, 1, 12, '#8fa9b8').poly([[34, 44], [35, 44], [40, 122], [35, 122]], '#6f8a9c');
    skyline(p, 6, 22, 122, [24, 36, 18], '#a9bcc4', '#e9f6f4'); skyline(p, 42, 20, 122, [30, 16, 26], '#a9bcc4', '#e9f6f4');
    p.poly([[6, 124], [6, 116], [20, 119], [36, 114], [52, 119], [62, 115], [62, 124]], '#e9b96a').rect(6, 122, 57, 14, '#38bcd0').rect(6, 122, 57, 1, '#d6fbf5').rect(14, 128, 16, 1, '#a8f0ee').rect(38, 131, 14, 1, '#a8f0ee').rect(6, 136, 57, 14, '#f6ecd6').rect(6, 136, 57, 1, '#c9b78f');
    // chandelier
    p.rect(98, 0, 1, 14, '#8a6224').rect(88, 16, 21, 2, '#d9ac55');
    for (let i = 0; i < 6; i++) p.rect(88 + i * 4, 13, 1, 3, '#fff6d0').rect(88 + i * 4, 18, 1, 3 + (i % 2) * 2, '#cdeef6');
    // column + divan
    p.rect(132, 14, 12, FLOOR - 14, '#fff8e6').rect(132, 14, 3, FLOOR - 14, '#ffffff').rect(141, 14, 3, FLOOR - 14, '#d9c494').rect(129, 13, 15, 5, '#d9ac55').rect(129, FLOOR - 7, 15, 7, '#d9ac55');
    p.rect(100, 122, 30, 22, '#1f7a6d').rect(100, 122, 30, 2, '#2f9a88').rect(98, 134, 32, 10, '#25897a').rect(98, 144, 32, 3, '#d9ac55').rect(118, 124, 9, 9, '#f7d98a');
    tiles(p, '#f6ecd6', '#d9c494', '#ffffff');
    p.poly([[22, 170], [128, 170], [140, 200], [10, 200]], '#8a2f3a').poly([[28, 173], [122, 173], [132, 197], [18, 197]], '#d9ac55').poly([[31, 175], [119, 175], [128, 195], [22, 195]], '#a83f4a');
    for (let x = 40; x < 116; x += 14) p.oval(x, 185, 3, 4, '#f7d98a').oval(x, 185, 1, 2, '#8a2f3a');
    return p;
  },
  function island() {
    const p = scene();
    p.bands(0, 0, W, 104, ['#2fa8d8', '#4fbde0', '#7fd3e6', '#b8eaea']);
    p.oval(26, 44, 9, 3, '#ffffff').oval(33, 41, 6, 4, '#ffffff').oval(62, 58, 8, 2, '#ffffff').oval(118, 50, 9, 3, '#ffffff').oval(112, 48, 5, 3, '#ffffff');
    p.bands(0, 100, W, 38, ['#1c86b8', '#22a3c4', '#3cc8cc', '#7fe6d6']);
    for (const [x, y, w] of [[4, 106, 9], [50, 110, 12], [92, 105, 10], [22, 120, 14], [70, 126, 12], [110, 118, 16]]) p.rect(x, y, w, 1, '#d6fbf5');
    // yacht
    p.poly([[30, 96], [70, 96], [64, 104], [36, 104]], '#ffffff').rect(40, 91, 20, 5, '#f0f4f5').rect(44, 87, 12, 4, '#ffffff').rect(42, 93, 16, 2, '#22405a').rect(46, 88, 8, 2, '#22405a').rect(50, 81, 1, 6, '#8aa0ad').rect(30, 97, 40, 1, '#d9ac55');
    p.bands(0, 136, W, 14, ['#ffe9b0', '#f7d58c']);
    palm(p, 118, 142, 62, '#a8744a', '#2fa86a', '#1c7a50');
    palm(p, 8, 142, 40, '#a8744a', '#37b877', '#1c7a50');
    // thatched roof and posts
    p.poly([[0, 0], [W, 0], [W, 16], [0, 16]], '#b5853f');
    for (let x = 0; x < W; x++) p.rect(x, 0, 1, 17 + ((x * 5) % 7), ['#c99a4e', '#a8763a', '#b5853f'][x % 3]);
    p.rect(0, 8, W, 3, '#7a5230');
    p.rect(74, 17, 5, 133, '#8a5a35').rect(74, 17, 1, 133, '#b07a4a');
    p.rect(74, 38, 70, 42, '#c99a5e');
    for (let x = 74; x < W; x += 5) p.rect(x, 38, 1, 42, '#a8763a').rect(x + 1, 38, 1, 42, '#ddb176');
    p.rect(74, 37, 70, 2, '#7a5230').rect(74, 79, 70, 2, '#7a5230');
    planks(p, '#c08a58', '#96663c', '#d6a472');
    p.oval(76, 184, 54, 13, '#2f8f8a').oval(76, 184, 49, 11, '#f3e3c0').oval(76, 184, 40, 8, '#3aa8a0');
    return p;
  },
];

// ---------------------------------------------------------------- character
// Side view facing left, seated. Seat is y 146, feet are on y 176.

const SK = { a: '#eeb48e', d: '#c9825f', h: '#ffd3b0' };
const FITS = [
  { a: '#d8d2c0', d: '#a89f8c', h: '#efeadb', sleeve: false, pants: '#6d7a94', pd: '#4f5a75', shoe: '#a86f8c' },   // stained tank, pyjamas, slippers
  { a: '#5b6bd8', d: '#3f4aa6', h: '#7f8ef0', sleeve: true, pants: '#4a4a58', pd: '#353442', shoe: '#e9e4da' },     // hoodie
  { a: '#31564a', d: '#213d35', h: '#47786a', sleeve: true, pants: '#d2bd94', pd: '#a89268', shoe: '#ffffff' },     // quarter zip
  { a: '#f6f1ea', d: '#c4bccb', h: '#ffffff', sleeve: true, pants: '#f6f1ea', pd: '#c4bccb', shoe: '#6b3f2a' },     // white suit
];
// front edge of the torso at each height (y 108..148), back edge is fixed
const BODY = [
  { front: [[108, 89], [115, 82], [122, 76], [130, 71], [139, 69], [146, 71], [149, 76]], back: 119, arm: 10, thigh: 14 },
  { front: [[108, 90], [116, 86], [124, 82], [132, 80], [140, 80], [148, 84]], back: 110, arm: 7, thigh: 11 },
  { front: [[108, 90], [116, 86], [122, 86], [130, 88], [140, 89], [148, 89]], back: 108, arm: 7, thigh: 10 },
  { front: [[108, 88], [114, 80], [121, 79], [127, 84], [136, 88], [148, 88]], back: 111, arm: 10, thigh: 11 },
];

function person(b, f, frame) {
  const B = BODY[b], F = FITS[f];
  const legs = scene(), body = scene(), arm = scene(), p = scene();
  // legs
  legs.rect(80, 142, B.back - 82, B.thigh, F.pants).rect(77, 143, 9, B.thigh - 1, F.pants);
  legs.rect(80, 142 + B.thigh - 3, B.back - 82, 3, F.pd);
  legs.rect(77, 146, B.thigh - 2, 24, F.pants).rect(77 + B.thigh - 5, 150, 3, 20, F.pd);
  legs.rect(69, 170, B.thigh + 7, 5, F.shoe).rect(67, 172, 4, 3, F.shoe).rect(67, 175, B.thigh + 9, 1, f === 3 ? '#3d2218' : '#8a8494');
  if (f === 0) for (let y = 146; y < 168; y += 5) legs.rect(77, y, B.thigh - 2, 1, F.pd);
  legs.outline(OUT);
  // torso
  for (let i = 0; i + 1 < B.front.length; i++) {
    const [y0, x0] = B.front[i], [y1, x1] = B.front[i + 1];
    for (let y = y0, n = body.step; y < y1; y += n) {
      const x = Math.round((x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)) / n) * n, back = B.back - (y < 111 ? 111 - y : 0) - (b === 3 && y > 126 ? 4 : 0);
      body.rect(x, y, back - x, n, F.a).rect(back - 5, y, 5, n, F.d).rect(x, y, 2, n, F.h);
    }
  }
  if (f === 0) {
    body.rect(90, 108, 5, 4, SK.a).rect(102, 108, 7, 8, SK.a).rect(b ? 88 : 82, 126, 5, 3, '#c98a4a').rect(b ? 92 : 88, 133, 3, 2, '#c98a4a');
    if (b < 1) for (let y = 143; y < 148; y++) body.rect(y > 146 ? 73 : 70, y, 36, 1, y > 145 ? SK.d : SK.a); // belly escapes the shirt
  }
  if (f === 1) body.rect(100, 106, 11, 7, F.d).rect(101, 106, 9, 2, F.a).rect(90, 112, 1, 9, '#ffffff').rect(B.front[4][1] + 2, 138, 13, 1, F.d);
  if (f === 2) body.rect(91, 105, 12, 5, F.h).rect(92, 110, 1, 9, '#e9e4da').rect(91, 104, 11, 1, '#e9e4da').rect(B.front[4][1] + 1, 146, 20, 2, F.d);
  if (f === 3) body.poly([[89, 107], [96, 107], [90, 122]], '#2a2636').rect(91, 108, 2, 11, '#ff6fae').line(97, 107, 90, 124, F.d).rect(96, 122, 5, 1, '#ff6fae').rect(96, 121, 4, 1, '#ff6fae');
  body.outline(OUT);
  // near arm: shoulder -> elbow -> hands on the keys
  const u = frame ? 1 : 0, A = F.sleeve ? F : SK, t = B.arm;
  arm.line(98, 112, 95, 126, A.a, t).line(95, 126, 76, 125 - u, A.a, Math.max(5, t - 2));
  arm.line(98 + t - 2, 113, 95 + t - 2, 128, A.d, 2).line(95, 126 + t - 4, 78, 124 - u + t - 3, A.d, 1).rect(98, 112, 2, 9, A.h);
  if (f === 0) arm.rect(97, 110, t + 1, 3, F.a);
  arm.rect(69, 125 - u, 8, 5, SK.a).rect(69, 129 - u, 8, 1, SK.d).rect(67, 127 - u * 2, 3, 2, SK.a);
  if (F.sleeve) arm.rect(77, 124 - u, 2, 6, F.h);
  arm.outline(OUT);
  return p.stamp(legs, 0, 0).stamp(body, 0, 0).stamp(arm, 0, 0);
}

// fat 0/1, hair 0 messy / 1 fade, skin 0 spotty / 1 clear, eyes 0 glasses / 1 shades
function head(fat, hair, skin, eyes, jacked) {
  const p = scene(), H1 = '#4a2c22', H2 = '#6b4232';
  p.rect(92, 102, 12, 9, SK.d);                                      // neck
  if (jacked) p.rect(90, 104, 16, 7, SK.d);
  p.rect(84, 84, 21, 19, SK.a).rect(86, 82, 18, 2, SK.a).rect(82, 91, 3, 5, SK.a).rect(81, 93, 2, 3, SK.a); // skull and nose
  if (fat) p.rect(82, 97, 25, 10, SK.a).oval(89, 105, 8, 5, SK.a).rect(86, 108, 13, 1, SK.d).rect(88, 104, 12, 1, SK.d).rect(83, 97, 3, 7, SK.a);
  else p.rect(84, 102, 14, 3, SK.a).rect(83, 100, 3, 5, SK.a).line(97, 104, 103, 98, SK.d);
  p.rect(84, 85, 2, 5, SK.h).rect(82, 91, 1, 2, SK.h).rect(82, 96, 3, 1, SK.d);
  p.rect(85, 100, fat ? 5 : 6, 1, '#8a4038').set(fat ? 90 : 91, fat ? 101 : 99, '#8a4038');              // frown or smirk
  p.rect(97, 92, 4, 6, SK.d).rect(98, 93, 2, 4, SK.a);               // ear
  if (!skin) for (const [x, y] of [[92, 98], [94, 100], [88, 97], [93, 88], [89, 86]]) p.set(x, y, '#d8504f');
  if (!skin) for (let x = 86; x < 98; x += 2) p.set(x, fat ? 103 : 102, '#a87055');                      // stubble
  if (!hair) {
    p.rect(85, 78, 21, 6, H1).rect(99, 80, 9, 18, H1).rect(83, 80, 6, 6, H1).rect(88, 84, 3, 3, H1).rect(103, 96, 5, 5, H1);
    p.rect(88, 75, 3, 4, H1).rect(95, 74, 4, 5, H1).rect(103, 76, 3, 4, H1).rect(107, 83, 2, 4, H1).rect(107, 92, 2, 5, H1).rect(89, 79, 8, 1, H2).rect(101, 82, 5, 1, H2).rect(95, 76, 2, 2, H2);
    p.rect(97, 93, 3, 4, SK.a);
  } else {
    p.rect(84, 77, 20, 7, H1).rect(82, 78, 5, 5, H1).rect(102, 80, 4, 7, H1).rect(100, 84, 5, 4, H1).rect(84, 76, 15, 2, H2).rect(85, 78, 11, 1, H2);
    p.dots(100, 88, 5, 7, '#9a6248').rect(84, 84, 16, 1, SK.d);
  }
  if (!eyes) {
    p.rect(87, 91, 2, 3, '#17121f').rect(86, 88, 5, 1, H1);
    p.frame(84, 89, 8, 7, '#2a2636').rect(92, 91, 6, 1, '#2a2636').set(85, 90, '#ffffff').set(86, 90, '#ffffff');
  } else p.rect(83, 90, 10, 5, '#17121f').rect(93, 91, 6, 1, '#17121f').rect(85, 91, 3, 1, '#8f7bff').rect(84, 92, 2, 1, '#ff6fae');
  return p.outline(OUT);
}

// ---------------------------------------------------------------- desk, chair, items

function desk() {
  const p = scene();
  p.rect(18, 132, 60, 5, '#a8693f').rect(18, 132, 60, 1, '#cf9058').rect(18, 136, 60, 1, '#6d3f28');
  p.rect(20, 137, 5, 39, '#8a5434').rect(20, 137, 1, 39, '#a8693f').rect(68, 137, 4, 39, '#6d3f28').rect(25, 141, 43, 9, '#7a4a2f').rect(42, 144, 8, 2, '#d9a45b');
  return p.outline(OUT);
}
function laptop() {
  const p = scene();
  p.poly([[43, 111], [47, 111], [53, 129], [49, 129]], '#4a4a58').line(47, 111, 53, 129, '#a8f0ff', 2).rect(50, 129, 22, 3, '#9aa0b0').rect(50, 129, 22, 1, '#c9cfdb');
  return p.outline(OUT);
}
const glow = () => { const p = scene(); p.each(54, 100, 32, 31, (x, y) => { const k = Math.hypot(x - 52, (y - 119) * 1.2); return k < 14 ? '#a8f0ff1c' : k < 22 ? '#a8f0ff0e' : null; }); return p; };

function woodChair() {
  const p = scene();
  p.rect(108, 106, 5, 70, '#8a5434').rect(108, 106, 1, 70, '#b07a4a').rect(86, 154, 26, 4, '#a8693f').rect(88, 158, 4, 18, '#6d3f28').rect(92, 167, 16, 2, '#6d3f28');
  return p.outline(OUT);
}
function gamingChair() {
  const p = scene();
  p.poly([[106, 82], [117, 80], [121, 88], [120, 150], [108, 154]], '#26222f').rect(114, 86, 3, 60, '#e8384f').rect(108, 84, 7, 9, '#e8384f').rect(84, 153, 36, 7, '#26222f').rect(84, 157, 36, 2, '#e8384f');
  p.rect(100, 160, 4, 10, '#6d6880').rect(88, 169, 28, 3, '#3a3547').rect(87, 172, 5, 4, '#17121f').rect(100, 172, 5, 4, '#17121f').rect(112, 172, 5, 4, '#17121f').rect(104, 138, 16, 4, '#3a3547');
  return p.outline(OUT);
}

const photo = (x, y, sky, draw) => { const p = scene(); p.rect(x, y, 27, 20, '#d9ac55').rect(x + 2, y + 2, 23, 16, sky).rect(x + 2, y + 13, 23, 5, '#8a8494'); draw(p, x, y); return p.outline(OUT); };
const lambo = (p, x, y, c = '#a6e22e') => p.poly([[x + 3, y + 14], [x + 9, y + 9], [x + 16, y + 9], [x + 23, y + 12], [x + 23, y + 15], [x + 3, y + 15]], c).rect(x + 10, y + 10, 6, 2, '#22303a').rect(x + 6, y + 14, 3, 3, '#17121f').rect(x + 18, y + 14, 3, 3, '#17121f');
const plane = (p, x, y) => p.rect(x + 5, y + 10, 16, 3, '#ffffff').rect(x + 3, y + 11, 3, 2, '#ffffff').poly([[x + 18, y + 10], [x + 22, y + 5], [x + 22, y + 10]], '#ffffff').poly([[x + 10, y + 12], [x + 14, y + 12], [x + 18, y + 16], [x + 15, y + 16]], '#c9d4d9').rect(x + 7, y + 11, 1, 1, '#22405a').rect(x + 10, y + 11, 1, 1, '#22405a').rect(x + 13, y + 11, 1, 1, '#22405a');

const items = {
  leds() {
    const p = scene();
    p.rect(0, 10, W, 2, '#d08bff').rect(0, 10, W, 1, '#ffffff');
    p.each(0, 12, W, 28, (x, y, i, j) => (y < 18 || (y < 26 && (i + j) % 2 === 0) || (i % 2 === 0 && j % 2 === 0) ? '#a24bff44' : null));
    p.rect(26, 138, 42, 1, '#d08bff');
    p.each(26, 139, 42, 37, (x, y, i, j) => ((i + j) % 2 === 0 || y < 150 ? '#a24bff44' : null));
    return p;
  },
  neon() {
    const p = scene();
    p.text('HUSTLE', 77, 28, '#ff4fa044', 2);
    const q = scene().text('HUSTLE', 77, 28, '#ffd6ea', 2); 
    const o = scene().stamp(q, 0, 0).outline('#ff4fa0');
    if (half) o.outline('#ff4fa0').outline('#d9347f'); // the edge would be too thin to read on pale walls
    return p.stamp(o, 0, 0);
  },
  lambo: () => photo(76, 48, '#8fd3e6', lambo),
  jet: () => photo(109, 48, '#f5b36b', plane),
  plaque() { const p = scene(); p.rect(121, 73, 17, 20, '#3a2f38').rect(123, 75, 13, 11, '#f2b632').rect(123, 75, 13, 2, '#ffe08a').text('$', 128, 78, '#8a5a14').rect(125, 88, 9, 2, '#c9973f'); return p.outline(OUT); },
  plant() {
    const p = scene();
    for (const [dx, dy, c] of [[-10, -26, '#2f8f5a'], [-4, -40, '#3aa86a'], [5, -36, '#2f8f5a'], [9, -22, '#3aa86a'], [-9, -12, '#3aa86a'], [2, -24, '#55c484']])
      p.line(131, 156, 131 + dx / 2, 156 + dy / 2, '#1f6a42').oval(131 + dx * 0.8, 156 + dy * 0.85, 4, 6, c).line(131 + dx * 0.8, 152 + dy * 0.85, 131 + dx * 0.8, 160 + dy * 0.85, '#1f6a42');
    p.poly([[122, 156], [141, 156], [138, 175], [125, 175]], '#e9e2d6').rect(121, 154, 21, 3, '#ffffff').rect(135, 158, 3, 16, '#c4bccb');
    return p.outline(OUT);
  },
  monitor() { // turned towards him: the near edge is on the left, the far edge is shorter
    const p = scene();
    p.poly([[22, 100], [25, 98], [25, 124], [22, 121]], '#4a4458').poly([[25, 98], [39, 102], [39, 121], [25, 124]], '#26222f').poly([[27, 101], [37, 104], [37, 118], [27, 121]], '#12303a');
    p.line(28, 117, 30, 113, '#7dff9a').line(30, 113, 33, 115, '#7dff9a').line(33, 115, 36, 107, '#7dff9a').line(28, 103, 32, 104, '#ffffff').line(28, 105, 30, 106, '#5fd0ff');
    p.rect(24, 123, 4, 7, '#6d6880').rect(20, 130, 14, 2, '#6d6880').rect(20, 130, 14, 1, '#9a94b0');
    return p.outline(OUT);
  },
  keyboard() { const p = scene(); p.rect(56, 127, 15, 2, '#26222f'); ['#ff5f7a', '#ffc24a', '#7dff9a', '#5fd0ff', '#b98bff'].forEach((c, i) => p.rect(56 + i * 3, 126, 2, 1, c)); return p.outline(OUT); },
  ringlight() {
    const p = scene();
    p.each(0, 72, 34, 40, (x, y, i, j) => { const q = Math.hypot(x - 11, y - 92); return q > 11 && q < 17 && (i + j) % 2 ? '#fff3c455' : null; });
    const o = scene().rect(10, 104, 2, 66, '#4a4458').line(10, 160, 3, 176, '#4a4458', 2).line(11, 160, 18, 176, '#4a4458', 2).ring(11, 92, 11, 4, '#fff8e0').ring(11, 92, 11, 1, '#ffe08a').rect(9, 88, 5, 9, '#26222f').rect(10, 89, 3, 7, '#5fd0ff').outline(OUT);
    return p.stamp(o, 0, 0);
  },
  plunge() {
    const p = scene();
    p.rect(8, 184, 40, 20, '#8a5434');
    for (let x = 8; x < 48; x += 6) p.rect(x, 184, 1, 20, '#5f3826').rect(x + 1, 184, 1, 20, '#a8693f');
    p.oval(28, 184, 20, 5, '#a8693f').oval(28, 184, 17, 3, '#7fe0f0').rect(18, 182, 6, 3, '#ffffff').rect(30, 183, 7, 3, '#e6fbff').rect(25, 185, 4, 2, '#ffffff').rect(8, 190, 40, 2, '#6d6880').rect(8, 199, 40, 2, '#6d6880');
    return p.outline(OUT);
  },
  cash() {
    const p = scene();
    for (const [x, y] of [[62, 194], [76, 194], [90, 194], [69, 188], [83, 188], [76, 182]]) p.rect(x, y, 13, 5, '#6fbf6a').rect(x, y, 13, 1, '#b9f0a8').rect(x, y + 4, 13, 1, '#3f7f48').rect(x + 5, y, 3, 5, '#fff3c4');
    return p.outline(OUT);
  },
  lion() {
    const p = scene(), g = '#f2b632', d = '#b87a1e', h = '#ffe08a';
    p.rect(108, 198, 32, 7, '#4a4458').rect(108, 198, 32, 1, '#6d6880');
    p.oval(130, 188, 8, 9, g).rect(113, 180, 14, 18, g).rect(110, 194, 9, 4, g).rect(122, 194, 16, 4, g).oval(118, 172, 9, 9, d).oval(116, 173, 6, 6, g).rect(109, 174, 5, 4, h).rect(109, 174, 2, 2, OUT).rect(113, 170, 2, 2, OUT).rect(114, 182, 2, 12, h).rect(136, 184, 3, 10, d).line(138, 188, 141, 178, g, 2).rect(140, 175, 3, 4, d).rect(120, 188, 2, 8, d).rect(116, 163, 3, 3, g);
    return p.outline(OUT);
  },
};
function watch(frame) { return scene().rect(78, 124 - frame, 3, 6, '#ffd84a').rect(78, 126 - frame, 3, 2, '#ffffff'); }
function flies(frame) {
  const p = scene();
  for (const [x, y] of frame ? [[80, 74], [111, 80], [98, 68], [116, 102]] : [[83, 71], [113, 76], [95, 65], [118, 98]]) p.rect(x, y, 2, 2, OUT).set(x - 1, y - 1, '#ffffffaa').set(x + 2, y - 1, '#ffffffaa');
  for (const [x, y] of [[120, 116], [74, 92]]) for (let i = 0; i < 14; i++) p.set(x + Math.round(Math.sin((i + frame * 3) / 2) * 2), y - i, '#9fc24a');
  return p;
}

// ---------------------------------------------------------------- icons (16x16)

const ic = (draw) => { const p = new Px(18, 18); draw(p); return p.outline(OUT); };
const icons = {
  gym: (p) => p.rect(5, 8, 8, 2, '#c9cfdb').rect(3, 4, 3, 10, '#e8384f').rect(12, 4, 3, 10, '#e8384f').rect(1, 6, 2, 6, '#a8283a').rect(15, 6, 2, 6, '#a8283a').rect(3, 4, 1, 10, '#ff7a88').rect(12, 4, 1, 10, '#ff7a88'),
  drop: (p) => p.rect(2, 6, 14, 10, '#c9924f').rect(2, 6, 14, 2, '#e4b67a').rect(12, 8, 4, 8, '#a87038').rect(8, 6, 2, 5, '#fff3c4').poly([[2, 5], [5, 2], [13, 2], [16, 5]], '#e4b67a').rect(4, 12, 4, 2, '#7a4a2a'),
  youtube: (p) => p.line(5, 1, 8, 4, '#c9cfdb').line(13, 1, 10, 4, '#c9cfdb').rect(1, 4, 16, 12, '#7a5fd0').rect(1, 4, 16, 1, '#aaa2ff').rect(3, 6, 12, 8, '#a6e27a').rect(5, 8, 2, 2, OUT).rect(11, 8, 2, 2, OUT).rect(6, 11, 6, 1, OUT).rect(9, 12, 2, 3, '#ff6fae'),
  pod: (p) => p.rect(5, 3, 8, 13, '#f4efe4').rect(1, 3, 16, 5, '#f4efe4').rect(7, 3, 4, 1, OUT).rect(12, 8, 1, 8, '#c4bccb').rect(7, 8, 4, 1, '#e8384f').rect(6, 9, 6, 2, '#e8384f').rect(7, 11, 4, 1, '#e8384f').rect(8, 12, 2, 1, '#e8384f'),
  smma: (p) => p.poly([[3, 7], [13, 2], [13, 14], [3, 10]], '#ffb03a').rect(13, 2, 2, 13, '#e07a1e').rect(5, 11, 3, 5, '#a8528f').rect(1, 7, 3, 4, '#a8528f').rect(16, 7, 1, 3, '#fff3c4'),
  trading: (p) => p.rect(1, 1, 16, 15, '#1f2f44').rect(3, 9, 2, 5, '#e8384f').rect(6, 6, 2, 6, '#5fe08a').rect(9, 7, 2, 5, '#e8384f').rect(12, 3, 2, 7, '#5fe08a').rect(12, 2, 1, 10, '#5fe08a').rect(6, 5, 1, 9, '#5fe08a'),
  aiaa: (p) => p.rect(3, 5, 12, 10, '#b9c4d6').rect(3, 5, 12, 2, '#e4ebf5').rect(5, 8, 3, 3, '#5fd0ff').rect(10, 8, 3, 3, '#5fd0ff').rect(6, 13, 6, 1, '#4a5570').rect(8, 2, 2, 3, '#7f8aa0').rect(8, 1, 2, 2, '#ff6fae').rect(1, 8, 2, 4, '#7f8aa0').rect(15, 8, 2, 4, '#7f8aa0'),
  course: (p) => p.poly([[1, 7], [9, 3], [17, 7], [9, 11]], '#6b5fe0').rect(5, 9, 8, 5, '#4a3fb0').rect(15, 7, 1, 6, '#ffd84a').rect(14, 12, 3, 3, '#ffd84a').rect(6, 6, 5, 1, '#a89fff'),
  saas: (p) => p.rect(1, 3, 16, 12, '#26222f').rect(1, 3, 16, 3, '#6d6880').rect(3, 4, 1, 1, '#ff6b5e').rect(5, 4, 1, 1, '#ffd84a').rect(7, 4, 1, 1, '#5fe08a').rect(3, 8, 5, 1, '#ff8ac0').rect(5, 10, 7, 1, '#5fd0ff').rect(5, 12, 4, 1, '#ffd84a').rect(3, 13, 2, 1, '#ff8ac0'),
  mastermind: (p) => p.rect(2, 12, 14, 3, '#f2b632').poly([[2, 11], [2, 4], [6, 8], [9, 2], [12, 8], [16, 4], [16, 11]], '#ffd84a').rect(2, 12, 14, 1, '#ffe99a').rect(8, 8, 2, 3, '#e8384f').rect(4, 13, 2, 1, '#5fd0ff').rect(12, 13, 2, 1, '#5fd0ff'),
  shower: (p) => p.rect(4, 2, 2, 14, '#b9c4d6').rect(4, 2, 9, 2, '#b9c4d6').rect(9, 4, 6, 3, '#7f8aa0').rect(9, 9, 1, 2, '#5fd0ff').rect(12, 8, 1, 2, '#5fd0ff').rect(14, 10, 1, 2, '#5fd0ff').rect(10, 13, 1, 2, '#5fd0ff').rect(13, 13, 1, 2, '#5fd0ff'),
  skincare: (p) => p.rect(5, 6, 8, 10, '#ffc4d8').rect(5, 6, 2, 10, '#ffe6ee').rect(7, 3, 4, 3, '#f4efe4').rect(5, 1, 6, 2, '#f4efe4').rect(6, 10, 6, 3, '#e0508a'),
  fade: (p) => p.rect(2, 2, 14, 4, '#7f8aa0').rect(3, 6, 2, 3, '#c9cfdb').rect(6, 6, 1, 3, '#c9cfdb').rect(8, 6, 1, 3, '#c9cfdb').rect(10, 6, 1, 3, '#c9cfdb').rect(12, 6, 1, 3, '#c9cfdb').rect(14, 6, 1, 3, '#c9cfdb').rect(4, 11, 10, 5, '#4a2c22').rect(5, 11, 7, 1, '#6b4232'),
  shades: (p) => p.rect(1, 6, 16, 2, '#26222f').rect(2, 7, 6, 5, '#26222f').rect(10, 7, 6, 5, '#26222f').rect(3, 8, 2, 1, '#8f7bff').rect(11, 8, 2, 1, '#8f7bff').rect(4, 10, 2, 1, '#ff6fae').rect(12, 10, 2, 1, '#ff6fae'),
  hoodie: (p) => p.rect(4, 5, 10, 11, '#5b6bd8').rect(1, 6, 3, 9, '#3f4aa6').rect(14, 6, 3, 9, '#3f4aa6').oval(9, 5, 4, 3, '#3f4aa6').oval(9, 5, 2, 2, '#1f2560').rect(6, 11, 6, 3, '#3f4aa6').rect(7, 8, 1, 3, '#ffffff').rect(10, 8, 1, 3, '#ffffff'),
  quarterzip: (p) => p.rect(4, 4, 10, 12, '#31564a').rect(1, 5, 3, 10, '#213d35').rect(14, 5, 3, 10, '#213d35').rect(6, 2, 6, 3, '#47786a').rect(8, 3, 2, 6, '#e9e4da').rect(4, 14, 10, 2, '#213d35'),
  suit: (p) => p.rect(4, 3, 10, 13, '#f6f1ea').rect(1, 4, 3, 11, '#c4bccb').rect(14, 4, 3, 11, '#c4bccb').poly([[6, 3], [12, 3], [9, 10]], '#2a2636').rect(8, 3, 2, 6, '#ff6fae').rect(9, 12, 1, 1, '#d9ac55').rect(11, 7, 2, 1, '#ff6fae'),
  keyboard: (p) => { p.rect(1, 5, 16, 9, '#26222f'); const c = ['#ff5f7a', '#ffc24a', '#7dff9a', '#5fd0ff', '#b98bff']; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) p.rect(2 + i * 3, 6 + r * 3, 2, 2, c[(i + r) % 5]); p.rect(5, 12, 8, 1, '#ffffff'); },
  monitor: (p) => p.rect(1, 2, 16, 11, '#26222f').rect(2, 3, 14, 8, '#12303a').line(3, 9, 7, 6, '#7dff9a').line(7, 6, 10, 8, '#7dff9a').line(10, 8, 14, 4, '#7dff9a').rect(8, 13, 2, 2, '#6d6880').rect(5, 15, 8, 1, '#6d6880'),
  chair: (p) => p.rect(5, 1, 7, 9, '#26222f').rect(7, 1, 3, 9, '#e8384f').rect(4, 10, 10, 3, '#3a3547').rect(8, 13, 2, 2, '#6d6880').rect(4, 15, 10, 1, '#6d6880').rect(3, 7, 2, 4, '#3a3547').rect(12, 7, 2, 4, '#3a3547'),
  ringlight: (p) => p.ring(9, 7, 6, 2, '#fff8e0').rect(8, 13, 2, 3, '#6d6880').rect(5, 16, 8, 1, '#6d6880').rect(8, 5, 3, 5, '#5fd0ff'),
  leds: (p) => { p.ring(9, 9, 7, 3, '#f4efe4'); p.ring(9, 9, 6, 1, '#b98bff'); p.rect(14, 12, 3, 4, '#d08bff'); },
  plant: (p) => p.poly([[5, 11], [13, 11], [12, 16], [6, 16]], '#e9e2d6').oval(5, 6, 2, 3, '#3aa86a').oval(12, 6, 2, 3, '#2f8f5a').oval(9, 4, 2, 3, '#55c484').rect(8, 7, 2, 4, '#1f6a42'),
  watch: (p) => p.rect(6, 1, 6, 16, '#d9ac55').oval(9, 9, 5, 5, '#ffd84a').oval(9, 9, 3, 3, '#3a2f6a').rect(9, 6, 1, 4, '#ffffff').rect(9, 9, 3, 1, '#ffffff').rect(15, 8, 1, 2, '#d9ac55'),
  neon: (p) => p.rect(1, 3, 16, 12, '#2a1f38').rect(4, 5, 2, 8, '#ff8ac6').rect(12, 5, 2, 8, '#ff8ac6').rect(6, 8, 6, 2, '#ff8ac6'),
  lambo: (p) => p.poly([[1, 11], [6, 6], [11, 6], [17, 9], [17, 13], [1, 13]], '#a6e22e').rect(7, 7, 4, 2, '#22303a').oval(4, 13, 2, 2, '#26222f').oval(14, 13, 2, 2, '#26222f').rect(1, 11, 2, 1, '#fff8e0'),
  plaque: (p) => p.rect(2, 1, 14, 15, '#3a2f38').rect(4, 3, 10, 8, '#f2b632').rect(4, 3, 10, 1, '#ffe08a').text('$', 8, 5, '#8a5a14').rect(5, 13, 8, 1, '#c9973f'),
  plunge: (p) => p.rect(2, 7, 14, 9, '#a8693f').rect(5, 7, 1, 9, '#6d3f28').rect(9, 7, 1, 9, '#6d3f28').rect(13, 7, 1, 9, '#6d3f28').rect(1, 5, 16, 3, '#7fe0f0').rect(4, 3, 4, 4, '#ffffff').rect(10, 4, 3, 3, '#e6fbff').rect(2, 12, 14, 1, '#6d6880'),
  cash: (p) => { for (const y of [11, 7, 3]) p.rect(2, y, 14, 4, '#6fbf6a').rect(2, y, 14, 1, '#b9f0a8').rect(2, y + 3, 14, 1, '#3f7f48').rect(7, y, 4, 4, '#fff3c4'); },
  jet: (p) => p.rect(3, 8, 12, 3, '#ffffff').rect(1, 9, 2, 2, '#ffffff').poly([[12, 8], [16, 2], [16, 8]], '#e8384f').poly([[6, 10], [10, 10], [14, 15], [11, 15]], '#c9d4d9').rect(4, 9, 1, 1, '#22405a').rect(7, 9, 1, 1, '#22405a').rect(10, 9, 1, 1, '#22405a'),
  lion: (p) => p.oval(9, 8, 7, 7, '#b87a1e').oval(9, 9, 4, 5, '#f2b632').rect(6, 7, 2, 2, OUT).rect(10, 7, 2, 2, OUT).rect(8, 10, 2, 2, '#7a4a18').rect(7, 13, 4, 1, '#7a4a18').rect(3, 1, 3, 3, '#f2b632').rect(12, 1, 3, 3, '#f2b632'),
  ev_viral: (p) => p.rect(4, 1, 10, 16, '#26222f').rect(5, 3, 8, 11, '#ff6fae').poly([[8, 5], [8, 11], [12, 8]], '#ffffff').rect(8, 15, 2, 1, '#6d6880').rect(14, 2, 3, 3, '#ffd84a'),
  ev_mail: (p) => p.rect(1, 4, 16, 11, '#fff3e0').line(1, 4, 9, 10, '#c4a884').line(17, 4, 9, 10, '#c4a884').rect(7, 8, 5, 4, '#e8384f').rect(8, 12, 3, 1, '#e8384f'),
  ev_deal: (p) => p.rect(1, 2, 16, 11, '#5fd0ff').rect(1, 2, 16, 2, '#b5ecff').poly([[4, 12], [9, 12], [4, 16]], '#5fd0ff').text('$', 7, 5, '#17405a').rect(9, 4, 1, 7, '#17405a'),
  ev_mic: (p) => p.rect(6, 1, 6, 9, '#c9cfdb').rect(6, 1, 2, 9, '#ffffff').rect(6, 4, 6, 1, '#7f8aa0').rect(6, 7, 6, 1, '#7f8aa0').rect(4, 7, 1, 5, '#ff8ac6').rect(13, 7, 1, 5, '#ff8ac6').rect(4, 12, 10, 1, '#ff8ac6').rect(8, 13, 2, 2, '#ff8ac6').rect(5, 15, 8, 1, '#ff8ac6'),
  ev_tick: (p) => p.oval(9, 9, 7, 7, '#3f9f58').rect(1, 7, 16, 4, '#3f9f58').rect(7, 1, 4, 16, '#3f9f58').line(5, 9, 8, 12, '#ffffff', 2).line(8, 12, 12, 6, '#ffffff', 2),
  ev_fan: (p) => p.poly([[9, 1], [11, 6], [17, 7], [12, 11], [14, 17], [9, 13], [4, 17], [6, 11], [1, 7], [7, 6]], '#ffd84a').rect(8, 4, 2, 4, '#fff3c4'),
  settings: (p) => { for (const [x, y] of [[8, 1], [8, 14], [1, 8], [14, 8]]) p.rect(x - 0, y, 3, 3, '#c9cfdb'); for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) p.rect(x, y, 3, 3, '#c9cfdb'); p.oval(9, 9, 5, 5, '#c9cfdb').oval(9, 9, 2, 2, OUT); },
  lifestyle: (p) => p.poly([[1, 8], [9, 1], [17, 8]], '#ff6b5e').rect(3, 8, 12, 8, '#f4efe4').rect(7, 10, 4, 6, '#8a5434').rect(12, 10, 2, 3, '#5fd0ff').rect(4, 10, 2, 3, '#5fd0ff').rect(13, 1, 2, 4, '#c4bccb'),
  hustles: (p) => p.oval(9, 9, 7, 7, '#f2b632').oval(9, 9, 6, 6, '#ffd84a').text('$', 7, 7, '#8a5a14').rect(9, 5, 1, 9, '#8a5a14').rect(5, 4, 3, 1, '#fff3c4'),
  larp: (p) => p.poly([[10, 1], [3, 10], [8, 10], [6, 17], [15, 7], [10, 7], [13, 1]], '#ff8ac6').line(10, 2, 5, 8, '#ffd6ea'),
  lock: (p) => p.rect(3, 8, 12, 8, '#8d86a0').rect(3, 8, 12, 1, '#b9b2c9').frame(5, 3, 8, 6, '#8d86a0').frame(6, 4, 6, 5, '#8d86a0').rect(8, 10, 2, 4, OUT),
  unknown: (p) => p.rect(5, 2, 8, 2, '#6d6880').rect(11, 4, 3, 5, '#6d6880').rect(8, 8, 3, 4, '#6d6880').rect(4, 4, 3, 2, '#6d6880').rect(8, 14, 3, 2, '#6d6880'),
};

// ---------------------------------------------------------------- write everything

fine(() => {
  rooms.forEach((r) => { const p = finish('room', r.name, r()).f; save(`room_${r.name}`, p, S, true); save(`thumb_${r.name}`, p.crop(0, 48, W * 2, 200), 1, true); });
  for (let b = 0; b < 4; b++) for (let f = 0; f < 4; f++) for (const fr of [0, 1]) save(`body_${b}_${f}_${fr}`, finish('body', '', person(b, f, fr), { f, fit: FITS[f], frame: fr }));
  for (const [k, d] of Object.entries({ desk, laptop, chair_1: gamingChair, ...items })) save(`${items[k] ? 'item_' : ''}${k}`, finish('thing', k, d()));
  save('glow', glow());
  for (const fr of [0, 1]) { save(`watch_${fr}`, watch(fr)); save(`flies_${fr}`, flies(fr)); }
});
// these two are all straight edges, so their corners get rounded instead
save('chair_0', finish('thing', 'chair_0', smooth(woodChair())));
for (const b of [0, 2, 3]) for (const h of [0, 1]) for (const s of [0, 1]) for (const e of [0, 1]) save(`head_${b}_${h}_${s}_${e}`, finish('head', '', smooth(head(b === 0, h, s, e, b === 3)), { fat: !b, hair: h, skin: s, shades: e, jacked: b === 3 }));
for (const [k, d] of Object.entries(icons)) save(`icon_${k}`, ic(d), 8);

// the city
const face = head(false, 1, 1, 1, false).crop(80, 74, 28, 32), stuff = downtown.things(face);
save('city_sky', downtown.sky(), S, true);
for (const id of ['city', 'harbour', 'downtown']) save(`thumb_${id}`, downtown.thumb(id), 1, true);
for (const [k, d] of Object.entries(downtown.places)) save(`place_${k}`, d());
for (let o = 0; o < 4; o++) save(`statue_${o}`, downtown.statue(o));
for (let i = 0; i < city.COMPANIES; i++) for (const t of [0, 1]) save(`co_${i}_${t}`, downtown.company(i, t));
for (const [k, d] of Object.entries(stuff)) save(`item_${k}`, d());
for (const fr of [0, 1]) { save(`fireworks_${fr}`, downtown.fireworks(fr)); save(`cars_${fr}`, downtown.cars(fr)); }
['gym', 'drop', 'youtube', 'pod', 'smma', 'trading', 'aiaa', 'course', 'saas', 'circle'].forEach((k, i) => save(`icon_c_${k}`, city.companyIcon(i), 8));
for (const [k, d] of Object.entries(city.icons(face))) save(`icon_${k}`, ic(d), 8);

// country and world
const twoFrames = (name, draw) => { for (const f of [0, 1]) save(`${name}_${f}`, draw(f)); };
const group = (prefix, draws) => { for (const [k, d] of Object.entries(draws)) save(`${prefix}_${k}`, d()); };
save('land', country.land(), S, true); save('space', world.sky(), S, true); save('planet', world.planet());
group('place', country.places); group('place', world.places); group('item', country.things(face)); group('item', world.things(face));
twoFrames('boats', country.boats); twoFrames('lights', world.lights);
for (const id of ['country', 'farmbelt', 'capital']) save(`thumb_${id}`, country.thumb(id), 1, true);
for (const id of ['world', 'seas', 'orbit']) save(`thumb_${id}`, world.thumb(id), 1, true);
['gym', 'drop', 'youtube', 'pod', 'smma', 'trading', 'aiaa', 'course', 'saas', 'circle'].forEach((k, i) => {
  for (const t of [0, 1]) { save(`industry_${i}_${t}`, country.industry(i, t)); save(`empire_${i}_${t}`, world.empire(i, t)); }
  save(`icon_n_${k}`, planet.industryIcon(i), 8); save(`icon_w_${k}`, planet.empireIcon(i), 8);
});
for (const [k, p] of Object.entries(planet.icons(face))) save(`icon_${k}`, p, 8);

// galaxy and universe
save('deepspace', galaxy.sky(), S, true); save('galaxy', galaxy.galaxy()); save('voidspace', universe.sky(), S, true); save('bubble', universe.bubble());
group('place', galaxy.places); group('place', universe.places); group('item', galaxy.things(face)); group('item', universe.things(face));
twoFrames('twinkle', galaxy.twinkle); twoFrames('sparks', universe.sparks);
for (const id of ['galaxy', 'spiral', 'core']) save(`thumb_${id}`, galaxy.thumb(id), 1, true);
for (const id of ['universe', 'edge', 'outside']) save(`thumb_${id}`, universe.thumb(id), 1, true);
['gym', 'drop', 'youtube', 'pod', 'smma', 'trading', 'aiaa', 'course', 'saas', 'circle'].forEach((k, i) => {
  for (const t of [0, 1]) { save(`federation_${i}_${t}`, galaxy.federation(i, t)); save(`reality_${i}_${t}`, universe.reality(i, t)); }
  save(`icon_g_${k}`, cosmos.federationIcon(i), 8); save(`icon_u_${k}`, cosmos.realityIcon(i), 8);
});
for (const [k, p] of Object.entries(cosmos.icons(face))) save(`icon_${k}`, p, 8);

// the moving pieces of things that react to a tap
const home = (id) => fine(() => finish('thing', id, items[id]())).f;
const emptyPhoto = (id) => {
  const [x, sky] = { lambo: [73, '#8fd3e6'], jet: [104, '#f5b36b'] }[id], p = fine(() => photo(x, 48, sky, () => {})).f, full = home(id);
  // the frame and the road markings come from the finished picture
  for (let j = 0; j < H * 2; j++) for (let i = 0; i < W * 2; i++) { const c = full.get(i, j); if (c && (c === '#d8d2dc' || i < x * 2 + 4 || i >= x * 2 + 50 || j < 100 || j >= 132)) p.set(i, j, c); }
  return p;
};
for (const [k, p] of Object.entries(moves({ face, home, photo: emptyPhoto }))) save(`fx_${k}`, p);

// how he looks at every place
const basement = rooms.find((r) => r.name === 'basement');
const dayOne = (f) => [basement(), woodChair(), desk(), person(0, 0, f), head(true, 0, 0, 0), flies(f), laptop()].reduce((p, o) => p.stamp(o, 0, 0), scene()).crop(18, 58, 112, 128);
const looks = portraits({ face: head(false, 1, 1, 1, false).crop(80, 74, 28, 32), room: basement, stool: woodChair, desk, laptop, body: (f) => person(3, 3, f), bigHead: () => head(false, 1, 1, 1, true), dayOne });
for (const [id, draw] of Object.entries(looks)) { for (const f of [0, 1]) save(`look_${id}_${f}`, draw(f), 4, true); save(`mini_${id}`, mini(draw(0), id), 3, true); }

// app icon, adaptive icon, splash, favicon
const hero = () => scene().stamp(person(0, 1, 0), 0, 0).stamp(head(false, 1, 1, 1), 0, 0).crop(74, 70, 40, 40);
const app = new Px(40, 40).bands(0, 0, 40, 40, ['#ff8a5c', '#ff6fae', '#a24bff']);
app.stamp(hero(), 0, 0);
const A = new URL('../assets/', import.meta.url).pathname;
app.save(`${A}icon.png`, 26, true);
const fg = new Px(64, 64).stamp(hero(), 12, 14); fg.save(`${A}android-icon-foreground.png`, 16);
new Px(64, 64).bands(0, 0, 64, 64, ['#ff8a5c', '#ff6fae', '#a24bff']).save(`${A}android-icon-background.png`, 16, true);
const mono = new Px(64, 64); fg.d.forEach((c, i) => { if (c && c !== OUT) mono.d[i] = '#ffffff'; }); mono.save(`${A}android-icon-monochrome.png`, 16);
hero().save(`${A}splash-icon.png`, 16); app.save(`${A}favicon.png`, 2, true);

fs.writeFileSync(new URL('../src/art.ts', import.meta.url), `// Generated by scripts/art.mjs. Do not edit.\nexport const SCENE_W = ${W};\nexport const SCENE_H = ${H};\nexport const ART = {\n${names.map((n) => `  ${n}: require('../assets/art/${n}.png'),`).join('\n')}\n} as const;\nexport type ArtName = keyof typeof ART;\n/** Where each scene sprite sits: x, y, width, height in scene pixels. */\nexport const BOX: Partial<Record<ArtName, readonly [number, number, number, number]>> = {\n${Object.entries(boxes).map(([n, b]) => `  ${n}: [${b.join(', ')}],`).join('\n')}\n};\n`);

// contact sheet for eyeballing changes: node scripts/art.mjs --sheet out.png
const at = process.argv.indexOf('--sheet');
if (at > 0) {
  const sheet = new Px((W + 4) * 4, (H + 4) * 2 + 60).rect(0, 0, (W + 4) * 4, (H + 4) * 2 + 60, '#888888');
  rooms.forEach((r, i) => {
    const b = Math.min(3, Math.floor(i / 1.6)), f = Math.min(3, Math.floor(i / 1.6)), p = r();
    const own = [[], ['leds'], ['leds', 'plant', 'monitor', 'keyboard'], ['plant', 'monitor', 'keyboard'], ['neon', 'lambo', 'plant', 'monitor', 'ringlight'], ['neon', 'lambo', 'plaque', 'plunge', 'monitor', 'ringlight'], Object.keys(items)][i];
    for (const k of ['leds', 'neon', 'lambo', 'jet', 'plaque', 'plant'].filter((k) => own.includes(k))) p.stamp(items[k](), 0, 0);
    p.stamp(i > 2 ? gamingChair() : woodChair(), 0, 0).stamp(person(b, f, 0), 0, 0).stamp(head(b < 1, i > 2 ? 1 : 0, i > 1 ? 1 : 0, i > 3 ? 1 : 0, b === 3), 0, 0).stamp(desk(), 0, 0);
    if (!i) p.stamp(flies(0), 0, 0);
    for (const k of ['monitor', 'ringlight']) if (own.includes(k)) p.stamp(items[k](), 0, 0);
    p.stamp(laptop(), 0, 0);
    for (const k of ['keyboard', 'plunge', 'cash', 'lion']) if (own.includes(k)) p.stamp(items[k](), 0, 0);
    sheet.stamp(p, (i % 4) * (W + 4), Math.floor(i / 4) * (H + 4));
  });
  Object.values(icons).forEach((d, i) => sheet.stamp(ic(d), 4 + (i % 28) * 20, (H + 4) * 2 + 4 + Math.floor(i / 28) * 22));
  sheet.stamp(app, (W + 4) * 3 + 20, H + 20);
  sheet.save(process.argv[at + 1], 3);
}
console.log(`${names.length} sprites`);
