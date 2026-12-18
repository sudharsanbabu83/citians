export type ProblemKind = 'maxSum' | 'maxAverage' | 'twoSum';

export const templates = {
  maxSum: {
    title: 'Maximum sum of a fixed-size subarray',
    why: 'The problem asks for exactly k consecutive values. Adjacent windows share k − 1 values, so keep their sum, subtract the value that leaves, and add the one that enters.',
    complexity: 'O(n) time · O(1) extra space',
    example: 'Find the maximum sum of any contiguous subarray of size k.\nInput: nums = [6, 2, 4, 7, 3], k = 3',
  },
  maxAverage: {
    title: 'Maximum Average Subarray I',
    why: 'Every candidate has the same size k. The largest sum also gives the largest average, so update the sum as the window slides and divide by k once.',
    complexity: 'O(n) time · O(1) extra space',
    example: 'Maximum Average Subarray I\nFind a contiguous subarray of length k with the maximum average.\nInput: nums = [1, 12, -5, -6, 50, 3], k = 4',
  },
  twoSum: {
    title: 'Two Sum',
    why: 'For a value x, its partner must be target minus x. A hash map remembers earlier values and their original indices. Looking up the partner before inserting x keeps you from using the same element twice.',
    complexity: 'O(n) average time · O(n) extra space',
    example: 'Two Sum\nReturn the original indices of two distinct elements that add up to target.\nInput: nums = [11, 2, 7, 15], target = 9',
  },
} as const;

export function detectProblem(text: string): ProblemKind | undefined {
  const normalized = text.toLowerCase();
  if (/\b(?:two sum\s+(?:ii|iii|iv|2|3|4)|sorted in non-decreasing order|sorted in ascending order|1-indexed|one-indexed|one indexed|distinct subarrays?|without repeating|all (?:pairs|solutions|indices)|at most\s+k|at least\s+k|maximum average subarray\s+ii)\b/.test(normalized)) return;
  const fixedLength = /\b(?:subarray|contiguous|consecutive|fixed.size|sliding window)\b/.test(normalized)
    && /\b(?:(?:size|length)\s+(?:of\s+)?k\b|exactly\s+k\b|k\s+(?:elements|numbers|consecutive)\b|k\s*=)/.test(normalized)
    && !/\bdistinct\b/.test(normalized);
  if (/\bmaximum average subarray i\b/.test(normalized) || (fixedLength && /\b(?:max(?:imum)?|largest|highest)\s+average\b/.test(normalized))) return 'maxAverage';
  if (fixedLength && /\b(?:max(?:imum)?|largest|highest)\s+sum\b/.test(normalized)) return 'maxSum';
  const title = normalized.split(/\r?\n/)[0].trim();
  if (/^(?:1\.\s*)?two sum$/.test(title) ||
    (/\bindices\b/.test(normalized) && /\btwo (?:distinct )?(?:numbers|elements)\b/.test(normalized)
      && /\b(?:add up to|sum to|sum equals)\s+(?:the\s+)?(?:given\s+)?target\b/.test(normalized))) return 'twoSum';
}

export function readExample(text: string, kind: ProblemKind) {
  const array = text.match(/\b(?:nums|arr|array|a)\s*=\s*(\[[^\]\r\n]*\])/i)?.[1]
    ?? text.match(/\binput:\s*\n?\s*(\[\s*-?\d+(?:\s*,\s*-?\d+)*\s*\])/i)?.[1] ?? '';
  const parameter = text.match(kind === 'twoSum' ? /\btarget\s*=\s*(-?\d+)/i : /\bk\s*=\s*(-?\d+)/i)?.[1] ?? '';
  return { array, parameter };
}

type Step = {
  choices?: number[];
  scene?: { title: string; label: string; card: string };
  line: number;
  explanation: string;
  focus?: number;
  window?: [number, number];
  leaving?: number;
  entering?: number;
  sum?: number;
  best?: number;
  bestRange?: [number, number];
  seen?: [number, number][];
  need?: number;
  pair?: [number, number];
  result?: string;
};
export type ProblemTrace = { kind: ProblemKind; values: number[]; parameter: number; code: string[]; steps: Step[] };

function int(text: string) {
  const value = Number(text);
  if (!/^-?\d+$/.test(text) || !Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
    throw new Error('Use whole numbers in the Java int range.');
  }
  return value;
}

