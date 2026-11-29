import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/src/hooks/useTheme';
import { borderRadius, fontFamilies, spacing } from '@/src/theme';

type CampusEvent = {
  id: string;
  title: string;
  type: string;
  posterUrl?: string;
};

const SHORTCUTS = [
  { id: 'network', label: 'Campus', icon: 'people' as const, route: '/(student)/network-feed' },
  { id: 'people', label: 'People', icon: 'person-add' as const, route: '/(student)/network' },
  { id: 'code', label: 'Code', icon: 'code-slash' as const, route: '/(student)/leetcode' },
  { id: 'tools', label: 'Tools', icon: 'briefcase' as const, route: '/(student)/(tabs)/tools' },
];

export function CampusStories({ events }: { events: CampusEvent[] }) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <View style={styles.headingRow}>
        <Text style={[styles.heading, { color: colors.text }]}>From your campus</Text>
        <Ionicons name="chevron-forward" size={17} color={colors.textMuted} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rail}>
        {SHORTCUTS.map((item) => (
          <Pressable key={item.id} style={styles.story} onPress={() => router.push(item.route as Href)} accessibilityRole="button" accessibilityLabel={`Open ${item.label}`}>
            <View style={styles.ring}>
              <StoryRing id={item.id} />
              <View style={[styles.shortcutCircle, { backgroundColor: colors.accentBg }]}>
                <Ionicons name={item.icon} size={26} color="#000000" />
              </View>
            </View>
            <Text style={[styles.label, { color: colors.textMuted }]} numberOfLines={1}>{item.label}</Text>
          </Pressable>
        ))}
        {events.slice(0, 8).map((event) => (
          <Pressable key={event.id} style={styles.story} onPress={() => router.push(`/(student)/events/${event.id}` as Href)} accessibilityRole="button" accessibilityLabel={`Open ${event.title}`}>
            <View style={styles.ring}>
              <StoryRing id={event.id} />
              {event.posterUrl ? (
                <Image source={{ uri: event.posterUrl }} style={styles.eventImage} />
              ) : (
                <View style={[styles.eventFallback, { backgroundColor: colors.surface }]}>
                  <Ionicons name={event.type === 'HACKATHON' ? 'code-slash' : 'calendar'} size={25} color="#000000" />
                </View>
              )}
            </View>
            <Text style={[styles.label, { color: colors.textMuted }]} numberOfLines={1}>{event.title}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function StoryRing({ id }: { id: string }) {
  const gradientId = `instagram-story-ring-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;
  return (
    <Svg width={66} height={66} viewBox="0 0 66 66" style={styles.ringSvg}>
      <Defs>
        <LinearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#FCAF45" />
          <Stop offset="48%" stopColor="#F77737" />
          <Stop offset="74%" stopColor="#E1306C" />
          <Stop offset="100%" stopColor="#833AB4" />
        </LinearGradient>
      </Defs>
      <Circle cx={33} cy={33} r={31} fill="none" stroke={`url(#${gradientId})`} strokeWidth={2.5} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.md, marginHorizontal: -spacing.xs },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginBottom: spacing.sm },
  heading: { fontFamily: fontFamilies.bold, fontSize: 15 },
  rail: { paddingHorizontal: spacing.xs, gap: spacing.md },
  story: { width: 68, alignItems: 'center', gap: 5 },
  ring: { width: 66, height: 66, borderRadius: borderRadius.full, alignItems: 'center', justifyContent: 'center', padding: 6 },
  ringSvg: { position: 'absolute', top: 0, left: 0 },
  shortcutCircle: { width: 54, height: 54, borderRadius: borderRadius.full, alignItems: 'center', justifyContent: 'center' },
  eventImage: { width: 54, height: 54, borderRadius: borderRadius.full },
  eventFallback: { width: 54, height: 54, borderRadius: borderRadius.full, alignItems: 'center', justifyContent: 'center' },
  label: { width: 68, textAlign: 'center', fontFamily: fontFamilies.medium, fontSize: 10.5 },
});
