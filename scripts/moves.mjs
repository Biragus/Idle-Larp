// The extra pieces for things that react when you tap them: a car without its photo, a rocket without
// its pad, his face from other sides. How they move is in src/ui/reactions.ts.
import { OUT } from './city.mjs';
import * as country from './country.mjs';
import * as downtown from './downtown.mjs';
import { scene } from './fine.mjs';
import * as galaxy from './galaxy.mjs';
import { Px } from './px.mjs';
import * as universe from './universe.mjs';
import * as world from './world.mjs';

/** Runs fn over every pixel in a new scene; null leaves it empty. */
const map = (o, fn) => { const p = scene(); for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const c = fn(o.get(x, y), x, y); if (c) p.set(x, y, c); } return p; };
const recolour = (o, cols) => map(o, (c) => cols[c] ?? c);
const mirror = (o) => { const p = new Px(o.w, o.h); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) p.set(o.w - 1 - x, y, o.get(x, y)); return p; };

/** His face from the front, grinning, in the same 28x32 as the side view. */
function front() {
  const p = new Px(28, 32), a = '#eeb48e', d = '#c9825f', h1 = '#4a2c22', h2 = '#6b4232';
  p.rect(6, 7, 16, 21, a).rect(8, 28, 12, 2, a).rect(4, 15, 2, 6, d).rect(22, 15, 2, 6, d).rect(20, 10, 2, 17, d).rect(18, 28, 2, 2, d);
  p.rect(5, 3, 18, 6, h1).rect(5, 9, 2, 3, h1).rect(21, 9, 2, 3, h1).rect(7, 2, 13, 2, h2).rect(8, 4, 9, 1, h2).dots(5, 12, 2, 4, '#9a6248').dots(21, 12, 2, 4, '#9a6248').rect(7, 9, 13, 1, d);
  p.rect(5, 15, 18, 1, '#17121f').rect(6, 16, 7, 4, '#17121f').rect(15, 16, 7, 4, '#17121f').rect(7, 16, 3, 1, '#8f7bff').rect(16, 16, 3, 1, '#8f7bff').set(8, 18, '#ff6fae').set(17, 18, '#ff6fae');
  p.rect(13, 18, 2, 4, '#ffd3b0').rect(12, 21, 4, 1, d);
  p.rect(8, 23, 12, 1, '#8a4038').rect(9, 24, 10, 2, '#ffffff').rect(9, 26, 10, 1, '#8a4038').set(7, 22, '#8a4038').set(20, 22, '#8a4038');
  return p.outline(OUT);
}

