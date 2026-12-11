import { blobPath } from '../../kid/Blob';
import { Eqn, Op } from '../../practice/Equation';
import { pairs } from '../../practice/pairs';
import { int, pick, shuffle } from '../../practice/random';
import { signOf, signQuestion } from '../../practice/SignChoice';
import type { ExerciseBlock, Question } from '../../practice/types';
import {
  CM, DrawLineInput, GuessPicture, LineUpInput, MazeIcon, MazeInput, MeasurePicture, PathOption, PathsIcon, PathsPicture, RibbonsPicture, RulerIcon, THINGS, Thing, ThingIcon, TwoThings,
  makeMaze, pathLength, randomPath, span, type Maze, type Pt, type ThingKind,
} from './Length';

/*
 * "Length in centimetres" (docs/curriculum.md, P1.8; the plan in docs/primary-1.md). A ruler is a number line made of
 * 1-cm cubes (Number line, P1.2). Lengths are written with a space: 12 cm; within 30 cm, adding and taking away lengths
 * within 100 (P1.5).
 *
 * Changes to what the child knows, each made by hand first ("Show it before you change it"):
 *   measuring starts at zero, not at the end of the ruler   → Line it up (then: how long is it?)
 *   a length stays the same wherever it's moved              → Line it up moves it from where it was; the first
 *                                                              explainer moves the pencil off zero; then Not at zero
 *                                                              (known small numbers first)
 *
 * Earlier chapters woven in (the spiral): counting on (P1.2), comparing with the signs (P1.2), how much more (P1.3,
 * P1.7: how much longer?), halves (P1.4: a ribbon cut in half), adding within 100 (P1.5).
 *
 * The logic puzzle is Wiggly lines; the puzzle is Measure maze, with its own starters.
 */

const HOW_LONG = 'How many centimetres long is it?';
const thing = (): ThingKind => pick(THINGS);
/** Pencils and crayons need a few centimetres for their tips; nails and straws can be short. */
const minLen = (k: ThingKind) => (k === 'pencil' || k === 'crayon' ? 3 : 2);

/* ---------- level 1: count the centimetres ---------- */

const count: ExerciseBlock = {
  id: 'count',
  title: 'Count the centimetres',
  goal: 'Something next to a row of 1-cm cubes: how many centimetres long is it?',
  points: [1, 1, 1, 2, 2],
  thumb: <ThingIcon kind="pencil" />,
  generate: (i) => {
    const kind = thing(), len = int(Math.max(minLen(kind), i < 3 ? 3 : 9), i < 3 ? 9 : 14);
    return {
      key: `ct-${len}-${kind}`, prompt: null, say: HOW_LONG, visual: <MeasurePicture kind={kind} len={len} to={len} cubes />,
      answer: { kind: 'number', value: len }, explanation: 'Each cube is one centimetre. Count the cubes along it.',
    };
  },
};

/* ---------- level 2: line it up (interactive) ---------- */

type LineTask = { kind: ThingKind; len: number; start: number };
const TO = 15;

const lineUp: ExerciseBlock = {
  id: 'line-up',
  title: 'Line it up',
  goal: 'Drag the pencil along the ruler until it starts at zero; in the next task, read how long it is.',
  points: [2, 1, 2, 1, 1],
  thumb: <RulerIcon />,
  generate: pairs<LineTask>(
    () => { const kind = thing(), len = int(Math.max(3, minLen(kind)), 10); return { kind, len, start: int(2, TO - len) }; },
    ({ kind, len, start }) => ({
      key: `lu-${len}-${start}-${kind}`, prompt: null, say: 'Drag it so it starts at zero.',
      answer: {
        kind: 'custom', initial: start,
        Input: (q: { value: number; onChange: (v: number) => void; disabled: boolean }) => <LineUpInput kind={kind} len={len} to={TO} {...q} />,
        ready: (v: number) => v !== start, check: (v: number) => v === 0, solution: 0,
      },
      explanation: 'Pick it up and slide it along until its end is at the zero on the ruler.',
    }),
    ({ kind, len }) => ({
      key: `lu-ask-${len}-${kind}`, prompt: null, say: HOW_LONG, visual: <MeasurePicture kind={kind} len={len} to={TO} />,
      answer: { kind: 'number', value: len }, explanation: 'It starts at zero, so the number at its other end is how long it is. Moving it didn’t make it any longer.',
    }),
  ),
};

