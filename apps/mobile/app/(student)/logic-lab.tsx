import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusStreak } from '@/src/lib/focusStreak';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer } from 'expo-audio';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthStore } from '@/src/lib/authStore';
import { FlowerBurst } from '@/src/components/FlowerBurst';
import { loadLogicChallenges, logicChallenges, logicProgressKey, parseLogicProgress, type LogicChallenge } from '@/src/lib/logicLab';
import { fontFamilies, spacing } from '@/src/theme';

const NAVY = '#071F49';
const GOLD = '#F8C441';
const SOUND_KEY = 'citians.logic-lab.sound.v1';
const TAP_SOUND = require('../../assets/audio/logic-tap.wav');
const CORRECT_SOUND = require('../../assets/audio/logic-correct.wav');
const TRY_AGAIN_SOUND = require('../../assets/audio/logic-try-again.wav');
const FINISH_SOUND = require('../../assets/audio/logic-finish.wav');

export default function LogicLabScreen() {
  const { id, practice } = useLocalSearchParams<{ id?: string; practice?: string }>();
  const insets = useSafeAreaInsets();
  const userId = useAuthStore((state) => state.user?.uid);
  const student = useAuthStore((state) => state.roleProfile);
  const [challenges, setChallenges] = useState<LogicChallenge[]>(userId ? [] : logicChallenges);
  const [loading, setLoading] = useState(Boolean(userId));
  const [index, setIndex] = useState(0);
  const [runStep, setRunStep] = useState(0);
  const [pair, setPair] = useState<number[]>([]);
  const [answer, setAnswer] = useState<{ correct: boolean; detail: string } | null>(null);
  const [completed, setCompleted] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const tapPlayer = useAudioPlayer(TAP_SOUND);
  const correctPlayer = useAudioPlayer(CORRECT_SOUND);
  const tryAgainPlayer = useAudioPlayer(TRY_AGAIN_SOUND);
  const finishPlayer = useAudioPlayer(FINISH_SOUND);
  const feedbackOpacity = useRef(new Animated.Value(0)).current;
  const challenge = challenges[index] ?? challenges[0];

  useEffect(() => {
    void AsyncStorage.getItem(SOUND_KEY).then((value) => { if (value !== null) setSoundOn(value === 'on'); }).catch(() => undefined);
  }, []);

  useEffect(() => {
    tapPlayer.volume = 0.5;
    correctPlayer.volume = 0.55;
    tryAgainPlayer.volume = 0.5;
    finishPlayer.volume = 0.6;
  }, [tapPlayer, correctPlayer, tryAgainPlayer, finishPlayer]);

  const playSound = (type: 'tap' | 'correct' | 'try-again' | 'finish') => {
    if (!soundOn) return;
    const player = type === 'tap' ? tapPlayer : type === 'correct' ? correctPlayer : type === 'try-again' ? tryAgainPlayer : finishPlayer;
    void player.seekTo(0).then(() => player.play()).catch(() => undefined);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    void AsyncStorage.setItem(SOUND_KEY, next ? 'on' : 'off').catch(() => undefined);
    if (next) void tapPlayer.seekTo(0).then(() => tapPlayer.play()).catch(() => undefined);
  };

  useEffect(() => {
    let active = true;
    if (practice === '1') { setChallenges(logicChallenges); setIndex(0); setLoading(false); return () => { active = false; }; }
    const details = student?.type === 'STUDENT' ? student.data : null;
    setLoading(true);
    loadLogicChallenges(userId, details?.departmentId ?? '', details?.year ?? '')
      .then((items) => {
        if (!active) return;
        setChallenges(items);
        setIndex(Math.max(0, items.findIndex((item) => item.id === id)));
        setLoading(false);
      })
      .catch(() => {
        if (active) { setChallenges([]); setLoading(false); }
      });
    return () => { active = false; };
  }, [id, practice, userId, student]);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(logicProgressKey(userId))
      .then((value) => { if (active) setCompleted(parseLogicProgress(value)); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    if (!answer) return;
    feedbackOpacity.setValue(0);
    Animated.timing(feedbackOpacity, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, [answer, feedbackOpacity]);

  const reveal = (correct: boolean, detail: string, assisted = false) => {
    if (answer || !challenge) return;
    if (correct && !assisted && userId) useFocusStreak.getState().complete(userId);
    playSound(assisted ? 'tap' : correct ? 'correct' : 'try-again');
    if (correct) setCorrectCount((count) => count + 1);
    setAnswer({ correct, detail });
    if (!completed.includes(challenge.id)) {
      const next = [...completed, challenge.id];
      setCompleted(next);
      void AsyncStorage.setItem(logicProgressKey(userId), JSON.stringify(next)).catch(() => undefined);
    }
  };

  const choosePair = (tileIndex: number) => {
    if (answer || !challenge) return;
    if (pair.includes(tileIndex)) { playSound('tap'); setPair(pair.filter((item) => item !== tileIndex)); return; }
    if (!pair.length) { playSound('tap'); setPair([tileIndex]); return; }
    const next = [pair[0]!, tileIndex];
    setPair(next);
    const left = Number(challenge.options[next[0]!]);
    const right = Number(challenge.options[next[1]!]);
    const sum = left + right;
    reveal(next.every((item) => challenge.correctIndices.includes(item)), `${left} + ${right} = ${sum}.`);
  };

  const advance = () => {
    if (runStep === challenges.length - 1) { playSound('finish'); setFinished(true); return; }
    playSound('tap');
    setRunStep((current) => current + 1);
    setIndex((current) => (current + 1) % challenges.length);
    setPair([]);
    setAnswer(null);
  };

  const replay = () => {
    playSound('tap');
    setIndex(0);
    setRunStep(0);
    setPair([]);
    setAnswer(null);
    setFinished(false);
    setCorrectCount(0);
  };

  if (!challenge) return <View style={[styles.root, styles.empty]}><Text style={styles.finishTitle}>{loading ? 'Finding your run…' : 'No challenge assigned yet.'}</Text><Text style={styles.finishText}>{loading ? 'Picking challenges for you.' : 'Check back when your next Logic Lab run is published.'}</Text><Pressable style={styles.primaryButton} onPress={() => router.replace('/(student)/logic-lab?practice=1')}><Text style={styles.primaryButtonText}>Try practice puzzles</Text></Pressable><Pressable style={styles.exitAction} onPress={() => router.back()}><Text style={styles.exitText}>Back to Citians</Text></Pressable></View>;

  if (finished) {
    return <View style={[styles.root, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.lg }]}>
      <View style={styles.finishHeader}><Pressable style={styles.closeButton} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close Logic Lab"><Ionicons name="close" size={23} color={NAVY} /></Pressable><Pressable onPress={toggleSound} style={styles.soundButton} accessibilityRole="button" accessibilityLabel={soundOn ? 'Mute Logic Lab sounds' : 'Turn on Logic Lab sounds'}><Ionicons name={soundOn ? 'volume-medium-outline' : 'volume-mute-outline'} size={21} color={NAVY} /></Pressable></View>
      <ScrollView style={styles.finishScroll} contentContainerStyle={styles.finishBody} showsVerticalScrollIndicator={false}>
        <FlowerBurst />
        <Text style={styles.finishEyebrow}>YOUR LOGIC LAB REWARD</Text>
        <Text style={styles.finishTitle}>{correctCount} of {challenges.length} solved.</Text>
        <Text style={styles.finishText}>The best part is spotting the trick the next time it appears.</Text>
        {challenges.map((item) => <View key={item.id} style={styles.finishRow}><Ionicons name="checkmark-circle" size={20} color={item.accent} /><Text style={styles.finishRowText}>{item.label.toLowerCase()} · {item.title}</Text></View>)}
      </ScrollView>
      <View style={styles.finishActions}>
        <Pressable style={styles.primaryButton} onPress={replay} accessibilityRole="button"><Text style={styles.primaryButtonText}>Play again</Text><Ionicons name="refresh" size={18} color="#FFFFFF" /></Pressable>
        <Pressable style={styles.exitAction} onPress={() => router.back()} accessibilityRole="button"><Text style={styles.exitText}>Back to Citians</Text></Pressable>
      </View>
    </View>;
  }

  return <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
    <View style={styles.header}>
      <Pressable style={styles.closeButton} onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close challenge"><Ionicons name="close" size={23} color={NAVY} /></Pressable>
      <Text style={styles.headerTitle}>Logic Lab</Text>
      <Pressable onPress={toggleSound} style={styles.soundButton} accessibilityRole="button" accessibilityLabel={soundOn ? 'Mute Logic Lab sounds' : 'Turn on Logic Lab sounds'}><Ionicons name={soundOn ? 'volume-medium-outline' : 'volume-mute-outline'} size={21} color={NAVY} /></Pressable>
      <Text style={styles.stepText}>{runStep + 1} / {challenges.length}</Text>
    </View>
    <View style={styles.progress}>{challenges.map((item, step) => <View key={item.id} style={[styles.progressSegment, step <= runStep && { backgroundColor: challenge.accent }]} />)}</View>
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xl }]} showsVerticalScrollIndicator={false}>
      <View style={[styles.challengeBadge, { backgroundColor: `${challenge.accent}16` }]}><View style={[styles.badgeDot, { backgroundColor: challenge.accent }]} /><Text style={[styles.challengeLabel, { color: challenge.accent }]}>{challenge.label}</Text></View>
      <Text style={styles.title}>{challenge.title}</Text>
      <Text style={styles.difficulty}>{challenge.difficulty === 'WARM_UP' ? 'Warm up' : challenge.difficulty === 'CORE' ? 'Core' : 'Stretch'}</Text>
      <Text style={styles.prompt}>{challenge.prompt}</Text>

      {challenge.kind === 'PAIR' ? <View style={styles.scene}>
        <View style={styles.sceneHeading}><Ionicons name="add-circle-outline" size={19} color={challenge.accent} /><Text style={styles.sceneTitle}>TARGET: {challenge.target}</Text></View>
        <View style={styles.tileGrid}>{challenge.options.map((number, tileIndex) => {
          const selected = pair.includes(tileIndex);
          return <Pressable key={`${number}-${tileIndex}`} disabled={Boolean(answer)} onPress={() => choosePair(tileIndex)} style={({ pressed }) => [styles.numberTile, selected && { backgroundColor: GOLD, borderColor: GOLD, transform: [{ scale: 1.04 }] }, answer && challenge.correctIndices.includes(tileIndex) && styles.correctTile, pressed && !selected && styles.pressed]} accessibilityRole="button" accessibilityLabel={`Choose ${number}`}><Text style={styles.numberText}>{number}</Text></Pressable>;
        })}</View>
        <Text style={styles.sceneHint}>{pair.length === 1 && !answer ? `You picked ${challenge.options[pair[0]!]} — now find its partner.` : 'Tap two number tiles.'}</Text>
      </View> : null}

      {challenge.kind === 'BUG' ? <View style={styles.scene}>
        <View style={styles.codeBlock}>{(challenge.codeLines ?? []).map((line, lineIndex) => <Pressable key={lineIndex} disabled={Boolean(answer)} onPress={() => reveal(challenge.correctIndices.includes(lineIndex), `Line ${lineIndex + 1}: ${line.trim()}`)} style={({ pressed }) => [styles.codeLine, pressed && styles.codePressed, answer && challenge.correctIndices.includes(lineIndex) && styles.correctLine]} accessibilityRole="button" accessibilityLabel={`Select line ${lineIndex + 1}: ${line.trim()}`}><Text style={styles.lineNumber}>{lineIndex + 1}</Text><Text style={styles.codeText}>{line}</Text></Pressable>)}</View>
        <Text style={styles.sceneHint}>Tap the line that causes the bug.</Text>
      </View> : null}

      {challenge.kind === 'EDGE' || challenge.kind === 'PICK' ? <View style={styles.scene}>
        <View style={styles.edgeOptions}>{challenge.options.map((option, optionIndex) => <Pressable key={optionIndex} disabled={Boolean(answer)} onPress={() => reveal(challenge.correctIndices.includes(optionIndex), `You picked “${option}”.`)} style={({ pressed }) => [styles.edgeOption, pressed && styles.pressed, answer && challenge.correctIndices.includes(optionIndex) && styles.correctEdge]} accessibilityRole="button" accessibilityLabel={`Choose ${option}`}><Text style={styles.edgeText}>{option}</Text><Ionicons name="arrow-forward" size={17} color="#8794AA" /></Pressable>)}</View>
      </View> : null}

      {answer ? <Animated.View style={[styles.feedback, { opacity: feedbackOpacity, transform: [{ translateY: feedbackOpacity.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }]} accessibilityLiveRegion="polite">
        <View style={styles.feedbackTop}><View style={[styles.feedbackIcon, { backgroundColor: answer.correct ? '#E4F9F2' : '#FFF2D7' }]}><Ionicons name={answer.correct ? 'checkmark' : 'bulb-outline'} size={20} color={answer.correct ? '#008F7A' : '#A86B00'} /></View><Text style={styles.feedbackTitle}>{answer.correct ? 'You spotted it!' : 'Here is the twist'}</Text></View>
        <Text style={styles.feedbackDetail}>{answer.detail}</Text>
        <Text style={styles.insight}>{challenge.insight}</Text>
        <View style={styles.followUp}><Ionicons name="sparkles-outline" size={17} color={challenge.accent} /><Text style={styles.followUpText}>{challenge.followUp}</Text></View>
        <Pressable onPress={advance} style={[styles.primaryButton, { backgroundColor: challenge.accent }]} accessibilityRole="button"><Text style={styles.primaryButtonText}>{runStep === challenges.length - 1 ? 'See your run' : 'Next twist'}</Text><Ionicons name="arrow-forward" size={18} color="#FFFFFF" /></Pressable>
      </Animated.View> : <Pressable onPress={() => reveal(false, 'Take a look at what this example is hiding.', true)} style={styles.revealAction} accessibilityRole="button"><Text style={styles.revealText}>Stuck? Reveal the idea</Text></Pressable>}
    </ScrollView>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  empty: { justifyContent: 'center', padding: spacing.lg },
  header: { minHeight: 54, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  finishHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.md },
  closeButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  soundButton: { width: 42, height: 42, marginLeft: 'auto', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { color: NAVY, fontFamily: fontFamilies.display, fontSize: 19 },
  stepText: { color: '#60718D', fontFamily: fontFamilies.bold, fontSize: 13, minWidth: 42, textAlign: 'right' },
  progress: { flexDirection: 'row', gap: 5, paddingHorizontal: spacing.lg, marginTop: spacing.sm },
  progressSegment: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#E5EAF2' },
  content: { flexGrow: 1, width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.xl },
  challengeBadge: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999 },
  badgeDot: { width: 7, height: 7, borderRadius: 4 },
  challengeLabel: { fontFamily: fontFamilies.bold, fontSize: 10, letterSpacing: 1 },
  title: { color: NAVY, fontFamily: fontFamilies.displayStrong, fontSize: 33, lineHeight: 39, marginTop: spacing.md },
  difficulty: { color: '#60718D', fontFamily: fontFamilies.bold, fontSize: 12, marginTop: spacing.xs },
  prompt: { color: '#56647C', fontFamily: fontFamilies.medium, fontSize: 15, lineHeight: 23, marginTop: spacing.sm },
  scene: { borderWidth: 1, borderColor: '#E5EAF2', backgroundColor: '#FAFBFD', borderRadius: 22, padding: spacing.lg, marginTop: spacing.xl },
  sceneHeading: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  sceneTitle: { color: NAVY, fontFamily: fontFamilies.bold, fontSize: 12, letterSpacing: 1 },
  tileGrid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: spacing.sm, maxWidth: 300, alignSelf: 'center', marginTop: spacing.lg },
  numberTile: { width: '47%', height: 92, borderRadius: 19, borderWidth: 2, borderColor: '#D8E2F2', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  correctTile: { backgroundColor: '#E9F0FF', borderColor: '#315BFF' },
  numberText: { color: NAVY, fontFamily: fontFamilies.displayStrong, fontSize: 38 },
  pressed: { opacity: 0.7 },
  sceneHint: { color: '#76839A', fontFamily: fontFamilies.medium, fontSize: 12, textAlign: 'center', marginTop: spacing.lg },
  wordRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  wordPill: { backgroundColor: '#EDE6FA', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 12 },
  wordText: { color: '#54239A', fontFamily: fontFamilies.mono, fontSize: 17 },
  codeBlock: { backgroundColor: '#10213E', borderRadius: 15, paddingVertical: spacing.sm, overflow: 'hidden' },
  codeLine: { flexDirection: 'row', paddingVertical: 10, paddingHorizontal: spacing.sm, minHeight: 39 },
  codePressed: { backgroundColor: '#263B5C' },
  correctLine: { backgroundColor: '#315BFF' },
  lineNumber: { width: 25, color: '#8EA2C7', fontFamily: fontFamilies.mono, fontSize: 11 },
  codeText: { flex: 1, color: '#FFFFFF', fontFamily: fontFamilies.mono, fontSize: 10 },
  edgeRule: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  edgeRuleText: { color: NAVY, fontFamily: fontFamilies.semibold, fontSize: 13, lineHeight: 19, flex: 1 },
  edgeOptions: { gap: spacing.sm },
  edgeOption: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#D8E2F2', borderWidth: 1, borderRadius: 13, minHeight: 53, paddingHorizontal: spacing.md },
  correctEdge: { borderColor: '#008F7A', backgroundColor: '#E4F9F2' },
  edgeText: { color: NAVY, fontFamily: fontFamilies.mono, fontSize: 18 },
  revealAction: { alignSelf: 'center', padding: spacing.md, marginTop: spacing.md },
  revealText: { color: '#687A99', fontFamily: fontFamilies.semibold, fontSize: 13 },
  feedback: { borderColor: '#E5EAF2', borderWidth: 1, borderRadius: 20, padding: spacing.lg, marginTop: spacing.lg, backgroundColor: '#FFFFFF' },
  feedbackTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  feedbackIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  feedbackTitle: { color: NAVY, fontFamily: fontFamilies.display, fontSize: 19 },
  feedbackDetail: { color: NAVY, fontFamily: fontFamilies.bold, fontSize: 14, marginTop: spacing.sm },
  insight: { color: '#56647C', fontFamily: fontFamilies.medium, fontSize: 14, lineHeight: 21, marginTop: spacing.sm },
  followUp: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, borderTopWidth: 1, borderColor: '#E5EAF2', paddingTop: spacing.md, marginTop: spacing.md },
  followUpText: { color: '#41536F', fontFamily: fontFamilies.semibold, fontSize: 12, lineHeight: 18, flex: 1 },
  primaryButton: { backgroundColor: NAVY, borderRadius: 13, minHeight: 48, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  primaryButtonText: { color: '#FFFFFF', fontFamily: fontFamilies.bold, fontSize: 14 },
  finishScroll: { flex: 1 },
  finishBody: { flexGrow: 1, paddingHorizontal: spacing.lg, maxWidth: 620, alignSelf: 'center', width: '100%', justifyContent: 'center', paddingBottom: spacing.lg },
  finishIcon: { width: 70, height: 70, borderRadius: 23, backgroundColor: GOLD, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  finishEyebrow: { color: '#9A6900', fontFamily: fontFamilies.mono, fontSize: 10, letterSpacing: 1.2 },
  finishTitle: { color: NAVY, fontFamily: fontFamilies.displayStrong, fontSize: 34, marginTop: spacing.sm },
  finishText: { color: '#56647C', fontFamily: fontFamilies.medium, fontSize: 14, lineHeight: 21, marginTop: spacing.sm, marginBottom: spacing.xl },
  finishRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', paddingVertical: spacing.sm },
  finishRowText: { color: NAVY, fontFamily: fontFamilies.semibold, fontSize: 12, flex: 1 },
  finishActions: { paddingHorizontal: spacing.lg, maxWidth: 620, alignSelf: 'center', width: '100%' },
  exitAction: { padding: spacing.md, alignItems: 'center' },
  exitText: { color: NAVY, fontFamily: fontFamilies.bold, fontSize: 13 },
});
