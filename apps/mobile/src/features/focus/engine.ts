export type Mode = 'countdown' | 'stopwatch' | 'pomodoro';
export type Phase = 'focusing' | 'paused' | 'break' | 'awaiting' | 'completed' | 'ended' | 'interrupted';
export type Span = { start: number; end: number; kind: 'focus' | 'break' };
export type Config = {
  goal: string; minutes: number; mode: Mode; rounds: number; breakMinutes: number; autoAdvance: boolean;
  resource?: string; resourceTitle?: string; intensity: 'light' | 'focused' | 'strict'; packages: string[];
  dailyTarget?: number;
};
export type Clock = { wall: number; mono: number; boot: string };
export type Session = {
  id: string; uid: string; config: Config; phase: Phase; previous?: 'focusing' | 'break';
  round: number; remaining: number; anchor: Clock; spans: Span[]; revision: number; outcome?: 'done' | 'later' | 'skip';
};
const minute = 60_000;
export const terminal = (session?: Session) => !session || ['completed', 'ended', 'interrupted'].includes(session.phase);
export function start(uid: string, id: string, config: Config, now: Clock): Session {
  if (!config.goal.trim() || config.goal.length > 140 || !Number.isFinite(config.minutes) || config.minutes < 1 ||
    config.minutes > 180 || !Number.isInteger(config.rounds) || config.rounds < 1 || config.rounds > 8 ||
    !Number.isInteger(config.breakMinutes) || config.breakMinutes < 1 || config.breakMinutes > 30) {
    throw Error('Choose a goal and a duration between 1 and 180 minutes.');
  }
  return { id, uid, config, phase: 'focusing', round: 1, remaining: config.minutes * minute, anchor: now, spans: [], revision: 0 };
}
function duration(session: Session, now: Clock) {
  if (session.anchor.boot !== now.boot || now.mono < session.anchor.mono) return undefined;
  const elapsed = now.mono - session.anchor.mono;
  // A changed wall clock cannot safely assign time to civil dates.
  if (Math.abs((now.wall - session.anchor.wall) - elapsed) > 5000) return undefined;
  return Math.max(0, elapsed);
}
export function remaining(session: Session, now: Clock) {
  if (session.phase !== 'focusing' && session.phase !== 'break') return session.remaining;
  return Math.max(0, session.remaining - (duration(session, now) ?? 0));
}
export function reconcile(session: Session, now: Clock): Session {
  if (session.phase !== 'focusing' && session.phase !== 'break') return session;
  const elapsed = duration(session, now);
  if (elapsed === undefined) return { ...session, phase: 'interrupted', revision: session.revision + 1 };
  if (elapsed < session.remaining) return session;
  const focus = session.phase === 'focusing';
  const end = session.anchor.wall + session.remaining;
  const spans = [...session.spans, { start: session.anchor.wall, end, kind: focus ? 'focus' as const : 'break' as const }];
  const completed = focus && (session.config.mode !== 'pomodoro' || session.round >= session.config.rounds);
  // Delayed callbacks never credit unattended rounds. Confirmation is required after a phase ends.
  const next: Session = { ...session, phase: completed ? 'completed' : 'awaiting', previous: focus ? 'focusing' : 'break',
    remaining: 0, spans, anchor: now, revision: session.revision + 1 };
  if (!completed && session.config.autoAdvance) {
    const boundary = { ...now, wall: end, mono: session.anchor.mono + session.remaining };
    return reconcile(transition(next, 'next', boundary), now);
  }
  return next;
}
export function transition(session: Session, action: 'pause' | 'resume' | 'next' | 'end', now: Clock): Session {
  const current = reconcile(session, now);
  if (terminal(current)) return current;
  if (action === 'pause' && current.phase !== 'focusing' && current.phase !== 'break') return current;
  if (action === 'resume' && current.phase === 'paused') return { ...current, phase: current.previous ?? 'focusing', anchor: now, revision: current.revision + 1 };
  if (action === 'next' && (current.phase === 'awaiting' || current.phase === 'break')) {
    const afterFocus = current.phase === 'awaiting' && current.previous === 'focusing';
    let next = current;
    if (current.phase === 'break') next = capture(current, now);
    return { ...next, phase: afterFocus ? 'break' : 'focusing',
      round: current.round + (afterFocus ? 0 : 1),
      remaining: (afterFocus ? current.config.breakMinutes : current.config.minutes) * minute,
      anchor: now, revision: current.revision + 1 };
  }
  if (action !== 'pause' && action !== 'end') return current;
  const next = capture(current, now);
  return { ...next, previous: current.phase === 'break' ? 'break' : 'focusing',
    phase: action === 'end' ? 'ended' : 'paused', revision: next.revision + 1 };
}
function capture(session: Session, now: Clock): Session {
  if (session.phase !== 'focusing' && session.phase !== 'break') return session;
  const elapsed = Math.min(duration(session, now) ?? 0, session.remaining);
  return { ...session, remaining: session.remaining - elapsed, anchor: now,
    spans: [...session.spans, { start: session.anchor.wall, end: session.anchor.wall + elapsed,
      kind: session.phase === 'focusing' ? 'focus' : 'break' }] };
}
export function activeMillis(session: Session, now?: Clock) {
  const captured = now ? capture(reconcile(session, now), now) : session;
  return captured.spans.filter(span => span.kind === 'focus').reduce((sum, span) => sum + span.end - span.start, 0);
}
export function recordedSpans(session: Session, now: Clock) {
  return capture(reconcile(session, now), now).spans;
}
export function focusStreak(sessions: Session[], target: number, now = Date.now()) {
  const totals = dateTotals(sessions);
  let streak = 0;
  const day = new Date(now);
  for (let offset = 0; offset <= Object.keys(totals).length; offset++) {
    const key = [day.getFullYear(), day.getMonth() + 1, day.getDate()].join('-');
    const snapshot = sessions.find(session => session.spans.some(span => {
      const date = new Date(span.start);
      return [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-') === key;
    }))?.config.dailyTarget ?? target;
    const hit = (totals[key] ?? 0) >= snapshot * 60000;
    if (!hit && offset > 0) break;
    if (hit) streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}
export function dateTotals(sessions: Session[]) {
  const totals: Record<string, number> = {};
  for (const session of sessions) for (const span of session.spans.filter(span => span.kind === 'focus')) {
    let start = span.start;
    while (start < span.end) {
      const date = new Date(start);
      const key = [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
      const midnight = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1).getTime();
      const end = Math.min(span.end, midnight);
      totals[key] = (totals[key] ?? 0) + end - start;
      start = end;
    }
  }
  return totals;
}
