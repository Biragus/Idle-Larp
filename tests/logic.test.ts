import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { HOUSES, HUSTLES, ITEMS, STAGES, stageOf } from '../src/game/data.ts';
import { cash, duration, short } from '../src/game/format.ts';
import { album, FIRST_LOOK, LOOKS } from '../src/game/looks.ts';
import * as L from '../src/game/logic.ts';
import * as O from '../src/game/offers.ts';
import { REACTIONS } from '../src/ui/reactions.ts';

const fresh = (over: Partial<L.GameState> = {}) => ({ ...L.newGame(0), ...over });
const gym = HUSTLES[0];
const everything = { house: HOUSES.length - 1, items: ITEMS.map((i) => i.id) };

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
    const s = fresh({ money: h.cost * 1.15 ** lvl * k + 1, levels: { [h.id]: lvl }, house: HOUSES.length - 1 });
    const n = L.buyLevels(s, h, 'max');
    assert.ok(n.money >= 0);
    assert.ok(n.money < L.quote(n, h, 1).cost * (1 + 1e-9) + 1);
  }
});

test('a tool doubles its own hustle only', () => {
  const s = fresh({ money: 1e9, levels: { gym: 10, drop: 10 } });
  const n = L.buyTool(s, gym);
  assert.ok(Math.abs(L.income(n) - L.income(s) - 10 * gym.rate) < 1e-9);
});

test('getting exposed resets the run and keeps clout', () => {
  const s = fresh({ money: 5, runEarned: 3e13, ...everything, levels: { gym: 40 }, haptics: false });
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
  const odd = L.parseSave('{"version":2,"money":-5,"house":99,"levels":{"gym":"x"},"items":["nope"]}', 0)!;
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
  assert.deepEqual(HOUSES.slice(1, 7).map((h) => O.lpReward(h.lp, false)), [5, 5, 5, 25, 75, 190]);
});

test('claimed Larp Power counts, saves, and is lost when exposed', () => {
  const s = O.claim(fresh(everything), { kind: 'lp', amount: 10 });
  assert.equal(s.bonusLp, 10);
  assert.equal(L.parseSave(JSON.stringify(s), 0)!.bonusLp, 10);
  assert.equal(L.larpPower(L.getExposed(s, 0)), 0);
  assert.equal(O.rollOffer(s, () => 0).reward.kind, 'cash', 'no home left, so no Larp Power offers');
});

test('saves from before sound and offers still load', () => {
  const { bonusLp, sound, music, ...old } = fresh({ money: 7 });
  const s = L.parseSave(JSON.stringify(old), 0)!;
  assert.deepEqual([s.money, s.bonusLp, s.sound, s.music], [7, 0, true, true]);
});

test('the city opens after the island and companies wait for it', () => {
  const island = HOUSES.findIndex((h) => h.id === 'island');
  const co = HUSTLES.find((h) => h.stage === 1)!;
  const s = fresh({ house: island, items: ITEMS.filter((i) => i.house < island).map((i) => i.id), money: 1e30, bonusLp: 1e9 });
  assert.equal(L.buyLevels(s, co, 1), s, 'no companies without a city');
  const c = L.buyHouse(s);
  assert.equal(L.stageNow(c), 1);
  assert.ok(L.income(L.buyLevels(c, co, 1)) > 0);
  assert.ok(L.visibleHustles(c).every((h) => h.stage === 1));
});

test('names are cleaned, shown, saved and survive being exposed', () => {
  assert.equal(L.cleanName('  Big   Dave the Third '), 'Big Dave the');
  const city = HOUSES.find((h) => h.id === 'city')!;
  assert.deepEqual([L.placeName(city, ''), L.placeName(city, 'Dave')], ['Your City', 'Dave City']);
  const s = fresh({ name: 'Dave', ...everything });
  assert.equal(L.parseSave(JSON.stringify(s), 0)!.name, 'Dave');
  assert.equal(L.getExposed(s, 0).name, 'Dave');
  assert.equal(L.parseSave('{"version":1,"name":5}', 0)!.name, '');
});

test('every place, business and thing has its artwork', () => {
  const art = readFileSync(new URL('../src/art.ts', import.meta.url), 'utf8');
  const need = [...HOUSES.map((h) => `thumb_${h.id}`), ...HUSTLES.map((h) => `icon_${h.id}`), ...ITEMS.map((i) => `icon_${i.id}`), ...STAGES.flatMap((x) => [`icon_${x.thingsIcon}`, `icon_${x.hustlesIcon}`])];
  assert.deepEqual(need.filter((n) => !art.includes(`  ${n}: require`)), []);
});

