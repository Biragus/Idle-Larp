import { View } from 'react-native';
import { HOUSES } from '../game/data.ts';
import { cash, short } from '../game/format.ts';
import { income, larpPower, nextHouse, type GameState } from '../game/logic.ts';
import { Bar, Box, C, T } from './kit';

function Stat({ label, value, color, flex }: { label: string; value: string; color: string; flex: number }) {
  return (
    <Box style={{ flex, paddingVertical: 5, paddingHorizontal: 9 }}>
      <T size={13} color={C.dim} numberOfLines={1} adjustsFontSizeToFit>{label}</T>
      <T size={22} color={color} numberOfLines={1} adjustsFontSizeToFit>{value}</T>
    </Box>
  );
}

export function TopBar({ s }: { s: GameState }) {
  const lp = larpPower(s), next = nextHouse(s);
  return (
    <View style={{ backgroundColor: C.bg, padding: 8, gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        <Stat flex={1.1} label="Cash" value={cash(s.money)} color={C.money} />
        <Stat flex={1.1} label="Per second" value={cash(income(s))} color={C.gold} />
        <Stat flex={1.15} label="Larp power" value={short(lp)} color={C.larp} />
      </View>
      <View style={{ paddingHorizontal: 4, gap: 3 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <T size={14} numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>{HOUSES[s.house].name}</T>
          <T size={14} color={C.dim} style={{ flexShrink: 0 }}>{next ? `${next.name}: ${short(Math.min(lp, next.lp))}/${short(next.lp)}` : 'Peak larp'}</T>
        </View>
        <Bar value={next ? lp / next.lp : 1} color={C.larp} />
      </View>
    </View>
  );
}
