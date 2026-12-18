import { useEffect } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { usePathname } from 'expo-router';

import { useAuthStore } from '@/src/lib/authStore';
import { isSessionExpired, recordActivity } from '@/src/lib/sessionActivity';
import { refreshDeviceSession } from '@/src/lib/sessionApi';

export function useSessionActivity(): void {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const pathname = usePathname();

  const currentFeature = pathname.includes('events')
    ? 'Events'
    : pathname.includes('competitions')
      ? 'Competitions'
      : pathname.includes('network-feed')
        ? 'Network Feed'
        : pathname.includes('network')
          ? 'Campus Network'
          : pathname.includes('leetcode')
                ? 'Code Together'
                : pathname.includes('focus-blocker')
                    ? 'Focus Mode'
                : pathname.includes('tools')
                        ? 'Tools'
                        : pathname.includes('profile')
                          ? 'Profile'
                          : 'Home';

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const refreshSession = async () => {
      try {
        await refreshDeviceSession({ currentRoute: pathname, currentFeature });
      } catch (error) {
        // A network interruption does not mean another device took the lease.
        // A confirmed replacement must also be handled by periodic heartbeats.
        if (!cancelled && useAuthStore.getState().user?.uid === user.uid &&
          (error as { code?: string })?.code === 'functions/failed-precondition') {
          await signOut();
        }
      }
    };

    const handleAppStateChange = async (nextState: AppStateStatus) => {
      if (nextState !== 'active') {
        await recordActivity();
        return;
      }

      if (await isSessionExpired()) {
        await signOut();
        return;
      }

      await refreshSession();

      await recordActivity();
    };

    void refreshSession();
    void recordActivity();
    const heartbeat = setInterval(() => {
      if (AppState.currentState === 'active') {
        void refreshSession();
        void recordActivity();
      }
    }, 45_000);
    const subscription = AppState.addEventListener('change', (nextState) => {
      void handleAppStateChange(nextState);
    });

    return () => {
      cancelled = true;
      subscription.remove();
      clearInterval(heartbeat);
    };
  }, [user, signOut, pathname, currentFeature]);
}
