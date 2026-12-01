/**
 * The awards (docs/design-decisions.md §8). This is study material, so there are only two kinds, and each one
 * stands for something the child has learned:
 *
 * - a **level badge** for every level, earned when the level is complete (every task solved right first time,
 *   retakes included). It looks like the level's picture in the dock, framed in the topic's colour. When the level
 *   is checked again later and solved again, the same badge turns gold (mastered); that is not a separate award.
 * - a **topic medal** for every topic (concept), earned when all of its levels before the stretch are complete.
 *   It shows the topic's cover picture, as on its card on the Concepts page.
 *
 * Awards are only worked out when a round ends, never in the middle of one.
 */
import { concepts, type Concept } from '../concepts/registry';
import { blockProgress, isComplete } from '../progress/mastery';
import type { UserProgress } from '../progress/types';

export interface Award {
  id: string;
  kind: 'level' | 'topic';
  concept: Concept;
  /** The level, for a level badge. */
  block?: string;
  title: string;
  /** How to earn it, for the awards page. */
  how: string;
  earned: (p: UserProgress) => boolean;
}

export const levelAwardId = (concept: string, block: string) => `${concept}/${block}`;
export const topicAwardId = (concept: string) => concept;

const regular = (c: Concept) => c.blocks.filter((b) => !b.stretch);
/** Levels complete in a topic, and how many count towards its medal. */
export function topicProgress(c: Concept, p: UserProgress) {
  const levels = regular(c);
  return { done: levels.filter((b) => isComplete(blockProgress(p, c.name, b.id))).length, total: levels.length };
}

function topicAwards(c: Concept): Award[] {
  return [
    ...c.blocks.map((b): Award => ({
      id: levelAwardId(c.name, b.id), kind: 'level', concept: c, block: b.id, title: b.title,
      how: `Solve every task in “${b.title}”. You can retake the ones you missed.`,
      earned: (p) => isComplete(blockProgress(p, c.name, b.id)),
    })),
    {
      id: topicAwardId(c.name), kind: 'topic', concept: c, title: c.title,
      how: `Complete every ${c.title} level before the stretch.`,
      earned: (p) => { const t = topicProgress(c, p); return t.done === t.total; },
    },
  ];
}

export const AWARDS: Award[] = concepts.filter((c) => c.load).flatMap(topicAwards);
export const awardById = (id: string) => AWARDS.find((a) => a.id === id);

/** Awards that are true now but weren't earned before, in list order. */
export const newAwards = (p: UserProgress) => AWARDS.filter((a) => !p.awards[a.id] && a.earned(p));

/** Records every award that's true now without celebrating it (after loading or converting saved progress). */
export function settleAwards(p: UserProgress): UserProgress {
  const missing = newAwards(p);
  if (!missing.length) return p;
  const at = new Date().toISOString();
  return { ...p, awards: { ...p.awards, ...Object.fromEntries(missing.map((a) => [a.id, at])) } };
}
