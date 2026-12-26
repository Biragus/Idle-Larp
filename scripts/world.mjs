// The World stage, half-size pixels. The planet sits in the middle with clear space all round it:
// sky things above, the sun low on the left, the station low on the right, the car underneath.
import { OUT } from './city.mjs';
import { carved } from './country.mjs';
import { at, BLEED, grow, H, plate, put, scene, W, wide } from './fine.mjs';
import { dist, EMPIRE, worldThings } from './planet.mjs';

const PX = 144, PY = 232, R = 80, RAD = Math.PI / 180;
/** The planet was first drawn 43 pixels wide around (72, 122); these carry a point across. */
const K = R / 43, X = (x) => PX + (x - 72) * K, Y = (y) => PY + (y - 122) * K, back = (x, y) => [72 + (x - PX) / K, 122 + (y - PY) / K];
const inPlanet = (x, y) => Math.hypot(x - PX, y - PY) <= R;
const isLand = (x, y) => { const [a, b] = back(x, y); return [[54, 104, 17, 15, 2], [63, 137, 10, 17, 5], [95, 112, 15, 21, 3], [97, 146, 10, 6, 7], [77, 92, 8, 5, 6]].some((s) => dist(a, b, ...s) < 1); };
const light = (x, y) => Math.hypot(x - PX + 26, y - PY + 30) / R + ((x + y) % 2) * 0.03; // from the upper left
const each = (fn) => { for (let y = PY - R - 4; y <= PY + R + 4; y++) for (let x = PX - R - 4; x <= PX + R + 4; x++) fn(x, y); };

export function sky() {
  const p = wide().bands(-BLEED, 0, W + BLEED * 2, H, ['#120d26', '#1a1236', '#231746', '#1a1236', '#120d26']);
  for (let i = 0; i < 330; i++) { const x = ((i * 67 + i * i * 3) % 368) - BLEED, y = (i * 41 + i * i * 7) % H; p.set(x, y, ['#ffffff', '#b9a8e8', '#8a7ab8', '#ffe9a3'][i % 4]); if (i % 19 === 0) p.set(x + 1, y, '#8a7ab8').set(x - 1, y, '#8a7ab8').set(x, y + 1, '#8a7ab8').set(x, y - 1, '#8a7ab8'); }
  // the moon, still blank
  p.oval(212, 92, 30, 30, '#d8d4e0'); for (let y = 60; y < 124; y++) for (let x = 180; x < 244; x++) if (Math.hypot(x - 212, y - 92) <= 30.3 && Math.hypot(x - 204, y - 84) > 30 + ((x + y) % 2)) p.set(x, y, '#b8b2c6');
  for (const [x, y, r] of [[198, 80, 5], [220, 74, 6], [205, 104, 6], [229, 98, 4], [214, 90, 3], [190, 96, 2], [222, 114, 3]]) p.oval(x, y, r, r, '#aba5ba').oval(x + 1, y + 1, r - 1, r - 1, '#c4bfd0');
  return p;
}
const clouds = () => { const p = scene(), puff = (x, y, w) => { for (const [d, h, c] of [[0, 0, '#ffffffdd'], [4, -1, '#ffffffdd'], [4, 1, '#ffffff99'], [9, -2, '#ffffffbb']]) for (let i = d; i < w - d; i++) if (inPlanet(x + i, y + h)) p.set(x + i, y + h, c); }; puff(74, 226, 26); puff(134, 190, 28); puff(168, 252, 30); puff(98, 290, 26); puff(156, 302, 20); puff(196, 186, 18); puff(110, 172, 16); return p; };
const sea = (a, b, c) => { const p = scene(); each((x, y) => { if (inPlanet(x, y)) { const k = light(x, y); p.set(x, y, k < 0.85 ? a : k < 1.18 ? b : c); } }); return p; };
export function planet() {
  const p = sea('#4fb8ea', '#3a9ad4', '#2b74ac');
  each((x, y) => {
    const d = Math.hypot(x - PX, y - PY), k = light(x, y); if (d > R + 0.3) { if (d < R + 3.4) p.set(x, y, d < R + 1.6 ? '#8fe0ff99' : '#8fe0ff44'); return; }
    if (y < PY - 70 + Math.sin(x / 5) * 2 || y > PY + 72 + Math.sin(x / 7) * 1.6) p.set(x, y, k < 1.1 ? '#f4fbff' : '#c4d8ee');
    else if (isLand(x, y)) { const [a, b] = back(x, y), dry = dist(a, b, 97, 108, 9, 9, 1) < 1, edge = !isLand(x - 1, y) || !isLand(x, y - 1); p.set(x, y, edge ? '#f3dfa8' : dry ? (k < 1.1 ? '#e9c98a' : '#b99a60') : k < 0.85 ? ((x * 7 + y * 13) % 29 ? '#7fcf6e' : '#5fae58') : k < 1.18 ? ((x * 7 + y * 13) % 23 ? '#5fae58' : '#417f48') : '#417f48'); }
  });
  return p.stamp(clouds(), 0, 0);
}
export const lights = (f) => { const p = scene(); for (let i = 0; i < 240; i++) { const x = 66 + ((i * 29 + f * 3) % 156), y = 156 + ((i * 47) % 150); if (inPlanet(x, y) && isLand(x, y) && light(x, y) > 0.75) p.set(x, y, i % 3 ? '#ffe9a3' : '#ffffff'); } return p; };

