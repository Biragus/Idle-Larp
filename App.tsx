import { Jersey15_400Regular } from '@expo-google-fonts/jersey-15/400Regular';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HUSTLES, ITEMS, STAGES } from './src/game/data.ts';
import { buyHouse, buyItem, buyLevels, buyTool, cloutGain, CLOUT_BONUS, getExposed, isComplete, stageNow, type GameState } from './src/game/logic.ts';
import { act, feedback, clearAway, getState, run, save, start, useAway, useGame, useReady } from './src/store';
import { HustlesPanel } from './src/ui/HustlesPanel';
import { C, Icon, T } from './src/ui/kit';
import { LifestylePanel } from './src/ui/LifestylePanel';
import { OfferIcon, OfferSheets, useOffers } from './src/ui/Offers';
import { AwaySheet, ExposeSheet, MoveSheet } from './src/ui/Overlay';
import { PortraitButton, PortraitSheet } from './src/ui/Portrait';
import { Scene } from './src/ui/Scene';
import { SettingsPanel } from './src/ui/SettingsPanel';
import { TopBar } from './src/ui/TopBar';

SplashScreen.preventAutoHideAsync().catch(() => {});

type Tab = 'settings' | 'lifestyle' | 'hustles';
const TABS: Tab[] = ['settings', 'lifestyle', 'hustles'];

/** A dot shows on a tab when it holds something new you can buy. */
const alerts = (s: GameState): Record<Tab, boolean> => ({
  settings: false,
  lifestyle: buyHouse(s) !== s || ITEMS.some((i) => buyItem(s, i) !== s),
  hustles: HUSTLES.some((h) => buyTool(s, h) !== s || (!s.levels[h.id] && buyLevels(s, h, 1) !== s)),
});

function Game() {
  const away = useAway();
  const dot = useGame(alerts);
  const house = useGame((s) => s.house);
  const stage = STAGES[useGame(stageNow)];
  const look: Record<Tab, [string, string]> = { settings: ['settings', 'Settings'], lifestyle: [stage.thingsIcon, stage.things], hustles: [stage.hustlesIcon, stage.hustles] };
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab | null>(null);
  const [sheet, setSheet] = useState<'move' | 'expose' | 'portrait' | null>(null);
  const offers = useOffers();
  const askMove = useCallback(() => setSheet('move'), []);
  const askPortrait = useCallback(() => setSheet('portrait'), []);
  const askExpose = useCallback(() => setSheet('expose'), []);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <TopBar />
      <View style={{ flex: tab ? 5 : 1, minHeight: 0 }}>
        <Scene />
        <OfferIcon offers={offers} />
        <PortraitButton onOpen={askPortrait} />
      </View>
      {tab && (
        <View style={{ flex: 8, minHeight: 0, backgroundColor: C.bg, borderTopWidth: 4, borderColor: C.ink }}>
          {tab === 'hustles' && <HustlesPanel />}
          {tab === 'lifestyle' && <LifestylePanel onMove={askMove} onExpose={askExpose} />}
          {tab === 'settings' && <SettingsPanel />}
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 6, padding: 8, paddingBottom: 8 + insets.bottom, backgroundColor: C.bg, borderTopWidth: 4, borderColor: C.ink }}>
        {TABS.map((id) => (
          <Pressable key={id} testID={`tab-${id}`} onPress={() => setTab(tab === id ? null : id)}
            accessibilityRole="button" accessibilityLabel={look[id][1]} accessibilityState={{ expanded: tab === id }}
            style={{ flex: id === 'settings' ? 0.8 : 1, alignItems: 'center', paddingVertical: 6, backgroundColor: tab === id ? C.raised : C.panel, borderWidth: 3, borderBottomWidth: tab === id ? 3 : 5, borderColor: C.ink }}>
            <Icon name={look[id][0]} size={34} />
            <T size={14}>{look[id][1]}</T>
            {dot[id] && tab !== id && <View style={{ position: 'absolute', top: 5, right: 5, width: 12, height: 12, backgroundColor: C.money, borderWidth: 2, borderColor: C.ink }} />}
          </Pressable>
        ))}
      </View>
      {sheet === 'move' && <MoveSheet house={house} onClose={() => { setSheet(null); setTab(null); }} />}
      {sheet === 'portrait' && <PortraitSheet onClose={() => setSheet(null)} />}
      {sheet === 'expose' && (
        <ExposeSheet stage={stageNow(getState())} finished={isComplete(getState())} gain={Math.round(cloutGain(getState()) * CLOUT_BONUS * 100)} onCancel={() => setSheet(null)}
          onConfirm={() => { act((g) => getExposed(g, Date.now())); save(); feedback('exposed'); setSheet(null); setTab(null); }} />
      )}
      <OfferSheets offers={offers} />
      {away && <AwaySheet away={away} onClose={clearAway} />}
    </View>
  );
}

export default function App() {
  const { height } = useWindowDimensions();
  const [fonts, fontError] = useFonts({ Jersey15_400Regular });
  const ready = useReady();
  useEffect(() => { start(); return run(); }, []);
  const show = ready && (fonts || !!fontError);
  useEffect(() => { if (show) SplashScreen.hideAsync().catch(() => {}); }, [show]);
  return (
    <SafeAreaProvider style={{ backgroundColor: C.ink }}>
      <StatusBar style="light" />
      {/* Phone-shaped even in a wide browser window */}
      <View style={{ flex: 1, width: '100%', maxWidth: Math.max(520, height * 0.62), alignSelf: 'center' }}>{show && <Game />}</View>
    </SafeAreaProvider>
  );
}
