import { blobPath } from '../../kid/Blob';
import { int, pick, shuffle } from '../../practice/random';
import { signQuestion } from '../../practice/SignChoice';
import { Eqn, Op } from '../../practice/Equation';
import type { ExerciseBlock, Question } from '../../practice/types';
import { Bond, CupPicture, MiniTowers, TowersPicture } from '../part-whole/Towers';
import { TeenPicture, TenFramePicture } from '../crossing-ten/Ten';
import { NumberLine, type LineSpec } from '../number-line/NumberLine';
import { Machine, MachineIcon, type MachineRow } from '../within-100/Machine';
import { ShapeLines, ShapesIcon, SHAPES, type ShapeId, type ShapeLine } from '../within-100/Shapes';
import { CrossIcon } from '../within-100/NumberCross';
import { crossQuestion } from '../within-100/exercises';
import { PathOption, PathsPicture, type Pt } from '../length/Length';
import { COLS, ROWS, pathPair } from '../length/exercises';
import { FitsIcon, WhoIcon } from '../logic-1/Logic';
import { WHO_CLUES, fitsQuestion, whoQuestion, world, type Form } from '../logic-1/exercises';

/*
 * "Practice to 20": a set for the hedgehog only (`players: ['hedgehog']` in the registry; see "Sets for one player"
 * in docs/design-decisions.md). The child finds the main path hard, so this set assumes only adding and taking away
 * within 20 and practises it, with gentle versions of the logic tasks of later days in between:
 *
 *   Sums to 10                 warm-up: towers, take-away, bonds, the cup, a missing number
 *   Ten and some more          teen numbers: 10 + 6, sums and take-aways that don't cross the ten
 *   Number machines to 20      (logic, from Adding within 100) +1, +2, +3, −1; then run one backwards
 *   Add past ten               on the number line, with a ten frame, plain, a missing part, a comparison
 *   Which path is longer?      (logic, from Length) two paths on dots; the wiggly one is longer than it looks
 *   Take away past ten         on the number line, with a ten and its ones, plain, a missing number, a fact family
 *   Odd one out                (logic, from Equal groups) three sums make the same number, one doesn't
 *   And, or                    (logic, from Logic: and, or) every picture that fits; its explainer comes first
 *   Shape sums                 (from Adding within 100) a shape is a number, all within 20; its explainer comes first
 *   Who is it?                 (logic, from Logic: and, or) four children instead of six, one or two plain clues
 *   Cross sums                 (puzzle, from Adding within 100) small cross sums, one empty square first
 *   Mixed round                one task from the maths levels in turn
 *
 * Logic styles appear only in their starters form: the simplified version is the point of this set. Spoken lines
 * reuse the ones the chapters already recorded wherever they fit.
 */

const SAY_GET = 'What number do you get?';
const SAY_MISSING = 'What number is missing?';
const SAY_PART = 'What is the missing part?';
const SAY_LEFT = 'How many are left?';
const LINE: LineSpec = { from: 0, to: 20, tick: 1, label: 5 };

/** Two numbers within 10 whose sum crosses ten: 8 + 5. */
function crossing(): { a: number; b: number; n: number } {
  for (;;) {
    const a = int(3, 9), b = int(2, 9), n = a + b;
    if (n > 10 && n <= 18) return { a, b, n };
  }
}
/** A teen number and an amount to take that goes past ten: 13 − 5. */
function crossTake(): { n: number; t: number } {
  for (;;) {
    const n = int(11, 18), t = int(2, 9);
    if (t > n - 10 && n - t >= 1) return { n, t };
  }
}

/* ---------- level 1: sums to 10 (warm-up) ---------- */

const PARTS_RULE = 'The two parts make the whole. Count on from the part you know to the whole.';