export const places = {
  seas() {
    const p = scene();
    for (const pts of [[[84, 246], [104, 256], [144, 232], [164, 244]], [[126, 170], [158, 184], [150, 224], [172, 280]]]) for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = pts[k], [c, d] = pts[k + 1], n = Math.max(Math.abs(c - a), Math.abs(d - b)); for (let q = 0; q < n; q += 4) p.rect(a + ((c - a) * q) / n, b + ((d - b) * q) / n, 2, 1, '#ffffff'); }
    const s = scene(); for (const [x, y] of [[X(63), Y(91)], [X(86), Y(87)], [X(75), Y(132)]].map((q) => q.map(Math.round))) s.rect(x - 6, y, 13, 3, '#ffffff').rect(x - 5, y + 3, 11, 1, '#ff6b5e').rect(x - 4, y - 2, 8, 2, '#dfe8f2').rect(x - 3, y - 1, 1, 1, '#22405a').rect(x - 1, y - 1, 1, 1, '#22405a').rect(x + 1, y - 1, 1, 1, '#22405a').rect(x + 1, y - 5, 2, 3, '#ffd84a');
    return p.stamp(s.outline(OUT), 0, 0);
  },
  orbit() {
    const p = scene();
    for (let k = 0; k < 420; k++) { const q = (k / 420) * Math.PI * 2, x = PX + Math.cos(q) * 118, y = PY + Math.sin(q) * 100 - Math.cos(q) * 14; if (k % 5 < 2 && !inPlanet(x, y)) p.set(x, y, '#b98bff'); }
    return p;
  },
  world: plate('#b98bff', '#6d4fb0'),
};

const ANGLES = [36, 60, 118, 138, 158, 202, 222, 242, 300, 322];
/** Towers so tall they stick out of the planet, standing on it. Taller from level 25. */
export function empire(i, tier) {
  const p = scene(), q = (ANGLES[i] - 90) * RAD, len = tier ? 30 : 17, [c, hi] = EMPIRE[i], nx = -Math.sin(q), ny = Math.cos(q);
  const spot = (r, t, col, s = 1) => p.rect(Math.round(PX + Math.cos(q) * r + nx * t), Math.round(PY + Math.sin(q) * r + ny * t), s, s, col);
  for (let r = R - 3; r < R + len; r += 0.5) { const w = r < R + 3 ? 7 : r > R + len * 0.72 ? 3 : 5; for (let t = -w; t <= w; t += 0.5) spot(r, t, r < R + 3 ? '#8a94a8' : t < -w * 0.4 ? hi : c); }
  for (let r = R + 6; r < R + len - 4; r += 4) { spot(r, -1, '#fff3b0', 2); spot(r, 2, (r / 4) % 3 < 1 ? '#3a3350' : '#fff3b0', 2); }
  for (let r = R + len; r < R + len + (tier ? 7 : 4); r++) spot(r, 0, hi);
  return p.outline(OUT);
}

