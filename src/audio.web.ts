// Browsers: Web Audio. Restarting <audio> elements on every tap stalls phones.
// Same exports as audio.ts, which iOS and Android use.
import { Asset } from 'expo-asset';

const FILES = {
  tap: require('../assets/sound/tap.wav'),
  buy: require('../assets/sound/buy.wav'),
  big: require('../assets/sound/big.wav'),
  offer: require('../assets/sound/offer.wav'),
  exposed: require('../assets/sound/exposed.wav'),
  vroom: require('../assets/sound/vroom.wav'),
  whoosh: require('../assets/sound/whoosh.wav'),
  boom: require('../assets/sound/boom.wav'),
  twinkle: require('../assets/sound/twinkle.wav'),
  roar: require('../assets/sound/roar.wav'),
  boing: require('../assets/sound/boing.wav'),
  snap: require('../assets/sound/snap.wav'),
  music: require('../assets/sound/music.wav'),
};
export type Sfx = Exclude<keyof typeof FILES, 'music'>;

let ctx: AudioContext | null = null;
const buffers: Partial<Record<keyof typeof FILES, AudioBuffer>> = {};
let source: AudioBufferSourceNode | null = null;
let startedAt = 0;
let offset = 0;
let wanted = false;
let holds = 0;

async function bytes(uri: string): Promise<ArrayBuffer> {
  if (!uri.startsWith('data:')) return (await fetch(uri)).arrayBuffer();
  // The single-file build inlines sounds, and its page may not fetch data: links.
  const raw = atob(uri.slice(uri.indexOf(',') + 1)), out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out.buffer;
}

async function load() {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  ctx = new AudioContext();
  for (const name of Object.keys(FILES) as (keyof typeof FILES)[]) {
    try { buffers[name] = await ctx.decodeAudioData(await bytes(Asset.fromModule(FILES[name]).uri)); } catch { /* play without it */ }
  }
  sync();
}

function spawn(buffer: AudioBuffer, at = 0) {
  const s = ctx!.createBufferSource();
  s.buffer = buffer;
  s.connect(ctx!.destination);
  s.start(0, at);
  return s;
}

function sync() {
  if (!ctx) return;
  const on = wanted && !holds && !document.hidden && ctx.state === 'running';
  if (on && !source && buffers.music) {
    source = spawn(buffers.music, offset);
    source.loop = true;
    startedAt = ctx.currentTime - offset;
  } else if (!on && source) {
    offset = (ctx.currentTime - startedAt) % source.buffer!.duration;
    source.stop();
    source = null;
  }
}

export function setMusic(on: boolean) { wanted = on; sync(); }

/** Silences the music (during an ad) until the returned function is called. */
export function holdMusic() {
  let held = true;
  holds++;
  sync();
  return () => { if (held) { held = false; holds--; sync(); } };
}

export function play(name: Sfx) {
  const buffer = buffers[name];
  if (ctx?.state === 'running' && buffer) spawn(buffer);
}

if (typeof window !== 'undefined') {
  setTimeout(load, 300); // after the first paint
  // Sound may only start from a gesture, and iPhones stop it again after a call or app switch.
  const wake = () => { if (ctx && ctx.state !== 'running') ctx.resume().then(sync, () => {}); };
  for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(e, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', sync);
}
