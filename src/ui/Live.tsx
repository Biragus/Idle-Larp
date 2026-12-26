import { memo, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, View } from 'react-native';
import { ART, BOX, type ArtName } from '../art';
import type { Keys, Part, Reaction } from './reactions';

/** Rounds off the starts and stops between keys. The native driver only knows straight lines, so this adds points. */
function smooth(keys: Keys): Keys {
  const out: Keys = [keys[0]];
  for (let i = 1; i < keys.length; i++) {
    const [t0, a] = keys[i - 1], [t1, b] = keys[i];
    if (a !== b && t1 - t0 > 0.02) for (const k of [0.2, 0.4, 0.6, 0.8]) out.push([t0 + (t1 - t0) * k, a + (b - a) * k * k * (3 - 2 * k)]);
    out.push([t1, b]);
  }
  return out;
}

const Piece = memo(function Piece({ part, scale, v }: { part: Part; scale: number; v: Animated.Value }) {
  const [bx, by, w, h] = BOX[part.art]!;
  const x = part.at ? part.at[0] - w / 2 : bx, y = part.at ? part.at[1] - h / 2 : by;
  const run = (keys: Keys, k = 1, plain?: boolean) => {
    const all = plain ? keys : smooth(keys);
    return v.interpolate({ inputRange: all.map((p) => p[0]), outputRange: all.map((p) => p[1] * k) });
  };
  const px = ((part.pivot?.[0] ?? 0.5) - 0.5) * w * scale, py = ((part.pivot?.[1] ?? 0.5) - 0.5) * h * scale;
  const transform: object[] = [];
  if (part.x) transform.push({ translateX: run(part.x, scale) });
  if (part.y) transform.push({ translateY: run(part.y, scale) });
  if (part.turn || part.size || part.wide || part.tall) {
    if (px || py) transform.push({ translateX: px }, { translateY: py });
    if (part.turn) { const all = smooth(part.turn); transform.push({ rotate: v.interpolate({ inputRange: all.map((p) => p[0]), outputRange: all.map((p) => `${p[1]}deg`) }) }); }
    if (part.size) transform.push({ scale: run(part.size) });
    if (part.wide) transform.push({ scaleX: run(part.wide) });
    if (part.tall) transform.push({ scaleY: run(part.tall) });
    if (px || py) transform.push({ translateX: -px }, { translateY: -py });
  }
  const [cx, cy, cw, ch] = part.clip ?? [0, 0, 0, 0];
  const image = (
    <Animated.Image source={ART[part.art]} fadeDuration={0}
      style={{ position: 'absolute', left: (x - cx) * scale, top: (y - cy) * scale, width: w * scale, height: h * scale, opacity: part.fade ? run(part.fade, 1, true) : 1, transform: transform as any }} />
  );
  return part.clip ? <View style={{ position: 'absolute', left: cx * scale, top: cy * scale, width: cw * scale, height: ch * scale, overflow: 'hidden' }}>{image}</View> : image;
});

/** The things on screen that react to a tap, by picture. Calling one starts it; false when it is already going. */
export const lives = new Map<ArtName, () => boolean>();

/** Fast tapping on one spot should not set it off again and again. */
const REST_MS = 1200;

/** One of his things, with the pieces it needs to react to a tap. They stay mounted, so starting never flashes. */
export const Live = memo(function Live({ name, scale, reaction }: { name: ArtName; scale: number; reaction: Reaction }) {
  const v = useRef(new Animated.Value(0)).current;
  const [on, setOn] = useState(false);
  const busy = useRef(false);
  useEffect(() => {
    lives.set(name, () => {
      if (busy.current) return false;
      busy.current = true;
      setOn(true);
      return true;
    });
    return () => { lives.delete(name); };
  }, [name]);
  useEffect(() => {
    if (!on) return;
    v.setValue(0);
    const run = Animated.timing(v, { toValue: 1, duration: reaction.ms, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' });

    run.start(() => { setOn(false); setTimeout(() => { busy.current = false; }, REST_MS); });
    return () => run.stop();
  }, [on]);
  const [x, y, w, h] = BOX[name]!;
  return (
    <>
      <Animated.Image source={ART[name]} fadeDuration={0} style={{ position: 'absolute', left: x * scale, top: y * scale, width: w * scale, height: h * scale, opacity: on ? 0 : 1 }} />
      <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, opacity: on ? 1 : 0 }}>
        {reaction.parts.map((p, i) => <Piece key={i} part={p} scale={scale} v={v} />)}
      </View>
    </>
  );
});
