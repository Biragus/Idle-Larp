import { memo } from 'react';
import { View } from 'react-native';
import { HOUSES } from '../game/data.ts';
import { cash, short } from '../game/format.ts';
import { income, larpPower, missingItems, nextHouse, placeName, type GameState } from '../game/logic.ts';
import { useGame } from '../store';
import { Bar, Box, C, T } from './kit';

const Value = ({ of, color }: { of: (s: GameState) => string; color: string }) => (
  <T size={20} color={color} numberOfLines={1} adjustsFontSizeToFit>{useGame(of)}</T>
);

function Stat({ label, of, color, flex }: { label: string; of: (s: GameState) => string; color: string; flex: number }) {
  return (
    <Box style={{ flex, paddingVertical: 5, paddingHorizontal: 7 }}>
      <T size={13} color={C.dim} numberOfLines={1} adjustsFontSizeToFit>{label}</T>
      <Value of={of} color={color} />
    </Box>
  );
}

const CASH = (s: GameState) => cash(s.money);
const RATE = (s: GameState) => cash(income(s));
const POWER = (s: GameState) => short(larpPower(s));

function Progress() {
  const { house, lp, name, missing } = useGame((s) => ({ missing: missingItems(s), house: s.house, lp: larpPower(s), name: s.name }));
  const next = nextHouse({ house });
  return (
    <View style={{ paddingHorizontal: 4, gap: 3 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
        <T size={14} numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>{placeName(HOUSES[house], name)}</T>
        <T size={14} color={C.dim} style={{ flexShrink: 0 }}>{next ? `${placeName(next, name)}: ${lp >= next.lp && missing ? `${missing} ${missing === 1 ? 'thing' : 'things'} to buy` : `${short(Math.min(lp, next.lp))}/${short(next.lp)}`}` : 'Peak larp'}</T>
      </View>
      <Bar value={next ? lp / next.lp : 1} color={C.larp} />
    </View>
  );
}

export const TopBar = memo(function TopBar() {
  return (
    <View style={{ backgroundColor: C.bg, padding: 8, gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Stat flex={1.2} label="Cash" of={CASH} color={C.money} />
        <Stat flex={1.1} label="Per second" of={RATE} color={C.gold} />
        <Stat flex={1.15} label="Larp power" of={POWER} color={C.larp} />
      </View>
      <Progress />
    </View>
  );
});
