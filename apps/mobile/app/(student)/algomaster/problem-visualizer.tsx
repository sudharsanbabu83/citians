import { useCallback, useEffect, useRef, useState } from 'react';
import { FocusEntry } from '@/src/features/focus/FocusEntry';
import { Stack, useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { buildTrace, detectProblem, readExample, templates, type ProblemKind, type ProblemTrace } from '@/src/lib/algorithms/problemVisualizer';

const tileWidth = 56;
const kinds = Object.keys(templates) as ProblemKind[];

async function findNarrator() {
  const voices = (await Speech.getAvailableVoicesAsync()).filter(voice => /^en\b/i.test(voice.language.replace('_', '-')));
  function score(voice: Speech.Voice) {
    const name = voice.name + ' ' + voice.identifier;
    return (/\b(?:aria|jenny|ava|sonia|samantha|joanna|zira|moira|female)\b/i.test(name) ? 4 : 0)
      + (/natural|neural|premium|enhanced/i.test(name) || voice.quality === 'Enhanced' ? 2 : 0);
  }
  return voices.filter(voice => score(voice) > 0).sort((a, b) => score(b) - score(a))[0];
}

function Button({ title, onPress, disabled = false, secondary = false }: {
  title: string; onPress: () => void; disabled?: boolean; secondary?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[s.button, secondary && s.secondary, disabled && s.disabled]}>
    <Text style={[s.buttonText, secondary && s.secondaryText]}>{title}</Text>
  </Pressable>;
}

function TracePlayer({ trace }: { trace: ProblemTrace }) {
  const [index, setIndex] = useState(0);
  const [audioMode, setAudioMode] = useState<'play' | 'step' | null>(null);
  const [audioError, setAudioError] = useState(false);
  const run = useRef(0);
  const narrator = useRef<Speech.Voice | undefined>(undefined);
  const resumeAfterChoice = useRef(false);
  const [hint, setHint] = useState('');
  useEffect(() => {
    void findNarrator().then(voice => { narrator.current = voice; }).catch(() => undefined);
  }, []);
  const boardScroll = useRef<ScrollView>(null);
  const codeScroll = useRef<ScrollView>(null);
  const rows = useRef<Record<number, number>>({});
  const x = useRef(new Animated.Value(0)).current;
  const span = useRef(new Animated.Value(0)).current;
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const step = trace.steps[index];
  const firstCode = trace.steps.findIndex(frame => !frame.scene);
  const reveal = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!step.scene) return;
    reveal.setValue(0);
    const motion = Animated.timing(reveal, { toValue: 1, duration: 420, useNativeDriver: false });
    motion.start();
    return () => motion.stop();
  }, [step, reveal]);
  const lesson = templates[trace.kind];

  const cancelSpeech = useCallback(() => {
    run.current += 1;
    void Speech.stop().catch(() => undefined);
  }, []);
  useFocusEffect(useCallback(() => {
    setAudioMode(null);
    return cancelSpeech;
  }, [cancelSpeech]));

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(x, { toValue: (step.window?.[0] ?? step.focus ?? step.pair?.[1] ?? 0) * tileWidth, duration: 360, useNativeDriver: false }),
      Animated.timing(span, { toValue: step.window ? (step.window[1] - step.window[0]) * tileWidth : 0,
        duration: 220, useNativeDriver: false }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [span, step, x]);

  useEffect(() => {
    const focus = step.focus ?? step.pair?.[1] ?? (step.window ? step.window[1] - 1 : 0);
    const pane = Math.min(width - 68, wide ? 370 : 610);
    boardScroll.current?.scrollTo({ x: Math.max(0, (focus + 1) * tileWidth - pane + tileWidth), animated: true });
    codeScroll.current?.scrollTo({ y: Math.max(0, (rows.current[step.line] ?? 0) - 36), animated: true });
  }, [step, wide, width]);

  function go(next: number) {
    cancelSpeech();
    resumeAfterChoice.current = false;
    setHint('');
    setAudioMode(null);
    setIndex(next);
  }

  async function narrate(first: number, continuous: boolean) {
    const currentRun = ++run.current;
    setAudioError(false);
    setAudioMode(continuous ? 'play' : 'step');
    await Speech.stop().catch(() => undefined);
    if (run.current !== currentRun) return;
    if (!narrator.current) void findNarrator().then(voice => { narrator.current = voice; }).catch(() => undefined);

    function speak(at: number) {
      if (run.current !== currentRun) return;
      setIndex(at);
      resumeAfterChoice.current = continuous && !!trace.steps[at].choices;
      function fail() {
        if (run.current !== currentRun) return;
        setAudioError(true);
        setAudioMode(null);
      }
      try {
        Speech.speak(trace.steps[at].explanation, {
          language: narrator.current?.language ?? 'en-US', voice: narrator.current?.identifier, rate: 1.16, pitch: 1.04,
          onDone: () => {
            if (run.current !== currentRun) return;
            if (continuous && !trace.steps[at].choices && at + 1 < trace.steps.length) speak(at + 1);
            else setAudioMode(null);
          },
          onError: fail,
        });
      } catch {
        fail();
      }
    }
    speak(first);
  }

  function choose(value: number) {
    if (step.focus === undefined || value !== step.need) {
      const ticket = trace.values[step.focus ?? 0];
      setHint(`${ticket} + (${value}) gives ${ticket + value}. Try a partner that brings the total to ${trace.parameter}.`);
      return;
    }
    setHint('');
    if (resumeAfterChoice.current) void narrate(index + 1, true);
    else go(index + 1);
  }

  return <View style={s.lesson}>
    <Text style={s.heading}>{lesson.title}</Text>
    {!step.scene && <Text style={s.detail}>{lesson.complexity}</Text>}
    <View style={[s.workbench, wide && s.wideWorkbench]}>
      <View style={s.visual}>
        <View style={s.row}>
          <Text style={s.subheading}>{step.scene ? `Story · ${index + 1} of ${firstCode}` : `Java · ${index - firstCode + 1} of ${trace.steps.length - firstCode}`}</Text>
          <Text style={s.detail}>{trace.kind === 'twoSum' ? 'Target' : 'Window size'} · {trace.parameter}</Text>
        </View>
        {step.scene && <View style={s.story}>
          <Text style={s.heading}>{step.scene.title}</Text>
          <Animated.View style={[s.slip, { opacity: reveal, transform: [{ translateY: reveal.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }]}>
            <Text style={s.detail}>{step.scene.label}</Text>
            <Text style={s.storyValue}>{step.scene.card}</Text>
          </Animated.View>
        </View>}
        <ScrollView ref={boardScroll} horizontal keyboardShouldPersistTaps="handled" style={s.boardScroll}>
          <View style={s.board}>
            {trace.values.map((value, i) => {
              const inWindow = !!step.window && i >= step.window[0] && i < step.window[1];
              const role = i === step.leaving ? 'Out' : i === step.entering ? 'In' :
                step.pair?.includes(i) ? 'Match' : i === step.focus ? 'Current' : '';
              return <View key={i} style={s.slot} accessible
                accessibilityLabel={`Index ${i}, value ${value}${role ? `, ${role}` : ''}${inWindow ? ', in window' : ''}`}>
                <View style={[s.tile, inWindow && s.inWindow, role === 'Out' && s.out, role === 'In' && s.in,
                  role === 'Match' && s.in, role === 'Current' && s.current]}>
                  <Text style={s.index}>{i}</Text>
                  <Text adjustsFontSizeToFit numberOfLines={1} style={s.value}>{value}</Text>
                  <Text style={s.role}>{role || ' '}</Text>
                </View>
              </View>;
            })}
            {trace.kind !== 'twoSum' && <Animated.View pointerEvents="none" style={[s.frame, {
              width: span, transform: [{ translateX: x }], opacity: step.window && step.window[0] < step.window[1] ? 1 : 0,
            }]} />}
            {trace.kind === 'twoSum' && (step.focus !== undefined || step.pair) && <Animated.View pointerEvents="none"
              style={[s.ticketMarker, { transform: [{ translateX: x }] }]} />}
          </View>
        </ScrollView>
        {!step.scene && (trace.kind === 'twoSum' ? <View style={s.map}>
          <Text style={s.subheading}>Seen values → original indices</Text>
          <Text style={s.body}>{step.seen?.map(([value, i]) => `${value} → ${i}`).join('   ·   ') || 'Map is empty'}</Text>
          {step.need !== undefined && <Text style={s.detail}>Looking for {step.need}</Text>}
        </View> : <View style={s.row}>
          <Text style={s.detail}>Running total · {step.sum}</Text>
          {step.best !== undefined && <Text style={s.detail}>Best · {step.best}</Text>}
        </View>)}
        <Text style={s.caption} accessibilityLiveRegion={audioMode ? 'none' : 'polite'}>{step.explanation}</Text>
        {step.choices && <View style={s.row}>
          {step.choices.map(value => <Button key={value} title={String(value)} onPress={() => choose(value)} />)}
        </View>}
        {!!hint && step.choices && <Text style={s.caption} accessibilityLiveRegion="polite">{hint}</Text>}
        {step.result !== undefined && <Text style={s.result}>Result · {step.result}</Text>}
      </View>
      {!step.scene && <View style={s.java}>
        <Text style={s.subheading}>Java</Text>
        <ScrollView ref={codeScroll} nestedScrollEnabled style={s.code}>
          {trace.code.map((line, i) => <Text key={i}
            onLayout={event => { rows.current[i] = event.nativeEvent.layout.y; }}
            style={[s.line, i === step.line && s.highlight]}>
            {`${String(i + 1).padStart(2, ' ')}  ${line}`}
          </Text>)}
        </ScrollView>
      </View>}
    </View>
    <View style={s.row}>
      <Button title="Previous" secondary disabled={index === 0} onPress={() => go(index - 1)} />
      <Button title="Next step" secondary disabled={!!step.choices || index === trace.steps.length - 1} onPress={() => go(index + 1)} />
      <Button title="Restart" secondary onPress={() => go(0)} />
      {step.scene && !step.choices && <Button title="Jump to Java" secondary onPress={() => go(firstCode)} />}
    </View>
    <View style={s.row}>
      {audioMode ? <Button title="Pause narration" onPress={() => go(index)} /> :
        <Button title={index === trace.steps.length - 1 ? 'Replay with narration' : 'Play with narration'}
          onPress={() => void narrate(index === trace.steps.length - 1 ? 0 : index, true)} />}
      {!audioMode && <Button title="Hear this step" secondary onPress={() => void narrate(index, false)} />}
    </View>
    {audioError && <Text accessibilityLiveRegion="polite" style={s.error}>Your device couldn’t play the voice. You can still follow the captions and move through each step.</Text>}
  </View>;
}

export default function ProblemVisualizer() {
  const [question, setQuestion] = useState('');
  const [kind, setKind] = useState<ProblemKind>();
  const [array, setArray] = useState('');
  const [parameter, setParameter] = useState('');
  const [trace, setTrace] = useState<ProblemTrace>();
  const [sequence, setSequence] = useState(0);
  const [error, setError] = useState('');
  const scroll = useRef<ScrollView>(null);
  const resultY = useRef(0);

  function load(text: string) {
    setTrace(undefined);
    setError('');
    const detected = detectProblem(text.trim());
    setKind(detected);
    if (!detected) {
      setArray('');
      setParameter('');
      setError(text.trim()
        ? 'This question didn’t match a supported pattern. Try standard Two Sum, Maximum Average Subarray I, or a maximum sum question with a fixed window size.'
        : 'Paste the full problem statement, or try a sample below.');
      return;
    }
    const example = readExample(text, detected);
    setArray(example.array);
    setParameter(example.parameter);
  }

  function generate() {
    if (!kind) return;
    try {
      setTrace(buildTrace(kind, array, parameter));
      setSequence(sequence + 1);
      setError('');
    } catch (err) {
      setTrace(undefined);
      setError(err instanceof Error ? err.message : 'Check the example input.');
    }
  }

  return <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" style={s.screen} contentContainerStyle={s.content}>
    <Stack.Screen options={{ title: 'Problem Visualizer' }} />
    <FocusEntry resource="/(student)/algomaster/problem-visualizer" title="Problem Visualizer" />
    <View style={s.hero}>
      <Text style={s.heroTitle}>Paste a problem</Text>
      <Text style={s.heroCopy}>Follow the array, hear why each move works, and see the Java line that makes it happen.</Text>
    </View>
    <View style={s.panel}>
      <Text style={s.subheading}>Problem statement</Text>
      <TextInput multiline value={question} maxLength={16000} accessibilityLabel="Problem statement" autoCapitalize="none"
        placeholder="Paste a LeetCode statement with an example input…" placeholderTextColor="#6B7280"
        onChangeText={value => { setQuestion(value); setKind(undefined); setTrace(undefined); setError(''); }}
        style={[s.input, s.question]} />
      <Button title="Read problem" onPress={() => load(question)} />
      <View style={s.row}>
        {kinds.map(key => <Button key={key} secondary title={key === 'maxSum' ? 'Max window sum' : key === 'maxAverage' ? 'Max window average' : 'Two Sum'}
          onPress={() => { setQuestion(templates[key].example); load(templates[key].example); }} />)}
      </View>
    </View>
    {kind && <View style={s.panel}>
      <Text style={s.heading}>{templates[kind].title}</Text>
      <Text style={s.body}>Check the example or enter your own values.</Text>
      <Text style={s.subheading}>Array of whole numbers</Text>
      <TextInput value={array} accessibilityLabel="Array of whole numbers" autoCapitalize="none" placeholder="[6, 2, 4, 7, 3]"
        placeholderTextColor="#6B7280" style={s.input}
        onChangeText={value => { setArray(value); setTrace(undefined); setError(''); }} />
      <Text style={s.subheading}>{kind === 'twoSum' ? 'Target sum' : 'Window size (k)'}</Text>
      <TextInput value={parameter} accessibilityLabel={kind === 'twoSum' ? 'Target sum' : 'Window size'}
        placeholder={kind === 'twoSum' ? '9' : '3'} placeholderTextColor="#6B7280" style={s.input}
        onChangeText={value => { setParameter(value); setTrace(undefined); setError(''); }} />
      <Button title="Visualize this input" onPress={generate} />
    </View>}
    {!!error && <Text style={s.error} accessibilityLiveRegion="polite">{error}</Text>}
    <View onLayout={event => { resultY.current = event.nativeEvent.layout.y; }}>
      {trace && <View key={sequence} onLayout={() => scroll.current?.scrollTo({ y: resultY.current, animated: true })}>
        <TracePlayer trace={trace} />
      </View>}
    </View>
  </ScrollView>;
}

const s = StyleSheet.create({
  screen: { backgroundColor: '#FFFFFF', flex: 1 },
  content: { width: '100%', maxWidth: 1040, alignSelf: 'center', padding: 16, paddingBottom: 42, gap: 14 },
  hero: { padding: 20, borderRadius: 16, backgroundColor: '#202B76', gap: 6 },
  heroTitle: { color: '#FFFFFF', fontSize: 30, fontWeight: '900' },
  heroCopy: { color: '#EBEFFF', fontSize: 16, lineHeight: 23 },
  panel: { padding: 14, backgroundColor: '#F0F3FF', borderRadius: 14, gap: 10 },
  lesson: { gap: 12 },
  story: { backgroundColor: '#DBF3EA', borderRadius: 12, padding: 15, gap: 12 },
  slip: { alignSelf: 'flex-start', backgroundColor: '#FFFAE9', paddingHorizontal: 14, paddingVertical: 9, borderLeftWidth: 4, borderColor: '#DB981E', gap: 4 },
  storyValue: { fontSize: 21, fontWeight: '800', color: '#20254A' },
  heading: { color: '#181B36', fontWeight: '900', fontSize: 22 },
  subheading: { fontSize: 15, color: '#20254A', fontWeight: '800' },
  body: { color: '#30364C', fontSize: 15, lineHeight: 22 },
  detail: { color: '#33449C', fontSize: 13, fontWeight: '800' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  input: { borderRadius: 8, borderWidth: 1, borderColor: '#B4BDE7', backgroundColor: '#fff', color: '#15182D', minHeight: 44, padding: 10, fontSize: 15 },
  question: { minHeight: 135, textAlignVertical: 'top' },
  button: { borderRadius: 8, minHeight: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 13, paddingVertical: 9, backgroundColor: '#3152D1' },
  secondary: { backgroundColor: '#E3E9FF' },
  buttonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  secondaryText: { color: '#223887' },
  disabled: { opacity: 0.48 },
  error: { backgroundColor: '#FFF1EC', color: '#9A2F20', borderRadius: 8, padding: 12, lineHeight: 21 },
  workbench: { gap: 12 },
  wideWorkbench: { flexDirection: 'row', alignItems: 'flex-start' },
  visual: { flex: 1, minWidth: 0, padding: 12, backgroundColor: '#F0F3FF', borderRadius: 12, gap: 10 },
  boardScroll: { flexGrow: 0 },
  board: { flexDirection: 'row', position: 'relative', paddingVertical: 4 },
  slot: { width: tileWidth, paddingHorizontal: 3 },
  tile: { borderRadius: 7, backgroundColor: '#FFFFFF', paddingVertical: 6, paddingHorizontal: 3, alignItems: 'stretch' },
  inWindow: { backgroundColor: '#DCE5FF' },
  out: { backgroundColor: '#FFDDBF' },
  in: { backgroundColor: '#BBEDD8' },
  current: { backgroundColor: '#FFE8A9' },
  index: { fontSize: 10, textAlign: 'center', color: '#465172' },
  value: { fontSize: 18, textAlign: 'center', fontWeight: '900', color: '#15182D' },
  role: { fontSize: 9, textAlign: 'center', color: '#333D65', fontWeight: '800' },
  frame: { position: 'absolute', left: 0, top: 1, bottom: 1, borderWidth: 2, borderColor: '#3152D1', borderRadius: 10 },
  ticketMarker: { position: 'absolute', bottom: 1, left: 5, width: tileWidth - 10, height: 4, backgroundColor: '#735020', borderRadius: 2 },
  map: { backgroundColor: '#FFFFFF', borderRadius: 8, padding: 10, gap: 5 },
  caption: { color: '#1C2446', fontSize: 16, lineHeight: 23 },
  result: { backgroundColor: '#D4F6E5', borderRadius: 8, padding: 10, fontSize: 16, fontWeight: '900', color: '#114E38' },
  java: { flex: 1, minWidth: 0, gap: 6 },
  code: { maxHeight: 215, borderRadius: 10, paddingVertical: 6, backgroundColor: '#171B3A' },
  line: { fontFamily: 'SpaceMono', fontSize: 12, lineHeight: 18, paddingHorizontal: 8, paddingVertical: 4, color: '#EFEEFF' },
  highlight: { backgroundColor: '#465BB0', fontWeight: '700' },
});
