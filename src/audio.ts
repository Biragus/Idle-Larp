// iOS and Android. Browsers use audio.web.ts, which has the same exports.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState, Platform } from 'react-native';

const SFX = {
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
};
export type Sfx = keyof typeof SFX;

/** Taps overlap when you mash, so they rotate through several players. */
const VOICES: Record<Sfx, number> = { tap: 5, buy: 2, big: 1, offer: 1, exposed: 1, vroom: 1, whoosh: 2, boom: 1, twinkle: 2, roar: 1, boing: 2, snap: 2 };
const pools: Partial<Record<Sfx, { players: AudioPlayer[]; next: number }>> = {};

let music: AudioPlayer | null = null;
let wanted = false;
let holds = 0;

// iPhones: respect the silent switch. Android: games follow the media volume, so a phone on vibrate still
// plays. Either way, play alongside the player's own music.
setAudioModeAsync({ playsInSilentMode: Platform.OS === 'android', interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});

function sync() {
  try {
    if (wanted && !holds && AppState.currentState !== 'background') {
      if (!music) {
        music = createAudioPlayer(require('../assets/sound/music.wav'));
        music.loop = true;
      }
      if (!music.playing) music.play();
    } else music?.pause();
  } catch { /* a missing audio device must never break the game */ }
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
  try {
    const pool = (pools[name] ??= { players: [], next: 0 });
    let p = pool.players[pool.next];
    if (!p) pool.players[pool.next] = p = createAudioPlayer(SFX[name]);
    else p.seekTo(0).catch(() => {});
    pool.next = (pool.next + 1) % VOICES[name];
    p.play();
  } catch { /* see sync */ }
}

AppState.addEventListener('change', sync);