export function buildTrace(kind: ProblemKind, arrayText: string, parameterText: string): ProblemTrace {
  const raw = arrayText.trim().replace(/^\[([\s\S]*)\]$/, '$1').trim();
  if (!raw || !parameterText.trim()) throw new Error('Enter an array and a value for the field below it.');
  const values = raw.split(',').map(value => int(value.trim()));
  if (values.length > 40) throw new Error('Use up to 40 values so the trace stays easy to follow.');
  const parameter = int(parameterText.trim());
  if (kind === 'twoSum' && values.length < 2) throw new Error('Enter at least two array values.');
  if (kind !== 'twoSum' && (parameter < 1 || parameter > values.length)) throw new Error('k must be between 1 and the array length.');
  const { code, steps } = kind === 'twoSum' ? twoSum(values, parameter) : slidingWindow(values, parameter, kind === 'maxAverage');
  const story = kind === 'twoSum' ? ticketStory(values, parameter, steps) : scoreStory(values, parameter, kind === 'maxAverage');
  return { kind, values, parameter, code, steps: [...story, ...steps] };
}

function ticketStory(values: number[], target: number, steps: Step[]): Step[] {
  const pair = steps[steps.length - 1].pair;
  const earlier = pair?.[0] ?? 0;
  const later = pair?.[1] ?? 1;
  const value = values[earlier];
  const other = values[later];
  const needed = target - other;
  const note: [number, number][] = [[value, earlier]];
  const choices = [...new Set([needed, other, target, needed + 1, needed - 1])].slice(0, 3).sort((a, b) => a - b);
  return [
    { line: -1, scene: { title: 'The festival ticket desk', label: 'Pairing rule', card: `🎟️   ? + ? = ${target}` },
      explanation: `Imagine these are festival tickets laid out in a row. Each has a number printed on it. Find two different tickets that add up to ${target}, and tell the organizer their positions. We count positions from zero.` },
    { line: -1, focus: earlier, seen: note, scene: { title: 'Leave yourself a note', label: 'Desk notebook', card: `${value} → seat ${earlier}` },
      explanation: `Take the ticket marked ${value} at position ${earlier}. Write down both the number and where it sits. Later, someone can ask for that number and you can point straight to its seat.` },
    { line: -1, focus: later, need: needed, choices,
      scene: { title: 'Your turn at the desk', label: 'New ticket', card: `${other} + ? = ${target}` },
      explanation: `Here comes ticket ${other}. We want a total of ${target}. Which number would you look up in the notebook?` },
    { line: -1, focus: pair ? earlier : later, seen: note, need: needed, pair,
      scene: { title: 'Open the notebook', label: `Look up ticket ${needed}`, card: pair ? `${needed} → seat ${earlier}` : `${needed} → no entry` },
      explanation: `Yes! ${other} plus ${needed} makes ${target}. ${pair ? `Look up ${needed} and the notebook sends us straight to seat ${earlier}. Pair it with seat ${later} and we're done.` : 'That is the number we need, even though the notebook has no entry for it yet. Save this ticket and keep looking.'}` },
    { line: -1, seen: note, scene: { title: 'Meet the Java HashMap', label: 'Number → position', card: 'Look up → remember' },
      explanation: 'In Java, that notebook is a hash map. The ticket number is its key and the seat is its value. Check for a partner before writing down the current ticket. That way each match uses two different seats. Now watch Java start with an empty notebook.' },
  ];
}

function scoreStory(values: number[], k: number, average: boolean): Step[] {
  const sum = values.slice(0, k).reduce((a, b) => a + b, 0);
  const goal = average ? 'highest average score' : 'highest total score';
  const story: Step[] = [
    { line: -1, window: [0, k], sum, scene: { title: 'Pick the festival highlight', label: 'Scoreboard', card: `🎬   ${k} in a row` },
      explanation: `You're editing the campus festival highlights. Each clip earned or lost points. Your reel must contain exactly ${k} consecutive ${k === 1 ? 'clip' : 'clips'}. Which stretch gives the ${goal}?` },
    { line: -1, window: [0, k], sum, best: sum, scene: { title: 'Frame the opening reel', label: 'First take', card: `Total   ${sum}` },
      explanation: `Frame the first ${k} clips. Together they score ${sum}. This is a window. Its edges tell us exactly which scores are on screen. Write down this first total as the score to beat.` },
  ];
  if (k < values.length) {
    const next = sum - values[0] + values[k];
    story.push({ line: -1, window: [1, k + 1], leaving: 0, entering: k, sum: next, best: Math.max(next, sum),
      scene: { title: 'Slide the frame one clip', label: 'Editing desk', card: `${sum} − (${values[0]}) + (${values[k]}) = ${next}` },
      explanation: `Move the frame one place. The clip worth ${values[0]} leaves and the clip worth ${values[k]} enters. ${k > 1 ? 'Everything between them stays in the reel.' : 'With a one-clip reel, this swaps the whole reel.'} The new total is ${next}. Moving one place each time visits every possible reel.` });
  }
  story.push({ line: -1, scene: { title: 'From editing desk to Java', label: 'Two numbers to remember', card: 'sum  ·  best' },
    explanation: `${k === values.length ? 'Here the frame already covers every clip, so there is only one reel to score. ' : ''}Java calls the current total sum. It calls the highest total seen so far best. ${average ? 'Every reel has the same length, so the highest total also has the highest average. Divide best by the length just once at the end.' : 'When a full reel beats the record, replace best. At the end, that record is the answer.'}` });
  return story;
}

function slidingWindow(values: number[], k: number, average: boolean) {
  const code = [
    average ? 'double findMaxAverage(int[] nums, int k) {' : 'long maxWindowSum(int[] nums, int k) {',
    '  long sum = 0;',
    '  for (int i = 0; i < k; i++) {',
    '    sum += nums[i];',
    '  }',
    '  long best = sum;',
    '  for (int right = k; right < nums.length; right++) {',
    '    sum -= nums[right - k];',
    '    sum += nums[right];',
    '    best = Math.max(best, sum);',
    '  }',
    average ? '  return (double) best / k;' : '  return best;',
    '}',
  ];
  const steps: Step[] = [{ line: 1, explanation: 'Back at the editing desk, the frame starts empty. Java gives our scoreboard a name, sum, and sets it to zero.', sum: 0 }];
  let sum = 0;
  for (let i = 0; i < k; i++) {
    sum += values[i];
    steps.push({ line: 3, focus: i, window: [0, i + 1], sum, explanation: `Add ${values[i]} to build the first window. The running sum is ${sum}.` });
  }
  let best = sum;
  let bestRange: [number, number] = [0, k];
  steps.push({ line: 5, window: bestRange, sum, best, bestRange, explanation: `Our first full reel scores ${sum}. Java copies that score into best, so the next reel has a real record to beat.` });
  for (let right = k; right < values.length; right++) {
    const left = right - k;
    sum -= values[left];
    steps.push({ line: 7, focus: left, window: [left + 1, right], leaving: left, sum, best, bestRange,
      explanation: `Right is about to reach position ${right}. Count back ${k} places to position ${left}. That's the clip leaving the frame, so subtract its score, ${values[left]}. The scoreboard now reads ${sum}.` });
    sum += values[right];
    const window: [number, number] = [left + 1, right + 1];
    steps.push({ line: 8, focus: right, window, entering: right, sum, best, bestRange,
      explanation: `Add ${values[right]} on the right. The new window contains ${k} values and totals ${sum}.` });
    const improved = sum > best;
    if (improved) { best = sum; bestRange = window; }
    steps.push({ line: 9, window, sum, best, bestRange, explanation: improved ? `${sum} is bigger. Save this window as the new best.`
      : sum === best ? `This ties the best total of ${best}. Keep the first matching window.` : `Keep the earlier best total of ${best}.` });
  }
  const result = average ? String(best / k) : String(best);
  steps.push({ line: 11, window: bestRange, sum: best, best, bestRange, result,
    explanation: average ? `Divide the best total, ${best}, by ${k}. The maximum average is ${result}.` : `Return ${best}, the largest total of any ${k} consecutive values.` });
  return { code, steps };
}

function twoSum(values: number[], target: number) {
  const code = [
    'int[] twoSum(int[] nums, int target) {',
    '  java.util.Map<Long, Integer> seen = new java.util.HashMap<>();',
    '  for (int i = 0; i < nums.length; i++) {',
    '    long need = (long) target - nums[i];',
    '    if (seen.containsKey(need)) {',
    '      return new int[] { seen.get(need), i };',
    '    }',
    '    seen.putIfAbsent((long) nums[i], i);',
    '  }',
    '  return new int[] { -1, -1 };',
    '}',
  ];
  const seen = new Map<number, number>();
  const steps: Step[] = [{ line: 1, seen: [], explanation: 'Here is our desk notebook in Java. We name it seen. It starts empty because we have yet to visit a ticket.' }];
  for (const [index, value] of values.entries()) {
    const need = target - value;
    steps.push({ line: 3, focus: index, need, seen: [...seen], explanation: `At index ${index}, the value is ${value}. To reach ${target}, look for ${need}.` });
    const previous = seen.get(need);
    steps.push({ line: 4, focus: index, need, seen: [...seen], explanation: previous === undefined
      ? `The notebook has no entry for ${need} yet. Let's save the current ticket for someone who comes later.` : `There's our partner. The notebook points to seat ${previous}, where we saw ${need}.` });
    if (previous !== undefined) {
      const result = `[${previous}, ${index}]`;
      steps.push({ line: 5, pair: [previous, index], seen: [...seen], result, explanation: `Return indices ${previous} and ${index}. Their values add up to ${target}.` });
      return { code, steps };
    }
    const alreadySeen = seen.has(value);
    if (!alreadySeen) seen.set(value, index);
    steps.push({ line: 7, focus: index, seen: [...seen], explanation: alreadySeen
      ? `Keep the earlier index already stored for ${value}.` : `Remember ${value} at index ${index} for a later partner.` });
  }
  steps.push({ line: 9, seen: [...seen], result: '[-1, -1]', explanation: 'No pair in this example matches the target. The trace returns minus one, minus one.' });
  return { code, steps };
}
