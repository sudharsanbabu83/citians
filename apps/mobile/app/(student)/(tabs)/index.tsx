import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ButterflyLoader } from '@/src/components/ButterflyLoader';

import { CampusStories } from '@/src/components/CampusStories';
import { CampusPulse } from '@/src/components/CampusPulse';
import { FocusStreak } from '@/src/components/FocusStreak';
import { EventListItem } from '@/src/components/EventListItem';
import { LogicLabPreview } from '@/src/components/LogicLabPreview';
import { OpeningSpotlightModal } from '@/src/components/OpeningSpotlightModal';
import { useEmulators, resolvedEmulatorHost, getEmulatorHost } from '@/src/config/firebase';
import { useBottomContentPadding } from '@/src/hooks/useBottomContentPadding';
import { useEvents } from '@/src/hooks/useEvents';
import { useResponsiveLayout } from '@/src/hooks/useResponsiveLayout';
import { useThemedStyles } from '@/src/hooks/useThemedStyles';
import { useTheme } from '@/src/hooks/useTheme';
import type { AppTheme } from '@/src/lib/themeStore';
import { useAppStore } from '@/src/lib/store';
import { borderRadius, fontFamilies, spacing } from '@/src/theme';

export default function StudentHomeScreen() {
  const { colors } = useTheme();
  const styles = useThemedStyles(createStyles);
  const bottomPadding = useBottomContentPadding({ extra: spacing.md, includeTabBar: true });
  const responsive = useResponsiveLayout();
  const { healthCheck, healthError, isCheckingHealth } = useAppStore();
  const {
    data: events = [],
    isLoading: eventsLoading,
    isError: eventsError,
    refetch: refetchEvents,
    isRefetching: eventsRefetching,
  } = useEvents('ALL');

  const connectionOk = !isCheckingHealth && !!healthCheck;
  const connectionFailed = !isCheckingHealth && !!healthError;
  const emulatorHost = resolvedEmulatorHost ?? (useEmulators ? getEmulatorHost() : null);
  const handleRefresh = useCallback(() => { refetchEvents(); }, [refetchEvents]);

  return (
    <View style={styles.container}>
      <OpeningSpotlightModal />
      <ScrollView
        contentContainerStyle={[styles.content, responsive.readableContentStyle, { paddingBottom: bottomPadding, paddingHorizontal: responsive.gutter }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={eventsRefetching} onRefresh={handleRefresh} />}
      >
        <CampusPulse />
        <FocusStreak />
        <LogicLabPreview />
        <CampusStories events={events} />

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.eyebrow}>CAMPUS FEED</Text>
            <Text style={styles.sectionTitle}>Happening soon</Text>
          </View>
          <Pressable style={styles.seeAll} onPress={() => router.push('/(student)/(tabs)/events' as Href)} accessibilityRole="button" accessibilityLabel="See all events">
            <Text style={styles.seeAllText}>See all</Text>
            <Ionicons name="arrow-forward" size={15} color={colors.textMuted} />
          </Pressable>
        </View>

        {eventsLoading ? (
          <View style={styles.centered}><ButterflyLoader color={colors.primary} size="large" /></View>
        ) : eventsError ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Could not load the campus feed.</Text>
            <Pressable style={styles.retryButton} onPress={handleRefresh}><Text style={styles.retryText}>Try again</Text></Pressable>
          </View>
        ) : events.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}><Ionicons name="calendar-outline" size={24} color={colors.primary} /></View>
            <Text style={styles.emptyTitle}>The campus feed is quiet.</Text>
            <Text style={styles.emptyCaption}>New events and workshops will show up here.</Text>
            <Pressable style={styles.primaryButton} onPress={() => router.push('/(student)/(tabs)/events' as Href)}>
              <Text style={styles.primaryButtonText}>Explore events</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.feed}>
            {events.slice(0, 8).map((event, index) => (
              <View key={event.id} style={styles.feedPost}>
                {index > 0 ? <View style={styles.postDivider} /> : null}
                <View style={styles.postHeader}>
                  <View style={styles.postAvatar}><Ionicons name={event.type === 'HACKATHON' ? 'code-slash' : 'calendar'} size={17} color={colors.primary} /></View>
                  <View style={styles.postMeta}>
                    <Text style={styles.postAuthor}>Citians campus</Text>
                    <Text style={styles.postSubheading}>{event.type.replace('_', ' ').toLowerCase()}</Text>
                  </View>
                  <Pressable onPress={() => router.push(`/(student)/events/${event.id}` as Href)} accessibilityRole="button" accessibilityLabel={`Open ${event.title}`}>
                    <Ionicons name="ellipsis-horizontal" size={20} color={colors.textMuted} />
                  </Pressable>
                </View>
                <EventListItem event={event} onPress={() => router.push(`/(student)/events/${event.id}` as Href)} />
              </View>
            ))}
          </View>
        )}

        {__DEV__ ? (
          <View style={styles.devStatus}>
            {isCheckingHealth ? <View style={styles.devRow}><ButterflyLoader size="small" color={colors.textMuted} /><Text style={styles.devText}>Connecting to backend...</Text></View> : null}
            {connectionOk ? <View style={styles.devRow}><View style={[styles.statusDot, { backgroundColor: colors.success }]} /><Text style={styles.devText}>Backend connected ({healthCheck.environment}){useEmulators ? ` · ${emulatorHost}` : ''}</Text></View> : null}
            {connectionFailed ? <View style={styles.devRow}><View style={[styles.statusDot, { backgroundColor: colors.error }]} /><Text style={styles.devText}>Backend offline — start emulators (npm run emulators){useEmulators && emulatorHost ? ` · trying ${emulatorHost}` : ''}</Text></View> : null}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const createStyles = (theme: AppTheme) => StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: spacing.sm, paddingTop: spacing.md },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginBottom: spacing.sm },
  eyebrow: { color: theme.colors.primary, fontFamily: fontFamilies.mono, fontSize: 9, letterSpacing: 1.1 },
  sectionTitle: { color: theme.colors.text, fontFamily: fontFamilies.displayStrong, fontSize: 23, marginTop: 3 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: spacing.xs },
  seeAllText: { color: theme.colors.textMuted, fontFamily: fontFamilies.semibold, fontSize: 12 },
  centered: { alignItems: 'center', paddingVertical: spacing.xl },
  emptyCard: { alignItems: 'center', backgroundColor: theme.colors.surface, borderRadius: borderRadius.md, padding: spacing.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border },
  emptyIcon: { width: 50, height: 50, borderRadius: borderRadius.full, backgroundColor: theme.colors.accentBg, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm },
  emptyTitle: { color: theme.colors.text, fontFamily: fontFamilies.bold, fontSize: 15, textAlign: 'center' },
  emptyCaption: { color: theme.colors.textMuted, fontFamily: fontFamilies.body, fontSize: 12, textAlign: 'center', marginTop: spacing.xs, marginBottom: spacing.md },
  primaryButton: { backgroundColor: theme.colors.primary, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, borderRadius: borderRadius.full },
  primaryButtonText: { color: theme.colors.white, fontFamily: fontFamilies.bold, fontSize: 13 },
  retryButton: { marginTop: spacing.sm, padding: spacing.sm },
  retryText: { color: theme.colors.primary, fontFamily: fontFamilies.bold, fontSize: 13 },
  feed: { backgroundColor: theme.colors.surface, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border },
  feedPost: { paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  postDivider: { height: StyleSheet.hairlineWidth, backgroundColor: theme.colors.border, marginHorizontal: -spacing.sm, marginBottom: spacing.sm },
  postHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 42 },
  postAvatar: { width: 34, height: 34, borderRadius: borderRadius.full, backgroundColor: theme.colors.accentBg, alignItems: 'center', justifyContent: 'center' },
  postMeta: { flex: 1 },
  postAuthor: { color: theme.colors.text, fontFamily: fontFamilies.bold, fontSize: 12 },
  postSubheading: { color: theme.colors.textMuted, fontFamily: fontFamilies.body, fontSize: 10, textTransform: 'capitalize', marginTop: 1 },
  devStatus: { alignItems: 'center', paddingVertical: spacing.lg },
  devRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  devText: { color: theme.colors.textMuted, fontSize: 12 },
});