/* ---------- level 3: read the ruler ---------- */

const read: ExerciseBlock = {
  id: 'read',
  title: 'Read the ruler',
  goal: 'Things starting at zero: read the number at the other end; later the ruler has numbers only at 0, 5, 10 and 15.',
  points: [1, 1, 1, 2, 2],
  thumb: <ThingIcon kind="crayon" />,
  generate: (i) => {
    const kind = thing(), len = int(minLen(kind), 14), every = i < 3 ? 1 : 5;
    if (every === 5 && len % 5 === 0) return read.generate(i);
    return {
      key: `rd-${len}-${every}-${kind}`, prompt: null, say: HOW_LONG, visual: <MeasurePicture kind={kind} len={len} to={15} every={every} />,
      answer: { kind: 'number', value: len }, explanation: every === 1 ? 'It starts at zero. Read the number at its other end.' : 'It starts at zero. Find the nearest number on the ruler and count on the marks from there.',
    };
  },
};

/* ---------- logic: wiggly lines ---------- */

/*
 * Wiggly lines (Beast Academy's path puzzles): paths on dot grids, one centimetre a step. Which is longer? A path that
 * turns a lot looks short, because its ends are close; one that goes straight looks long. Count the steps. Starters:
 * two paths, a straight one and a wiggly one. Puzzles: three paths, the longest; then two that may be the same.
 */
export const COLS = 7, ROWS = 5;
export function pathPair(lens: number[]): Pt[][] {
  // the longest path is the wiggliest (ends closest together); the shortest goes most straight
  const order = lens.map((l, k) => ({ l, k })).sort((a, b) => b.l - a.l);
  for (let tries = 0; ; tries++) {
    const paths: Pt[][] = [];
    for (const { l } of order) {
      const p = randomPath(l, COLS, ROWS, paths.length === 0 ? 0.8 : 0.1);
      if (!p) break;
      paths.push(p);
    }
    if (paths.length < lens.length) continue;
    // the longer the path, the closer its ends: it must look shorter than it is (given up after a while, so it always finishes)
    if (tries < 300 && paths.some((p, k) => k > 0 && span(p) <= span(paths[k - 1]))) continue;
    const out: Pt[][] = [];
    order.forEach(({ k }, j) => { out[k] = paths[j]; });
    return out;
  }
}

function wigglyQuestion(kind: 'two' | 'three' | 'same'): Question {
  if (kind === 'three') {
    const lens = shuffle([int(4, 5), int(6, 7), int(8, 10)]);
    const paths = pathPair(lens);
    const longest = lens.indexOf(Math.max(...lens));
    return {
      key: `wg-three-${lens.join('-')}`, prompt: <PathsPicture paths={paths} cols={COLS} rows={ROWS} />, say: 'Which path is the longest?',
      answer: { kind: 'choice', options: [0, 1, 2].map((k) => <PathOption k={k} />), correct: longest },
      explanation: 'Every step from one dot to the next is one centimetre. Count the steps along each path, not how far apart its ends are.',
    };
  }
  const a = int(4, 8), b = kind === 'same' && Math.random() < 0.5 ? a : a + pick([-3, -2, -1, 1, 2, 3]);
  if (b < 3) return wigglyQuestion(kind);
  const lens = [a, b];
  const paths = a === b ? [randomPath(a, COLS, ROWS, 0.8)!, randomPath(b, COLS, ROWS, 0.05)!] : pathPair(lens);
  if (!paths[0] || !paths[1]) return wigglyQuestion(kind);
  return {
    key: `wg-${kind}-${a}-${b}`, prompt: <PathsPicture paths={paths} cols={COLS} rows={ROWS} />, say: 'Which path is longer?',
    answer: { kind: 'choice', options: [<PathOption k={0} />, <PathOption k={1} />, <span className="ln-opt-word">=</span>], correct: a === b ? 2 : a > b ? 0 : 1 },
    explanation: 'Every step from one dot to the next is one centimetre. Count the steps along each path.',
  };
}

const wigglyStart: ExerciseBlock = {
  id: 'wiggly-start',
  title: 'Wiggly lines starters',
  goal: 'Logic: two paths on dot grids, one centimetre a step: which is longer? The wiggly one is longer than it looks.',
  logic: true,
  points: [2, 2, 2, 3, 3],
  thumb: <PathsIcon />,
  generate: () => wigglyQuestion('two'),
};

