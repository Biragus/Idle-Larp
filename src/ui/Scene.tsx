import { memo, useCallback, useEffect, useRef, useState, type Ref, useImperativeHandle } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import { ART, BOX, SCENE_H, SCENE_W, type ArtName } from '../art';
import { HOUSES, HUSTLES, ITEMS, STAGES, stageOf, type Stage } from '../game/data.ts';
import { cash } from '../game/format.ts';
import { bodyStage, income, levelOf, placeName, stageNow, tap, tapValue, type GameState } from '../game/logic.ts';
import { act, chime, feedback, getState, useGame } from '../store';
import { C, FONT, T } from './kit';
import { Live, lives } from './Live';
import { REACTIONS, type Reaction } from './reactions';

/** Every stage after Home has a background this wide (20 extra on each side), and keeps what matters inside the middle SAFE_W. */
const WIDE = SCENE_W + 40, SAFE_W = 130;
/** Per stage after Home: the first row worth showing, and what to centre on when a menu leaves too little room for all of it. */
const VIEW = [{ first: 4, focus: 128 }, { first: 22, focus: 130 }, { first: 3, focus: 114 }, { first: 0, focus: 120 }, { first: 2, focus: 122 }];

/** How big to draw the scene, and which row goes at the top of the view. */
function fit(w: number, h: number, stage: number) {
  if (!stage) { // his room is a close-up: fill the view, and never cut off his head
    const scale = Math.max(w / SCENE_W, h / SCENE_H), rows = h / scale;
    return { scale, row: Math.max(0, Math.min(SCENE_H - rows, 124 - rows / 2, 70)) };
  }
  const { first, focus } = VIEW[stage - 1], need = SCENE_H - first;
  // As big as possible with everything in view, but never so small that the background runs out.
  const scale = Math.max(w / WIDE, h / SCENE_H, Math.min(w / SAFE_W, h / need)), rows = h / scale;
  const row = rows >= need ? first - (rows - need) / 2 : focus - rows / 2;
  return { scale, row: Math.max(0, Math.min(SCENE_H - rows, row)) };
}
const WEB = Platform.OS === 'web';

const outfitOf = (has: (id: string) => boolean) => (has('suit') ? 3 : has('quarterzip') ? 2 : has('hoodie') ? 1 : 0);

