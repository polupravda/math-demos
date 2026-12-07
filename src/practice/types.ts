import type { ComponentType, ReactNode } from 'react';

/** A typed whole-number answer. Hard to guess, so it's the default for most questions. */
export interface NumberAnswer {
  kind: 'number';
  value: number;
  /** For estimates: any answer this close to `value` counts as right. */
  tolerance?: number;
}

/** Pick one of a few options. Always give at least three, so a guess is right at most a third of the time. */
export interface ChoiceAnswer {
  kind: 'choice';
  options: ReactNode[];
  correct: number;
}

/** An answer given with a concept's own control, such as building a number from blocks. */
export interface CustomAnswer<V = unknown> {
  kind: 'custom';
  initial: V;
  /** `onSubmit` checks the answer (Enter in a field); `verdict` is set after checking, to colour the answer. */
  Input: ComponentType<{ value: V; onChange: (v: V) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }>;
  check: (v: V) => boolean;
  /** Whether the learner has given enough of an answer to check it. Defaults to: changed from the initial value. */
  ready?: (v: V) => boolean;
  /** The correct value, shown by "Show me". */
  solution: V;
}

// Each concept's custom answer has its own value type.
export type Answer = NumberAnswer | ChoiceAnswer | CustomAnswer<any>;

export interface Question {
  /**
   * Identifies the question, so a round never repeats one. Put the question's numbers in it and nothing else that's a
   * number (no level index, no constants such as a 10 that every question of the kind has, no random digits): the
   * numbers in the key are the question's example (see `example`).
   */
  key: string;
  /**
   * The numbers the question is about, so two tasks in a row never work on the same example (8 + 5 = 10 + ?, then
   * 8 + 5 = ?). Left out, it's the numbers in `key`. See exampleOf in ExerciseRunner.tsx.
   */
  example?: string;
  /** The question is about the same example as the task before it, on purpose: the second task of a pair (pairs.ts). */
  follows?: boolean;
  /**
   * Short, and mostly pictures: icons and numbers rather than sentences. Left out (null) when the picture to work on is
   * the whole task, as in the interactive levels: the screen shows as little as it can.
   */
  prompt: ReactNode;
  /** The question in words, read aloud, so children who can't read yet can still answer. */
  say: string;
  /**
   * When the question is several sentences that come in many combinations (clues), the sentences one by one: they are
   * recorded one by one and read in order in place of `say`, which is then the same sentences joined, as written.
   */
  speech?: string[];
  /** A picture to answer from, shown above the answer area. */
  visual?: ReactNode;
  answer: Answer;
  /** How to work the answer out, in one or two short sentences. Read aloud by "Show me" (not written on the screen). */
  explanation: string;
}

/** A block of exercises: one level of difficulty. */
export interface ExerciseBlock {
  id: string;
  title: string;
  /** One line about what this block practises (for grown-ups: tooltips and screen readers). */
  goal: string;
  /**
   * How much work each of the five tasks is, in duration points (docs/design-decisions.md, "Duration points"): one
   * point is one plain action on a known kind of task; extra fields, dragging, steps of mental work and a rule to
   * work out add points. Sessions are filled with points (src/sessions/plan.ts).
   */
  points: number[];
  /** A small picture that stands for the block in the dock at the bottom of the screen. */
  thumb: ReactNode;
  /** The last block of a concept: intentionally harder, with questions that try to trip you up. */
  stretch?: boolean;
  /** A logic puzzle level (docs/design-decisions.md, "Logic puzzles"); the same flag as in the registry. */
  logic?: boolean;
  /** Makes question number `i` of a round. Called until it returns a question whose key isn't used yet in the round. */
  generate: (i: number) => Question;
}

/**
 * An explainer animation that comes later in a concept, just before the levels that need it (docs/design-decisions.md,
 * "Explainers before what they explain"). Its address is #learn/NAME/explain-ID; in the dock it stands with the
 * concept's first explainer, left of the levels.
 */
export interface ExtraExplainer {
  id: string;
  /** For grown-ups (tooltips, the parent overview). */
  title: string;
  /** The id of the level it comes before. */
  before: string;
  Playground: ComponentType<{ onPlay: () => void }>;
  /** Every line it says, for the recording script. */
  narration: string[];
  /** Its picture in the dock. */
  thumb: ReactNode;
}

/** What a concept's lazily loaded module provides. */
export interface ConceptModule {
  /** The concept's first screen, filling it: today an explainer animation (see src/kid/Storyboard.tsx). */
  Playground: ComponentType<{ onPlay: () => void }>;
  /** Every line the first screen can say, for the recording script. */
  narration?: string[];
  /** A small picture of the playground, for the dock. */
  playThumb: ReactNode;
  /** In order of difficulty; the last one is the stretch. */
  blocks: ExerciseBlock[];
  /** Explainers that come later, each before the level it prepares. */
  explainers?: ExtraExplainer[];
}