const wiggly: ExerciseBlock = {
  id: 'wiggly',
  title: 'Wiggly lines',
  goal: 'Logic: the longest of three paths that look different; then two paths that may be just as long.',
  logic: true,
  points: [3, 3, 3, 3, 3],
  thumb: <PathsIcon />,
  generate: (i) => wigglyQuestion(i < 3 ? 'three' : 'same'),
};

/* ---------- level 5: not at zero ---------- */

const notZero: ExerciseBlock = {
  id: 'not-zero',
  title: 'Not at zero',
  goal: 'Things that don’t start at zero: small numbers first (from 2 to 6), then from 7 to 15, then 15 − 7 = ?: count the spaces, not the marks.',
  points: [1, 1, 2, 2, 2],
  thumb: <span className="thumb-num">3→9</span>,
  generate: (i) => {
    const kind = thing();
    const small = i < 2, to = small ? 10 : 20;
    const len = int(Math.max(minLen(kind), small ? 2 : 4), small ? 5 : 10), start = int(small ? 1 : 3, to - len);
    const pic = <MeasurePicture kind={kind} len={len} start={start} to={to} />;
    if (i === 3) {
      return {
        key: `nz-take-${start}-${start + len}-${kind}`, prompt: <Eqn><b>{start + len}</b> <Op>−</Op> <b>{start}</b> <Op>=</Op> ?</Eqn>, say: HOW_LONG, visual: pic,
        answer: { kind: 'number', value: len }, explanation: 'Take the number at the start away from the number at the end.',
      };
    }
    return {
      key: `nz-${start}-${start + len}-${kind}`, prompt: null, say: HOW_LONG, visual: pic,
      answer: { kind: 'number', value: len }, explanation: 'It doesn’t start at zero. Count the spaces from its start to its end, not the marks.',
    };
  },
};

/* ---------- level 6: longer or shorter? ---------- */

const COMPARE = 'The longer one goes further along the ruler. Chomp always opens his mouth to the bigger number.';

const compare: ExerciseBlock = {
  id: 'compare',
  title: 'Longer or shorter?',
  goal: 'Compare two lengths with the signs (6 cm ○ 9 cm), then how many centimetres longer, from a picture and in numbers.',
  points: [1, 1, 2, 2, 2],
  thumb: <span className="thumb-num">&lt; cm</span>,
  generate: (i) => {
    const [ka, kb] = shuffle(THINGS);
    const a = int(3, 14), b = a + pick([-5, -3, -2, -1, 1, 2, 3, 5, 0]);
    if (b < 3 || b > 14 || (i >= 2 && a === b)) return compare.generate(i);
    if (i < 2) {
      const unit = 14;
      const pic = (k: ThingKind, l: number) => <svg className="ln" width={l * unit + 4} height={24} viewBox={`-2 -14 ${l * CM + 4} 28`} preserveAspectRatio="xMinYMid meet" style={{ width: l * unit + 4 }} aria-hidden="true"><Thing kind={k} len={l} /></svg>;
      return signQuestion({
        key: `cp-${a}-${b}`,
        left: { body: <b className="ln-len">{a} cm</b>, pic: i === 0 ? pic(ka, a) : undefined },
        right: { body: <b className="ln-len">{b} cm</b>, pic: i === 0 ? pic(kb, b) : undefined },
        correct: signOf(a, b),
        explanation: COMPARE,
      });
    }
    const [long, short] = a > b ? [a, b] : [b, a];
    if (i === 4) return { key: `cp-num-${long}-${short}`, prompt: <Eqn><b>{long} cm</b> <Op>−</Op> <b>{short} cm</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: long - short }, explanation: 'Count on from the shorter length to the longer one.' };
    return {
      key: `cp-diff-${long}-${short}`, prompt: null, say: 'How many centimetres longer is the top one?',
      visual: <TwoThings a={{ kind: ka, len: long }} b={{ kind: kb, len: short }} to={15} />,
      answer: { kind: 'number', value: long - short }, explanation: 'Both start at zero. Count on from the end of the shorter one to the end of the longer one.',
    };
  },
};

/* ---------- level 7: draw a line ---------- */

