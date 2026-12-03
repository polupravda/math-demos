import type { Concept } from '../concepts/registry';
import { int } from '../practice/random';
import type { ExerciseBlock } from '../practice/types';
import { blockProgress, isComplete } from '../progress/mastery';
import type { UserProgress } from '../progress/types';
import { SESSIONS, type Session, type SessionItem } from './plan';

/*
 * Sessions (learning days): the same explainers and levels as the topics, grouped by duration points into days, with a
 * review at the start of each day from the second on (docs/sessions.md; "Sessions" in docs/design-decisions.md).
 * Progress is shared with the topics: a level finished in a session is finished in its topic too. Only the reviews
 * have progress of their own, kept under the name "sessions".
 */

export const SESSIONS_NAME = 'sessions' as const;
export const reviewId = (n: number) => `review-${n}`;

/** A pseudo-concept for the reviews' progress (ExerciseRunner needs a concept); it has no awards. */
export const SESSIONS_CONCEPT: Concept = {
  name: SESSIONS_NAME,
  title: 'Days',
  blurb: '',
  colour: '#8B5CF6',
  skills: [],
  buildsOn: [],
  blocks: SESSIONS.filter((s) => s.review.length).map((s) => ({ id: reviewId(s.n), title: `Day ${s.n}: review` })),
};

/** The topics a session works on, in order (its explainers' and levels' chapters), by registry title. */
export const dayTopics = (s: Session, titleOf: (concept: string) => string) => [...new Set(s.items.map((it) => it.concept))].map(titleOf);

/** One thing in a session's dock: an explainer, a level, or the day's review. */
export type DayItem = SessionItem | { kind: 'review'; concept: typeof SESSIONS_NAME; id: string; points: number };

/** Everything in a session, in the order it's done: the review first, then the plan's explainers and levels. */
export function dayItems(s: Session): DayItem[] {
  const review: DayItem[] = s.review.length ? [{ kind: 'review', concept: SESSIONS_NAME, id: reviewId(s.n), points: 8 }] : [];
  return [...review, ...s.items];
}

export const itemKey = (it: DayItem) => (it.kind === 'review' ? 'review' : `${it.kind === 'explainer' ? 'x' : 'l'}~${it.concept}~${it.id}`);
export const dayHref = (n: number, it?: DayItem) => `#day/${n}${it ? `/${itemKey(it)}` : ''}`;

/** Whether an item is done: an explainer watched, a level or review complete. */
export function itemDone(p: UserProgress, it: DayItem) {
  if (it.kind === 'explainer') return it.id === 'intro' ? !!p.concepts[it.concept]?.played : !!p.concepts[it.concept]?.seen?.includes(it.id);
  return isComplete(blockProgress(p, it.concept, it.id));
}

/** Levels that hold the way on: not logic levels and not stretches (as in the topics). */
const holds = (it: DayItem, logic: (it: DayItem) => boolean) => it.kind === 'review' || (it.kind === 'level' && !logic(it) && it.id !== 'stretch');

/** How far a session has got: its review and levels complete, out of all of them. */
export function dayProgress(p: UserProgress, s: Session) {
  const counted = dayItems(s).filter((it) => it.kind !== 'explainer');
  return { done: counted.filter((it) => itemDone(p, it)).length, total: counted.length };
}

/** A session is done when its review and every level that holds the way on are complete. */
export const dayDone = (p: UserProgress, s: Session, logic: (it: DayItem) => boolean) =>
  dayItems(s).filter((it) => holds(it, logic)).every((it) => itemDone(p, it));

/** Sessions open one after another; in the parent's mode every one is open. */
export const dayOpen = (p: UserProgress, n: number, logic: (it: DayItem) => boolean, all = false) =>
  all || n === 1 || dayDone(p, SESSIONS[n - 2], logic);

/** Inside an open session, an item opens when every item before it that holds the way on is complete. */
export function itemOpen(p: UserProgress, s: Session, index: number, logic: (it: DayItem) => boolean, all = false) {
  if (all) return true;
  return dayItems(s).slice(0, index).filter((it) => holds(it, logic)).every((it) => itemDone(p, it));
}

/**
 * A session's review: five tasks from two levels learnt in earlier sessions, taking turns, each made by that level's
 * own generator (with a random slot, so any of its kinds of task can come up).
 */
export function reviewBlock(s: Session, sources: ExerciseBlock[]): ExerciseBlock {
  return {
    id: reviewId(s.n),
    title: `Review: ${sources.map((b) => b.title).join(' and ')}`,
    goal: `Revise what was learnt in earlier days: ${sources.map((b) => b.title).join(' and ')}.`,
    points: [2, 2, 2, 2, 2],
    thumb: null,
    generate: (i) => sources[i % sources.length].generate(int(0, 4)),
  };
}
