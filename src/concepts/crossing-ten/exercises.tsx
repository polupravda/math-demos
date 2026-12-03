import type { ReactNode } from 'react';
import { blobPath } from '../../kid/Blob';
import { pairs } from '../../practice/pairs';
import { int, pick, shuffle } from '../../practice/random';
import { signQuestion } from '../../practice/SignChoice';
import type { ExerciseBlock, Question } from '../../practice/types';
import { Star } from '../../kid/Star';
import { MiniTowers, StarCupPicture, TowersPicture } from '../part-whole/Towers';
import { BackToTen, FillTen, MiniTen, NearDouble, TeenPicture, TenFramePicture, type Cut, type Moved } from './Ten';
import { TrailIcon, TrailInput, makeTrail, trailInitial, trailSolution, type Trail } from './Trail';
import { Eqn, Op } from '../../practice/Equation';
import { TenLinesIcon, TenLinesInput, linesRight, linesSolution, makeLines, type LinesKind, type LinesPuzzle } from './TenLines';
import type { Placed } from '../../kid/Places';

/*
 * "Crossing ten: adding and subtracting within 20" (docs/curriculum.md, P1.4). Adding past ten by filling up a ten
 * first (8 + 5 = 8 + 2 + 3 = 10 + 3), taking away past ten by going back to ten first (13 − 5 = 13 − 3 − 2 = 10 − 2),
 * doubles and near doubles (6 + 7 = 6 + 6 + 1), and adding three numbers by looking for a ten.
 *
 * Three of these change something the child already knows, so each gets an interactive level before it's asked in
 * numbers (see "Show it before you change it" in docs/design-decisions.md):
 *   - a number can fill up a ten and leave the rest   → Fill the ten,           then Make ten
 *   - taking away goes back to ten, then past it      → Take it back to ten,    then Back to ten
 *   - a near double is a double and one more          → One more than a double, then Doubles and near doubles
 * Adding three numbers in any order isn't new (turning parts around is Part-whole), so it has no interactive level.
 *
 * Two strategies also ask for a pattern on both sides of = (8 + 5 = 8 + 2 + ?, 13 − 5 = 13 − 3 − ?). The pattern and
 * the sums past ten are two new things at once, so each pattern first gets a star level, where a star stands for a
 * number we don't know and then easy numbers stand in for it (see "Pattern before numbers"):
 *   - adding a number in two steps    → Star sums,        before Make ten
 *   - taking away a number in two steps → Star take-aways, before Back to ten
 *
 * Every number stays within 20. Spoken lines leave out the numbers when they're on screen, so the number of
 * recordings stays small; explanations give the rule.
 */

type Verdict = 'right' | 'wrong' | null;
type InputProps<V> = { value: V; onChange: (v: V) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict };

/** a + b that crosses ten: a from `minA` to 9, b from what a needs plus one, to 9. */
function crossAdd(minA = 6): { a: number; b: number } {
  const a = int(minA, 9);
  return { a, b: int(11 - a, 9) };
}

/** n − t that crosses ten: n a teen number up to `maxN`, t more than its ones. */
function crossTake(maxN = 18): { n: number; t: number } {
  const n = int(11, maxN);
  return { n, t: int(n - 9, 9) };
}

/** A sum or difference as a picture equation: numbers and signs, '?' for a blank, '★' for a number we don't know. */
const Sum = ({ parts }: { parts: (number | string)[] }) => (
  <Eqn>{parts.map((p, k) => (['+', '−', '='].includes(String(p)) ? <Op key={k}>{p}</Op> : <b key={k}>{p === '★' ? <Star /> : p}</b>)).flatMap((el, k) => (k ? [' ', el] : [el]))}</Eqn>
);

const SAY_GET = 'What number do you get?';
const SAY_MISSING = 'What number is missing?';

/* ---------- level 1: fill the ten (interactive) ---------- */

/*
 * One action per task, so the level comes in pairs (src/practice/pairs.ts). First: drag blocks of the second tower
 * into the first number's ten frame; when it's full, "8 + 5 = 10 + 3" is written. Then, on the same blocks: how many in all?
 */
type AddTask = { a: number; b: number };

