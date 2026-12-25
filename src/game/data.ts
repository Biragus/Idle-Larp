// All game content and balance lives here. Add a hustle, tool, house or item by
// adding a row. New art goes in scripts/art.mjs (then `npm run art`).

export type Tool = { name: string; blurb: string };
export type Hustle = {
  id: string;
  name: string;
  blurb: string;
  cost: number;
  /** $/s per level before multipliers */
  rate: number;
  /** Larp Power per level */
  lp: number;
  /** Bought in order; each doubles this hustle. Unlock levels are in TOOL_LEVELS. */
  tools: [Tool, Tool, Tool, Tool];
};

export const COST_GROWTH = 1.15;
export const TOOL_LEVELS = [5, 15, 30, 50];
/** Tool price as a multiple of the hustle's starting cost. */
export const TOOL_COSTS = [12, 60, 500, 8000];
/** Larp Power from a tool, as a multiple of the hustle's per-level LP. */
export const TOOL_LP = [5, 10, 20, 40];

export const HUSTLES: Hustle[] = [
  {
    id: 'gym', name: 'Weekly Gymtime', blurb: 'One set. Eleven mirror selfies.',
    cost: 15, rate: 0.3, lp: 1,
    tools: [
      { name: 'Creatine', blurb: 'Mostly water. You tell everyone anyway.' },
      { name: 'MyFitnessPal', blurb: 'Logging grandma\'s lasagna as "chicken".' },
      { name: 'WHOOP Band', blurb: 'Recovery score: 4%. Posted regardless.' },
      { name: 'Online Coach', blurb: 'He is also larping.' },
    ],
  },
  {
    id: 'drop', name: 'Dropshipping', blurb: 'Posture correctors. 41 day shipping.',
    cost: 130, rate: 2, lp: 2,
    tools: [
      { name: 'Shopify Store', blurb: 'Free theme. "Only 2 left!" on everything.' },
      { name: 'Meta Ads', blurb: 'Burning cash to find a winning product.' },
      { name: 'Virtual Assistant', blurb: 'Answers "where is my order" all day.' },
      { name: 'Claude Connector', blurb: 'Runs the store while you film the store.' },
    ],
  },
  {
    id: 'youtube', name: 'YouTube Automation', blurb: 'Faceless channel. Top 10 richest dogs.',
    cost: 1500, rate: 13, lp: 4,
    tools: [
      { name: 'CapCut Editor', blurb: 'Captions so big they cover the video.' },
      { name: 'ElevenLabs Voice', blurb: 'Deep, calm, slightly threatening.' },
      { name: 'vidIQ', blurb: 'Keyword score: green. Views: 12.' },
      { name: 'Claude Scriptwriter', blurb: 'Thirty scripts before breakfast.' },
    ],
  },
  {
    id: 'pod', name: 'Print on Demand', blurb: 'Hustle quotes on mugs.',
    cost: 16e3, rate: 80, lp: 7,
    tools: [
      { name: 'Canva Pro', blurb: 'Same template, new font.' },
      { name: 'Printify', blurb: 'Somebody else does the printing.' },
      { name: 'Etsy Ads', blurb: '"Handmade."' },
      { name: 'Midjourney', blurb: 'The wolf has six legs. It sells.' },
    ],
  },
  {
    id: 'smma', name: 'Marketing Agency', blurb: 'CEO of a dentist\'s Instagram.',
    cost: 180e3, rate: 480, lp: 12,
    tools: [
      { name: 'Calendly', blurb: '"Grab a slot." All slots are open.' },
      { name: 'GoHighLevel', blurb: 'Nobody knows what it does. $97 a month.' },
      { name: 'Cold Call Team', blurb: '300 dials, 299 hang-ups.' },
      { name: 'Meta Ads Manager', blurb: 'The client asks for ROAS. You nod.' },
    ],
  },
  {
    id: 'trading', name: 'Trading Signals', blurb: 'Demo account. Real confidence.',
    cost: 2e6, rate: 2900, lp: 20,
    tools: [
      { name: 'TradingView', blurb: 'Drew forty lines. One of them was right.' },
      { name: 'Telegram Group', blurb: 'Losses are "lessons" in here.' },
      { name: 'Prop Firm Account', blurb: 'Funded. For nine minutes.' },
      { name: 'Copy Trading Bot', blurb: 'Now everyone is wrong together.' },
    ],
  },
  {
    id: 'aiaa', name: 'AI Automation Agency', blurb: 'You connected a form to a sheet.',
    cost: 24e6, rate: 17500, lp: 32,
    tools: [
      { name: 'Zapier', blurb: 'If this, then invoice.' },
      { name: 'n8n', blurb: 'Screenshot the spaghetti for LinkedIn.' },
      { name: 'Claude API', blurb: 'The part that actually works.' },
      { name: 'Voice Receptionist', blurb: 'Books more plumbers than a plumber.' },
    ],
  },
  {
    id: 'course', name: 'Online Course', blurb: 'How to sell a course, the course.',
    cost: 300e6, rate: 105e3, lp: 50,
    tools: [
      { name: 'Kajabi', blurb: 'Six modules. Four are intros.' },
      { name: 'Live Webinar', blurb: 'Pre-recorded in March.' },
      { name: 'Klarna Checkout', blurb: 'Freedom in four easy payments.' },
      { name: 'High-Ticket Closers', blurb: '"What\'s stopping you today, Brian?"' },
    ],
  },
  {
    id: 'saas', name: 'Vibe-Coded SaaS', blurb: 'Localhost is live, link in bio.',
    cost: 3.8e9, rate: 640e3, lp: 80,
    tools: [
      { name: 'Vercel', blurb: 'Deployed. Broken, but deployed.' },
      { name: 'Supabase', blurb: 'You turned the row security on. Probably.' },
      { name: 'Stripe', blurb: 'Posting the test-mode dashboard.' },
      { name: 'Claude Code', blurb: 'Fixes it while you tweet about it.' },
    ],
  },
  {
    id: 'mastermind', name: 'Inner Circle', blurb: 'Pay to be near people who paid.',
    cost: 48e9, rate: 4e6, lp: 130,
    tools: [
      { name: 'Skool Community', blurb: 'Level 9 member. Of your own group.' },
      { name: 'Podcast Studio', blurb: 'Two chairs, two mics, zero guests.' },
      { name: 'Clip Army', blurb: 'Four hundred accounts posting your jaw.' },
      { name: 'Dubai Retreat', blurb: 'Three days of whiteboards by a pool.' },
    ],
  },
];

