// What his things do when you tap them. To add one, give an item id a row here; pieces that are not
// in the finished picture are drawn in scripts/moves.mjs. Positions are in scene units (144x208).
import type { ArtName } from '../art';
import type { Sfx } from '../audio';

/** [moment from 0 to 1, value]. Two moments 0.001 apart make a jump. */
export type Keys = [number, number][];
export type Box = [x: number, y: number, w: number, h: number];
export type Part = {
  art: ArtName;
  /** Centre it here instead of where it was drawn */
  at?: [number, number];
  /** Only visible inside this box */
  clip?: Box;
  x?: Keys; y?: Keys; turn?: Keys; size?: Keys; wide?: Keys; tall?: Keys; fade?: Keys;
  /** What it turns and grows around, as fractions of its size; the middle if left out */
  pivot?: [number, number];
};
export type Reaction = {
  ms: number;
  sfx: Sfx;
  /** One is picked each time */
  say?: string[];
  /** Where to tap, when the picture's own box is too big */
  hit?: Box[];
  /** Back to front. They stand in for the picture while they play. */
  parts: Part[];
};

const during = (a: number, b: number): Keys => [[0, a > 0 ? 0 : 1], ...(a > 0 ? [[a, 0], [a + 0.001, 1]] as Keys : []), ...(b < 1 ? [[b, 1], [b + 0.001, 0], [1, 0]] as Keys : [[1, 1]] as Keys)];
const pop = (a: number, b: number): Keys => [[0, 0], [a, 0], [a + 0.05, 1], [b - 0.05, 1], [b, 0], ...(b < 1 ? [[1, 0]] as Keys : [])];
/** Goes out of view one way and comes back from the other side. */
const away = (out: number, back: number): Keys => [[0, 0], [0.42, out], [0.421, back], [0.55, back], [1, 0]];
const shake = (n: number, by: number, until = 1): Keys => [...Array(n + 1)].map((_, i) => [(i / n) * until, i === 0 || i === n ? 0 : i % 2 ? by : -by] as [number, number]).concat(until < 1 ? [[1, 0]] : []);

/** Looks the other way, looks back, then grins at you. */
const face = (id: 'billboard' | 'mount' | 'flag' | 'moon' | 'nebulaface' | 'giantyou', gleam: [number, number], say: string[]): Reaction => ({
  ms: 2600, sfx: 'twinkle', say, parts: [
    { art: `fx_${id}_turn`, fade: during(0, 0.28) }, { art: `item_${id}`, fade: during(0.28, 0.46) }, { art: `fx_${id}_grin`, fade: during(0.46, 1) },
    { art: 'fx_star', at: gleam, fade: pop(0.52, 0.8), size: [[0, 0], [0.52, 0], [0.62, 1.2], [0.8, 0], [1, 0]], turn: [[0, 0], [0.52, 0], [0.8, 90], [1, 90]] },
  ],
});
/** Small things thrown up from one spot, falling again. */
const throwUp = (art: ArtName, at: [number, number], spots: [dx: number, up: number, start: number][], fall = 0.4): Part[] => spots.map(([dx, up, at0]) => [dx, up, Math.max(at0, 0.01)]).map(([dx, up, s]) => ({
  art, at, x: [[0, 0], [s, 0], [1, dx]], y: [[0, 0], [s, 0], [s + (1 - s) * 0.45, -up], [1, -up * (1 - fall * 2)]], turn: [[0, 0], [s, 0], [1, dx * 8]], fade: pop(s, 1),
}));

