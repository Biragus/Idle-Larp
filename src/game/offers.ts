// Random good news. The reward is only paid once the player has watched a video ad.
import { income, nextHouse, stageNow, type GameState } from './logic.ts';

export type Reward = { kind: 'cash' | 'lp'; amount: number };
type Story = { icon: string; title: string; text: string };
export type Offer = Story & { reward: Reward };

/** Seconds before the first offer, then the range between offers. */
export const FIRST_OFFER_S = 90;
export const OFFER_GAP_S: [number, number] = [150, 300];
/** How long the icon waits to be tapped. */
export const OFFER_LIFE_S = 60;
const MIN_CASH = 100;
const CASH_MINUTES = [5, 10, 15];

const CASH: Story[][] = [[
  { icon: 'ev_viral', title: 'Your reel went viral', text: 'Two million people watched you point at text.' },
  { icon: 'ev_mail', title: 'Birthday card from grandma', text: 'It is not your birthday. She just believes in you.' },
  { icon: 'ev_deal', title: 'Brand deal in your DMs', text: 'A teeth whitening company thinks you are somebody.' },
], [
  { icon: 'ev_viral', title: 'Tourists found your city', text: 'They came for the food. They left with nine mugs.' },
  { icon: 'ev_mail', title: 'A tax refund. From yourself', text: 'You approved it in record time.' },
  { icon: 'ev_deal', title: 'Naming rights sold', text: 'The sewer is now sponsored.' },
], [
  { icon: 'ev_viral', title: 'Your anthem is trending', text: 'Mostly in countries that cannot turn it off.' },
  { icon: 'ev_mail', title: 'A postcard from the old king', text: 'He is happier now. He sent a tip.' },
  { icon: 'ev_deal', title: 'You sold the weekend', text: 'An energy drink owns Saturdays now.' },
], [
  { icon: 'ev_viral', title: 'The whole planet liked your post', text: 'Eight billion likes. One comment: "ok".' },
  { icon: 'ev_mail', title: 'Aliens replied to your DM', text: 'They asked for your rates. They paid in advance.' },
  { icon: 'ev_deal', title: 'The equator got a sponsor', text: 'Forty thousand kilometres of ad space.' },
], [
  { icon: 'ev_viral', title: 'You are trending in nine star systems', text: 'In one of them it is a cooking video.' },
  { icon: 'ev_mail', title: 'A letter from a distant sun', text: 'It took 4,000 years. There is cash in it.' },
  { icon: 'ev_deal', title: 'A comet wants to rep your brand', text: 'Great reach. It only posts every 76 years.' },
], [
  { icon: 'ev_viral', title: 'Every version of you liked it', text: 'Infinite likes. All from the same guy.' },
  { icon: 'ev_mail', title: 'A refund from the beginning of time', text: 'You were charged twice for light.' },
  { icon: 'ev_deal', title: 'Nothingness got a sponsor', text: 'A lot of empty space. Premium placement.' },
]];
const LP: Story[][] = [[
  { icon: 'ev_mic', title: 'A podcast wants you on', text: 'They need a guest by four. They have asked everyone.' },
  { icon: 'ev_tick', title: 'You got verified', text: 'It costs eight dollars, but nobody has to know.' },
  { icon: 'ev_fan', title: 'Someone recognised you', text: 'They thought you were somebody else. You signed anyway.' },
], [
  { icon: 'ev_mic', title: 'You got the keys to the city', text: 'You handed them to yourself, on a stage.' },
  { icon: 'ev_tick', title: 'Man of the Year', text: 'The magazine is yours. So was the vote.' },
  { icon: 'ev_fan', title: 'A parade in your honour', text: 'Attendance was mandatory, but still.' },
], [
  { icon: 'ev_mic', title: 'You addressed the nation', text: 'You mostly addressed your morning routine.' },
  { icon: 'ev_tick', title: 'You won the election', text: 'You were the only box on the paper.' },
  { icon: 'ev_fan', title: 'A baby was named after you', text: 'So was every other baby. It is the law.' },
], [
  { icon: 'ev_mic', title: 'You spoke for all of humanity', text: 'Humanity has asked for a follow-up call.' },
  { icon: 'ev_tick', title: 'Earth is now a verified planet', text: 'Mars is still waiting to hear back.' },
  { icon: 'ev_fan', title: 'The whales learned your name', text: 'They sing it. It takes forty minutes.' },
], [
  { icon: 'ev_mic', title: 'You opened the galactic summit', text: 'You opened with a discount code.' },
  { icon: 'ev_tick', title: 'A black hole follows you now', text: 'It follows everyone eventually. Still counts.' },
  { icon: 'ev_fan', title: 'A species named a season after you', text: 'It is the short, loud one.' },
], [
  { icon: 'ev_mic', title: 'The universe asked for your advice', text: 'You told it to wake up at 5.' },
  { icon: 'ev_tick', title: 'You were confirmed to exist', text: 'Very few people get it in writing.' },
  { icon: 'ev_fan', title: 'Time stopped to take a selfie', text: 'It said to say hi to your grandma.' },
]];

const pick = <X,>(list: readonly X[], rng: () => number) => list[Math.min(list.length - 1, Math.floor(rng() * list.length))];

/** +5 or +10 early on, then 1% or 2% of what the next home needs, so it stays worth a video. */
export function lpReward(nextLp: number, big: boolean): number {
  return Math.max(5, Math.floor((nextLp * 0.01) / 5) * 5) * (big ? 2 : 1);
}

export function rollOffer(s: GameState, rng: () => number = Math.random): Offer {
  const next = nextHouse(s), stage = stageNow(s);
  if (next && rng() < 0.5) return { ...pick(LP[stage], rng), reward: { kind: 'lp', amount: lpReward(next.lp, rng() < 0.5) } };
  const amount = Math.floor(Math.max(MIN_CASH, income(s) * 60 * pick(CASH_MINUTES, rng)));
  return { ...pick(CASH[stage], rng), reward: { kind: 'cash', amount } };
}

export function claim(s: GameState, r: Reward): GameState {
  if (r.kind === 'lp') return { ...s, bonusLp: s.bonusLp + r.amount };
  return { ...s, money: s.money + r.amount, runEarned: s.runEarned + r.amount };
}

export const offerGap = (rng: () => number = Math.random) => OFFER_GAP_S[0] + rng() * (OFFER_GAP_S[1] - OFFER_GAP_S[0]);
