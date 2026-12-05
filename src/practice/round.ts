import { ROUND_SIZE } from '../progress/mastery';
import type { ExerciseBlock, Question } from './types';

const ALL_SLOTS = Array.from({ length: ROUND_SIZE }, (_, i) => i);

/**
 * Easy to hard within a session (2026-12-04): a level's slots go from easy to hard, so a round that takes several tasks
 * from one level elsewhere (a day's review) takes them in rising slot order. Otherwise a session can show a hard task
 * and then one that looks the same, only easier. `risingSlot(j, m)` is the slot for the j-th of m tasks taken from one
 * level in one round: random within a band, the bands in rising order, so the slots never go down (m = 2: 0–1, then
 * 2–4; m = 3: 0, then 1–2, then 3–4).
 */
export function risingSlot(j: number, m: number): number {
  const lo = Math.floor((j * ROUND_SIZE) / m);
  const hi = Math.max(lo, Math.floor(((j + 1) * ROUND_SIZE) / m) - 1);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

/** The numbers a task works on: its `example`, or else the numbers in its key, in order of size. */
export const exampleOf = (q: Question) => q.example ?? (q.key.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join(',');

/**
 * Fresh tasks for the given slots. The whole round is made in order (slot 0 to 4) and only the slots asked for are
 * kept, so paired tasks (src/practice/pairs.ts) still get matching numbers; tasks already seen in this sitting are
 * skipped, so a retake never repeats one.
 *
 * Examples don't repeat (2026-12-01): a task never works on the same numbers as the task before it, and where it can,
 * not on the numbers of any task earlier in the round, so a retake of a few tasks doesn't repeat either. `before` is
 * the example of the task shown last (the end of the previous round). The second task of a pair is about the first
 * one's numbers on purpose (`follows`), so it's left alone. A generator is only ever asked again, never rolled back:
 * pairs remember the numbers of the last task made.
 */
export function makeTasks(block: ExerciseBlock, slots: number[], seen: Set<string>, before: string | null): { slot: number; q: Question }[] {
  const examples: string[] = [];
  let prev = before;
  const all = ALL_SLOTS.map((i) => {
    let q = block.generate(i);
    for (let tries = 1; tries < 80; tries++) {
      const e = exampleOf(q);
      const fresh = !seen.has(q.key);
      const notPrev = q.follows || e === '' || e !== prev;
      const unique = q.follows || e === '' || !examples.includes(e);
      if (fresh && notPrev && (unique || tries >= 40)) break;
      if (notPrev && tries >= 60) break;
      q = block.generate(i);
    }
    const e = exampleOf(q);
    if (!q.follows) examples.push(e);
    prev = e;
    return q;
  });
  return slots.map((slot) => { seen.add(all[slot].key); return { slot, q: all[slot] }; });
}
