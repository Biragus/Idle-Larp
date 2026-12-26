// The Galaxy stage, half-size pixels. The galaxy in the middle, federations round it, sky things in rows above.
import { GOLD, OUT } from './city.mjs';
import { badge, BLUE, galaxyThings, mix, PINK, shades, sparkle, swirl } from './cosmos.mjs';
import { at, BLEED, double, grow, H, plate, put, scene, W, wide } from './fine.mjs';
import { EMPIRE } from './planet.mjs';
import { Px } from './px.mjs';

const GX = 144, GY = 238, RAD = Math.PI / 180, INK = '#2a1f3d';

export function sky() {
  const L = -BLEED, p = wide().bands(L, 0, W + BLEED * 2, H, ['#140c2c', '#1c1040', '#28154e', '#1c1040', '#140c2c']);
  for (let y = 0; y < H; y++) for (let x = L; x < W + BLEED; x++) { const k = Math.sin(x / 34 + y / 58) + Math.sin(y / 26 - x / 62) + Math.sin((x + y) / 46); if (k > 1.7 && (x + y) % 2) p.set(x, y, '#3a1f66'); }
  for (let i = 0; i < 480; i++) p.set(((i * 61 + i * i * 3) % 368) + L, (i * 43 + i * i * 5) % H, ['#ffffff', '#c9b6ff', '#8a7ab8', '#ffe9a3', '#9fd8ff'][i % 5]);
  for (const [x, y] of [[30, 180], [262, 208], [-14, 90], [300, 300], [80, 352], [180, 356], [-20, 330], [306, 120]]) sparkle(p, x, y, '#a890e0', 3);
  return p;
}
export const galaxy = () => swirl(scene(), GX, GY, 86, 52, -0.28, PINK);
export function twinkle(f) {
  const p = scene();
  for (let i = 0; i < 90; i++) { const q = i * 2.4, r = 16 + ((i * 17) % 64), x = Math.round(GX + Math.cos(q) * r), y = Math.round(GY + Math.sin(q) * r * 0.6 - Math.cos(q) * r * 0.28); if (i % 2 === f) (i % 5 ? p.set(x, y, '#ffffff') : sparkle(p, x, y, '#ffd6ea')); }
  return p;
}

const villa = (p, x, y, c) => { p.rect(x, y - 6, 11, 6, '#fff6e6').rect(x + 8, y - 6, 3, 6, '#dccfb4'); for (let j = 0; j < 4; j++) p.rect(x - 1 + j, y - 7 - j, 13 - j * 2, 1, c); return p.rect(x + 2, y - 4, 2, 2, '#5fb7e0').rect(x + 6, y - 4, 2, 4, '#7a4a35'); };
export const places = {
  spiral() { // villas along the arms, behind a gate
    const p = scene();
    for (const [x, y, c] of [[84, 244, '#ff9ccc'], [104, 270, '#7fe8e0'], [140, 280, '#ffd84a'], [182, 262, '#ff9ccc'], [204, 228, '#7fe8e0'], [178, 206, '#ffd84a'], [106, 214, '#c79bff'], [140, 202, '#8df07c']]) villa(p, x, y, c);
    p.rect(66, 226, 3, 18, GOLD.a).rect(84, 226, 3, 18, GOLD.a).rect(66, 224, 21, 3, GOLD.h).oval(67, 222, 2, 2, GOLD.h).oval(85, 222, 2, 2, GOLD.h); for (let x = 71; x < 84; x += 3) p.rect(x, 229, 1, 15, GOLD.d); p.rect(69, 235, 15, 1, GOLD.d);
    return p.outline(OUT);
  },
  core() {
    const p = scene();
    for (let k = 0; k < 24; k++) { const q = k * 15 * RAD, n = k % 2 ? 22 : 32; for (let r = 14; r < n; r++) if (r % 2 || r < 20) p.set(GX + Math.cos(q) * r, GY + Math.sin(q) * r * 0.75, '#ffe08a'); }
    return p.oval(GX, GY, 16, 12, '#ffb35c').oval(GX, GY, 15, 11, '#ffd84a').oval(GX, GY, 11, 8, '#fff3c4').oval(GX, GY, 6, 4, '#ffffff');
  },
  galaxy: plate('#ff9ccc', '#a84f88'),
};

const ORBIT = [34, 58, 83, 107, 131, 229, 253, 277, 302, 326];
/** Business badges, smoothed up to this pixel size. */
export const bigBadge = (i, c) => double(badge(new Px(5, 5), i, 0, 0, c));
/** A federation is a planet with its badge. From level 25 it is bigger and has a ring. */
export function federation(i, tier) {
  const p = scene(), q = (ORBIT[i] - 90) * RAD, x = Math.round(GX + Math.cos(q) * 101), y = Math.round(GY + Math.sin(q) * 92), [c, hi] = EMPIRE[i], r = tier ? 14 : 10;
  p.oval(x, y, r, r, c); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (p.get(x + a, y + b)) { const k = Math.hypot(a + r * 0.35, b + r * 0.4) / r + ((a + b) & 1) * 0.05; p.set(x + a, y + b, k < 0.42 ? hi : k < 0.98 ? c : mix(c, 0.7)); }
  p.stamp(bigBadge(i, INK), x - 5, y - 5);
  const front = (a) => Math.sin(a) > -0.12 || Math.abs(Math.cos(a) * (r + 9)) > r;
  if (tier) for (const [d, col] of [[9, hi], [7, mix(hi, 0.8)]]) for (let k = 0; k < 260; k++) { const a = k * 1.4 * RAD; if (front(a)) p.set(x + Math.cos(a) * (r + d), y + 6 + Math.sin(a) * (d - 3) - Math.cos(a) * 4, col); }
  return p.outline(OUT);
}

