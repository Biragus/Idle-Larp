import type { ReactNode } from 'react';
import { Image, View } from 'react-native';
import { ART, type ArtName } from '../art';
import { HOUSES } from '../game/data.ts';
import { cash, duration } from '../game/format.ts';
import type { Away } from '../store';
import { Box, Btn, C, T } from './kit';

export function Sheet({ children }: { children: ReactNode }) {
  return (
    <View accessibilityViewIsModal style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10, backgroundColor: '#17121fdd', justifyContent: 'center', padding: 20 }}>
      <Box style={{ gap: 12, padding: 16 }}>{children}</Box>
    </View>
  );
}

export const AwaySheet = ({ away, onClose }: { away: Away; onClose: () => void }) => (
  <Sheet>
    <T size={24}>You touched grass</T>
    <T>{`Your hustles ran at half speed for ${duration(away.seconds)} while you were gone.`}</T>
    <T size={34} color={C.money}>{'+' + cash(away.amount)}</T>
    <Btn label="Back to the grind" onPress={onClose} />
  </Sheet>
);

export function MoveSheet({ house, onClose }: { house: number; onClose: () => void }) {
  const h = HOUSES[house];
  return (
    <Sheet>
      <Image source={ART[`thumb_${h.id}` as ArtName]} resizeMode="cover" style={{ width: '100%', height: 170 }} />
      <T size={26} color={h.accent}>{h.name}</T>
      <T>{`${h.blurb} New stuff is waiting in Lifestyle.`}</T>
      <Btn label="Post a room tour" onPress={onClose} />
    </Sheet>
  );
}

const COMMENTS: [string, string][] = [
  ['receipts.daily', 'thread: the "private island" is a $40 day pass'],
  ['jet_mechanic', 'that plane has not had engines since 2009'],
  ['lambo_owner', 'GET OFF MY CAR'],
  ['student_0417', 'module 4 was just him breathing'],
  ['grandma', 'dinner is ready sweetheart'],
];

export const ExposeSheet = ({ gain, onCancel, onConfirm }: { gain: number; onCancel: () => void; onConfirm: () => void }) => (
  <Sheet>
    <T size={26} color="#ffb3c4">You got exposed</T>
    <View style={{ gap: 8, backgroundColor: C.bg, padding: 10 }}>
      {COMMENTS.map(([who, what]) => <View key={who}><T size={14} color={C.gold}>{who}</T><T>{what}</T></View>)}
    </View>
    <T>{`Back to the basement with nothing but your name. Everyone knows it now: +${gain}% income and tap cash, forever.`}</T>
    <Btn tone="bad" label="Start the redemption arc" onPress={onConfirm} />
    <Btn tone="plain" label="Deny everything" onPress={onCancel} />
  </Sheet>
);
