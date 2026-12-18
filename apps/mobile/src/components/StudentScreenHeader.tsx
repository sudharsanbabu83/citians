import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, G, Path } from 'react-native-svg';

import { AppHeaderLogo } from '@/src/components/AppHeaderLogo';
import { ButterflyFlap } from '@/src/components/ButterflyLoader';
import { useUnreadNotificationCount } from '@/src/hooks/useNotifications';
import { useTheme } from '@/src/hooks/useTheme';
import { useAuthStore } from '@/src/lib/authStore';
import { borderRadius, spacing } from '@/src/theme';

const HEADER_ROW_HEIGHT = 58;
const WORDMARK_COLOR = '#000000';

export function StudentScreenHeader() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const { data: unreadCount = 0 } = useUnreadNotificationCount(user?.uid);

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: colors.navBackground }]}>
      <View style={styles.row}>
        <AppHeaderLogo size={32} href={user ? '/(student)/profile' : '/login'} />
        <View pointerEvents="none" style={styles.brandWrap}>
          <CitiansWordmark />
        </View>
        <Pressable
          style={[styles.actionButton, { backgroundColor: colors.accentBg, borderColor: colors.accentBorder }]}
          onPress={() => router.push(user ? '/(student)/notifications' as Href : '/login')}
          accessibilityRole="button"
          accessibilityLabel={user ? 'Open notifications' : 'Sign in'}
        >
          <Ionicons name={user ? 'notifications-outline' : 'log-in-outline'} size={21} color={colors.navForeground} />
          {unreadCount > 0 ? (
            <View style={[styles.notifBadge, { backgroundColor: colors.error }]}>
              <Text style={[styles.notifBadgeText, { color: colors.white }]}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

function CitiansWordmark() {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Citians" style={styles.wordmark}>
      <Svg width={131} height={44} viewBox="0 0 148 49">
        <G fill="none" stroke={WORDMARK_COLOR} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M26 19 C22 14 16 14 11 17 C4 21 3 31 8 37 C13 43 22 44 28 37" />
          <Path d="M35 26 V39 Q35 42 38 41 M46 18 V35 Q46 42 53 41 M41 26 H53" />
          <Path d="M61 26 V39 Q61 42 64 41" />
          <Path d="M84 33 C84 22 69 23 69 34 C69 44 84 44 84 34 V26 V39 Q84 42 87 41" />
          <Path d="M94 41 V26 M94 33 C96 23 109 23 109 32 V41" />
          <Path d="M129 26 C124 23 116 25 116 29 C116 34 130 32 130 37 C130 42 121 44 115 40" />
        </G>
        <Circle cx={35} cy={18} r={2.5} fill={WORDMARK_COLOR} />
        <Circle cx={61} cy={18} r={2.5} fill={WORDMARK_COLOR} />
      </Svg>
      <ButterflyFlap width={42} height={28} style={styles.butterfly} />
    </View>
  );
}

const styles = StyleSheet.create({
  wordmark: {
    width: 131,
    height: 44,
  },
  butterfly: {
    position: 'absolute',
    left: 109,
    top: -3,
    width: 42,
    height: 28,
  },
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D9D9DE',
  },
  row: {
    height: HEADER_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  brandWrap: {
    position: 'absolute',
    left: 60,
    right: 60,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButton: {
    position: 'relative',
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  notifBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notifBadgeText: {
    fontSize: 9,
    fontWeight: '800',
  },
});
