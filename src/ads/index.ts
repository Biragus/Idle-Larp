// Web: there is no AdMob, so the UI shows a labelled stand-in instead of a video.
// iOS and Android use index.native.ts, which has the same exports.
export type AdResult = 'earned' | 'dismissed' | 'unavailable';

/** True when the UI should show the stand-in and never call showRewarded. */
export const simulated: boolean = true;
export const isReady = (): boolean => true;
export function prepare(): void {}
export async function showRewarded(): Promise<AdResult> { return 'unavailable'; }
export async function needsPrivacyButton(): Promise<boolean> { return false; }
export async function openPrivacy(): Promise<void> {}
