import {
  COST_GROWTH, HOUSES, HUSTLES, ITEMS, TOOL_COSTS, TOOL_LEVELS, TOOL_LP,
  stageOf, type House, type Hustle, type Item, type Stage,
} from './data.ts';

export type GameState = {
  version: 2;
  money: number;
  /** Earned since the last time you got exposed */
  runEarned: number;
  taps: number;
  levels: Record<string, number>;
  /** Tools owned per hustle; they are bought in order */
  tools: Record<string, number>;
  items: string[];
  house: number;
  /** What the player calls themselves; asked for when they buy a city */
  name: string;
  /** Permanent, survives getting exposed */
  clout: number;
  exposures: number;
  /** Got exposed after owning everything. Taps pay FINISHED_TAPS times more from then on. */
  finished: boolean;
  /** The newest portrait the player has looked at, as a place number */
  look: number;
  lastSeen: number;
  /** Larp Power from watched offers; lost when exposed */
  bonusLp: number;
  haptics: boolean;
  sound: boolean;
  music: boolean;
};

export type Prefs = Pick<GameState, 'haptics' | 'sound' | 'music'>;
export const prefsOf = ({ haptics, sound, music }: GameState): Prefs => ({ haptics, sound, music });

export type BuyAmount = 1 | 10 | 'max';

export const TAP_VALUE = 1;
export const CLOUT_BONUS = 0.1;
export const FINISHED_TAPS = 1e9;
export const OFFLINE_RATE = 0.5;
export const OFFLINE_CAP_S = 8 * 3600;
const CLOUT_UNIT = 1e12;

export function newGame(now: number): GameState {
  return {
    version: 2, money: 0, runEarned: 0, taps: 0, levels: {}, tools: {}, items: [],
    house: 0, name: '', clout: 0, exposures: 0, finished: false, look: 0, lastSeen: now, bonusLp: 0, haptics: true, sound: true, music: true,
  };
}

export const levelOf = (s: Pick<GameState, 'levels'>, h: Hustle) => s.levels[h.id] ?? 0;
export const toolsOf = (s: Pick<GameState, 'tools'>, h: Hustle) => s.tools[h.id] ?? 0;

export const cloutMult = (clout: number) => 1 + clout * CLOUT_BONUS;

export function globalMult(s: GameState): number {
  let bonus = 1;
  for (const i of ITEMS) if (i.income && s.items.includes(i.id)) bonus += i.income;
  return bonus * HOUSES[s.house].mult * cloutMult(s.clout);
}

/** $/s one level of this hustle is worth right now. */
export const perLevel = (s: GameState, h: Hustle) => h.rate * 2 ** toolsOf(s, h) * globalMult(s);

export function income(s: GameState): number {
  let base = 0;
  for (const h of HUSTLES) base += levelOf(s, h) * h.rate * 2 ** toolsOf(s, h);
  return base * globalMult(s);
}

export function tapValue(s: GameState): number {
  let share = 0;
  for (const i of ITEMS) if (i.tap && s.items.includes(i.id)) share += i.tap;
  return (TAP_VALUE * cloutMult(s.clout) + income(s) * share) * (s.finished ? FINISHED_TAPS : 1);
}

export function larpPower(s: GameState): number {
  let lp = s.bonusLp;
  for (const h of HUSTLES) {
    lp += levelOf(s, h) * h.lp;
    for (let t = 0; t < toolsOf(s, h); t++) lp += TOOL_LP[t] * h.lp;
  }
  for (const i of ITEMS) if (s.items.includes(i.id)) lp += i.lp;
  return lp;
}

export function bulkCost(h: Hustle, level: number, count: number): number {
  const first = h.cost * COST_GROWTH ** level;
  return Math.ceil((first * (COST_GROWTH ** count - 1)) / (COST_GROWTH - 1));
}

/** How many levels a purchase would buy, and its price. Max always quotes at least one. */
export function quote(s: GameState, h: Hustle, amount: BuyAmount): { count: number; cost: number } {
  const level = levelOf(s, h);
  let count: number;
  if (amount === 'max') {
    const first = h.cost * COST_GROWTH ** level;
    count = Math.floor(Math.log((s.money * (COST_GROWTH - 1)) / first + 1) / Math.log(COST_GROWTH));
    count = Math.max(1, count);
    // Rounding the price up can push the last level just out of reach.
    if (count > 1 && bulkCost(h, level, count) > s.money) count--;
  } else count = amount;
  return { count, cost: bulkCost(h, level, count) };
}

export function nextTool(s: Pick<GameState, 'levels' | 'tools'>, h: Hustle) {
  const n = toolsOf(s, h);
  if (n >= h.tools.length) return null;
  return {
    ...h.tools[n], cost: h.cost * TOOL_COSTS[n], level: TOOL_LEVELS[n],
    unlocked: levelOf(s, h) >= TOOL_LEVELS[n],
  };
}

export const stageNow = (s: Pick<GameState, 'house'>): Stage => stageOf(HOUSES[s.house]);

export const NAME_MAX = 12;
export const cleanName = (raw: unknown) => (typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim() : '');
/** Puts the player's name into a place or thing: "Your City", "Planet You" until they pick one. */
export const placeName = (x: Pick<House, 'name'>, name: string) => x.name.replace('{name}', name || (x.name.startsWith('{') ? 'Your' : 'You'));

export const nextHouse = (s: Pick<GameState, 'house'>): House | null => HOUSES[s.house + 1] ?? null;

