import { Ionicons } from '@expo/vector-icons';
import { doc, increment, onSnapshot, serverTimestamp, writeBatch } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { db } from '@/src/config/firebase';
import { useAuthStore } from '@/src/lib/authStore';
import { fontFamilies, spacing } from '@/src/theme';

const polls = [
  ['What makes an unexpected free period perfect?', 'Canteen with friends', 'A quiet corner', 'A quick game'],
  ['What should a college fest get right first?', 'Live music', 'Food stalls', 'Games and activities'],
  ['What would you do with a campus budget of ₹5,000?', 'Buy board games', 'Host an open mic', 'Start a book swap'],
  ['Which campus event would you actually go to?', 'A movie night', 'A five-a-side tournament', 'An open mic'],
  ['What belongs in the Citians campus survival kit?', 'A power bank', 'A water bottle', 'Emergency snacks'],
] as const;
const choices = ['a', 'b', 'c'] as const;
type Choice = typeof choices[number];
type Counts = Record<Choice, number>;

// Campus days turn over at midnight in Chennai, regardless of the device's time zone.
const campusDay = () => Math.floor((Date.now() + 19_800_000) / 86_400_000);

export function CampusPulse() {
  const uid = useAuthStore(state => state.user?.uid);
  const [day, setDay] = useState(campusDay);

  useEffect(() => {
    const timer = setInterval(() => setDay(campusDay()), 30_000);
    return () => clearInterval(timer);
  }, []);

  return uid ? <DailyVote key={`${uid}:${day}`} uid={uid} day={day} /> : null;
}

function DailyVote({ uid, day }: { uid: string; day: number }) {
  const [question, ...options] = polls[day % polls.length];
  const [choice, setChoice] = useState<Choice | null>();
  const [counts, setCounts] = useState<Counts>();
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    const ballot = doc(db, 'campusPulse', String(day), 'ballots', uid);
    return onSnapshot(ballot, { includeMetadataChanges: true }, snapshot => {
      if (!snapshot.metadata.hasPendingWrites) {
        setChoice((snapshot.data()?.choice as Choice | undefined) ?? null);
        setFailed(false);
      }
    }, () => setFailed(true));
  }, [day, retry, uid]);

  useEffect(() => {
    if (!choice) return;
    return onSnapshot(doc(db, 'campusPulse', String(day)),
      snapshot => setCounts(snapshot.data() as Counts | undefined), () => setFailed(true));
  }, [choice, day, retry]);

  async function vote(next: Choice) {
    if (pending.current || choice !== null) return;
    pending.current = true;
    setSaving(true);
    setFailed(false);
    try {
      const tally = doc(db, 'campusPulse', String(day));
      const batch = writeBatch(db);
      batch.set(doc(tally, 'ballots', uid), { choice: next, createdAt: serverTimestamp() });
      batch.set(tally, { a: increment(Number(next === 'a')), b: increment(Number(next === 'b')), c: increment(Number(next === 'c')) }, { merge: true });
      await batch.commit();
      setChoice(next);
    } catch {
      setFailed(true);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  const total = counts ? counts.a + counts.b + counts.c : 0;
  return <View style={s.card}>
    <View style={s.heading}>
      <Ionicons name="pulse" size={20} color="#ACFFCE" />
      <Text style={s.brand}>Campus Pulse</Text>
    </View>
    <Text accessibilityRole="header" style={s.question}>{question}</Text>
    <Text style={s.copy}>{choice ? 'How campus voted' : 'Pick one to see how campus voted.'}</Text>
    {choices.map((option, index) => {
      const percent = counts && total ? Math.round(counts[option] * 100 / total) : undefined;
      const selected = choice === option;
      return <Pressable key={option} accessibilityRole="button"
        accessibilityState={{ disabled: choice !== null || saving, selected }}
        disabled={choice !== null || saving} onPress={() => void vote(option)}
        style={[s.option, selected && s.selected]}>
        {percent !== undefined && <View style={[s.bar, { width: `${percent}%` }]} />}
        <Text style={s.optionText}>{options[index]}{selected ? ' (your pick)' : ''}</Text>
        {percent !== undefined && <Text style={s.optionText}>{percent}%</Text>}
      </Pressable>;
    })}
    {failed ? <Pressable accessibilityRole="button" onPress={() => { setFailed(false); setRetry(value => value + 1); }}>
      <Text style={s.copy}>Couldn’t sync Campus Pulse. Tap to retry.</Text>
    </Pressable> : <Text accessibilityLiveRegion="polite" style={s.copy}>
      {choice ? (counts ? `${total} ${total === 1 ? 'vote' : 'votes'} · New poll tomorrow` : 'Loading results…')
        : saving ? 'Saving your vote…' : choice === undefined ? 'Connecting…' : 'Individual picks are private.'}
    </Text>}
  </View>;
}

const s = StyleSheet.create({
  card: { backgroundColor: '#13281F', borderRadius: 18, marginBottom: spacing.md, padding: 18, gap: 9 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  brand: { color: '#ACFFCE', fontFamily: fontFamilies.bold, fontSize: 15 },
  question: { color: '#FFFFFF', fontFamily: fontFamilies.displayStrong, fontSize: 24 },
  copy: { color: '#CFE5D7', fontFamily: fontFamilies.body, fontSize: 13 },
  option: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, borderWidth: 1,
    borderColor: '#4C6758', backgroundColor: '#203B2D', flexDirection: 'row', gap: 8, justifyContent: 'space-between',
    alignItems: 'center', overflow: 'hidden' },
  selected: { borderColor: '#ACFFCE' },
  bar: { position: 'absolute', bottom: 0, top: 0, left: 0, backgroundColor: '#305A43' },
  optionText: { flexShrink: 1, color: '#FFFFFF', fontFamily: fontFamilies.bold, fontSize: 14 },
});
