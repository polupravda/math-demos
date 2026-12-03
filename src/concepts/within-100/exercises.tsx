import { blobPath } from '../../kid/Blob';
import { pairs } from '../../practice/pairs';
import { int, pick } from '../../practice/random';
import { Eqn, Op } from '../../practice/Equation';
import type { ExerciseBlock, Question } from '../../practice/types';
import BlocksPicture from '../place-value/blocksPicture';
import { BackToTen, FillTen, type Moved } from '../crossing-ten/Ten';
import { makePyramid } from '../part-whole/Pyramid';
import { pyramidQuestion } from '../part-whole/exercises';
import { MiniTowers } from '../part-whole/Towers';
import { ColumnSum, columnAnswer, type ColumnTask, type ColumnValue } from './ColumnSum';
import { Machine, MachineIcon, type MachineRow } from './Machine';

/*
 * "Adding and subtracting within 100" (docs/curriculum.md, P1.5). It builds on Place value (a ten is ten ones), the
 * Number line (jumps of ten on the hundred square) and Crossing ten (fill up to the next ten, go back to the ten):
 * the same moves, now with tens in front. 38 + 5 = 38 + 2 + 3 = 40 + 3, and 43 − 5 = 43 − 3 − 2 = 40 − 2.
 *
 * Changes to what the child knows get an interactive level first ("Show it before you change it"): filling the next
 * ten with tens standing by (Fill the next ten), and going back to the ten (Take it back to the ten). The patterns come
 * on known numbers first ("Pattern before numbers": 8 + 5 = 8 + 2 + ?, then 28 + 5 = 28 + 2 + ?). The column method
 * gets its own explainer and starters. The logic puzzle is number machines (a hidden rule; starters, then puzzles), and
 * the puzzle is number pyramids again, whose rules are known, now with two-digit numbers.
 */

type Verdict = 'right' | 'wrong' | null;
type InputProps<V> = { value: V; onChange: (v: V) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict };

const SAY_GET = 'What number do you get?';
const SAY_MISSING = 'What number is missing?';

/** A two-digit number whose ones and `b` don't cross a ten (add: ones + b ≤ 9; take: b ≤ ones). */
function noCrossPair(op: '+' | '−'): { a: number; b: number } {
  for (;;) {
    const a = int(12, 88), o = a % 10, b = int(1, 9);
    if (op === '+' ? o + b <= 9 : b <= o) return { a, b };
  }
}
/** A two-digit number and ones that cross the next ten (add) or the ten below (take). */
function crossPair(op: '+' | '−'): { a: number; b: number } {
  for (;;) {
    const a = int(op === '+' ? 12 : 21, op === '+' ? 88 : 97), o = a % 10, b = int(2, 9);
    if (op === '+' ? o + b >= 11 && o > 0 : b > o && o > 0) return { a, b };
  }
}

/* ---------- level 1: add and take away ones ---------- */

const ONES_ADD = 'Add the ones to the ones. The tens stay the same.';
const ONES_TAKE = 'Take the ones away from the ones. The tens stay the same.';

