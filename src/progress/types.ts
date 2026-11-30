/**
 * A player's saved progress. Stored as JSON in local storage, so keep it plain data.
 * Bump `version` (and handle the old shape in storage.ts) if the shape changes.
 */

/** A block's level, as on Khan Academy: 0 not started, 1 attempted, 2 familiar, 3 proficient, 4 mastered. */
export type Level = 0 | 1 | 2 | 3 | 4;
export const LEVEL_NAMES = ['Not started', 'Attempted', 'Familiar', 'Proficient', 'Mastered'] as const;

export interface BlockProgress {
  level: Level;
  /** Rounds finished. */
  rounds: number;
  /** Best first-try score in a round, out of ROUND_SIZE. */
  best: number;
  /** When the block last became proficient: mastery can only be confirmed MASTERY_DELAY_HOURS later. */
  proficientAt?: string;
  /** When each level was first reached, so points for a level are only ever given once. */
  firstReached: Partial<Record<Level, string>>;
  /** Rounds that ended below familiar before the block was first proficient. */
  struggles: number;
}

export interface ConceptProgress {
  /** Has the player tried the playground? */
  played?: boolean;
  blocks: Record<string, BlockProgress>;
}

export interface UserProgress {
  version: 1;
  /** Points only go up, and only for progress: a level reached for the first time, not for activity. */
  points: number;
  /** Questions answered right on the first try in a row, across all concepts. */
  streak: number;
  bestStreak: number;
  /** Every first try, and the ones that were right. */
  firstTries: number;
  firstTryCorrect: number;
  perfectRounds: number;
  concepts: Record<string, ConceptProgress>;
  /** Award id → when it was earned. */
  awards: Record<string, string>;
}

export const emptyProgress = (): UserProgress => ({
  version: 1, points: 0, streak: 0, bestStreak: 0, firstTries: 0, firstTryCorrect: 0, perfectRounds: 0, concepts: {}, awards: {},
});

export const emptyBlock = (): BlockProgress => ({ level: 0, rounds: 0, best: 0, firstReached: {}, struggles: 0 });