export type House = {
  id: string; name: string; blurb: string;
  cost: number;
  /** Larp Power needed before it can be bought */
  lp: number;
  /** Multiplies all income */
  mult: number;
  accent: string;
};

export const HOUSES: House[] = [
  { id: 'basement', name: "Grandma's Basement", blurb: 'Rent: taking out the bins.', cost: 0, lp: 0, mult: 1, accent: '#d9a45b' },
  { id: 'hacker', name: 'Hacker House Bunk', blurb: 'Nine founders. One bathroom.', cost: 3500, lp: 60, mult: 1.5, accent: '#5fd0e0' },
  { id: 'studio', name: 'Studio Apartment', blurb: 'The shower is in the kitchen.', cost: 150e3, lp: 260, mult: 2, accent: '#f2c14e' },
  { id: 'loft', name: 'Downtown Loft', blurb: 'Exposed brick, exposed bank balance.', cost: 12e6, lp: 850, mult: 3, accent: '#ff8552' },
  { id: 'penthouse', name: 'Miami Penthouse', blurb: 'Booked for two hours to film.', cost: 1.2e9, lp: 2900, mult: 4, accent: '#ff6fae' },
  { id: 'villa', name: 'Dubai Villa', blurb: 'Tax reasons. You pay no tax anyway.', cost: 150e9, lp: 7500, mult: 6, accent: '#ffd166' },
  { id: 'island', name: 'Private Island', blurb: 'No wifi. How will they know?', cost: 20e12, lp: 19000, mult: 10, accent: '#4be0b0' },
];

export type ItemKind = 'look' | 'fit' | 'setup' | 'flex';
export type Item = {
  id: string; name: string; blurb: string; kind: ItemKind;
  cost: number; lp: number;
  /** Index into HOUSES needed first */
  house: number;
  /** Extra income, 0.05 = +5% */
  income?: number;
  /** Each tap also pays this share of one second of income */
  tap?: number;
};

