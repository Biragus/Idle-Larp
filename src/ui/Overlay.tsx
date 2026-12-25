import { useState, type ReactNode } from 'react';
import { Image, TextInput, View } from 'react-native';
import { ART, type ArtName } from '../art';
import { HOUSES, STAGES, stageOf } from '../game/data.ts';
import { cash, duration, short } from '../game/format.ts';
import { cleanName, FINISHED_TAPS, NAME_MAX, placeName } from '../game/logic.ts';
import { act, getState, save, useGame, type Away } from '../store';
import { Box, Btn, C, FONT, T } from './kit';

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

/** What the player calls themselves. It goes on the city, and later on everything else. */
export function NameInput({ onDone }: { onDone?: () => void }) {
  const [text, setText] = useState(getState().name);
  const change = (raw: string) => { setText(raw); act((s) => ({ ...s, name: cleanName(raw) })); save(); };
  return (
    <TextInput value={text} onChangeText={change} maxLength={NAME_MAX} placeholder="Your name" placeholderTextColor={C.dim}
      accessibilityLabel="Your name" autoCorrect={false} autoCapitalize="words" returnKeyType="done" onSubmitEditing={onDone}
      style={{ fontFamily: FONT, fontSize: 24, color: C.text, backgroundColor: C.bg, borderWidth: 3, borderColor: C.ink, paddingHorizontal: 10, height: 50 }} />
  );
}

/** Said when a new stage opens. */
const OPENING: Record<string, [string, string]> = {
  city: ['You bought a whole city. Whose name goes on the sign?', 'Your hustles keep earning. Now you run companies.'],
  country: ['One city was not enough, so you bought the country around it. The map needs a name.', 'Everything you own keeps earning. Now you run whole industries.'],
  world: ['You ran out of country. Earth has agreed to a rebrand.', 'Everything you own keeps earning. Now you run empires.'],
  galaxy: ['Earth felt a bit small, so you bought the rest of the street. All 100 billion stars of it.', 'Everything you own keeps earning. Now you run federations.'],
  universe: ['The seller asked which part you wanted. You said yes.', 'Everything you own keeps earning. Now you run realities.'],
};

export function MoveSheet({ house, onClose }: { house: number; onClose: () => void }) {
  const h = HOUSES[house], stage = stageOf(h), opening = OPENING[h.id];
  const name = useGame((s) => s.name);
  return (
    <Sheet>
      <Image source={ART[`thumb_${h.id}` as ArtName]} resizeMode="cover" style={{ width: '100%', height: 170 }} />
      <T size={26} color={h.accent}>{placeName(h, name)}</T>
      {opening ? (
        <>
          <T>{opening[0]}</T>
          <NameInput onDone={onClose} />
          <T size={14} color={C.dim}>{opening[1]}</T>
        </>
      ) : <T>{`${h.blurb} New stuff is waiting in ${STAGES[stage].things}.`}</T>}
      <Btn label={stage ? 'Cut the ribbon' : 'Post a room tour'} onPress={onClose} />
    </Sheet>
  );
}

/** Two receipts per stage; Grandma always has the last word. */
const COMMENTS: [string, string][][] = [
  [['receipts.daily', 'thread: the "private island" is a hotel day pass'], ['ex_roommate', 'he owes me for the bunk bed']],
  [['former_mayor', 'he paid me in prop money'], ['cityhall_intern', 'the key to the city opens a locker']],
  [['border_guard', 'his passport is laminated paper'], ['student_0417', 'module 4 was just him breathing']],
  [['penguin_facts', 'we never signed anything'], ['the_moon', 'please take the face off']],
  [['alien_auditor', 'he is three months behind on the galaxy'], ['orion', 'that is not his belt']],
  [['receipts.daily', 'thread: the "universe" is a screensaver'], ['alien_auditor', 'he is three months behind on all of it']],
];

export const ExposeSheet = ({ gain, stage, finished, onCancel, onConfirm }: { gain: number; stage: number; finished: boolean; onCancel: () => void; onConfirm: () => void }) => (
  <Sheet>
    <T size={26} color="#ffb3c4">You got exposed</T>
    <View style={{ gap: 8, backgroundColor: C.bg, padding: 10 }}>
      {[...COMMENTS[stage], ['grandma', 'dinner is ready sweetheart']].map(([who, what]) => <View key={who}><T size={14} color={C.gold}>{who}</T><T>{what}</T></View>)}
    </View>
    <T>{`Back to the basement with nothing but your name. Everyone knows it now: +${gain}% income and tap cash, forever.`}</T>
    {finished && <T size={18} color={C.gold}>{`And you finished the game: every tap pays x${short(FINISHED_TAPS)}, forever.`}</T>}
    <Btn tone="bad" label="Start the redemption arc" onPress={onConfirm} />
    <Btn tone="plain" label="Deny everything" onPress={onCancel} />
  </Sheet>
);