const warm: ExerciseBlock = {
  id: 'warm',
  points: [1, 1, 1, 1, 1],
  title: 'Sums to 10',
  goal: 'Warm-up within 10: two towers together, a take-away, a missing part in a bond, the cup, and a missing number in a sum.',
  thumb: <MiniTowers ns={[4, 3]} unit={5} />,
  generate: (i) => {
    const n = int(4, 10), a = int(1, n - 1), b = n - a;
    switch (i) {
      case 0: return { key: `w-towers-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: 'How many blocks are there in all?', visual: <TowersPicture ns={[a, b]} />, answer: { kind: 'number', value: n }, explanation: 'Put the two towers together and count all the blocks.' };
      case 1: return { key: `w-take-${n}-${a}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{a}</b> <Op>=</Op> ?</Eqn>, say: SAY_LEFT, answer: { kind: 'number', value: b }, explanation: 'Taking away is counting back. Start at the first number and count back.' };
      case 2: return { key: `w-bond-${n}-${a}`, prompt: null, say: SAY_PART, visual: <Bond whole={n} a={a} b="?" />, answer: { kind: 'number', value: b }, explanation: PARTS_RULE };
      case 3: return {
        key: `w-cup-${n}-${a}`, prompt: null,
        say: 'The number on top tells how many blocks there are in all. How many are under the cup?',
        visual: <CupPicture total={n} shown={a} />, answer: { kind: 'number', value: b },
        explanation: 'The blocks you can see and the blocks under the cup make the whole. Count on from the blocks you see to the whole.',
      };
      default: return { key: `w-gap-${n}-${b}`, prompt: <Eqn>? <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{n}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: a }, explanation: PARTS_RULE };
    }
  },
};

/* ---------- level 2: ten and some more ---------- */