/** `home(id)` draws one of his room things, `photo(id)` its picture frame with nothing in it. */
export function moves({ face, home, photo }) {
  const out = {}, still = (id, p) => { out[id] = p; };
  // the photos on his wall: what is parked in them, and the empty picture
  for (const id of ['lambo', 'jet']) {
    const full = home(id), empty = photo(id);
    still(`${id}_photo`, empty); still(`${id}_car`, map(full, (c, x, y) => (c && c !== empty.get(x, y) ? c : null)));
  }
  const lion = scene().stamp(home('lion'), 0, 0);
  still('lion_roar', lion.rect(209, 351, 14, 10, OUT).rect(211, 353, 11, 7, '#a8283a').rect(211, 353, 2, 3, '#ffffff').rect(218, 353, 2, 3, '#ffffff').rect(212, 358, 6, 2, '#ff8ac0').rect(213, 358, 2, 2, '#ffffff').rect(225, 338, 7, 1, OUT));
  const crash = recolour(home('monitor'), { '#7dff9a': '#12303a' });
  still('monitor_crash', crash.line(57, 212, 61, 217, '#ff5f7a', 2).line(61, 217, 65, 215, '#ff5f7a', 2).line(65, 215, 71, 235, '#ff5f7a', 2));
  // loose bits, used in several places
  still('bill', scene().rect(144, 366, 12, 7, '#6fbf6a').rect(144, 366, 12, 1, '#b9f0a8').rect(148, 368, 4, 3, '#d6f5c9').outline(OUT));
  still('drop', scene().rect(56, 356, 3, 5, '#7fe0f0').rect(57, 354, 1, 2, '#7fe0f0').rect(56, 357, 1, 2, '#ffffff').outline('#2f8fb0'));
  const star = scene(); for (let k = 0; k < 8; k++) star.rect(144 - k, 200, k * 2 + 1, 1, '#ffffff').rect(144, 200 - k, 1, k * 2 + 1, '#ffffff'); still('star', star.oval(144, 200, 2, 2, '#ffffff'));
  const flash = scene(); for (let y = 0; y < 90; y++) for (let x = 0; x < 90; x++) { const q = Math.hypot(x - 45, y - 45); if (q < 26 || (q < 36 && (x + y) % 2) || (q < 44 && x % 2 && y % 2)) flash.set(x + 100, y + 100, q < 26 ? '#fffbe8ee' : '#fff3c4cc'); } still('flash', flash);
  still('lava', scene().oval(100, 100, 3, 3, '#ff8a3d').oval(100, 100, 1.5, 1.5, '#ffd84a').outline('#8a2a1a'));
  const bolt = scene(); bolt.poly([[106, 100], [114, 100], [109, 112], [115, 112], [102, 132], [106, 117], [100, 117]], '#ffd84a').line(108, 102, 104, 114, '#ffffff', 1).outline(OUT); still('bolt', bolt);
  still('flame', scene().poly([[100, 100], [110, 100], [105, 122]], '#ff8a3d').poly([[102, 100], [108, 100], [105, 113]], '#ffd84a').rect(104, 100, 3, 5, '#ffffff'));
  // his face, looking the other way and then right at you
  for (const [side, f] of [['turn', mirror(face)], ['grin', front()]])
    for (const [id, draw] of [['billboard', downtown.things], ['mount', country.things], ['flag', country.things], ['moon', world.things], ['nebulaface', galaxy.things], ['giantyou', universe.things]]) still(`${id}_${side}`, draw(f)[id]());
  // still halves and moving halves
  for (const [id, draw] of [['wheel', downtown.things], ['monorail', downtown.things], ['cannon', downtown.things], ['train', country.things], ['launchpad', country.things], ['elevator', world.things], ['wormhole', galaxy.things], ['snowglobe', universe.things]])
    for (const part of [1, 2]) if (id !== 'cannon' || part === 1) still(`${id}_${part}`, draw(face)[id](part));
  // the planet has eyes behind those sunglasses
  const lens = [[113, 226], [180, 226]], eyes = scene(), pupils = scene();
  for (const [x, y] of lens) { eyes.oval(x, y, 14, 11, '#ffffff').outline(OUT); pupils.oval(x, y, 5, 6, '#26222f').rect(x - 3, y - 4, 3, 3, '#ffffff'); }
  still('eyes', eyes); still('pupils', pupils);
  // the lamp turned off
  still('lampshade_off', map(galaxy.things(face).lampshade(), (c, x, y) => ({ '#ffd84a': y > 165 ? null : '#5a5078', '#fff3c4': '#6d6488', '#ff9ccc': '#a8587e', '#fff6e6': '#a89ab0', '#e070a8': '#7a3f62' }[c] ?? c)));
  // the watch without its hands
  const w = universe.things(face).timewatch(), [cx, cy] = watchFace(w);
  still('timewatch_blank', map(w, (c, x, y) => (c === OUT && Math.hypot(x - cx, y - cy) < 11 ? '#f4fbff' : c)));
  still('hand_long', scene().rect(cx - 1, cy - 10, 2, 11, OUT)); still('hand_short', scene().rect(cx, cy - 1, 8, 2, OUT));
  // the cat, and the box without it
  const box = universe.things(face).boxcat(), rim = box.bounds()[1] + 17;
  still('boxcat_cat', map(box, (c, x, y) => (y < rim && x > 131 && x < 157 ? c : null))); still('boxcat_box', map(box, (c, x, y) => (y >= rim ? c : null)).rect(130, rim - 1, 28, 1, OUT));
  return out;
}
/** The middle of the pale dial. */
function watchFace(p) {
  let n = 0, sx = 0, sy = 0;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (p.get(x, y) === '#f4fbff') { n++; sx += x; sy += y; }
  return [Math.round(sx / n), Math.round(sy / n)];
}
