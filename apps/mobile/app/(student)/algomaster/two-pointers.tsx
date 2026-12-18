import { useLessonStreak } from '@/src/hooks/useLessonStreak';
import { FocusEntry } from '@/src/features/focus/FocusEntry';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LessonNarration } from '@/src/components/LessonNarration';
import { FlowerBurst } from '@/src/components/FlowerBurst';

const stages = ['Try', 'Discover', 'Code', 'Practice'] as const;
type Stage = typeof stages[number];
const example = [1, 2, 4, 6, 8];
const javaExample = [1, 4, 5, 6, 8];
const practice = [2, 4, 7, 9, 14];
const blue = '#315BFF';
const palettes = {
  Try: { ink: '#253DC1', tint: '#EEF2FF' },
  Discover: { ink: '#6D28B5', tint: '#F5EAFF' },
  Code: { ink: '#075D88', tint: '#E2F5FF' },
  Practice: { ink: '#146344', tint: '#E4F9ED' },
};
const approachAudio = require('../../../assets/audio/two-pointers-approach.mp3');
const javaAudio = require('../../../assets/audio/two-pointers-java.mp3');
const introAudio = require('../../../assets/audio/two-pointers-intro.mp3');
const narrationRate = 1.12;
// Times in the Java recording when the explanation moves to each code line.
const javaCues = [0, 3.451, 9.196, 15.155, 19.938, 24.59, 29.607, 34.065];

