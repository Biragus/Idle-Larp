import { memo, useEffect, useState } from 'react';
import { Image, Pressable, useWindowDimensions, View } from 'react-native';
import { ART, type ArtName } from '../art';
import { HOUSES } from '../game/data.ts';
import { album, FIRST_LOOK, LOOKS } from '../game/looks.ts';
import { placeName } from '../game/logic.ts';
import { act, getState, save, useGame } from '../store';
import { Btn, C, T } from './kit';
import { Sheet } from './Overlay';

/** His face in the corner, from the city on. The dot means he has a new look. */
export const PortraitButton = memo(function PortraitButton({ onOpen }: { onOpen: () => void }) {
  const { house, fresh } = useGame((s) => ({ house: s.house, fresh: s.house > s.look }));
  if (house < FIRST_LOOK) return null;
  return (
    <Pressable testID="portrait" onPress={onOpen} hitSlop={8} accessibilityRole="button" accessibilityLabel={`See yourself: ${LOOKS[HOUSES[house].id].title}${fresh ? ', new look' : ''}`}
      style={{ position: 'absolute', right: 8, top: 8, borderWidth: 3, borderColor: C.gold, backgroundColor: C.ink }}>
      <Image source={ART[`mini_${HOUSES[house].id}` as ArtName]} style={{ width: 44, height: 44 }} />
      {fresh && <View style={{ position: 'absolute', top: -6, right: -6, width: 14, height: 14, backgroundColor: C.money, borderWidth: 2, borderColor: C.ink }} />}
    </Pressable>
  );
});

export function PortraitSheet({ onClose }: { onClose: () => void }) {
  const { house, name } = useGame((s) => ({ house: s.house, name: s.name }));
  const all = album(house);
  const [at, setAt] = useState(all.length - 1);
  const [frame, setFrame] = useState(0);
  const { width, height } = useWindowDimensions();
  useEffect(() => { if (getState().look !== house) { act((s) => ({ ...s, look: house })); save(); } }, [house]);
  useEffect(() => { const t = setInterval(() => setFrame((f) => 1 - f), 550); return () => clearInterval(t); }, []);
  const place = all[at], look = LOOKS[place.id];
  // The picture is 112 by 128; leave room for the words and buttons on small phones.
  const w = Math.min(336, width - 84, Math.max(140, (height - 330) * 0.875)), h = (w * 128) / 112;
  return (
    <Sheet>
      <View style={{ alignSelf: 'center', width: w + 6, height: h + 6, borderWidth: 3, borderColor: C.gold }}>
        {[0, 1].map((f) => (
          <Image key={f} source={ART[`look_${place.id}_${f}` as ArtName]} accessibilityLabel={f ? undefined : look.title} style={{ position: 'absolute', width: w, height: h, opacity: f === 0 || frame === 1 ? 1 : 0 }} />
        ))}
      </View>
      <View style={{ gap: 2, minHeight: 88 }}>
        <T size={24} color={C.gold}>{look.title}</T>
        <T size={14} color={place.accent}>{placeName(place, name)}</T>
        <T>{look.line}</T>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Btn tone="plain" label="Before" disabled={at === 0} style={{ flex: 1 }} onPress={() => setAt(at - 1)} />
        <T size={14} color={C.dim}>{`${at + 1}/${all.length}`}</T>
        <Btn tone="plain" label="After" disabled={at === all.length - 1} style={{ flex: 1 }} onPress={() => setAt(at + 1)} />
      </View>
      <Btn label="Looking good" onPress={onClose} />
    </Sheet>
  );
}