const ones: ExerciseBlock = {
  id: 'ones',
  points: [1, 1, 1, 1, 1],
  title: 'Add and take away ones',
  goal: 'Add ones to a two-digit number, or take ones away, without crossing a ten: the ones change, the tens stay (34 + 5 = 39).',
  thumb: <span className="thumb-num">34+5</span>,
  generate: (i) => {
    const op = i === 2 || i === 4 ? '−' : '+';
    const { a, b } = noCrossPair(op);
    const r = op === '+' ? a + b : a - b;
    switch (i) {
      case 0: return { key: `o-pic-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, visual: <BlocksPicture tens={Math.floor(a / 10)} ones={a % 10} unit={22} />, answer: { kind: 'number', value: r }, explanation: ONES_ADD };
      case 1: return { key: `o-add-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: r }, explanation: ONES_ADD };
      case 2: return { key: `o-take-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: r }, explanation: ONES_TAKE };
      case 3: return { key: `o-miss-${a}-${r}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> ? <Op>=</Op> <b>{r}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b }, explanation: 'The tens are the same, so only the ones changed. Count on from the ones of the first number.' };
      default: return { key: `o-tmiss-${a}-${r}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> ? <Op>=</Op> <b>{r}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b }, explanation: 'The tens are the same, so only the ones changed. Count back from the ones of the first number.' };
    }
  },
};

/* ---------- level 2: add and take away tens ---------- */

const TENS_ADD = 'Add the tens to the tens. The ones stay the same.';
const TENS_TAKE = 'Take the tens away from the tens. The ones stay the same.';

function tensPair(op: '+' | '−') {
  const a = int(11, 89), k = op === '+' ? int(1, 9 - Math.floor(a / 10)) : int(1, Math.floor(a / 10));
  return { a, b: k * 10, r: op === '+' ? a + k * 10 : a - k * 10 };
}

const tens: ExerciseBlock = {
  id: 'tens',
  points: [1, 1, 1, 1, 1],
  title: 'Add and take away tens',
  goal: 'Add or take away whole tens: the tens change and the ones stay (34 + 20 = 54), as a jump down or up the hundred square.',
  thumb: <span className="thumb-num">34+20</span>,
  generate: (i) => {
    const op = i === 2 || i === 4 ? '−' : '+';
    const { a, b, r } = tensPair(op);
    if (a + (op === '+' ? b : -b) < 1) return tens.generate(i);
    switch (i) {
      case 0: return { key: `t-pic-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, visual: <BlocksPicture tens={Math.floor(a / 10)} ones={a % 10} unit={22} />, answer: { kind: 'number', value: r }, explanation: TENS_ADD };
      case 1: return { key: `t-add-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: r }, explanation: TENS_ADD };
      case 2: return { key: `t-take-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: r }, explanation: TENS_TAKE };
      case 3: return { key: `t-miss-${a}-${r}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> ? <Op>=</Op> <b>{r}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b }, explanation: 'The ones are the same, so only the tens changed. Count on in tens.' };
      default: return { key: `t-tmiss-${a}-${r}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> ? <Op>=</Op> <b>{r}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b }, explanation: 'The ones are the same, so only the tens changed. Count back in tens.' };
    }
  },
};

/* ---------- logic: number machines ---------- */

/*
 * A machine adds (or takes away) the same number every time; three numbers have gone through, and the child finds
 * what comes out of the fourth, what went in, or what the machine adds. Starters use rules the blocks show (one more,
 * ten more, ten fewer, two tens more); the puzzles change tens and ones at once (+11, +9, −11), run backwards, and ask
 * for the rule itself.
 */
const RULE_WORDS: Record<number, string> = {
  1: 'adds one', 10: 'adds ten', 20: 'adds twenty', 11: 'adds eleven', 9: 'adds nine', 12: 'adds twelve',
  [-10]: 'takes away ten', [-11]: 'takes away eleven', [-9]: 'takes away nine',
};

type MachineAsk = 'out' | 'in' | 'rule';

function machineQuestion(rule: number, ask: MachineAsk): Question {
  // inputs whose outputs stay within 1–99; for +1 and +9 / −9, keep the picture simple (+1: no crossing)
  const ins: number[] = [];
  while (ins.length < 4) {
    const x = int(11, 89), y = x + rule;
    if (y < 1 || y > 99 || ins.includes(x)) continue;
    if (rule === 1 && x % 10 === 9) continue;
    ins.push(x);
  }
  const rows: MachineRow[] = ins.map((x) => ({ input: x, output: x + rule }));
  let value: number;
  if (ask === 'rule') { value = Math.abs(rule); rows.pop(); }
  else if (ask === 'out') { value = rows[3].output as number; rows[3] = { input: rows[3].input, output: null }; }
  else { value = rows[3].input as number; rows[3] = { input: null, output: rows[3].output }; }
  const words = RULE_WORDS[rule];
  return {
    key: `mc-${ask}-${rule > 0 ? 'p' : 'm'}-${rows.map((r) => r.input ?? 'x').join('-')}`,
    // the numbers on the cards are the example; the rule is a letter, so two machines in a row may share one
    example: `${ask}:${ins.join(',')}`,
    prompt: null, // the machine is the whole task
    say: ask === 'out' ? 'What number comes out of the machine?' : ask === 'in' ? 'What number went into the machine?' : 'How much does the machine add?',
    visual: <Machine rows={rows} rule={null} />,
    answer: { kind: 'number', value },
    explanation: ask === 'in'
      ? `The machine ${words}. Run it backwards: undo what it does to the number that came out.`
      : ask === 'rule'
        ? 'Compare each number that went in with the number that came out. The machine adds the same every time.'
        : `The machine ${words} every time. Do the same to the last number.`,
  };
}

