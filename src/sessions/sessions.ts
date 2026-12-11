import type { Concept } from '../concepts/registry';
import { risingSlot } from '../practice/round';
import type { ExerciseBlock } from '../practice/types';
import { ROUND_SIZE, blockProgress, isComplete } from '../progress/mastery';
import type { UserProgress } from '../progress/types';
import { PLAYER_SESSIONS, SESSIONS, type Session, type SessionItem } from './plan';
import type { UserId } from '../users/users';
import { concepts } from '../concepts/registry';
import { isOpen } from '../progress/unlock';

/*
 * Sessions (learning days): the same explainers and levels as the topics, grouped by duration points into days, with a
 * review at the start of each day from the second on (docs/sessions.md; "Sessions" in docs/design-decisions.md).
 * Progress is shared with the topics: a level finished in a session is finished in its topic too. Only the reviews
 * have progress of their own, kept under the name "sessions".
 */

export const SESSIONS_NAME = 'sessions' as const;
/*
 * Days are addressed by an id: the shared days by their number ("7"), a player's own days by player and number
 * ("hedgehog-2"; "Sets for one player" in docs/design-decisions.md).
 */
export const dayId = (s: Session) => (s.player ? `${s.player}-${s.n}` : String(s.n));
export const ALL_DAYS: Session[] = [...PLAYER_SESSIONS, ...SESSIONS];
export const findDay = (id: string) => ALL_DAYS.find((s) => dayId(s) === id);
/** The days of the same track as a day (the shared days, or one player's), in order. */
export const trackOf = (s: Session) => (s.player ? PLAYER_SESSIONS.filter((x) => x.player === s.player) : SESSIONS);
/** The next day in a day's track, if any. */
export const nextDay = (s: Session): Session | undefined => trackOf(s)[s.n];
/** The days a player sees, in order: their own days first, then the shared days. The parent sees every day. */
export const daysFor = (user: UserId, parent = false) => [...PLAYER_SESSIONS.filter((s) => parent || s.player === user), ...SESSIONS];
/** A day's name for the top bar and titles: "Day 7", or "Hedgehog's day 2". */
export const dayLabel = (s: Session) => (s.player ? `${s.player[0].toUpperCase()}${s.player.slice(1)}’s day ${s.n}` : `Day ${s.n}`);
/** A day's review level id: `review-7` for the shared days (as saved since 2026-12-03), `review-hedgehog-2` for a player's. */
export const reviewId = (s: Session) => `review-${dayId(s)}`;

/** A pseudo-concept for the reviews' progress (ExerciseRunner needs a concept); it has no awards. */
export const SESSIONS_CONCEPT: Concept = {
  name: SESSIONS_NAME,
  title: 'Days',
  blurb: '',
  colour: '#8B5CF6',
  skills: [],
  buildsOn: [],
  blocks: ALL_DAYS.filter((s) => s.review.length).map((s) => ({ id: reviewId(s), title: `${dayLabel(s)}: review` })),
};

/** The topics a session works on, in order (its explainers' and levels' chapters), by registry title. */
export const dayTopics = (s: Session, titleOf: (concept: string) => string) => [...new Set(s.items.map((it) => it.concept))].map(titleOf);

/** One thing in a session's dock: an explainer, a level, or the day's review. */
export type DayItem = SessionItem | { kind: 'review'; concept: typeof SESSIONS_NAME; id: string; points: number };

/** Everything in a session, in the order it's done: the review first, then the plan's explainers and levels. */
export function dayItems(s: Session): DayItem[] {
  const review: DayItem[] = s.review.length ? [{ kind: 'review', concept: SESSIONS_NAME, id: reviewId(s), points: 8 }] : [];
  return [...review, ...s.items];
}

export const itemKey = (it: DayItem) => (it.kind === 'review' ? 'review' : `${it.kind === 'explainer' ? 'x' : 'l'}~${it.concept}~${it.id}`);
export const dayHref = (s: Session, it?: DayItem) => `#day/${dayId(s)}${it ? `/${itemKey(it)}` : ''}`;

