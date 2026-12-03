import { blobPath } from '../../kid/Blob';
import { int, pick } from '../../practice/random';
import { signQuestion } from '../../practice/SignChoice';
import { Eqn, Op } from '../../practice/Equation';
import type { ExerciseBlock, Question } from '../../practice/types';
import { BalanceIcon } from '../part-whole/Balance';
import { Bond, CupPicture, MiniTowers } from '../part-whole/Towers';
import { TeenPicture } from '../crossing-ten/Ten';
import { NumberLine, NumberLineTap, type LineSpec } from '../number-line/NumberLine';
import { balanceQuestion } from '../part-whole/exercises';
import { blocks as placeValue } from '../place-value/exercises';
import { blocks as numberLine } from '../number-line/exercises';
import { blocks as partWhole } from '../part-whole/exercises';
import { blocks as crossingTen } from '../crossing-ten/exercises';

/*
 * "Mixed: numbers to 20 and 100" (docs/curriculum.md, P1.M1), the first mixed chapter of the spiral (curriculum §6):
 * nothing new is taught. Each level joins two chapters the child has done, so "one hard thing at a time" still holds:
 * what's new is only putting them together.
 *
 *   Teen numbers are ten and some more     Place value + Part-whole: 16 = 10 + ?, a bond with a ten
 *   Sums on the number line                Number line + Crossing ten: start at the arrow and count on past ten
 *   Missing parts across ten               Part-whole + Crossing ten: 13 = 8 + ?, the cup over a teen number
 *   Tens make tens                         Place value + Part-whole: 70 = 40 + ?, bonds of tens to 100
 *   Cup balances to 20 (logic returns)     the Part-whole logic puzzle, its rules known, now with sums past ten
 *   Mixed round                            one task from each chapter in turn (interleaved), from levels already met
 *   Stretch                                the stretch questions of all four chapters, mixed
 *
 * Spoken lines are mostly the ones the child already knows from the chapters (and already recorded); explanations give
 * the rule.
 */

const teen = () => int(11, 19);
/** Two numbers within 10 whose sum crosses ten: 8 + 5. */
function crossing(): { a: number; b: number; n: number } {
  for (;;) {
    const a = int(3, 9), b = int(2, 9), n = a + b;
    if (n > 10 && n <= 18) return { a, b, n };
  }
}

const TEEN_RULE = 'A teen number is a ten and some ones. The ten is one part, and the ones are the other part.';

/* ---------- level 1: teen numbers are ten and some more ---------- */

