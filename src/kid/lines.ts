/**
 * Narration is only for what a child needs read to them: the tasks (each question's `say`) and the explanations
 * (each question's `explanation`, and the playground's two regrouping explanations below). Everything that's
 * self-explanatory (praise, progress, summaries, greetings, badges) is shown, not read.
 *
 * Narration is recorded in advance (npm run voice), so every line the app can speak must be listed here or come
 * from an exercise generator; a line without a recording shows an error instead of being read.
 */

/** The form a line is recorded and looked up in: trimmed, single spaces. */
export const normalise = (text: string) => text.replace(/\s+/g, ' ').trim();

/* playground: explanations of regrouping */
export const TEN_ONES_MAKE_A_TEN = 'Ten ones make one ten!';
export const TEN_BREAKS = 'A ten breaks into ten ones, and one goes away.';

/** Every line the interface itself can say, for the recording script. */
export function interfaceLines(): string[] {
  return [TEN_ONES_MAKE_A_TEN, TEN_BREAKS];
}