const draw: ExerciseBlock = {
  id: 'draw',
  title: 'Draw a line',
  goal: 'Drag the end of a line along the ruler to make it 7 cm long.',
  points: [2, 2, 2, 2, 2],
  thumb: <span className="thumb-num">—7</span>,
  generate: (i) => {
    const t = int(i < 2 ? 2 : 6, i < 2 ? 8 : 14);
    return {
      key: `dr-${t}`, prompt: <b className="ln-target">{t} cm</b>, say: 'Drag the end of the line to make it this long.',
      answer: {
        kind: 'custom', initial: 1,
        Input: (q: { value: number; onChange: (v: number) => void; disabled: boolean }) => <DrawLineInput to={15} {...q} />,
        ready: (v: number) => v !== 1, check: (v: number) => v === t, solution: t,
      },
      explanation: 'The line starts at zero. Drag its end to the number on the ruler.',
    };
  },
};

/* ---------- level 8: add and take away lengths ---------- */

const addTake: ExerciseBlock = {
  id: 'add-take',
  title: 'Add and take away lengths',
  goal: 'Two ribbons end to end (12 cm + 5 cm), a ribbon cut into two pieces (15 cm − 6 cm), the missing piece, then bigger lengths within 100.',
  points: [1, 1, 2, 2, 2],
  thumb: <ThingIcon kind="ribbon" />,
  generate: (i) => {
    const a = int(3, 10), b = int(2, 8), w = a + b;
    switch (i) {
      case 0: return { key: `at-join-${a}-${b}`, prompt: <Eqn><b>{a} cm</b> <Op>+</Op> <b>{b} cm</b> <Op>=</Op> ?</Eqn>, say: 'How long are the two ribbons together?', visual: <RibbonsPicture parts={[a, b]} to={20} />, answer: { kind: 'number', value: w }, explanation: 'Put them end to end and read the ruler where the second one ends.' };
      case 1: return { key: `at-cut-${w}-${a}`, prompt: <Eqn><b>{w} cm</b> <Op>−</Op> <b>{a} cm</b> <Op>=</Op> ?</Eqn>, say: 'The ribbon is cut into two pieces. How long is the other piece?', visual: <RibbonsPicture parts={[a, b]} to={20} cut />, answer: { kind: 'number', value: b }, explanation: 'The two pieces together are as long as the whole ribbon. Take the piece you know away from the whole.' };
      case 2: return { key: `at-miss-${a}-${w}`, prompt: <Eqn><b>{a} cm</b> <Op>+</Op> ? <Op>=</Op> <b>{w} cm</b></Eqn>, say: 'What number is missing?', answer: { kind: 'number', value: b }, explanation: 'Count on from the piece you know to the whole length.' };
      case 3: { const x = int(11, 40), y = int(5, 30); return { key: `at-big-${x}-${y}`, prompt: <Eqn><b>{x} cm</b> <Op>+</Op> <b>{y} cm</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: x + y }, explanation: 'Add the tens, then the ones, as with any numbers.' }; }
      default: { const x = int(30, 60), y = int(6, 25); return { key: `at-bigcut-${x}-${y}`, prompt: <Eqn><b>{x} cm</b> <Op>−</Op> <b>{y} cm</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: x - y }, explanation: 'Take away the tens, then the ones. Go back to a ten if you need to.' }; }
    }
  },
};

/* ---------- predict: before you measure ---------- */

const predict: ExerciseBlock = {
  id: 'predict',
  title: 'Before you measure',
  goal: 'Predict: guess how long something is from a single 1-cm cube beside it; a guess within 2 cm (3 cm for long things) counts.',
  points: [2, 2, 2, 2, 2],
  thumb: <span className="thumb-num">≈ cm</span>,
  generate: () => {
    const kind = thing(), len = int(5, 15);
    return {
      key: `gs-${len}-${kind}`, prompt: null, say: 'Guess: how many centimetres long is it?', visual: <GuessPicture kind={kind} len={len} />,
      answer: { kind: 'number', value: len, tolerance: len < 10 ? 2 : 3 },
      explanation: 'The cube is one centimetre. Think how many cubes would fit along it, one after another.',
    };
  },
};

/* ---------- puzzle: measure maze ---------- */

