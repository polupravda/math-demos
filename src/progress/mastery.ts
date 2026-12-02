/**
 * How tasks and rounds change a player's progress (docs/design-decisions.md §6). This is study material, not a game:
 *
 * - A level has ROUND_SIZE tasks, one per slot. A slot is solved when its task is answered right on the FIRST try.
 *   Trying again is allowed and encouraged ("Try again", "Show me"), but then the slot stays unsolved for now.
 * - At the end of a round the child sees which tasks were solved and which weren't, and can retake the ones that
 *   weren't. A retake is a fresh task of the same kind (new numbers), so the answer can't just be remembered.
 * - The level is complete when every slot is solved. That is the only moment a badge is earned: never in the
 *   middle of a round, and never for anything but finishing a level (or a whole topic).
 * - A complete level can be checked again after REVIEW_DELAY_HOURS (spaced practice, like Khan Academy's mastery
 *   challenges). When every task is solved again, retakes included, the level is mastered and its badge turns gold.
 *   Practising a complete level never takes anything away.
 *
 * With typed answers a guess almost never works; multiple choice always has at least three options.
 */
import { emptyBlock, type BlockProgress, type LevelState, type UserProgress } from './types';

export const ROUND_SIZE = 5;
export const REVIEW_DELAY_HOURS = 12;

const SLOTS = Array.from({ length: ROUND_SIZE }, (_, i) => i);

export const markPlayed = (p: UserProgress, concept: string): UserProgress =>
  p.concepts[concept]?.played
    ? p
    : { ...p, concepts: { ...p.concepts, [concept]: { ...(p.concepts[concept] ?? { blocks: {} }), played: true } } };

/** Records that a later explainer of a concept has been watched (started). */
export const markSeen = (p: UserProgress, concept: string, id: string): UserProgress => {
  const c = p.concepts[concept] ?? { blocks: {} };
  if (c.seen?.includes(id)) return p;
  return { ...p, concepts: { ...p.concepts, [concept]: { ...c, seen: [...(c.seen ?? []), id] } } };
};

export const blockProgress = (p: UserProgress, concept: string, block: string): BlockProgress =>
  p.concepts[concept]?.blocks[block] ?? emptyBlock();

export const isComplete = (b: BlockProgress) => !!b.completedAt;

/** The slots still to solve before the level is complete. */
export const unsolved = (b: BlockProgress) => SLOTS.filter((i) => !b.solved.includes(i));

/** When a complete level can be checked again, or null if it can now (or isn't complete, or is mastered). */
export function reviewOpensAt(b: BlockProgress, now = new Date()): Date | null {
  if (!b.completedAt || b.masteredAt) return null;
  const at = new Date(new Date(b.completedAt).getTime() + REVIEW_DELAY_HOURS * 3600_000);
  return at > now ? at : null;
}
/** Whether a round now is the check that can make the level mastered. */
export const canReview = (b: BlockProgress, now = new Date()) => !!b.completedAt && !b.masteredAt && !reviewOpensAt(b, now);

export function levelState(b: BlockProgress, open: boolean): LevelState {
  if (b.masteredAt) return 'mastered';
  if (b.completedAt) return 'complete';
  if (!open) return 'locked';
  return b.solved.length ? 'started' : 'open';
}

function withBlock(p: UserProgress, concept: string, block: string, next: BlockProgress): UserProgress {
  const c = p.concepts[concept] ?? { blocks: {} };
  return { ...p, concepts: { ...p.concepts, [concept]: { ...c, blocks: { ...c.blocks, [block]: next } } } };
}

/**
 * Records a first try at a task. On a level that isn't complete, a right answer solves its slot straight away, so
 * leaving in the middle of a round keeps what was done. (Nothing is awarded here: see finishRound.)
 */
export function recordTask(p: UserProgress, concept: string, block: string, slot: number, right: boolean): UserProgress {
  const b = blockProgress(p, concept, block);
  if (!right || b.completedAt || b.solved.includes(slot)) return p;
  return withBlock(p, concept, block, { ...b, solved: [...b.solved, slot].sort() });
}

export interface RoundOutcome {
  progress: UserProgress;
  /** The level became complete in this round. */
  completed: boolean;
  /** The level became mastered in this round. */
  mastered: boolean;
}

/**
 * Applies a finished round. `checked` is the slots solved so far in this sitting, retakes included; it only matters
 * for a check of a complete level, which needs every slot solved again.
 */
export function finishRound(p: UserProgress, concept: string, block: string, checked: number[], now = new Date()): RoundOutcome {
  const b = blockProgress(p, concept, block);
  const stamp = now.toISOString();
  const completed = !b.completedAt && b.solved.length === ROUND_SIZE;
  const mastered = canReview(b, now) && SLOTS.every((i) => checked.includes(i));
  const next: BlockProgress = {
    ...b,
    rounds: b.rounds + 1,
    completedAt: completed ? stamp : b.completedAt,
    masteredAt: mastered ? stamp : b.masteredAt,
  };
  return { progress: withBlock(p, concept, block, next), completed, mastered };
}
