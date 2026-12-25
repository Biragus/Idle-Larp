import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { HUSTLES } from '../game/data.ts';
import { cash } from '../game/format.ts';
import { buyLevels, buyTool, levelOf, nextTool, perLevel, quote, toolsOf, visibleHustles, type BuyAmount, type GameState } from '../game/logic.ts';
import { act, feedback } from '../store';
import { Box, Btn, C, Icon, T } from './kit';

const AMOUNTS: BuyAmount[] = [1, 10, 'max'];

export function HustlesPanel({ s }: { s: GameState }) {
  const [amount, setAmount] = useState<BuyAmount>(1);
  const shown = visibleHustles(s);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingTop: 8 }}>
        <T size={20} style={{ flex: 1 }}>Hustles</T>
        {AMOUNTS.map((a) => (
          <Pressable key={a} onPress={() => setAmount(a)} accessibilityRole="button" accessibilityState={{ selected: a === amount }}
            hitSlop={4} style={{ minWidth: 48, height: 38, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.ink, backgroundColor: a === amount ? C.gold : C.panel }}>
            <T size={15} color={a === amount ? C.ink : C.dim}>{a === 'max' ? 'Max' : `x${a}`}</T>
          </Pressable>
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
        {shown.map((h) => {
          const level = levelOf(s, h), q = quote(s, h, amount), tool = nextTool(s, h), owned = toolsOf(s, h);
          return (
            <Box key={h.id} style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Icon name={h.id} size={42} />
                <View style={{ flex: 1 }}>
                  <T size={17}>{h.name}</T>
                  <T size={14} color={C.dim}>{level ? `Lv ${level}  ${cash(level * perLevel(s, h))}/s` : h.blurb}</T>
                  <T size={13} color={C.larp}>{`+${cash(perLevel(s, h) * q.count)}/s  +${h.lp * q.count} LP`}</T>
                </View>
                <Btn label={cash(q.cost)} sub={level ? `Level +${q.count}` : 'Start'} disabled={q.cost > s.money}
                  onPress={() => { if (act((g) => buyLevels(g, h, amount))) feedback('buy'); }} />
              </View>
              {level > 0 && (
                <View style={{ backgroundColor: C.bg, padding: 8, gap: 6 }}>
                  {tool ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={{ flex: 1 }}>
                        <T size={15} color={C.gold}>{tool.name}</T>
                        <T size={13} color={C.dim}>{tool.blurb}</T>
                      </View>
                      {tool.unlocked
                        ? <Btn label={cash(tool.cost)} sub="Doubles it" disabled={tool.cost > s.money} onPress={() => { if (act((g) => buyTool(g, h))) feedback('buy'); }} />
                        : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="lock" size={20} /><T size={14} color={C.dim}>{`Level ${tool.level}`}</T></View>}
                    </View>
                  ) : <T size={14} color={C.gold}>Fully automated. You do nothing here.</T>}
                  {owned > 0 && <T size={13} color={C.dim}>{'Using ' + h.tools.slice(0, owned).map((t) => t.name).join(', ')}</T>}
                </View>
              )}
            </Box>
          );
        })}
        {shown.length < HUSTLES.length && (
          <Box style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: 0.8 }}>
            <Icon name="unknown" size={42} />
            <T size={14} color={C.dim} style={{ flex: 1 }}>{`Start ${shown[shown.length - 1].name} to hear about the next one.`}</T>
          </Box>
        )}
      </ScrollView>
    </View>
  );
}