function roomLayers(s: GameState, frame: 0 | 1): ArtName[] {
  const has = (id: string) => s.items.includes(id);
  const own = (...ids: string[]) => ids.filter(has).map((id) => `item_${id}` as ArtName);
  const body = bodyStage(s);
  const outfit = outfitOf(has);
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

/** Businesses get a taller building at this level. */
const TALL = 25;

/** Shorthands for the big screens: things owned, places built, and one building per business. */
function owned(s: GameState) {
  const has = (id: string) => s.items.includes(id);
  const built = (id: string) => s.house >= HOUSES.findIndex((h) => h.id === id);
  return {
    has,
    own: (...ids: string[]) => ids.filter(has).map((id) => `item_${id}` as ArtName),
    place: (...ids: string[]) => ids.filter(built).map((id) => `place_${id}` as ArtName),
    works: (stage: Stage, art: string) => HUSTLES.filter((h) => stageOf(h) === stage)
      .flatMap((h, i) => (levelOf(s, h) ? [`${art}_${i}_${levelOf(s, h) >= TALL ? 1 : 0}` as ArtName] : [])),
  };
}

function cityLayers(s: GameState, frame: 0 | 1): ArtName[] {
  const { has, own, place, works } = owned(s);
  return [
    'city_sky',
    ...(has('fireworks') ? [`fireworks_${frame}` as ArtName] : []), ...own('blimp', 'bigjet'),
    ...place('downtown'), ...own('screen', 'wheel', 'hq', 'biceps', 'stadium', 'airport'),
    ...(has('statue') ? [`statue_${outfitOf(has)}` as ArtName, ...own('lasers')] : []),
    ...own('monorail'), ...works(1, 'co'), ...own('dome'), has('taxis') ? 'item_taxis' : `cars_${frame}`,
    ...own('lighthouse', 'park', 'cannon', 'billboard'), ...place('harbour', 'city'), ...own('yacht', 'bridge'),
  ];
}

function countryLayers(s: GameState, frame: 0 | 1): ArtName[] {
  const { own, place, works } = owned(s);
  return [
    'land', ...own('highways'), ...place('farmbelt'), ...own('crops', 'ringwall', 'volcano', 'flag', 'mount', 'launchpad', 'money', 'train'),
    ...works(2, 'industry'), ...own('anthem'), ...place('capital'), ...own('larpland', 'town', 'interns', 'weather'),
    `boats_${frame}`, ...place('country'),
  ];
}

function worldLayers(s: GameState, frame: 0 | 1): ArtName[] {
  const { own, place, works } = owned(s);
  return [
    'space', ...own('goldenhour', 'moon', 'alienboard', 'comet', 'elevator'), ...place('orbit'),
    ...works(3, 'empire'), ...own('aurora'),
    'planet', ...own('pinksea'), `lights_${frame}`, ...place('seas'),
    ...own('smile', 'planetshades', 'goldyou', 'ring', 'satellites', 'station', 'orbitlambo'), ...place('world'),
  ];
}

function galaxyLayers(s: GameState, frame: 0 | 1): ArtName[] {
  const { own, place, works } = owned(s);
  return [
    'deepspace', ...own('galaxychain', 'starname', 'nebulaface', 'supernova', 'starlogo', 'pluto', 'lampshade', 'spaceyacht'),
    'galaxy', ...own('andromeda'), `twinkle_${frame}`, ...place('spiral', 'core'), ...own('infinitypool', 'beltbuckle'),
    ...works(4, 'federation'), ...own('ufos', 'alienfans', 'wormhole'), ...place('galaxy'),
  ];
}

function universeLayers(s: GameState, frame: 0 | 1): ArtName[] {
  const { own, place, works } = owned(s);
  return [
    'voidspace', `sparks_${frame}`, ...own('giantyou', 'halo', 'goldinfinity', 'spares', 'dice', 'timewatch', 'parking', 'rainbow'),
    'bubble', ...own('bigbang', 'autograph', 'snowglobe'), ...works(5, 'reality'), ...own('crown', 'hands'),
    ...place('outside'), ...own('boxcat'), ...place('edge', 'universe'),
  ];
}

/** Sprites for this state, back to front. */
const LAYERS = [roomLayers, cityLayers, countryLayers, worldLayers, galaxyLayers, universeLayers];
const layers = (s: GameState, frame: 0 | 1) => LAYERS[stageNow(s)](s, frame);

type SignAt = { id: string; box: [x: number, y: number, w: number, h: number]; size: number };
/** Names written over blank signs in the art, per stage. A thing's sign shows once it is owned. */
const SIGNS: SignAt[][] = [
  [],
  [{ id: 'city', box: [9, 163, 37, 8.5], size: 7 }],
  [{ id: 'country', box: [45, 190, 54, 10], size: 9 }, { id: 'town', box: [94.5, 177.5, 34, 6], size: 5.5 }],
  [{ id: 'world', box: [32, 187, 80, 11], size: 11 }],
  [{ id: 'galaxy', box: [32, 187, 80, 11], size: 11 }],
  [{ id: 'universe', box: [32, 187, 80, 11], size: 11 }],
];

/** Shrinks to fit its sign. */
function Sign({ id, box: [x, y, w, h], size, scale }: SignAt & { scale: number }) {
  const text = useGame((s) => {
    const item = ITEMS.find((i) => i.id === id);
    return item && !s.items.includes(id) ? '' : placeName(item ?? HOUSES.find((p) => p.id === id)!, s.name);
  });
  if (!text) return null;
  const fit = Math.min(size * scale, ((w - 2) * scale) / (text.length * 0.44));
  return (
    <View style={{ position: 'absolute', left: x * scale, top: y * scale, width: w * scale, height: h * scale, alignItems: 'center', justifyContent: 'center' }}>
      <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: FONT, fontSize: fit, lineHeight: fit * 1.05, color: '#ffffff' }}>{text}</Text>
    </View>
  );
}

const Sprite = memo(function Sprite({ name, scale, on }: { name: ArtName; scale: number; on: boolean }) {
  const [x, y, w, h] = BOX[name]!;
  return <Image source={ART[name]} fadeDuration={0} style={{ position: 'absolute', left: x * scale, top: y * scale, width: w * scale, height: h * scale, opacity: on ? 1 : 0 }} />;
});

const reactionOf = (name: ArtName): Reaction | undefined => (name.startsWith('item_') ? REACTIONS[name.slice(5)] : undefined);

/** Sets off the thing at this spot of the scene, if there is one. Where two overlap, the smaller wins. */
function poke(x: number, y: number): { reaction: Reaction; top: [number, number] } | null {
  let best: { name: ArtName; area: number; top: [number, number] } | null = null;
  for (const name of lives.keys()) {
    for (const [bx, by, w, h] of reactionOf(name)!.hit ?? [BOX[name]!]) {
      if (x < bx - 2 || x > bx + w + 2 || y < by - 2 || y > by + h + 2) continue;
      if (!best || w * h < best.area) best = { name, area: w * h, top: [bx + w / 2, by] };
    }
  }
  return best && lives.get(best.name)!() ? { reaction: reactionOf(best.name)!, top: best.top } : null;
}

const Room = memo(function Room({ scale, frame }: { scale: number; frame: 0 | 1 }) {
  const [a, b] = useGame((s) => `${layers(s, 0)}|${layers(s, 1)}`).split('|').map((l) => l.split(',') as ArtName[]);
  // Both typing frames stay mounted so swapping never flashes.
  return a.map((name, i) => (reactionOf(name)
    ? <Live key={name} name={name} scale={scale} reaction={reactionOf(name)!} />
    : b[i] === name ? <Sprite key={name} name={name} scale={scale} on />
    : [<Sprite key={name} name={name} scale={scale} on={frame === 0} />, <Sprite key={b[i]} name={b[i]} scale={scale} on={frame === 1} />]));
});

