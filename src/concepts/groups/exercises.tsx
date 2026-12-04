import { blobPath } from '../../kid/Blob';
import { pairs } from '../../practice/pairs';
import { int, pick, shuffle } from '../../practice/random';
import { Eqn, Op } from '../../practice/Equation';
import type { ExerciseBlock, Question } from '../../practice/types';
import { NumberLine } from '../number-line/NumberLine';
import {
  ArrayPicture, GroupsPicture, PlatesIcon, PlatesInput, RectIcon, RectanglesInput, TurnArray, madeUp, makeRectangles, rectanglesRight, sharedOut,
  type PlatesAnswer, type Rect, type RectPuzzle, type TurnAnswer,
} from './Groups';

/*
 * "Equal groups and arrays" (docs/curriculum.md, P1.6; the plan in docs/primary-1.md). Multiplication as equal groups
 * and arrays, division as sharing and grouping, written the German way: 3 · 4 = 12, 12 : 3 = 4 (spoken "times",
 * "shared by"). Totals stay within 40, groups of 2, 3, 4, 5 and 10.
 *
 * Changes to what the child knows, each made by hand first ("Show it before you change it"):
 *   adding the same number again is counting groups → Make equal groups, then Groups are adding again
 *   an array turned round is the same number         → Turn the array, then Arrays in numbers
 *   sharing makes equal groups                        → Share it out, then Share and group
 *
 * Earlier chapters woven in (the spiral): groups of ten are tens (Place value: 4 · 10 = 40), groups of two are doubles
 * (Crossing ten), counting in equal steps on the number line (Number line).
 *
 * The logic puzzle is Odd one out (Building Thinking Skills): three pictures show the same number grouped differently,
 * one doesn't. The puzzle is Cut into rectangles, with its own starters.
 */

type Verdict = 'right' | 'wrong' | null;
type InputProps<V> = { value: V; onChange: (v: V) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict };

const SIZES = [2, 3, 4, 5, 10];
/** `plates` groups of `each`, total within 40. */
function groups(sizes = SIZES, maxPlates = 5): { plates: number; each: number } {
  for (;;) {
    const each = pick(sizes), plates = int(2, maxPlates);
    if (plates * each <= 40) return { plates, each };
  }
}

const GROUPS_RULE = 'Count the blocks on one plate, then count on in the same step for every plate.';
const TIMES_RULE = 'Three times four means three groups of four: four, eight, twelve.';

/* ---------- level 1: count equal groups ---------- */

const count: ExerciseBlock = {
  id: 'count',
  title: 'Count equal groups',
  goal: 'Plates of blocks: how many plates, how many on each, how many in all; groups of ten are tens.',
  points: [1, 1, 2, 2, 2],
  thumb: <PlatesIcon />,
  generate: (i) => {
    const { plates, each } = i === 4 ? { plates: int(2, 4), each: 10 } : groups(i < 2 ? [2, 3, 4, 5] : SIZES, 4);
    const visual = <GroupsPicture plates={plates} each={each} />;
    switch (i) {
      case 0: return { key: `cg-plates-${plates}-${each}`, prompt: null, say: 'How many plates are there?', visual, answer: { kind: 'number', value: plates }, explanation: 'Count the plates, one by one.' };
      case 1: return { key: `cg-each-${plates}-${each}`, prompt: null, say: 'How many blocks are on each plate?', visual, answer: { kind: 'number', value: each }, explanation: 'Every plate has the same number of blocks. Count the blocks on one plate.' };
      case 4: return { key: `cg-tens-${plates}`, prompt: null, say: 'How many blocks are there in all?', visual, answer: { kind: 'number', value: plates * each }, explanation: 'Every plate holds ten: that is a ten on each plate. Count the tens.' };
      default: return { key: `cg-all-${plates}-${each}`, prompt: null, say: 'How many blocks are there in all?', visual, answer: { kind: 'number', value: plates * each }, explanation: GROUPS_RULE };
    }
  },
};

/* ---------- level 2: make equal groups (interactive) ---------- */

type MakeTask = { plates: number; each: number };

