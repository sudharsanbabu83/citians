import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';

import { SearchBar } from '@/src/components/SearchBar';
import { useStudentSearch } from '@/src/hooks/useStudentSearch';
import { useTheme } from '@/src/hooks/useTheme';
import { useStudentSearchStore } from '@/src/lib/studentSearchStore';
import type { StudentSearchResult, StudentSearchResultType } from '@/src/lib/studentSearch';
import type { AppTheme } from '@/src/lib/themeStore';
import { borderRadius, fontFamilies, spacing } from '@/src/theme';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';

function resultIcon(type: StudentSearchResultType): keyof typeof Ionicons.glyphMap {
  return type === 'event' ? 'calendar-outline' : 'trophy-outline';
}

export default function StudentSearchScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const inputQuery = useStudentSearchStore((state) => state.query);
  const setQuery = useStudentSearchStore((state) => state.setQuery);
  const { results, query, isSearching, isDebouncing, isLoading } = useStudentSearch();
  const groupedResults = useMemo(() => {
    const groups: Array<{ title: string; type: StudentSearchResultType; items: StudentSearchResult[] }> = [];
    const events = results.filter((item) => item.type === 'event');
    const competitions = results.filter((item) => item.type === 'competition');
    if (events.length) groups.push({ title: 'Events & hackathons', type: 'event', items: events });
    if (competitions.length) groups.push({ title: 'Competitions', type: 'competition', items: competitions });
    return groups;
  }, [results]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>DISCOVER YOUR CAMPUS</Text>
      <Text style={styles.title}>Find what’s happening.</Text>
      <SearchBar value={inputQuery} onChangeText={setQuery} placeholder="Search events and competitions" />

      {isDebouncing || (isSearching && isLoading) ? (
        <View style={styles.message}><ButterflyLoader color={colors.primary} /><Text style={styles.messageText}>Searching campus...</Text></View>
      ) : !isSearching ? (
        <View style={styles.message}>
          <View style={styles.searchIcon}><Ionicons name="search" size={24} color={colors.primary} /></View>
          <Text style={styles.messageTitle}>Your next campus moment is out there.</Text>
          <Text style={styles.messageText}>Search for an event, workshop, hackathon, or competition.</Text>
        </View>
      ) : groupedResults.length === 0 ? (
        <View style={styles.message}>
          <Text style={styles.messageTitle}>No results for “{query}”</Text>
          <Text style={styles.messageText}>Try a different event or competition name.</Text>
        </View>
      ) : groupedResults.map((group) => (
        <View key={group.type} style={styles.group}>
          <Text style={styles.groupTitle}>{group.title}</Text>
          {group.items.map((item) => (
            <Pressable key={item.id} style={styles.result} onPress={() => router.push(item.route as Href)}>
              <View style={styles.resultIcon}><Ionicons name={resultIcon(item.type)} size={20} color={colors.primary} /></View>
              <View style={styles.resultCopy}>
                <Text style={styles.resultTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.resultSubtitle} numberOfLines={1}>{item.subtitle}</Text>
              </View>
              <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.xl },
  eyebrow: { color: theme.colors.primary, fontFamily: fontFamilies.mono, fontSize: 10, letterSpacing: 1.1 },
  title: { color: theme.colors.text, fontFamily: fontFamilies.displayStrong, fontSize: 27, marginTop: 5, marginBottom: spacing.md },
  message: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl, gap: spacing.sm },
  searchIcon: { width: 54, height: 54, borderRadius: borderRadius.full, backgroundColor: theme.colors.accentBg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.xs },
  messageTitle: { color: theme.colors.text, fontFamily: fontFamilies.bold, fontSize: 16, textAlign: 'center' },
  messageText: { color: theme.colors.textMuted, fontFamily: fontFamilies.body, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  group: { marginTop: spacing.lg },
  groupTitle: { color: theme.colors.text, fontFamily: fontFamilies.bold, fontSize: 16, marginBottom: spacing.xs },
  result: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.colors.border, paddingVertical: spacing.sm },
  resultIcon: { width: 42, height: 42, borderRadius: borderRadius.full, backgroundColor: theme.colors.accentBg, alignItems: 'center', justifyContent: 'center' },
  resultCopy: { flex: 1 },
  resultTitle: { color: theme.colors.text, fontFamily: fontFamilies.semibold, fontSize: 14 },
  resultSubtitle: { color: theme.colors.textMuted, fontFamily: fontFamilies.body, fontSize: 12, marginTop: 2 },
});