const fill: ExerciseBlock = {
  id: 'fill',
  points: [2, 1, 2, 1, 1],
  title: 'Fill the ten',
  goal: 'Drag blocks from the second number into the first number’s ten frame until it is full; in the next task, say how many there are in all: 8 + 5 = 10 + 3 = 13.',
  thumb: <MiniTen unit={4} />,
  generate: pairs<AddTask>(
    (i) => { const a = i < 2 ? pick([8, 9]) : int(6, 9); return { a, b: int(11 - a, 9) }; },
    ({ a, b }) => {
      return {
        key: `fill-${a}-${b}`,
        prompt: null, // the blocks and their sentence are the whole task
        say: 'Drag blocks into the ten to fill it up.',
        answer: {
          kind: 'custom', initial: { n: 0, typed: '' } as Moved,
          Input: (q: InputProps<Moved>) => <FillTen a={a} b={b} ask={false} {...q} />,
          ready: (v: Moved) => v.n > 0,
          check: (v: Moved) => v.n === 10 - a,
          solution: { n: 10 - a, typed: '' } as Moved,
        },
        explanation: 'Drag blocks from the tower beside the ten until every empty place is filled.',
      };
    },
    ({ a, b }) => {
      return {
        key: `fill-ask-${a}-${b}`,
        prompt: null,
        say: 'How many blocks are there in all?',
        answer: {
          kind: 'custom', initial: { n: 10 - a, typed: '' } as Moved,
          Input: (q: InputProps<Moved>) => <FillTen a={a} b={b} ask {...q} />,
          ready: (v: Moved) => v.typed !== '',
          check: (v: Moved) => Number(v.typed) === a + b,
          solution: { n: 10 - a, typed: String(a + b) } as Moved,
        },
        explanation: `A full ten and ${a + b - 10} more. Ten and ${a + b - 10} make ${a + b}.`,
      };
    },
  ),
};

/* ---------- star levels: the pattern before the numbers ---------- */

/*
 * "Pattern before numbers" (docs/design-decisions.md): before a level asks for a pattern on both sides of = with sums
 * past ten, a star level asks for the same pattern with a star for a number we don't know, so there is nothing to
 * work out but the pattern; then with easy numbers the child already knows (within 10, or ten and a few more).
 *   1. a star against a star, with a picture: ★ + 5 ○ ★ + 4 (a cup with a star on it hides the star's blocks);
 *   2. the pattern as a comparison: ★ + 2 + 3 ○ ★ + 5 (equal, or one off);
 *   3. the pattern with a blank: ★ + 5 = ★ + 2 + ?;
 *   4. and 5. the same with easy numbers: 10 + 5 = 10 + 2 + ?, 4 + 5 = 4 + 2 + ?.
 */
const STAR_SIGN = 'The star is a number we don’t know. Which sign goes in the circle?';
const STAR_MISSING = 'The star is a number we don’t know. What number is missing?';

/** A number b (3 to 9) split into p + q, both at least 1. */
function split(maxB = 9) {
  const b = int(3, maxB), p = int(1, b - 1);
  return { b, p, q: b - p };
}

/** Two different numbers from 2 to 9. */
function twoDifferent() {
  const b = int(2, 9);
  let c = int(2, 9);
  while (c === b) c = int(2, 9);
  return { b, c };
}

function starLevel(op: '+' | '−'): ExerciseBlock['generate'] {
  const add = op === '+';
  const word = add ? 'add' : 'take away';
  const MORE = add
    ? 'Both sides start with the same star. The side that adds more is more. You don’t need to know the star!'
    : 'Both sides start with the same star. The side that takes away more has less left. You don’t need to know the star!';
  const SAME = `Doing it in two steps is the same as doing it all at once. Check whether the two numbers on one side make the number on the other side.`;
  const PATTERN = `The two numbers you ${word} on the right make the number you ${word} on the left.`;
  const tag = add ? 'sa' : 'st';
  return (i) => {
    switch (i) {
      case 0: {
        const { b, c } = twoDifferent();
        const cmp = add ? Math.sign(b - c) : Math.sign(c - b);
        return signQuestion({
          key: `${tag}-more-${b}-${c}`, say: STAR_SIGN,
          left: { body: <span className="sc-expr"><Sum parts={['★', op, b]} /></span>, pic: <StarCupPicture n={b} take={!add} /> },
          right: { body: <span className="sc-expr"><Sum parts={['★', op, c]} /></span>, pic: <StarCupPicture n={c} take={!add} /> },
          correct: cmp + 1, explanation: MORE,
        });
      }
      case 1: {
        // The two steps make the number (equal), or one more or one less than it.
        const { b, p, q } = split();
        const q2 = q + pick(q > 1 ? [0, 0, 1, -1] : [0, 0, 1]);
        const steps = p + q2;
        const cmp = add ? Math.sign(steps - b) : Math.sign(b - steps);
        const flip = Math.random() < 0.5;
        const two = <span className="sc-expr"><Sum parts={['★', op, p, op, q2]} /></span>;
        const one = <span className="sc-expr"><Sum parts={['★', op, b]} /></span>;
        return signQuestion({
          key: `${tag}-same-${p}-${q2}-${b}-${flip ? 'r' : 'l'}`, say: STAR_SIGN,
          left: { body: flip ? one : two }, right: { body: flip ? two : one },
          correct: (flip ? -cmp : cmp) + 1, explanation: SAME,
        });
      }
      case 2: {
        const { b, p, q } = split();
        return { key: `${tag}-split-${b}-${p}`, prompt: <Sum parts={['★', op, b, '=', '★', op, p, op, '?']} />, say: STAR_MISSING, answer: { kind: 'number', value: q }, explanation: PATTERN };
      }
      case 3: {
        // Ten and a few more (or ten take away a few) is already known from Place value and Part-whole.
        const { b, p, q } = split(add ? 9 : 8);
        return { key: `${tag}-ten-${b}-${p}`, prompt: <Sum parts={[10, op, b, '=', 10, op, p, op, '?']} />, say: SAY_MISSING, answer: { kind: 'number', value: q }, explanation: PATTERN };
      }
      default: {
        // Easy numbers: a sum within 10, or taking away from a number up to 10, no crossing.
        const { b, p, q } = split(add ? 7 : 8);
        const a = add ? int(1, 10 - b) : int(b + 1, 9);
        return { key: `${tag}-easy-${a}-${b}-${p}`, prompt: <Sum parts={[a, op, b, '=', a, op, p, op, '?']} />, say: SAY_MISSING, answer: { kind: 'number', value: q }, explanation: PATTERN };
      }
    }
  };
}