function Button({ label, onPress, color = blue, disabled = false }: {
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={[s.button, { backgroundColor: color, opacity: disabled ? 0.55 : 1 }]}>
    <Text style={s.buttonText}>{label}</Text>
  </Pressable>;
}

const demoClips = [1, 3, 4, 6, 9];
// Cue times in seconds at the start of each narrated scene.
const demoSteps = [
  { at: 0, left: 0, right: 4, caption: 'Rehearsal target: 8 minutes.' },
  { at: 9.912, left: 0, right: 4, caption: '1 + 9 = 10. The pair is too long.' },
  { at: 20.784, left: 0, right: 3, caption: '1 + 6 = 7. The pair is too short.' },
  { at: 28.32, left: 1, right: 3, caption: 'Move the left marker inward to try a longer clip.' },
];

function PointerMarker({ index, visible, side, tileCount }: {
  index: number;
  visible: boolean;
  side: 'Left' | 'Right';
  tileCount: number;
}) {
  const position = useRef(new Animated.Value(index)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!visible) position.setValue(index);
    const animation = Animated.parallel([
      Animated.timing(position, { toValue: index, duration: 320, useNativeDriver: false }),
      Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: 220, useNativeDriver: false }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [index, opacity, position, visible]);

  const left = position.interpolate({
    inputRange: [0, tileCount - 1],
    outputRange: ['0%', `${100 - 100 / tileCount}%`],
  });
  return <Animated.View pointerEvents="none" style={[s.markerTrack, { left, opacity, width: `${100 / tileCount}%` }]}>
    <Text style={[s.storyMarker, side === 'Left' ? s.storyLeft : s.storyRight]}>{side} ↓</Text>
  </Animated.View>;
}

function Intro({ start }: { start: () => void }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const wasPlaying = useRef(false);
  const updateDemo = useCallback((seconds: number, active: boolean) => {
    if (active || wasPlaying.current) {
      setStep(demoSteps.reduce((current, cue, index) => seconds >= cue.at ? index : current, 0));
    }
    wasPlaying.current = active;
    setPlaying(active);
  }, []);
  const scene = demoSteps[step];

  return <>
    <View style={s.story}>
      <View style={s.storyIcon}>
        <Ionicons name="timer-outline" size={28} color="#C1CEFF" />
      </View>
      <Text style={[s.title, s.storyTitle]}>Ten minutes before the doors open</Text>
      <Text style={[s.body, s.storyBody]}>
        Your team needs two clips for a campus demo. Watch a quick rehearsal with an 8-minute slot,
        then try a 10-minute slot yourself.
      </Text>
      <View style={s.markerRow}
        accessibilityLabel={step > 0 ? `Left points to ${demoClips[scene.left]}. Right points to ${demoClips[scene.right]}.` : 'Pointers ready'}>
        <PointerMarker index={scene.left} visible={step > 0} side="Left" tileCount={demoClips.length} />
        <PointerMarker index={scene.right} visible={step > 0} side="Right" tileCount={demoClips.length} />
      </View>
      <View style={s.demoClips} accessibilityLabel="Clip lengths in minutes: 1, 3, 4, 6, 9.">
        {demoClips.map((minutes, i) => <View key={minutes} style={s.demoCell}>
          <Text style={[s.number, step > 0 && i === scene.left && s.storyLeft,
            step > 0 && i === scene.right && s.storyRight]}>{minutes}</Text>
        </View>)}
      </View>
      <Text accessibilityLiveRegion="polite" style={[s.body, s.storyBody, s.storyCaption]}>{scene.caption}</Text>
    </View>
    <Text style={s.body}>
      Two pointers are two markers that track positions in a list. Here, one starts at each end.
      After checking the pair, you can use the sorted order to decide which marker to move.
    </Text>
    <LessonNarration source={introAudio} description="the story" onProgress={updateDemo} playbackRate={narrationRate} />
    {!playing && <Pressable accessibilityRole="button" style={s.silentButton}
      onPress={() => setStep((step + 1) % demoSteps.length)}>
      <Text style={s.audioText}>{step === 0 ? 'Step through without sound' :
        step === demoSteps.length - 1 ? 'Reset the demo' : 'Next move'}</Text>
    </Pressable>}
    <Button label="Try the 10-minute challenge" onPress={start} />
  </>;
}

function Lesson({ stage, advance }: { stage: Stage; advance: () => void }) {
  const palette = palettes[stage];
  const isJava = stage === 'Code';
  const numbers = stage === 'Practice' ? practice : isJava ? javaExample : example;
  const target = stage === 'Practice' ? 13 : 10;
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(numbers.length - 1);
  const [selected, setSelected] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('');
  const [narratedLine, setNarratedLine] = useState<number | null>(null);
  const [javaPlaying, setJavaPlaying] = useState(false);
  const trackJava = useCallback((seconds: number, playing: boolean) => {
    setJavaPlaying(playing);
    if (playing) {
      setNarratedLine(javaCues.reduce((line, cue, index) => seconds >= cue ? index : line, 0));
    }
  }, []);
  const free = stage === 'Try';
  const sum = numbers[left] + numbers[right];
  // The Java audio introduces each branch once. Follow its cues without changing the manual trace.
  const boardLeft = narratedLine === null ? left : narratedLine >= 4 ? 1 : 0;
  const boardRight = narratedLine === null ? right : numbers.length - (narratedLine >= 5 ? 2 : 1);
  const boardSum = numbers[boardLeft] + numbers[boardRight];
  const found = free
    ? selected.length === 2 && numbers[selected[0]] + numbers[selected[1]] === target
    : boardSum === target && !javaPlaying;
  useLessonStreak(stage === 'Practice' && found);

  function pick(index: number) {
    const next = selected.includes(index) ? selected.filter(i => i !== index)
      : selected.length === 2 ? [index] : [...selected, index];
    setSelected(next);
    setFeedback(next.length === 2
      ? `${numbers[next[0]]} + ${numbers[next[1]]} = ${numbers[next[0]] + numbers[next[1]]}.` : '');
  }

  function move(side: 'left' | 'right') {
    const tooSmall = sum < target;
    const reason = tooSmall
      ? `Even with the largest remaining number, ${numbers[left]} gives only ${sum}. Skip ${numbers[left]}.`
      : `Even with the smallest remaining number, ${numbers[right]} gives ${sum}. Skip ${numbers[right]}.`;
    if ((side === 'left') !== tooSmall) {
      setFeedback(tooSmall ? 'Moving right inward can only lower the sum or keep it the same. Try the other end.'
        : 'Moving left inward can only raise the sum or keep it the same. Try the other end.');
      return;
    }
    setFeedback(reason);
    if (tooSmall) setLeft(left + 1);
    else setRight(right - 1);
  }

  const code = [
    'int l = 0, r = a.length - 1;',
    'while (l < r) {',
    '  long sum = (long) a[l] + a[r];',
    '  if (sum == target) return true;',
    '  if (sum < target) l++;',
    '  else r--;',
    '}',
    'return false;',
  ];
  const decisionLine = sum === target ? 3 : sum < target ? 4 : 5;
  const activeLine = narratedLine ?? decisionLine;
  return <>
    <Text style={s.title}>{free ? 'Pick the demo clips' : stage === 'Code' ? 'Trace the Java loop'
      : stage === 'Practice' ? 'Your turn' : 'Which end moves?'}</Text>
    <Text style={s.body}>{free ? 'Choose two clips that fill the 10 minutes before your demo.'
      : stage === 'Practice' ? 'Find two workshop slots that fill exactly 13 minutes. Choose which pointer moves at each step.'
      : stage === 'Code' ? 'Listen to follow each line, or run the next pointer move yourself.'
      : 'The numbers are sorted from smallest to largest. Start with a pointer at each end.'}</Text>
    {stage === 'Discover' && <LessonNarration source={approachAudio} description="the pointer strategy" />}
    {stage === 'Code' && <LessonNarration source={javaAudio} description="the Java walkthrough" onProgress={trackJava} />}
    <View style={[s.board, { backgroundColor: palette.tint }]}>
      <Text style={[s.target, { color: palette.ink }]}>Target   {target} minutes</Text>
      {isJava && <View style={s.markerRow}
        accessibilityLabel={`Left pointer at ${numbers[boardLeft]}. Right pointer at ${numbers[boardRight]}.`}>
        <PointerMarker index={boardLeft} visible side="Left" tileCount={numbers.length} />
        <PointerMarker index={boardRight} visible side="Right" tileCount={numbers.length} />
      </View>}
      <View style={isJava ? s.demoClips : s.row}>{numbers.map((n, i) => {
        const active = free ? selected.includes(i) : i === boardLeft || i === boardRight;
        const label = !free && i === boardLeft ? 'Left' : !free && i === boardRight ? 'Right' : '';
        const pointerColor = label === 'Right' ? '#98401B' : palette.ink;
        const eliminated = !free && (i < boardLeft || i > boardRight);
        const tile = <Text style={[s.number, eliminated && s.eliminated,
          active && { color: '#fff', backgroundColor: pointerColor }]}>{n}</Text>;
        return <View key={i} style={isJava ? s.demoCell : s.cell}>{free
          ? <Pressable accessibilityRole="button" accessibilityLabel={String(n)} accessibilityState={{ selected: active }} onPress={() => pick(i)}>{tile}</Pressable>
          : tile}{!free && !isJava && <Text style={[s.marker, { color: pointerColor }]}>{label}</Text>}</View>;
      })}</View>
      {!free && <View>
        <Text style={s.equation}>{numbers[boardLeft]} + {numbers[boardRight]} = {boardSum}</Text>
        <Text style={[s.marker, { color: palette.ink }]}>{boardSum === target ? 'Matches target' : boardSum < target ? 'Below target' : 'Above target'}</Text>
        {narratedLine === 4 && <Text style={s.marker}>9 is below 10. l++ moves the left pointer from 1 to 4.</Text>}
        {narratedLine === 5 && <Text style={s.marker}>12 is above 10. r-- moves the right pointer from 8 to 6.</Text>}
      </View>}
    </View>
    {stage === 'Code' && <View style={s.code}>{code.map((line, i) =>
      <Text key={line} style={[s.line, activeLine === i && s.highlight]}>{line}</Text>)}</View>}
    {!!feedback && narratedLine === null && <Text accessibilityLiveRegion="polite" style={[s.body, s.feedback, { borderLeftColor: palette.ink }]}>{feedback}</Text>}
    {narratedLine !== null && !javaPlaying && <Button color={palette.ink} label="Try the moves yourself" onPress={() => {
      setNarratedLine(null);
      setLeft(0);
      setRight(numbers.length - 1);
      setFeedback('');
    }} />}
    {found ? <>
      {stage === 'Practice' ? <View style={s.reward}>
        <FlowerBurst />
        <Text style={[s.subtitle, s.centerText]}>Two Pointers complete</Text>
        <Text style={[s.body, s.centerText]}>4 + 9 fills exactly 13 minutes. You used both pointers to rule out pairs.</Text>
      </View> : <Text style={s.subtitle}>Pair found!</Text>}
      {stage === 'Discover' && <View style={[s.feedback, { borderLeftColor: palette.ink }]}>
        <Text style={s.body}>With sorted numbers, a sum below the target means move the left pointer. A sum above the target means move the right pointer.</Text>
      </View>}
      {stage === 'Code' && <Text style={s.body}>Each move rules out one number. The loop takes at most n − 1 comparisons and uses two indices.</Text>}
      <Button color={palette.ink} label={{ Try: 'Discover the shortcut', Discover: 'See it in Java', Code: 'Try a new problem', Practice: 'Play again' }[stage]} onPress={advance} />
    </> : isJava ? narratedLine === null && <Button color={palette.ink} label="Run next pointer move" onPress={() => {
      move(sum < target ? 'left' : 'right');
    }} />
      : !free && <>
        <Button color={palette.ink} label="Move left pointer →" onPress={() => move('left')} />
        <Button color="#98401B" label="← Move right pointer" onPress={() => move('right')} />
      </>}
  </>;
}

export default function TwoPointers() {
  const [index, setIndex] = useState(-1);
  const scroll = useRef<ScrollView>(null);

  function advance(next: number) {
    scroll.current?.scrollTo({ y: 0, animated: false });
    setIndex(next);
  }

  return <ScrollView ref={scroll} style={s.screen} contentContainerStyle={s.content}>
    <FocusEntry resource="/(student)/algomaster/two-pointers" title="Two Pointers" />
    <Stack.Screen options={{ title: 'Two pointers' }} />
    {index === -1 ? <Intro start={() => advance(0)} /> : <>
      <View style={s.row}>
      {stages.map((stage, i) => <View key={stage} style={[s.stage, {
        backgroundColor: i === index ? palettes[stage].ink : palettes[stage].tint,
      }]}>
        <Text accessibilityLabel={i === index ? `${stage}, current step ${i + 1} of 4` : stage}
          style={[s.stageLabel, { color: i === index ? '#fff' : palettes[stage].ink }]}>
          {i < index ? '✓ ' : ''}{stage}
        </Text>
      </View>)}
      </View>
      <Lesson key={index} stage={stages[index]} advance={() => advance((index + 1) % stages.length)} />
    </>}
  </ScrollView>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, gap: 15, paddingBottom: 48 },
  title: { fontSize: 32, fontWeight: '800', color: '#101426' },
  story: { backgroundColor: '#192753', borderRadius: 16, padding: 16, gap: 14 },
  storyIcon: { alignSelf: 'flex-start', backgroundColor: '#2E407B', borderRadius: 10, padding: 8 },
  storyTitle: { color: '#FFFFFF' },
  storyBody: { color: '#E6EBFF' },
  storyLeft: { color: '#FFFFFF', backgroundColor: '#315BFF' },
  storyRight: { color: '#FFFFFF', backgroundColor: '#98401B' },
  markerRow: { height: 29, marginBottom: -10 },
  markerTrack: { position: 'absolute', paddingHorizontal: 2 },
  storyMarker: { fontSize: 12, fontWeight: '700', textAlign: 'center', paddingVertical: 4, borderRadius: 6 },
  demoClips: { flexDirection: 'row' },
  demoCell: { flex: 1, paddingHorizontal: 2 },
  storyCaption: { minHeight: 48 },
  silentButton: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 10 },
  subtitle: { fontSize: 20, fontWeight: '700' },
  body: { fontSize: 16, lineHeight: 24, color: '#30374A' },
  board: { backgroundColor: '#EEF2FF', padding: 14, gap: 18, borderRadius: 14 },
  row: { flexDirection: 'row', gap: 5 },
  cell: { flex: 1 },
  number: { textAlign: 'center', color: '#18203A', fontSize: 20, fontWeight: '700', paddingVertical: 12, backgroundColor: '#fff', borderRadius: 8 },
  eliminated: { color: '#62697A', textDecorationLine: 'line-through' },
  marker: { color: '#243FA8', textAlign: 'center', fontWeight: '700', marginTop: 4 },
  equation: { fontSize: 24, textAlign: 'center', fontWeight: '700' },
  target: { color: '#243FA8', fontWeight: '700', fontSize: 15 },
  code: { backgroundColor: '#15203C', padding: 12, borderRadius: 10 },
  line: { fontFamily: 'SpaceMono', fontSize: 12, color: '#fff', paddingVertical: 3 },
  highlight: { backgroundColor: '#344FA1' },
  button: { backgroundColor: blue, borderRadius: 10, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  stage: { flex: 1, paddingVertical: 9, borderRadius: 8 },
  stageLabel: { textAlign: 'center', fontWeight: '700', fontSize: 12 },
  audioText: { color: '#253DC1', fontSize: 14, fontWeight: '700' },
  feedback: { borderLeftWidth: 3, padding: 10, backgroundColor: '#F5F6FA' },
  reward: { backgroundColor: '#E4F9ED', padding: 18, borderRadius: 14, gap: 8 },
  centerText: { textAlign: 'center', color: '#146344' },
});
