import { useEffect, useMemo, useState } from 'react';
import { narrate, prepare, sfx, stopVoice } from './sound';

/*
 * A storyboard: an explainer animation told as a list of steps (see docs/design-decisions.md, "Explainer animations").
 *
 * Each step has a line that's read aloud, a caption (the same idea, in a few words and numerals) and a change to the
 * scene. The scene is plain data; the page draws it, and CSS transitions move everything slowly from one scene to the
 * next, so nothing ever jumps. A step lasts as long as its narration or its movement, whichever is longer, and then
 * the storyboard waits a while before the next step, so a child has time to take in what just happened.
 *
 * Nothing moves until the child presses Play. They can pause, go back a step, skip a step, and watch it all again.
 */

/** How long the slow movements take. Keep in step with --story-move in kid.css. */
export const MOVE_MS = 1800;
/** The break after a big change, to think about what just happened. */
export const REFLECT_MS = 2600;
/** The shorter break after a small change. */
export const SHORT_MS = 1000;

export interface Step<S> {
  /** Read aloud. Presenter's voice: "Watch twenty pop out of twenty-three!" */
  say: string;
  /** Shown under the scene: a few words, with numerals rather than number words. */
  caption: string;
  /** What changes in the scene. Gets a copy of the previous scene to change. */
  change: (scene: S) => void;
  /** A small change gets the shorter break. Steps are big unless they say otherwise. */
  small?: boolean;
  /**
   * How long the step's own movement lasts, in ms, when it's longer than MOVE_MS (say, a card that slides over a
   * digit and back a couple of times). The break only starts after it.
   */
  motion?: number;
}

/** Every scene of a storyboard: the starting one, then the scene after each step. */
export function scenes<S>(start: S, steps: Step<S>[]): S[] {
  const out = [start];
  for (const step of steps) {
    const next = structuredClone(out[out.length - 1]);
    step.change(next);
    out.push(next);
  }
  return out;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Plays a storyboard. `index` is the step being shown; -1 before the start. */
export function useStoryboard<S>(start: S, steps: Step<S>[], onStart?: () => void) {
  const all = useMemo(() => scenes(start, steps), [start, steps]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const last = steps.length - 1;

  useEffect(() => { prepare(steps.map((s) => s.say)); }, [steps]);

  // While playing: read the step, let the movement finish, take a break, then go on to the next step.
  useEffect(() => {
    if (!playing || index < 0) return;
    let cancelled = false;
    const step = steps[index];
    (async () => {
      const t0 = performance.now();
      await narrate(step.say);
      if (cancelled) return;
      await wait(Math.max(0, Math.max(MOVE_MS, step.motion ?? 0) - (performance.now() - t0)) + (step.small ? SHORT_MS : REFLECT_MS));
      if (cancelled) return;
      if (index < last) setIndex(index + 1);
      else setPlaying(false);
    })();
    return () => { cancelled = true; stopVoice(); };
  }, [index, playing, steps, last]);

  useEffect(() => () => stopVoice(), []);

  const ended = index === last && !playing;
  return {
    index,
    playing,
    ended,
    scene: all[index + 1],
    step: index >= 0 ? steps[index] : null,
    count: steps.length,
    play() {
      sfx('tap');
      onStart?.();
      if (ended) {
        // Watch again: everything slides back to the start first, then the story begins.
        setIndex(-1);
        setTimeout(() => { setIndex(0); setPlaying(true); }, MOVE_MS);
        return;
      }
      if (index < 0) setIndex(0);
      setPlaying(true);
    },
    pause() { sfx('tap'); setPlaying(false); },
    back() { sfx('tap'); setIndex((i) => Math.max(0, i - 1)); },
    next() { sfx('tap'); setIndex((i) => Math.min(last, i + 1)); },
  };
}