export const REACTIONS: Record<string, Reaction> = {
  // ---------------------------------------------------------------- home
  lambo: { ms: 2600, sfx: 'vroom', say: ["Hey! That's MY car!", 'Not even my photo'], parts: [{ art: 'fx_lambo_photo' }, { art: 'fx_lambo_car', clip: [73, 50, 23, 16], x: away(-25, 25) }] },
  jet: { ms: 2800, sfx: 'whoosh', say: ['So it does fly', 'Rented by the minute'], parts: [{ art: 'fx_jet_photo' }, { art: 'fx_jet_car', clip: [106, 50, 23, 16], x: away(-26, 25), y: [[0, 0], [0.12, 0], [0.42, -12], [0.421, -10], [0.55, -10], [1, 0]], turn: [[0, 0], [0.12, 0], [0.3, 14], [0.42, 14], [0.421, -10], [0.8, -6], [1, 0]] }] },
  neon: { ms: 1400, sfx: 'snap', parts: [{ art: 'item_neon', fade: [[0, 1], [0.05, 0.1], [0.2, 0.1], [0.24, 1], [0.32, 1], [0.35, 0.1], [0.5, 0.1], [0.53, 1], [0.6, 0.2], [0.7, 1], [1, 1]] }] },
  monitor: { ms: 2200, sfx: 'boing', say: ['Buy the dip', 'It is a learning experience'], parts: [{ art: 'fx_monitor_crash', x: shake(10, 0.7, 0.4) }] },
  ringlight: { ms: 900, sfx: 'snap', say: ['Content!'], hit: [[4, 75, 28, 32]], parts: [{ art: 'item_ringlight' }, { art: 'fx_flash', at: [15, 92], size: [[0, 0.6], [0.3, 2], [1, 2.4]], fade: [[0, 0], [0.08, 1], [0.3, 0.9], [1, 0]] }] },
  plant: { ms: 1500, sfx: 'boing', say: ['100% plastic'], parts: [{ art: 'item_plant', pivot: [0.5, 1], turn: [[0, 0], [0.15, 11], [0.35, -9], [0.55, 6], [0.75, -3], [1, 0]] }] },
  plunge: { ms: 1500, sfx: 'whoosh', say: ['Brrrr!', 'Day 1 of 1'], parts: [{ art: 'item_plunge', x: shake(8, 0.6, 0.5) }, ...throwUp('fx_drop', [28, 182], [[-16, 22, 0], [-9, 32, 0.04], [-3, 26, 0.1], [4, 36, 0], [10, 28, 0.06], [17, 20, 0.02]], 0.9)] },
  cash: { ms: 1700, sfx: 'buy', say: ['For video use only'], parts: [{ art: 'item_cash' }, ...throwUp('fx_bill', [82, 182], [[-26, 40, 0], [-14, 58, 0.06], [-3, 48, 0.12], [9, 62, 0.03], [20, 46, 0.09], [30, 34, 0]])] },
  lion: { ms: 1300, sfx: 'roar', say: ['ROAR!'], parts: [{ art: 'fx_lion_roar', pivot: [0.5, 1], x: shake(12, 0.8, 0.8), size: [[0, 1], [0.15, 1.1], [0.75, 1.1], [1, 1]] }] },
  // ---------------------------------------------------------------- city
  blimp: { ms: 5000, sfx: 'whoosh', say: ['Look up!'], parts: [{ art: 'item_blimp', x: away(-105, 135), y: [[0, 0], [0.42, -8], [0.421, 6], [1, 0]] }] },
  bigjet: { ms: 3400, sfx: 'whoosh', say: ['It actually flies!'], parts: [{ art: 'item_bigjet', x: away(-140, 95), y: [[0, 0], [0.42, -14], [0.421, -4], [1, 0]], turn: [[0, 0], [0.1, 8], [0.42, 8], [0.421, 0], [1, 0]] }] },
  wheel: { ms: 3200, sfx: 'twinkle', say: ['Weeee!'], parts: [{ art: 'fx_wheel_1' }, { art: 'fx_wheel_2', turn: [[0, 0], [1, 720]] }] },
  biceps: { ms: 1500, sfx: 'boing', say: ['All natural', 'Never skip tower day'], parts: [{ art: 'item_biceps', pivot: [0.5, 1], wide: [[0, 1], [0.2, 1.5], [0.4, 1], [0.6, 1.5], [0.8, 1.5], [1, 1]], tall: [[0, 1], [0.2, 0.94], [0.4, 1], [0.6, 0.94], [0.8, 0.94], [1, 1]] }] },
  monorail: { ms: 3400, sfx: 'whoosh', hit: [[-20, 115, 184, 12]], parts: [{ art: 'fx_monorail_1' }, { art: 'fx_monorail_2', x: away(-85, 165) }] },
  taxis: { ms: 3400, sfx: 'vroom', say: ['Taxi!', 'Surge pricing'], parts: [{ art: 'item_taxis', x: away(-155, 170) }] },
  cannon: { ms: 1900, sfx: 'boom', say: ['Tax deductible!'], hit: [[78, 130, 15, 46]], parts: [
    ...throwUp('fx_bill', [88, 162], [[-34, 78, 0], [-22, 96, 0.05], [-9, 88, 0.1], [4, 106, 0], [16, 92, 0.07], [28, 100, 0.03], [40, 76, 0.1]], 0.3),
    { art: 'fx_cannon_1', pivot: [0.5, 1], y: [[0, 0], [0.05, 3], [0.2, 0], [1, 0]], size: [[0, 1], [0.04, 1.25], [0.2, 1], [1, 1]] },
  ] },
  billboard: face('billboard', [105, 170], ['Call me', 'Looking good, city']),
  yacht: { ms: 4600, sfx: 'whoosh', say: ['Back by lunch'], parts: [{ art: 'item_yacht', x: away(115, -115), y: shake(10, 0.7) }] },
  // ---------------------------------------------------------------- country
  mount: face('mount', [71, 67], ['Hi. I rock.', 'Solid jawline']),
  flag: face('flag', [102, 48], ['Salute!']),
  volcano: { ms: 2400, sfx: 'boom', say: ['VIPs only!'], parts: [
    { art: 'item_volcano', pivot: [0.5, 1], x: shake(16, 0.8, 0.7) },
    ...throwUp('fx_lava', [33, 60], [[-26, 26, 0.05], [-16, 38, 0.1], [-7, 30, 0.16], [3, 42, 0.06], [12, 34, 0.12], [22, 40, 0.05], [30, 24, 0.14]], 0.9),
  ] },
  launchpad: { ms: 5200, sfx: 'boom', say: ['To the moon!', 'It is reusable'], parts: [
    { art: 'fx_launchpad_1' },
    { art: 'fx_flame', at: [114, 85], fade: [[0, 0], [0.03, 1], [0.97, 1], [1, 0]], tall: shake(40, 0.25).map(([t, v]) => [t, 1 + v]), y: [[0, 0], [0.12, 0], [0.45, -105], [0.55, -105], [0.97, 0], [1, 0]] },
    { art: 'fx_launchpad_2', y: [[0, 0], [0.12, 0], [0.45, -105], [0.55, -105], [0.97, 0], [1, 0]] },
  ] },
  train: { ms: 3200, sfx: 'whoosh', hit: [[13, 114, 118, 14]], parts: [{ art: 'fx_train_1' }, { art: 'fx_train_2', clip: [13, 110, 118, 20], x: away(-100, 95) }] },
  money: { ms: 4400, sfx: 'whoosh', say: ['Not legal tender'], parts: [{ art: 'item_money', x: away(135, -105), y: [[0, 0], [0.2, -4], [0.42, 2], [0.421, 2], [0.8, -3], [1, 0]] }] },
  weather: { ms: 1500, sfx: 'boom', say: ['Sorry, neighbours'], parts: [
    { art: 'item_weather', x: shake(10, 0.7, 0.6) }, { art: 'fx_bolt', at: [121, 197], fade: [[0, 1], [0.12, 1], [0.13, 0], [0.4, 0], [0.41, 1], [0.6, 1], [0.61, 0], [1, 0]] }, { art: 'fx_bolt', at: [130, 196], fade: [[0, 0], [0.18, 0], [0.19, 1], [0.35, 1], [0.36, 0], [1, 0]] },
  ] },
  interns: { ms: 1800, sfx: 'boing', say: ['YES BOSS!', 'Paid in exposure'], parts: [{ art: 'item_interns', y: [[0, 0], [0.12, -6], [0.25, 0], [0.37, -6], [0.5, 0], [0.62, -6], [0.75, 0], [1, 0]] }] },
  // ---------------------------------------------------------------- world
  moon: face('moon', [108, 56], ['Full moon, full send']),
  comet: { ms: 3200, sfx: 'whoosh', say: ['Follow me'], parts: [{ art: 'item_comet', x: away(-95, 150), y: [[0, 0], [0.42, 26], [0.421, -40], [0.55, -40], [1, 0]] }] },
  orbitlambo: { ms: 3400, sfx: 'vroom', say: ['0 to 28,000 km/h'], parts: [{ art: 'item_orbitlambo', x: away(-115, 115), y: [[0, 0], [0.42, -10], [0.421, -10], [1, 0]], turn: [[0, 0], [0.1, 8], [0.42, 8], [0.421, -8], [1, 0]] }] },
  station: { ms: 2600, sfx: 'whoosh', say: ['Dizzy penthouse'], parts: [{ art: 'item_station', turn: [[0, 0], [1, 720]] }] },
  planetshades: { ms: 3200, sfx: 'boing', say: ['Do I know you?'], parts: [
    { art: 'fx_eyes' }, { art: 'fx_pupils', x: [[0, 0], [0.22, 0], [0.32, -3.5], [0.45, -3.5], [0.55, 3.5], [0.68, 3.5], [0.76, 0], [1, 0]] },
    { art: 'item_planetshades', y: [[0, 0], [0.18, -19], [0.8, -19], [0.92, 1], [1, 0]], turn: [[0, 0], [0.18, -7], [0.8, -7], [0.92, 0], [1, 0]] },
  ] },
  elevator: { ms: 3600, sfx: 'twinkle', say: ['Going up'], hit: [[62, 30, 20, 26]], parts: [{ art: 'fx_elevator_1' }, { art: 'fx_elevator_2', y: [[0, 0], [0.4, -56], [0.5, -56], [1, 0]] }] },
  goldenhour: { ms: 2000, sfx: 'twinkle', say: ['Best light all day'], parts: [{ art: 'item_goldenhour', pivot: [0.48, 0.5], size: [[0, 1], [0.35, 1.3], [0.7, 1.3], [1, 1]] }] },
  satellites: { ms: 1100, sfx: 'snap', say: ['Smile!'], hit: [[2, 71, 18, 11], [121, 73, 20, 11], [2, 136, 18, 12], [122, 138, 20, 12]], parts: [
    { art: 'item_satellites' }, ...([[11, 76], [131, 78], [11, 142], [132, 144]] as [number, number][]).map((at, i): Part => ({ art: 'fx_flash', at, size: [[0, 0.1], [0.1 + i * 0.12, 0.2], [0.3 + i * 0.12, 0.7], [1, 0.7]], fade: pop(0.08 + i * 0.12, 0.45 + i * 0.12) })),
  ] },
  // ---------------------------------------------------------------- galaxy
  nebulaface: face('nebulaface', [76, 31], ['I am made of stars', 'Skin like gas']),
  ufos: { ms: 3800, sfx: 'whoosh', say: ['Moo?!', 'Mileage not included'], parts: [{ art: 'item_ufos', x: [[0, 0], [0.12, -8], [0.24, 8], [0.42, 125], [0.421, -80], [0.55, -80], [0.9, 4], [1, 0]], y: [[0, 0], [0.12, -6], [0.24, -3], [0.42, -60], [0.421, -50], [0.55, -50], [1, 0]], turn: [[0, 0], [0.12, -10], [0.24, 10], [0.42, 20], [0.421, 12], [1, 0]] }] },
  spaceyacht: { ms: 3400, sfx: 'whoosh', say: ['Full sail!'], parts: [{ art: 'item_spaceyacht', x: away(105, -155), y: [[0, 0], [0.42, -10], [0.421, 8], [1, 0]], turn: [[0, 0], [0.12, -8], [0.42, -8], [0.421, -3], [1, 0]] }] },
  supernova: { ms: 1700, sfx: 'boom', say: ['Happy birthday to me'], parts: [{ art: 'item_supernova', size: [[0, 1], [0.1, 0.6], [0.35, 1.9], [0.6, 1.7], [1, 1]], turn: [[0, 0], [1, 90]] }] },
  pluto: { ms: 1800, sfx: 'boing', say: ['Still a planet!'], parts: [{ art: 'item_pluto', pivot: [0.5, 1], y: [[0, 0], [0.2, -14], [0.4, 0], [0.58, -8], [0.75, 0], [0.87, -3], [1, 0]], tall: [[0, 1], [0.05, 0.85], [0.2, 1.08], [0.4, 0.85], [0.5, 1], [1, 1]] }] },
  lampshade: { ms: 1900, sfx: 'snap', say: ['Who turned off the sun?'], parts: [{ art: 'fx_lampshade_off', fade: during(0, 0.75) }, { art: 'item_lampshade', fade: during(0.75, 1) }] },
  wormhole: { ms: 2400, sfx: 'whoosh', say: ['See you yesterday'], parts: [{ art: 'fx_wormhole_1' }, { art: 'fx_wormhole_2', turn: [[0, 0], [1, 1080]], size: [[0, 1], [0.3, 1.2], [0.7, 1.2], [1, 1]] }] },
  alienfans: { ms: 1800, sfx: 'boing', say: ['WE LOVE YOU!', 'Take me to your brand'], parts: [{ art: 'item_alienfans', y: [[0, 0], [0.12, -7], [0.25, 0], [0.37, -7], [0.5, 0], [0.62, -7], [0.75, 0], [1, 0]] }] },
  // ---------------------------------------------------------------- universe
  giantyou: face('giantyou', [77, 60], ['Hello, tiny me', 'I can see your house']),
  dice: { ms: 1600, sfx: 'boing', say: ['Double six. Again.'], parts: [{ art: 'item_dice', y: [[0, 0], [0.3, -20], [0.6, 0], [0.75, -6], [0.9, 0], [1, 0]], turn: [[0, 0], [0.6, 720], [1, 720]] }] },
  boxcat: { ms: 2800, sfx: 'boing', say: ['Meow. Or not.', 'Both and neither'], parts: [{ art: 'fx_boxcat_cat', clip: [55, 150, 35, 28], y: [[0, 0], [0.12, 10], [0.45, 10], [0.55, -1], [0.62, 10], [0.8, 10], [0.92, -2], [1, 0]] }, { art: 'fx_boxcat_box' }] },
  timewatch: { ms: 2400, sfx: 'twinkle', say: ['Time is mine'], parts: [{ art: 'fx_timewatch_blank' }, { art: 'fx_hand_long', pivot: [0.5, 0.9], turn: [[0, 0], [1, 1440]] }, { art: 'fx_hand_short', pivot: [0.12, 0.5], turn: [[0, 0], [1, 360]] }] },
  goldinfinity: { ms: 1600, sfx: 'twinkle', say: ['Forever, but shiny'], parts: [{ art: 'item_goldinfinity', wide: [[0, 1], [0.25, -1], [0.5, 1], [0.75, -1], [1, 1]] }] },
  bigbang: { ms: 1900, sfx: 'boom', say: ['Reboot!'], parts: [{ art: 'item_bigbang', size: [[0, 1], [0.15, 0.2], [0.4, 1.6], [0.6, 1.4], [1, 1]], turn: [[0, 0], [1, 60]] }] },
  crown: { ms: 1500, sfx: 'twinkle', say: ['Heavy is the head'], parts: [{ art: 'item_crown', y: [[0, 0], [0.3, -14], [0.6, 0], [0.75, -4], [0.9, 0], [1, 0]], turn: [[0, 0], [0.3, 12], [0.6, 0], [1, 0]] }] },
  snowglobe: { ms: 2600, sfx: 'whoosh', say: ['Snow day, everywhere'], hit: [[43, 149, 59, 17]], parts: [{ art: 'fx_snowglobe_1', x: shake(12, 1, 0.5) }, { art: 'fx_snowglobe_2', turn: [[0, 0], [1, 360]], size: [[0, 1], [0.2, 0.86], [0.8, 0.86], [1, 1]] }] },
};
