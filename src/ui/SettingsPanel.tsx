import { memo, useEffect, useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import * as ads from '../ads';
import { HOUSES } from '../game/data.ts';
import { cash, short } from '../game/format.ts';
import { cloutMult, newGame, nextHouse, prefsOf, stageNow, type GameState, type Prefs } from '../game/logic.ts';
import { act, feedback, save, setPref, useGame } from '../store';
import { Box, Btn, C, T } from './kit';
import { NameInput } from './Overlay';

/** Only `npm run build:web` turns this on; store builds never show it. */
const TEST_TOOLS = process.env.EXPO_PUBLIC_TEST_TOOLS === '1';
/** Grows with the game, so a few taps always reach the next place. */
const testCash = (g: GameState) => Math.max(1e34, 10 * (nextHouse(g) ?? HOUSES[g.house]).cost);

const PREFS: [keyof Prefs, string][] = [['music', 'Music'], ['sound', 'Sound effects'], ...(Platform.OS === 'web' ? [] : [['haptics', 'Vibration'] as [keyof Prefs, string]])];

const Row = ({ k, v }: { k: string; v: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><T color={C.dim}>{k}</T><T>{v}</T></View>
);

function Stats() {
  const v = useGame((s) => ({ earned: cash(s.runEarned), taps: short(s.taps), exposures: String(s.exposures), clout: `+${Math.round((cloutMult(s.clout) - 1) * 100)}%` }));
  return (
    <Box style={{ gap: 6 }}>
      <Row k="Earned this life" v={v.earned} />
      <Row k="Taps" v={v.taps} />
      <Row k="Times exposed" v={v.exposures} />
      <Row k="Clout bonus" v={v.clout} />
    </Box>
  );
}

export const SettingsPanel = memo(function SettingsPanel() {
  const s = useGame(prefsOf);
  const city = useGame((g) => stageNow(g) > 0);
  const extra = useGame(testCash);
  const [sure, setSure] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  useEffect(() => { ads.needsPrivacyButton().then(setPrivacy); }, []);
  return (
    <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
      <T size={20}>Settings</T>
      <Box style={{ gap: 8 }}>
        {PREFS.map(([key, label]) => (
          <View key={key} style={{ flexDirection: 'row', alignItems: 'center' }}>
            <T style={{ flex: 1 }}>{label}</T>
            <Btn tone={s[key] ? 'buy' : 'plain'} label={s[key] ? 'On' : 'Off'} accessibilityLabel={`${label}: ${s[key] ? 'on' : 'off'}`}
              onPress={() => { setPref(key, !s[key]); feedback('buy'); }} />
          </View>
        ))}
        {privacy && <Btn tone="plain" label="Ad privacy choices" onPress={() => { ads.openPrivacy(); }} />}
      </Box>
      {city && <Box style={{ gap: 6 }}><T color={C.dim}>The name on everything you own</T><NameInput /></Box>}
      {TEST_TOOLS && (
        <Box style={{ gap: 8 }}>
          <T color={C.gold}>Testing only. This button is not in the real app.</T>
          <Btn label={`Add ${cash(extra)}`} onPress={() => { act((g) => ({ ...g, money: g.money + extra })); save(); feedback('buy'); }} />
        </Box>
      )}
      <Stats />
      <Box style={{ gap: 8 }}>
        <T>{sure ? 'This deletes everything, including your clout bonus. There is no undo.' : 'Start over from nothing.'}</T>
        {sure ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn style={{ flex: 1 }} tone="plain" label="Keep playing" onPress={() => setSure(false)} />
            <Btn style={{ flex: 1 }} tone="bad" label="Delete it all" onPress={() => { act((g) => ({ ...newGame(Date.now()), ...prefsOf(g) })); save(); setSure(false); }} />
          </View>
        ) : <Btn tone="plain" label="Reset game" onPress={() => setSure(true)} />}
      </Box>
      <T size={13} color={C.dim} style={{ padding: 4 }}>All money here is fake, like the lifestyle. Product names belong to their owners, who are not involved in this. Nothing here is business advice.</T>
    </ScrollView>
  );
});
