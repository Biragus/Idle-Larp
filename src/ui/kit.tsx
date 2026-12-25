import type { ReactNode } from 'react';
import { Image, Pressable, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import { ART, type ArtName } from '../art';

export const C = {
  ink: '#17121f', bg: '#211a2e', panel: '#2e2540', raised: '#3d3254', line: '#54466f',
  text: '#fff3e0', dim: '#bfb2d1', money: '#8df07c', larp: '#ff8ac6', gold: '#ffd84a',
  buy: '#3f9f58', buyLo: '#276b3b', off: '#443a58', offLo: '#352c47', bad: '#e8384f', badLo: '#9c2235',
};
export const FONT = 'Jersey15_400Regular';
/** Jersey runs small for its point size. */
const FONT_SCALE = 1.25;

export function T({ size = 15, color = C.text, style, ...rest }: TextProps & { size?: number; color?: string }) {
  return <Text maxFontSizeMultiplier={1.2} {...rest} style={[{ fontFamily: FONT, fontSize: Math.round(size * FONT_SCALE), lineHeight: Math.round(size * 1.3), color }, style]} />;
}

export function Icon({ name, size = 36 }: { name: string; size?: number }) {
  return <Image source={ART[`icon_${name}` as ArtName]} style={{ width: size, height: size }} />;
}

export function Box({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: C.panel, borderWidth: 3, borderColor: C.ink, borderBottomWidth: 5, padding: 10 }, style]}>{children}</View>;
}

export function Bar({ value, color }: { value: number; color: string }) {
  return (
    <View style={{ height: 12, backgroundColor: C.ink, padding: 3 }}>
      <View style={{ height: 6, width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }} />
    </View>
  );
}

export function Btn({ label, sub, onPress, disabled, tone = 'buy', style, accessibilityLabel }: {
  label: string; sub?: string; onPress: () => void; disabled?: boolean; tone?: 'buy' | 'bad' | 'plain'; style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
}) {
  const [hi, lo] = disabled ? [C.off, C.offLo] : tone === 'bad' ? [C.bad, C.badLo] : tone === 'plain' ? [C.raised, C.line] : [C.buy, C.buyLo];
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [{
        minHeight: 46, minWidth: 92, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center',
        backgroundColor: hi, borderWidth: 3, borderColor: C.ink, borderBottomWidth: pressed ? 3 : 6, borderBottomColor: pressed ? C.ink : lo,
        transform: [{ translateY: pressed ? 2 : 0 }],
      }, style]}
    >
      <T size={16} color={disabled ? C.dim : '#ffffff'} numberOfLines={1}>{label}</T>
      {sub ? <T size={13} color={disabled ? C.dim : '#ffffff'} numberOfLines={1}>{sub}</T> : null}
    </Pressable>
  );
}

/** A row of small either/or buttons. */
export function Choice<V extends string | number>({ options, value, onPick }: { options: [V, string][]; value: V; onPick: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {options.map(([v, label]) => (
        <Pressable key={v} onPress={() => onPick(v)} accessibilityRole="button" accessibilityState={{ selected: v === value }}
          hitSlop={4} style={{ minWidth: 48, height: 38, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.ink, backgroundColor: v === value ? C.gold : C.panel }}>
          <T size={15} color={v === value ? C.ink : C.dim}>{label}</T>
        </Pressable>
      ))}
    </View>
  );
}
