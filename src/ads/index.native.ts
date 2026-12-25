import { isRunningInExpoGo } from 'expo';
import { Platform } from 'react-native';
import type { RewardedAd } from 'react-native-google-mobile-ads';
import { REWARDED_UNIT } from './config';
import type { AdResult } from './index';

export type { AdResult };

/** Expo Go has no AdMob inside, and even importing the SDK there would crash. */
export const simulated: boolean = isRunningInExpoGo();

type Sdk = typeof import('react-native-google-mobile-ads');
const sdk = (): Sdk => require('react-native-google-mobile-ads');

const RETRY_MS = 60_000;
let ad: RewardedAd | null = null;
let starting: Promise<boolean> | null = null;
let loading = false;
let lastTry = -Infinity;

/** Consent has to come before the SDK starts. Resolves to whether ads may be requested. */
async function init(): Promise<boolean> {
  const { default: mobileAds, AdsConsent, MaxAdContentRating } = sdk();
  // If the form fails (offline, say), an earlier answer may still allow ads.
  const consent = await AdsConsent.gatherConsent().catch(() => AdsConsent.getConsentInfo());
  if (!consent.canRequestAds) return false;
  await mobileAds().setRequestConfiguration({ maxAdContentRating: MaxAdContentRating.T });
  await mobileAds().initialize();
  return true;
}

function load() {
  const { RewardedAd: Rewarded, RewardedAdEventType, AdEventType, TestIds } = sdk();
  const own = Platform.OS === 'ios' ? REWARDED_UNIT.ios : REWARDED_UNIT.android;
  // Real ads in development can get an AdMob account banned.
  const next = Rewarded.createForAdRequest(__DEV__ || !own ? TestIds.REWARDED : own);
  loading = true;
  next.addAdEventListener(RewardedAdEventType.LOADED, () => { loading = false; ad = next; });
  next.addAdEventListener(AdEventType.ERROR, () => {
    if (ad === next) return; // a failure while showing is handled in showRewarded
    loading = false;
    next.destroy();
  });
  next.load();
}

export const isReady = () => simulated || !!ad?.loaded;

/** Gets a video ready. Safe to call often; it backs off by itself. */
export function prepare() {
  if (isReady() || loading || Date.now() - lastTry < RETRY_MS) return;
  lastTry = Date.now();
  starting ??= init();
  starting
    .then((allowed) => { if (allowed) load(); else starting = null; })
    .catch(() => { starting = null; loading = false; });
}

/** Resolves once the ad is off the screen. 'earned' only if it was watched far enough. */
export function showRewarded(): Promise<AdResult> {
  const showing = ad;
  if (!showing?.loaded) return Promise.resolve('unavailable');
  const { RewardedAdEventType, AdEventType } = sdk();
  return new Promise((resolve) => {
    let earned = false;
    let over = false;
    const finish = (r: AdResult) => {
      if (over) return;
      over = true;
      ad = null;
      lastTry = -Infinity;
      resolve(r);
      // Let the SDK finish delivering this event before tearing the ad down.
      setTimeout(() => { showing.destroy(); prepare(); }, 0);
    };
    showing.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; });
    showing.addAdEventListener(AdEventType.CLOSED, () => finish(earned ? 'earned' : 'dismissed'));
    showing.addAdEventListener(AdEventType.ERROR, () => finish(earned ? 'earned' : 'unavailable'));
    showing.show().catch(() => finish(earned ? 'earned' : 'unavailable'));
  });
}

export async function needsPrivacyButton(): Promise<boolean> {
  if (simulated) return false;
  try {
    const { AdsConsent, AdsConsentPrivacyOptionsRequirementStatus: Status } = sdk();
    return (await AdsConsent.getConsentInfo()).privacyOptionsRequirementStatus === Status.REQUIRED;
  } catch { return false; }
}

export async function openPrivacy(): Promise<void> {
  try { await sdk().AdsConsent.showPrivacyOptionsForm(); } catch { /* closed or offline */ }
}
