import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeaderLogo } from '@/src/components/AppHeaderLogo';
import { useUnreadNotificationCount } from '@/src/hooks/useNotifications';
import { useTheme } from '@/src/hooks/useTheme';
import { useAuthStore } from '@/src/lib/authStore';
import { borderRadius, spacing } from '@/src/theme';

const HEADER_ROW_HEIGHT = 58;
const wordmark = require('../../assets/images/citians-neon-orbit-header.png');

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
          <Image source={wordmark} resizeMode="contain" style={styles.brand} accessibilityRole="image" accessibilityLabel="Citians" />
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

const styles = StyleSheet.create({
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
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    width: 168,
    height: 52,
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