const make: ExerciseBlock = {
  id: 'make',
  title: 'Make equal groups',
  goal: 'Drag blocks onto plates until every plate has the same number; in the next task, say how many there are in all: 3 · 4 = 12.',
  points: [3, 1, 3, 1, 1],
  thumb: <PlatesIcon each={4} />,
  generate: pairs<MakeTask>(
    (i) => { const each = i < 2 ? pick([2, 3]) : pick([3, 4, 5]); return { plates: int(2, 4), each }; },
    ({ plates, each }) => ({
      key: `mk-${plates}-${each}`,
      prompt: null,
      say: `Put ${each} blocks on every plate.`,
      answer: {
        kind: 'custom', initial: { at: Array(plates * each).fill(-1), typed: '' } as PlatesAnswer,
        Input: (q: InputProps<PlatesAnswer>) => <PlatesInput plates={plates} total={plates * each} mode="make" ask={false} {...q} />,
        ready: (v: PlatesAnswer) => v.at.some((a) => a >= 0),
        check: (v: PlatesAnswer) => Array.from({ length: plates }, (_, p) => v.at.filter((a) => a === p).length).every((n) => n === each),
        solution: { at: madeUp(plates * each, plates, each), typed: '' } as PlatesAnswer,
      },
      explanation: 'Drag the blocks from the pile onto the plates, one at a time, until every plate has the same number.',
    }),
    ({ plates, each }) => ({
      key: `mk-ask-${plates}-${each}`,
      prompt: null,
      say: 'How many blocks are there in all?',
      answer: {
        kind: 'custom', initial: { at: madeUp(plates * each, plates, each), typed: '' } as PlatesAnswer,
        Input: (q: InputProps<PlatesAnswer>) => <PlatesInput plates={plates} total={plates * each} mode="make" ask {...q} />,
        ready: (v: PlatesAnswer) => v.typed !== '',
        check: (v: PlatesAnswer) => Number(v.typed) === plates * each,
        solution: { at: madeUp(plates * each, plates, each), typed: String(plates * each) } as PlatesAnswer,
      },
      explanation: GROUPS_RULE,
    }),
  ),
};

/* ---------- level 3: groups are adding again (known numbers first) ---------- */

const adding: ExerciseBlock = {
  id: 'adding',
  title: 'Groups are adding again',
  goal: 'The same number added again is equal groups: doubles first (2 + 2 + 2), then fives and tens, then 3 · 4 = 4 + 4 + 4.',
  points: [1, 1, 2, 2, 2],
  thumb: <span className="thumb-num">4+4+4</span>,
  generate: (i) => {
    const each = [2, 5, 10, 3, 4][i], plates = each === 10 ? int(2, 4) : int(2, each <= 3 ? 5 : 4);
    const sum = Array.from({ length: plates }, () => each);
    if (i < 3) {
      return {
        key: `ad-sum-${plates}-${each}`,
        prompt: <Eqn>{sum.map((n, k) => <span key={k}>{k > 0 && <Op>+</Op>} <b>{n}</b> </span>)}<Op>=</Op> ?</Eqn>,
        say: 'What number do you get?',
        visual: <GroupsPicture plates={plates} each={each} />,
        answer: { kind: 'number', value: plates * each },
        explanation: each === 2 ? 'Two and two is a double. Count on in twos.' : each === 10 ? 'Ten and ten are tens. Count the tens.' : 'Count on in fives: five, ten, fifteen.',
      };
    }
    return {
      key: `ad-times-${plates}-${each}`,
      prompt: <Eqn><b>{plates}</b> <Op>·</Op> <b>{each}</b> <Op>=</Op> {sum.map((n, k) => <span key={k}>{k > 0 && <Op>+</Op>} <b>{n}</b> </span>)}<Op>=</Op> ?</Eqn>,
      say: 'What number do you get?',
      answer: { kind: 'number', value: plates * each },
      explanation: TIMES_RULE,
    };
  },
};

/* ---------- logic: odd one out ---------- */

/*
 * Odd one out (Building Thinking Skills): four pictures, three show the same number of blocks, one doesn't. The child
 * finds the rule (the same number, grouped in different ways) by themselves. Starters: the odd one is easy to see (same
 * pictures, one plate different); then the same number grouped differently, and one that isn't. Puzzles mix plates,
 * arrays and number sentences, and the odd one is only one or two away.
 */
