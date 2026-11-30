/** Small helpers for making random questions. */

/** A whole number from min to max, both included. */
export const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

export const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Options for a multiple-choice question: the answer plus distinct wrong ones, shuffled. Returns the options and the answer's index. */
export function choices<T>(answer: T, wrong: readonly T[], count = 4): { options: T[]; correct: number } {
  const distinct = [...new Set(wrong.filter((w) => w !== answer))];
  const options = shuffle([answer, ...shuffle(distinct).slice(0, count - 1)]);
  return { options, correct: options.indexOf(answer) };
}
