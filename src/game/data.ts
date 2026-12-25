// All game content and balance lives here. Add a hustle, tool, house or item by
// adding a row. New art goes in scripts/art.mjs (then `npm run art`).

/**
 * The game is a line of places (HOUSES) grouped into stages. Each stage has its own
 * screen, its own businesses and its own things to buy. To add the next stage, append
 * places, hustles and items with the next stage number, then draw it in scripts/art.mjs.
 */
export type Stage = 0 | 1 | 2 | 3 | 4 | 5;
export const STAGES: { name: string; hustles: string; things: string; thingsIcon: string; hustlesIcon: string }[] = [
  { name: 'Home', hustles: 'Hustles', things: 'Lifestyle', thingsIcon: 'lifestyle', hustlesIcon: 'hustles' },
  { name: 'City', hustles: 'Companies', things: 'City', thingsIcon: 'city', hustlesIcon: 'companies' },
  { name: 'Country', hustles: 'Industries', things: 'Country', thingsIcon: 'country', hustlesIcon: 'industries' },
  { name: 'World', hustles: 'Empires', things: 'World', thingsIcon: 'world', hustlesIcon: 'empires' },
  { name: 'Galaxy', hustles: 'Federations', things: 'Galaxy', thingsIcon: 'galaxy', hustlesIcon: 'federations' },
  { name: 'Universe', hustles: 'Realities', things: 'Universe', thingsIcon: 'universe', hustlesIcon: 'realities' },
];