const starAdd: ExerciseBlock = {
  id: 'star-add',
  points: [2, 2, 2, 2, 2],
  title: 'Star sums',
  goal: 'The pattern before the numbers: with a star for a number we don’t know, adding 5 is adding 2 and then 3 (★ + 5 = ★ + 2 + 3); then the same with easy numbers (10 + 5 = 10 + 2 + ?).',
  thumb: <span className="thumb-q"><Star />+5</span>,
  generate: starLevel('+'),
};

const starTake: ExerciseBlock = {
  id: 'star-take',
  points: [2, 2, 2, 2, 2],
  title: 'Star take-aways',
  goal: 'The pattern before the numbers: with a star for a number we don’t know, taking away 5 is taking away 4 and then 1 (★ − 5 = ★ − 4 − 1); then the same with easy numbers (10 − 4 = 10 − 3 − ?).',
  thumb: <span className="thumb-q"><Star />−5</span>,
  generate: starLevel('−'),
};

/* ---------- level 2: make ten ---------- */

const MAKE_TEN = 'Fill up the ten first. Split the second number into the part that makes ten and the part that is left.';

const makeTen: ExerciseBlock = {
  id: 'make-ten',
  points: [2, 2, 2, 2, 2],
  title: 'Make ten',
  goal: 'Add past ten by filling up a ten first: 8 + 5 = 10 + 3 = 13. With a ten frame first, then in numbers.',
  thumb: <span className="thumb-num">8+5</span>,
  generate: (i) => {
    switch (i) {
      case 0: {
        const { a, b } = crossAdd(7);
        return { key: `mt-ten-${a}-${b}`, prompt: <Sum parts={[a, '+', b, '=', 10, '+', '?']} />, say: SAY_MISSING, visual: <TenFramePicture a={a} b={b} filled />, answer: { kind: 'number', value: a + b - 10 }, explanation: MAKE_TEN };
      }
      case 1: {
        const { a, b } = crossAdd(7);
        return { key: `mt-pic-${a}-${b}`, prompt: <Sum parts={[a, '+', b, '=', '?']} />, say: SAY_GET, visual: <TenFramePicture a={a} b={b} />, answer: { kind: 'number', value: a + b }, explanation: MAKE_TEN };
      }
      case 2: {
        const { a, b } = crossAdd(6);
        return {
          key: `mt-split-${a}-${b}`, prompt: <Sum parts={[a, '+', b, '=', a, '+', 10 - a, '+', '?']} />, say: SAY_MISSING,
          answer: { kind: 'number', value: a + b - 10 },
          explanation: 'Split the second number: one part fills up the ten, and the other part is left over.',
        };
      }
      case 3: {
        const { a, b } = crossAdd(6);
        return { key: `mt-${a}-${b}`, prompt: <Sum parts={[a, '+', b, '=', '?']} />, say: SAY_GET, answer: { kind: 'number', value: a + b }, explanation: MAKE_TEN };
      }
      default: {
        let s = crossAdd(6);
        while (s.b >= s.a) s = crossAdd(6);
        return {
          key: `mt-small-${s.b}-${s.a}`, prompt: <Sum parts={[s.b, '+', s.a, '=', '?']} />, say: SAY_GET, answer: { kind: 'number', value: s.a + s.b },
          explanation: 'Start with the bigger number, and fill up its ten with the smaller one.',
        };
      }
    }
  },
};

/* ---------- level 3: take it back to ten (interactive) ---------- */

