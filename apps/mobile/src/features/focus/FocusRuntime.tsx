import { useEffect } from 'react';
import { useAuthStore } from '@/src/lib/authStore';
import { blockerNative } from './native';
import { cancelPlan } from './reminders';

// Schedules are native and device-local. Navigation, JS suspension and a screen
// unmount must never release a saved block. Explicit sign-out/account switches do.
export function FocusRuntime() {
  const uid = useAuthStore(state => state.user?.uid);
  const loading = useAuthStore(state => state.isAuthLoading || state.isProfileLoading);
  useEffect(() => {
    if (loading || !blockerNative) return;
    if (uid) {
      void blockerNative.activateOwner(uid).catch(() => undefined);
      // Retire notifications created by the former timer/planner UI.
      void cancelPlan(uid).catch(() => undefined);
    } else void blockerNative.releaseAll().catch(() => undefined);
  }, [uid, loading]);
  return null;
}
