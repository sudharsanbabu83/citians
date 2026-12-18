import { focusStorage, flushFocusStorage } from './storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { type Config, type Session, start, reconcile, transition, terminal } from './engine';
import { clock, focusNative } from './native';
import { sessionNotice } from './reminders';

type Account = { active?: Session; history: Session[]; target: number; disabled?: boolean; last?: Config };
export const useFocus = create(persist<{
  accounts: Record<string, Account>;
  put: (uid: string, account: Account) => void;
}>((set) => ({ accounts: {}, put: (uid, account) => set(state => ({ accounts: { ...state.accounts, [uid]: account } })) }),
{ name: 'citians.focus.v1', storage: createJSONStorage(() => focusStorage) }));
export const accountFor = (uid: string): Account => useFocus.getState().accounts[uid] ?? { history: [], target: 30 };
let queue: Promise<unknown> = Promise.resolve();
export function command(uid: string, action: 'start' | 'pause' | 'resume' | 'next' | 'end' | 'tick', config?: Config) {
  const work = queue.then(async () => {
    const now = await clock();
    const account = accountFor(uid);
    if (account.disabled && action === 'start') throw Error('Enable Focus before starting a session.');
    let session = account.active;
    if (action === 'start' && config) {
      if (!terminal(session)) throw Error('Pause or end your current session first.');
      session = start(uid, String(now.wall) + Math.random().toString(36).slice(2), { ...config, dailyTarget: account.target }, now);
    } else if (session) session = action === 'tick' ? reconcile(session, now) : transition(session, action as 'end', now);
    if (!session) return;
    if (session === account.active) return;
    await focusNative?.release();
    const history = terminal(session) ? [...account.history.filter(item => item.id !== session!.id), session] : account.history;
    useFocus.getState().put(uid, { ...account, active: session, history, last: session.config });
    await flushFocusStorage();
    void sessionNotice(session).catch(() => undefined);
    if (!accountFor(uid).disabled && session.phase === 'focusing' && session.config.intensity !== 'light') {
      await focusNative?.protect(uid, session.id, session.config.goal, session.config.resource ?? 'campusflow://focus',
        session.config.packages, now.wall + session.remaining);
    }
  });
  queue = work.catch(() => undefined);
  return work;
}
export async function disableFocus(uid: string, erase = false) {
  useFocus.getState().put(uid, { ...accountFor(uid), disabled: true });
  await focusNative?.releaseAll();
  await command(uid, 'end');
  await focusNative?.releaseAll();
  const account = accountFor(uid);
  useFocus.getState().put(uid, { ...(erase ? { history: [], target: 30 } : account), active: undefined, disabled: true });
}
