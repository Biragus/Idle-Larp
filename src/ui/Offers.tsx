import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import * as ads from '../ads';
import { holdMusic } from '../audio';
import { cash, short } from '../game/format.ts';
import type { GameState } from '../game/logic.ts';
import { claim, FIRST_OFFER_S, offerGap, OFFER_LIFE_S, rollOffer, type Offer, type Reward } from '../game/offers.ts';
import { act, feedback, save } from '../store';
import { Bar, Btn, C, Icon, T } from './kit';
import { Sheet } from './Overlay';

/** idle: icon only. ask: the question. ad: a video is on. paid: reward received. */
type Step = 'idle' | 'ask' | 'ad' | 'paid';

const label = (r: Reward) => (r.kind === 'cash' ? `+${cash(r.amount)}` : `+${short(r.amount)} Larp Power`);

export function useOffers(s: GameState) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const [step, setStep] = useState<Step>('idle');
  const [left, setLeft] = useState(OFFER_LIFE_S);
  const [failed, setFailed] = useState(false);
  const wait = useRef(FIRST_OFFER_S);
  const game = useRef(s);
  game.current = s;

  // One-second clock: counts down to the next offer, or to this one leaving.
  useEffect(() => {
    if (step !== 'idle') return;
    const t = setInterval(() => {
      if (offer) { setLeft((n) => n - 1); return; }
      wait.current -= 1;
      if (wait.current > 30) return;
      ads.prepare();
      // No video, no icon: an offer that cannot be claimed is worse than none.
      if (wait.current > 0 || !ads.isReady()) return;
      setOffer(rollOffer(game.current));
      setLeft(OFFER_LIFE_S);
      setFailed(false);
      feedback('offer');
    }, 1000);
    return () => clearInterval(t);
  }, [offer, step]);

  const close = () => { setOffer(null); setStep('idle'); wait.current = offerGap(); };
  useEffect(() => { if (offer && step === 'idle' && left <= 0) close(); }, [offer, step, left]);

  const finish = (result: ads.AdResult) => {
    if (!offer) return;
    if (result === 'earned') {
      act((g) => claim(g, offer.reward));
      save();
      feedback('big');
      setStep('paid');
    } else {
      setFailed(result === 'unavailable');
      setStep('ask');
    }
  };
  const watch = async () => {
    setStep('ad');
    if (ads.simulated) return; // the stand-in calls finish itself
    const release = holdMusic();
    const result = await ads.showRewarded().catch((): ads.AdResult => 'unavailable');
    release();
    finish(result);
  };
  return { offer, step, left, failed, open: () => setStep('ask'), close, watch, finish };
}
type Offers = ReturnType<typeof useOffers>;

export function OfferIcon({ offers: { offer, step, left, open } }: { offers: Offers }) {
  const pop = useRef(new Animated.Value(0)).current;
  const shown = !!offer && step === 'idle';
  useEffect(() => {
    if (!shown) { pop.setValue(0); return; }
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [shown]);
  if (!offer || !shown) return null;
  return (
    <Animated.View style={{ position: 'absolute', left: 8, top: 8, transform: [{ scale: pop }] }}>
      <Pressable testID="offer" onPress={open} hitSlop={6} accessibilityRole="button" accessibilityLabel={`${offer.title}. Open bonus offer`}
        style={{ width: 62, backgroundColor: C.panel, borderWidth: 3, borderColor: C.gold, alignItems: 'center', paddingTop: 5 }}>
        <Icon name={offer.icon} size={38} />
        <View style={{ alignSelf: 'stretch', marginTop: 4 }}><Bar value={left / OFFER_LIFE_S} color={C.gold} /></View>
      </Pressable>
    </Animated.View>
  );
}

const STAND_IN_S = 5;

/** Used where AdMob cannot run (web and Expo Go), so the flow can still be played. */
function StandInAd({ done }: { done: (r: ads.AdResult) => void }) {
  const [t, setT] = useState(STAND_IN_S);
  useEffect(() => holdMusic(), []);
  useEffect(() => {
    if (t <= 0) return;
    const id = setTimeout(() => setT(t - 1), 1000);
    return () => clearTimeout(id);
  }, [t]);
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 20, backgroundColor: '#0c0911', padding: 24, justifyContent: 'center', gap: 16 }}>
      <T size={26} style={{ textAlign: 'center' }}>A video ad plays here</T>
      <T color={C.dim} style={{ textAlign: 'center' }}>This is a stand-in. Real ads only run in the installed iOS and Android app.</T>
      <Bar value={1 - t / STAND_IN_S} color={C.gold} />
      {t > 0
        ? <Btn tone="plain" label={`Skip and lose the reward (${t})`} onPress={() => done('dismissed')} />
        : <Btn label="Get the reward" onPress={() => done('earned')} />}
    </View>
  );
}

export function OfferSheets({ offers: { offer, step, failed, close, watch, finish } }: { offers: Offers }) {
  if (!offer || step === 'idle') return null;
  if (step === 'ad') return ads.simulated ? <StandInAd done={finish} /> : null;
  const paid = step === 'paid';
  const color = offer.reward.kind === 'cash' ? C.money : C.larp;
  return (
    <Sheet>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Icon name={offer.icon} size={54} />
        <T size={23} style={{ flex: 1 }}>{paid ? 'It is yours' : offer.title}</T>
      </View>
      {!paid && <T>{offer.text}</T>}
      <T size={32} color={color}>{label(offer.reward)}</T>
      {paid ? <Btn label="Back to the grind" onPress={close} /> : (
        <>
          <T color={C.dim}>{failed ? 'The video did not load. Try again in a moment.' : 'Watch a short video to get it?'}</T>
          <Btn label="Watch video" onPress={watch} />
          <Btn tone="plain" label="No thanks" onPress={close} />
        </>
      )}
    </Sheet>
  );
}
