import { useLessonStreak } from '@/src/hooks/useLessonStreak';
import { FocusEntry } from '@/src/features/focus/FocusEntry';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Stack, useFocusEffect } from 'expo-router';
import { useAudioPlayer } from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { Animated, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { FlowerBurst } from '@/src/components/FlowerBurst';
import { ProjectionBooth } from '@/src/components/ProjectionBooth';
import { LemonadeCounter, OrderTicket } from '@/src/components/LemonadeCounter';
import { LessonNarration } from '@/src/components/LessonNarration';

const sample = [6, 2, 4, 7, 3];
const challenge = [5, 1, 8, 2, 6, 4];
const size = 3;
const stages = ['Play', 'Code', 'Practice', 'Variable'] as const;
const storyAudio = require('../../../assets/audio/sliding-window-story.mp3');
const codeAudio = require('../../../assets/audio/sliding-window-code.mp3');
const tapAudio = require('../../../assets/audio/logic-tap.wav');
const correctAudio = require('../../../assets/audio/logic-correct.wav');
const retryAudio = require('../../../assets/audio/logic-try-again.wav');
const finishAudio = require('../../../assets/audio/logic-finish.wav');
const code = [
  'int best = sum;',
  'for (int i = 3; i < a.length; i++) {',
  '  sum -= a[i - 3];',
  '  sum += a[i];',
  '  best = Math.max(best, sum);',
  '}',
];
// Each cue begins a sentence in the Java narration.
const trace = [
  { at: 0, line: 0, start: 0, total: 12, best: 12, caption: '6 + 2 + 4 = 12. Start with the total of the first three tiles.' },
  { at: 7.568, line: 1, start: 0, total: 12, best: 12, entering: 3, caption: '7 enters next. Both windows contain 2 and 4, so reuse those counts.' },
  { at: 16.442, line: 2, start: 0, total: 6, best: 12, leaving: 0, caption: 'Subtract the tile that leaves. 12 − 6 = 6, the sum of the two counts that stay.' },
  { at: 23.709, line: 3, start: 1, total: 13, best: 12, entering: 3, caption: 'Add 7 and slide the frame. 6 + 7 gives the same total as 2 + 4 + 7.' },
  { at: 32.176, line: 4, start: 1, total: 13, best: 13, caption: 'Save 13 as the best so far. Repeat with two updates per slide, even for a much wider window.' },
];

function windowTotal(values: number[], start: number) {
  return values.slice(start, start + size).reduce((total, value) => total + value, 0);
}

function Button({ title, onPress, disabled = false, secondary = false }: {
  title: string; onPress: () => void; disabled?: boolean; secondary?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={[s.button, secondary && s.secondary, disabled && s.disabled]}>
    <Text style={[s.buttonText, secondary && s.secondaryText]}>{title}</Text>
  </Pressable>;
}

function Board({ values, start, count = size, leaving, entering, staying, tickets, film, onPick, onSlide }: {
  values: number[]; start: number; count?: number; leaving?: number; entering?: number; staying?: readonly number[];
  tickets?: boolean; film?: boolean; onPick?: (index: number) => void; onSlide?: (direction: -1 | 1) => void;
}) {
  const [width, setWidth] = useState(0);
  const position = useRef(new Animated.Value(start)).current;
  const span = useRef(new Animated.Value(count)).current;
  const drag = useRef(new Animated.Value(0)).current;
  const tileWidth = width / values.length;
  useEffect(() => {
    const animation = Animated.parallel([
      Animated.spring(position, { toValue: start, useNativeDriver: false, speed: 18, bounciness: 0 }),
      Animated.spring(span, { toValue: count, useNativeDriver: false, speed: 18, bounciness: 0 }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [count, position, span, start]);

  const responder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => !!onSlide && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy),
    onPanResponderMove: (_, { dx }) => {
      const min = start > 0 ? -tileWidth : 0;
      const max = start < values.length - count ? tileWidth : 0;
      drag.setValue(Math.max(min, Math.min(max, dx)));
    },
    onPanResponderRelease: (_, { dx }) => {
      drag.setValue(0);
      if (Math.abs(dx) >= 24) onSlide?.(dx > 0 ? 1 : -1);
    },
    onPanResponderTerminate: () => drag.setValue(0),
  }), [count, drag, onSlide, start, tileWidth, values.length]);

  return <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={s.tiles} {...responder.panHandlers}>
    {values.map((value, index) => {
      const inWindow = index >= start && index < start + count;
      const role = index === leaving ? 'Out' : index === entering ? 'In' : staying?.includes(index) ? 'Stay' : '';
      const tile = tickets ? <OrderTicket value={value} minute={index + 1} counted={inWindow} role={role} /> :
        <View style={[s.tile, inWindow && s.inside, role === 'Out' && s.out, role === 'In' && s.in, role === 'Stay' && s.stays]}>
        <Text style={s.tileNumber}>{value}</Text>
        <Text style={s.tileLabel}>{role || (film ? `Clip ${index + 1}` : `M${index + 1}`)}</Text>
      </View>;
      return onPick
        ? <Pressable key={index} style={s.tileSlot} accessibilityRole="button"
          accessibilityLabel={`Minute ${index + 1}, ${value} orders${inWindow ? ', in window' : ''}`}
          onPress={() => onPick(index)}>{tile}</Pressable>
        : <View key={index} style={s.tileSlot}>{tile}</View>;
    })}
    {width > 0 && <Animated.View pointerEvents="none" style={[s.window, {
      width: Animated.multiply(span, tileWidth),
      transform: [{ translateX: Animated.add(Animated.multiply(position, tileWidth), drag) }],
    }]} />}
  </View>;
}

// The frames change at the start of the matching lines in the story recording.
const storyOrders = sample.slice(0, 4);
const orderStory = [
  { at: 0, start: 0, count: 3, caption: 'The screen tracks orders for the latest three minutes.' },
  { at: 8.915, start: 0, count: 3, caption: 'Start with 6 + 2 + 4 = 12 drinks.' },
  { at: 16.547, start: 1, count: 2, leaving: 0, staying: [1, 2], caption: '6 rolls off. The 2 and 4 stay put, so 12 − 6 leaves 6.' },
  { at: 26.493, start: 1, count: 3, entering: 3, staying: [1, 2], caption: '7 arrives. Add it to the 6 you kept for a new total of 13.' },
];

function OrderStory({ onStep }: { onStep: () => void }) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const pulse = useRef(new Animated.Value(1)).current;
  const sync = useCallback((seconds: number, active: boolean) => {
    setPlaying(active);
    if (active) setStep(orderStory.reduce((index, cue, i) => seconds >= cue.at ? i : index, 0));
  }, []);
  const frame = orderStory[step];
  const total = storyOrders.slice(frame.start, frame.start + frame.count).reduce((sum, value) => sum + value, 0);

  useEffect(() => {
    pulse.setValue(0.94);
    const animation = Animated.timing(pulse, { toValue: 1, duration: 240, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [pulse, total]);

  return <>
    <View style={s.hero}>
      <Ionicons name="cafe-outline" size={32} color="#FFC96B" />
      <Text style={[s.title, s.white]}>Rush at the lemonade stand</Text>
      <Text style={[s.body, s.heroBody]}>Your teammate checks the last three minutes of orders to decide when to grab more ice. Watch what changes when a new minute comes in.</Text>
    </View>
    <LessonNarration source={storyAudio} description="the lemonade stand story" onProgress={sync} />
    <View style={s.panel}>
      <LemonadeCounter step={step} />
      <Board tickets values={storyOrders} start={frame.start} count={frame.count} leaving={frame.leaving}
        entering={frame.entering} staying={frame.staying} />
      <Animated.Text style={[s.storyTotal, { transform: [{ scale: pulse }] }]}>Orders counted · {total}</Animated.Text>
      <Text style={s.body} accessibilityLiveRegion={playing ? 'none' : 'polite'}>{frame.caption}</Text>
      <Button secondary disabled={playing} title={step === orderStory.length - 1 ? 'Reset the demo' :
        step === 0 ? 'Step through without sound' : 'Next story step'} onPress={() => {
        onStep();
        setStep((step + 1) % orderStory.length);
      }} />
    </View>
  </>;
}

export default function SlidingWindow() {
  const [stage, setStage] = useState(0);
  const [start, setStart] = useState(0);
  const [picked, setPicked] = useState<number>();
  const [ready, setReady] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [overlapAnswer, setOverlapAnswer] = useState<'correct' | 'retry'>();
  const [traceStep, setTraceStep] = useState(0);
  const [narrating, setNarrating] = useState(false);
  const [won, setWon] = useState(false);
  const [sound, setSound] = useState(true);
  const track = useRef<ScrollView>(null);
  const soundEnabled = useRef(true);
  const tap = useAudioPlayer(tapAudio);
  const correct = useAudioPlayer(correctAudio);
  const retry = useAudioPlayer(retryAudio);
  const finish = useAudioPlayer(finishAudio);

  useFocusEffect(useCallback(() => {
    soundEnabled.current = sound;
    return () => {
      soundEnabled.current = false;
      for (const player of [tap, correct, retry, finish]) player.pause();
    };
  }, [sound, tap, correct, retry, finish]));

  function play(player: typeof tap) {
    if (!soundEnabled.current) return;
    void player.seekTo(0).then(() => {
      if (soundEnabled.current) player.play();
    }).catch(() => undefined);
  }

  function enter(next: number) {
    play(tap);
    setStage(next);
    setStart(0);
    setPicked(undefined);
    setReady(false);
    setFeedback('');
    setOverlapAnswer(undefined);
    setTraceStep(0);
    setNarrating(false);
    setWon(false);
    track.current?.scrollTo({ y: 0, animated: false });
  }

  const lastSample = start === sample.length - size;
  function pick(index: number) {
    if (lastSample || ready) return;
    const expected = picked === undefined ? start : start + size;
    if (index !== expected) {
      play(retry);
      setFeedback(picked === undefined
        ? 'Look at the first tile inside the frame. That is the minute you will leave behind.'
        : 'Look just beyond the right edge. That is the next minute to join.');
      return;
    }
    if (picked === undefined) {
      play(tap);
      setPicked(index);
      setFeedback(`Minute ${index + 1} leaves. Which minute enters?`);
    } else {
      play(correct);
      setReady(true);
      setFeedback('You found both changes. Slide the frame one minute.');
    }
  }

  function slide(direction: -1 | 1) {
    if (stage === 0) {
      if (!ready || direction < 0 || lastSample) return;
      play(correct);
      const total = windowTotal(sample, start);
      const next = total - sample[start] + sample[start + size];
      setFeedback(`${total} − ${sample[start]} + ${sample[start + size]} = ${next}. The middle two tiles stayed in the window.`);
      setStart(start + 1);
      setPicked(undefined);
      setReady(false);
      return;
    }
    const next = start + direction;
    if (won || next < 0 || next > challenge.length - size) return;
    play(tap);
    setStart(next);
    setFeedback('');
  }

  const onCodeProgress = useCallback((seconds: number, playing: boolean) => {
    setNarrating(playing);
    if (playing) setTraceStep(trace.reduce((step, frame, i) => seconds >= frame.at ? i : step, 0));
  }, []);
  const frame = trace[traceStep];
  const practiceTotal = windowTotal(challenge, start);
  useLessonStreak(won);
  const best = Math.max(...challenge.slice(size - 1).map((_, index) => windowTotal(challenge, index)));

  function check() {
    if (practiceTotal === best) {
      setWon(true);
      play(finish);
    } else {
      play(retry);
      setFeedback(`This window totals ${practiceTotal}. Try another window. Subtract the minute leaving and add the one entering to update your total.`);
    }
  }

  return <ScrollView ref={track} style={s.screen} contentContainerStyle={s.content}>
    <FocusEntry resource="/(student)/algomaster/sliding-window" title="Sliding Window" />
    <Stack.Screen options={{ title: 'Sliding Window' }} />
    <View style={s.row}>
      {stages.map((label, i) => <Text key={label} style={[s.stage, i === stage && s.current]}>{label}</Text>)}
      <Pressable accessibilityRole="switch" accessibilityLabel="Sound effects" accessibilityState={{ checked: sound }}
        style={s.sound} onPress={() => setSound(!sound)}>
        <Ionicons name={sound ? 'volume-high-outline' : 'volume-mute-outline'} size={23} color="#442498" />
      </Pressable>
    </View>
    {stage === 0 && <>
      <OrderStory onStep={() => play(tap)} />
      <View style={s.panel}>
        <Text style={s.heading}>What stays inside the frame?</Text>
        <View style={s.comparison}>
          <Text style={s.body}>First three minutes</Text><Text style={s.total}>[6, 2, 4]</Text>
          <Text style={s.body}>Next three minutes</Text><Text style={s.total}>[2, 4, 7]</Text>
        </View>
        {overlapAnswer === 'correct' ? <>
          <Text style={s.body}>The 2 and 4 were already counted. Both methods give 13:</Text>
          <View style={s.comparison}>
            <Text style={s.body}>Recount all three</Text><Text style={s.total}>2 + 4 + 7 = 13</Text>
            <Text style={s.body}>Update the old total</Text><Text style={s.total}>12 − 6 + 7 = 13</Text>
          </View>
          <Text style={s.body}>The gain shows up with wider windows. After the first total, even a 30-minute window needs just one subtraction and one addition per move.</Text>
        </> : <>
          <View style={s.row}>
            <Button secondary title="6 and 7" onPress={() => { play(retry); setOverlapAnswer('retry'); }} />
            <Button secondary title="2 and 4" onPress={() => { play(correct); setOverlapAnswer('correct'); }} />
          </View>
          {overlapAnswer === 'retry' && <Text accessibilityLiveRegion="polite" style={s.feedback}>
            6 leaves and 7 enters. Look for the two counts that appear in both frames.
          </Text>}
        </>}
      </View>
      <View style={s.panel}>
        <Text style={s.heading}>{lastSample ? 'You slid through every slot' : ready ? 'Slide to the next minute' :
          picked === undefined ? 'Tap the tile that leaves' : 'Tap the tile that enters'}</Text>
        <Board values={sample} start={start} leaving={picked} entering={ready ? start + size : undefined}
          onPick={pick} onSlide={ready ? slide : undefined} />
        <Text style={s.total}>Window total · {windowTotal(sample, start)} orders</Text>
        {ready && <Button title="Slide window →" onPress={() => slide(1)} />}
      </View>
      {!!feedback && <Text accessibilityLiveRegion="polite" style={s.feedback}>{feedback}</Text>}
      {lastSample && <>
        <Text style={s.body}>To find the busiest slot, compare the total after each slide. Use a fixed window when the problem gives you the group size, like three minutes or seven days. Use a variable window when the group can grow or shrink to meet a limit.</Text>
        <Button title="See it in Java" onPress={() => enter(1)} />
      </>}
      <Button secondary title="Try the variable window" onPress={() => enter(3)} />
    </>}

    {stage === 1 && <>
      <Text style={s.title}>Watch the total change</Text>
      <LessonNarration source={codeAudio} description="the Java walkthrough" onProgress={onCodeProgress} />
      <View style={s.panel}>
        <Board values={sample} start={frame.start} leaving={frame.leaving} entering={frame.entering} />
        <View style={s.row}>
          <Text style={s.total}>Running total · {frame.total}</Text>
          <Text style={s.total}>Best · {frame.best}</Text>
        </View>
        <Text style={s.body}>{frame.caption}</Text>
      </View>
      <View style={s.code}>
        <Text style={[s.line, traceStep === 0 && s.highlight]}>int sum = a[0] + a[1] + a[2];</Text>
        {code.map((line, index) => <Text key={line} style={[s.line, index === frame.line && s.highlight]}>{line}</Text>)}
      </View>
      <Button secondary disabled={narrating} title={traceStep === trace.length - 1 ? 'Replay the steps silently' : 'Next code step'}
        onPress={() => { play(tap); setTraceStep((traceStep + 1) % trace.length); }} />
      <Button title="Try a new rush" onPress={() => enter(2)} />
    </>}

    {stage === 2 && <>
      <Text style={s.title}>Pick the busiest slot</Text>
      <Text style={s.body}>The next order log just came in. Slide the frame and lock in the three consecutive minutes with the most drink orders.</Text>
      <View style={s.panel}>
        <Board values={challenge} start={start} onSlide={won ? undefined : slide} />
        <Text style={s.total}>Selected · minutes {start + 1}–{start + size}</Text>
        {!won && <View style={s.row}>
          <Button secondary title="← Previous" disabled={start === 0} onPress={() => slide(-1)} />
          <Button secondary title="Next →" disabled={start === challenge.length - size} onPress={() => slide(1)} />
        </View>}
      </View>
      {won ? <View style={s.reward}>
        <FlowerBurst />
        <Text style={s.heading}>Busiest slot found!</Text>
        <Text style={s.body}>Your three minutes contain {best} orders, the highest total on this board.</Text>
        <Button title="Try the variable window" onPress={() => enter(3)} />
        <Button title="Play again" onPress={() => enter(0)} />
      </View> : <>
        {!!feedback && <Text accessibilityLiveRegion="polite" style={s.feedback}>{feedback}</Text>}
        <Button title="Lock in this slot" onPress={check} />
      </>}
    </>}
    {stage === 3 && <VariableWindow
      onBack={() => enter(0)}
      onSound={effect => play(effect === 'finish' ? finish : effect === 'retry' ? retry : correct)}
    />}
  </ScrollView>;
}

const variableAudio = require('../../../assets/audio/sliding-window-variable.mp3');
const budget = 7;
const variableDemo = [2, 3, 6, 1];
const variablePuzzle = [3, 2, 4, 1, 1, 1];
const variableCode = [
  'for (; right < a.length; right++) {',
  '  sum += a[right];',
  '  while (sum > budget) {',
  '    sum -= a[left++];',
  '  }',
  '  best = Math.max(best, right - left + 1);',
  '}',
];
// The audio begins halfway through a trace so students see two consecutive shrinks.
const variableTrace = [
  { at: 0, line: 0, start: 0, end: 2, speech: 'Pip here! Seven minutes until the band takes the stage.', caption: 'Help Pip screen as many consecutive student films as possible before the deadline.' },
  { at: 12.156, line: 0, start: 0, end: 2, speech: 'The opener leads into the chase. No skipping scenes!', caption: 'Two clips already fit: 2 + 3 = 5 minutes. Remember that run.' },
  { at: 25.292, line: 1, start: 0, end: 3, entering: 2, speech: 'Roll the finale! Wait… are we going to run late?', caption: 'Expand right to test another clip. 5 + 6 = 11 minutes.' },
  { at: 36.888, line: 2, start: 0, end: 3, speech: 'Another clip would only make us later.', caption: 'Every clip adds time. To keep the finale, move the start of the screening.' },
  { at: 46.576, line: 3, start: 1, end: 3, leaving: 0, speech: 'Cut the opener. Still two minutes over!', caption: 'Shrink left: 11 − 2 = 9. Check the while condition again.' },
  { at: 57.311, line: 3, start: 2, end: 3, leaving: 1, speech: 'Cut the chase. The finale fits now!', caption: 'Shrink left again: 9 − 3 = 6. Stop shrinking as soon as the run fits.' },
  { at: 68.456, line: 1, start: 2, end: 4, entering: 3, speech: 'One spare minute? Roll the credits!', caption: 'Expand right again: 6 + 1 = 7. The film ends exactly when the music starts.' },
  { at: 80.46, line: 5, start: 2, end: 4, speech: 'Two clips fit again. Your shift in the booth!', caption: 'The finale and credits tie the earlier best of two. Try to beat that record on a fresh reel.' },
];

function VariableWindow({ onBack, onSound }: {
  onBack: () => void;
  onSound: (effect: 'correct' | 'retry' | 'finish') => void;
}) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const [inPractice, setInPractice] = useState(false);
  const [window, setWindow] = useState({ start: 0, end: 2 });
  const [bestWindow, setBestWindow] = useState(window);
  const [feedback, setFeedback] = useState('');
  const [moveTile, setMoveTile] = useState<{ leaving?: number; entering?: number }>({});

  const sync = useCallback((seconds: number, active: boolean) => {
    setPlaying(active);
    if (active) setStep(variableTrace.reduce((frame, cue, i) => seconds >= cue.at ? i : frame, 0));
  }, []);
  const frame = variableTrace[step];
  const values = inPractice ? variablePuzzle : variableDemo;
  const { start, end } = inPractice ? window : frame;
  const sum = values.slice(start, end).reduce((total, duration) => total + duration, 0);
  const tooLong = sum > budget;
  const won = inPractice && end === values.length && !tooLong;
  useLessonStreak(won);
  const count = end - start;
  const bestCount = bestWindow.end - bestWindow.start;

  function move(direction: 'expand' | 'shrink') {
    if (won) return;
    if ((direction === 'shrink') !== tooLong) {
      onSound('retry');
      setFeedback(tooLong
        ? 'Adding another clip would only increase the total. Drop the clip at the left edge first.'
        : 'This window fits. Keep its clips and see whether another one can join on the right.');
      return;
    }

    const expanding = direction === 'expand';
    const next = expanding ? { start, end: end + 1 } : { start: start + 1, end };
    const value = values[expanding ? end : start];
    const nextSum = expanding ? sum + value : sum - value;
    const nextCount = next.end - next.start;
    setWindow(next);
    setMoveTile(expanding ? { entering: end } : { leaving: start });
    if (nextSum <= budget && nextCount > bestCount) setBestWindow(next);
    setFeedback(`${sum} ${expanding ? '+' : '−'} ${value} = ${nextSum} minutes. ${nextSum > budget
      ? 'The window is above budget.' : 'This window fits.'}`);
    onSound(next.end === values.length && nextSum <= budget ? 'finish' : 'correct');
  }

  return <>
    <Text style={s.title}>{inPractice ? 'Your shift in the booth' : 'Pip and the seven-minute screening'}</Text>
    <Text style={s.body}>{inPractice ? 'Your reel starts with two clips on screen. Choose an edge to move and find the longest run that fits before the band starts.' : 'The band is setting up. Pip can play any unbroken stretch of the film reel, but the screen has to go dark in seven minutes.'}</Text>
    {!inPractice && <LessonNarration source={variableAudio} description="Pip’s film booth story" onProgress={sync} />}
    <View style={s.panel}>
      <ProjectionBooth minutes={sum} budget={budget} cue={inPractice ? start + end : step}
        speech={inPractice ? won ? 'Right on cue! The stage is yours.' : tooLong
          ? 'We would run into the concert. Which edge can help?' : 'We fit before showtime. Can we screen more?'
          : frame.speech} />
      <Board film values={values} start={start} count={count}
        leaving={inPractice ? moveTile.leaving : frame.leaving}
        entering={inPractice ? moveTile.entering : frame.entering} />
      <Text style={s.total}>{sum} / {budget} minutes · {count} {count === 1 ? 'clip' : 'clips'}</Text>
      <Text style={[s.body, tooLong && s.overBudget]}>{tooLong ? 'Over budget' : 'Within budget'} · Best so far: {bestCount} clips</Text>
      {!inPractice && <Text style={s.body}>{frame.caption}</Text>}
    </View>
    {!inPractice ? <>
      <Text style={s.body}>Every clip adds time. If the window is too long, adding clips can’t rescue it. Keep removing clips from the left until it fits, then stop: that gives you the longest valid window ending at this clip.</Text>
      <View style={s.code}>
        <Text style={s.line}>int left = 0, right = 0, sum = 0, best = 0;</Text>
        {variableCode.map((line, i) => <Text key={line} style={[s.line, i === frame.line && s.highlight]}>{line}</Text>)}
      </View>
      <Button secondary disabled={playing}
        title={step === variableTrace.length - 1 ? 'Restart the story' : 'Next scene without sound'}
        onPress={() => setStep((step + 1) % variableTrace.length)} />
      <Button title="Make the moves yourself" onPress={() => setInPractice(true)} />
    </> : <>
      {!!feedback && <Text accessibilityLiveRegion="polite" style={s.feedback}>{feedback}</Text>}
      {won ? <View style={s.reward}>
        <FlowerBurst />
        <Text style={s.heading}>{bestCount} clips fit the slot!</Text>
        <Text style={s.body}>Your best run was clips {bestWindow.start + 1}–{bestWindow.end}, totaling {values.slice(bestWindow.start, bestWindow.end).reduce((total, value) => total + value, 0)} minutes.</Text>
        <Button title="Back to Sliding Window" onPress={onBack} />
      </View> : <View style={s.row}>
        <Button secondary title="Shrink from left" onPress={() => move('shrink')} />
        <Button title="Expand to right" disabled={end === values.length} onPress={() => move('expand')} />
      </View>}
    </>}
  </>;
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { alignSelf: 'center', width: '100%', maxWidth: 650, padding: 18, paddingBottom: 48, gap: 14 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  stage: { flex: 1, backgroundColor: '#F0E8FF', color: '#442498', padding: 9, borderRadius: 8, textAlign: 'center', fontWeight: '800' },
  current: { color: '#FFFFFF', backgroundColor: '#542EAA' },
  sound: { padding: 8, backgroundColor: '#F0E8FF', borderRadius: 8 },
  hero: { backgroundColor: '#24184A', padding: 19, gap: 8, borderRadius: 16 },
  title: { color: '#1D1534', fontWeight: '900', fontSize: 32 },
  white: { color: '#FFFFFF' },
  heroBody: { color: '#F1E9FF' },
  heading: { color: '#23153F', fontWeight: '800', fontSize: 20 },
  body: { color: '#332B43', fontSize: 16, lineHeight: 24 },
  panel: { backgroundColor: '#F4EEFF', borderRadius: 14, padding: 12, gap: 12 },
  comparison: { backgroundColor: '#FFFFFF', borderRadius: 10, padding: 12, gap: 4 },
  tiles: { flexDirection: 'row', position: 'relative', paddingVertical: 3 },
  tileSlot: { flex: 1, paddingHorizontal: 3 },
  tile: { alignItems: 'center', paddingVertical: 10, backgroundColor: '#FFFFFF', borderRadius: 8 },
  inside: { backgroundColor: '#E4D4FF' },
  out: { backgroundColor: '#FFE0AB' },
  in: { backgroundColor: '#BEF1D5' },
  stays: { backgroundColor: '#D2C3FF' },
  tileNumber: { color: '#25183D', fontSize: 21, fontWeight: '800' },
  tileLabel: { color: '#453563', fontSize: 11, fontWeight: '700' },
  window: { position: 'absolute', top: 0, bottom: 0, left: 0, borderWidth: 2, borderRadius: 10, borderColor: '#6036B8' },
  total: { fontWeight: '800', fontSize: 15, color: '#442498' },
  storyTotal: { alignSelf: 'flex-start', fontWeight: '900', fontSize: 22, color: '#442498' },
  overBudget: { color: '#9C2920', fontWeight: '800' },
  feedback: { padding: 13, backgroundColor: '#FFF3DC', borderRadius: 10, color: '#3B271D', fontSize: 15, lineHeight: 22 },
  button: { backgroundColor: '#542EAA', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 12, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: '800', fontSize: 15 },
  secondary: { backgroundColor: '#E8DBFF' },
  secondaryText: { color: '#442498' },
  disabled: { opacity: 0.45 },
  code: { backgroundColor: '#20183C', padding: 12, borderRadius: 12 },
  line: { fontFamily: 'SpaceMono', fontSize: 12, color: '#F3EFFF', paddingVertical: 4 },
  highlight: { backgroundColor: '#60449B' },
  reward: { backgroundColor: '#DDF8E9', borderRadius: 14, padding: 16, gap: 10, alignItems: 'center' },
});
