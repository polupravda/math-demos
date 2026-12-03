import type { Block, NumberCharacter } from '../../characters/types';
import { UNIT, darken } from '../../characters/palette';
import NumberCharacterView from '../../characters/NumberCharacterView';
import { layout } from '../../characters/render';
import { blobPath } from '../../kid/Blob';
import { OneIcon, TenIcon } from '../../kid/icons';
import { int, pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import { signOf, signQuestion } from '../../practice/SignChoice';
import { digitColour, tensOnes } from '../place-value/blocksPicture';
import { HundredPiece, PieceChoice, type Origin, type PieceCell } from './HundredPiece';
import { NumberLine, NumberLineTap, type LineSpec } from './NumberLine';
import { PathInput, makePath, type PathPuzzle } from './NumberPath';
import MiniSquare from './MiniSquare';
import { SquareWalk, TrackCutter, walkStart, walkTo, type Cuts, type Walk } from './SquareMaker';
import { Eqn, Op } from '../../practice/Equation';
import { SeesawIcon, SeesawInput, inOrder, makeSeesaws, orderOf, type SeesawPuzzle } from './Seesaw';
import type { Placed } from '../../kid/Places';

/*
 * "Number line and hundred square" (docs/curriculum.md, P1.2): compare and order numbers to 100, find them on a
 * number line, move around the hundred square, count in steps, predict, and solve number paths.
 *
 * Spoken lines leave out the numbers when they're on screen ("Which sign goes in the circle?" under 47 ○ 52), so the
 * number of recordings stays small; explanations give the rule.
 */

const split = (n: number) => ({ t: Math.floor(n / 10), o: n % 10 });
/** A number with each digit in its place colour, as in Place value. */
const Num = ({ n }: { n: number }) => {
  if (n < 10 || n > 99) return <span className="q-num">{n}</span>;
  const { t, o } = split(n);
  return <span className="q-num"><span style={{ color: digitColour(t, 'tens') }}>{t}</span><span style={{ color: digitColour(o, 'ones') }}>{o}</span></span>;
};
const Qty = ({ n, of }: { n: number; of: 'ten' | 'one' }) => <span className="qty"><b>{n}</b>{of === 'ten' ? <TenIcon className="q-ten" /> : <OneIcon className="q-one" />}</span>;
/** A number with its tens and ones standing above it, for a side of a comparison. */
/**
 * A number with its tens and ones, for a side of a comparison. Both sides are drawn in a box of the same width
 * (`w` blocks, the wider of the two), so their blocks come out the same size however the screen scales them.
 */
function Pic({ n, w }: { n: number; w: number }) {
  const U = 40, c = tensOnes(Math.floor(n / 10), n % 10);
  const dx = ((w - c.width) * U) / 2;
  return (
    <svg width={w * U} height={c.height * U} viewBox={`${-dx} 0 ${w * U} ${c.height * U}`} role="img" aria-label={`${n} in tens and ones`}>
      {layout(c, U).map((r, k) => <rect key={k} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />)}
    </svg>
  );
}
const picWidth = (a: number, b: number) => Math.max(...[a, b].map((n) => tensOnes(Math.floor(n / 10), n % 10).width));

/* ---------- level 1: compare and order ---------- */

const COMPARE_RULE = 'Compare the tens first. If the tens are the same, compare the ones. The open side of the sign faces the greater number.';

/** Two numbers that are worth comparing: often the same tens, or the same digits swapped. */
function pair(): [number, number] {
  const kind = pick(['tens', 'swap', 'any', 'any'] as const);
  if (kind === 'tens') { const t = int(1, 9); const [x, y] = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]); return [t * 10 + x, t * 10 + y]; }
  if (kind === 'swap') { const [x, y] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]); return [x * 10 + y, y * 10 + x]; }
  let a = int(10, 99), b = int(10, 99);
  while (a === b) b = int(10, 99);
  return [a, b];
}