const teens: ExerciseBlock = {
  id: 'teen',
  points: [1, 1, 1, 1, 1],
  title: 'Teen numbers are ten and some more',
  goal: 'Place value and part-whole together: a teen number as a bond of ten and its ones (16 = 10 + 6), the whole from a ten and ones, and the ten as the missing part.',
  thumb: <span className="thumb-num">10+6</span>,
  generate: (i) => {
    const n = teen(), o = n - 10;
    switch (i) {
      case 0: return { key: `teen-part-${n}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>10</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', visual: <TeenPicture n={n} />, answer: { kind: 'number', value: o }, explanation: TEEN_RULE };
      case 1: return { key: `teen-whole-${o}`, prompt: <Eqn><b>10</b> <Op>+</Op> <b>{o}</b> <Op>=</Op> ?</Eqn>, say: 'What is the whole?', answer: { kind: 'number', value: n }, explanation: 'A ten and some ones make a teen number: the ones tell which teen.' };
      case 2: return { key: `teen-bond-${o}`, prompt: null, say: 'What is the whole?', visual: <Bond whole="?" a={10} b={o} />, answer: { kind: 'number', value: n }, explanation: TEEN_RULE };
      case 3: return { key: `teen-ten-${n}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> ? <Op>+</Op> <b>{o}</b></Eqn>, say: 'What number is missing?', answer: { kind: 'number', value: 10 }, explanation: TEEN_RULE };
      default: return { key: `teen-take-${n}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>10</b> <Op>=</Op> ?</Eqn>, say: 'How many are left?', answer: { kind: 'number', value: o }, explanation: 'Take the ten away from a teen number, and its ones are left.' };
    }
  },
};

/* ---------- level 2: sums on the number line ---------- */

const LINE: LineSpec = { from: 0, to: 20, tick: 1, label: 5 };
const ON_RULE = 'Start at the arrow. Jump on to ten first, then jump on with the rest.';
const BACK_RULE = 'Start at the arrow. Jump back to ten first, then jump back the rest.';

const lineSums: ExerciseBlock = {
  id: 'line-sums',
  points: [2, 2, 1, 2, 2],
  title: 'Sums on the number line',
  goal: 'The number line and crossing ten together: start at the arrow and count on or back past ten, compare a sum with a number, and tap where a sum lands.',
  thumb: <svg className="icon" width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><path d="M3 22h34M10 18v8M20 17v10M30 18v8" stroke="#2B2A4C" strokeWidth="2.6" strokeLinecap="round" /><path d="M10 14 Q20 2 30 14" fill="none" stroke="#F68D39" strokeWidth="2.6" strokeLinecap="round" /></svg>,
  generate: (i) => {
    const { a, b, n } = crossing();
    if (i === 0 || i === 4) {
      return {
        key: `on-${a}-${b}`,
        prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>,
        say: 'Start at the arrow and count on. What number do you land on?',
        visual: <NumberLine spec={{ ...LINE, arrow: a }} />,
        answer: { kind: 'number', value: n },
        explanation: ON_RULE,
      };
    }
    if (i === 1) {
      return {
        key: `back-${n}-${b}`,
        prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>,
        say: 'Start at the arrow and count back. What number do you land on?',
        visual: <NumberLine spec={{ ...LINE, arrow: n }} />,
        answer: { kind: 'number', value: a },
        explanation: BACK_RULE,
      };
    }
    if (i === 2) {
      const other = n + pick([-1, 0, 1]);
      return signQuestion({
        key: `cmp-${a}-${b}-${other}`,
        left: { body: <span className="sc-expr"><b>{a}</b> <Op>+</Op> <b>{b}</b></span> },
        right: { body: <span className="sc-expr"><b>{other}</b></span> },
        correct: Math.sign(n - other) + 1,
        explanation: 'Work out the sum first. The number further along the line is the greater one.',
      });
    }
    return {
      key: `tap-${a}-${b}`,
      prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b></Eqn>,
      say: 'Tap the line where this number goes.',
      answer: {
        kind: 'custom', initial: null,
        Input: (p: { value: number | null; onChange: (v: number | null) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) => <NumberLineTap spec={LINE} {...p} />,
        ready: (v: number | null) => v !== null,
        check: (v: number | null) => v === n,
        solution: n,
      },
      explanation: ON_RULE,
    };
  },
};

/* ---------- level 3: missing parts across ten ---------- */

const ACROSS_RULE = 'Count on from the part you know to ten, then on to the whole. Both jumps together are the missing part.';

const partsTen: ExerciseBlock = {
  id: 'parts-ten',
  points: [2, 2, 2, 2, 2],
  title: 'Missing parts across ten',
  goal: 'Part-whole and crossing ten together: missing parts of teen numbers (13 = 8 + ?), the cup over a teen number, and fact families that cross ten.',
  thumb: <span className="thumb-bond"><Bond whole={13} a={8} b="?" /></span>,
  generate: (i) => {
    const { a, b, n } = crossing();
    switch (i) {
      case 0: return { key: `pt-bond-${n}-${a}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', visual: <Bond whole={n} a={a} b="?" />, answer: { kind: 'number', value: b }, explanation: ACROSS_RULE };
      case 1: return { key: `pt-sum-${n}-${a}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', answer: { kind: 'number', value: b }, explanation: ACROSS_RULE };
      case 2: {
        const shown = Math.max(a, b);
        return {
          key: `pt-cup-${n}-${shown}`, prompt: null,
          say: 'The number on top tells how many blocks there are in all. How many are under the cup?',
          visual: <CupPicture total={n} shown={shown} />,
          answer: { kind: 'number', value: n - shown },
          explanation: 'The blocks you can see and the blocks under the cup make the whole. Count on from the blocks you see to ten, then on to the whole.',
        };
      }
      case 3: return {
        key: `pt-use-${a}-${b}`,
        prompt: <><Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{n}</b></Eqn> <Op>→</Op> <Eqn><b>{n}</b> <Op>−</Op> <b>{a}</b> <Op>=</Op> ?</Eqn></>,
        say: 'Use the first fact to find the missing number.',
        answer: { kind: 'number', value: b },
        explanation: 'If two parts make the whole, taking one part away leaves the other.',
      };
      default: return { key: `pt-first-${n}-${b}`, prompt: <Eqn>? <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{n}</b></Eqn>, say: 'What number is missing?', answer: { kind: 'number', value: a }, explanation: ACROSS_RULE };
    }
  },
};

/* ---------- level 4: tens make tens ---------- */

const TENS_RULE = 'Think in tens. Tens split and join just like ones: seven tens is four tens and three tens.';

const tens: ExerciseBlock = {
  id: 'tens',
  points: [1, 1, 1, 1, 1],
  title: 'Tens make tens',
  goal: 'Place value and part-whole together: bonds of tens (70 = 40 + ?), adding and taking away whole tens, and partners of tens to 100.',
  thumb: <span className="thumb-num">40+30</span>,
  generate: (i) => {
    const whole = int(3, 9), part = int(1, whole - 1);
    const W = whole * 10, P = part * 10, R = W - P;
    switch (i) {
      case 0: return { key: `tens-part-${W}-${P}`, prompt: <Eqn><b>{W}</b> <Op>=</Op> <b>{P}</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', answer: { kind: 'number', value: R }, explanation: TENS_RULE };
      case 1: return { key: `tens-bond-${W}-${P}`, prompt: null, say: 'What is the missing part?', visual: <Bond whole={W} a={P} b="?" />, answer: { kind: 'number', value: R }, explanation: TENS_RULE };
      case 2: return { key: `tens-whole-${P}-${R}`, prompt: <Eqn><b>{P}</b> <Op>+</Op> <b>{R}</b> <Op>=</Op> ?</Eqn>, say: 'What is the whole?', answer: { kind: 'number', value: W }, explanation: TENS_RULE };
      case 3: return { key: `tens-take-${W}-${P}`, prompt: <Eqn><b>{W}</b> <Op>−</Op> <b>{P}</b> <Op>=</Op> ?</Eqn>, say: 'How many are left?', answer: { kind: 'number', value: R }, explanation: TENS_RULE };
      default: {
        const p = int(1, 9) * 10;
        return { key: `tens-hundred-${p}`, prompt: <Eqn><b>100</b> <Op>=</Op> <b>{p}</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', answer: { kind: 'number', value: 100 - p }, explanation: 'One hundred is ten tens. Count on in tens to one hundred.' };
      }
    }
  },
};

/* ---------- level 5: logic returns: cup balances to 20 ---------- */

/*
 * The child worked out the rules of cup balances in Part-whole, with numbers within 10. Now the rules are known, so the
 * maths can be the new thing: the same puzzles with more than ten blocks on a pan (in rows of five, like a ten frame).
 */
const balance20: ExerciseBlock = {
  id: 'balance-20',
  points: [4, 4, 4, 5, 5],
  title: 'Cup balances to 20',
  goal: 'Logic returns: the cup balances of Part-whole, rules already known, now with sums past ten (up to 20 blocks on a pan).',
  logic: true,
  thumb: <BalanceIcon size={42} />,
  generate: (i) => balanceQuestion((['plus', 'two-plus', 'chain', 'extra', 'bigger'] as const)[i], 20),
};

/* ---------- level 6: mixed round ---------- */

/*
 * One task from each chapter, in turn, so the child has to recognise what kind of task it is (interleaving). Tasks
 * come from levels that ask in numbers or pictures (not the interactive pairs, whose second task needs the first).
 */
const from = (list: ExerciseBlock[], ids: string[]) => () => {
  const id = pick(ids);
  return (list.find((b) => b.id === id) as ExerciseBlock).generate(int(0, 4));
};
const MIXED: (() => Question)[] = [
  from(placeValue, ['rename', 'digits', 'predict']),
  from(numberLine, ['compare', 'square', 'predict']),
  from(partWhole, ['missing', 'family', 'more']),
  from(crossingTen, ['make-ten', 'take']),
  from(crossingTen, ['doubles', 'three']),
];

const mixed: ExerciseBlock = {
  id: 'mixed',
  points: [2, 2, 2, 2, 2],
  title: 'Mixed round',
  goal: 'One task from each chapter in turn (place value, the number line, part-whole, crossing ten), so the child recognises what kind of task each one is.',
  // the four chapters' colours, taking turns
  thumb: (
    <svg className="icon" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      {['#F68D39', '#00BBD0', '#42B649', '#4E3C97'].map((c, k) => <rect key={c} x={3 + (k % 2) * 18} y={3 + Math.floor(k / 2) * 18} width="15" height="15" rx="4" fill={c} />)}
    </svg>
  ),
  generate: (i) => MIXED[i](),
};

/* ---------- stretch ---------- */

const STRETCHES = [placeValue, numberLine, partWhole, crossingTen].map((list) => list.find((b) => b.stretch) as ExerciseBlock);

const stretch: ExerciseBlock = {
  id: 'stretch',
  points: [2, 2, 2, 2, 2],
  title: 'Stretch: tricky questions',
  goal: 'The tricky questions of all four chapters, mixed.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: (i) => pick(STRETCHES).generate(i),
};

export const blocks: ExerciseBlock[] = [teens, lineSums, partsTen, tens, balance20, mixed, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(31)} fill="#FCD9E8" /></svg>
    <MiniTowers ns={[10, 3]} unit={5} />
  </span>
);
