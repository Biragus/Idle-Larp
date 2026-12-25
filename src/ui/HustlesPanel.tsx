import { memo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { HUSTLES, STAGES, stageOf, type Hustle, type Stage } from '../game/data.ts';
import { cash, short } from '../game/format.ts';
import { buyLevels, buyTool, levelOf, nextTool, perLevel, quote, stageNow, toolsOf, visibleHustles, type BuyAmount } from '../game/logic.ts';
import { act, feedback, useGame } from '../store';
import { Box, Btn, C, Choice, Icon, T } from './kit';

const AMOUNTS: [BuyAmount, string][] = [[1, 'x1'], [10, 'x10'], ['max', 'Max']];

const Row = memo(function Row({ h, amount }: { h: Hustle; amount: BuyAmount }) {
  const v = useGame((s) => {
    const level = levelOf(s, h), q = quote(s, h, amount), each = perLevel(s, h);
    return { level, count: q.count, price: cash(q.cost), can: q.cost <= s.money, now: cash(level * each), gain: cash(each * q.count) };
  });
  return (
    <Box style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Icon name={h.id} size={42} />
        <View style={{ flex: 1 }}>
          <T size={17}>{h.name}</T>
          <T size={14} color={C.dim}>{v.level ? `Lv ${v.level}  ${v.now}/s` : h.blurb}</T>
          <T size={13} color={C.larp}>{`+${v.gain}/s  +${short(h.lp * v.count)} LP`}</T>
        </View>
        <Btn label={v.price} sub={v.level ? `Level +${v.count}` : 'Start'} disabled={!v.can}
          onPress={() => { if (act((g) => buyLevels(g, h, amount))) feedback('buy'); }} />
      </View>
      {v.level > 0 && <Tools h={h} />}
    </Box>
  );
});

const Tools = memo(function Tools({ h }: { h: Hustle }) {
  const { owned, unlocked, can } = useGame((s) => {
    const t = nextTool(s, h);
    return { owned: toolsOf(s, h), unlocked: !!t?.unlocked, can: !!t && t.cost <= s.money };
  });
  const tool = nextTool({ tools: { [h.id]: owned }, levels: {} }, h);
  return (
    <View style={{ backgroundColor: C.bg, padding: 8, gap: 6 }}>
      {tool ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <T size={15} color={C.gold}>{tool.name}</T>
            <T size={13} color={C.dim}>{tool.blurb}</T>
          </View>
          {unlocked
            ? <Btn label={cash(tool.cost)} sub="Doubles it" disabled={!can} onPress={() => { if (act((g) => buyTool(g, h))) feedback('buy'); }} />
            : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Icon name="lock" size={20} /><T size={14} color={C.dim}>{`Level ${tool.level}`}</T></View>}
        </View>
      ) : <T size={14} color={C.gold}>Fully automated. You do nothing here.</T>}
      {owned > 0 && <T size={13} color={C.dim}>{'Using ' + h.tools.slice(0, owned).map((t) => t.name).join(', ')}</T>}
    </View>
  );
});

export const HustlesPanel = memo(function HustlesPanel() {
  const [amount, setAmount] = useState<BuyAmount>(1);
  const now = useGame(stageNow);
  const [picked, setPicked] = useState<Stage | null>(null);
  const stage = picked ?? now;
  const all = HUSTLES.filter((h) => stageOf(h) === stage);
  const shown = all.slice(0, useGame((s) => visibleHustles(s, stage).length));
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingTop: 8 }}>
        <T size={20} style={{ flex: 1 }}>{STAGES[stage].hustles}</T>
        <Choice options={AMOUNTS} value={amount} onPick={setAmount} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 10, gap: 8 }}>
        {now > 0 && <Choice options={STAGES.slice(0, now + 1).map((x, i): [Stage, string] => [i as Stage, x.hustles]).reverse()} value={stage} onPick={setPicked} />}
        {shown.map((h) => <Row key={h.id} h={h} amount={amount} />)}
        {shown.length < all.length && (
          <Box style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: 0.8 }}>
            <Icon name="unknown" size={42} />
            <T size={14} color={C.dim} style={{ flex: 1 }}>{`Start ${shown[shown.length - 1].name} to hear about the next one.`}</T>
          </Box>
        )}
      </ScrollView>
    </View>
  );
});
