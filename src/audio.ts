// iOS and Android. Browsers use audio.web.ts, which has the same exports.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { AppState } from 'react-native';

const SFX = {
  tap: require('../assets/sound/tap.wav'),
  buy: require('../assets/sound/buy.wav'),
  big: require('../assets/sound/big.wav'),
  offer: require('../assets/sound/offer.wav'),
  exposed: require('../assets/sound/exposed.wav'),
};
export type Sfx = keyof typeof SFX;

/** Taps overlap when you mash, so they rotate through several players. */
const VOICES: Record<Sfx, number> = { tap: 5, buy: 2, big: 1, offer: 1, exposed: 1 };
const pools: Partial<Record<Sfx, { players: AudioPlayer[]; next: number }>> = {};

let music: AudioPlayer | null = null;
let wanted = false;
let holds = 0;

// Respect the silent switch, and play alongside the player's own music.
setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false }).catch(() => {});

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
