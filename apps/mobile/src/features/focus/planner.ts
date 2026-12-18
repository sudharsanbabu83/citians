export type Plan = {
  id: string; revision: number; goal: string; hour: number; minute: number; duration: number;
  weekdays: number[]; date?: string; enabled: boolean; skipped: number[];
  automatic?: boolean; packages?: string[];
};
export function occurrences(plan: Plan, after = Date.now(), count = 3) {
  const found: { id: string; start: number; end: number }[] = [];
  if (!plan.enabled) return found;
  for (let offset = 0; offset < 370 && found.length < count; offset++) {
    const day = new Date(after);
    day.setDate(day.getDate() + offset);
    const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`;
    if (plan.date ? date !== plan.date : !plan.weekdays.includes(day.getDay())) continue;
    // Native Date advances nonexistent local times and chooses the earlier repeated instant.
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), plan.hour, plan.minute).getTime();
    if (start <= after || plan.skipped.includes(start)) continue;
    found.push({ id: `${plan.id}:${plan.revision}:${start}`, start, end: start + plan.duration * 60_000 });
  }
  return found;
}
