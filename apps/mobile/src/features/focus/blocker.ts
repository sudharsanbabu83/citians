export type InstalledApp = { id: string; name: string; icon?: string };
export type BlockRule = {
  id: string; name: string; apps: string[]; enabled: boolean; kind: 'now' | 'once' | 'weekly';
  start: number; end: number; minute: number; days: number[]; duration: number;
  elapsedEnd?: number; boot?: number;
};
export type BlockerStatus = {
  enabled: boolean; connected: boolean; exactAlarms: boolean; batteryOptimized: boolean;
  androidSdk: number; manufacturer: string; rules: string; activeIds: string[];
  activeUntil: number; nextBoundary: number; error?: string | null;
};
export const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function parseRules(status: BlockerStatus): BlockRule[] {
  const rules = JSON.parse(status.rules);
  if (!Array.isArray(rules)) throw Error('Could not read your block schedules. Use setup help before trying again.');
  return rules;
}
export function makeRule(input: {
  name: string; apps: string[]; kind: BlockRule['kind']; minutes: string;
  time: string; date: string; days: number[];
}, now = Date.now()): BlockRule {
  const duration = Number(input.minutes);
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) throw Error('Choose a whole number of minutes from 1 to 1440.');
  if (!input.apps.length) throw Error('Choose at least one installed app to block.');
  if (input.apps.length > 100) throw Error('Choose up to 100 apps.');
  const name = input.name.trim() || 'A little room for me';
  if (name.length > 80) throw Error('Keep your block name under 81 characters.');
  let start = now, minute = 0;
  if (input.kind !== 'now') {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)) throw Error('Enter a start time like 19:30 (24-hour clock).');
    const [h, m] = input.time.split(':').map(Number); minute = h * 60 + m;
    if (input.kind === 'weekly' && !input.days.length) throw Error('Choose at least one day.');
    if (input.kind === 'once') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) throw Error('Choose a date in YYYY-MM-DD format.');
      const [y, mo, d] = input.date.split('-').map(Number);
      const candidate = new Date(y, mo - 1, d, h, m);
      if (candidate.getFullYear() !== y || candidate.getMonth() !== mo - 1 || candidate.getDate() !== d || candidate.getHours() !== h || candidate.getMinutes() !== m) throw Error('That local date or time does not exist. Choose another.');
      start = candidate.getTime();
      if (start <= now) throw Error('Choose a future start time.');
    }
  }
  return { id: 'block-' + now + '-' + Math.random().toString(36).slice(2, 10), name, apps: [...new Set(input.apps)],
    enabled: true, kind: input.kind, start, end: start + duration * 60000, minute, days: [...new Set(input.days)].sort(), duration };
}
export function ruleDescription(rule: BlockRule) {
  const end = new Date(rule.end).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  if (rule.kind === 'now') return `Unblocks ${end}`;
  if (rule.kind === 'once') return `${new Date(rule.start).toLocaleString()} → ${end}`;
  const h = Math.floor(rule.minute / 60), m = rule.minute % 60;
  return `${rule.days.map(day => dayLabels[day]).join(', ')} · ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} · ${rule.duration} min`;
}