function mazeQuestion(maze: Maze, starter: boolean): Question {
  const end = maze.cols * maze.rows - 1;
  return {
    key: `mz-${maze.target}-${Object.values(maze.len).join('')}`, example: `${maze.target}-${maze.solution.join('.')}`,
    prompt: <b className="ln-target">{maze.target} cm</b>,
    say: starter ? 'Finish the path from the green dot to the red dot, so its lengths add up to this.' : 'Draw a path from the green dot to the red dot whose lengths add up to this.',
    answer: {
      kind: 'custom', initial: [...maze.given],
      Input: (q: { value: number[]; onChange: (v: number[]) => void; disabled: boolean }) => <MazeInput maze={maze} {...q} />,
      ready: (v: number[]) => v[v.length - 1] === end,
      check: (v: number[]) => v[v.length - 1] === end && pathLength(maze, v) === maze.target,
      solution: maze.solution,
    },
    explanation: starter
      ? 'Add up the lengths already drawn. How much is still missing? Find the way to the red dot that is exactly that long.'
      : 'Try a way and add up its lengths. Too long or too short? Change one turn and add again.',
  };
}

const mazeStart: ExerciseBlock = {
  id: 'maze-start',
  title: 'Measure maze starters',
  goal: 'A small maze with lengths on its paths; the path that adds up to the target is nearly drawn: finish it.',
  points: [2, 2, 3, 3, 4],
  thumb: <MazeIcon />,
  generate: (i) => mazeQuestion(makeMaze(3, 3, i < 2 ? 5 : 9, [1, 1, 2, 2, 3][i]), true),
};

const maze: ExerciseBlock = {
  id: 'maze',
  title: 'Measure maze',
  goal: 'Find the path from start to end whose lengths add up to the target; 3 × 3 mazes, then 4 × 3.',
  points: [4, 4, 5, 5, 6],
  thumb: <MazeIcon />,
  generate: (i) => mazeQuestion(i < 3 ? makeMaze(3, 3, 9) : makeMaze(4, 3, 9), false),
};

/* ---------- stretch ---------- */

const stretchQuestions: (() => Question)[] = [
  () => { const kind = thing(), s = int(4, 8), len = int(5, 9); return { key: `s-from-${s}-${s + len}-${kind}`, prompt: null, say: `${HOW_LONG} Careful!`, visual: <MeasurePicture kind={kind} len={len} start={s} to={18} every={2} />, answer: { kind: 'number', value: len }, explanation: 'It doesn’t start at zero, and only every other number is written. Count the spaces from its start to its end.' }; },
  () => { const a = int(6, 15); return { key: `s-pieces-${a}`, prompt: <Eqn><b>{a} cm</b> <Op>+</Op> ? <Op>=</Op> <b>20 cm</b></Eqn>, say: 'Two pieces make twenty centimetres. How long is the other piece?', answer: { kind: 'number', value: 20 - a }, explanation: 'Count on from the piece you know to twenty.' }; },
  () => { const kind = thing(), from = int(3, 5), s = from + int(0, 2), len = int(4, 8); return { key: `s-broken-${from}-${s}-${s + len}-${kind}`, prompt: null, say: `The ruler is broken. ${HOW_LONG}`, visual: <MeasurePicture kind={kind} len={len} start={s} from={from} to={from + 13} broken />, answer: { kind: 'number', value: len }, explanation: 'The ruler doesn’t start at zero, so the end number isn’t the length. Count the spaces from its start to its end.' }; },
  () => { const h = int(3, 9); return { key: `s-half-${h * 2}`, prompt: <Eqn><b>{h * 2} cm</b> <Op>=</Op> ? <Op>+</Op> ?</Eqn>, say: 'The ribbon is cut in half. How long is each piece?', answer: { kind: 'number', value: h }, explanation: 'Halves are the same length: which number doubled makes the whole ribbon?' }; },
  () => mazeQuestion(makeMaze(4, 3, 9), false),
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: measured from 5 to 13 on a ruler with every other number, two pieces make 20 cm, a broken ruler, a ribbon cut in half, a bigger maze.',
  stretch: true,
  points: [3, 3, 3, 3, 4],
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

export const blocks: ExerciseBlock[] = [count, lineUp, read, wigglyStart, notZero, compare, draw, addTake, wiggly, predict, mazeStart, maze, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(29)} fill="#FFF4C2" /></svg>
    <RulerIcon />
  </span>
);