const teen: ExerciseBlock = {
  id: 'teen',
  points: [1, 1, 1, 2, 2],
  title: 'Ten and some more',
  goal: 'Teen numbers as a ten and ones: 10 + 6, taking the ones away, then sums and take-aways that leave the ten alone (13 + 4, 17 − 3, 12 + ? = 15).',
  thumb: <span className="thumb-num">10+6</span>,
  generate: (i) => {
    const o = int(1, 7), n = 10 + o;
    switch (i) {
      case 0: return { key: `t-whole-${o}`, prompt: <Eqn><b>10</b> <Op>+</Op> <b>{o}</b> <Op>=</Op> ?</Eqn>, say: 'What is the whole?', visual: <TeenPicture n={n} />, answer: { kind: 'number', value: n }, explanation: 'A ten and some ones make a teen number: the ones tell which teen.' };
      case 1: return { key: `t-ones-${n}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{o}</b> <Op>=</Op> ?</Eqn>, say: SAY_LEFT, visual: <TeenPicture n={n} />, answer: { kind: 'number', value: 10 }, explanation: 'Take away all the ones of a teen number, and the ten is left.' };
      case 2: { const y = int(1, 9 - o); return { key: `t-add-${n}-${y}`, prompt: <Eqn><b>{n}</b> <Op>+</Op> <b>{y}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, visual: <TeenPicture n={n} />, answer: { kind: 'number', value: n + y }, explanation: 'Add the ones to the ones. The ten stays.' }; }
      case 3: { const m = 10 + int(3, 9), y = int(1, m - 11); return { key: `t-take-${m}-${y}`, prompt: <Eqn><b>{m}</b> <Op>−</Op> <b>{y}</b> <Op>=</Op> ?</Eqn>, say: SAY_LEFT, answer: { kind: 'number', value: m - y }, explanation: 'Take the ones away from the ones. The ten stays.' }; }
      default: { const y = int(1, 9 - o); return { key: `t-gap-${n}-${n + y}`, prompt: <Eqn><b>{n}</b> <Op>+</Op> ? <Op>=</Op> <b>{n + y}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: y }, explanation: 'The ten stays. Count on from the ones you have to the ones you need.' }; }
    }
  },
};

/* ---------- level 3 (logic): number machines to 20 ---------- */

const RULE_WORDS: Record<number, string> = { 1: 'adds one', 2: 'adds two', 3: 'adds three', [-1]: 'takes away one', [-2]: 'takes away two' };

function machine20(rule: number, ask: 'out' | 'in'): Question {
  const ins: number[] = [];
  while (ins.length < 4) {
    const x = int(1, 18), y = x + rule;
    if (y < 1 || y > 20 || ins.includes(x)) continue;
    ins.push(x);
  }
  const rows: MachineRow[] = ins.map((x) => ({ input: x, output: x + rule }));
  const value = ask === 'out' ? ins[3] + rule : ins[3];
  rows[3] = ask === 'out' ? { input: ins[3], output: null } : { input: null, output: ins[3] + rule };
  const words = RULE_WORDS[rule];
  return {
    key: `mc-${ask}-${rule > 0 ? 'p' : 'm'}-${rows.map((r) => r.input ?? 'x').join('-')}`,
    example: `${ask}:${ins.join(',')}`,
    prompt: null, // the machine is the whole task
    say: ask === 'out' ? 'What number comes out of the machine?' : 'What number went into the machine?',
    visual: <Machine rows={rows} rule={null} />,
    answer: { kind: 'number', value },
    explanation: ask === 'in'
      ? `The machine ${words}. Run it backwards: undo what it does to the number that came out.`
      : `The machine ${words} every time. Do the same to the last number.`,
  };
}

const machines: ExerciseBlock = {
  id: 'machines',
  points: [2, 2, 2, 2, 3],
  title: 'Number machines to 20',
  goal: 'Logic (simplified from Adding within 100): a machine does the same to every number. Small rules within 20 (+1, +2, −1, +3), then what went in.',
  logic: true,
  thumb: <MachineIcon size={40} />,
  generate: (i) => [
    () => machine20(1, 'out'),
    () => machine20(2, 'out'),
    () => machine20(-1, 'out'),
    () => machine20(pick([3, -2]), 'out'),
    () => machine20(pick([1, 2]), 'in'),
  ][i](),
};

/* ---------- level 4: add past ten ---------- */

const ON_RULE = 'Start at the arrow. Jump on to ten first, then jump on with the rest.';
const MAKE_TEN = 'Fill up the ten first. Split the second number into the part that makes ten and the part that is left.';

const add: ExerciseBlock = {
  id: 'add',
  points: [2, 2, 2, 2, 2],
  title: 'Add past ten',
  goal: 'Sums past ten: on the number line, with a ten frame, in numbers, a missing part (8 + ? = 13), and a sum compared with a number.',
  thumb: <span className="thumb-num">8+5</span>,
  generate: (i) => {
    let { a, b, n } = crossing();
    switch (i) {
      case 0: return { key: `a-line-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: 'Start at the arrow and count on. What number do you land on?', visual: <NumberLine spec={{ ...LINE, arrow: a }} />, answer: { kind: 'number', value: n }, explanation: ON_RULE };
      case 1:
        if (b > a) [a, b] = [b, a];
        return { key: `a-frame-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, visual: <TenFramePicture a={a} b={b} />, answer: { kind: 'number', value: n }, explanation: MAKE_TEN };
      case 2: return { key: `a-plain-${a}-${b}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: n }, explanation: MAKE_TEN };
      case 3: return { key: `a-gap-${a}-${n}`, prompt: <Eqn><b>{a}</b> <Op>+</Op> ? <Op>=</Op> <b>{n}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: b }, explanation: 'Count on from the first number to ten, then on to the whole. Add up the two steps.' };
      default: {
        const other = n + pick([-1, 0, 1]);
        return signQuestion({
          key: `a-cmp-${a}-${b}-${other}`,
          left: { body: <span className="sc-expr"><b>{a}</b> <Op>+</Op> <b>{b}</b></span> },
          right: { body: <span className="sc-expr"><b>{other}</b></span> },
          correct: Math.sign(n - other) + 1,
          explanation: 'Work out the sum first. The number further along the line is the greater one.',
        });
      }
    }
  },
};

/* ---------- level 5 (logic): which path is longer? ---------- */

const PATH_RULE = 'Each step from one dot to the next is the same. Count the steps along each path, not how far apart its ends are.';