export const KIND_LABEL: Record<ItemKind, string> = {
  look: 'Looks', fit: 'Fits', setup: 'Desk setup', flex: 'Flexes',
};

export const ITEMS: Item[] = [
  { id: 'shower', name: 'Take a Shower', blurb: 'The flies will miss you.', kind: 'look', cost: 50, lp: 5, house: 0, income: 0.05 },
  { id: 'skincare', name: 'Skincare Routine', blurb: 'Twelve steps. Step one was soap.', kind: 'look', cost: 9e3, lp: 25, house: 1, income: 0.05 },
  { id: 'fade', name: 'Fresh Fade', blurb: 'Lined up. Life sorted.', kind: 'look', cost: 400e3, lp: 60, house: 2, income: 0.1 },
  { id: 'shades', name: 'Indoor Sunglasses', blurb: 'The future is bright. So is the lamp.', kind: 'look', cost: 60e6, lp: 150, house: 3, income: 0.1 },

  { id: 'hoodie', name: 'Clean Hoodie', blurb: 'No stains. Well, one.', kind: 'fit', cost: 600, lp: 12, house: 0, income: 0.05 },
  { id: 'quarterzip', name: 'Quarter-Zip', blurb: 'You drink matcha now.', kind: 'fit', cost: 700e3, lp: 70, house: 2, income: 0.1 },
  { id: 'suit', name: 'White Suit', blurb: 'Bought with the tag tucked in.', kind: 'fit', cost: 6e9, lp: 350, house: 4, income: 0.15 },

  { id: 'keyboard', name: 'Mechanical Keyboard', blurb: 'Grandma can hear the grind.', kind: 'setup', cost: 250, lp: 8, house: 0, tap: 0.02 },
  { id: 'monitor', name: 'Second Monitor', blurb: 'For the fake dashboard.', kind: 'setup', cost: 15e3, lp: 30, house: 1, tap: 0.03 },
  { id: 'chair', name: 'Gaming Chair', blurb: 'Lumbar support for sitting on calls.', kind: 'setup', cost: 1.5e6, lp: 80, house: 2, tap: 0.05 },
  { id: 'ringlight', name: 'Ring Light', blurb: 'Two halos in your lying eyes.', kind: 'setup', cost: 90e6, lp: 170, house: 3, tap: 0.1 },

  { id: 'leds', name: 'LED Strip Lights', blurb: 'Purple means business.', kind: 'flex', cost: 1200, lp: 15, house: 0, income: 0.05 },
  { id: 'plant', name: 'Plastic Plant', blurb: 'Watered it for a month.', kind: 'flex', cost: 25e3, lp: 35, house: 1, income: 0.05 },
  { id: 'watch', name: '"Rolax" Watch', blurb: 'Ticks a little too loud.', kind: 'flex', cost: 2.5e6, lp: 90, house: 2, income: 0.1 },
  { id: 'neon', name: 'HUSTLE Neon Sign', blurb: 'So you remember what to do.', kind: 'flex', cost: 25e6, lp: 130, house: 3, income: 0.1 },
  { id: 'lambo', name: "Photo With a Stranger's Lambo", blurb: 'He came back mid-shoot.', kind: 'flex', cost: 250e6, lp: 200, house: 3, income: 0.1 },
  { id: 'plaque', name: 'Gold Play Button', blurb: 'From Etsy. Spray paint still wet.', kind: 'flex', cost: 4e9, lp: 300, house: 4, income: 0.15 },
  { id: 'plunge', name: 'Cold Plunge', blurb: 'Two seconds in. Two hours of content.', kind: 'flex', cost: 20e9, lp: 400, house: 4, income: 0.15 },
  { id: 'cash', name: 'Prop Money Stacks', blurb: '"For motion picture use only."', kind: 'flex', cost: 400e9, lp: 600, house: 5, income: 0.2 },
  { id: 'jet', name: 'Parked Jet Photo', blurb: 'It has no engines. Nobody checks.', kind: 'flex', cost: 1.5e12, lp: 800, house: 5, income: 0.2 },
  { id: 'lion', name: 'Solid Gold Lion', blurb: 'Solid plastic lion.', kind: 'flex', cost: 5e12, lp: 1000, house: 5, income: 0.25 },
];
