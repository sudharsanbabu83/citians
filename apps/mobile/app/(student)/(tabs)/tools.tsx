import { Ionicons } from '@expo/vector-icons';
import { FocusEntry } from '@/src/features/focus/FocusEntry';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useBottomContentPadding } from '@/src/hooks/useBottomContentPadding';
import type { AppTheme } from '@/src/lib/themeStore';
import { fontFamilies, spacing } from '@/src/theme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';

const TOOLS_GREEN = '#2AC20E';
const TOOLS_GREEN_TINT = '#EEFAEC';
const TOOLS_GREEN_BORDER = '#C8EDC2';

export default function ToolsScreen() {
  const styles = useThemedStyles(createStyles);
  const bottomPadding = useBottomContentPadding({ extra: spacing.lg, includeTabBar: true });

  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingBottom: bottomPadding }]} showsVerticalScrollIndicator={false}>
    <View style={styles.hero}>
      <View style={styles.heroIcon}><Ionicons name="briefcase" size={25} color="#000000" /></View>
      <Text style={styles.eyebrow}>CITIANS TOOLKIT</Text>
      <Text style={styles.heroTitle}>Build something useful.</Text>
      <Text style={styles.heroText}>Practical tools to help you study, focus, and get ready for what comes next.</Text>
    </View>
    <Text style={styles.sectionTitle}>Student tools</Text>
    <FocusEntry />
    <Pressable accessibilityRole="button" accessibilityLabel="Open AlgoMaster" onPress={() => router.push('/(student)/algomaster' as Href)} style={styles.toolCard}>
      <View style={styles.toolIcon}><Ionicons name="git-branch" size={25} color={TOOLS_GREEN} /></View>
      <View style={styles.toolCopy}><Text style={styles.toolTitle}>AlgoMaster</Text><Text style={styles.toolText}>Learn algorithms through interactive, step-by-step visualizations.</Text><View style={styles.toolAction}><Text style={styles.toolActionText}>Explore algorithms</Text><Ionicons name="arrow-forward" size={16} color={TOOLS_GREEN} /></View></View>
    </Pressable>
    <View style={styles.comingSoon}><Ionicons name="sparkles-outline" size={18} color={TOOLS_GREEN} /><Text style={styles.comingSoonText}>More student tools are on the way.</Text></View>
  </ScrollView>;
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing.md, gap: spacing.md },
  hero: { backgroundColor: TOOLS_GREEN_TINT, borderRadius: 0, padding: spacing.lg, borderWidth: 1, borderColor: TOOLS_GREEN_BORDER },
  heroIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: TOOLS_GREEN, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  eyebrow: { color: '#000000', fontFamily: fontFamilies.mono, fontSize: 10, letterSpacing: 1.2 },
  heroTitle: { color: '#000000', fontFamily: 'serif', fontSize: 31, lineHeight: 36, fontWeight: '700', marginTop: spacing.sm },
  heroText: { color: '#000000', fontFamily: fontFamilies.body, fontSize: 13, lineHeight: 19, marginTop: spacing.sm },
  sectionTitle: { color: '#000000', fontFamily: fontFamilies.display, fontSize: 21, marginTop: spacing.sm },
  toolCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, backgroundColor: TOOLS_GREEN, borderRadius: 0, borderWidth: 1.5, borderColor: '#000000', padding: spacing.md, shadowColor: '#000000', shadowOffset: { width: 4, height: 4 }, shadowOpacity: 0.18, shadowRadius: 0, elevation: 4 },
  toolIcon: { width: 48, height: 48, borderRadius: 0, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  toolCopy: { flex: 1 },
  toolTitle: { color: '#000000', fontFamily: fontFamilies.displayStrong, fontSize: 21, letterSpacing: -0.3 },
  toolText: { color: '#000000', fontFamily: fontFamilies.medium, fontSize: 13, lineHeight: 19, marginTop: 5 },
  toolAction: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md },
  toolActionText: { color: '#000000', fontFamily: fontFamilies.extraBold, fontSize: 13, textDecorationLine: 'underline' },
  comingSoon: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, backgroundColor: theme.colors.surface, borderRadius: 0, padding: spacing.md, borderWidth: 1, borderColor: theme.colors.border },
  comingSoonText: { color: '#000000', fontFamily: fontFamilies.body, fontSize: 12 },
});
