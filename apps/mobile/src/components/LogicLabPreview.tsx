import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthStore } from '@/src/lib/authStore';
import { loadLogicChallenges, logicChallenges, logicProgressKey, parseLogicProgress, type LogicChallenge } from '@/src/lib/logicLab';
import { fontFamilies, spacing } from '@/src/theme';

export function LogicLabPreview() {
  const userId = useAuthStore((state) => state.user?.uid);
  const student = useAuthStore((state) => state.roleProfile);
  const [completed, setCompleted] = useState<string[]>([]);
  const [challenges, setChallenges] = useState<LogicChallenge[]>(userId ? [] : logicChallenges);
  const [loading, setLoading] = useState(Boolean(userId));
  const [loadFailed, setLoadFailed] = useState(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    AsyncStorage.getItem(logicProgressKey(userId))
      .then((value) => { if (active) setCompleted(parseLogicProgress(value)); })
      .catch(() => { if (active) setCompleted([]); });
    const details = student?.type === 'STUDENT' ? student.data : null;
    setLoading(true);
    setLoadFailed(false);
    loadLogicChallenges(userId, details?.departmentId ?? '', details?.year ?? '')
      .then((items) => { if (active) { setChallenges(items); setLoading(false); } })
      .catch(() => { if (active) { setChallenges([]); setLoading(false); setLoadFailed(true); } });
    return () => { active = false; };
  }, [userId, student]));

  const featured = challenges.find((challenge) => !completed.includes(challenge.id)) ?? challenges[0];
  const open = (id: string) => router.push(`/(student)/logic-lab?id=${id}` as Href);

  if (!featured) return <View style={styles.card}><Text style={styles.eyebrow}>LOGIC LAB</Text><Text style={styles.title}>{loading ? 'Finding your run…' : loadFailed ? 'Could not load your run.' : 'A new run is on its way.'}</Text><Text style={styles.subtitle}>{loading ? 'Picking challenges for you.' : loadFailed ? 'Try again when the connection is back.' : 'Your next challenge will appear here when it is published for your year and department.'}</Text>{!loading && <Pressable onPress={() => router.push('/(student)/logic-lab?practice=1' as Href)} style={styles.practiceButton}><Text style={styles.practiceText}>Try practice puzzles</Text><Ionicons name="arrow-forward" size={16} color="#071F49" /></Pressable>}</View>;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.liveDot} />
        <Text style={styles.eyebrow}>LOGIC LAB</Text>
        <Text style={styles.count}>{challenges.filter((item) => completed.includes(item.id)).length}/{challenges.length} explored</Text>
      </View>
      <Text style={styles.title}>Today's logic run.</Text>
      <Text style={styles.subtitle}>{featured.title}</Text>
      <Pressable style={styles.feature} onPress={() => open(featured.id)} accessibilityRole="button" accessibilityLabel={`Play ${featured.title}`}>
        <View style={styles.featureIcon}><Ionicons name={featured.kind === 'PAIR' ? 'grid-outline' : featured.kind === 'BUG' ? 'bug-outline' : 'git-branch-outline'} size={23} color="#F8C441" /></View>
        <View style={styles.featureCopy}><Text style={styles.featureLabel}>{featured.label}</Text><Text style={styles.featurePrompt} numberOfLines={2}>{featured.prompt}</Text></View>
        <Ionicons name="arrow-forward" size={22} color="#FFFFFF" />
      </Pressable>
      <View style={styles.shelf}>
        {challenges.slice(0, 3).map((challenge) => (
          <Pressable key={challenge.id} onPress={() => open(challenge.id)} style={[styles.shelfItem, completed.includes(challenge.id) && styles.shelfDone]} accessibilityRole="button" accessibilityLabel={`${challenge.label}${completed.includes(challenge.id) ? ', explored' : ''}`}>
            <Ionicons name={completed.includes(challenge.id) ? 'checkmark' : challenge.kind === 'PAIR' ? 'apps-outline' : challenge.kind === 'BUG' ? 'bug-outline' : 'flash-outline'} size={14} color={completed.includes(challenge.id) ? '#071F49' : '#F8C441'} />
            <Text style={[styles.shelfText, completed.includes(challenge.id) && styles.shelfTextDone]} numberOfLines={1}>{challenge.kind === 'PAIR' ? 'Pair' : challenge.kind === 'BUG' ? 'Bug' : challenge.kind === 'EDGE' ? 'Edge' : 'Choice'}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#071F49', padding: spacing.lg, marginBottom: spacing.lg, borderRadius: 22, overflow: 'hidden' },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#F8C441' },
  eyebrow: { color: '#F8C441', fontFamily: fontFamilies.mono, fontSize: 10, letterSpacing: 1.2 },
  count: { color: '#AFC0E0', fontSize: 11, marginLeft: 'auto', fontFamily: fontFamilies.semibold },
  title: { color: '#FFFFFF', fontFamily: fontFamilies.displayStrong, fontSize: 26, lineHeight: 31, marginTop: spacing.md },
  subtitle: { color: '#D9E5FC', fontFamily: fontFamilies.medium, fontSize: 14, marginTop: spacing.xs },
  feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: 16, backgroundColor: '#15366D', padding: spacing.md, marginTop: spacing.lg, minHeight: 88 },
  featureIcon: { width: 43, height: 43, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#264B85' },
  featureCopy: { flex: 1 },
  featureLabel: { color: '#F8C441', fontFamily: fontFamilies.bold, letterSpacing: 0.7, fontSize: 10 },
  featurePrompt: { color: '#FFFFFF', fontFamily: fontFamilies.semibold, fontSize: 12, lineHeight: 17, marginTop: 4 },
  shelf: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  shelfItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: 999, borderWidth: 1, borderColor: '#506A99', paddingVertical: 8, paddingHorizontal: 4 },
  shelfDone: { backgroundColor: '#F8C441', borderColor: '#F8C441' },
  shelfText: { color: '#F0F5FF', fontFamily: fontFamilies.bold, fontSize: 11 },
  shelfTextDone: { color: '#071F49' },
  practiceButton: { alignSelf: 'flex-start', backgroundColor: '#F8C441', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 10, marginTop: spacing.lg },
  practiceText: { color: '#071F49', fontFamily: fontFamilies.bold, fontSize: 12 },
});