export type Tool = { name: string; blurb: string };
export type Hustle = {
  id: string;
  /** Left out means the home stage */
  stage?: Stage;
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
      { name: 'MyFatnessPal', blurb: 'Logging grandma\'s lasagna as "chicken".' },
      { name: 'Whoopsie Band', blurb: 'Recovery score: 4%. Posted regardless.' },
      { name: 'Online Coach', blurb: 'He is also larping.' },
    ],
  },
  {
    id: 'drop', name: 'Dropshipping', blurb: 'Posture correctors. 41 day shipping.',
    cost: 130, rate: 2, lp: 2,
    tools: [
      { name: 'Storify Store', blurb: 'Free theme. "Only 2 left!" on everything.' },
      { name: 'Beta Ads', blurb: 'Burning cash to find a winning product.' },
      { name: 'Virtual Assistant', blurb: 'Answers "where is my order" all day.' },
      { name: 'Clod Connector', blurb: 'Runs the store while you film the store.' },
    ],
  },
  {
    id: 'youtube', name: 'EwwTube Automation', blurb: 'Faceless channel. Top 10 richest dogs.',
    cost: 1500, rate: 13, lp: 4,
    tools: [
      { name: 'CapNut Editor', blurb: 'Captions so big they cover the video.' },
      { name: 'ElevenishLabs Voice', blurb: 'Deep, calm, slightly threatening.' },
      { name: 'vidIDK', blurb: 'Keyword score: green. Views: 12.' },
      { name: 'Clod Scriptwriter', blurb: 'Thirty scripts before breakfast.' },
    ],
  },
  {
    id: 'pod', name: 'Print on Demand', blurb: 'Hustle quotes on mugs.',
    cost: 16e3, rate: 80, lp: 7,
    tools: [
      { name: 'Canvanilla Pro', blurb: 'Same template, new font.' },
      { name: 'Misprintify', blurb: 'Somebody else does the printing.' },
      { name: 'Mehtsy Ads', blurb: '"Handmade."' },
      { name: 'Midjourknee', blurb: 'The wolf has six legs. It sells.' },
    ],
  },
  {
    id: 'smma', name: 'Marketing Agency', blurb: 'CEO of a dentist\'s Pictaglam.',
    cost: 180e3, rate: 480, lp: 12,
    tools: [
      { name: "Calendon't", blurb: '"Grab a slot." All slots are open.' },
      { name: 'GoSlightlyHigher', blurb: 'Nobody knows what it does. $96 a month.' },
      { name: 'Cold Call Team', blurb: '300 dials, 299 hang-ups.' },
      { name: 'Beta Ads Manager', blurb: 'The client asks for ROAS. You nod.' },
    ],
  },
  {
    id: 'trading', name: 'Trading Signals', blurb: 'Demo account. Real confidence.',
    cost: 2e6, rate: 2900, lp: 20,
    tools: [
      { name: 'TradingGuess', blurb: 'Drew forty lines. One of them was right.' },
      { name: 'Tellagran Group', blurb: 'Losses are "lessons" in here.' },
      { name: 'Prop Firm Account', blurb: 'Funded. For nine minutes.' },
      { name: 'Copy Trading Bot', blurb: 'Now everyone is wrong together.' },
    ],
  },
  {
    id: 'aiaa', name: 'AI Automation Agency', blurb: 'You connected a form to a sheet.',
    cost: 24e6, rate: 17500, lp: 32,
    tools: [
      { name: 'Zapathy', blurb: 'If this, then invoice.' },
      { name: 'sk8n', blurb: 'Screenshot the spaghetti for SmirkedIn.' },
      { name: 'Clod API', blurb: 'The part that actually works.' },
      { name: 'Voice Receptionist', blurb: 'Books more plumbers than a plumber.' },
    ],
  },
  {
    id: 'course', name: 'Online Course', blurb: 'How to sell a course, the course.',
    cost: 300e6, rate: 105e3, lp: 50,
    tools: [
      { name: 'Kajabber', blurb: 'Six modules. Four are intros.' },
      { name: 'Live Webinar', blurb: 'Pre-recorded in March.' },
      { name: 'Klarnope Checkout', blurb: 'Freedom in four easy payments.' },
      { name: 'High-Ticket Closers', blurb: '"What\'s stopping you today, Brian?"' },
    ],
  },
  {
    id: 'saas', name: 'Vibe-Coded SaaS', blurb: 'Localhost is live, link in bio.',
    cost: 3.8e9, rate: 640e3, lp: 80,
    tools: [
      { name: 'Vercrawl', blurb: 'Deployed. Broken, but deployed.' },
      { name: 'Soupabase', blurb: 'You turned the row security on. Probably.' },
      { name: 'Tripe', blurb: 'Posting the test-mode dashboard.' },
      { name: 'Clod Code', blurb: 'Fixes it while you tweet about it.' },
    ],
  },
  {
    id: 'mastermind', name: 'Inner Circle', blurb: 'Pay to be near people who paid.',
    cost: 48e9, rate: 4e6, lp: 130,
    tools: [
      { name: 'School Community', blurb: 'Level 9 member. Of your own group.' },
      { name: 'Podcast Studio', blurb: 'Two chairs, two mics, zero guests.' },
      { name: 'Clip Army', blurb: 'Four hundred accounts posting your jaw.' },
      { name: 'Dubai Retreat', blurb: 'Three days of whiteboards by a pool.' },
    ],
  },

  // ---- City: each hustle's absurd industrial version
  {
    id: 'c_gym', stage: 1, name: 'Gains Megaplex', blurb: 'Nine hundred treadmills. Facing mirrors.',
    cost: 9e13, rate: 4e9, lp: 150,
    tools: [
      { name: 'Protein Factory', blurb: 'Forty tonnes of chalk a day.' },
      { name: 'Mirror Foundry', blurb: 'Adds five kilos of muscle, optically.' },
      { name: 'Pre-Workout Pipeline', blurb: 'The whole city can hear colours.' },
      { name: 'Flexing University', blurb: 'Your thesis is a pose.' },
    ],
  },
  {
    id: 'c_drop', stage: 1, name: 'Warehouse District', blurb: 'Shipping is down to 40 days.',
    cost: 9e14, rate: 2.4e10, lp: 240,
    tools: [
      { name: 'Robot Pickers', blurb: 'They drop things faster than people.' },
      { name: 'Cargo Fleet', blurb: 'Nine ships. One parcel.' },
      { name: 'Posture Corrector Plant', blurb: 'The workers have terrible posture.' },
      { name: 'Your Own Postal Service', blurb: 'You can lose parcels in-house now.' },
    ],
  },
  {
    id: 'c_youtube', stage: 1, name: 'Content Factory', blurb: 'Ten thousand faceless channels.',
    cost: 1.1e16, rate: 1.5e11, lp: 380,
    tools: [
      { name: 'Thumbnail Assembly Line', blurb: 'Shocked faces, stamped hourly.' },
      { name: 'Red Arrow Refinery', blurb: 'Points at everything.' },
      { name: 'Voiceover Choir', blurb: 'Deep, calm, in four-part harmony.' },
      { name: 'Algorithm Whisperers', blurb: 'They feed it goats.' },
    ],
  },
  {
    id: 'c_pod', stage: 1, name: 'Quote Mill', blurb: 'Industrial-grade motivation.',
    cost: 1.4e17, rate: 1e12, lp: 600,
    tools: [
      { name: 'Quote Mine', blurb: 'Dug from the deepest Disinterest.' },
      { name: 'Mug Kilns', blurb: 'Hot takes, fired at 1200 degrees.' },
      { name: 'Wolf Photo Studio', blurb: 'The wolves have an agent.' },
      { name: 'Attribution Department', blurb: 'Everything was said by Einstein.' },
    ],
  },
  {
    id: 'c_smma', stage: 1, name: 'Agency Tower', blurb: 'Every dentist on earth is a client.',
    cost: 1.2e18, rate: 7e12, lp: 950,
    tools: [
      { name: 'Cold Call Colosseum', blurb: 'Two callers enter. One books a demo.' },
      { name: 'Buzzword Laboratory', blurb: 'They split the synergy.' },
      { name: 'Invoice Printing Press', blurb: 'Runs day and night.' },
      { name: 'Dentist Union', blurb: 'You negotiate with yourself.' },
    ],
  },
  {
    id: 'c_trading', stage: 1, name: 'Larp Stock Exchange', blurb: 'The line goes up. You drew it.',
    cost: 1e19, rate: 4.8e13, lp: 1500,
    tools: [
      { name: 'Candle Factory', blurb: 'Green ones only.' },
      { name: 'Chart Painters', blurb: 'Oil on canvas.' },
      { name: 'Bell-Ringing Division', blurb: 'Forty people. One bell.' },
      { name: 'Your Own Bank', blurb: 'The vault is a bouncy castle.' },
    ],
  },
  {
    id: 'c_aiaa', stage: 1, name: 'Robot Works', blurb: 'They automate the automators.',
    cost: 9e19, rate: 3.5e14, lp: 2400,
    tools: [
      { name: 'Server Farm', blurb: 'Free-range servers.' },
      { name: 'Humanoid Interns', blurb: 'Already asking for exposure.' },
      { name: 'Prompt Academy', blurb: 'Majoring in "please".' },
      { name: 'Personal Power Plant', blurb: 'For one very long prompt.' },
    ],
  },
  {
    id: 'c_course', stage: 1, name: 'Larp University', blurb: 'Every lecture ends in an upsell.',
    cost: 8e20, rate: 2.6e15, lp: 3800,
    tools: [
      { name: 'Diploma Printer', blurb: 'Laminated costs extra.' },
      { name: 'Webinar Arena', blurb: 'Forty thousand seats, all "limited".' },
      { name: 'Faculty of Upselling', blurb: 'Office hours are a funnel.' },
      { name: 'Graduation Cannon', blurb: 'Nobody has passed yet.' },
    ],
  },
  {
    id: 'c_saas', stage: 1, name: 'Unicorn Stables', blurb: 'Valued at a billion. Eleven users.',
    cost: 7.5e21, rate: 2e16, lp: 6000,
    tools: [
      { name: 'Pitch Deck Foundry', blurb: 'Cast in solid hockey stick.' },
      { name: 'Vibe Coding Campus', blurb: 'Nobody has seen the code. Nobody.' },
      { name: 'Term Sheet Bakery', blurb: 'Fresh rounds every morning.' },
      { name: 'IPO Launch Pad', blurb: 'There is an actual rocket.' },
    ],
  },
  {
    id: 'c_circle', stage: 1, name: 'Secret Society', blurb: 'Everyone has heard of it.',
    cost: 7e22, rate: 1.5e17, lp: 9500,
    tools: [
      { name: 'Cloak Tailors', blurb: 'Drip, but ominous.' },
      { name: 'Handshake Institute', blurb: 'Fourteen steps. No thumbs.' },
      { name: 'Underground Lair', blurb: 'With a podcast corner.' },
      { name: 'The Mayor', blurb: 'He asked to join.' },
    ],
  },
  // >>> country_businesses
  {
    id: 'n_gym', stage: 2, name: 'Ministry of Gains', blurb: 'Leg day is a public holiday.',
    cost: 1.2e26, rate: 1.8e20, lp: 22e3,
    tools: [
      { name: 'National Bench Press', blurb: 'Everyone gets one rep.' },
      { name: 'Creatine in the Tap Water', blurb: 'Voted in by you.' },
      { name: 'Mandatory Mirrors', blurb: 'One per citizen, minimum.' },
      { name: 'Shirtless Parliament', blurb: 'Attendance has never been higher.' },
    ],
  },
  {
    id: 'n_drop', stage: 2, name: 'National Shipping Fleet', blurb: 'Four hundred ships. Same 40 days.',
    cost: 1.1e27, rate: 1.2e21, lp: 34.1e3,
    tools: [
      { name: 'Harbours on Every Beach', blurb: 'Swimming moved online.' },
      { name: 'Customs, but Faster', blurb: 'You stamp your own forms.' },
      { name: 'Strategic Gadget Reserve', blurb: 'Nine million posture correctors.' },
      { name: 'Inland Sea', blurb: 'The warehouse needed a view.' },
    ],
  },
  {
    id: 'n_youtube', stage: 2, name: 'State Television', blurb: 'One channel. It is about you.',
    cost: 1.1e28, rate: 7.8e21, lp: 52.9e3,
    tools: [
      { name: 'Six O\'Clock Vlogs', blurb: 'Weather, then your morning routine.' },
      { name: 'Subscribe Button on the Remote', blurb: 'It is the only button.' },
      { name: 'National Anthem Remix', blurb: 'Drops at the chorus.' },
      { name: 'Documentary About the Documentary', blurb: 'Eleven parts so far.' },
    ],
  },
  {
    id: 'n_pod', stage: 2, name: 'Merch Mills', blurb: 'Every citizen is a medium.',
    cost: 1e29, rate: 5e22, lp: 81.9e3,
    tools: [
      { name: 'Uniform Uniforms', blurb: 'They all say GRIND.' },
      { name: 'Sheep With Logos', blurb: 'Pre-printed wool.' },
      { name: 'Hoodie Subsidies', blurb: 'Winter is a launch window.' },
      { name: 'Flag Factory', blurb: 'Limited drop. Every week.' },
    ],
  },
  {
    id: 'n_smma', stage: 2, name: 'Ministry of Marketing', blurb: 'The deficit is now a "journey".',
    cost: 9.8e29, rate: 3.3e23, lp: 127e3,
    tools: [
      { name: 'Rebranded Roads', blurb: 'They are called funnels.' },
      { name: 'Census of Leads', blurb: 'Everyone is warm.' },
      { name: 'Slogan Laboratory', blurb: '"A country, but better."' },
      { name: 'Pop-Up Embassies', blurb: 'Exit through the gift shop.' },
    ],
  },
  {
    id: 'n_trading', stage: 2, name: 'Central Bank of You', blurb: 'The money has filters.',
    cost: 9.3e30, rate: 2.1e24, lp: 197e3,
    tools: [
      { name: 'Gold Reserve', blurb: 'Gold-coloured reserve.' },
      { name: 'Interest Rate Wheel', blurb: 'You spin it on Mondays.' },
      { name: 'Green Candles Act', blurb: 'Red is now illegal.' },
      { name: 'Mint Condition', blurb: 'You print your own dip.' },
    ],
  },
  {
    id: 'n_aiaa', stage: 2, name: 'Robot Workforce', blurb: 'Unemployment is up. So is the vibe.',
    cost: 8.8e31, rate: 1.4e25, lp: 305e3,
    tools: [
      { name: 'Automated Queues', blurb: 'Robots wait in line for you.' },
      { name: 'Civil Servers', blurb: 'They run on tax returns.' },
      { name: 'National Chatbot', blurb: 'It apologises in nine languages.' },
      { name: 'Robots Hiring Robots', blurb: 'The interviews take a millisecond.' },
    ],
  },
  {
    id: 'n_course', stage: 2, name: 'Compulsory Webinars', blurb: 'School starts at 6 with a cold plunge.',
    cost: 8.4e32, rate: 8.9e25, lp: 473e3,
    tools: [
      { name: 'Homework Upsells', blurb: 'Answers sold separately.' },
      { name: 'Doctor of Larp', blurb: 'You can now operate. On funnels.' },
      { name: 'Textbook About You', blurb: 'Chapter one: also you.' },
      { name: 'Exam Shortcut', blurb: 'Skips the learning part.' },
    ],
  },
  {
    id: 'n_saas', stage: 2, name: 'Silicon Valleys', blurb: 'You bought all the valleys.',
    cost: 8e33, rate: 5.8e26, lp: 733e3,
    tools: [
      { name: 'National Beta', blurb: 'The country is in early access.' },
      { name: 'Subscription Citizenship', blurb: 'Cancel any time. In person. By fax.' },
      { name: 'Cloud Seeding Round', blurb: 'It rains term sheets.' },
      { name: 'Tax Software', blurb: 'You wrote it. You always win.' },
    ],
  },
  {
    id: 'n_circle', stage: 2, name: 'Royal Court', blurb: 'Everyone here is a founder.',
    cost: 7.6e34, rate: 3.8e27, lp: 1.1e6,
    tools: [
      { name: 'Knighthood Checkout', blurb: 'Three easy payments.' },
      { name: 'Crown With Bluetooth', blurb: 'It pairs with the throne.' },
      { name: 'Royal Podcast', blurb: 'The queen is the producer.' },
      { name: 'Dukes of Hazard Insurance', blurb: 'They sell both.' },
    ],
  },
  // <<< country_businesses
  // >>> world_businesses
  {
    id: 'w_gym', stage: 3, name: 'Gravity Gym', blurb: 'You turned gravity up. For gains.',
    cost: 6e36, rate: 1.3e30, lp: 1.6e6,
    tools: [
      { name: 'Earthquake Squats', blurb: 'Please warn the neighbours.' },
      { name: 'Ocean Shaker Bottle', blurb: 'One scoop per tide.' },
      { name: 'Planet-Sized Kettlebell', blurb: 'It has its own weather.' },
      { name: 'Tectonic Plates, 20 kg', blurb: 'Finally, real plates.' },
    ],
  },
  {
    id: 'w_drop', stage: 3, name: 'Continental Drift Shipping', blurb: 'Delivery moves with the plates.',
    cost: 6.6e37, rate: 9.4e30, lp: 2.5e6,
    tools: [
      { name: 'Pangaea Express', blurb: 'Puts the warehouses back together.' },
      { name: 'Trade Winds', blurb: 'You trademarked wind.' },
      { name: 'Eighth Continent', blurb: 'It is mostly returns.' },
      { name: 'Time Zone Removal', blurb: 'Everything arrives today.' },
    ],
  },
  {
    id: 'w_youtube', stage: 3, name: 'Every Screen on Earth', blurb: 'Fridges included.',
    cost: 7.3e38, rate: 6.6e31, lp: 3.8e6,
    tools: [
      { name: 'Unskippable Sunrise', blurb: 'Thirty seconds, then daylight.' },
      { name: 'Billion View Button', blurb: 'You press it.' },
      { name: 'Dream Sponsorships', blurb: 'Tonight\'s nap is brought to you by you.' },
      { name: 'Closed Captions for Birds', blurb: 'They were talking about you.' },
    ],
  },
  {
    id: 'w_pod', stage: 3, name: 'Clothing for Countries', blurb: 'Flags, but in medium.',
    cost: 8e39, rate: 4.7e32, lp: 6e6,
    tools: [
      { name: 'Mountain Beanies', blurb: 'Snow is so last season.' },
      { name: 'Desert Tank Tops', blurb: 'Extra large. Very extra.' },
      { name: 'Socks for Peninsulas', blurb: 'Italy finally has a boot and a sock.' },
      { name: 'Quarter-Zip for the Equator', blurb: 'It opens on Thursdays.' },
    ],
  },
  {
    id: 'w_smma', stage: 3, name: 'World Marketing Office', blurb: 'Earth has a brand book now.',
    cost: 8.8e40, rate: 3.3e33, lp: 9.2e6,
    tools: [
      { name: 'Planet Logo Refresh', blurb: 'Same circle. New invoice.' },
      { name: 'Cold Call to Everyone', blurb: 'All at once. Very loud.' },
      { name: 'Season Naming Rights', blurb: 'Next up: Sponsored Autumn.' },
      { name: 'Testimonials From Whales', blurb: 'Five stars, very long.' },
    ],
  },
  {
    id: 'w_trading', stage: 3, name: 'The Global Economy', blurb: 'You bought the dip. And the rest.',
    cost: 9.7e41, rate: 2.3e34, lp: 1.4e7,
    tools: [
      { name: 'One Currency', blurb: 'Your face, both sides.' },
      { name: 'Buy the Horizon', blurb: 'It always looks further up.' },
      { name: 'Stock Market in a Box', blurb: 'The box is also for sale.' },
      { name: 'Infinite Leverage', blurb: 'Do not ask what it is attached to.' },
    ],
  },
  {
    id: 'w_aiaa', stage: 3, name: 'Robot Population', blurb: 'They outnumber us. They like your posts.',
    cost: 1.1e43, rate: 1.6e35, lp: 2.2e7,
    tools: [
      { name: 'Robot Fans', blurb: 'They queue overnight. They do not sleep.' },
      { name: 'Self-Driving Continents', blurb: 'Parking is difficult.' },
      { name: 'Weather API', blurb: 'Rain is a premium feature.' },
      { name: 'Planet Autopilot', blurb: 'You can finally let go.' },
    ],
  },
  {
    id: 'w_course', stage: 3, name: 'School of Earth', blurb: 'Eight billion students. One module.',
    cost: 1.2e44, rate: 1.2e36, lp: 3.4e7,
    tools: [
      { name: 'Global Certificate', blurb: 'Accepted nowhere. Printed everywhere.' },
      { name: 'Recess Webinar', blurb: 'It is about recess.' },
      { name: 'Alumni Planet', blurb: 'Donations open.' },
      { name: 'Teacher\'s Edition of You', blurb: 'Has the answers in the back.' },
    ],
  },
  {
    id: 'w_saas', stage: 3, name: 'The Internet', blurb: 'Now with a monthly plan.',
    cost: 1.3e45, rate: 8.1e36, lp: 5.3e7,
    tools: [
      { name: 'Paywall Around the Ocean', blurb: 'Fish get a free trial.' },
      { name: 'Login With Your Face', blurb: 'Not theirs. Yours.' },
      { name: 'Terms and Conditions of Earth', blurb: 'Everyone scrolled past it.' },
      { name: 'Undo Button for History', blurb: 'Enterprise only.' },
    ],
  },
  {
    id: 'w_circle', stage: 3, name: 'World Group Chat', blurb: 'Eight billion members. One admin.',
    cost: 1.4e46, rate: 5.7e37, lp: 8.3e7,
    tools: [
      { name: 'Pinned Message', blurb: 'It is a photo of you.' },
      { name: 'Mute the Hemisphere', blurb: 'They were asleep anyway.' },
      { name: 'Summit on an Actual Summit', blurb: 'Bring a jacket.' },
      { name: 'Admin Rights to Gravity', blurb: 'You promised to be careful.' },
    ],
  },
  // <<< world_businesses
  // >>> galaxy_businesses
  {
    id: 'g_gym', stage: 4, name: 'Black Hole Gym', blurb: 'You cannot skip leg day. Or leave.',
    cost: 6e49, rate: 3.4e41, lp: 1e8,
    tools: [
      { name: 'Event Horizon Mirror', blurb: 'You look stretched. In a good way.' },
      { name: 'Neutron Star Dumbbell', blurb: 'One spoonful weighs a mountain.' },
      { name: 'Infinite Cardio', blurb: 'The treadmill bends space.' },
      { name: 'Protein Nebula', blurb: 'Vanilla. Nine light years wide.' },
    ],
  },
  {
    id: 'g_drop', stage: 4, name: 'Lightspeed Logistics', blurb: 'Leaves before you order. Still 40 days.',
    cost: 6.6e50, rate: 2.4e42, lp: 1.6e8,
    tools: [
      { name: 'Wormhole Warehouse', blurb: 'In one end, lost at the other.' },
      { name: 'Return Rocket', blurb: 'Nobody has ever found the label.' },
      { name: 'Moon Storage', blurb: 'Every moon. All full.' },
      { name: 'Relative Tracking', blurb: 'It says "soon" at every speed.' },
    ],
  },
  {
    id: 'g_youtube', stage: 4, name: 'Starlight Network', blurb: 'Every star is now a notification.',
    cost: 7.3e51, rate: 1.7e43, lp: 2.4e8,
    tools: [
      { name: 'Supernova Premieres', blurb: 'One night only. Obviously.' },
      { name: 'Laugh Track in a Vacuum', blurb: 'Nobody can hear it.' },
      { name: 'Constellation Thumbnails', blurb: 'They all make the shocked face.' },
      { name: 'Rerun Radiation', blurb: 'Old episodes reach new planets daily.' },
    ],
  },
  {
    id: 'g_pod', stage: 4, name: 'Nebula Textiles', blurb: 'Gas, dust and a small logo.',
    cost: 8e52, rate: 1.2e44, lp: 3.7e8,
    tools: [
      { name: 'Spacesuits With Drip', blurb: 'The drip is a coolant leak.' },
      { name: 'Eight-Arm Hoodies', blurb: 'A huge market, it turns out.' },
      { name: 'Comet Tail Scarves', blurb: 'Dry clean only. Near a sun.' },
      { name: 'Zero Gravity Fit', blurb: 'Baggy in every direction.' },
    ],
  },
  {
    id: 'g_smma', stage: 4, name: 'Star Marketing Agency', blurb: 'You do ads for suns.',
    cost: 8.8e53, rate: 8.5e44, lp: 5.8e8,
    tools: [
      { name: 'Rebrand of Darkness', blurb: 'It is called "premium black" now.' },
      { name: 'Billboard Asteroids', blurb: 'Impressions guaranteed. On impact.' },
      { name: 'Case Study: Andromeda', blurb: 'Reach up 2.5 million light years.' },
      { name: 'Twinkle Funnels', blurb: 'The stars are blinking at your leads.' },
    ],
  },
  {
    id: 'g_trading', stage: 4, name: 'Galactic Exchange', blurb: 'Open in 400 billion time zones.',
    cost: 9.7e54, rate: 6e45, lp: 8.9e8,
    tools: [
      { name: 'Dark Matter Futures', blurb: 'Nobody can see them. Nobody asked.' },
      { name: 'Buy the Big Dipper', blurb: 'You finally bought the big one.' },
      { name: 'Meteor Shower of Cash', blurb: 'Wear a helmet.' },
      { name: 'Star Candles', blurb: 'All green. Some are dwarfs.' },
    ],
  },
  {
    id: 'g_aiaa', stage: 4, name: 'Android Civilisations', blurb: 'They built a temple. It is a data centre.',
    cost: 1.1e56, rate: 4.2e46, lp: 1.4e9,
    tools: [
      { name: 'Planet-Sized Prompt', blurb: 'It begins with "please".' },
      { name: 'Robot Ambassadors', blurb: 'They shake hands in every format.' },
      { name: 'Sun-Powered Servers', blurb: 'The free tier is one sun.' },
      { name: 'Electric Dreams', blurb: 'Mostly about your calendar.' },
    ],
  },
  {
    id: 'g_course', stage: 4, name: 'Alien Academy', blurb: 'They have six brains. They still bought it.',
    cost: 1.2e57, rate: 3e47, lp: 2.1e9,
    tools: [
      { name: 'Telepathic Modules', blurb: 'You just think at them.' },
      { name: 'Masterclass on Mars', blurb: 'Bring your own air.' },
      { name: 'Abduct-a-Friend Discount', blurb: 'Twenty percent off, both ways.' },
      { name: 'Diploma in Binary', blurb: 'It says 1.' },
    ],
  },
  {
    id: 'g_saas', stage: 4, name: 'Operating System for Stars', blurb: 'Have you tried turning the sun off?',
    cost: 1.3e58, rate: 2.1e48, lp: 3.3e9,
    tools: [
      { name: 'Sunset Feature', blurb: 'Literally.' },
      { name: 'Star Map Login', blurb: 'Select all squares with a supernova.' },
      { name: 'Three Billion Year Update', blurb: 'Your planet will restart shortly.' },
      { name: 'Warp Speed Tier', blurb: 'The basic tier is walking.' },
    ],
  },
  {
    id: 'g_circle', stage: 4, name: 'Galactic Council', blurb: 'Nine thousand species. One podcast.',
    cost: 1.4e59, rate: 1.5e49, lp: 5.2e9,
    tools: [
      { name: 'Universal Translator', blurb: 'Everything comes out as "grind".' },
      { name: 'Robes With Zips', blurb: 'Quarter-zip, of course.' },
      { name: 'Veto Button', blurb: 'There is one. It is yours.' },
      { name: 'Hologram Keynote', blurb: 'You were in the bath.' },
    ],
  },
  // <<< galaxy_businesses
  // >>> universe_businesses
  {
    id: 'u_gym', stage: 5, name: 'Big Bang Boot Camp', blurb: 'It all started with one burpee.',
    cost: 6e62, rate: 7.1e52, lp: 7e9,
    tools: [
      { name: 'Expanding Universe Bulk', blurb: 'It never cuts.' },
      { name: 'String Theory Bands', blurb: 'Eleven dimensions of burn.' },
      { name: 'Rest Day Without Time', blurb: 'It lasts zero seconds. Or forever.' },
      { name: 'Spotter From Next Door', blurb: 'It is you from another universe. Bigger.' },
    ],
  },
  {
    id: 'u_drop', stage: 5, name: 'Parallel Shipping', blurb: 'It arrived. In a different universe.',
    cost: 6.6e63, rate: 5e53, lp: 1.1e10,
    tools: [
      { name: 'Infinite Inventory', blurb: 'Every product. Including the wrong ones.' },
      { name: 'Second Delivery First', blurb: 'You already signed for this.' },
      { name: 'Supplier Before Time', blurb: 'Still slow to reply.' },
      { name: 'Refund Paradox', blurb: 'They got it back. They never paid.' },
    ],
  },
  {
    id: 'u_youtube', stage: 5, name: 'The Everything Channel', blurb: 'Every moment, with your face in the corner.',
    cost: 7.3e64, rate: 3.5e54, lp: 1.7e10,
    tools: [
      { name: 'Skip Intro of Time', blurb: 'Straight to the good part: you.' },
      { name: 'Autoplay Forever', blurb: 'Up next: the next universe.' },
      { name: 'Comments From the Future', blurb: 'They say you fell off.' },
      { name: 'Director\'s Cut of History', blurb: 'You are in every scene.' },
    ],
  },
  {
    id: 'u_pod', stage: 5, name: 'Fabric of Reality', blurb: 'It is a cotton blend.',
    cost: 8e65, rate: 2.5e55, lp: 2.6e10,
    tools: [
      { name: 'Reversible Dimensions', blurb: 'Inside out is a second look.' },
      { name: 'Size Infinity', blurb: 'Runs a little small.' },
      { name: 'Care Label of the Cosmos', blurb: 'Do not tumble dry.' },
      { name: 'Space-Time Seams', blurb: 'It already sold out tomorrow.' },
    ],
  },
  {
    id: 'u_smma', stage: 5, name: 'Ministry of Meaning', blurb: 'The meaning of life is now a slogan.',
    cost: 8.8e66, rate: 1.7e56, lp: 4e10,
    tools: [
      { name: 'Destiny Retargeting', blurb: 'You will see it again.' },
      { name: 'Logo on Every Atom', blurb: 'One tiny invoice each.' },
      { name: 'Brand Voice of Thunder', blurb: 'Friendly, but loud.' },
      { name: 'A/B Test of Reality', blurb: 'You live in version B.' },
    ],
  },
  {
    id: 'u_trading', stage: 5, name: 'Infinity Bank', blurb: 'Your balance is a sideways eight.',
    cost: 9.7e67, rate: 1.2e57, lp: 6.3e10,
    tools: [
      { name: 'Money Before Money', blurb: 'You got in very early.' },
      { name: 'Interest in Everything', blurb: 'Especially in you.' },
      { name: 'Quantum Portfolio', blurb: 'Up and down until you look.' },
      { name: 'Rounding Error Fund', blurb: 'It owns nine galaxies.' },
    ],
  },
  {
    id: 'u_aiaa', stage: 5, name: 'Simulation Department', blurb: 'You run the simulation. On a laptop.',
    cost: 1.1e69, rate: 8.7e57, lp: 9.7e10,
    tools: [
      { name: 'Automated Free Will', blurb: 'One less thing to do.' },
      { name: 'Backup of Everything', blurb: 'It is on a stick. Somewhere.' },
      { name: 'Background Characters', blurb: 'They all say good morning.' },
      { name: 'Agent for Your Agent', blurb: 'They have lunch without you.' },
    ],
  },
  {
    id: 'u_course', stage: 5, name: 'University of the Universe', blurb: 'It was right there in the name.',
    cost: 1.2e70, rate: 6.1e58, lp: 1.5e11,
    tools: [
      { name: 'Entry Exam: Existing', blurb: 'Most people pass.' },
      { name: 'Answers to Everything', blurb: 'Chapter 42 costs extra.' },
      { name: 'Time Loop Cohort', blurb: 'Starts Monday. Every Monday.' },
      { name: 'Professors You, You and You', blurb: 'From three timelines.' },
    ],
  },
  {
    id: 'u_saas', stage: 5, name: 'Reality 2.0', blurb: 'The beta had dinosaurs.',
    cost: 1.3e71, rate: 4.3e59, lp: 2.3e11,
    tools: [
      { name: 'Dark Mode', blurb: 'It was already on.' },
      { name: 'Physics Settings', blurb: 'Gravity is now a slider.' },
      { name: 'Bug Fixes', blurb: 'Mosquitoes were one.' },
      { name: 'Premium Colours', blurb: 'There are four new ones.' },
    ],
  },
  {
    id: 'u_circle', stage: 5, name: 'Council of Yous', blurb: 'Every version of you, in one chat.',
    cost: 1.4e72, rate: 3e60, lp: 3.6e11,
    tools: [
      { name: 'Evil You', blurb: 'Has a better routine, sadly.' },
      { name: 'Humble You', blurb: 'Nobody invites that one.' },
      { name: 'Future You', blurb: 'Says thanks. Looks tired.' },
      { name: 'The Original You', blurb: 'Still in the basement, on a laptop.' },
    ],
  },
  // <<< universe_businesses
];
export const stageOf = (x: { stage?: Stage }): Stage => x.stage ?? 0;