/*
 * One action per task. First: drag blocks away from a teen number; the ones go first, so the
 * child sees the number go back to ten before blocks leave the ten. Then: "13 − 5 = 10 − 2 = ?", how many are left?
 */
type TakeTask = { n: number; t: number };

const back: ExerciseBlock = {
  id: 'back',
  points: [2, 1, 2, 1, 1],
  title: 'Take it back to ten',
  goal: 'Drag blocks away from a teen number: the ones go first, back to ten, then blocks of the ten; in the next task, say how many are left: 13 − 5 = 10 − 2 = 8.',
  thumb: <MiniTowers ns={[10, 3]} unit={4} />,
  generate: pairs<TakeTask>(
    (i) => crossTake(i < 2 ? 14 : 18),
    ({ n, t }) => ({
      key: `back-${n}-${t}`,
      prompt: null,
      say: `Drag ${t} blocks away.`,
      answer: {
        kind: 'custom', initial: { n: 0, typed: '' } as Moved,
        Input: (q: InputProps<Moved>) => <BackToTen n={n} take={t} ask={false} {...q} />,
        ready: (v: Moved) => v.n > 0,
        check: (v: Moved) => v.n === t,
        solution: { n: t, typed: '' } as Moved,
      },
      explanation: 'Drag the ones away first. When they are all gone, drag the rest away from the ten.',
    }),
    ({ n, t }) => ({
      key: `back-ask-${n}-${t}`,
      prompt: null,
      say: 'How many are left?',
      answer: {
        kind: 'custom', initial: { n: t, typed: '' } as Moved,
        Input: (q: InputProps<Moved>) => <BackToTen n={n} take={t} ask {...q} />,
        ready: (v: Moved) => v.typed !== '',
        check: (v: Moved) => Number(v.typed) === n - t,
        solution: { n: t, typed: String(n - t) } as Moved,
      },
      explanation: 'Taking away the ones got you back to ten. Then take the rest from the ten.',
    }),
  ),
};

/* ---------- level 4: back to ten ---------- */

const BACK_RULE = 'Take away the ones first, to get back to ten. Then take the rest away from the ten.';

const take: ExerciseBlock = {
  id: 'take',
  points: [2, 2, 2, 2, 2],
  title: 'Back to ten',
  goal: 'Take away past ten by going back to ten first: 13 − 5 = 13 − 3 − 2 = 10 − 2 = 8. With a picture first, then in numbers.',
  thumb: <span className="thumb-num">13−5</span>,
  generate: (i) => {
    switch (i) {
      case 0: {
        const { n, t } = crossTake(15);
        return { key: `bt-ten-${n}-${t}`, prompt: <Sum parts={[n, '−', t, '=', 10, '−', '?']} />, say: SAY_MISSING, visual: <TeenPicture n={n} />, answer: { kind: 'number', value: t - (n - 10) }, explanation: BACK_RULE };
      }
      case 1: {
        const { n, t } = crossTake(15);
        return { key: `bt-pic-${n}-${t}`, prompt: <Sum parts={[n, '−', t, '=', '?']} />, say: SAY_GET, visual: <TeenPicture n={n} />, answer: { kind: 'number', value: n - t }, explanation: BACK_RULE };
      }
      case 2: {
        const { n, t } = crossTake();
        return {
          key: `bt-split-${n}-${t}`, prompt: <Sum parts={[n, '−', t, '=', n, '−', n - 10, '−', '?']} />, say: SAY_MISSING,
          answer: { kind: 'number', value: t - (n - 10) },
          explanation: 'Split the number you take away: first the ones, to get back to ten, then the rest.',
        };
      }
      case 3: {
        const { n, t } = crossTake();
        return { key: `bt-${n}-${t}`, prompt: <Sum parts={[n, '−', t, '=', '?']} />, say: SAY_GET, answer: { kind: 'number', value: n - t }, explanation: BACK_RULE };
      }
      default: {
        const { n, t } = crossTake();
        return {
          key: `bt-gap-${n}-${t}`, prompt: <Sum parts={[n, '−', '?', '=', n - t]} />, say: SAY_MISSING, answer: { kind: 'number', value: t },
          explanation: 'Count back from the first number to ten, then on down to the answer. Add up the steps.',
        };
      }
    }
  },
};

/* ---------- level 5: one more than a double (interactive) ---------- */

