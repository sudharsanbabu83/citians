const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(name) {
  const exports = {};
  const source = fs.readFileSync('apps/mobile/src/features/focus/' + name + '.ts', 'utf8');
  new Function('exports', ts.transpile(source, { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }))(exports);
  return exports;
}
const { start, transition, reconcile, remaining, activeMillis, dateTotals } = load('engine');
const { occurrences } = load('planner');
const min = 60_000, base = new Date(2026, 4, 4, 19).getTime();
const clock = minutes => ({ wall: base + minutes * min, mono: minutes * min, boot: '1' });
const config = { goal: 'DBMS', mode: 'countdown', minutes: 45, rounds: 4, breakMinutes: 5, autoAdvance: false, intensity: 'light', packages: [] };
let session = start('student', 'one', config, clock(0));
session = transition(session, 'pause', clock(10));
session = transition(session, 'resume', clock(15));
assert.equal(remaining(session, clock(30)), 20 * min);
session = reconcile(session, clock(50));
assert.equal(session.phase, 'completed');
assert.equal(activeMillis(session), 45 * min);
assert.deepEqual(transition(session, 'end', clock(55)), session);
let pomodoro = start('student', 'two', { ...config, mode: 'pomodoro', minutes: 25 }, clock(0));
let at = 0;
for (let round = 1; round <= 4; round++) {
  at += 25; pomodoro = reconcile(pomodoro, clock(at));
  if (round < 4) {
    pomodoro = transition(pomodoro, 'next', clock(at));
    at += 5; pomodoro = reconcile(pomodoro, clock(at));
    pomodoro = transition(pomodoro, 'next', clock(at));
  }
}
assert.equal(pomodoro.phase, 'completed');
assert.equal(activeMillis(pomodoro), 100 * min);
const automatic = reconcile(start('student', 'auto', { ...config, mode: 'pomodoro', minutes: 25, autoAdvance: true }, clock(0)), clock(115));
assert.equal(automatic.phase, 'completed');
assert.equal(activeMillis(automatic), 100 * min);
const late = reconcile(start('student', 'three', { ...config, mode: 'pomodoro', minutes: 25 }, clock(0)), clock(180));
assert.equal(late.phase, 'awaiting'); assert.equal(activeMillis(late), 25 * min);
const changed = reconcile(start('student', 'four', config, clock(0)), { ...clock(10), boot: '2' });
assert.equal(changed.phase, 'interrupted'); assert.equal(activeMillis(changed), 0);
assert.throws(() => start('s', 'bad', { ...config, minutes: -1 }, clock(0)));
const overnight = { ...session, spans: [{ kind: 'focus', start: new Date(2026, 4, 4, 23, 30).getTime(), end: new Date(2026, 4, 5, 0, 30).getTime() }] };
assert.deepEqual(Object.values(dateTotals([overnight])), [30 * min, 30 * min]);
process.env.TZ = 'America/New_York';
const plan = { id: 'a', revision: 1, goal: 'DSA', hour: 2, minute: 30, duration: 60, weekdays: [0], enabled: true, skipped: [] };
const gap = occurrences(plan, new Date(2026, 2, 8).getTime(), 1)[0];
assert.equal(new Date(gap.start).getHours(), 3);
const repeat = occurrences({ ...plan, hour: 1 }, new Date(2026, 10, 1).getTime(), 1)[0];
assert.equal(new Date(repeat.start).getTimezoneOffset(), 240);
const next = occurrences({ ...plan, skipped: [gap.start] }, new Date(2026, 2, 8).getTime(), 1)[0];
assert(next.start > gap.start);
console.log('Focus engine passed pause/resume, phase accounting, duplicate end, recovery, overnight, DST gap/repeat and occurrence skip checks.');