const compare: ExerciseBlock = {
  id: 'compare',
  points: [1, 1, 1, 1, 1],
  title: 'Greater or less?',
  goal: 'Compare two numbers up to 100 with <, = and >, and pick the greatest or the least of three.',
  thumb: <span className="thumb-num">3&lt;8</span>,
  generate: (i) => {
    const k = i % 4;
    if (k === 3) {
      const greatest = Math.random() < 0.5;
      const t = int(2, 8);
      // Three close numbers: two share their tens, the third is near them.
      const nums = shuffle([...new Set([t * 10 + int(0, 9), t * 10 + int(0, 9), (t + pick([-1, 1])) * 10 + int(0, 9)])]);
      if (nums.length < 3) return compare.generate(i);
      const best = greatest ? Math.max(...nums) : Math.min(...nums);
      return {
        key: `order-${greatest}-${nums.join('-')}`,
        prompt: null,
        say: greatest ? 'Which number is the greatest?' : 'Which number is the least?',
        answer: { kind: 'choice', options: nums.map((n) => <Num n={n} />), correct: nums.indexOf(best) },
        explanation: greatest
          ? 'Look at the tens first: the most tens is the greatest. If the tens are the same, the most ones wins.'
          : 'Look at the tens first: the fewest tens is the least. If the tens are the same, the fewest ones is the least.',
      };
    }
    if (k === 2) {
      // Tens and ones against a number: sometimes equal, sometimes the ones need renaming.
      const n = int(21, 89), { t, o } = split(n);
      const renamed = Math.random() < 0.4 && t > 1;
      const left = renamed ? { t: t - 1, o: o + 10 } : { t, o };
      const right = pick([n, n, n - 10, n - 1, n + 1, n + 10]);
      return signQuestion({
        key: `cmp-qty-${left.t}-${left.o}-${right}`,
        left: { body: <span className="sc-expr"><Qty n={left.t} of="ten" /> <Op>+</Op> <Qty n={left.o} of="one" /></span> },
        right: { body: <Num n={right} /> },
        correct: signOf(n, right),
        explanation: renamed
          ? `More than 9 ones: make a ten from 10 of them first. ${COMPARE_RULE}`
          : COMPARE_RULE,
      });
    }
    const [a, b] = pair();
    return signQuestion({
      key: `cmp-${a}-${b}`,
      left: { body: <Num n={a} />, pic: k === 0 ? <Pic n={a} w={picWidth(a, b)} /> : undefined },
      right: { body: <Num n={b} />, pic: k === 0 ? <Pic n={b} w={picWidth(a, b)} /> : undefined },
      correct: signOf(a, b),
      explanation: COMPARE_RULE,
    });
  },
};

/* ---------- level 2: the number line ---------- */

const LINE_RULE = 'Count the small steps from the nearest number you know.';