export type House = {
  id: string; stage?: Stage; name: string; blurb: string;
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
  // ---- City. {name} is what the player calls themselves.
  { id: 'city', stage: 1, name: '{name} City', blurb: 'The last mayor needed the money.', cost: 6e14, lp: 28e3, mult: 14, accent: '#ffb35c' },
  { id: 'harbour', stage: 1, name: 'Harbour District', blurb: 'Your ships. Somebody else\'s containers.', cost: 3e16, lp: 48e3, mult: 20, accent: '#5fd0e0' },
  { id: 'downtown', stage: 1, name: 'Downtown', blurb: 'Forty towers. One name on all of them.', cost: 4e18, lp: 130e3, mult: 30, accent: '#b98bff' },
  // >>> country_world_places
  { id: 'country', stage: 2, name: '{name}land', blurb: 'The old king wanted to travel more.', cost: 6e26, lp: 4.5e6, mult: 45, accent: '#8fce7a' },
  { id: 'farmbelt', stage: 2, name: 'Farm Belt', blurb: 'Miles of fields. They grow followers.', cost: 2e30, lp: 1.2e7, mult: 70, accent: '#ffd84a' },
  { id: 'capital', stage: 2, name: 'Capital Region', blurb: 'Moved closer to your couch.', cost: 4e33, lp: 3.5e7, mult: 110, accent: '#ffb35c' },
  { id: 'world', stage: 3, name: 'Planet {name}', blurb: 'Earth was already taken. By you.', cost: 3e37, lp: 1.8e8, mult: 170, accent: '#5fd0ff' },
  { id: 'seas', stage: 3, name: 'The Seven Seas', blurb: 'You negotiated it down from eight.', cost: 3e42, lp: 7e8, mult: 260, accent: '#5fb7e0' },
  { id: 'orbit', stage: 3, name: 'Low Orbit', blurb: 'Great light. No permits.', cost: 1e47, lp: 2.5e9, mult: 400, accent: '#b98bff' },
  // <<< country_world_places
  // >>> galaxy_universe_places
  { id: 'galaxy', stage: 4, name: 'The {name} Way', blurb: 'The Milky Way was a dairy brand anyway.', cost: 3e50, lp: 1.4e10, mult: 650, accent: '#c79bff' },
  { id: 'spiral', stage: 4, name: 'Spiral Arm Estates', blurb: 'A gated community. The gate is a nebula.', cost: 3e55, lp: 5e10, mult: 1000, accent: '#ff9ccc' },
  { id: 'core', stage: 4, name: 'Galactic Core', blurb: 'There is a black hole. You call it the wine cellar.', cost: 1e60, lp: 1.8e11, mult: 1600, accent: '#ffd84a' },
  { id: 'universe', stage: 5, name: '{name}verse', blurb: 'It had no owner. You checked twice.', cost: 3e63, lp: 9e11, mult: 2500, accent: '#7fe8e0' },
  { id: 'edge', stage: 5, name: 'Edge of Everything', blurb: 'Sea view, except the sea is nothing.', cost: 3e68, lp: 3e12, mult: 4000, accent: '#8fb8ff' },
  { id: 'outside', stage: 5, name: 'Outside the Universe', blurb: 'There is a door. It smells like soup.', cost: 1e73, lp: 1.1e13, mult: 6500, accent: '#ffb35c' },
  // <<< galaxy_universe_places
];