/* One action per task: first drag the block that sticks out off the taller tower; then, on the same towers, how many in all? */
const near: ExerciseBlock = {
  id: 'near',
  points: [2, 1, 2, 1, 1],
  title: 'One more than a double',
  goal: 'Two towers, one a block taller: drag the block that sticks out to the side, so the towers are a double; in the next task, say how many there are in all: 6 + 7 = 6 + 6 + 1 = 13.',
  thumb: <MiniTowers ns={[6, 7]} unit={5} />,
  generate: pairs<number>(
    (i) => (i < 2 ? int(5, 7) : int(4, 9)),
    (s) => ({
      key: `near-${s}`,
      prompt: null,
      say: 'Drag the block that sticks out to the side.',
      answer: {
        kind: 'custom', initial: { at: null, typed: '' } as Cut,
        Input: (q: InputProps<Cut>) => <NearDouble s={s} ask={false} {...q} />,
        ready: (v: Cut) => v.at !== null,
        check: (v: Cut) => v.at === s,
        solution: { at: s, typed: '' } as Cut,
      },
      explanation: 'Drag the top block of the taller tower to the side. Then the two towers are the same.',
    }),
    (s) => ({
      key: `near-ask-${s}`,
      prompt: null,
      say: 'How many blocks are there in all?',
      answer: {
        kind: 'custom', initial: { at: s, typed: '' } as Cut,
        Input: (q: InputProps<Cut>) => <NearDouble s={s} ask {...q} />,
        ready: (v: Cut) => v.typed !== '',
        check: (v: Cut) => Number(v.typed) === 2 * s + 1,
        solution: { at: s, typed: String(2 * s + 1) } as Cut,
      },
      explanation: 'Two towers that are the same make a double. Add the double, then one more.',
    }),
  ),
};

/* ---------- level 6: doubles and near doubles ---------- */

const NEAR_RULE = 'One number is one more than the other. Double the smaller one, then add one more.';

const doubles: ExerciseBlock = {
  id: 'doubles',
  points: [1, 2, 2, 2, 2],
  title: 'Doubles and near doubles',
  goal: 'Doubles (7 + 7), near doubles as a double and one more (7 + 8 = 7 + 7 + 1), and halves: which number doubled makes 14?',
  thumb: <span className="thumb-num">6+6</span>,
  generate: (i) => {
    switch (i) {
      case 0: {
        const s = int(5, 9);
        return {
          key: `dbl-pic-${s}`, prompt: <Sum parts={[s, '+', s, '=', '?']} />, say: SAY_GET, visual: <TowersPicture ns={[s, s]} />, answer: { kind: 'number', value: 2 * s },
          explanation: 'Two numbers that are the same make a double. Count on from one tower by the other.',
        };
      }
      case 1: {
        const s = int(6, 9);
        return { key: `dbl-${s}`, prompt: <Sum parts={[s, '+', s, '=', '?']} />, say: SAY_GET, answer: { kind: 'number', value: 2 * s }, explanation: 'Two numbers that are the same make a double.' };
      }
      case 2: {
        // The pattern with easy numbers first (3 + 4 = 3 + 3 + ?): the answer is always one, so the sum isn't the point.
        const s = int(2, 4);
        return { key: `nd-split-${s}`, prompt: <Sum parts={[s, '+', s + 1, '=', s, '+', s, '+', '?']} />, say: SAY_MISSING, answer: { kind: 'number', value: 1 }, explanation: NEAR_RULE };
      }
      case 3: {
        const s = int(5, 9), flip = Math.random() < 0.5;
        return { key: `nd-${s}-${flip}`, prompt: <Sum parts={flip ? [s + 1, '+', s, '=', '?'] : [s, '+', s + 1, '=', '?']} />, say: SAY_GET, answer: { kind: 'number', value: 2 * s + 1 }, explanation: NEAR_RULE };
      }
      default: {
        const s = int(5, 9);
        return {
          key: `half-${s}`, prompt: <Sum parts={['?', '+', '?', '=', 2 * s]} />, say: 'Both missing numbers are the same. What are they?', answer: { kind: 'number', value: s },
          explanation: 'Split the number into two equal parts. Each part is half of it.',
        };
      }
    }
  },
};

/* ---------- level 7: add three numbers ---------- */

const THREE_RULE = 'Look for two numbers that make ten. Add them first, then add the third.';

/** Three numbers, two of which make ten (x + y = 10), and a third z that differs from both. */
function threeNumbers() {
  for (;;) {
    const x = int(1, 9), y = 10 - x, z = int(2, 9);
    if (x === 5 || z === x || z === y) continue;
    return { x, y, z, order: shuffle([x, y, z]) };
  }
}

