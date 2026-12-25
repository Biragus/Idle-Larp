// Plays the game with a sensible greedy bot and prints the pacing.
//   npm run sim            someone who plays ten minutes, eight times a day
//   npm run sim -- once    the first run only
//   npm run sim -- nonstop someone who never puts the phone down
import { HOUSES, HUSTLES, ITEMS, STAGES, type Stage } from '../src/game/data.ts';
import * as L from '../src/game/logic.ts';
import { cash, short } from '../src/game/format.ts';

const nonstop = process.argv.includes('nonstop');
const TAPS_PER_S = 3, STEP = 4, DAY = 86400;
const SESSION = 600, AWAKE = 16 * 3600, SESSIONS = 8;

/** Seconds until the next session, given the time of day. */
const pause = (t: number) => {
  const day = t % DAY, slot = AWAKE / SESSIONS, next = (Math.floor(day / slot) + 1) * slot;
  return (next >= AWAKE ? DAY : next) - day;
};
const clock = (t: number) => `day ${1 + Math.floor(t / DAY)} ${String(Math.floor((t % DAY) / 3600)).padStart(2, '0')}h`;

let s = L.newGame(0);
for (let run = 1; run <= (process.argv.includes('once') ? 1 : 2); run++) {
  console.log(`\nRun ${run}, clout ${s.clout}`);
  let t = 0, played = 0, buys = 0, since = 0, longest = 0, lastBuy = 0, finale = false, early = false;
  while (!L.isComplete(s) && t < 40 * DAY) {
    if (!early && L.canExpose(s)) { early = true; console.log(`${clock(t)}  can get exposed for +${L.cloutGain(s) * 10}%`); }
    const now = L.income(s) + L.tapValue(s) * TAPS_PER_S;
    s = L.earn(s, now * STEP); t += STEP; played += STEP;
    const h = L.nextHouse(s);
    for (let guard = 0; guard < 40; guard++) {
      const lpOk = !h || L.larpPower(s) >= h.lp, missing = L.missingItems(s);
      const moved = L.buyHouse(s);
      if (moved !== s) {
        s = moved;
        console.log(`${clock(t)}  played ${(played / 3600).toFixed(1).padStart(5)}h  ${HOUSES[s.house].id.padEnd(10)} ${cash(L.income(s)).padStart(8)}/s  LP ${short(L.larpPower(s)).padStart(6)}  bought ${buys - since} things, longest wait ${Math.round(longest / 60)}m played, exposed +${L.cloutGain(s) * 10}%`);
        since = buys; longest = 0; lastBuy = played; break;
      }
      const rate = L.income(s) + L.tapValue(s) * TAPS_PER_S, rich = { ...s, money: Infinity }, lp0 = L.larpPower(s);
      let best: { cost: number; next: L.GameState; score: number } | null = null;
      const consider = (cost: number, next: L.GameState, required = false) => {
        if (next === rich) return;
        const gain = L.income(next) + L.tapValue(next) * TAPS_PER_S - rate, lp = (L.larpPower(next) - lp0) / (h?.lp ?? Infinity);
        const score = lpOk && required ? cost / rate : cost / Math.max(gain, 1e-9) + cost / rate - (lpOk ? 0 : Math.min(lp, 0.2) * 600);
        if (lpOk && !missing && h && score > (h.cost - s.money) / rate) return;
        if (!best || score < best.score) best = { cost, next, score };
      };
      for (const x of STAGES.slice(0, L.stageNow(s) + 1).flatMap((_, i) => L.visibleHustles(s, i as Stage))) {
        consider(L.quote(s, x, 1).cost, L.buyLevels(rich, x, 1));
        const tool = L.nextTool(s, x);
        if (tool?.unlocked) consider(tool.cost, L.buyTool(rich, x));
      }
      for (const i of ITEMS) if (!s.items.includes(i.id) && s.house >= i.house) consider(i.cost, L.buyItem(rich, i), true);
      const pick = best as { cost: number; next: L.GameState } | null;
      if (!pick || pick.cost > s.money) break;
      s = { ...pick.next, money: s.money - pick.cost };
      if (s.items.includes('statue') && !finale) { finale = true; console.log(`${clock(t)}  played ${(played / 3600).toFixed(1)}h  golden statue`); }
      buys++; longest = Math.max(longest, played - lastBuy); lastBuy = played;
    }
    if (!nonstop && played % SESSION < STEP) {
      const gap = pause(t);
      s = L.earn(s, L.income(s) * Math.min(gap, L.OFFLINE_CAP_S) * L.OFFLINE_RATE); t += gap;
    }
  }
  console.log(`everything bought ${clock(t)}, played ${(played / 3600).toFixed(1)}h, earned ${cash(s.runEarned)}, clout gain ${L.cloutGain(s)}, levels ${HUSTLES.map((x) => L.levelOf(s, x)).join('/')}`);
  s = L.getExposed(s, 0);
}
