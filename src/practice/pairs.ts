import type { Question } from './types';

/**
 * Every task has one action (docs/design-decisions.md, "One action per task"). An interactive level that needs two
 * (change the blocks, then say what came of it) is a round of pairs: task 0 makes a change and task 1 asks about it,
 * on the same numbers; tasks 2 and 3 likewise; task 4 (and the bonus) asks about a change that is already made.
 *
 * `make` picks the numbers for a pair; `act` and `ask` turn them into the two tasks. Task 1 reuses the numbers task 0
 * was made with: rounds are built in order (see ExerciseRunner), so the last numbers made are the ones in the round.
 * Keys of `ask` tasks must differ from those of `act` tasks. An `ask` task on the act's numbers is marked `follows`, so
 * the rule that two tasks in a row work on different numbers (ExerciseRunner) leaves it alone.
 */
export function pairs<S>(make: (i: number) => S, act: (s: S, i: number) => Question, ask: (s: S, i: number) => Question) {
  let last: S | null = null;
  return (i: number): Question => {
    if (i % 2 === 0 && i < 4) { last = make(i); return act(last, i); }
    if (i % 2 === 1 && last !== null) return { ...ask(last, i), follows: true };
    return ask(make(i), i);
  };
}
