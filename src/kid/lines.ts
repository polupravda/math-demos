/**
 * Narration is only for what a child needs read to them: the tasks (each question's `say`), the explanations
 * (each question's `explanation`) and each concept's explainer animation (its module's `narration`). Everything
 * that's self-explanatory (praise, progress, summaries, greetings, badges) is shown, not read.
 *
 * Narration is recorded in advance (npm run voice), so every line the app can speak must be listed here, in a
 * concept's `narration`, or come from an exercise generator; a line without a recording shows an error instead.
 */

/** The form a line is recorded and looked up in: trimmed, single spaces. */
export const normalise = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Every line the interface itself can say (outside the concepts), for the recording script. None at the moment. */
export function interfaceLines(): string[] {
  return [];
}
