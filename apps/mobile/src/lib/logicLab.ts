import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { db } from '@/src/config/firebase';

export type LogicChallenge = {
  id: string;
  kind: 'PAIR' | 'BUG' | 'EDGE' | 'PICK';
  label: string;
  title: string;
  prompt: string;
  insight: string;
  followUp: string;
  accent: string;
  difficulty: 'WARM_UP' | 'CORE' | 'STRETCH';
  options: string[];
  correctIndices: number[];
  target?: number;
  codeLines?: string[];
  audience: { departments: string[]; years: string[] };
};

export const LOGIC_CHALLENGES_COLLECTION = 'logicChallenges';

// Small offline examples remain in the bundle; new published challenges live in Firestore.
export const logicChallenges: LogicChallenge[] = [
  {
    id: 'pair-sum', kind: 'PAIR', label: 'TAP THE PAIR', title: 'Which two make 9?',
    prompt: 'Pick two tiles. You only get one pair at a time.',
    insight: '2 + 7 = 9. Ask what number is missing: for 2, look for 9 − 2 = 7.',
    followUp: 'If the target changes to 13, which pair would you try?', accent: '#315BFF', difficulty: 'WARM_UP',
    options: ['2', '7', '11', '15'], correctIndices: [0, 1], target: 9, audience: { departments: [], years: [] },
  },
  {
    id: 'anagram-bug', kind: 'BUG', label: 'CATCH THE BUG', title: 'These words fooled the code.',
    prompt: 'The code says “aab” and “abb” match. Tap the line that loses important information.',
    insight: 'A Set remembers whether a letter exists, but forgets how many times it appears.',
    followUp: 'Try counting each letter instead of only recording its presence.', accent: '#A254E2', difficulty: 'WARM_UP',
    options: [], codeLines: ['const seen = new Set(first);', 'for (const ch of second) {', '  if (!seen.has(ch)) return false;', '}', 'return true;'],
    correctIndices: [0], audience: { departments: [], years: [] },
  },
  {
    id: 'bracket-edge', kind: 'EDGE', label: 'FIND THE EDGE CASE', title: 'Same count. Wrong order.',
    prompt: 'A solution only counts opening and closing brackets. Which input breaks that idea?',
    insight: '“)(” closes before anything opens. Order matters as much as the final count.',
    followUp: 'When scanning left to right, the balance must never become negative.', accent: '#008F7A', difficulty: 'WARM_UP',
    options: ['()', '(())', ')(', '()()'], correctIndices: [2], audience: { departments: [], years: [] },
  },
  {
    id: 'duplicate-pair', kind: 'PAIR', label: 'TAP THE PAIR', title: 'Can a number pair with itself?',
    prompt: 'Find two different positions that add up to 6. The values may be the same.',
    insight: 'The two 3s live at different positions, so they form a valid pair. A map of value to only one position can hide this detail.',
    followUp: 'What changes if the list has only one 3?', accent: '#315BFF', difficulty: 'CORE',
    options: ['3', '3', '6', '8'], correctIndices: [0, 1], target: 6, audience: { departments: [], years: [] },
  },
  {
    id: 'window-bug', kind: 'BUG', label: 'CATCH THE BUG', title: 'The window never shrinks.',
    prompt: 'This finds the shortest subarray with sum at least target, but fails when the window can shrink twice. Which line should repeat?',
    insight: 'The if condition shrinks at most once per step. A while loop keeps shrinking while the window still qualifies, which can reveal a shorter answer.',
    followUp: 'Would this sliding window still work if negative numbers were allowed?', accent: '#A254E2', difficulty: 'STRETCH',
    options: [], codeLines: ['for (const right of nums) {', '  sum += right;', '  if (sum >= target) {', '    best = Math.min(best, width);', '    sum -= nums[left++];', '  }', '}'],
    correctIndices: [2], audience: { departments: [], years: [] },
  },
];

const clean = (value: unknown) => typeof value === 'string' ? value.trim() : '';
const cleanList = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').map((item) => item.trim()).filter(Boolean) : [];
const cleanCodeLines = (value: unknown) => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string').map((item) => item.trimEnd()).filter((item) => item.trim().length > 0) : [];
const cleanIndices = (value: unknown) => Array.isArray(value) ? value.filter((item): item is number => Number.isInteger(item) && item >= 0) : [];

