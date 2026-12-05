import type { Concept } from '../concepts/registry';
import { blockProgress, isComplete } from './mastery';
import type { UserProgress } from './types';

/**
 * Whether a level can be started. Levels open one after another: a level opens when the level before it is complete
 * (every task solved), or when it or a later level has been played (so new levels don't lock old ones). Logic levels (see "Logic puzzles" in docs/design-decisions.md) never hold the way forward:
 * the level after one opens with the logic level itself, when the ordinary level before them is complete. In the
 * parent's mode (`all`) every level is open, for review.
 */
export function isOpen(concept: Concept, p: UserProgress, index: number, all = false) {
  if (all) return true;
  // Levels added to a chapter later (2026-12-04) mustn't lock what a child has already reached: a level is open when
  // it, or any level after it, has been played.
  const blocks = p.concepts[concept.name]?.blocks ?? {};
  if (concept.blocks.slice(index).some((b) => (blocks[b.id]?.rounds ?? 0) > 0 || (blocks[b.id]?.solved.length ?? 0) > 0)) return true;
  for (let j = index - 1; j >= 0; j--) {
    if (!concept.blocks[j].logic) return isComplete(blockProgress(p, concept.name, concept.blocks[j].id));
  }
  return true;
}