export function things(face) {
  const old = worldThings(face);
  return {
    satellites: () => [[28, 156], [260, 160], [22, 288], [264, 292]].reduce((p, [x, y]) => put(p, old.satellites().crop(12, 82, 19, 9), 1.5, x, y), scene()),
    alienboard: () => at(old.alienboard(), 1.5, 58, 122),
    smile() {
      const p = scene();
      for (let x = 108; x <= 180; x++) { const y = 276 + Math.round(20 * (1 - ((x - 144) / 36) ** 2)); p.rect(x, y, 1, 5, '#ffffff').rect(x, y + 4, 1, 1, '#c4e4f4').rect(x, y + 5, 1, 1, '#2b74ac').rect(x, y - 1, 1, 1, '#2b74ac'); }
      return p.rect(104, 272, 5, 7, '#ffffff').rect(180, 272, 5, 7, '#ffffff');
    },
    aurora() {
      const p = scene();
      for (let x = 86; x < 204; x++) { const y = PY - Math.sqrt(Math.max(0, (R + 7) ** 2 - (x - PX) ** 2)) + Math.sin(x / 8) * 3 + Math.sin(x / 3) * 1.2, n = 19 + Math.round(Math.sin(x / 5) * 4); for (let j = 0; j < n; j++) if ((x + j) % 2 || j < 6) p.set(x, y - j + 5, j < 6 ? '#8df07caa' : j < 13 ? '#5fd0ff88' : '#ff8ac688'); }
      return p;
    },
    pinksea() {
      const p = scene(), s = sea('#ff9ccc', '#f078b0', '#b8528a');
      each((x, y) => { if (inPlanet(x, y) && !isLand(x, y) && y > PY - 67 && y < PY + 70) p.set(x, y, s.get(x, y)); });
      return p.stamp(clouds(), 0, 0);
    },
    orbitlambo: () => at(old.orbitlambo(), 1.5, 148, 361),
    station: () => at(old.station(), 1.5, 232, 362),
    goldyou: () => at(old.goldyou(), 1.5, 116, 164),
    comet: () => at(old.comet(), 1.5, 98, 48),
    ring() {
      const p = scene(), cols = ['#ffe08a', '#fff3c4', '#ffffff', '#ffffff', '#fff3c4', '#ffe08a'];
      for (let y = 200; y < 290; y++) for (let x = 0; x < W; x++) { const k = Math.hypot((x - PX) / 120, (y - PY - 10) / 27); if (k <= 1 && k > 0.83 && !(y < PY + 10 && inPlanet(x, y))) p.set(x, y, cols[Math.min(5, Math.floor(((1 - k) / 0.17) * 6))]); }
      return p.outline('#8a6224');
    },
    elevator(part) {
      const p = scene();
      if (part !== 2) p.rect(141, 0, 1, 152, '#d8dde8').rect(147, 0, 1, 152, '#aab2c4'); if (part !== 2) for (let y = 2; y < 152; y += 6) p.line(142, y, 146, y + 5, '#8a94a8').rect(142, y, 5, 1, '#8a94a8');
      if (part !== 2) p.rect(134, 148, 21, 6, '#eef2f8').rect(134, 152, 21, 2, '#aab2c4');
      if (part === 1) return p.outline(OUT);
      p.rect(136, 78, 17, 20, '#ff6fae').rect(136, 78, 17, 2, '#ffc0de').rect(150, 80, 3, 18, '#d9508e').rect(139, 83, 5, 8, '#5fd0ff').rect(145, 83, 5, 8, '#5fd0ff').rect(139, 83, 5, 2, '#c4f0ff').rect(145, 83, 5, 2, '#c4f0ff').rect(142, 74, 5, 4, '#6d6880');
      return p.outline(OUT);
    },
    planetshades() {
      const p = scene(), P = (pts, c) => p.poly(pts.map(([a, b]) => [X(a), Y(b) - 4]), c);
      p.rect(X(38), Y(106) - 4, 126, 7, '#26222f');
      P([[43, 107], [68, 107], [66, 118], [64, 123], [59, 126], [49, 126], [45, 123], [43, 118]], '#26222f'); P([[76, 107], [102, 107], [102, 118], [99, 123], [95, 126], [85, 126], [80, 123], [78, 118]], '#26222f');
      P([[46, 110], [56, 110], [48, 120]], '#8f7bff'); P([[59, 110], [62, 110], [52, 122], [50, 121]], '#6f5fd8'); P([[80, 110], [90, 110], [82, 120]], '#8f7bff'); P([[93, 110], [96, 110], [86, 122], [84, 121]], '#6f5fd8');
      p.rect(X(53), Y(122) - 4, 14, 1, '#ff6fae').rect(X(88), Y(122) - 4, 14, 1, '#ff6fae').rect(X(39), Y(106) - 3, 122, 1, '#5a5078');
      return p.outline(OUT);
    },
    goldenhour() { // the whole sun, parked where it flatters him
      const p = scene(), x0 = 44, y0 = 342;
      for (let k = 0; k < 24; k++) { const q = k * 15 * RAD; for (let r = 33; r < (k % 2 ? 37 : 42); r++) p.rect(x0 + Math.cos(q) * r, y0 + Math.sin(q) * r, 2, 2, '#ffb35c'); }
      for (let y = y0 - 56; y < y0 + 56; y++) for (let x = 0; x < 110; x++) { const k = Math.hypot(x - x0, y - y0); if (k < 29) p.set(x, y, k < 20 + ((x + y) % 2) ? '#fff3c4' : k < 25 ? '#ffd84a' : '#ffb35c'); else if (k < 48 && (x + y) % 2 && !p.get(x, y)) p.set(x, y, k < 42 ? '#ffb35c66' : '#ffb35c33'); }
      return p;
    },
    moon() {
      const p = scene(), m = grow(carved(face));
      p.oval(212, 92, 34, 34, '#e9e4f0'); for (let y = 56; y < 128; y++) for (let x = 176; x < 248; x++) if (p.get(x, y) && Math.hypot(x - 203, y - 83) > 34 + ((x + y) % 2)) p.set(x, y, '#c4bdd2');
      for (const [x, y, r] of [[186, 82, 3], [189, 104, 2], [237, 104, 3], [240, 86, 2]]) p.oval(x, y, r, r, '#b8b2c6').oval(x + 1, y + 1, r - 1, r - 1, '#d0cadb');
      for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) if (m.get(i, j) && Math.hypot(190 + i - 212, 68 + j - 92) < 33.6) p.set(190 + i, 68 + j, m.get(i, j));
      return p.outline(OUT);
    },
  };
}

export const thumb = (id) => { const p = sky().stamp(planet(), 0, 0); if (id !== 'world') p.stamp(places.seas(), 0, 0); if (id === 'orbit') p.stamp(places.orbit(), 0, 0).stamp(empire(0, 1), 0, 0).stamp(empire(8, 1), 0, 0); return p.crop(0, 134, W, 200); };