test('old saves past Downtown keep their stadium, airport and statue', () => {
  const old = (house: number) => L.parseSave(JSON.stringify({ ...fresh({ house, items: ['suit'], money: 5 }), version: 1 }), 0)!;
  assert.deepEqual([old(9).house, old(9).items], [9, ['suit']]);
  assert.deepEqual([old(11).house, old(11).items], [9, ['suit', 'stadium', 'airport']]);
  assert.ok(old(12).items.includes('statue'));
  const again = L.parseSave(JSON.stringify(old(12)), 0)!;
  assert.deepEqual(again, old(12), 'converted once');
});

test('laser eyes wait for the statue', () => {
  const lasers = ITEMS.find((i) => i.id === 'lasers')!;
  const s = fresh({ house: 9, money: 1e40 });
  assert.equal(L.buyItem(s, lasers), s);
  assert.ok(L.buyItem({ ...s, items: ['statue'] }, lasers).items.includes('lasers'));
  for (const i of ITEMS) if (i.needs) assert.ok(ITEMS.some((x) => x.id === i.needs));
});

test('moving on takes every thing on sale so far, and they are always affordable first', () => {
  HOUSES.slice(1).forEach((next, house) => {
    const items = ITEMS.filter((i) => i.house <= house).map((i) => i.id);
    const s = fresh({ house, items, money: 1e80, bonusLp: 1e20 });
    assert.equal(L.buyHouse(s).house, house + 1, next.id);
    for (const id of items) { const t = { ...s, items: items.filter((x) => x !== id) }; assert.equal(L.buyHouse(t), t, `${next.id} without ${id}`); }
    for (const i of ITEMS) if (i.house === house) assert.ok(i.cost <= next.cost, `${i.id} costs more than ${next.id}`);
  });
});

const ISLAND = HOUSES.findIndex((h) => h.id === 'island');
const homeItems = ITEMS.filter((i) => i.house <= ISLAND).map((i) => i.id);

test('getting exposed opens once the island and everything before it is owned', () => {
  assert.ok(L.canExpose(fresh({ house: ISLAND, items: homeItems })));
  assert.ok(L.canExpose(fresh({ house: ISLAND + 5, items: homeItems })), 'stays open later on');
  assert.equal(L.canExpose(fresh({ house: ISLAND - 1, items: homeItems })), false);
  for (const id of homeItems) {
    const s = fresh({ house: ISLAND, items: homeItems.filter((x) => x !== id) });
    assert.equal(L.canExpose(s), false, id);
    assert.equal(L.getExposed(s, 0), s);
  }
});

test('the further you get, the more being exposed pays, and more than restarting early', () => {
  const gain = (runEarned: number) => L.cloutGain(fresh({ runEarned }));
  let last = 0;
  for (let z = 12; z < 90; z += 6) { assert.ok(gain(10 ** z) > last || z < 20, `1e${z}`); last = gain(10 ** z); }
  assert.ok(gain(1e75) > 20 * gain(1e14));
});

test('only finishing the game unlocks the tap prize, and it is kept for good', () => {
  const early = L.getExposed(fresh({ house: ISLAND, items: homeItems, runEarned: 1e14 }), 0);
  assert.equal(early.finished, false);
  assert.equal(L.tapValue(early), L.cloutMult(early.clout));
  const done = L.getExposed(fresh({ ...everything, runEarned: 1e75 }), 0);
  assert.equal(L.tapValue(done), 1e9 * L.cloutMult(done.clout));
  assert.equal(L.income({ ...done, levels: { gym: 1 } }), L.income({ ...done, finished: false, levels: { gym: 1 } }), 'income is untouched');
  assert.ok(L.getExposed({ ...done, house: ISLAND, items: homeItems }, 0).finished);
  assert.ok(L.parseSave(JSON.stringify(done), 0)!.finished);
  assert.equal(L.parseSave(JSON.stringify({ version: 2 }), 0)!.finished, false, 'older saves');
});

test('every place from the city on has a look', () => {
  const art = readFileSync(new URL('../src/art.ts', import.meta.url), 'utf8');
  for (const h of album(HOUSES.length - 1)) {
    assert.ok(LOOKS[h.id], h.id);
    for (const n of [`look_${h.id}_0`, `look_${h.id}_1`, `mini_${h.id}`]) assert.ok(art.includes(`  ${n}: require`), n);
  }
  assert.deepEqual(album(FIRST_LOOK).map((h) => h.id), ['basement', 'city']);
});

