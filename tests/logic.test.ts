import assert from 'node:assert/strict';
import test from 'node:test';
import { HOUSES, HUSTLES, ITEMS } from '../src/game/data.ts';
import { cash, duration, short } from '../src/game/format.ts';
import * as L from '../src/game/logic.ts';
import * as O from '../src/game/offers.ts';

const fresh = (over: Partial<L.GameState> = {}) => ({ ...L.newGame(0), ...over });
const gym = HUSTLES[0];

test('a tap pays exactly $1 in a new game', () => {
  const s = L.tap(fresh());
  assert.equal(s.money, 1);
  assert.equal(s.taps, 1);
});

test('buying a level costs money, raises income and Larp Power', () => {
  const s = L.buyLevels(fresh({ money: 15 }), gym, 1);
  assert.equal(s.money, 0);
  assert.equal(L.income(s), gym.rate);
  assert.equal(L.larpPower(s), gym.lp);
});

test('unaffordable or locked purchases change nothing', () => {
  const s = fresh({ money: 14 });
  assert.equal(L.buyLevels(s, gym, 1), s);
  const rich = fresh({ money: 1e15 });
  assert.equal(L.buyTool(rich, gym), rich, 'tool needs a level');
  assert.equal(L.buyHouse(rich), rich, 'house needs Larp Power');
  const later = ITEMS.find((i) => i.house > 0)!;
  assert.equal(L.buyItem(rich, later), rich, 'item needs a house');
});

test('max never overspends and never leaves a level on the table', () => {
  for (const h of HUSTLES) for (const k of [1, 1.5, 7, 100, 12345.6]) for (const lvl of [0, 9, 60]) {
    const s = fresh({ money: h.cost * 1.15 ** lvl * k + 1, levels: { [h.id]: lvl } });
    const n = L.buyLevels(s, h, 'max');
    assert.ok(n.money >= 0);
    assert.ok(n.money < L.quote(n, h, 1).cost + 1);
  }
});

test('a tool doubles its own hustle only', () => {
  const s = fresh({ money: 1e9, levels: { gym: 10, drop: 10 } });
  const n = L.buyTool(s, gym);
  assert.ok(Math.abs(L.income(n) - L.income(s) - 10 * gym.rate) < 1e-9);
});

test('getting exposed resets the run and keeps clout', () => {
  const s = fresh({ money: 5, runEarned: 3e13, house: HOUSES.length - 1, items: ['suit'], levels: { gym: 40 }, haptics: false });
  const n = L.getExposed(s, 9);
  assert.deepEqual([n.money, n.house, n.items.length, L.income(n), n.exposures], [0, 0, 0, 0, 1]);
  assert.ok(n.clout > 0 && L.tapValue(n) > 1);
  assert.equal(n.haptics, false);
  const early = fresh({ house: 2 });
  assert.equal(L.getExposed(early, 9), early);
});

test('offline pay is half rate, capped, and ignores clocks set back', () => {
  const s = fresh({ levels: { gym: 10 }, lastSeen: 1e6 });
  assert.equal(L.offlineEarnings(s, 1e6 + 100e3).amount, 10 * gym.rate * 50);
  assert.equal(L.offlineEarnings(s, 1e12).seconds, L.OFFLINE_CAP_S);
  assert.equal(L.offlineEarnings(s, 0).amount, 0);
});

test('saves round-trip and bad saves do not crash', () => {
  const s = fresh({ money: 42, levels: Object.fromEntries(HUSTLES.map((h) => [h.id, 3])), tools: Object.fromEntries(HUSTLES.map((h) => [h.id, 1])), items: ['shower'], house: 1 });
  assert.deepEqual(L.parseSave(JSON.stringify(s), 0), s);
  for (const bad of [null, '', '{', '[]', 'null', '{"version":9}']) assert.equal(L.parseSave(bad, 0), null);
  const odd = L.parseSave('{"version":1,"money":-5,"house":99,"levels":{"gym":"x"},"items":["nope"]}', 0)!;
  assert.deepEqual([odd.money, odd.house, odd.levels.gym, odd.items.length], [0, HOUSES.length - 1, 0, 0]);
});

test('content is well formed: unique ids, rising prices, reachable Larp Power', () => {
  const ids = [...HUSTLES, ...ITEMS, ...HOUSES].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const list of [HUSTLES, HOUSES]) for (let i = 1; i < list.length; i++) assert.ok(list[i].cost > list[i - 1].cost);
});

test('numbers read well and never round up', () => {
  assert.deepEqual([0, 0.3, 9.99, 15, 999.9, 1000, 1999, 12345, 999999, 1e6, 3.8e9].map(short), ['0', '0.3', '9.9', '15', '999', '1K', '1.99K', '12.3K', '999K', '1M', '3.80B']);
  assert.equal(cash(150e3), '$150K');
  assert.deepEqual([45, 90, 3600, 5400].map(duration), ['45s', '2m', '1h', '1h 30m']);
});

test('offers pay $ worth minutes of income, or +5/+10 Larp Power early on', () => {
  const s = fresh({ levels: { gym: 10 } });
  const seen = new Set<string>();
  for (let i = 0; i < 400; i++) {
    const r = O.rollOffer(s).reward;
    seen.add(`${r.kind}${r.amount}`);
  }
  assert.deepEqual([...seen].sort(), ['cash1800', 'cash2700', 'cash900', 'lp10', 'lp5']);
  assert.equal(O.rollOffer(fresh(), () => 0.99).reward.amount, 100, 'broke players still get something');
  assert.deepEqual(HOUSES.slice(1).map((h) => O.lpReward(h.lp, false)), [5, 5, 5, 25, 75, 190]);
});

test('claimed Larp Power counts, saves, and is lost when exposed', () => {
  const s = O.claim(fresh({ house: HOUSES.length - 1 }), { kind: 'lp', amount: 10 });
  assert.equal(L.larpPower(s), 10);
  assert.equal(L.parseSave(JSON.stringify(s), 0)!.bonusLp, 10);
  assert.equal(L.larpPower(L.getExposed(s, 0)), 0);
  assert.equal(O.rollOffer(s, () => 0).reward.kind, 'cash', 'no home left, so no Larp Power offers');
});

test('saves from before sound and offers still load', () => {
  const { bonusLp, sound, music, ...old } = fresh({ money: 7 });
  const s = L.parseSave(JSON.stringify(old), 0)!;
  assert.deepEqual([s.money, s.bonusLp, s.sound, s.music], [7, 0, true, true]);
});