type Pic = { kind: 'plates' | 'array' | 'times'; a: number; b: number };
const picOf = (p: Pic) => (p.kind === 'plates' ? <GroupsPicture plates={p.a} each={p.b} /> : p.kind === 'array' ? <ArrayPicture rows={p.a} cols={p.b} unit={22} /> : <span className="gp-times">{p.a} · {p.b}</span>);
const pairsOf = (n: number) => Array.from({ length: n }, (_, a) => a + 1).filter((a) => a >= 2 && n % a === 0 && n / a >= 2 && n / a <= 10 && a <= 5).map((a) => [a, n / a] as [number, number]);

function oddQuestion(level: 0 | 1 | 2 | 3): Question {
  for (;;) {
    const n = pick([6, 8, 10, 12, 12, 15, 16, 18, 20, 24]);
    const ways = pairsOf(n);
    let same: Pic[], odd: Pic;
    if (level === 0) {
      const [a, b] = pick(ways);
      same = [0, 1, 2].map(() => ({ kind: 'plates' as const, a, b }));
      odd = { kind: 'plates', a, b: b + pick([-1, 1]) };
    } else if (level === 1) {
      if (ways.length < 2) continue;
      same = shuffle(ways).slice(0, 3).map(([a, b]) => ({ kind: 'plates' as const, a, b }));
      while (same.length < 3) same.push({ kind: 'plates', a: same[0].b <= 5 ? same[0].b : same[0].a, b: same[0].b <= 5 ? same[0].a : same[0].b });
      const [a, b] = pick(ways); odd = { kind: 'plates', a, b: b + pick([1, 2]) };
    } else {
      if (ways.length < 2) continue;
      const kinds: Pic['kind'][] = level === 2 ? ['plates', 'array', 'array'] : ['plates', 'array', 'times'];
      same = shuffle(ways).concat(ways).slice(0, 3).map(([a, b], k) => ({ kind: kinds[k], a, b }));
      const [a, b] = pick(ways); odd = { kind: pick(kinds), a, b: b + (level === 3 ? pick([-1, 1]) : pick([1, 2])) };
    }
    if (odd.a * odd.b === n || odd.b < 1) continue;
    const order = shuffle([0, 1, 2, 3]);
    const all = [odd, ...same];
    return {
      key: `odd-${'abcd'[level]}-${n}-${odd.a}x${odd.b}-${all.map((p) => p.kind[0]).join('')}`,
      example: `${level}:${n}`,
      prompt: null,
      say: 'Which one is the odd one out?',
      answer: { kind: 'choice', options: order.map((k) => <span className="gp-opt">{picOf(all[k])}</span>), correct: order.indexOf(0) },
      explanation: 'Three of them have the same number of blocks, just grouped in different ways. Count each one: the odd one has a different number.',
    };
  }
}

const oddStart: ExerciseBlock = {
  id: 'odd-start',
  title: 'Odd one out starters',
  goal: 'Logic: four pictures of groups, three alike, one not. First the same pictures with one plate different, then the same number grouped differently.',
  logic: true,
  points: [2, 2, 3, 3, 3],
  thumb: <span className="thumb-num">?</span>,
  generate: (i) => oddQuestion(i < 2 ? 0 : 1),
};

const odd: ExerciseBlock = {
  id: 'odd',
  title: 'Odd one out',
  goal: 'Logic: plates, arrays and number sentences of the same number, and one that is one or two away: find it.',
  logic: true,
  points: [3, 3, 4, 4, 4],
  thumb: <span className="thumb-num">?!</span>,
  generate: (i) => oddQuestion(i < 2 ? 2 : 3),
};

/* ---------- level 5: rows and columns ---------- */

function arrayDims(): { rows: number; cols: number } {
  for (;;) { const rows = int(2, 5), cols = int(2, 8); if (rows * cols <= 40 && rows !== cols) return { rows, cols }; }
}

