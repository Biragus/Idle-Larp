# Idle Larp

A pixel art idle clicker for iOS and Android. Start in grandma's basement, tap the laptop for $1, buy hustles, raise your Larp Power, move somewhere you cannot afford, get exposed, repeat.

```bash
npm install
npm start          # scan the QR code with Expo Go, or press i / a / w
npm test           # game rules
npm run typecheck
npm run sim        # a bot plays three runs and prints the pacing
npm run art        # redraw every sprite into assets/art
npm run build:web  # dist/idle-larp.html, one playable file
```

- `src/game/data.ts`: every hustle, tool, house and item, with prices. Edit this to add content or rebalance.
- `src/game/logic.ts`: the rules, with no UI in them.
- `src/store.ts`: clock, autosave, offline earnings.
- `src/ui/`: screens. `Scene.tsx` stacks the sprites.
- `scripts/art.mjs`: the art, drawn in code.

Before a store release: pick your own `bundleIdentifier` and `package` in `app.json`, then build with `npx eas-cli@latest build`.