/** Whether an item is done: an explainer watched, a level or review complete. */
export function itemDone(p: UserProgress, it: DayItem) {
  if (it.kind === 'explainer') return it.id === 'intro' ? !!p.concepts[it.concept]?.played : !!p.concepts[it.concept]?.seen?.includes(it.id);
  return isComplete(blockProgress(p, it.concept, it.id));
}

/** Levels that hold the way on: not logic levels and not stretches (as in the topics). Reviews never do. */
const holds = (it: DayItem, logic: (it: DayItem) => boolean) => it.kind === 'level' && !logic(it) && it.id !== 'stretch';

/*
 * Days and topics map one to one (2026-12-03): a day is only another way of grouping the topics' levels, so a level is
 * open in a day exactly when it's open in its topic (src/progress/unlock.ts), and done when it's done there. A child
 * who has done whole topics out of the days' order (Number line before Place value) sees that work in the days too.
 */
function levelOpen(p: UserProgress, conceptName: string, id: string) {
  const c = concepts.find((x) => x.name === conceptName);
  const i = c ? c.blocks.findIndex((b) => b.id === id) : -1;
  return !!c && i >= 0 && isOpen(c, p, i);
}
/** The level an explainer leads to: the next level in the day, else its topic's first level. */
function levelAfter(s: Session, index: number): { concept: string; id: string } | null {
  const items = dayItems(s);
  for (let i = index + 1; i < items.length; i++) { const it = items[i]; if (it.kind === 'level') return it; }
  const it = items[index];
  const c = concepts.find((x) => x.name === it.concept);
  return c ? { concept: c.name, id: c.blocks[0].id } : null;
}

/** How far a session has got: its levels complete, out of all of them (the review is extra practice, not counted). */
export function dayProgress(p: UserProgress, s: Session) {
  const counted = dayItems(s).filter((it) => it.kind === 'level');
  return { done: counted.filter((it) => itemDone(p, it)).length, total: counted.length };
}

/** A session is done when every level that holds the way on is complete (the review is extra practice). */
export const dayDone = (p: UserProgress, s: Session, logic: (it: DayItem) => boolean) =>
  dayItems(s).filter((it) => holds(it, logic)).every((it) => itemDone(p, it));

/** A day is open when any of its levels is open in its topic; in the parent's mode every day is open. */
export const dayOpen = (p: UserProgress, s: Session, _logic?: (it: DayItem) => boolean, all = false) =>
  all || s.n === 1 || s.items.some((it) => it.kind === 'level' && levelOpen(p, it.concept, it.id));

/** An item is open as in its topic: a level when its topic opens it, an explainer with the level it leads to, the review with the day. */
export function itemOpen(p: UserProgress, s: Session, index: number, _logic?: (it: DayItem) => boolean, all = false) {
  if (all) return true;
  const it = dayItems(s)[index];
  if (it.kind === 'review') return dayOpen(p, s);
  if (it.kind === 'level') return levelOpen(p, it.concept, it.id);
  const next = levelAfter(s, index);
  return !!next && levelOpen(p, next.concept, next.id);
}

/**
 * A session's review: five tasks from two levels learnt in earlier sessions, taking turns, each made by that level's
 * own generator. Easy to hard within a session: each level's tasks come in rising slot order (`risingSlot`), so a
 * number crossword with renamed clues is never followed by one with plain tens-and-ones clues.
 */
export function reviewBlock(s: Session, sources: ExerciseBlock[]): ExerciseBlock {
  const n = sources.length;
  return {
    id: reviewId(s),
    title: `Review: ${sources.map((b) => b.title).join(' and ')}`,
    goal: `Revise what was learnt in earlier days: ${sources.map((b) => b.title).join(' and ')}.`,
    points: [2, 2, 2, 2, 2],
    thumb: null,
    generate: (i) => {
      const k = i % n, j = Math.floor(i / n), m = Math.ceil((ROUND_SIZE - k) / n);
      return sources[k].generate(risingSlot(j, m));
    },
  };
}