const rows: ExerciseBlock = {
  id: 'rows',
  title: 'Rows and columns',
  goal: 'Arrays: how many rows, how many in a row, how many in all; counting in steps along the rows, as on the number line.',
  points: [1, 1, 2, 2, 2],
  thumb: <ArrayPicture rows={3} cols={4} unit={7} />,
  generate: (i) => {
    const { rows: r, cols: c } = arrayDims();
    const visual = <ArrayPicture rows={r} cols={c} />;
    switch (i) {
      case 0: return { key: `ar-rows-${r}-${c}`, prompt: null, say: 'How many rows are there?', visual, answer: { kind: 'number', value: r }, explanation: 'A row goes across. Count the rows from the top down.' };
      case 1: return { key: `ar-cols-${r}-${c}`, prompt: null, say: 'How many blocks are in each row?', visual, answer: { kind: 'number', value: c }, explanation: 'Every row has the same number. Count one row.' };
      case 4: {
        // counting in steps on the number line (Number line), as many steps as rows
        const step = pick([2, 5, 10]), n = int(2, step === 10 ? 4 : 5);
        return {
          key: `ar-line-${n}-${step}`,
          prompt: <Eqn><b>{n}</b> <Op>·</Op> <b>{step}</b> <Op>=</Op> ?</Eqn>,
          say: 'Count in equal steps along the line. Where do you land?',
          visual: <NumberLine spec={{ from: 0, to: step * 5, tick: step === 10 ? 10 : step, label: step === 2 ? 2 : step, arrow: step }} />,
          answer: { kind: 'number', value: n * step },
          explanation: `Each step is the same size. Count the steps: ${n} steps of ${step}.`,
        };
      }
      default: return { key: `ar-all-${r}-${c}`, prompt: null, say: 'How many blocks are there in all?', visual, answer: { kind: 'number', value: r * c }, explanation: 'Count one row, then count on by a row for every row.' };
    }
  },
};

/* ---------- level 6: turn the array (interactive) ---------- */

type TurnTask = { rows: number; cols: number };

const turn: ExerciseBlock = {
  id: 'turn',
  title: 'Turn the array',
  goal: 'Drag the array’s corner to turn it a quarter turn; in the next task, say how many blocks there are now: 3 · 4 and 4 · 3 are the same number.',
  points: [2, 1, 2, 1, 1],
  thumb: <span className="thumb-num">3·4=4·3</span>,
  generate: pairs<TurnTask>(
    () => arrayDims(),
    ({ rows: r, cols: c }) => ({
      key: `tn-${r}-${c}`,
      prompt: null,
      say: 'Drag the knob round to turn the blocks.',
      answer: {
        kind: 'custom', initial: { turned: false, typed: '' } as TurnAnswer,
        Input: (q: InputProps<TurnAnswer>) => <TurnArray rows={r} cols={c} ask={false} {...q} />,
        ready: (v: TurnAnswer) => v.turned,
        check: (v: TurnAnswer) => v.turned,
        solution: { turned: true, typed: '' } as TurnAnswer,
      },
      explanation: 'Pick up the round knob at the corner and drag it round: the blocks turn a quarter turn.',
    }),
    ({ rows: r, cols: c }) => ({
      key: `tn-ask-${r}-${c}`,
      prompt: null,
      say: 'How many blocks are there now?',
      answer: {
        kind: 'custom', initial: { turned: true, typed: '' } as TurnAnswer,
        Input: (q: InputProps<TurnAnswer>) => <TurnArray rows={r} cols={c} ask {...q} />,
        ready: (v: TurnAnswer) => v.typed !== '',
        check: (v: TurnAnswer) => Number(v.typed) === r * c,
        solution: { turned: true, typed: String(r * c) } as TurnAnswer,
      },
      explanation: 'Turning the blocks doesn’t add or take away any. The rows became columns, but it is the same number.',
    }),
  ),
};

/* ---------- level 7: arrays in numbers ---------- */

