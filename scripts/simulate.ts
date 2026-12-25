// Plays the game with a sensible greedy bot and prints the pacing. `npm run sim`
import { HOUSES, HUSTLES, ITEMS } from '../src/game/data.ts';
import * as L from '../src/game/logic.ts';
import { cash, duration } from '../src/game/format.ts';

const TAPS_PER_S = Number(process.argv[2] ?? 3);
let s = L.newGame(0);
for (let run = 1; run <= 3; run++) {
  console.log(`\nRun ${run}  (clout ${s.clout}, ${TAPS_PER_S} taps/s)`);
  let t = 0, afford = 0;
  while (!L.canExpose(s) && t < 60 * 86400) {
    const rate = L.income(s) + L.tapValue(s) * TAPS_PER_S;
    s = L.earn(s, rate); t++;
    const h = L.nextHouse(s)!;
    if (!afford && s.money + 0 >= h.cost) afford = t;
    for (let guard = 0; guard < 50; guard++) {
      const lpOk = L.larpPower(s) >= h.lp;
      const moved = L.buyHouse(s);
      if (moved !== s) {
        console.log(`${duration(t).padStart(8)}  ${HOUSES[s.house].name.padEnd(20)} income ${cash(L.income(s)).padStart(8)}/s  LP ${L.larpPower(s)}  items ${s.items.length}  gym ${s.levels.gym}`);
        afford = 0;
        s = moved; break;
      }
      // Best payback among everything purchasable; saves up for good deals.
      const now = L.income(s) + L.tapValue(s) * TAPS_PER_S;
      type C = { cost: number; next: L.GameState; score: number };
      const c: C[] = [];
      const rich = { ...s, money: Infinity };
      const add = (cost: number, next: L.GameState) => {
        const gain = L.income(next) + L.tapValue(next) * TAPS_PER_S - now;
        const lpGain = L.larpPower(next) - L.larpPower(s);
        c.push({ cost, next, score: cost / Math.max(gain, 1e-9) + cost / now - (lpOk ? 0 : Math.min(lpGain / h.lp, 0.2) * 600) });
      };
      for (const x of L.visibleHustles(s)) {
        add(L.quote(s, x, 1).cost, L.buyLevels({ ...rich }, x, 1));
        const tool = L.nextTool(s, x);
        if (tool?.unlocked) add(tool.cost, L.buyTool(rich, x));
      }
      for (const i of ITEMS) if (!s.items.includes(i.id) && s.house >= i.house) add(i.cost, L.buyItem(rich, i));
      // Once LP is there, only buy things that pay back before the house would.
      const wait = (h.cost - s.money) / now;
      const best = c.filter((x) => !lpOk || x.score < wait).sort((a, b) => a.score - b.score)[0];
      if (!best || best.cost > s.money) break;
      s = { ...best.next, money: s.money - best.cost };
    }
  }
  console.log(`finished ${duration(t)}, earned ${cash(s.runEarned)}, clout gain ${L.cloutGain(s)}, hustle levels ${HUSTLES.map((h) => L.levelOf(s, h)).join('/')}`);
  s = L.getExposed(s, 0);
}