const machineStart: ExerciseBlock = {
  id: 'mach-start',
  points: [2, 2, 2, 2, 3],
  title: 'Machine starters',
  goal: 'Logic: a machine does the same to every number. From three numbers going in and out, find what comes out (rules the blocks show: +1, +10, −10, +20), then what went in.',
  logic: true,
  thumb: <MachineIcon size={40} />,
  generate: (i) => [
    () => machineQuestion(10, 'out'),
    () => machineQuestion(1, 'out'),
    () => machineQuestion(-10, 'out'),
    () => machineQuestion(20, 'out'),
    () => machineQuestion(10, 'in'),
  ][i](),
};

const machines: ExerciseBlock = {
  id: 'machines',
  points: [3, 3, 4, 4, 3],
  title: 'Number machines',
  goal: 'Logic: machines that change tens and ones at once (+11, +9, −11), run backwards (what went in?), and machines whose rule is to be found.',
  logic: true,
  thumb: <MachineIcon size={40} />,
  generate: (i) => [
    () => machineQuestion(11, 'out'),
    () => machineQuestion(9, 'out'),
    () => machineQuestion(-11, 'in'),
    () => machineQuestion(pick([12, 20, 11]), 'rule'),
    () => machineQuestion(-9, 'out'),
  ][i](),
};

/* ---------- level 4: fill the next ten (interactive) ---------- */

/*
 * Crossing ten's Fill the ten, with tens standing by: 38 + 5 is three tens, 8 in a ten frame and 5 beside it. Drag
 * blocks in until the frame is full ("38 + 5 = 40 + 3" is written); then, on the same blocks: how many in all?
 */
type FillTask = { t: number; a: number; b: number };

const fill: ExerciseBlock = {
  id: 'fill',
  points: [2, 1, 2, 1, 1],
  title: 'Fill the next ten',
  goal: 'Drag blocks into the ten frame next to the tens until it is full; in the next task, say how many there are in all: 38 + 5 = 40 + 3 = 43.',
  thumb: <MiniTowers ns={[10, 10, 8, 5]} unit={4} />,
  generate: pairs<FillTask>(
    (i) => { const a = i < 2 ? pick([8, 9]) : int(6, 9); return { t: int(1, i < 2 ? 3 : 5), a, b: int(11 - a, 9) }; },
    ({ t, a, b }) => ({
      key: `fill-${t * 10 + a}-${b}`,
      prompt: null, // the blocks and their sentence are the whole task
      say: 'Drag blocks into the ten to fill it up.',
      answer: {
        kind: 'custom', initial: { n: 0, typed: '' } as Moved,
        Input: (q: InputProps<Moved>) => <FillTen a={a} b={b} tens={t} ask={false} {...q} />,
        ready: (v: Moved) => v.n > 0,
        check: (v: Moved) => v.n === 10 - a,
        solution: { n: 10 - a, typed: '' } as Moved,
      },
      explanation: 'Drag blocks from the tower beside the ten until every empty place is filled.',
    }),
    ({ t, a, b }) => ({
      key: `fill-ask-${t * 10 + a}-${b}`,
      prompt: null,
      say: 'How many blocks are there in all?',
      answer: {
        kind: 'custom', initial: { n: 10 - a, typed: '' } as Moved,
        Input: (q: InputProps<Moved>) => <FillTen a={a} b={b} tens={t} ask {...q} />,
        ready: (v: Moved) => v.typed !== '',
        check: (v: Moved) => Number(v.typed) === t * 10 + a + b,
        solution: { n: 10 - a, typed: String(t * 10 + a + b) } as Moved,
      },
      explanation: 'The tens, one more full ten, and the blocks left over. Count the tens first, then the ones.',
    }),
  ),
};

/* ---------- level 5: to the next ten (the pattern, known numbers first) ---------- */

const NEXT_RULE = 'Fill up to the next ten first, then add the rest.';

const nextTen: ExerciseBlock = {
  id: 'next-ten',
  points: [2, 2, 2, 2, 2],
  title: 'To the next ten',
  goal: 'Add ones past a ten by filling up to the next ten: first on known numbers (8 + 5 = 8 + 2 + ?), then with tens in front (28 + 5 = 28 + 2 + ?, = 30 + ?), then plain sums.',
  thumb: <span className="thumb-num">28+2+3</span>,
  generate: (i) => {
    if (i === 0) {
      const a = int(6, 9), b = int(11 - a, 9);
      return { key: `nt-easy-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> <b>{10 - a}</b> <Op>+</Op> ?</Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b - (10 - a) }, explanation: NEXT_RULE };
    }
    const { a, b } = crossPair('+');
    const up = 10 - (a % 10), next = a + up;
    switch (i) {
      case 1: return { key: `nt-split-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> <b>{up}</b> <Op>+</Op> ?</Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b - up }, explanation: NEXT_RULE };
      case 2: return { key: `nt-ten-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{next}</b> <Op>+</Op> ?</Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b - up }, explanation: NEXT_RULE };
      default: return { key: `nt-sum-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: a + b }, explanation: NEXT_RULE };
    }
  },
};