const times: ExerciseBlock = {
  id: 'times',
  title: 'Arrays in numbers',
  goal: 'Multiplication in numbers: 3 · 4 = ? with and without the array, turned round (4 · 3), tens (4 · 10) and the missing number of groups.',
  points: [1, 2, 2, 2, 2],
  thumb: <span className="thumb-num">3·4</span>,
  generate: (i) => {
    const { rows: r, cols: c } = arrayDims();
    switch (i) {
      case 0: return { key: `tm-pic-${r}-${c}`, prompt: <Eqn><b>{r}</b> <Op>·</Op> <b>{c}</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', visual: <ArrayPicture rows={r} cols={c} />, answer: { kind: 'number', value: r * c }, explanation: 'Count one row, then count on by a row for every row.' };
      case 1: return { key: `tm-num-${r}-${c}`, prompt: <Eqn><b>{r}</b> <Op>·</Op> <b>{c}</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: r * c }, explanation: TIMES_RULE };
      case 2: return { key: `tm-turn-${r}-${c}`, prompt: <><Eqn><b>{r}</b> <Op>·</Op> <b>{c}</b> <Op>=</Op> <b>{r * c}</b></Eqn> <Op>→</Op> <Eqn><b>{c}</b> <Op>·</Op> <b>{r}</b> <Op>=</Op> ?</Eqn></>, say: 'Use the first fact to find the missing number.', answer: { kind: 'number', value: r * c }, explanation: 'Turn the array round: the rows become columns, and it is the same number.' };
      case 3: { const t = int(2, 4); return { key: `tm-tens-${t}`, prompt: <Eqn><b>{t}</b> <Op>·</Op> <b>10</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: t * 10 }, explanation: 'Groups of ten are tens. Count the tens.' }; }
      default: return { key: `tm-miss-${r}-${c}`, prompt: <Eqn>? <Op>·</Op> <b>{c}</b> <Op>=</Op> <b>{r * c}</b></Eqn>, say: 'How many groups are there?', answer: { kind: 'number', value: r }, explanation: 'Count on in steps of the group until you reach the number. Count the steps.' };
    }
  },
};

/* ---------- level 8: share it out (interactive) ---------- */

type ShareTask = { plates: number; each: number };

const share: ExerciseBlock = {
  id: 'share',
  title: 'Share it out',
  goal: 'Share all the blocks out onto the plates so every plate has the same; in the next task, say how many are on each plate: 12 : 3 = 4.',
  points: [3, 1, 3, 1, 1],
  thumb: <PlatesIcon each={2} />,
  generate: pairs<ShareTask>(
    (i) => ({ plates: i < 2 ? 2 : int(2, 4), each: int(2, i < 2 ? 4 : 5) }),
    ({ plates, each }) => ({
      key: `sh-${plates * each}-${plates}`,
      prompt: null,
      say: 'Share all the blocks out, so every plate has the same.',
      answer: {
        kind: 'custom', initial: { at: Array(plates * each).fill(-1), typed: '' } as PlatesAnswer,
        Input: (q: InputProps<PlatesAnswer>) => <PlatesInput plates={plates} total={plates * each} mode="share" ask={false} {...q} />,
        ready: (v: PlatesAnswer) => v.at.every((a) => a >= 0),
        check: (v: PlatesAnswer) => Array.from({ length: plates }, (_, p) => v.at.filter((a) => a === p).length).every((n) => n === each),
        solution: { at: sharedOut(plates * each, plates), typed: '' } as PlatesAnswer,
      },
      explanation: 'Give one block to every plate, then another to every plate, and so on, until the pile is empty.',
    }),
    ({ plates, each }) => ({
      key: `sh-ask-${plates * each}-${plates}`,
      prompt: null,
      say: 'How many blocks are on each plate?',
      answer: {
        kind: 'custom', initial: { at: sharedOut(plates * each, plates), typed: '' } as PlatesAnswer,
        Input: (q: InputProps<PlatesAnswer>) => <PlatesInput plates={plates} total={plates * each} mode="share" ask {...q} />,
        ready: (v: PlatesAnswer) => v.typed !== '',
        check: (v: PlatesAnswer) => Number(v.typed) === each,
        solution: { at: sharedOut(plates * each, plates), typed: String(each) } as PlatesAnswer,
      },
      explanation: 'Every plate has the same now. Count the blocks on one plate.',
    }),
  ),
};

/* ---------- level 9: share and group ---------- */

