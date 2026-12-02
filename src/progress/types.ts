/**
 * A player's saved progress. Stored as JSON in local storage, so keep it plain data.
 * Bump `version` (and handle the old shape in storage.ts) if the shape changes.
 */

/**
 * One level (block of exercises). A level has ROUND_SIZE tasks, one per slot; each slot is its own kind of task
 * (generate(i) makes the task for slot i). A slot is solved when a task for it is answered right on the first try.
 * A level is complete when every slot is solved; missed slots can be retaken with fresh numbers until they are.
 */
export interface BlockProgress {
  /** Slots solved right on the first try, in any round, while the level wasn't complete yet. */
  solved: number[];
  /** Rounds finished (first goes and retakes). */
  rounds: number;
  /** When every slot was first solved. The level's badge is earned then. */
  completedAt?: string;
  /** When the level was checked again, at least REVIEW_DELAY_HOURS later, with every slot solved again. */
  masteredAt?: string;
}

export interface ConceptProgress {
  /** Has the player watched the explainer? */
  played?: boolean;
  /** The later explainers (ExtraExplainer ids) the player has started watching. */
  seen?: string[];
  blocks: Record<string, BlockProgress>;
}

export interface UserProgress {
  version: 2;
  concepts: Record<string, ConceptProgress>;
  /** Award id → when it was earned. */
  awards: Record<string, string>;
}

export const emptyProgress = (): UserProgress => ({ version: 2, concepts: {}, awards: {} });

export const emptyBlock = (): BlockProgress => ({ solved: [], rounds: 0 });

/** What a level shows: on the dock, on the awards page and at the end of a round. */
export type LevelState = 'locked' | 'open' | 'started' | 'complete' | 'mastered';
