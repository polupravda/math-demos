/**
 * How answers and rounds change a player's progress. Modelled on Khan Academy's mastery system,
 * which is designed so that guessing or clicking through can't earn a level:
 *
 * - Only the FIRST try at a question counts. Trying again is allowed and encouraged, but the question stays missed.
 *   Help ("Show me how") is only offered after a first try, so it can't be used to get a free right answer.
 * - A round is ROUND_SIZE questions, fresh ones each time. The level comes from the first-try score:
 *     all right                      → Proficient (and, if already proficient for a while, Mastered)
 *     one miss                       → a bonus question: right redeems the miss (counts as all right), wrong or skipped → Familiar
 *     70–99% (4 of 5)                → Familiar
 *     less                           → Attempted
 * - Levels can go down: a proficient block that gets a non-perfect round drops to Familiar, a mastered one
 *   drops to Proficient (4 of 5) or Familiar (less). So passing once by luck doesn't stick.
 * - Mastered means proving it again later: a perfect round at least MASTERY_DELAY_HOURS after becoming proficient.
 * - Points are only given the first time a block reaches a level; repeating things earns nothing.
 *
 * With typed answers a guess almost never works; with three or four options, a perfect round of five by
 * guessing has odds of about 1 in 250 to 1 in 1000, and it still has to be repeated later to stay up.
 */
import { emptyBlock, type BlockProgress, type Level, type UserProgress } from './types';

export const ROUND_SIZE = 5;
export const MASTERY_DELAY_HOURS = 12;
/** Points for reaching a level for the first time, per block. Stretch blocks pay double. */
export const LEVEL_POINTS: Record<Level, number> = { 0: 0, 1: 0, 2: 5, 3: 10, 4: 15 };

export const isStretchId = (id: string) => id === 'stretch';

/** Updates streak and accuracy after a first try. Later tries don't call this. */
export function recordFirstTry(p: UserProgress, correct: boolean): UserProgress {
  const streak = correct ? p.streak + 1 : 0;
  return {
    ...p,
    firstTries: p.firstTries + 1,
    firstTryCorrect: p.firstTryCorrect + (correct ? 1 : 0),
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
  };
}

export const markPlayed = (p: UserProgress, concept: string): UserProgress =>
  p.concepts[concept]?.played
    ? p
    : { ...p, concepts: { ...p.concepts, [concept]: { ...(p.concepts[concept] ?? { blocks: {} }), played: true } } };

export const blockProgress = (p: UserProgress, concept: string, block: string): BlockProgress =>
  p.concepts[concept]?.blocks[block] ?? emptyBlock();

/** Whether a perfect round now would make the block mastered. */
export function canMaster(b: BlockProgress, now = new Date()) {
  return b.level === 3 && !!b.proficientAt && now.getTime() - new Date(b.proficientAt).getTime() >= MASTERY_DELAY_HOURS * 3600_000;
}

/** When a proficient block's mastery check opens, or null if it's open (or not proficient). */
export function masteryOpensAt(b: BlockProgress, now = new Date()): Date | null {
  if (b.level !== 3 || !b.proficientAt) return null;
  const at = new Date(new Date(b.proficientAt).getTime() + MASTERY_DELAY_HOURS * 3600_000);
  return at > now ? at : null;
}

export interface RoundOutcome {
  progress: UserProgress;
  from: Level;
  to: Level;
  points: number;
  perfect: boolean;
}

/**
 * Applies a finished round. `score` is first-try correct answers out of ROUND_SIZE;
 * `bonusRedeemed` is true when a round with one miss had its bonus question answered right first time.
 */
export function finishRound(p: UserProgress, concept: string, block: string, score: number, bonusRedeemed: boolean, now = new Date()): RoundOutcome {
  const b = blockProgress(p, concept, block);
  const perfect = score === ROUND_SIZE || (score === ROUND_SIZE - 1 && bonusRedeemed);
  const ratio = score / ROUND_SIZE;
  const from = b.level;
  let to: Level;
  if (perfect) to = canMaster(b, now) ? 4 : from === 4 ? 4 : 3;
  else if (ratio >= 0.7) to = from === 4 ? 3 : 2;
  else to = from >= 3 ? 2 : 1; // a proficient or mastered block drops to familiar; anything else is attempted

  const stamp = now.toISOString();
  const firstReached = { ...b.firstReached };
  let points = 0;
  for (let l = 2; l <= to; l++) {
    if (!firstReached[l as Level]) {
      firstReached[l as Level] = stamp;
      points += LEVEL_POINTS[l as Level] * (isStretchId(block) ? 2 : 1);
    }
  }
  const next: BlockProgress = {
    ...b,
    level: to,
    rounds: b.rounds + 1,
    best: Math.max(b.best, score),
    proficientAt: to === 3 && from !== 3 ? stamp : to < 3 ? undefined : b.proficientAt,
    firstReached,
    struggles: b.struggles + (to <= 1 && !b.firstReached[3] ? 1 : 0),
  };
  const c = p.concepts[concept] ?? { blocks: {} };
  return {
    progress: {
      ...p,
      points: p.points + points,
      perfectRounds: p.perfectRounds + (score === ROUND_SIZE ? 1 : 0),
      concepts: { ...p.concepts, [concept]: { ...c, blocks: { ...c.blocks, [block]: next } } },
    },
    from,
    to,
    points,
    perfect,
  };
}
