# Idle Larp

A pixel art idle clicker for iOS and Android. Start in grandma's basement, tap the laptop for $1, buy hustles, raise your Larp Power, move somewhere you cannot afford, get exposed, repeat.

```bash
npm install
npm start          # Expo Go: everything except real ads
npm run dev        # development build: real AdMob test ads
npm test           # game rules
npm run typecheck
npm run sim        # a bot plays three runs and prints the pacing
npm run art        # redraw every sprite into assets/art
npm run sound      # rebuild the music and effects in assets/sound
npm run build:web  # dist/idle-larp.html, one playable file
```

- `src/game/data.ts`: every hustle, tool, house and item, with prices. Edit this to add content or rebalance.
- `src/game/logic.ts`: the rules, with no UI in them.
- `src/game/offers.ts`: the random video offers: stories, rewards, timing.
- `src/ads/`: AdMob rewarded videos. Web and Expo Go show a stand-in.
- `src/store.ts`: clock, autosave, offline earnings.
- `src/ui/`: screens. `Scene.tsx` stacks the sprites.
- `src/ui/reactions.ts`: what his things do when you tap them. `scripts/moves.mjs` draws the extra pieces.
- `scripts/art.mjs`: the art, drawn in code.

Code shrinking is turned off for Android release builds (`expo-build-properties` in `app.json`). With it on, it strips `WorkDatabase_Impl`, which the AdMob library needs, and the app crashes before it opens.

Before a store release: pick your own `bundleIdentifier` and `package` in `app.json`, then build with `npx eas-cli@latest build`.

## Turning on real ads

The app ships with Google's test ads, which pay nothing.

1. In AdMob, add an iOS app and an Android app, and one **Rewarded** ad unit in each.
2. Put the two app IDs (`ca-app-pub-...~...`) in `app.json` under `react-native-google-mobile-ads`.
3. Put the two ad unit IDs (`ca-app-pub-.../...`) in `src/ads/config.ts`.
4. In AdMob under Privacy & messaging, publish a European consent message. The app shows it when needed.
5. Make a new build. Development builds always use test ads, because tapping your own real ads can get the account banned.

## Stages

The game is a line of places in `src/game/data.ts`, grouped into stages. The stages are Home, City, Country, World, Galaxy and Universe. Each stage has its own screen, businesses and things to buy, and takes a regular player about two days (`npm run sim` prints the pacing). Moving to the next place takes enough Larp Power and every thing on sale so far. Getting exposed opens once the player owns the Private Island and everything up to it. The bonus grows the further they go, and getting exposed after owning every place and every thing makes taps pay a billion times more for good. From the city on, the button in the top right corner shows what he has become (`src/game/looks.ts`, art in `scripts/portraits.mjs`).

Every stage is drawn with half-size pixels on a 288x416 scene. His rooms are drawn by `scripts/art.mjs` through the `Fine` canvas, with the small details added in `scripts/home.mjs`. The later stages are in `scripts/downtown.mjs` (City), `country.mjs`, `world.mjs`, `galaxy.mjs` and `universe.mjs`, with shared helpers and the layout rules in `scripts/fine.mjs`. Backgrounds are wider than the scene, so `Scene.tsx` can show the whole scene on any phone. `city.mjs`, `planet.mjs` and `cosmos.mjs` hold the bigger-pixel pieces those stages reuse, and the icons.

`npm run build:web` makes a test page with a "+$10Dc" button in Settings. Store builds do not have it.