const line: ExerciseBlock = {
  id: 'line',
  points: [1, 1, 2, 1, 1],
  title: 'Where on the line?',
  goal: 'Read a number from a number line, and put a number in its place on a line from 0 to 100.',
  thumb: <svg className="icon" width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><path d="M3 20h34M8 15v10M20 15v10M32 15v10" stroke="#2B2A4C" strokeWidth="2.6" strokeLinecap="round" /><path d="M14 3h8l-4 7z" fill="#4D7CFE" /></svg>,
  generate: (i) => {
    const k = i % 4;
    if (k === 2) {
      // Tap where the number goes, on a line marked in tens. Close counts: within 3.
      const n = int(5, 95);
      const spec: LineSpec = { from: 0, to: 100, tick: 10, label: 10 };
      return {
        key: `tap-${n}`,
        prompt: <><Num n={n} /> <Op>→</Op> <span className="q-lineicon" aria-hidden="true">⟷</span></>,
        say: 'Tap the line where this number goes.',
        answer: {
          kind: 'custom', initial: null,
          Input: (p: { value: number | null; onChange: (v: number | null) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) => <NumberLineTap spec={spec} {...p} />,
          ready: (v: number | null) => v !== null,
          check: (v: number | null) => v !== null && Math.abs(v - n) <= 3,
          solution: n,
        },
        explanation: 'Find the tens it’s between first, then go a few steps past the smaller ten. Close enough counts.',
      };
    }
    let spec: LineSpec, n: number;
    if (k === 1) {
      // A line of tens: the arrow is on a ten, or halfway between two.
      spec = { from: 0, to: 100, tick: 10, label: 20 };
      n = pick([int(1, 9) * 10, int(0, 9) * 10 + 5]);
    } else {
      // Zoomed in on one ten: every number has a tick, only the tens are labelled.
      const t = int(1, 8);
      spec = { from: t * 10, to: t * 10 + 10, tick: 1, label: 10 };
      n = t * 10 + int(1, 9);
    }
    return {
      key: `read-${spec.from}-${spec.to}-${n}`,
      prompt: null,
      say: 'What number is the arrow pointing to?',
      visual: <NumberLine spec={{ ...spec, arrow: n }} />,
      answer: { kind: 'number', value: n },
      explanation: k === 1 ? 'The big ticks go up in tens. Halfway between two tens is 5 more.' : LINE_RULE,
    };
  },
};

/* ---------- level 3: make the hundred square (interactive) ---------- */

/*
 * The hundred square changes how numbers are laid out: the long row is cut after every ten, so one step down is
 * 10 more. Before the next level asks for that in numbers, the child makes it happen: cuts a number track into rows
 * of ten, then walks the counter on the square and watches the number sentence follow. See "Show it before you
 * change it" in docs/design-decisions.md.
 */

const WALK_SAY = { first: 'Move the counter to the answer. Use the arrows.', again: 'Where does the counter go?' };

/* One action per task: first cut the row (task 1), then, on the same rows, say which number is under the yellow box. */
type CutTask = { tens: 2 | 3; from: number; mark: number };
const cutTask = (tens: 2 | 3): CutTask => ({ tens, from: int(0, 10 - tens) * 10 + 1, mark: int(0, 9) });

function cutQuestion({ tens, from, mark }: CutTask, asking: boolean): Question {
  const count = tens * 10;
  const cuts = Array.from({ length: tens - 1 }, (_, k) => k * 10 + 9);
  const Input = (p: { value: Cuts; onChange: (v: Cuts) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) =>
    <TrackCutter from={from} count={count} mark={mark} asking={asking} {...p} />;
  if (!asking) {
    return {
      key: `cut-${from}-${count}`,
      prompt: null, // the row of numbers is the whole task
      say: 'Drag the numbers after every ten down into a new row.',
      answer: {
        kind: 'custom', initial: { at: [], typed: '' } as Cuts, Input,
        ready: (v: Cuts) => v.at.length === tens - 1,
        check: (v: Cuts) => v.at.length === cuts.length && v.at.every((c, k) => c === cuts[k]),
        solution: { at: cuts, typed: '' } as Cuts,
      },
      explanation: 'Every row of ten ends with a number that ends in 0. Pick up the number after it, and drag the rest of the row down under the first row.',
    };
  }
  return {
    key: `cut-ask-${from}-${count}-${mark}`,
    prompt: null,
    say: 'Which number goes in the box with the question mark?',
    answer: {
      kind: 'custom', initial: { at: cuts, typed: '' } as Cuts, Input,
      ready: (v: Cuts) => v.typed !== '',
      check: (v: Cuts) => Number(v.typed) === from + mark + 10,
      solution: { at: cuts, typed: String(from + mark + 10) } as Cuts,
    },
    explanation: 'The box under a number is ten more: ten steps along the row is one step down.',
  };
}

const WALK_EXPLAIN: Record<string, string> = {
  '10': 'One step down is 10 more. It’s the same as 10 steps to the right.',
  '-10': 'One step up is 10 less.',
  '20': 'Two steps down are 20 more.',
  '-20': 'Two steps up are 20 less.',
  'down-right': 'Go down for the tens, then right for the ones.',
  'up-left': 'Go up for the tens, then left for the ones.',
};

function walkQuestion(ds: number[], say: string): Question {
  for (;;) {
    const d = pick(ds), n = int(1, 100), target = n + d;
    const tens = Math.round(d / 10);
    if (target < 1 || target > 100 || n + tens * 10 < 1 || n + tens * 10 > 100) continue;
    const kind = Math.abs(d) % 10 === 0 ? String(d) : d > 0 ? 'down-right' : 'up-left';
    return {
      key: `walk-${n}-${d}`,
      prompt: <Eqn><Num n={n} /> <Op>{d > 0 ? '+' : '−'}</Op> {Math.abs(d)} <Op>=</Op> ?</Eqn>,
      say,
      answer: {
        kind: 'custom', initial: walkStart(n), Input: SquareWalk,
        ready: (v: Walk) => v.at !== n,
        check: (v: Walk) => v.at === target,
        solution: walkTo(n, d),
      },
      explanation: WALK_EXPLAIN[kind],
    };
  }
}

let lastCut: CutTask | null = null; // task 1 asks about the rows cut in task 0

const make: ExerciseBlock = {
  id: 'make',
  points: [2, 1, 2, 1, 2],
  title: 'Make the hundred square',
  goal: 'Cut a long row of numbers after every ten and say which number lands under a marked one; then move a counter on the hundred square: one step down is 10 more.',
  thumb: (
    <svg className="icon" width="40" height="34" viewBox="0 0 40 34" aria-hidden="true">
      {[0, 1, 2, 3].map((k) => <rect key={k} x={2 + k * 9} y={3} width="8" height="8" rx="2" fill="#fff" stroke="#C9C5DD" strokeWidth="1.4" />)}
      {[0, 1, 2, 3].map((k) => <rect key={k} x={2 + k * 9} y={22} width="8" height="8" rx="2" fill={k === 1 ? '#FFC531' : '#fff'} stroke="#C9C5DD" strokeWidth="1.4" />)}
      <path d="M15 11v8m-3-3 3 3 3-3" fill="none" stroke="#4D7CFE" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  generate: (i) => {
    switch (i) {
      case 0: lastCut = cutTask(pick([2, 3] as const)); return cutQuestion(lastCut, false);
      case 1: return lastCut ? { ...cutQuestion(lastCut, true), follows: true } : cutQuestion(cutTask(2), true);
      case 2: return walkQuestion([10], WALK_SAY.first);
      case 3: return walkQuestion([-10, 20], WALK_SAY.again);
      // Only moves that go the same way for the tens and the ones (down and right, or up and left). A step of 9
      // (down, then one back) needs 9 = 10 − 1, which children can't do yet.
      default: return walkQuestion([11, 12, 21, -11, -12, -21], WALK_SAY.again);
    }
  },
};

/* ---------- level 4: the hundred square ---------- */

const SQUARE_RULE = 'In the hundred square, one step right is 1 more and one step left is 1 less. One step down is 10 more and one step up is 10 less.';

/** A piece of the hundred square around number n: a few boxes that really exist there. */
function pieceAround(n: number, shape: [number, number][]): { cells: { r: number; c: number; n: number }[]; origin: Origin } | null {
  const r0 = Math.floor((n - 1) / 10), c0 = (n - 1) % 10;
  const real = shape.map(([dr, dc]) => ({ R: r0 + dr, C: c0 + dc }));
  if (real.some(({ R, C }) => R < 0 || R > 9 || C < 0 || C > 9)) return null;
  const minR = Math.min(...real.map((x) => x.R)), minC = Math.min(...real.map((x) => x.C));
  return { cells: real.map(({ R, C }) => ({ r: R - minR, c: C - minC, n: R * 10 + C + 1 })), origin: { R: minR, C: minC } };
}

const SHAPES: [number, number][][] = [
  [[0, 0], [0, 1], [1, 0], [1, 1]], // square
  [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]], // plus
  [[0, 0], [1, 0], [2, 0], [2, 1]], // L
  [[0, 0], [0, 1], [0, 2], [1, 1]], // T
];

/** A piece with one number shown and one box asked; the asked box is `far` steps away at most. */
function pieceQuestion(key: string, far: number): Question {
  for (;;) {
    const n = int(12, 89);
    const shape = pick(SHAPES);
    const p = pieceAround(n, shape);
    if (!p) continue;
    const shown = 0; // the first box of every shape is the one we built it around
    const options = p.cells.map((x, i) => ({ x, i })).filter(({ x, i }) => i !== shown && Math.abs(x.r - p.cells[0].r) + Math.abs(x.c - p.cells[0].c) <= far);
    if (!options.length) continue;
    const ask = pick(options).i;
    const cells: PieceCell[] = p.cells.map((x, i) => ({ r: x.r, c: x.c, show: i === shown ? x.n : i === ask ? '?' : '' }));
    return {
      key: `${key}-${n}-${p.cells[ask].n}`,
      prompt: null,
      say: 'What number goes in the box with the question mark?',
      visual: <HundredPiece cells={cells} origin={p.origin} />,
      answer: { kind: 'number', value: p.cells[ask].n },
      explanation: SQUARE_RULE,
    };
  }
}

/** A counting pattern: start, step, and how many terms are shown. */
function sequence(steps: number[], missingMiddle = false): Question {
  for (;;) {
    const step = pick(steps);
    const start = Math.abs(step) === 5 && Math.random() < 0.6 ? int(1, 19) * 5 : int(1, 99);
    const terms = [0, 1, 2, 3].map((k) => start + k * step);
    if (terms.some((t) => t < 0 || t > 100)) continue;
    const ask = missingMiddle ? int(1, 2) : 3;
    const up = step > 0 ? 'up' : 'down';
    return {
      key: `seq-${start}-${step}-${String.fromCharCode(97 + ask)}`,
      prompt: <span className="q-seq">{terms.map((t, k) => <span key={k}>{k === ask ? '?' : t}{k < 3 ? ',' : ''}</span>)}</span>,
      say: missingMiddle ? 'What number is missing?' : 'What number comes next?',
      answer: { kind: 'number', value: terms[ask] },
      explanation: `The numbers go ${up} by ${Math.abs(step)} each time.`,
    };
  }
}

/** A piece with one wrong number: which one is it? */
function mistake(): Question {
  for (;;) {
    const n = int(12, 89);
    const p = pieceAround(n, pick(SHAPES));
    if (!p) continue;
    const wrongAt = int(1, p.cells.length - 1);
    const real = p.cells[wrongAt].n;
    // The usual slips: 1 where 10 was meant (or the other way), or the digits swapped.
    const { t, o } = split(real);
    const slip = pick([real + 1, real - 1, real + 10, real - 10, o * 10 + t].filter((x) => x !== real && x > 0 && x <= 100 && !p.cells.some((c) => c.n === x)));
    if (slip === undefined) continue;
    const cells: PieceCell[] = p.cells.map((x, i) => ({ r: x.r, c: x.c, show: i === wrongAt ? slip : x.n }));
    return {
      key: `mistake-${n}-${String.fromCharCode(97 + wrongAt)}-${slip}`,
      prompt: null,
      say: 'One number in this piece is wrong. Tap it.',
      answer: {
        kind: 'custom', initial: null,
        Input: (q: { value: number | null; onChange: (v: number | null) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => <PieceChoice cells={cells} origin={p.origin} {...q} />,
        ready: (v: number | null) => v !== null,
        check: (v: number | null) => v === wrongAt,
        solution: wrongAt,
      },
      explanation: `Check each box against its neighbours. ${SQUARE_RULE}`,
    };
  }
}

const square: ExerciseBlock = {
  id: 'square',
  points: [2, 2, 2, 2, 2],
  title: 'The hundred square',
  goal: 'Fill in pieces of the hundred square, count on and back in 1s, 2s, 5s and 10s, and spot the wrong number.',
  thumb: <span className="thumb-grid" aria-hidden="true">{[33, 34, 35, 43, 44, 45].map((n) => <i key={n}>{n}</i>)}</span>,
  generate: (i) => {
    switch (i % 5) {
      case 0: return pieceQuestion('piece', 1);
      case 1: return sequence([10, 5, 2, 1, -1, -10]);
      case 2: return mistake();
      case 3: return sequence([10, 5, 2, -2, -5, -10], true);
      default: return pieceQuestion('piece2', 2);
    }
  },
};

/* ---------- level 5: predict ---------- */

const MiddleIcon = () => (
  <svg className="icon" width="70" height="36" viewBox="0 0 70 36" aria-label="right in the middle">
    <path d="M4 24h62M6 17v14M64 17v14" stroke="#2B2A4C" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M27 3h16l-8 12z" fill="#4D7CFE" />
  </svg>
);
/** "same column as 7": a little column of boxes with the number at the top. */
const ColumnClue = ({ n }: { n: number }) => (
  <span className="qty q-col"><b>{n}</b><span aria-hidden="true">↓</span></span>
);

const predict: ExerciseBlock = {
  id: 'predict',
  points: [1, 1, 1, 2, 2],
  title: 'Which ten is closer?',
  goal: 'Say which ten a number is closer to, estimate a number on a line with no marks, and find a number from hundred-square clues.',
  thumb: <span className="thumb-num">≈?</span>,
  generate: (i) => {
    const k = i % 3;
    if (k === 0) {
      const t = int(1, 9), o = pick([1, 2, 3, 4, 5, 5, 6, 7, 8, 9]), n = t * 10 + o;
      const lo = t * 10, hi = lo + 10;
      return {
        key: `closer-${n}`,
        prompt: <><Num n={n} /> <Op>→</Op> {lo} <Op>or</Op> {hi}?</>,
        say: 'Which ten is it closer to? Or is it right in the middle?',
        answer: { kind: 'choice', options: [<b>{lo}</b>, <MiddleIcon />, <b>{hi}</b>], correct: o < 5 ? 0 : o === 5 ? 1 : 2 },
        explanation: 'Count the steps to each ten: the ten with fewer steps is closer. A number ending in 5 is right in the middle.',
      };
    }
    if (k === 1) {
      // Only the ends are labelled: estimate. Within 5 counts.
      const n = pick([int(11, 39), int(41, 59), int(61, 89)]);
      return {
        key: `estimate-${n}`,
        prompt: null,
        say: 'About what number is the arrow pointing to? You only need to be close.',
        visual: <NumberLine spec={{ from: 0, to: 100, tick: 50, label: 'ends', arrow: n }} />,
        answer: { kind: 'number', value: n, tolerance: 5 },
        explanation: 'The middle of the line is 50. Is the arrow before the middle or after it, and how far? Anything within 5 counts.',
      };
    }
    // Who am I? Same column (the ones digit) and between two tens (the tens digit).
    const c = int(1, 9), t = int(1, 8), n = t * 10 + c;
    return {
      key: `who-${n}`,
      prompt: <><ColumnClue n={c} /> <span className="qty">{t * 10} &lt; ? &lt; {t * 10 + 10}</span> <Op>→</Op> ?</>,
      say: `On the hundred square I’m in the same column as ${c}. I’m between ${t * 10} and ${t * 10 + 10}. Who am I?`,
      answer: { kind: 'number', value: n },
      explanation: 'All the numbers in a column end the same way, like 4, 14, 24 and 34. Find the one that is between the two tens.',
    };
  },
};

/* ---------- level 6: puzzle — number paths ---------- */

const PathIcon = ({ size = 34 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={3 + c * 15} y={3 + r * 15} width="12" height="12" rx="3" fill="#fff" stroke="#C9C5DD" strokeWidth="2" />))}
    <path d="M9 9h30v15H9v15h30" fill="none" stroke="#00BBD0" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* Sizes by question: 3 × 3 twice, then 3 × 4, then 4 × 4 twice; each shows a few more numbers than it strictly needs. */
const PATH_SIZES: [number, number, number][] = [[3, 3, 2], [3, 3, 1], [4, 3, 1], [4, 4, 2], [4, 4, 1]];

function pathQuestion(i: number): Question {
  const [w, h, extra] = PATH_SIZES[Math.min(i, PATH_SIZES.length - 1)];
  // Numbers that cross a ten, somewhere between 10 and 99.
  const first = int(1, 99 - w * h - 5) + int(0, 4);
  const puzzle: PathPuzzle = makePath(w, h, Math.max(10, first), extra);
  const solution = puzzle.solution.map(String);
  const initial = puzzle.solution.map((n, k) => (puzzle.given[k] ? String(n) : ''));
  return {
    key: `path-${solution.join('.')}`,
    prompt: null,
    say: 'Fill in the number path. Each number touches the next one: up, down, left or right.',
    answer: {
      kind: 'custom', initial,
      Input: (p: { value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) => <PathInput puzzle={puzzle} {...p} />,
      ready: (v: string[]) => v.every((x) => x !== ''),
      check: (v: string[]) => v.every((x, k) => Number(x) === puzzle.solution[k]),
      solution,
    },
    explanation: 'Start at the smallest number and find where the next one can go: it must touch the one before. When only one box fits, it goes there.',
  };
}

const path: ExerciseBlock = {
  id: 'path',
  points: [6, 6, 6, 6, 6],
  title: 'Number paths',
  goal: 'Fill in a grid so the numbers run in order as one path, each touching the next.',
  thumb: <PathIcon size={30} />,
  generate: (i) => pathQuestion(i),
};

/* ---------- stretch ---------- */

/** k × k blocks: a square number. */
function squareShape(k: number, colour: string): NumberCharacter {
  const blocks: Block[] = [];
  for (let y = 0; y < k; y++) for (let x = 0; x < k; x++) blocks.push({ x, y, fill: colour, border: darken(colour) });
  return { n: k * k, name: '', source: 'derived', width: k, height: k, blocks, note: '' };
}
/** A staircase of 1 + 2 + … + k blocks: a triangular number. */
function stairShape(k: number, colour: string): NumberCharacter {
  const blocks: Block[] = [];
  for (let x = 0; x < k; x++) for (let y = 0; y <= x; y++) blocks.push({ x, y, fill: colour, border: darken(colour) });
  return { n: (k * (k + 1)) / 2, name: '', source: 'derived', width: k, height: k, blocks, note: '' };
}

const stretchQuestions: (() => Question)[] = [
  // Tens and ones that need renaming, against a number with more tens.
  () => {
    const t = int(2, 7), o = int(11, 19), n = t * 10 + o, other = n + pick([-1, 1, -9, 9]);
    return signQuestion({
      key: `s-cmp-${t}-${o}-${other}`,
      left: { body: <span className="sc-expr"><Qty n={t} of="ten" /> <Op>+</Op> <Qty n={o} of="one" /></span> },
      right: { body: <Num n={other} /> },
      correct: signOf(n, other),
      say: 'Which sign goes in the circle? Careful!',
      explanation: `More than 9 ones: make a ten from 10 of them first. ${COMPARE_RULE}`,
    });
  },
  // A line marked in fives, with only the tens labelled: the arrow is on an unlabelled tick.
  () => {
    const n = pick([5, 15, 25, 35, 45]);
    return {
      key: `s-line-${n}`,
      prompt: null,
      say: 'What number is the arrow pointing to? Look at how big each step is.',
      visual: <NumberLine spec={{ from: 0, to: 50, tick: 5, label: 10, arrow: n }} />,
      answer: { kind: 'number', value: n },
      explanation: 'Between two labels there are two steps, so each step is 5.',
    };
  },
  // Counting back in fives from a number that doesn't end in 5 or 0.
  () => sequence([-5, 5, 9, 11]),
  // Growing squares: 1, 4, 9, 16 …
  () => {
    const k = int(4, 6);
    const terms = [1, 2, 3, 4, 5, 6].slice(0, k - 1);
    return {
      key: `s-squares-${k}`,
      prompt: <span className="q-seq">{terms.map((t) => <span key={t}>{t * t},</span>)} ?</span>,
      say: 'These numbers make squares. Which number makes the next square?',
      visual: <span className="shape-row">{terms.map((t) => <NumberCharacterView key={t} character={squareShape(t, UNIT[4])} unit={18} />)}</span>,
      answer: { kind: 'number', value: k * k },
      explanation: `The next square is ${k} rows of ${k}: ${k * k}.`,
    };
  },
  // Growing staircases: 1, 3, 6, 10 …
  () => {
    const k = int(4, 6);
    const terms = [1, 2, 3, 4, 5, 6].slice(0, k - 1);
    return {
      key: `s-stairs-${k}`,
      prompt: <span className="q-seq">{terms.map((t) => <span key={t}>{(t * (t + 1)) / 2},</span>)} ?</span>,
      say: 'These numbers make staircases. Which number makes the next staircase?',
      visual: <span className="shape-row">{terms.map((t) => <NumberCharacterView key={t} character={stairShape(t, UNIT[2])} unit={18} />)}</span>,
      answer: { kind: 'number', value: (k * (k + 1)) / 2 },
      explanation: `Each new staircase gets one more step. The next step has ${k} blocks: ${((k - 1) * k) / 2} + ${k} = ${(k * (k + 1)) / 2}.`,
    };
  },
  // A piece where the asked box is far from the shown one.
  () => pieceQuestion('s-piece', 3),
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  points: [2, 2, 2, 2, 2],
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: renamed tens to compare, lines that count in fives, odd counting steps, and growing squares and staircases.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

/* ---------- logic puzzles: seesaws ---------- */

/*
 * Seesaws (see "Logic puzzles" in docs/design-decisions.md): the heavier side of a seesaw goes down. The child drags
 * the things onto a staircase from the lightest (lowest step) to the heaviest. Putting comparisons together is the new
 * thing, so the maths is only ordering, with no numbers. In the starters the first things are towers of blocks: the
 * child can count them, and so finds out which way a seesaw tips; then the towers hide in bags.
 */
const SEESAW_SAY = 'Put them in order, from the lightest to the heaviest.';

function seesawQuestion(puzzle: SeesawPuzzle, explanation: string): Question {
  const n = puzzle.weights.length;
  const letter = (x: number) => 'abcdef'[x];
  const rank = (i: number) => (orderOf(puzzle) as number[]).indexOf(i);
  return {
    // A tower's blocks are numbers, and they are the example; a bag is only its place in the order, as a letter, and
    // the seesaws are letters too.
    key: `see-${puzzle.weights.map((w, i) => (puzzle.towers[i] ? w : letter(rank(i)))).join('-')}-${puzzle.pairs.map((p) => p.map(letter).join('')).join('')}`,
    prompt: null, // the seesaws are the whole task
    say: SEESAW_SAY,
    answer: {
      kind: 'custom',
      initial: Array(n).fill(null) as Placed,
      Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) => <SeesawInput puzzle={puzzle} {...p} />,
      ready: (v: Placed) => v.every((x) => x !== null),
      check: (v: Placed) => inOrder(puzzle, v),
      solution: orderOf(puzzle),
    },
    explanation,
  };
}

const SEE_TOWERS = 'The heavier side of a seesaw goes down. More blocks are heavier, so the smallest tower goes by the feather.';
const SEE_BAGS = 'The heavier side of a seesaw goes down. Find the bag that is lighter on every seesaw: it goes by the feather. Then find the next one.';
const SEE_ENDS = 'More blocks are heavier, so the small tower is the lightest and the big tower the heaviest. The seesaws tell where the bags go in between.';

const seesawStart: ExerciseBlock = {
  id: 'see-start',
  points: [3, 3, 4, 4, 4],
  title: 'Seesaw starters',
  goal: 'Logic: the heavier side of a seesaw goes down. Put three towers in order from the seesaws (they can be counted), then three bags (only the seesaws tell).',
  logic: true,
  thumb: <SeesawIcon size={42} />,
  generate: (i) => i < 2
    ? seesawQuestion(makeSeesaws({ n: 3, towers: 'all' }), SEE_TOWERS)
    : seesawQuestion(makeSeesaws({ n: 3, towers: 'none', extra: i === 4 }), SEE_BAGS),
};

const seesaw: ExerciseBlock = {
  id: 'seesaw',
  points: [4, 5, 5, 5, 5],
  title: 'Seesaws',
  goal: 'Logic: put four bags in order from three or four seesaws, putting comparisons together (red is heavier than blue, blue than green, so red is heaviest).',
  logic: true,
  thumb: <SeesawIcon size={42} />,
  generate: (i) => [
    () => seesawQuestion(makeSeesaws({ n: 3, towers: 'none' }), SEE_BAGS),
    () => seesawQuestion(makeSeesaws({ n: 4, towers: 'none' }), SEE_BAGS),
    () => seesawQuestion(makeSeesaws({ n: 4, towers: 'ends' }), SEE_ENDS),
    () => seesawQuestion(makeSeesaws({ n: 4, towers: 'none', extra: true }), SEE_BAGS),
    () => seesawQuestion(makeSeesaws({ n: 4, towers: 'none' }), SEE_BAGS),
  ][i](),
};

export const blocks: ExerciseBlock[] = [compare, seesawStart, line, make, square, seesaw, predict, path, stretch];

export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(41)} fill="#CFF3F7" /></svg>
    <MiniSquare size={40} />
  </span>
);