/** This stage's businesses owned so far, plus the next one to aim for. */
export function visibleHustles(s: GameState, stage: Stage = stageNow(s)): Hustle[] {
  const list = HUSTLES.filter((h) => stageOf(h) === stage);
  let last = -1;
  list.forEach((h, i) => { if (levelOf(s, h) > 0) last = i; });
  return list.slice(0, Math.max(2, last + 2));
}

export function earn(s: GameState, amount: number): GameState {
  return { ...s, money: s.money + amount, runEarned: s.runEarned + amount };
}

export const tap = (s: GameState): GameState => ({ ...earn(s, tapValue(s)), taps: s.taps + 1 });

// Purchases return the same state object when they are not allowed.

export function buyLevels(s: GameState, h: Hustle, amount: BuyAmount): GameState {
  const { count, cost } = quote(s, h, amount);
  if (cost > s.money || stageOf(h) > stageNow(s)) return s;
  return { ...s, money: s.money - cost, levels: { ...s.levels, [h.id]: levelOf(s, h) + count } };
}

export function buyTool(s: GameState, h: Hustle): GameState {
  const t = nextTool(s, h);
  if (!t || !t.unlocked || t.cost > s.money) return s;
  return { ...s, money: s.money - t.cost, tools: { ...s.tools, [h.id]: toolsOf(s, h) + 1 } };
}

export function buyItem(s: GameState, i: Item): GameState {
  if (s.items.includes(i.id) || s.house < i.house || i.cost > s.money || (i.needs && !s.items.includes(i.needs))) return s;
  return { ...s, money: s.money - i.cost, items: [...s.items, i.id] };
}

/** Things you could own by now but do not. Moving on takes all of them. */
export const missingItems = (s: Pick<GameState, 'house' | 'items'>) => ITEMS.filter((i) => i.house <= s.house && !s.items.includes(i.id)).length;

export function buyHouse(s: GameState): GameState {
  const h = nextHouse(s);
  if (!h || larpPower(s) < h.lp || missingItems(s) > 0 || h.cost > s.money) return s;
  return { ...s, money: s.money - h.cost, house: s.house + 1 };
}

const ISLAND = HOUSES.findIndex((h) => h.id === 'island');
const HOME_ITEMS = ITEMS.filter((i) => i.house <= ISLAND);

/** What is left before the first chance to get exposed: the island, and everything you can buy on the way there. */
export const homeProgress = (s: Pick<GameState, 'items'>) => ({ owned: HOME_ITEMS.filter((i) => s.items.includes(i.id)).length, of: HOME_ITEMS.length });
export const reachedIsland = (s: Pick<GameState, 'house'>) => s.house >= ISLAND;
export const canExpose = (s: GameState) => reachedIsland(s) && homeProgress(s).owned === HOME_ITEMS.length;

/** Nothing left to larp: every place and every thing is yours. */
export const isComplete = (s: Pick<GameState, 'house' | 'items'>) => s.house === HOUSES.length - 1 && s.items.length === ITEMS.length;

/**
 * Grows with the square of the zeros earned, so going further always beats restarting early
 * again and again: about 5 on the island, 80 after World, 220 at the end.
 */
export const cloutGain = (s: GameState) => 5 + Math.floor(0.055 * Math.log10(Math.max(1, s.runEarned / CLOUT_UNIT)) ** 2);

export function getExposed(s: GameState, now: number): GameState {
  if (!canExpose(s)) return s;
  return {
    ...newGame(now), clout: s.clout + cloutGain(s), exposures: s.exposures + 1, finished: s.finished || isComplete(s),
    taps: s.taps, name: s.name, ...prefsOf(s),
  };
}

export function offlineEarnings(s: GameState, now: number): { seconds: number; amount: number } {
  const seconds = Math.min(OFFLINE_CAP_S, Math.max(0, (now - s.lastSeen) / 1000));
  return { seconds, amount: income(s) * seconds * OFFLINE_RATE };
}

/** Body stage 0-3, driven by gym level. */
export function bodyStage(s: GameState): 0 | 1 | 2 | 3 {
  const g = s.levels.gym ?? 0;
  return g >= 50 ? 3 : g >= 25 ? 2 : g >= 10 ? 1 : 0;
}

/** In version 1 these were places 10, 11 and 12. Now they are things to buy, and Downtown (9) is the last place. */
const V1_PLACES = ['stadium', 'airport', 'statue'];

/** Turns whatever was on disk into a valid state, or null if it is unusable. */
export function parseSave(raw: string | null, now: number): GameState | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw);
    if (!p || (p.version !== 1 && p.version !== 2)) return null;
    const num = (v: unknown, d = 0) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : d);
    const had: unknown[] = Array.isArray(p.items) ? p.items : [];
    if (p.version === 1 && num(p.house) > 9) {
      had.push(...V1_PLACES.slice(0, num(p.house) - 9));
      p.house = 9;
    }
    const levels: Record<string, number> = {};
    const tools: Record<string, number> = {};
    for (const h of HUSTLES) {
      levels[h.id] = Math.floor(num(p.levels?.[h.id]));
      tools[h.id] = Math.min(h.tools.length, Math.floor(num(p.tools?.[h.id])));
    }
    return {
      version: 2, money: num(p.money), runEarned: num(p.runEarned), taps: num(p.taps), levels, tools,
      items: ITEMS.filter((i) => had.includes(i.id)).map((i) => i.id),
      house: Math.min(HOUSES.length - 1, Math.floor(num(p.house))),
      name: cleanName(p.name), clout: num(p.clout), exposures: num(p.exposures), finished: p.finished === true, look: Math.floor(num(p.look)), lastSeen: num(p.lastSeen, now),
      bonusLp: num(p.bonusLp), haptics: p.haptics !== false, sound: p.sound !== false, music: p.music !== false,
    };
  } catch {
    return null;
  }
}
