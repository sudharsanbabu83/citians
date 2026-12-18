import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Progress = { days: number; lastDay: number; dismissed?: boolean; completedDays?: number[] };
export function progressFromDays(completedDays: number[]) {
  const dates = [...new Set(completedDays)].sort((a, b) => b - a);
  let days = dates.length ? 1 : 0;
  while (days < dates.length && dates[days - 1] - dates[days] === 1) days++;
  return { days, lastDay: dates[0] ?? -1, completedDays: dates };
}
export function allProgressDays(progress?: Progress) {
  return progress?.completedDays ?? Array.from({ length: progress?.days ?? 0 }, (_, index) => progress!.lastDay - index);
}
export const today = () => Math.floor((Date.now() + 19_800_000) / 86_400_000);
export function visibleStreak(progress?: Progress, day = today()) {
  return progress && day - progress.lastDay <= 1 ? progress.days : 0;
}

export const useFocusStreak = create(persist<{
  users: Record<string, Progress>;
  complete: (uid: string) => void;
  dismiss: (uid: string) => void;
  mergeDays: (uid: string, days: number[]) => void;
}>((set) => ({
  users: {},
  complete: uid => set(state => {
    const previous = state.users[uid];
    if (previous?.lastDay === today() && previous.completedDays) return state;
    return { users: { ...state.users, [uid]: {
      ...previous, ...progressFromDays([...allProgressDays(previous), today()]),
    } } };
  }),
  mergeDays: (uid, days) => set(state => ({ users: { ...state.users, [uid]: {
    ...state.users[uid], ...progressFromDays([...allProgressDays(state.users[uid]), ...days]),
  } } })),
  dismiss: uid => set(state => ({ users: { ...state.users, [uid]: {
    ...(state.users[uid] ?? { days: 0, lastDay: -1 }), dismissed: true,
  } } })),
}), { name: 'citians.focus-streak.v1', storage: createJSONStorage(() => AsyncStorage) }));