/* ---------- level 6: take it back to the ten (interactive) ---------- */

/*
 * Crossing ten's Take it back to ten, with tens standing by: 43 − 5 is three tens, a ten and 3 ones. Drag 5 blocks
 * away: the ones go first, then blocks of the ten; then, on the same blocks: "43 − 5 = 40 − 2 = ?".
 */
type BackTask = { t: number; n: number; take: number };

const back: ExerciseBlock = {
  id: 'back',
  points: [2, 1, 2, 1, 1],
  title: 'Take it back to the ten',
  goal: 'Drag blocks away from a two-digit number: the ones go first, back to the ten, then blocks of the ten; in the next task, say how many are left: 43 − 5 = 40 − 2 = 38.',
  thumb: <MiniTowers ns={[10, 10, 10, 3]} unit={4} />,
  generate: pairs<BackTask>(
    (i) => { const o = int(1, 5), take = int(o + 1, Math.min(9, o + 6)); return { t: int(1, i < 2 ? 3 : 7), n: 10 + o, take }; },
    ({ t, n, take }) => ({
      key: `back-${t * 10 + n}-${take}`,
      prompt: null,
      say: `Drag ${take} blocks away.`,
      answer: {
        kind: 'custom', initial: { n: 0, typed: '' } as Moved,
        Input: (q: InputProps<Moved>) => <BackToTen n={n} take={take} tens={t} ask={false} {...q} />,
        ready: (v: Moved) => v.n > 0,
        check: (v: Moved) => v.n === take,
        solution: { n: take, typed: '' } as Moved,
      },
      explanation: 'Drag the ones away first. When they are all gone, drag the rest away from the ten.',
    }),
    ({ t, n, take }) => ({
      key: `back-ask-${t * 10 + n}-${take}`,
      prompt: null,
      say: 'How many are left?',
      answer: {
        kind: 'custom', initial: { n: take, typed: '' } as Moved,
        Input: (q: InputProps<Moved>) => <BackToTen n={n} take={take} tens={t} ask {...q} />,
        ready: (v: Moved) => v.typed !== '',
        check: (v: Moved) => Number(v.typed) === t * 10 + n - take,
        solution: { n: take, typed: String(t * 10 + n - take) } as Moved,
      },
      explanation: 'Taking away the ones got you back to the ten. Then take the rest from the ten.',
    }),
  ),
};

/* ---------- level 7: back to the ten (the pattern, known numbers first) ---------- */

const BACK_RULE = 'Take away the ones first, to get back to the ten. Then take the rest away from the ten.';

const backTen: ExerciseBlock = {
  id: 'back-ten',
  points: [2, 2, 2, 2, 2],
  title: 'Back to the ten',
  goal: 'Take away ones past a ten by going back to the ten first: on known numbers (13 − 5 = 13 − 3 − ?), then with tens in front (43 − 5 = 43 − 3 − ?, = 40 − ?), then plain take-aways.',
  thumb: <span className="thumb-num">43−3−2</span>,
  generate: (i) => {
    if (i === 0) {
      const o = int(1, 6), n = 10 + o, take = int(o + 1, 9);
      return { key: `bt-easy-${n}-${take}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{take}</b> <Op>=</Op> <b>{n}</b> <Op>−</Op> <b>{o}</b> <Op>−</Op> ?</Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: take - o }, explanation: BACK_RULE };
    }
    const { a, b } = crossPair('−');
    const o = a % 10, ten = a - o;
    switch (i) {
      case 1: return { key: `bt-split-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> <b>{a}</b> <Op>−</Op> <b>{o}</b> <Op>−</Op> ?</Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b - o }, explanation: BACK_RULE };
      case 2: return { key: `bt-ten-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> <b>{ten}</b> <Op>−</Op> ?</Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b - o }, explanation: BACK_RULE };
      default: return { key: `bt-sum-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: a - b }, explanation: BACK_RULE };
    }
  },
};

/* ---------- column starters and column sums ---------- */