function pathQuestion(close: boolean): Question {
  const a = int(4, 8);
  const d = close ? pick([-1, 1]) : pick([-3, -2, 2, 3]);
  const b = a + d;
  if (b < 3) return pathQuestion(close);
  const paths: Pt[][] = pathPair([a, b]);
  return {
    key: `wg-${close ? 'c' : 'f'}-${a}-${b}`,
    prompt: <PathsPicture paths={paths} cols={COLS} rows={ROWS} />,
    say: 'Which path is longer?',
    answer: { kind: 'choice', options: [<PathOption k={0} />, <PathOption k={1} />, <span className="ln-opt-word">=</span>], correct: a > b ? 0 : 1 },
    explanation: PATH_RULE,
  };
}

const PathsThumb = () => (
  <svg className="icon" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M5 8 H35" stroke="#3E63DD" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    <path d="M5 22 v10 h8 v-10 h8 v10 h8 v-10" stroke="#E5484D" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </svg>
);

const paths: ExerciseBlock = {
  id: 'paths',
  points: [2, 2, 2, 3, 3],
  title: 'Which path is longer?',
  goal: 'Logic (simplified from Length’s wiggly lines, without centimetres): two paths on dots; count the steps, since the wiggly one is longer than it looks. Lengths far apart first, then one step apart.',
  logic: true,
  thumb: <PathsThumb />,
  generate: (i) => pathQuestion(i >= 3),
};

/* ---------- level 6: take away past ten ---------- */

const BACK_LINE = 'Start at the arrow. Jump back to ten first, then jump back the rest.';
const BACK_RULE = 'Take away the ones first, to get back to ten. Then take the rest away from the ten.';