export function parseLogicChallenge(id: string, raw: Record<string, unknown>): LogicChallenge | null {
  const kind = raw.kind;
  if (kind !== 'PAIR' && kind !== 'BUG' && kind !== 'EDGE' && kind !== 'PICK') return null;
  const options = cleanList(raw.options);
  const codeLines = cleanCodeLines(raw.codeLines);
  const correctIndices = cleanIndices(raw.correctIndices);
  const items = kind === 'BUG' ? codeLines : options;
  if (!clean(raw.title) || !clean(raw.prompt) || !clean(raw.insight) || items.length < 2 || items.length > 8 || correctIndices.some((i) => i >= items.length)) return null;
  if (kind !== 'PAIR' && correctIndices.length !== 1) return null;
  if (kind === 'PAIR' && (correctIndices.length !== 2 || correctIndices[0] === correctIndices[1] || options.some((option) => !Number.isFinite(Number(option))) || typeof raw.target !== 'number' || !Number.isFinite(raw.target) || Number(options[correctIndices[0]!]) + Number(options[correctIndices[1]!]) !== raw.target)) return null;
  const audience = raw.audience && typeof raw.audience === 'object' ? raw.audience as Record<string, unknown> : {};
  return {
    id, kind, label: clean(raw.label) || (kind === 'PICK' ? 'MAKE THE CALL' : kind === 'BUG' ? 'CATCH THE BUG' : kind === 'PAIR' ? 'TAP THE PAIR' : 'FIND THE EDGE CASE'),
    title: clean(raw.title), prompt: clean(raw.prompt), insight: clean(raw.insight), followUp: clean(raw.followUp),
    accent: /^#[0-9a-fA-F]{6}$/.test(clean(raw.accent)) ? clean(raw.accent) : '#315BFF',
    difficulty: raw.difficulty === 'CORE' || raw.difficulty === 'STRETCH' ? raw.difficulty : 'WARM_UP',
    options, correctIndices, codeLines, target: kind === 'PAIR' ? raw.target as number : undefined,
    audience: { departments: cleanList(audience.departments), years: cleanList(audience.years) },
  };
}

const normalizeDepartment = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();

export function buildAudienceKeys(departments: string[], years: string[]): string[] {
  const depts = [...new Set(departments.map(normalizeDepartment).filter(Boolean))];
  const selectedYears = [...new Set(years.map((year) => year.trim()).filter(Boolean))];
  if (!depts.length && !selectedYears.length) return ['all'];
  if (!depts.length) return selectedYears.map((year) => `year:${year}`);
  if (!selectedYears.length) return depts.map((dept) => `department:${dept}`);
  return depts.flatMap((dept) => selectedYears.map((year) => `year:${year}|department:${dept}`));
}

function matchesAudience(challenge: LogicChallenge, department: string, year: string) {
  const normalizedDepartment = normalizeDepartment(department);
  return (!challenge.audience.departments.length || challenge.audience.departments.some((item) => normalizeDepartment(item) === normalizedDepartment))
    && (!challenge.audience.years.length || challenge.audience.years.includes(year.trim()));
}

function score(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  return hash >>> 0;
}

export async function loadLogicChallenges(userId: string | undefined, department: string, year: string): Promise<LogicChallenge[]> {
  if (!userId) return logicChallenges;
  const keys = ['all', ...(year ? [`year:${year.trim()}`] : []), ...(department ? [`department:${normalizeDepartment(department)}`] : []), ...(year && department ? [`year:${year.trim()}|department:${normalizeDepartment(department)}`] : [])];
  const snapshot = await getDocs(query(collection(db, LOGIC_CHALLENGES_COLLECTION), where('status', '==', 'PUBLISHED'), where('audienceKeys', 'array-contains-any', keys), orderBy('updatedAt', 'desc'), limit(100)));
  const assigned = snapshot.docs.map((doc) => parseLogicChallenge(doc.id, doc.data()))
    .filter((item): item is LogicChallenge => item !== null)
    .filter((item) => matchesAudience(item, department, year));
  if (!assigned.length) return [];
  const today = new Date();
  const day = `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  return assigned.sort((a, b) => score(`${userId}:${day}:${a.id}`) - score(`${userId}:${day}:${b.id}`)).slice(0, 5);
}

export const logicProgressKey = (userId?: string) => `citians.logic-lab.examples.v1.${userId ?? 'guest'}`;

export function parseLogicProgress(value: string | null): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string' && id.length < 120) : [];
  } catch { return []; }
}