const COLUMN_SAY = 'Finish the sum in columns.';
const COLUMN_PLAIN = 'Add the ones first, then add the tens.';
const COLUMN_CARRY = 'Add the ones first. Ten ones make a ten: write the ten above the tens, and add it in with the tens.';
const COLUMN_TAKE = 'Take away the ones first, then take away the tens.';

/** Two-digit numbers for a column sum: with or without a ten made from the ones; a take-away never needs a ten broken. */
function columnNumbers(op: '+' | '−', carry: boolean): { a: number; b: number } {
  for (;;) {
    const a = int(12, 79), b = int(11, 69);
    if (op === '+') {
      const s = (a % 10) + (b % 10);
      if (a + b <= 99 && (carry ? s >= 10 : s <= 9) && a % 10 && b % 10) return { a, b };
    } else if (a > b && a % 10 >= b % 10) return { a, b };
  }
}

function columnQuestion(op: '+' | '−', carry: boolean, given: ColumnTask['given'] = {}): Question {
  const { a, b } = columnNumbers(op, carry);
  const task: ColumnTask = { a, b, op, carry, given };
  const answer = columnAnswer(task);
  const initial: ColumnValue = { tens: given.tens ? answer.tens : '', ones: given.ones ? answer.ones : '', carry: given.carry ? answer.carry : '' };
  return {
    key: `col-${op === '+' ? 'p' : 'm'}-${a}-${b}-${Object.keys(given).join('')}`,
    prompt: null, // the columns are the whole task
    say: COLUMN_SAY,
    answer: {
      kind: 'custom', initial,
      Input: (p: InputProps<ColumnValue>) => <ColumnSum task={task} {...p} />,
      ready: (v: ColumnValue) => v.tens !== '' && v.ones !== '' && (!carry || v.carry !== ''),
      check: (v: ColumnValue) => v.tens === answer.tens && v.ones === answer.ones && (!carry || v.carry === answer.carry),
      solution: answer,
    },
    explanation: op === '−' ? COLUMN_TAKE : carry ? COLUMN_CARRY : COLUMN_PLAIN,
  };
}

