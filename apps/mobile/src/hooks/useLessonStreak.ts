import { useEffect } from 'react';
import { useAuthStore } from '@/src/lib/authStore';
import { useFocusStreak } from '@/src/lib/focusStreak';

export function useLessonStreak(completed: boolean) {
  const uid = useAuthStore(state => state.user?.uid);
  useEffect(() => {
    if (completed && uid) useFocusStreak.getState().complete(uid);
  }, [completed, uid]);
}