export type ItemKind = 'look' | 'fit' | 'setup' | 'flex' | 'brand' | 'landmark' | 'sky' | 'orbit';
export type Item = {
  id: string; name: string; blurb: string; kind: ItemKind;
  cost: number; lp: number;
  /** Index into HOUSES needed first */
  house: number;
  /** Another item you must own first */
  needs?: string;
  /** Extra income, 0.05 = +5% */
  income?: number;
  /** Each tap also pays this share of one second of income */
  tap?: number;
};

export const KIND_LABEL: Record<ItemKind, string> = {
  look: 'Looks', fit: 'Fits', setup: 'Desk setup', flex: 'Flexes',
  brand: 'Your face on things', landmark: 'Landmarks', sky: 'In the sky', orbit: 'In space',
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
  { id: 'watch', name: '"Swiss-ish" Watch', blurb: 'Ticks a little too loud.', kind: 'flex', cost: 2.5e6, lp: 90, house: 2, income: 0.1 },
  { id: 'neon', name: 'HUSTLE Neon Sign', blurb: 'So you remember what to do.', kind: 'flex', cost: 25e6, lp: 130, house: 3, income: 0.1 },
  { id: 'lambo', name: "Photo With a Stranger's Lambroke", blurb: 'He came back mid-shoot.', kind: 'flex', cost: 250e6, lp: 200, house: 3, income: 0.1 },
  { id: 'plaque', name: 'Gold-ish Button', blurb: 'From Mehtsy. Spray paint still wet.', kind: 'flex', cost: 4e9, lp: 300, house: 4, income: 0.15 },
  { id: 'plunge', name: 'Cold Plunge', blurb: 'Two seconds in. Two hours of content.', kind: 'flex', cost: 20e9, lp: 400, house: 4, income: 0.15 },
  { id: 'cash', name: 'Prop Money Stacks', blurb: '"For motion picture use only."', kind: 'flex', cost: 400e9, lp: 600, house: 5, income: 0.2 },
  { id: 'jet', name: 'Parked Jet Photo', blurb: 'It has no engines. Nobody checks.', kind: 'flex', cost: 1.5e12, lp: 800, house: 5, income: 0.2 },
  { id: 'lion', name: 'Solid Gold Lion', blurb: 'Solid plastic lion.', kind: 'flex', cost: 5e12, lp: 1000, house: 5, income: 0.25 },

  { id: 'billboard', name: 'Billboard of You', blurb: 'Every street. Both directions.', kind: 'brand', cost: 2e15, lp: 1500, house: 7, income: 0.2 },
  { id: 'park', name: 'Larp Park', blurb: 'Please keep off the brand.', kind: 'landmark', cost: 6e15, lp: 2000, house: 7, income: 0.2 },
  { id: 'hq', name: 'Headquarters', blurb: 'Sixty floors. You use one chair.', kind: 'landmark', cost: 2e16, lp: 3000, house: 7, tap: 0.1 },
  { id: 'lighthouse', name: 'Ring Light Lighthouse', blurb: 'Ships arrive well lit.', kind: 'landmark', cost: 1.5e17, lp: 5000, house: 8, income: 0.25 },
  { id: 'yacht', name: 'Superyacht', blurb: 'Too big for the harbour. It is the harbour.', kind: 'landmark', cost: 5e17, lp: 7000, house: 8, income: 0.25 },
  { id: 'bridge', name: 'Selfie Bridge', blurb: 'Traffic stops for the lighting.', kind: 'landmark', cost: 1.5e18, lp: 9000, house: 8, income: 0.25 },
  { id: 'screen', name: 'Giant Screen', blurb: 'Your morning routine, on loop, for everyone.', kind: 'brand', cost: 1.2e19, lp: 12e3, house: 9, income: 0.3 },
  { id: 'biceps', name: 'Biceps Tower', blurb: 'The lift goes up the vein.', kind: 'landmark', cost: 4e19, lp: 16e3, house: 9, income: 0.3 },
  { id: 'monorail', name: 'Monorail', blurb: 'Goes in a circle. So does the advice.', kind: 'landmark', cost: 1.2e20, lp: 20e3, house: 9, income: 0.3 },
  { id: 'stadium', name: 'Your Own Stadium', blurb: 'Eighty thousand seats for a product launch.', kind: 'landmark', cost: 6e20, lp: 60e3, house: 9, income: 2 },
  { id: 'wheel', name: 'Ferris Wheel of Fortune', blurb: 'You get off exactly where you got on.', kind: 'landmark', cost: 1e21, lp: 28e3, house: 9, income: 0.35 },
  { id: 'taxis', name: 'Lambroke Taxi Fleet', blurb: 'The stranger sold you all of them.', kind: 'brand', cost: 3e21, lp: 34e3, house: 9, tap: 0.15 },
  { id: 'blimp', name: 'Blimp of Your Head', blurb: 'To scale.', kind: 'sky', cost: 1e22, lp: 42e3, house: 9, income: 0.35 },
  { id: 'airport', name: 'Private Airport', blurb: 'The jet has engines now.', kind: 'landmark', cost: 2e23, lp: 150e3, house: 9, income: 4 },
  { id: 'cannon', name: 'Cash Cannon', blurb: 'Fires hourly. Still prop money.', kind: 'brand', cost: 6e23, lp: 60e3, house: 9, income: 0.4 },
  { id: 'bigjet', name: 'Jet That Actually Flies', blurb: 'You checked twice.', kind: 'sky', cost: 3e24, lp: 75e3, house: 9, income: 0.4 },
  { id: 'fireworks', name: 'Daily Fireworks', blurb: 'Every day is launch day.', kind: 'sky', cost: 1.5e25, lp: 90e3, house: 9, income: 0.4 },
  { id: 'statue', name: 'Golden Statue of You', blurb: 'Ninety metres tall, still taking a selfie.', kind: 'landmark', cost: 1.2e26, lp: 400e3, house: 9, income: 8 },
  { id: 'dome', name: 'Glass Dome', blurb: 'You cancelled weather.', kind: 'sky', cost: 1.8e26, lp: 150e3, house: 9, income: 0.5 },
  { id: 'lasers', name: 'Laser Eyes for the Statue', blurb: 'The next country has complained.', kind: 'brand', cost: 3e26, lp: 250e3, house: 9, income: 0.5, needs: 'statue' },
  // >>> country_things
  { id: 'interns', name: 'Army of Interns', blurb: 'They march for exposure.', kind: 'brand', cost: 9e26, lp: 200e3, house: 10, income: 0.5 },
  { id: 'money', name: 'Money With Your Face', blurb: 'Accepted in most of your shops.', kind: 'brand', cost: 4.4e27, lp: 266e3, house: 10, income: 0.6 },
  { id: 'highways', name: 'Highways to Nowhere', blurb: 'They all lead back to your billboard.', kind: 'landmark', cost: 2.1e28, lp: 353e3, house: 10, income: 0.7 },
  { id: 'crops', name: 'Crop Circle Logo', blurb: 'The aliens asked for the font.', kind: 'landmark', cost: 1e29, lp: 469e3, house: 10, tap: 0.15 },
  { id: 'town', name: 'Town of {name}', blurb: 'Population: fans.', kind: 'landmark', cost: 5.1e29, lp: 622e3, house: 11, income: 1 },
  { id: 'anthem', name: 'Anthem Towers', blurb: 'It is your podcast intro. Every hour.', kind: 'brand', cost: 2.5e30, lp: 826e3, house: 11, income: 1.2 },
  { id: 'train', name: 'Bullet Train', blurb: 'Zero stops. That is the feature.', kind: 'landmark', cost: 1.2e31, lp: 1.1e6, house: 11, income: 1.5 },
  { id: 'larpland', name: 'Larpland Theme Park', blurb: 'The queue is the ride.', kind: 'landmark', cost: 5.9e31, lp: 1.5e6, house: 11, income: 2 },
  { id: 'flag', name: 'World\'s Biggest Flag', blurb: 'It is mostly teeth.', kind: 'brand', cost: 2.9e32, lp: 1.9e6, house: 12, income: 2.5 },
  { id: 'weather', name: 'Personal Weather', blurb: 'It only rains on the neighbours.', kind: 'sky', cost: 1.4e33, lp: 2.6e6, house: 12, tap: 0.2 },
  { id: 'ringwall', name: 'Border of Ring Lights', blurb: 'The coast has never looked younger.', kind: 'landmark', cost: 6.9e33, lp: 3.4e6, house: 12, income: 4 },
  { id: 'volcano', name: 'Volcano With a VIP Area', blurb: 'Bottle service near the lava.', kind: 'landmark', cost: 3.4e34, lp: 4.5e6, house: 12, income: 5 },
  { id: 'mount', name: 'Mount You', blurb: 'Carved in one night. By robots. With notes.', kind: 'landmark', cost: 1.6e35, lp: 6e6, house: 12, income: 8 },
  { id: 'launchpad', name: 'Launch Pad', blurb: 'Every founder has one eventually.', kind: 'sky', cost: 8e35, lp: 8e6, house: 12, income: 12 },
  // <<< country_things
  // >>> world_things
  { id: 'satellites', name: 'Selfie Satellites', blurb: 'Every angle. Every orbit.', kind: 'orbit', cost: 8e37, lp: 1.2e7, house: 13, income: 4 },
  { id: 'alienboard', name: 'Billboard for Aliens', blurb: 'Reads: "DM me for prices".', kind: 'orbit', cost: 5.7e38, lp: 1.6e7, house: 13, income: 5 },
  { id: 'smile', name: 'Smile Canal', blurb: 'Dug across three continents. Worth it.', kind: 'landmark', cost: 4.1e39, lp: 2.2e7, house: 13, income: 6 },
  { id: 'aurora', name: 'Sponsored Northern Lights', blurb: 'They spell your promo code.', kind: 'sky', cost: 2.9e40, lp: 3e7, house: 13, tap: 0.25 },
  { id: 'pinksea', name: 'Oceans in Your Brand Colour', blurb: 'The fish signed a release form.', kind: 'brand', cost: 2.1e41, lp: 4e7, house: 14, income: 10 },
  { id: 'orbitlambo', name: 'Lambroke in Orbit', blurb: 'Zero miles on the clock.', kind: 'orbit', cost: 1.5e42, lp: 5.4e7, house: 14, income: 12 },
  { id: 'station', name: 'Penthouse Space Station', blurb: 'No neighbours above you.', kind: 'orbit', cost: 1.1e43, lp: 7.3e7, house: 14, income: 15 },
  { id: 'goldyou', name: 'Statue Visible From Space', blurb: 'The space station complained.', kind: 'landmark', cost: 7.6e43, lp: 9.9e7, house: 14, income: 20 },
  { id: 'comet', name: 'Comet With Your Handle', blurb: 'Comes back every 76 years. Like your ex-clients.', kind: 'sky', cost: 5.4e44, lp: 1.3e8, house: 15, income: 25 },
  { id: 'ring', name: 'Ring Light Around the Planet', blurb: 'Saturn is copying you.', kind: 'orbit', cost: 3.9e45, lp: 1.8e8, house: 15, income: 35 },
  { id: 'elevator', name: 'Space Elevator', blurb: 'The music is your podcast.', kind: 'landmark', cost: 2.7e46, lp: 2.4e8, house: 15, tap: 0.3 },
  { id: 'planetshades', name: 'Sunglasses for the Planet', blurb: 'It looks up at the sun a lot.', kind: 'brand', cost: 2e47, lp: 3.3e8, house: 15, income: 50 },
  { id: 'goldenhour', name: 'Permanent Golden Hour', blurb: 'You moved the sun a little.', kind: 'sky', cost: 1.4e48, lp: 4.4e8, house: 15, income: 70 },
  { id: 'moon', name: 'Your Face on the Moon', blurb: 'The tides look up to you.', kind: 'orbit', cost: 1e49, lp: 6e8, house: 15, income: 120 },
  // <<< world_things
  // >>> galaxy_things
  { id: 'starname', name: 'Constellation of You', blurb: 'Connect the dots. It is your jawline.', kind: 'sky', cost: 8e50, lp: 8e8, house: 16, income: 150 },
  { id: 'spaceyacht', name: 'Space Yacht', blurb: 'There is no water. That was never the point.', kind: 'orbit', cost: 5.7e51, lp: 1.1e9, house: 16, income: 180 },
  { id: 'beltbuckle', name: 'Asteroid Belt With a Buckle', blurb: 'Designer. It holds the planets up.', kind: 'orbit', cost: 4.1e52, lp: 1.5e9, house: 16, income: 220 },
  { id: 'alienfans', name: 'Alien Fan Club', blurb: 'Three hands each. All of them clapping.', kind: 'brand', cost: 2.9e53, lp: 2e9, house: 16, tap: 0.35 },
  { id: 'lampshade', name: 'Lampshade for a Sun', blurb: 'The light was a bit harsh.', kind: 'landmark', cost: 2.1e54, lp: 2.7e9, house: 17, income: 300 },
  { id: 'pluto', name: 'Pluto, but a Planet Again', blurb: 'You made one phone call.', kind: 'landmark', cost: 1.5e55, lp: 3.6e9, house: 17, income: 360 },
  { id: 'supernova', name: 'Birthday Supernova', blurb: 'It is not your birthday.', kind: 'sky', cost: 1.1e56, lp: 4.9e9, house: 17, income: 450 },
  { id: 'starlogo', name: 'Logo Across the Stars', blurb: 'Visible for 900 light years. In bold.', kind: 'brand', cost: 7.6e56, lp: 6.6e9, house: 17, income: 550 },
  { id: 'wormhole', name: 'Private Wormhole', blurb: 'It goes to the gym car park.', kind: 'orbit', cost: 5.4e57, lp: 8.9e9, house: 17, income: 700 },
  { id: 'ufos', name: 'Rental UFO', blurb: 'Bring your own cow.', kind: 'orbit', cost: 3.9e58, lp: 1.2e10, house: 18, tap: 0.4 },
  { id: 'infinitypool', name: 'Black Hole Infinity Pool', blurb: 'Nobody has ever left a bad review.', kind: 'landmark', cost: 2.7e59, lp: 1.6e10, house: 18, income: 900 },
  { id: 'galaxychain', name: 'Galaxy on a Chain', blurb: '24 carats. 200 billion stars.', kind: 'brand', cost: 2e60, lp: 2.2e10, house: 18, income: 1200 },
  { id: 'nebulaface', name: 'Nebula of Your Face', blurb: 'Fourteen light years of cheekbone.', kind: 'sky', cost: 1.4e61, lp: 3e10, house: 18, income: 1600 },
  { id: 'andromeda', name: 'Andromeda Merger', blurb: 'Two galaxies. One brand.', kind: 'landmark', cost: 1e62, lp: 4e10, house: 18, income: 2500 },
  // <<< galaxy_things
  // >>> universe_things
  { id: 'spares', name: 'Spare Universes', blurb: 'In case you get bored of this one.', kind: 'orbit', cost: 8e63, lp: 5e10, house: 19, income: 1500 },
  { id: 'bigbang', name: 'Big Bang Reboot', blurb: 'Same bang. Better lighting.', kind: 'sky', cost: 5.7e64, lp: 6.8e10, house: 19, income: 1800 },
  { id: 'autograph', name: 'Your Autograph on Reality', blurb: 'Bottom right corner.', kind: 'brand', cost: 4.1e65, lp: 9.1e10, house: 19, income: 2200 },
  { id: 'timewatch', name: 'Watch That Owns Time', blurb: 'It tells time what to do.', kind: 'landmark', cost: 2.9e66, lp: 1.2e11, house: 19, tap: 0.45 },
  { id: 'goldinfinity', name: 'Infinity, but Gold', blurb: 'The normal one looked a bit plain.', kind: 'brand', cost: 2.1e67, lp: 1.7e11, house: 20, income: 3000 },
  { id: 'hands', name: 'Hands Holding the Universe', blurb: 'They are yours. Fresh manicure.', kind: 'landmark', cost: 1.5e68, lp: 2.3e11, house: 20, income: 3600 },
  { id: 'parking', name: 'Fourth Dimension Parking', blurb: 'You can park yesterday.', kind: 'landmark', cost: 1.1e69, lp: 3e11, house: 20, income: 4500 },
  { id: 'rainbow', name: 'Rainbow Driveway', blurb: 'Four billion light years, then a garage.', kind: 'sky', cost: 7.6e69, lp: 4.1e11, house: 20, income: 5500 },
  { id: 'dice', name: 'Loaded Dice', blurb: 'The universe plays. You win.', kind: 'orbit', cost: 5.4e70, lp: 5.6e11, house: 20, income: 7000 },
  { id: 'boxcat', name: 'Cat in a Box', blurb: 'It is both rich and famous.', kind: 'brand', cost: 3.9e71, lp: 7.5e11, house: 21, tap: 0.5 },
  { id: 'crown', name: 'Crown of Galaxies', blurb: 'Heavy. Worth it.', kind: 'landmark', cost: 2.7e72, lp: 1e12, house: 21, income: 9000 },
  { id: 'snowglobe', name: 'Universe in a Snow Globe', blurb: 'Shake it for new stars.', kind: 'landmark', cost: 2e73, lp: 1.4e12, house: 21, income: 12000 },
  { id: 'halo', name: 'Self-Awarded Halo', blurb: 'The committee was you.', kind: 'sky', cost: 1.4e74, lp: 1.9e12, house: 21, income: 16000 },
  { id: 'giantyou', name: 'You, but Bigger Than Everything', blurb: 'Still five foot eight, officially.', kind: 'orbit', cost: 1e75, lp: 2.5e12, house: 21, income: 25000 },
  // <<< universe_things
];
