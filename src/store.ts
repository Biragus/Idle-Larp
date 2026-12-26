import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useRef, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import { play, setMusic, type Sfx } from './audio';
import { earn, income, newGame, offlineEarnings, parseSave, type GameState, type Prefs } from './game/logic.ts';

const KEY = 'idle-larp:save';
const TICK_MS = 100;
/** Gaps longer than this mean the app was asleep, so offline rules apply. */
const AWAY_S = 30;

export type Away = { seconds: number; amount: number };

let state: GameState = newGame(Date.now());
let away: Away | null = null;
let ready = false;
let last = Date.now();
const listeners = new Set<() => void>();

const publish = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const getState = () => state;

const same = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  const x = a as Record<string, unknown>, y = b as Record<string, unknown>, keys = Object.keys(x);
  return keys.length === Object.keys(y).length && keys.every((k) => Object.is(x[k], y[k]));
};

/**
 * Reads something from the game and re-renders only when it changes.
 * The clock ticks ten times a second, so select what is shown (formatted text,
 * "can afford"), never the raw state. Returns a primitive or a flat object.
 */
export function useGame<V>(select: (s: GameState) => V): V {
  const kept = useRef<{ value: V } | null>(null);
  const read = () => {
    const value = select(state);
    if (!kept.current || !same(kept.current.value, value)) kept.current = { value };
    return kept.current.value;
  };
  return useSyncExternalStore(subscribe, read, read);
}
export const useReady = () => useSyncExternalStore(subscribe, () => ready, () => ready);
export const useAway = () => useSyncExternalStore(subscribe, () => away, () => away);

/** Runs a rule on the current state. Returns whether anything changed. */
export function act(rule: (s: GameState) => GameState): boolean {
  const next = rule(state);
  if (next === state) return false;
  state = next;
  publish();
  return true;
}

export function clearAway() { away = null; publish(); }

/** Sound and vibration for something that just happened. */
export function feedback(kind: Sfx) {
  if (state.sound) play(kind);
  if (!state.haptics || Platform.OS === 'web') return;
  const p = kind === 'tap' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    : kind === 'buy' ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  p.catch(() => {});
}

/** Sound only, for things that react to a tap. */
export function chime(kind: Sfx) { if (state.sound) play(kind); }

export function save() {
  if (!ready) return;
  state = { ...state, lastSeen: Date.now() };
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

function comeBack(since: number, now: number) {
  const got = offlineEarnings({ ...state, lastSeen: since }, now);
  if (got.amount < 1) return;
  state = earn(state, got.amount);
  if (got.seconds >= 60) away = { seconds: got.seconds, amount: got.amount + (away?.amount ?? 0) };
}

function tick() {
  const now = Date.now(), dt = (now - last) / 1000;
  if (dt > AWAY_S) comeBack(last, now);
  else if (dt > 0) {
    const inc = income(state);
    if (inc > 0) state = earn(state, inc * dt);
  }
  last = now;
  publish();
}

export async function start() {
  let raw: string | null = null;
  try { raw = await AsyncStorage.getItem(KEY); } catch { /* private mode: play without saving */ }
  const now = Date.now();
  state = parseSave(raw, now) ?? newGame(now);
  if (now - state.lastSeen > AWAY_S * 1000) comeBack(state.lastSeen, now);
  ready = true;
  last = now;
  setMusic(state.music);
  publish();
}

export function setPref(key: keyof Prefs, on: boolean) {
  act((s) => ({ ...s, [key]: on }));
  if (key === 'music') setMusic(on);
  save();
}

/** Starts the clock and autosave; returns a stop function. */
export function run() {
  const t = setInterval(() => { if (ready) tick(); }, TICK_MS);
  const s = setInterval(save, 5000);
  const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') save(); });
  return () => { clearInterval(t); clearInterval(s); sub.remove(); };
}