const three: ExerciseBlock = {
  id: 'three',
  points: [2, 2, 2, 2, 2],
  title: 'Add three numbers',
  goal: 'Add three numbers by finding two that make ten first: 4 + 7 + 6 = 10 + 7.',
  thumb: <span className="thumb-q">4+6+7</span>,
  generate: (i) => {
    const { x, y, z, order } = threeNumbers();
    const sum = <Sum parts={[order[0], '+', order[1], '+', order[2], ...(i === 2 ? [] : ['=', '?'])]} />;
    if (i === 2) {
      // Choosing is the point: which two make ten?
      const pairsOf = [[x, y], [x, z], [y, z]].map(([p, q]) => <span className="pw-fact"><b>{p}</b> <Op>+</Op> <b>{q}</b></span>);
      const k = shuffle([0, 1, 2]);
      return {
        key: `three-pick-${order.join('-')}`, prompt: sum, say: 'Which two numbers make ten?',
        answer: { kind: 'choice', options: k.map((j) => pairsOf[j]), correct: k.indexOf(0) },
        explanation: 'Two numbers make ten when one fills up the ten for the other, like 4 and 6, or 3 and 7.',
      };
    }
    return {
      key: `three-${'abcde'[i]}-${order.join('-')}`, prompt: sum, say: SAY_GET,
      visual: i === 0 ? <TowersPicture ns={order} /> : undefined,
      answer: { kind: 'number', value: x + y + z },
      explanation: THREE_RULE,
    };
  },
};

/* ---------- level 8: predict — more, less or equal? ---------- */

function predict(kind: 'ten' | 'swap' | 'take' | 'double'): Question {
  let left: ReactNode, right: ReactNode, cmp: number, explanation: string, key: string;
  switch (kind) {
    case 'ten': {
      const a = int(3, 9), b = int(Math.max(1, 7 - a), Math.min(9, 15 - a));
      left = <Sum parts={[a, '+', b]} />; right = <b>10</b>; cmp = Math.sign(a + b - 10); key = `${a}+${b}`;
      explanation = 'Think how many the first number needs to make ten. Adding more than that goes past ten.';
      break;
    }
    case 'swap': {
      const a = int(5, 8), b = int(Math.max(3, 11 - a), 9);
      left = <Sum parts={[a, '+', b]} />; right = <Sum parts={[a + 1, '+', b - 1]} />; cmp = 0; key = `${a}+${b}`;
      explanation = 'One number gave one to the other. The total stays the same.';
      break;
    }
    case 'take': {
      const n = int(11, 18), t = int(Math.max(1, n - 12), Math.min(9, n - 1));
      left = <Sum parts={[n, '−', t]} />; right = <b>10</b>; cmp = Math.sign(n - t - 10); key = `${n}-${t}`;
      explanation = 'Take away the ones and you are back at ten. Take away more, and you go below ten.';
      break;
    }
    default: {
      const s = int(4, 9);
      left = <Sum parts={[s, '+', s]} />; right = <Sum parts={[s, '+', s + 1]} />; cmp = -1; key = `${s}`;
      explanation = 'The second one is the same double and one more.';
    }
  }
  const flip = Math.random() < 0.5;
  if (flip) { [left, right] = [right, left]; cmp = -cmp; }
  return signQuestion({
    key: `pr-${kind}-${key}-${flip}`,
    left: { body: <span className="sc-expr">{left}</span> },
    right: { body: <span className="sc-expr">{right}</span> },
    correct: cmp + 1,
    explanation: `${explanation} You don’t need to work it out!`,
  });
}

const more: ExerciseBlock = {
  id: 'predict',
  points: [1, 1, 1, 1, 1],
  title: 'More, less or equal?',
  goal: 'Predict without working it out: does a sum go past ten, does taking away go below ten, do two sums make the same?',
  thumb: <span className="thumb-q">&lt; = &gt;</span>,
  generate: (i) => predict((['ten', 'swap', 'take', 'double'] as const)[i] ?? pick(['ten', 'swap', 'take', 'double'] as const)),
};

/* ---------- levels 9 and 10: operation trails ---------- */

const TRAIL_RULE = 'Each arrow says what to do: plus adds, and minus takes away. Do it to the number before the arrow, and write what you get.';
const BACKWARDS = 'Start at the end and go back. Undo each arrow: plus becomes minus, and minus becomes plus.';
const ON_ARROW = 'The number on an arrow is how far it is from the circle before it to the circle after it.';

function trailQuestion(trail: Trail, say: string, explanation: string): Question {
  const solution = trailSolution(trail);
  const initial = trailInitial(trail);
  return {
    key: `trail-${trail.nodes.join('.')}-${trail.givenNodes.map((g) => (g ? 'g' : 'o')).join('')}${trail.givenOps.map((g) => (g ? 'g' : 'o')).join('')}`,
    prompt: null,
    say,
    answer: {
      kind: 'custom', initial,
      Input: (p: InputProps<string[]>) => <TrailInput trail={trail} {...p} />,
      ready: (v: string[]) => v.every((x) => x !== ''),
      check: (v: string[]) => v.every((x, k) => Number(x) === Number(solution[k])),
      solution,
    },
    explanation,
  };
}

