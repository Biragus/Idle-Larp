import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { cash, short } from '../game/format.ts';
import { cloutMult, newGame, type GameState } from '../game/logic.ts';
import { act, buzz, save } from '../store';
import { Box, Btn, C, T } from './kit';

const Row = ({ k, v }: { k: string; v: string }) => (
  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 10 }}><T color={C.dim}>{k}</T><T>{v}</T></View>
);

export function SettingsPanel({ s }: { s: GameState }) {
  const [sure, setSure] = useState(false);
  return (
    <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
      <T size={20}>Settings</T>
      <Box style={{ flexDirection: 'row', alignItems: 'center' }}>
        <T style={{ flex: 1 }}>Vibration</T>
        <Btn tone={s.haptics ? 'buy' : 'plain'} label={s.haptics ? 'On' : 'Off'} onPress={() => { act((g) => ({ ...g, haptics: !g.haptics })); buzz('buy'); }} />
      </Box>
      <Box style={{ gap: 6 }}>
        <Row k="Earned this life" v={cash(s.runEarned)} />
        <Row k="Taps" v={short(s.taps)} />
        <Row k="Times exposed" v={String(s.exposures)} />
        <Row k="Clout bonus" v={`+${Math.round((cloutMult(s.clout) - 1) * 100)}%`} />
      </Box>
      <Box style={{ gap: 8 }}>
        <T>{sure ? 'This deletes everything, including your clout bonus. There is no undo.' : 'Start over from nothing.'}</T>
        {sure ? (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Btn style={{ flex: 1 }} tone="plain" label="Keep playing" onPress={() => setSure(false)} />
            <Btn style={{ flex: 1 }} tone="bad" label="Delete it all" onPress={() => { act(() => newGame(Date.now())); save(); setSure(false); }} />
          </View>
        ) : <Btn tone="plain" label="Reset game" onPress={() => setSure(true)} />}
      </Box>
      <T size={13} color={C.dim} style={{ padding: 4 }}>All money here is fake, like the lifestyle. Product names belong to their owners, who are not involved in this. Nothing here is business advice.</T>
    </ScrollView>
  );
}