/** A small sum in columns, for the dock: 38 over + 25, a line, and (with `carry`) a little 1 above the tens. */
const ColumnIcon = ({ carry = false }: { carry?: boolean }) => (
  <svg className="icon" width="40" height="44" viewBox="0 0 40 44" aria-hidden="true" fontFamily="var(--k-font)" fontWeight="700" fill="#2B2A4C">
    {carry && <text x="21" y="8" fontSize="9" fill="#B58900">1</text>}
    <text x="17" y="19" fontSize="13">38</text>
    <text x="3" y="32" fontSize="13">+</text><text x="17" y="32" fontSize="13">25</text>
    <path d="M3 36 H37" stroke="#2B2A4C" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

/*
 * Column starters: nearly finished sums, so the child works out how the columns go. First the ones are written and
 * only the tens are missing; then both; then a sum whose ones make a ten, with the carried ten already written; then
 * the carry to write too; last a whole sum.
 */
const colStart: ExerciseBlock = {
  id: 'col-start',
  points: [2, 3, 3, 4, 4],
  title: 'Column starters',
  goal: 'Nearly finished sums in columns: tens under tens, ones under ones; then a sum whose ones make a ten, with the ten carried over to the tens.',
  thumb: <ColumnIcon />,
  generate: (i) => [
    () => columnQuestion('+', false, { ones: true }),
    () => columnQuestion('+', false),
    () => columnQuestion('+', true, { ones: true, carry: true }),
    () => columnQuestion('+', true, { ones: true }),
    () => columnQuestion('+', true),
  ][i](),
};

const columns: ExerciseBlock = {
  id: 'columns',
  points: [3, 4, 3, 4, 4],
  title: 'Column sums',
  goal: 'Add and take away in columns: sums with and without a ten carried over, and take-aways that need no ten broken.',
  thumb: <ColumnIcon carry />,
  generate: (i) => [
    () => columnQuestion('+', false),
    () => columnQuestion('+', true),
    () => columnQuestion('−', false),
    () => columnQuestion('+', true),
    () => columnQuestion('+', true),
  ][i](),
};

/* ---------- predict: could that be right? ---------- */

/*
 * Paul worked out a sum: is his answer too small, about right, or too big? Choosing is the point (three options). His
 * wrong answers are the classic slips: the ten from the ones forgotten (53 for 38 + 25), the ones written as a number
 * of their own (513), or tens and ones mixed up; "about right" is the right sum. Estimating with tens finds it.
 */
const VERDICTS = [
  <span className="cr-opt"><span className="cr-ico">▼</span> Too small</span>,
  <span className="cr-opt"><span className="cr-ico">✓</span> About right</span>,
  <span className="cr-opt"><span className="cr-ico">▲</span> Too big</span>,
];

function predictQuestion(): Question {
  const { a, b } = columnNumbers('+', true);
  const sum = a + b;
  const kind = pick(['right', 'right', 'forgot', 'joined', sum >= 45 ? 'tens-off' : 'tens-on', 'tens-on'] as const);
  const shown = kind === 'right' ? sum
    : kind === 'forgot' ? sum - 10
      : kind === 'joined' ? Number(`${Math.floor(a / 10) + Math.floor(b / 10)}${(a % 10) + (b % 10)}`)
        : kind === 'tens-off' ? sum - 30 : sum + 30;
  const correct = shown < sum ? 0 : shown === sum ? 1 : 2;
  return {
    key: `cr-${a}-${b}-${kind.replace(/[^a-z]/g, '')}`,
    prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{shown}</b></Eqn>,
    say: 'Paul worked out this sum. Is his answer too small, about right, or too big?',
    answer: { kind: 'choice', options: VERDICTS, correct },
    explanation: 'Think in tens first: round each number to its nearest ten and add them. Is his answer close to that?',
  };
}

const predict: ExerciseBlock = {
  id: 'predict',
  points: [2, 2, 2, 2, 2],
  title: 'Could that be right?',
  goal: 'Predict: is a worked-out sum too small, about right, or too big? Estimate with tens to spot the classic slips (a forgotten ten, ones written as a number of their own).',
  thumb: <span className="thumb-num">≈?</span>,
  generate: () => predictQuestion(),
};

/* ---------- puzzle: pyramids to 100 ---------- */

const PyramidIcon = ({ size = 30 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {[[17, 4], [8, 18], [26, 18], [0, 32], [17, 32], [34, 32]].map(([x, y], k) => <rect key={k} x={x + 1} y={y + 1} width="13" height="12" rx="3" fill={k === 0 ? '#FFF6DA' : '#fff'} stroke={k === 0 ? '#FFC531' : '#C9C5DD'} strokeWidth="2" />)}
  </svg>
);

const pyramids: ExerciseBlock = {
  id: 'pyramids',
  points: [5, 6, 6, 7, 7],
  title: 'Pyramids to 100',
  goal: 'Number pyramids, whose rules are known from Part-whole, with two-digit numbers: each brick is the two under it added together, up to 100 at the top.',
  thumb: <PyramidIcon />,
  generate: (i) => pyramidQuestion(makePyramid([0, 1, 1, 2, 2][i], false, true)),
};

/* ---------- stretch ---------- */

const stretchQuestions: (() => Question)[] = [
  // partners to 100
  () => { const p = int(11, 89); return { key: `s-hundred-${p}`, prompt: <Eqn><b>{p}</b> <Op>+</Op> ? <Op>=</Op> <b>100</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: 100 - p }, explanation: 'Fill up to the next ten first, then count on in tens to one hundred.' }; },
  // adding nine: add ten, take one away
  () => { const a = int(12, 80); return { key: `s-nine-${a}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>9</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: a + 9 }, explanation: 'Adding nine is adding ten and taking one away.' }; },
  // both sides of =
  () => { const { a, b } = crossPair('+'); const up = 10 - (a % 10); return { key: `s-both-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{a + up}</b> <Op>+</Op> ?</Eqn>, say: 'What number makes both sides the same? Careful!', answer: { kind: 'number', value: b - up }, explanation: 'Both sides make the same number. The right side already has the next ten, so only the rest is missing.' }; },
  // a take-away across a ten with two-digit numbers
  () => { const a = int(41, 95), b = int(12, a - 11); return a % 10 >= b % 10 ? stretchQuestions[3]() : { key: `s-take-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>−</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: a - b }, explanation: 'Take away the tens first, then the ones, going back to a ten on the way.' }; },
  // a pyramid with only the corners and the top
  () => pyramidQuestion(makePyramid(0, true, true), true),
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  points: [2, 2, 2, 2, 2],
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: partners to 100, adding nine, both sides of =, take-aways that break a ten, and a pyramid with the middle missing.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

export const blocks: ExerciseBlock[] = [ones, tens, machineStart, fill, nextTen, back, backTen, machines, colStart, columns, predict, pyramids, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(41)} fill="#FCEBC2" /></svg>
    <MiniTowers ns={[10, 10, 10, 8]} unit={5} />
  </span>
);

