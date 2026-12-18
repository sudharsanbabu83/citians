import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/src/hooks/useTheme';
import { borderRadius, spacing } from '@/src/theme';
import { FocusEntry } from '@/src/features/focus/FocusEntry';
const groups = [{ title: 'Techniques', icon: 'swap-horizontal', items: ['Two Pointers', 'Sliding Window'] }, { title: 'Sorting', icon: 'swap-vertical', items: ['Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quick Sort'] }, { title: 'Searching', icon: 'search', items: ['Linear Search', 'Binary Search'] }, { title: 'Data Structures', icon: 'git-network', items: ['Stack', 'Queue', 'Linked List', 'Tree'] }] as const;
const lessonRoutes: Partial<Record<string, Href>> = {
  'Two Pointers': '/(student)/algomaster/two-pointers' as Href,
  'Sliding Window': '/(student)/algomaster/sliding-window' as Href,
  'Merge Sort': '/(student)/algomaster/merge-sort',
};
const ALGO_COBALT = '#315BFF';
const ALGO_COBALT_BG = '#EEF2FF';
export default function AlgoMasterHome() { const { colors } = useTheme(); return <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}><View style={[styles.hero, { backgroundColor: ALGO_COBALT }]}><Text style={styles.eyebrow}>LEARN BY DOING</Text><Text style={styles.title}>AlgoMaster</Text><Text style={styles.subtitle}>See algorithms work, one step at a time.</Text></View>
    <Pressable accessibilityRole="button" onPress={() => router.push('/(student)/algomaster/problem-visualizer' as Href)}
      style={[styles.card, styles.visualizer]}>
      <View style={styles.groupHeader}>
        <View style={[styles.icon, { backgroundColor: '#DCE5FF' }]}><Ionicons name="code-slash" size={20} color={ALGO_COBALT} /></View>
        <Text style={[styles.groupTitle, { color: '#141A3A', flex: 1 }]}>Problem Visualizer</Text>
        <Ionicons name="arrow-forward" size={20} color={ALGO_COBALT} />
      </View>
      <Text style={styles.visualizerCaption}>Paste a question and follow the animated Java trace.</Text>
    </Pressable>
    <FocusEntry />
    {groups.map((group) => <View key={group.title} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.groupHeader}><View style={[styles.icon, { backgroundColor: ALGO_COBALT_BG }]}><Ionicons name={group.icon as any} size={20} color={ALGO_COBALT} /></View><Text style={[styles.groupTitle, { color: colors.text }]}>{group.title}</Text></View>{group.items.map((item) => { const route = lessonRoutes[item]; return <Pressable key={item} onPress={() => route && router.push(route)} style={styles.item}><Text style={[styles.itemText, { color: route ? ALGO_COBALT : colors.textMuted }]}>{item}</Text>{route ? <><Text style={[styles.badge, { color: colors.success }]}>TRY IT</Text><Ionicons name="arrow-forward" size={18} color={ALGO_COBALT} /></> : <Text style={[styles.soon, { color: colors.textMuted }]}>Soon</Text>}</Pressable>; })}</View>)}</ScrollView>; }
const styles = StyleSheet.create({
  visualizer: { backgroundColor: '#EEF2FF', borderColor: '#CAD5FF' },
  visualizerCaption: { color: '#343F70', fontSize: 14, lineHeight: 20 },
  container: { flex: 1 }, content: { padding: spacing.md, paddingBottom: spacing.xl }, hero: { borderRadius: borderRadius.xl, padding: spacing.lg, marginBottom: spacing.md }, eyebrow: { color: '#E5EBFF', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 }, title: { color: '#fff', fontSize: 34, fontWeight: '900', marginTop: 6 }, subtitle: { color: '#F2F5FF', marginTop: 4, fontSize: 15 }, card: { borderRadius: borderRadius.lg, borderWidth: 1, padding: spacing.md, marginBottom: spacing.md }, groupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm }, icon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }, groupTitle: { fontSize: 17, fontWeight: '900' }, item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#E5E7EB' }, itemText: { flex: 1, fontSize: 14, fontWeight: '700' }, badge: { fontSize: 9, fontWeight: '900', marginRight: 8 }, soon: { fontSize: 11, fontWeight: '700' } });