const shareGroup: ExerciseBlock = {
  id: 'share-group',
  title: 'Share and group',
  goal: 'Division as sharing (15 shared by 3: how many each?) and as grouping (15 in groups of 5: how many groups?), with pictures, then numbers.',
  points: [2, 2, 2, 2, 2],
  thumb: <span className="thumb-num">12:3</span>,
  generate: (i) => {
    const { plates, each } = groups([2, 3, 4, 5, 10], 5);
    const n = plates * each;
    switch (i) {
      case 0: return { key: `sg-pic-${n}-${plates}`, prompt: <Eqn><b>{n}</b> <Op>:</Op> <b>{plates}</b> <Op>=</Op> ?</Eqn>, say: 'The blocks are shared out. How many are on each plate?', visual: <GroupsPicture plates={plates} each={each} />, answer: { kind: 'number', value: each }, explanation: 'The blocks are shared out already. Count the blocks on one plate.' };
      case 1: return { key: `sg-groups-${n}-${each}`, prompt: <Eqn><b>{n}</b> <Op>:</Op> <b>{each}</b> <Op>=</Op> ?</Eqn>, say: 'How many groups can you make?', visual: <ArrayPicture rows={plates} cols={each} />, answer: { kind: 'number', value: plates }, explanation: 'Every row is one group. Count the rows.' };
      case 2: return { key: `sg-share-${n}-${plates}`, prompt: <Eqn><b>{n}</b> <Op>:</Op> <b>{plates}</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: each }, explanation: 'Sharing undoes the groups: which number of plates times what makes it? Count on in steps of the plates until you reach the number.' };
      case 3: return { key: `sg-use-${n}-${plates}`, prompt: <><Eqn><b>{plates}</b> <Op>·</Op> <b>{each}</b> <Op>=</Op> <b>{n}</b></Eqn> <Op>→</Op> <Eqn><b>{n}</b> <Op>:</Op> <b>{plates}</b> <Op>=</Op> ?</Eqn></>, say: 'Use the first fact to find the missing number.', answer: { kind: 'number', value: each }, explanation: 'If three groups of four make twelve, twelve shared by three is four.' };
      default: return { key: `sg-group-${n}-${each}`, prompt: <Eqn><b>{n}</b> <Op>:</Op> <b>{each}</b> <Op>=</Op> ?</Eqn>, say: 'How many groups can you make?', answer: { kind: 'number', value: plates }, explanation: 'Count on in steps of the group until you reach the number. The number of steps is the number of groups.' };
    }
  },
};

/* ---------- predict: will it work? ---------- */

const WORK_OPTIONS = [
  <span className="gp-opt-word">✓ Yes</span>,
  <span className="gp-opt-word">✗ No, some are left over</span>,
  <span className="gp-opt-word">— Only as one row</span>,
];

/** A row of `n` blocks, small enough to sit in the prompt. */
const row = (n: number) => <ArrayPicture rows={1} cols={n} unit={n > 20 ? 12 : 16} />;

function willItWork(): Question {
  if (Math.random() < 0.35) {
    // can it make a rectangle at all? the numbers that can only stand in one row
    const n = pick([7, 11, 13, 17, 19, 5, 12, 15, 18, 20]);
    const prime = [5, 7, 11, 13, 17, 19].includes(n);
    return {
      key: `wk-rect-${n}`,
      prompt: <span className="gp-times">{row(n)}</span>,
      say: 'Can these blocks stand in more than one equal row?',
      answer: { kind: 'choice', options: WORK_OPTIONS, correct: prime ? 2 : 0 },
      explanation: prime ? 'Try two rows, three rows, four rows: there is always one left over. These blocks can only stand in one long row.' : 'Try two rows or three rows: one of them comes out even, so they make a rectangle.',
    };
  }
  const r = pick([2, 3, 4, 5]);
  const n = int(r * 2, Math.min(40, r * 8));
  return {
    key: `wk-rows-${n}-${r}`,
    prompt: <span className="gp-times">{row(n)} <Op>:</Op> <b>{r}</b></span>,
    say: `Can these blocks stand in ${r} equal rows?`,
    answer: { kind: 'choice', options: WORK_OPTIONS.slice(0, 2), correct: n % r === 0 ? 0 : 1 },
    explanation: 'Count on in steps of the number of rows. If you land on the number of blocks, the rows come out even; if not, some are left over.',
  };
}

const predict: ExerciseBlock = {
  id: 'predict',
  title: 'Will it work?',
  goal: 'Predict: can 15 blocks stand in 3 equal rows? Yes, no (some left over), or only as one row (13 can never make a rectangle).',
  points: [2, 2, 2, 2, 2],
  thumb: <span className="thumb-num">▦?</span>,
  generate: () => willItWork(),
};

/* ---------- puzzle: cut into rectangles ---------- */