export function things(face) {
  const old = galaxyThings(face);
  return {
    starname: () => at(old.starname(), 1.5, 88, 64),
    spaceyacht: () => at(old.spaceyacht(), 1.5, 218, 86),
    beltbuckle() {
      const p = scene();
      for (let k = 0; k < 130; k++) { const a = (12 + k * 1.2) * RAD, r = (k * 7) % 3; p.oval(GX + Math.cos(a) * 124, GY + 6 + Math.sin(a) * 78 + ((k * 5) % 4), 1 + r * 0.7, 1 + r * 0.5, ['#a98a6a', '#8a6c50', '#c9a884'][k % 3]); }
      p.rect(126, 308, 37, 28, GOLD.a).rect(126, 308, 37, 3, GOLD.h).rect(126, 333, 37, 3, GOLD.d).rect(160, 311, 3, 22, GOLD.d).rect(132, 314, 25, 16, '#4a3426').rect(132, 314, 25, 1, '#2e1f16').text('$', 140, 317, GOLD.h, 2);
      return p.outline(OUT);
    },
    alienfans: () => at(old.alienfans(), 1.5, 46, 368),
    lampshade: () => at(old.lampshade(), 1.5, 220, 146),
    pluto: () => at(old.pluto(), 1.5, 48, 128),
    supernova() {
      const p = scene(), x0 = 100, y0 = 106;
      for (let k = 0; k < 32; k++) { const a = k * 11.25 * RAD, n = [28, 15, 21, 15][k % 4], c = ['#ff8ac6', '#ffd84a', '#7fe8e0', '#ffd84a'][k % 4]; p.line(x0, y0, x0 + Math.cos(a) * n, y0 + Math.sin(a) * n, c); if (k % 4 === 0) p.oval(x0 + Math.cos(a) * (n + 2), y0 + Math.sin(a) * (n + 2), 1, 1, '#ffffff'); }
      return p.oval(x0, y0, 10, 10, '#ffb35c').oval(x0, y0, 9, 9, '#ffd84a').oval(x0, y0, 6, 6, '#ffffff');
    },
    starlogo() { const p = at(old.starlogo(), 1.5, 154, 134, '#2c7a4a'); return p; },
    wormhole(part) {
      const p = scene(), x0 = 236, y0 = 340;
      if (part !== 1) for (let y = y0 - 22; y <= y0 + 22; y++) for (let x = x0 - 20; x <= x0 + 20; x++) { const dx = x - x0, dy = (y - y0) * 0.9, r = Math.hypot(dx, dy); if (r > 19) continue; const k = Math.sin(Math.atan2(dy, dx) * 2 + r * 0.55); p.set(x, y, r < 3.5 ? '#ffffff' : k > 0.45 ? '#7fe8e0' : k > 0 ? '#5fa8e8' : k > -0.5 ? '#5b6bd8' : '#3a2a80'); }
      p.outline('#c79bff').outline('#8a5fd0');
      if (part === 2) return p;
      return p.rect(210, 363, 52, 5, '#8a94a8').rect(210, 363, 52, 1, '#d8dde8').rect(214, 368, 6, 2, '#5a6478').rect(252, 368, 6, 2, '#5a6478');
    },
    ufos: () => at(old.ufos(), 1.5, 98, 368),
    infinitypool: () => at(old.infinitypool(), 1.5, GX, GY + 15),
    galaxychain() {
      const p = scene();
      for (const [x0, x1, y1] of [[14, 62, 226], [274, 226, 214]]) for (let y = 0, k = 0; y < y1; y += 5, k++) { const x = Math.round(x0 + ((x1 - x0) * (y / y1) ** 2)); if (k % 2) p.rect(x, y, 2, 6, GOLD.d).set(x, y + 1, GOLD.h); else p.oval(x, y + 3, 3, 3, GOLD.a).oval(x, y + 3, 1, 1, null).set(x - 2, y + 1, GOLD.h).set(x - 1, y + 1, GOLD.h).set(x + 2, y + 5, GOLD.d); }
      return p.outline('#5a3a10');
    },
    nebulaface() {
      const f = shades(grow(face), ['#ffe3f4', '#ffb0dc', '#e070c8', '#8f4fc0', '#4a2c88']), p = scene();
      for (let y = 0; y < 100; y++) for (let x = 90; x < 210; x++) { const k = Math.hypot((x - 154) / 40, (y - 42) / 40) + Math.sin(x / 5) * 0.05 + Math.sin(y / 4) * 0.05; if (k < 1 && ((x + y) % 2 || k < 0.76)) p.set(x, y, k < 0.8 ? '#8f4fc0' : k < 0.9 ? '#6a3fac' : '#5a3a9c'); }
      p.stamp(f, 132, 16); for (const [x, y] of [[126, 34], [172, 18], [146, 26], [170, 60], [136, 68]]) sparkle(p, x, y, '#ffffff', 2);
      return p;
    },
    andromeda() { const p = swirl(scene(), 146, 164, 35, 17, 0.35, BLUE, 3.6); for (let k = 0; k < 14; k++) sparkle(p, 130 + ((k * 7) % 36), 178 + ((k * 5) % 14), '#ffd84a'); return p; },
  };
}
export const thumb = (id) => { const p = sky().stamp(galaxy(), 0, 0); if (id !== 'galaxy') p.stamp(places.spiral(), 0, 0); if (id === 'core') p.stamp(places.core(), 0, 0); return p.stamp(twinkle(0), 0, 0).crop(0, 138, W, 200); };