/** A trail with the given circles (by index) shown, and every arrow shown except `hidden`. */
function trailWith(len: number, shown: number[], hidden: number | null = null, cross = true): Trail {
  const { nodes, ops } = makeTrail(len, cross);
  return { nodes, ops, givenNodes: nodes.map((_, k) => shown.includes(k)), givenOps: ops.map((_, k) => k !== hidden) };
}

/*
 * Trail starters: before the puzzle, the child works out what an arrow does from trails that are nearly finished.
 * The first has small numbers and only its last circle empty, so the first arrow is a worked example; then a circle
 * between two given ones; then one, two and three empty circles with steps that cross ten.
 */
const SAY_ONE = 'Which number goes in the empty circle?';
const SAY_SOME = 'Fill in the empty circles.';

const trailStart: ExerciseBlock = {
  id: 'trail-start',
  points: [2, 2, 3, 3, 4],
  title: 'Trail starters',
  goal: 'Nearly finished operation trails: work out that each arrow adds or takes away its number, first with one empty circle, then more.',
  thumb: <TrailIcon size={40} />,
  generate: (i) => {
    switch (i) {
      case 0: return trailQuestion(trailWith(3, [0, 1], null, false), SAY_ONE, TRAIL_RULE);
      case 1: return trailQuestion(trailWith(3, [0, 2]), SAY_ONE, TRAIL_RULE);
      case 2: return trailQuestion(trailWith(4, [0, 1, 2]), SAY_ONE, TRAIL_RULE);
      case 3: return trailQuestion(trailWith(4, [0, 2]), SAY_SOME, TRAIL_RULE);
      default: return trailQuestion(trailWith(4, [0]), SAY_SOME, TRAIL_RULE);
    }
  },
};

/** One arrow's number hidden, with the circles on both sides of it shown, so it can be worked out. */
function hiddenArrow(len: number): Trail {
  const h = int(1, len - 2);
  return trailWith(len, [0, h, h + 1], h);
}

const trail: ExerciseBlock = {
  id: 'trail',
  points: [4, 4, 5, 5, 6],
  title: 'Operation trails',
  goal: 'Follow operation trails where every step crosses ten; later find a number on an arrow, or work backwards to the start.',
  thumb: <TrailIcon size={40} />,
  generate: (i) => {
    switch (i) {
      case 0: return trailQuestion(trailWith(4, [0]), 'Follow the arrows and fill in the trail.', TRAIL_RULE);
      case 1: return trailQuestion(trailWith(5, [0]), 'Follow the arrows and fill in the trail.', TRAIL_RULE);
      case 2: return trailQuestion(hiddenArrow(4), 'Fill in the trail. One number is on an arrow.', ON_ARROW);
      case 3: return trailQuestion(hiddenArrow(5), 'Fill in the trail. One number is on an arrow.', ON_ARROW);
      default: return trailQuestion(trailWith(4, [3]), 'This trail is missing its start. Work backwards!', BACKWARDS);
    }
  },
};

/* ---------- stretch ---------- */