const take: ExerciseBlock = {
  id: 'take',
  points: [2, 2, 2, 2, 2],
  title: 'Take away past ten',
  goal: 'Take-aways past ten: on the number line, with a ten and its ones, in numbers, a missing number (13 − ? = 8), and a fact family.',
  thumb: <span className="thumb-num">13−5</span>,
  generate: (i) => {
    const { n, t } = crossTake(), r = n - t;
    switch (i) {
      case 0: return { key: `b-line-${n}-${t}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{t}</b> <Op>=</Op> ?</Eqn>, say: 'Start at the arrow and count back. What number do you land on?', visual: <NumberLine spec={{ ...LINE, arrow: n }} />, answer: { kind: 'number', value: r }, explanation: BACK_LINE };
      case 1: return { key: `b-pic-${n}-${t}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{t}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, visual: <TeenPicture n={n} />, answer: { kind: 'number', value: r }, explanation: BACK_RULE };
      case 2: return { key: `b-plain-${n}-${t}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> <b>{t}</b> <Op>=</Op> ?</Eqn>, say: SAY_GET, answer: { kind: 'number', value: r }, explanation: BACK_RULE };
      case 3: return { key: `b-gap-${n}-${r}`, prompt: <Eqn><b>{n}</b> <Op>−</Op> ? <Op>=</Op> <b>{r}</b></Eqn>, say: SAY_MISSING, answer: { kind: 'number', value: t }, explanation: 'Count back from the first number to ten, then on down to the answer. Add up the steps.' };
      default: return {
        key: `b-fact-${r}-${t}`,
        prompt: <><Eqn><b>{r}</b> <Op>+</Op> <b>{t}</b> <Op>=</Op> <b>{n}</b></Eqn> <Op>→</Op> <Eqn><b>{n}</b> <Op>−</Op> <b>{r}</b> <Op>=</Op> ?</Eqn></>,
        say: 'Use the first fact to find the missing number.',
        answer: { kind: 'number', value: t },
        explanation: 'If two parts make the whole, taking one part away leaves the other.',
      };
    }
  },
};

/* ---------- level 7 (logic): odd one out ---------- */

/*
 * Equal groups' odd one out, with sums instead of groups: three cards make the same number, one makes a number one or
 * two away. Sums within 10 first, then sums past ten, then sums and take-aways mixed.
 */
type Expr = { a: number; op: '+' | '−'; b: number };
const valueOf = (e: Expr) => (e.op === '+' ? e.a + e.b : e.a - e.b);
const exprKey = (e: Expr) => `${e.a}${e.op === '+' ? 'p' : 'm'}${e.b}`;

function exprFor(n: number, kind: 'small' | 'cross' | 'take'): Expr | null {
  for (let t = 0; t < 40; t++) {
    if (kind === 'take') { const a = int(11, 18), b = a - n; if (b >= 2 && b <= 9 && b > a - 10) return { a, op: '−', b }; continue; }
    const a = kind === 'small' ? int(1, n - 1) : int(2, 9), b = n - a;
    if (b >= 1 && b <= 9 && (kind === 'small' || n > 10)) return { a, op: '+', b };
  }
  return null;
}

function oddQuestion(level: 0 | 1 | 2): Question {
  for (;;) {
    const n = level === 0 ? int(6, 10) : level === 1 ? int(11, 16) : int(4, 9);
    const odd = n + pick([-2, -1, 1, 2]);
    if (level === 0 && odd > 10) continue;
    const kinds: ('small' | 'cross' | 'take')[] = level === 0 ? ['small', 'small', 'small'] : level === 1 ? ['cross', 'cross', 'cross'] : shuffle(['small', 'take', 'take'] as const);
    const same = kinds.map((k) => exprFor(n, k));
    const o = exprFor(odd, level === 0 ? 'small' : level === 1 ? 'cross' : pick(['small', 'take'] as const));
    if (!o || same.some((e) => !e)) continue;
    const all = [o, ...(same as Expr[])];
    if (new Set(all.map(exprKey)).size < 4 || valueOf(o) === n) continue;
    const order = shuffle([0, 1, 2, 3]);
    return {
      key: `odd-${'abc'[level]}-${order.map((k) => exprKey(all[k])).join('-')}`,
      example: `${level}:${n}`,
      prompt: null,
      say: 'Which one is the odd one out?',
      answer: {
        kind: 'choice',
        options: order.map((k) => <span className="sc-expr"><b>{all[k].a}</b> <Op>{all[k].op}</Op> <b>{all[k].b}</b></span>),
        correct: order.indexOf(0),
      },
      explanation: 'Three of them make the same number. Work each one out: the odd one makes a different number.',
    };
  }
}

const odd: ExerciseBlock = {
  id: 'odd',
  points: [2, 2, 3, 3, 3],
  title: 'Odd one out',
  goal: 'Logic (simplified from Equal groups): four sums, three make the same number and one doesn’t. Within 10, then past ten, then sums and take-aways mixed.',
  logic: true,
  thumb: <span className="thumb-num">?</span>,
  generate: (i) => oddQuestion(i < 2 ? 0 : i < 4 ? 1 : 2),
};

/* ---------- level 8 (logic): and, or ---------- */

const andOr: ExerciseBlock = {
  id: 'and-or',
  points: [2, 2, 2, 2, 3],
  title: 'And, or',
  goal: 'Logic (simplified from Logic: and, or): a sentence with “and” or “or” and four pictures; drag every one that fits. No “not” yet.',
  logic: true,
  thumb: <FitsIcon world={0} />,
  generate: (i) => fitsQuestion((['and', 'and', 'or', 'or', pick(['and', 'or'])] as Form[])[i], world(), i === 0),
};

/* ---------- level 9: shape sums ---------- */

const SHAPE_ONE = 'The circle and the number make the total. Count on from the number to the total.';
const SHAPE_SAME = 'The same shape is always the same number. Split the total into equal parts, one for each shape.';
const SHAPE_CHAIN = 'The same shape is always the same number. Start with the line that has only one shape you don’t know. Find its number, then use it in the next line.';

function shapeQuestion(kind: string, lines: ShapeLine[], ask: ShapeId, value: number, explanation: string): Question {
  return {
    key: `sh-${kind}-${lines.map((l) => [...l.terms.filter((t) => typeof t === 'number'), l.total].join('-')).join('-')}`,
    prompt: <ShapeLines lines={lines} />,
    say: `What number is the ${SHAPES[ask].word}?`,
    answer: { kind: 'number', value },
    explanation,
  };
}

const shapes: ExerciseBlock = {
  id: 'shapes',
  points: [2, 2, 2, 3, 3],
  title: 'Shape sums',
  goal: 'A shape stands for a number, all within 20: ● + 3 = 8, 4 + ● = 11, ● + ● = 12, then two lines (● + ● = 10, ● + ■ = 8: ■ = ?).',
  thumb: <ShapesIcon />,
  generate: (i) => {
    if (i === 0) { const c = int(2, 9), a = int(1, 9); return shapeQuestion('one', [{ terms: ['circle', a], total: c + a }], 'circle', c, SHAPE_ONE); }
    if (i === 1) { const c = int(2, 9), a = int(2, 9); return shapeQuestion('first', [{ terms: [a, 'circle'], total: c + a }], 'circle', c, SHAPE_ONE); }
    if (i === 2) { const c = int(2, 9); return shapeQuestion('two', [{ terms: ['circle', 'circle'], total: 2 * c }], 'circle', c, SHAPE_SAME); }
    for (;;) {
      const c = i === 3 ? int(2, 5) : int(5, 9), sq = int(2, 9);
      if (sq === c) continue;
      return shapeQuestion(i === 3 ? 'pair' : 'cross', [{ terms: ['circle', 'circle'], total: 2 * c }, { terms: ['circle', 'square'], total: c + sq }], 'square', sq, SHAPE_CHAIN);
    }
  },
};

/* ---------- level 10 (logic): who is it? ---------- */

const who: ExerciseBlock = {
  id: 'who',
  points: [2, 2, 2, 3, 3],
  title: 'Who is it?',
  goal: 'Logic (simplified from Logic: and, or): four children instead of six; one clue (a hat, no scarf, a red jumper), then a hat and a scarf together, then two plain clues.',
  logic: true,
  thumb: <WhoIcon />,
  generate: (i) => whoQuestion(WHO_CLUES[[0, 0, 1, 1, 2][i]], i === 0, 4),
};

/* ---------- level 11: cross sums ---------- */

const cross: ExerciseBlock = {
  id: 'cross',
  points: [2, 2, 3, 3, 4],
  title: 'Cross sums',
  goal: 'Puzzle (from Adding within 100), its own starters: each row adds up to the number at its end, each column to the number under it. Sums to 10 with one empty square first, then sums to 18 with two and three.',
  thumb: <CrossIcon />,
  generate: (i) => crossQuestion(false, '+', '+', [1, 1, 2, 2, 3][i], i < 2 ? { max: 10, corner: [1, 5], carry: 'any' } : { max: 18, corner: [1, 9], carry: 'any' }),
};

/* ---------- level 12: mixed round ---------- */

/* One task from each maths level in turn, from their harder slots, so nothing comes back easier than it was. */
const MIXED: ExerciseBlock[] = [teen, add, take, shapes, add];

const mixed: ExerciseBlock = {
  id: 'mixed',
  points: [2, 2, 2, 2, 2],
  title: 'Mixed round',
  goal: 'One task from the maths levels in turn (teen numbers, adding and taking away past ten, shape sums), so the child recognises what kind of task each one is.',
  thumb: (
    <svg className="icon" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      {['#7C8B2A', '#4E3C97', '#42B649', '#F68D39'].map((c, k) => <rect key={c} x={3 + (k % 2) * 18} y={3 + Math.floor(k / 2) * 18} width="15" height="15" rx="4" fill={c} />)}
    </svg>
  ),
  generate: (i) => MIXED[i].generate(int(2, 4)),
};

export const blocks: ExerciseBlock[] = [warm, teen, machines, add, paths, take, odd, andOr, shapes, who, cross, mixed];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(23)} fill="#EEF2D6" /></svg>
    <MiniTowers ns={[8, 5]} unit={5} />
  </span>
);
