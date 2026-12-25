import { memo, useCallback, useEffect, useRef, useState, type Ref, useImperativeHandle } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import { ART, BOX, SCENE_H, SCENE_W, type ArtName } from '../art';
import { HOUSES } from '../game/data.ts';
import { cash } from '../game/format.ts';
import { bodyStage, income, tap, tapValue, type GameState } from '../game/logic.ts';
import { act, feedback, getState, useGame } from '../store';
import { C, FONT, T } from './kit';

/** When the view is shorter than the room, centre on the desk but never cut off his head. */
const FOCUS_Y = 124;
const HEAD_Y = 70;
const WEB = Platform.OS === 'web';

/** Sprites for this state, back to front. */
function layers(s: GameState, frame: 0 | 1): ArtName[] {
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

const Sprite = memo(function Sprite({ name, scale, on }: { name: ArtName; scale: number; on: boolean }) {
  const [x, y, w, h] = BOX[name]!;
  return <Image source={ART[name]} fadeDuration={0} style={{ position: 'absolute', left: x * scale, top: y * scale, width: w * scale, height: h * scale, opacity: on ? 1 : 0 }} />;
});

const Room = memo(function Room({ scale, frame }: { scale: number; frame: 0 | 1 }) {
  const [a, b] = useGame((s) => `${layers(s, 0)}|${layers(s, 1)}`).split('|').map((l) => l.split(',') as ArtName[]);
  // Both typing frames stay mounted so swapping never flashes.
  return a.map((name, i) => (b[i] === name
    ? <Sprite key={name} name={name} scale={scale} on />
    : [<Sprite key={name} name={name} scale={scale} on={frame === 0} />, <Sprite key={b[i]} name={b[i]} scale={scale} on={frame === 1} />]));
});

// ---------------------------------------------------------------- "+$1" popups

const POP_MS = 750;
const MAX_POPS = 10;
type Pop = { id: number; x: number; y: number; text: string };
type PopsRef = { add: (x: number, y: number, text: string) => void };

const st = StyleSheet.create({
  pop: { position: 'absolute', width: 160, textAlign: 'center', pointerEvents: 'none', fontFamily: FONT, fontSize: 32, color: C.money, textShadowColor: C.ink, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0.1 },
  // Browsers animate this without touching JavaScript; native uses the native driver below.
  webPop: {
    animationDuration: `${POP_MS}ms`, animationTimingFunction: 'ease-out', animationFillMode: 'forwards',
    animationKeyframes: { '0%': { opacity: 1, transform: 'translateY(0px)' }, '60%': { opacity: 1 }, '100%': { opacity: 0, transform: 'translateY(-70px)' } },
  } as object,
});

const Popup = memo(function Popup({ pop }: { pop: Pop }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!WEB) Animated.timing(v, { toValue: 1, duration: POP_MS, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, []);
  const motion = WEB ? st.webPop : {
    opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) }],
  };
  return <Animated.Text style={[st.pop, { left: pop.x - 80, top: pop.y - 40 }, motion]}>{pop.text}</Animated.Text>;
});

/** Keeps its own state, so a tap never re-renders the room. */
function Pops({ ref }: { ref: Ref<PopsRef> }) {
  const [pops, setPops] = useState<Pop[]>([]);
  const id = useRef(0);
  useImperativeHandle(ref, () => ({
    add(x, y, text) {
      const pop = { id: id.current++, x, y, text };
      setPops((p) => [...p.slice(1 - MAX_POPS), pop]);
      setTimeout(() => setPops((p) => p.filter((q) => q !== pop)), POP_MS);
    },
  }), []);
  return pops.map((p) => <Popup key={p.id} pop={p} />);
}

// ---------------------------------------------------------------- the scene

export const Scene = memo(function Scene() {
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [frame, setFrame] = useState<0 | 1>(0);
  const pops = useRef<PopsRef>(null);
  const working = useGame((s) => income(s) > 0);
  const hint = useGame((s) => s.taps < 5);

  useEffect(() => {
    if (!working) return;
    const t = setInterval(() => setFrame((f) => (f ? 0 : 1)), 350);
    return () => clearInterval(t);
  }, [working]);

  const scale = Math.max(box.w / SCENE_W, box.h / SCENE_H);
  const w = SCENE_W * scale, h = SCENE_H * scale;
  const top = Math.min(0, Math.max(box.h - h, box.h / 2 - FOCUS_Y * scale, -HEAD_Y * scale));

  const grind = useCallback((x: number, y: number) => {
    const text = '+' + cash(tapValue(getState()));
    act(tap);
    feedback('tap');
    setFrame((f) => (f ? 0 : 1));
    pops.current?.add(x, y, text);
  }, []);
  const grindCentre = () => grind(box.w / 2, box.h / 2);

  // Raw touches rather than Pressable: Pressable drops taps when you mash or use two thumbs.
  const input = WEB
    ? {
        tabIndex: 0 as const,
        onPointerDown: (e: any) => grind(e.nativeEvent.offsetX, e.nativeEvent.offsetY),
        onKeyDown: (e: any) => { if (!e.repeat && (e.key === ' ' || e.key === 'Enter')) grindCentre(); },
      }
    : {
        onTouchStart: (e: GestureResponderEvent) => e.nativeEvent.changedTouches.forEach((t) => grind(t.locationX, t.locationY)),
        accessible: true,
        accessibilityActions: [{ name: 'activate' as const }], onAccessibilityAction: grindCentre,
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
          <Room scale={scale} frame={frame} />
        </View>
      )}
      {hint && (
        <View style={{ position: 'absolute', top: 14, left: 0, right: 0, alignItems: 'center', pointerEvents: 'none' }}>
          <View style={{ backgroundColor: C.ink, paddingHorizontal: 12, paddingVertical: 6 }}><T size={18}>Tap to grind</T></View>
        </View>
      )}
      <Pops ref={pops} />
    </View>
  );
});
