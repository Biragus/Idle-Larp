import { memo } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { ART, type ArtName } from '../art';
import { HOUSES, ITEMS, STAGES, stageOf, KIND_LABEL, type Item, type ItemKind } from '../game/data.ts';
import { cash, short } from '../game/format.ts';
import { buyHouse, buyItem, canExpose, cloutGain, CLOUT_BONUS, FINISHED_TAPS, homeProgress, isComplete, larpPower, missingItems, nextHouse, placeName, reachedIsland, stageNow } from '../game/logic.ts';
import { act, feedback, useGame } from '../store';
import { Bar, Box, Btn, C, Icon, T } from './kit';

/** Section order: this stage's kinds first. */
const HOME: ItemKind[] = ['look', 'fit', 'setup', 'flex'], BIG: ItemKind[] = ['landmark', 'brand', 'sky', 'orbit'];
const SPACE: ItemKind[] = ['orbit', 'landmark', 'brand', 'sky', ...HOME];
const KINDS = [[...HOME, ...BIG], [...BIG, ...HOME], [...BIG, ...HOME], SPACE, SPACE, SPACE];

const effect = (i: Item) => (i.income ? `+${short(Math.round(i.income * 100))}% income` : `Taps pay +${Math.round((i.tap ?? 0) * 100)}% of $/s`);

const NextHome = memo(function NextHome({ onMove }: { onMove: () => void }) {
  const { house, lp, rich, name, missing } = useGame((s) => ({ missing: missingItems(s), house: s.house, name: s.name, lp: larpPower(s), rich: s.money >= (nextHouse(s)?.cost ?? Infinity) }));
  const next = nextHouse({ house });
  if (!next) return null;
  const locked = lp < next.lp || missing > 0;
  return (
    <Box style={{ gap: 8 }}>
      <Image source={ART[`thumb_${next.id}` as ArtName]} resizeMode="cover" style={{ width: '100%', height: 96 }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <T size={18} color={next.accent}>{placeName(next, name)}</T>
          <T size={14} color={C.dim}>{next.blurb}</T>
          <T size={13} color={C.larp}>{`All income x${+(next.mult / HOUSES[house].mult).toFixed(2)}`}</T>
        </View>
        <Btn label={cash(next.cost)} sub={locked ? 'Locked' : stageOf(next) ? (stageOf(next) !== stageOf(HOUSES[house]) ? 'Buy it' : 'Build') : 'Move in'} disabled={locked || !rich}
          onPress={() => { if (act(buyHouse)) { feedback('big'); onMove(); } }} />
      </View>
      <View style={{ gap: 3 }}>
        <T size={13} color={C.dim}>{lp < next.lp ? `Needs ${short(next.lp)} Larp Power, you have ${short(lp)}` : 'Your larp is convincing enough'}</T>
        <Bar value={lp / next.lp} color={C.larp} />
        <T size={13} color={missing ? C.gold : C.dim}>{missing ? `Buy ${missing} more ${missing === 1 ? 'thing' : 'things'} below before you move on` : 'You own everything on offer here'}</T>
      </View>
    </Box>
  );
});

const Expose = memo(function Expose({ onExpose }: { onExpose: () => void }) {
  const { gain, open, reached, done, owned, home } = useGame((s) => ({
    gain: Math.round(cloutGain(s) * CLOUT_BONUS * 100), open: canExpose(s), reached: reachedIsland(s), done: isComplete(s), owned: s.items.length, home: homeProgress(s).owned,
  }));
  if (!reached) return null;
  if (!open) {
    const { of } = homeProgress({ items: [] });
    return (
      <Box style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><Icon name="lock" size={22} /><T size={18}>Get exposed</T></View>
        <T size={14} color={C.dim}>{`Own everything up to the Private Island first: ${home}/${of}`}</T>
        <Bar value={home / of} color={C.larp} />
      </Box>
    );
  }
  return (
    <Box style={{ gap: 8, backgroundColor: '#4a1f33' }}>
      <T size={18} color="#ffb3c4">Get exposed</T>
      <T size={14}>{`Lose everything and go back to the basement, but keep +${gain}% income and tap cash forever.${done ? '' : ' The further you go first, the bigger the scandal.'}`}</T>
      {done ? <T size={16} color={C.gold}>{`You finished the game: taps pay x${short(FINISHED_TAPS)} forever too.`}</T> : (
        <View style={{ gap: 3 }}>
          <T size={13} color={C.gold}>{`Own every place and thing for taps x${short(FINISHED_TAPS)}: ${owned}/${ITEMS.length}`}</T>
          <Bar value={owned / ITEMS.length} color={C.gold} />
        </View>
      )}
      <Btn tone="bad" label="Post the apology video" onPress={onExpose} />
    </Box>
  );
});

const Row = memo(function Row({ i }: { i: Item }) {
  const { owned, locked, rich, where, name } = useGame((s) => ({ name: placeName(i, s.name), where: i.needs && s.house >= i.house ? ITEMS.find((x) => x.id === i.needs)!.name : placeName(HOUSES[i.house], s.name), owned: s.items.includes(i.id), locked: i.house > s.house || (!!i.needs && !s.items.includes(i.needs)), rich: s.money >= i.cost }));
  return (
    <Box style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: locked ? 0.75 : 1 }}>
      <Icon name={locked ? 'lock' : i.id} size={38} />
      <View style={{ flex: 1 }}>
        <T size={16}>{name}</T>
        <T size={14} color={C.dim}>{locked ? stageOf(HOUSES[i.house]) ? `Needs ${where}` : `Move to ${where} first` : i.blurb}</T>
        <T size={13} color={C.larp}>{`${effect(i)}  +${short(i.lp)} LP`}</T>
      </View>
      {owned ? <T size={15} color={C.money}>Owned</T>
        : !locked && <Btn label={cash(i.cost)} disabled={!rich} onPress={() => { if (act((g) => buyItem(g, i))) feedback('buy'); }} />}
    </Box>
  );
});

export const LifestylePanel = memo(function LifestylePanel({ onMove, onExpose }: { onMove: () => void; onExpose: () => void }) {
  const { house, items } = useGame((s) => ({ house: s.house, items: s.items }));
  const own = (i: Item) => Number(items.includes(i.id));
  const order = (i: Item) => (own(i) ? 2 : i.house > house ? 1 : 0);
  const stage = stageNow({ house });
  // Everything you can reach, plus a peek at what the next place unlocks. What you can buy comes first and owned things sink,
  // and things from earlier stages only stay while there is still something to buy.
  const visible = ITEMS.filter((i) => i.house <= house + 1 && (stageOf(HOUSES[i.house]) >= stage || !own(i))).sort((a, b) => order(a) - order(b));
  // Sections with something to buy come first, so what is missing for the next move is easy to find.
  const done = (kind: ItemKind) => Number(!visible.some((i) => i.kind === kind && order(i) === 0));
  const kinds = [...KINDS[stage]].sort((a, b) => done(a) - done(b));
  return (
    <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
      <T size={20}>{STAGES[stage].things}</T>
      <NextHome onMove={onMove} />
      <Expose onExpose={onExpose} />
      {kinds.map((kind) => {
        const list = visible.filter((i) => i.kind === kind);
        return list.length > 0 && (
          <View key={kind} style={{ gap: 6 }}>
            <T size={16} color={C.gold} style={{ marginTop: 6 }}>{KIND_LABEL[kind]}</T>
            {list.map((i) => <Row key={i.id} i={i} />)}
          </View>
        );
      })}
    </ScrollView>
  );
});