function rectQuestion(puzzle: RectPuzzle, starter: boolean): Question {
  const missing = puzzle.solution.filter((r) => !puzzle.given.some((g) => g.x === r.x && g.y === r.y && g.w === r.w && g.h === r.h));
  return {
    key: `rc-${puzzle.w}x${puzzle.h}-${puzzle.numbers.map((n) => `${n.n}`).join('-')}-${puzzle.numbers.map((n) => 'abcdefghijklmnopqrstuvwxy'[n.x + n.y * puzzle.w]).join('')}`,
    example: `${puzzle.numbers.map((n) => `${n.x}${n.y}${n.n}`).join('.')}`,
    prompt: null,
    say: starter ? 'Drag across the squares to finish cutting the grid into rectangles.' : 'Cut the grid into rectangles. Drag across the squares to draw each one.',
    answer: {
      kind: 'custom', initial: [] as Rect[],
      Input: (p: InputProps<Rect[]>) => <RectanglesInput puzzle={puzzle} {...p} />,
      ready: (v: Rect[]) => v.length > 0,
      check: (v: Rect[]) => rectanglesRight(puzzle, v),
      solution: missing,
    },
    explanation: 'Every rectangle holds one number, and the number tells how many squares it has. Start with the numbers that fit only one way.',
  };
}

const rectStart: ExerciseBlock = {
  id: 'rect-start',
  title: 'Rectangle starters',
  goal: 'A small grid nearly cut into rectangles: each holds one number, its number of squares. Draw the last one, then the last two or three.',
  points: [2, 2, 3, 4, 5],
  thumb: <RectIcon />,
  generate: (i) => {
    const p = makeRectangles(4, 3, 0, 6);
    const keep = Math.max(0, p.solution.length - [1, 1, 2, 3, 3][i]);
    return rectQuestion({ ...p, given: p.solution.slice(0, keep) }, true);
  },
};

const rect: ExerciseBlock = {
  id: 'rect',
  title: 'Cut into rectangles',
  goal: 'Cut whole grids into rectangles, each holding one number equal to its squares; later grids where a 6 can be 2 · 3 or 3 · 2 but only one fits.',
  points: [5, 5, 6, 6, 7],
  thumb: <RectIcon />,
  generate: (i) => rectQuestion(i < 2 ? makeRectangles(4, 3, 0, 6) : i < 4 ? makeRectangles(4, 4, 0, 6) : makeRectangles(5, 4, 0, 8), false),
};

/* ---------- stretch ---------- */

const stretchQuestions: (() => Question)[] = [
  () => { const { rows: r, cols: c } = arrayDims(); return { key: `s-same-${r}-${c}`, prompt: <Eqn><b>{r}</b> <Op>·</Op> <b>{c}</b> <Op>=</Op> <b>{c}</b> <Op>·</Op> ?</Eqn>, say: 'What number makes both sides the same? Careful!', answer: { kind: 'number', value: r }, explanation: 'Turning the array round gives the same number: the two numbers just swap places.' }; },
  () => { const t = int(2, 4), o = int(1, 9); return { key: `s-tens-${t}-${o}`, prompt: <Eqn><b>{t}</b> <Op>·</Op> <b>10</b> <Op>+</Op> <b>{o}</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: t * 10 + o }, explanation: 'Groups of ten are tens, and the rest are ones: tens and ones make the number.' }; },
  () => { const d = int(3, 9); return { key: `s-double-${d}`, prompt: <Eqn><b>{d}</b> <Op>·</Op> <b>2</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: d * 2 }, explanation: 'Two groups of a number is its double.' }; },
  () => { const n = pick([12, 18, 20, 24]); return { key: `s-ways-${n}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>2</b> <Op>·</Op> ? <Op>=</Op> <b>3</b> <Op>·</Op> ?</Eqn>, say: 'What number goes in the first box?', answer: { kind: 'number', value: n / 2 }, explanation: 'Two equal groups are half the number each.' }; },
  () => rectQuestion(makeRectangles(5, 4, 0, 8), false),
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: both sides of =, tens and ones as groups, doubles as groups of two, two ways to make the same number, a bigger rectangle puzzle.',
  stretch: true,
  points: [3, 3, 3, 3, 3],
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

export const blocks: ExerciseBlock[] = [count, make, adding, oddStart, rows, turn, times, share, shareGroup, odd, predict, rectStart, rect, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(53)} fill="#FFE1E6" /></svg>
    <ArrayPicture rows={3} cols={4} unit={9} />
  </span>
);
