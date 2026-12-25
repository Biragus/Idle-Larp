import { Image, ScrollView, View } from 'react-native';
import { ART, type ArtName } from '../art';
import { HOUSES, ITEMS, KIND_LABEL, type Item, type ItemKind } from '../game/data.ts';
import { cash, short } from '../game/format.ts';
import { buyHouse, buyItem, canExpose, cloutGain, CLOUT_BONUS, larpPower, nextHouse, type GameState } from '../game/logic.ts';
import { act, feedback } from '../store';
import { Bar, Box, Btn, C, Icon, T } from './kit';

const effect = (i: Item) => (i.income ? `+${Math.round(i.income * 100)}% income` : `Taps pay +${Math.round((i.tap ?? 0) * 100)}% of $/s`);

export function LifestylePanel({ s, onMove, onExpose }: { s: GameState; onMove: () => void; onExpose: () => void }) {
  const next = nextHouse(s), lp = larpPower(s);
  // Everything you can reach, plus a peek at what the next home unlocks.
  const own = (i: Item) => Number(s.items.includes(i.id));
  const visible = ITEMS.filter((i) => i.house <= s.house + 1).sort((a, b) => own(a) - own(b));
  return (
    <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
      <T size={20}>Lifestyle</T>
      {next && (
        <Box style={{ gap: 8 }}>
          <Image source={ART[`thumb_${next.id}` as ArtName]} resizeMode="cover" style={{ width: '100%', height: 96 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <T size={18} color={next.accent}>{next.name}</T>
              <T size={14} color={C.dim}>{next.blurb}</T>
              <T size={13} color={C.larp}>{`All income x${+(next.mult / HOUSES[s.house].mult).toFixed(2)}`}</T>
            </View>
            <Btn label={cash(next.cost)} sub={lp < next.lp ? 'Locked' : 'Move in'} disabled={lp < next.lp || next.cost > s.money}
              onPress={() => { if (act(buyHouse)) { feedback('big'); onMove(); } }} />
          </View>
          <View style={{ gap: 3 }}>
            <T size={13} color={C.dim}>{lp < next.lp ? `Needs ${short(next.lp)} Larp Power, you have ${short(lp)}` : 'Your larp is convincing enough'}</T>
            <Bar value={lp / next.lp} color={C.larp} />
          </View>
        </Box>
      )}
      {canExpose(s) && (
        <Box style={{ gap: 8, backgroundColor: '#4a1f33' }}>
          <T size={18} color="#ffb3c4">Get exposed</T>
          <T size={14}>{`Somebody found your grandma's address. Lose everything and go back to the basement, but keep +${Math.round(cloutGain(s) * CLOUT_BONUS * 100)}% income and tap cash forever. Earn more first for a bigger scandal.`}</T>
          <Btn tone="bad" label="Post the apology video" onPress={onExpose} />
        </Box>
      )}
      {(Object.keys(KIND_LABEL) as ItemKind[]).map((kind) => {
        const list = visible.filter((i) => i.kind === kind);
        if (!list.length) return null;
        return (
          <View key={kind} style={{ gap: 6 }}>
            <T size={16} color={C.gold} style={{ marginTop: 6 }}>{KIND_LABEL[kind]}</T>
            {list.map((i) => {
              const owned = s.items.includes(i.id), locked = i.house > s.house;
              return (
                <Box key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: locked ? 0.75 : 1 }}>
                  <Icon name={locked ? 'lock' : i.id} size={38} />
                  <View style={{ flex: 1 }}>
                    <T size={16}>{i.name}</T>
                    <T size={14} color={C.dim}>{locked ? `Move to ${HOUSES[i.house].name} first` : i.blurb}</T>
                    <T size={13} color={C.larp}>{`${effect(i)}  +${short(i.lp)} LP`}</T>
                  </View>
                  {owned ? <T size={15} color={C.money}>Owned</T>
                    : !locked && <Btn label={cash(i.cost)} disabled={i.cost > s.money} onPress={() => { if (act((g) => buyItem(g, i))) feedback('buy'); }} />}
                </Box>
              );
            })}
          </View>
        );
      })}
    </ScrollView>
  );
}
