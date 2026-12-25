import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Platform, View, type GestureResponderEvent } from 'react-native';
import { ART, SCENE_H, SCENE_W, type ArtName } from '../art';
import { HOUSES } from '../game/data.ts';
import { cash } from '../game/format.ts';
import { bodyStage, income, tap, tapValue, type GameState } from '../game/logic.ts';
import { act, feedback } from '../store';
import { C, FONT, T } from './kit';

/** When the view is shorter than the room, centre on the desk but never cut off his head. */
const FOCUS_Y = 124;
const HEAD_Y = 70;
const NATIVE = Platform.OS !== 'web';

/** Sprites for this state, back to front. Every sprite is a full-scene layer. */
export function layers(s: GameState, frame: 0 | 1): ArtName[] {
  const has = (id: string) => s.items.includes(id);
  const own = (...ids: string[]) => ids.filter(has).map((id) => `item_${id}` as ArtName);
  const body = bodyStage(s);
  const outfit = has('suit') ? 3 : has('quarterzip') ? 2 : has('hoodie') ? 1 : 0;
  const face = body < 2 ? 0 : body;
  const flag = (id: string) => (has(id) ? 1 : 0);
  return [
    `room_${HOUSES[s.house].id}` as ArtName,
    ...own('neon', 'lambo', 'jet', 'plaque', 'leds', 'plant'),
    `chair_${flag('chair')}` as ArtName,
    'desk',
    `body_${body}_${outfit}_${frame}` as ArtName,
    ...(has('watch') ? [`watch_${frame}` as ArtName] : []),
    `head_${face}_${flag('fade')}_${flag('skincare')}_${flag('shades')}` as ArtName,
    ...(has('shower') ? [] : [`flies_${frame}` as ArtName]),
    ...own('monitor', 'ringlight'), 'laptop', 'glow',
    ...own('keyboard', 'plunge', 'cash', 'lion'),
  ];
}

type Pop = { id: number; x: number; y: number; text: string };

function Popup({ pop, done }: { pop: Pop; done: (id: number) => void }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 750, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE }).start(() => done(pop.id));
  }, []);
  return (
    <Animated.Text style={{
      position: 'absolute', left: pop.x - 60, top: pop.y - 40, width: 120, textAlign: 'center', pointerEvents: 'none',
      fontFamily: FONT, fontSize: 32, color: C.money, textShadowColor: C.ink, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0.1,
      opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) }],
    }}>{pop.text}</Animated.Text>
  );
}

export function Scene({ s }: { s: GameState }) {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [frame, setFrame] = useState<0 | 1>(0);
  const [pops, setPops] = useState<Pop[]>([]);
  const nextId = useRef(0);
  const working = income(s) > 0;

  useEffect(() => {
    if (!working) return;
    const t = setInterval(() => setFrame((f) => (f ? 0 : 1)), 350);
    return () => clearInterval(t);
  }, [working]);

  const scale = Math.max(box.w / SCENE_W, box.h / SCENE_H);
  const w = SCENE_W * scale, h = SCENE_H * scale;
  const top = Math.min(0, Math.max(box.h - h, box.h / 2 - FOCUS_Y * scale, -HEAD_Y * scale));

  const grind = (x = box.w / 2, y = box.h / 2) => {
    const text = '+' + cash(tapValue(s));
    act(tap);
    feedback('tap');
    setFrame((f) => (f ? 0 : 1));
    setPops((p) => [...p.slice(-11), { id: nextId.current++, x, y, text }]);
  };

  // Raw touches rather than Pressable: Pressable drops taps when you mash or use two thumbs.
  const input = Platform.OS === 'web'
    ? {
        tabIndex: 0 as const,
        onPointerDown: (e: any) => grind(e.nativeEvent.offsetX, e.nativeEvent.offsetY),
        onKeyDown: (e: any) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) grind(); },
      }
    : {
        onTouchStart: (e: GestureResponderEvent) => e.nativeEvent.changedTouches.forEach((t) => grind(t.locationX, t.locationY)),
        accessible: true,
        accessibilityActions: [{ name: 'activate' as const }], onAccessibilityAction: () => grind(),
      };

  return (
    <View
      testID="scene" role="button" aria-label="Grind on the laptop to earn money"
      {...input}
      style={{ flex: 1, overflow: 'hidden', backgroundColor: C.ink }}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {box.w > 0 && (
        <View style={{ position: 'absolute', left: (box.w - w) / 2, top, width: w, height: h, pointerEvents: 'none' }}>
          {/* Both typing frames stay mounted so swapping never flashes. */}
          {layers(s, 0).map((name, i) => {
            const other = layers(s, 1)[i];
            const img = (n: ArtName, on: boolean) => <Image key={n} source={ART[n]} fadeDuration={0} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, opacity: on ? 1 : 0 }} />;
            return other === name ? img(name, true) : [img(name, frame === 0), img(other, frame === 1)];
          })}
        </View>
      )}
      {s.taps < 5 && (
        <View style={{ position: 'absolute', top: 14, left: 0, right: 0, alignItems: 'center', pointerEvents: 'none' }}>
          <View style={{ backgroundColor: C.ink, paddingHorizontal: 12, paddingVertical: 6 }}><T size={18}>Tap to grind</T></View>
        </View>
      )}
      {pops.map((p) => <Popup key={p.id} pop={p} done={(id) => setPops((a) => a.filter((q) => q.id !== id))} />)}
    </View>
  );
}
