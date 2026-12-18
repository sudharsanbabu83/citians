import { useEffect, useState } from 'react';
import { AppState, Pressable, Text } from 'react-native';
import { router, usePathname, type Href } from 'expo-router';
import { useAuthStore } from '@/src/lib/authStore';
import { blockerNative } from './native';

export function FocusMini() {
  const uid = useAuthStore(state => state.user?.uid);
  const pathname = usePathname();
  const [active, setActive] = useState(false);
  const onBlocker = /\/focus(?:-blocker)?$/.test(pathname);
  useEffect(() => {
    setActive(false);
    if (!uid || !blockerNative || onBlocker) return;
    let alive = true;
    const check = () => {
      if (AppState.currentState !== 'active') return;
      void blockerNative!.status().then(s => { if (alive) setActive(s.connected && !s.error && s.activeIds.length > 0); }).catch(() => { if (alive) setActive(false); });
    };
    check(); const interval = setInterval(check, 5000);
    const listener = AppState.addEventListener('change', check);
    return () => { alive = false; clearInterval(interval); listener.remove(); };
  }, [uid, onBlocker]);
  if (!active || onBlocker) return null;
  return <Pressable accessibilityRole="button" onPress={() => router.push('/(student)/focus' as Href)} style={{ backgroundColor: '#172A1C', padding: 14, minHeight: 48 }}>
    <Text style={{ color: '#B9EF8B', fontWeight: '700' }}>Distractions are paused · Manage app blocks →</Text>
  </Pressable>;
}