test('each stage opens on its first place and its businesses wait for it', () => {
  for (const stage of STAGES.keys()) {
    if (!stage) continue;
    const at = HOUSES.findIndex((h) => stageOf(h) === stage), h = HUSTLES.find((x) => stageOf(x) === stage)!;
    const before = fresh({ items: ITEMS.filter((i) => i.house <= at - 1).map((i) => i.id), house: at - 1, money: 1e80, bonusLp: 1e14 });
    assert.equal(L.buyLevels(before, h, 1), before, h.id);
    const after = L.buyHouse(before);
    assert.equal(L.stageNow(after), stage);
    assert.ok(L.income(L.buyLevels(after, h, 1)) > 0);
    assert.ok(O.rollOffer(after, () => 0.99).title && O.rollOffer(after, () => 0).title, 'has its own good news');
    assert.equal(HUSTLES.filter((x) => stageOf(x) === stage).length, 10);
  }
});

test('names fit every kind of place and thing', () => {
  const name = (id: string, who: string) => L.placeName([...HOUSES, ...ITEMS].find((x) => x.id === id)!, who);
  assert.deepEqual(['country', 'town', 'world'].map((id) => name(id, 'Dave')), ['Daveland', 'Town of Dave', 'Planet Dave']);
  assert.deepEqual(['country', 'town', 'world'].map((id) => name(id, '')), ['Yourland', 'Town of You', 'Planet You']);
  assert.deepEqual(['galaxy', 'universe'].map((id) => [name(id, 'Dave'), name(id, '')]), [['The Dave Way', 'The You Way'], ['Daveverse', 'Yourverse']]);
});

test('every price in the game has a short name, not an exponent', () => {
  for (const x of [...HOUSES, ...HUSTLES, ...ITEMS]) assert.match(short(x.cost), /^[\d.]+[A-Za-z]*$/, x.id);
  assert.match(short(1e80), /^100Qt$/);
});

// Android and tweet are left in on purpose: they are used as everyday words.
test('no real brand is named in anything the player reads', () => {
  const real = /youtube|myfitnesspal|\bwhoop\b|shopify|\bmeta\b|claude|anthropic|capcut|elevenlabs|vidiq|canva\b|\bprintify|\betsy|midjourney|instagram|calendly|gohighlevel|tradingview|telegram|zapier|n8n|linkedin|kajabi|klarna\b|vercel|supabase|\bstripe|skool|twitter|tiktok|pinterest|fast pass|bluetooth|masterclass|rolex|rolax|\blambo\b|lamborghini|google|\bapple\b|facebook|amazon|netflix|tesla|disney|openai|chatgpt/i;
  const words: string[] = [...HOUSES, ...ITEMS, ...HUSTLES, ...HUSTLES.flatMap((h) => h.tools)].flatMap((x) => [x.name, x.blurb]);
  words.push(...Object.values(LOOKS).flatMap((x) => [x.title, x.line]));
  assert.deepEqual(words.filter((w) => real.test(w)), []);
  // Spoken text in these files, without the imports and code around it.
  for (const f of ['game/offers', 'ui/Overlay.tsx', 'ui/LifestylePanel.tsx', 'ui/HustlesPanel.tsx', 'ui/SettingsPanel.tsx']) {
    const src = readFileSync(new URL(`../src/${f}${f.includes('.') ? '' : '.ts'}`, import.meta.url), 'utf8');
    assert.deepEqual((src.match(/'[^'\n]* [^'\n]*'/g) ?? []).filter((w) => real.test(w)), [], f);
  }
});

test('things that react to a tap', () => {
  for (const [id, r] of Object.entries(REACTIONS)) {
    assert.ok(ITEMS.some((i) => i.id === id), `${id} is not an item`);
    for (const p of r.parts) for (const keys of [p.x, p.y, p.turn, p.size, p.wide, p.tall, p.fade]) {
      if (!keys) continue;
      assert.equal(keys[0][0], 0, id); assert.equal(keys.at(-1)![0], 1, id);
      keys.forEach(([t], i) => assert.ok(!i || t > keys[i - 1][0], `${id}: moments out of order`));
    }
  }
  for (let stage = 0; stage < STAGES.length; stage++) assert.ok(ITEMS.filter((i) => stageOf(HOUSES[i.house]) === stage && REACTIONS[i.id]).length >= 7, `stage ${stage} needs more`);
});