const stretchQuestions: (() => Question)[] = [
  // Nine borrows one to make ten.
  () => {
    const b = int(3, 9);
    return {
      key: `s-nine-${b}`, prompt: <Sum parts={[9, '+', b, '=', 10, '+', '?']} />, say: SAY_MISSING, answer: { kind: 'number', value: b - 1 },
      explanation: 'Nine takes one from the other number to make ten. So the other number gets one smaller.',
    };
  },
  // How far from a number past ten to another.
  () => {
    const { a, b } = crossAdd(6);
    return {
      key: `s-gap-${a}-${b}`, prompt: <Sum parts={[a, '+', '?', '=', a + b]} />, say: SAY_MISSING, answer: { kind: 'number', value: b },
      explanation: 'Count on from the first number to ten, then on to the whole. Add up the two steps.',
    };
  },
  // The start is missing.
  () => {
    const { n, t } = crossTake();
    return {
      key: `s-start-${n}-${t}`, prompt: <Sum parts={['?', '−', t, '=', n - t]} />, say: SAY_MISSING, answer: { kind: 'number', value: n },
      explanation: 'Taking away left this much. Put back what was taken away to find the number you started with.',
    };
  },
  // Taking away nine.
  () => {
    const n = int(11, 18);
    return {
      key: `s-minus9-${n}`, prompt: <Sum parts={[n, '−', 9, '=', '?']} />, say: SAY_GET, answer: { kind: 'number', value: n - 9 },
      explanation: 'Taking away nine is taking away ten and putting one back.',
    };
  },
  // Both sides make the same number.
  () => {
    const { a, b } = crossAdd(6);
    const c = a === 9 ? 8 : pick([a - 1, a + 1]);
    return {
      key: `s-both-${a}-${b}-${c}`, prompt: <Sum parts={[a, '+', b, '=', c, '+', '?']} />, say: 'What number makes both sides the same? Careful!', answer: { kind: 'number', value: a + b - c },
      explanation: 'Both sides make the same number. If one number gets smaller, the other must get bigger by the same amount.',
    };
  },
  // Two apart: make them the same.
  () => {
    const s = int(4, 8);
    return {
      key: `s-even-${s}`, prompt: <Sum parts={[s, '+', s + 2, '=', '?', '+', '?']} />, say: 'Both missing numbers are the same. What are they?', answer: { kind: 'number', value: s + 1 },
      explanation: 'Move one from the bigger number to the smaller one. Now they are the same: a double.',
    };
  },
  // A trail to walk backwards, with a number missing on an arrow too.
  () => {
    const t = hiddenArrow(4);
    const last = t.nodes.length - 1;
    t.givenNodes = t.nodes.map((_, k) => k === last || (t.givenNodes[k] && k > 0));
    return trailQuestion(t, 'A tricky trail! Work backwards, and find the number on the arrow too.', BACKWARDS);
  },
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  points: [2, 2, 2, 2, 2],
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: nine borrowing one, missing numbers on either side, taking away nine, both sides of =, and trails to walk backwards.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

/* ---------- logic puzzles: ten lines ---------- */

/*
 * Ten lines (magic lines; see "Logic puzzles" in docs/design-decisions.md): drag number cards into circles so that
 * every line makes ten. Each line has a ten frame that fills with its numbers' blocks. The logic is the new thing (a
 * circle where lines meet counts in both), so the maths is the simplest of this Concept: three numbers that make ten,
 * without crossing it. The starters (one line, then two lines sharing a corner) come after *Make ten*; the puzzles
 * (an X, a V, the triangle) after *Add three numbers*.
 */
const LINES_SAY = 'Drag cards into the circles, so that every line makes ten.';
const LINES_RULE: Record<'row' | 'two' | 'tri', string> = {
  row: 'Each ten frame shows how many blocks its line still needs to make ten.',
  two: 'The circle where the lines meet is on both lines, so its number counts in both. Find the number that leaves the right pairs for both lines.',
  tri: 'Each corner is on two lines. Put one, three and five in the corners, and then fill the middles.',
};

function linesQuestion(kind: LinesKind): Question {
  const puzzle: LinesPuzzle = makeLines(kind);
  const code: Record<LinesKind, string> = { row1: 'ra', row2: 'rb', 'v-ends': 've', 'v-mid': 'vm', x: 'x', v: 'v', 'tri-c': 'tc', 'tri-1': 'to', tri: 't' };
  const open = puzzle.given.filter((g) => !g).length;
  return {
    key: `tl-${code[kind]}-${puzzle.solution.join('-')}-${puzzle.given.map((g) => (g ? 'g' : 'o')).join('')}`,
    // Every triangle uses the numbers 1 to 6, so its example is the numbers in their places, not just which numbers.
    example: `${code[kind]}:${puzzle.solution.join('')}`,
    prompt: null, // the lines are the whole task
    say: LINES_SAY,
    answer: {
      kind: 'custom',
      initial: Array(open).fill(null) as Placed,
      Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) => <TenLinesInput puzzle={puzzle} {...p} />,
      ready: (v: Placed) => v.every((x) => x !== null),
      check: (v: Placed) => linesRight(puzzle, v),
      solution: linesSolution(puzzle),
    },
    explanation: LINES_RULE[kind.startsWith('row') || kind === 'v-ends' ? 'row' : kind.startsWith('tri') ? 'tri' : 'two'],
  };
}

const linesStart: ExerciseBlock = {
  id: 'lines-start',
  points: [3, 3, 4, 4, 4],
  title: 'Ten line starters',
  goal: 'Logic: drag number cards into circles so every line makes ten; each line’s ten frame fills with its blocks. One line first, then two lines sharing a corner.',
  logic: true,
  thumb: <TenLinesIcon size={36} />,
  generate: (i) => linesQuestion((['row1', 'row1', 'row2', 'v-ends', 'v-mid'] as const)[i]),
};

const lines: ExerciseBlock = {
  id: 'lines',
  points: [5, 5, 5, 6, 7],
  title: 'Ten lines',
  goal: 'Logic: magic lines where every line makes ten. A circle where lines meet counts on both: an X and a V with all their cards to place, then the magic triangle.',
  logic: true,
  thumb: <TenLinesIcon size={36} />,
  generate: (i) => linesQuestion((['x', 'v', 'tri-c', 'tri-1', 'tri'] as const)[i]),
};

export const blocks: ExerciseBlock[] = [fill, starAdd, makeTen, linesStart, back, starTake, take, near, doubles, three, lines, more, trailStart, trail, stretch];

/** The playground's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(31)} fill="#E3F0FF" /></svg>
    <MiniTen unit={4.5} />
  </span>
);