// ---------------------------------------------------------------- "+$1" popups

const POP_MS = 750;
const SAY_MS = 1700;
const MAX_POPS = 10;
/** `say` is a line from one of his things: smaller, slower, on a dark tag. */
type Pop = { id: number; x: number; y: number; text: string; say?: boolean };
type PopsRef = { add: (x: number, y: number, text: string, say?: boolean) => void };

const st = StyleSheet.create({
  pop: { position: 'absolute', width: 160, textAlign: 'center', pointerEvents: 'none', fontFamily: FONT, fontSize: 32, color: C.money, textShadowColor: C.ink, textShadowOffset: { width: 2, height: 2 }, textShadowRadius: 0.1 },
  say: { position: 'absolute', width: 240, alignItems: 'center', pointerEvents: 'none' },
  sayText: { fontFamily: FONT, fontSize: 19, color: C.text, backgroundColor: C.ink, paddingHorizontal: 8, paddingVertical: 3 },
  // Browsers animate this without touching JavaScript; native uses the native driver below.
  webPop: {
    animationDuration: `${POP_MS}ms`, animationTimingFunction: 'ease-out', animationFillMode: 'forwards',
    animationKeyframes: { '0%': { opacity: 1, transform: 'translateY(0px)' }, '60%': { opacity: 1 }, '100%': { opacity: 0, transform: 'translateY(-70px)' } },
  } as object,
});

const Popup = memo(function Popup({ pop }: { pop: Pop }) {
  const v = useRef(new Animated.Value(0)).current, ms = pop.say ? SAY_MS : POP_MS;
  useEffect(() => {
    if (!WEB) Animated.timing(v, { toValue: 1, duration: ms, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, []);
  const motion = WEB ? [st.webPop, pop.say && { animationDuration: `${SAY_MS}ms` } as object] : {
    opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -70] }) }],
  };
  if (pop.say) return <Animated.View style={[st.say, { left: pop.x - 120, top: pop.y - 30 }, motion]}><Text allowFontScaling={false} style={st.sayText}>{pop.text}</Text></Animated.View>;
  return <Animated.Text style={[st.pop, { left: pop.x - 80, top: pop.y - 40 }, motion]}>{pop.text}</Animated.Text>;
});

/** Keeps its own state, so a tap never re-renders the room. */
function Pops({ ref }: { ref: Ref<PopsRef> }) {
  const [pops, setPops] = useState<Pop[]>([]);
  const id = useRef(0);
  useImperativeHandle(ref, () => ({
    add(x, y, text, say) {
      const pop = { id: id.current++, x, y, text, say };
      // one line at a time, so they never talk over each other
      setPops((p) => [...(say ? p.filter((q) => !q.say) : p).slice(1 - MAX_POPS), pop]);
      setTimeout(() => setPops((p) => p.filter((q) => q !== pop)), say ? SAY_MS : POP_MS);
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
  const stage = useGame(stageNow);
  const hint = useGame((s) => s.taps < 5);

  useEffect(() => {
    if (!working) return;
    const t = setInterval(() => setFrame((f) => (f ? 0 : 1)), 350);
    return () => clearInterval(t);
  }, [working]);

  const { scale, row } = fit(box.w, box.h, stage);
  const w = SCENE_W * scale, h = SCENE_H * scale;

  const view = useRef({ scale, left: 0, top: 0, w: 0 });
  view.current = { scale, left: (box.w - w) / 2, top: -row * scale, w: box.w };

  const grind = useCallback((x: number, y: number) => {
    const text = '+' + cash(tapValue(getState()));
    act(tap);
    feedback('tap');
    setFrame((f) => (f ? 0 : 1));
    pops.current?.add(x, y, text);
    const { scale, left, top, w } = view.current, hit = poke((x - left) / scale, (y - top) / scale);
    if (!hit) return;
    chime(hit.reaction.sfx);
    const { say } = hit.reaction;
    if (!say) return;
    // keep it on screen, and near the top clear of the buttons in the corners
    const above = Math.max(70, top + hit.top[1] * scale), edge = Math.min(w / 2, above < 160 ? 170 : 110);
    pops.current?.add(Math.max(edge, Math.min(w - edge, left + hit.top[0] * scale)), above, say[Math.floor(Math.random() * say.length)], true);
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
      testID="scene" role="button" aria-label={stage ? `Tap your ${STAGES[stage].name.toLowerCase()} to earn money` : 'Grind on the laptop to earn money'}
      {...input}
      style={{ flex: 1, overflow: 'hidden', backgroundColor: C.ink }}
      onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {box.w > 0 && (
        <View style={{ position: 'absolute', left: (box.w - w) / 2, top: -row * scale, width: w, height: h, pointerEvents: 'none' }}>
          <Room scale={scale} frame={frame} />
          {SIGNS[stage].map((sign) => <Sign key={sign.id} {...sign} scale={scale} />)}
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
