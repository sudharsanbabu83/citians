import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { collection, doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '@/src/config/firebase';
import { useAuthStore } from '@/src/lib/authStore';
import { allProgressDays, useFocusStreak } from '@/src/lib/focusStreak';

export function useFocusStreakSync() {
  const uid = useAuthStore(state => state.user?.uid);
  const [hydrated, setHydrated] = useState(useFocusStreak.persist.hasHydrated());
  useEffect(() => {
    const unsubscribe = useFocusStreak.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useFocusStreak.persist.hasHydrated());
    return unsubscribe;
  }, []);
  useEffect(() => {
    if (!uid || !hydrated) return;
    let stopped = false;
    const saved = new Set<number>();
    const inFlight = new Set<number>();
    const days = collection(db, 'learningStreaks', uid, 'days');
    function flush() {
      if (stopped || !useFocusStreak.persist.hasHydrated()) return;
      for (const day of allProgressDays(useFocusStreak.getState().users[uid!])) {
        if (saved.has(day) || inFlight.has(day)) continue;
        inFlight.add(day);
        // One immutable date document makes retries and simultaneous phones idempotent.
        void setDoc(doc(days, String(day)), { day }).then(() => {
          saved.add(day);
        }).catch(error => {
          console.warn('[FocusStreak] Could not sync learning day', error.code);
        }).finally(() => inFlight.delete(day));
      }
    }
    const unsubscribe = onSnapshot(days, { includeMetadataChanges: true }, snapshot => {
      if (stopped) return;
      const remoteDays = snapshot.docs.map(item => item.data().day as number);
      snapshot.docs.filter(item => !item.metadata.hasPendingWrites).forEach(item => saved.add(item.data().day));
      useFocusStreak.getState().mergeDays(uid, remoteDays);
      flush();
    }, error => console.warn('[FocusStreak] Could not load learning streak', error.code));
    const storeSubscription = useFocusStreak.subscribe(flush);
    const hydration = useFocusStreak.persist.onFinishHydration(flush);
    const activity = AppState.addEventListener('change', state => { if (state === 'active') flush(); });
    const retry = setInterval(flush, 30_000);
    flush();
    return () => {
      stopped = true;
      clearInterval(retry);
      unsubscribe();
      storeSubscription();
      hydration();
      activity.remove();
    };
  }, [uid, hydrated]);
}
