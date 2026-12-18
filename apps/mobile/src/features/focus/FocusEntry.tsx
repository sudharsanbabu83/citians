import { router, type Href } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { focusFlags } from './flags';
import { useAuthStore } from '@/src/lib/authStore';

export function FocusEntry({ resource, title = 'Focus Blocker' }: { resource?: string; title?: string }) {
  const uid = useAuthStore(state => state.user?.uid);
  if (!focusFlags.enabled) return null;
  return <Pressable accessibilityRole="button" style={{ padding: 16, marginVertical: 8, minHeight: 48,
    borderRadius: 16, backgroundColor: '#DFF5CB' }}
    onPress={() => router.push({ pathname: '/(student)/focus', params: { resource: resource ?? '', title } } as Href)}>
    <Text style={{ color: '#102319', fontSize: 16, fontWeight: '800' }}>{resource ? 'Block distractions & learn' : title}</Text>
    <Text style={{ color: '#304B38', fontSize: 13, marginTop: 4 }}>
      {!uid ? 'Choose apps, schedule a break from them, and unblock automatically. Sign in to set up.' : 'Choose apps → set a block period → automatically unblock. Android APK required.'}
    </Text>
  </Pressable>;
}
