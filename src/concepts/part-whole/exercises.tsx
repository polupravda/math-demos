import type { ReactNode } from 'react';
import { blobPath } from '../../kid/Blob';
import { pairs } from '../../practice/pairs';
import { int, pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import { signQuestion } from '../../practice/SignChoice';
import { MiniPyramidInput, PyramidInput, makePyramid, noCross, type MiniPyramid, type PyramidPuzzle } from './Pyramid';
import { Eqn, Op } from '../../practice/Equation';
import { BalanceIcon, Balances, CUPS, type CupColour, type Pan, type Scale } from './Balance';
import {
  Bond, CompareBars, CompareCut, CupIcon, CupPicture, FamilyTowers, MiniTowers, SplitTower, TowersPicture, familySentence, type Acted, type Family, type FamilyAnswer,
} from './Towers';

/*
 * "Part-whole and fact families" (docs/curriculum.md, P1.3): a number splits into two parts, and the parts make the
 * whole again. From that come the four facts of a fact family (3 + 4 = 7, 4 + 3 = 7, 7 − 3 = 4, 7 − 4 = 3), the
 * missing part, and "how many more?".
 *
 * Three of these change something the child already knows, so each gets an interactive level before it's asked in
 * numbers (see "Show it before you change it" in docs/design-decisions.md):
 *   - a number is also two parts             → Split the tower,          then Missing part
 *   - parts turn around; − takes a part away → Turn it, take it away,    then Fact families
 *   - "how many more?" is a missing part too → Cut it to size,           then How many more?
 *
 * Numbers stay within 10 where the child works with blocks, and within 20 without crossing a ten in numbers
 * (crossing ten is the next Concept). Spoken lines leave out the numbers when they're on screen, so the number of
 * recordings stays small; explanations give the rule.
 */

type Verdict = 'right' | 'wrong' | null;

/** A whole and two parts. Within 10: any split. Within 20: parts that add up without crossing a ten. */
function split(max: 10 | 20, minWhole = 3): { n: number; a: number; b: number } {
  for (;;) {
    const n = max === 10 ? int(minWhole, 10) : int(11, 20);
    const a = int(1, n - 1), b = n - a;
    if (max === 20 && !noCross(a, b)) continue;
    return { n, a, b };
  }
}

/** "7 = 3 + 4" as a picture equation; any of the numbers can be '?'. */
const Fact = ({ x, op, y, z }: { x: number | string; op: '+' | '−'; y: number | string; z: number | string }) => (
  <span className="pw-fact"><Eqn><b>{x}</b> <Op>{op}</Op> <b>{y}</b> <Op>=</Op> <b>{z}</b></Eqn></span>
);

const MISSING_PART = 'The two parts make the whole. Count on from the part you know up to the whole.';
const WHOLE_RULE = 'Put the two parts together to make the whole.';

/* ---------- level 1: split the tower (interactive) ---------- */

/*
 * One action per task, so the level comes in pairs (src/practice/pairs.ts). First: split the tower so the part on the
 * left is the number asked for. Then, on the same tower: "7 = 4 + ?", in the same order as the towers; how many are in
 * the other part?
 */
type SplitTask = { n: number; p: number };
type ActedInput = (q: { value: Acted<number | null>; onChange: (v: Acted<number | null>) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) => ReactNode;

const split1: ExerciseBlock = {
  id: 'split',
  points: [2, 1, 2, 1, 1],
  title: 'Split the tower',
  goal: 'Count up a tower and drag the blocks above the first part to the side, so the first part is the number shown; in the next task, count the other part. The parts make the whole.',
  thumb: <MiniTowers ns={[3, 4]} unit={7} />,
  generate: pairs<SplitTask>(
    (i) => { const n = i < 2 ? int(4, 7) : int(6, 10); return { n, p: int(1, n - 1) }; },
    ({ n, p }) => ({
      key: `split-${n}-${p}`,
      prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{p}</b> <Op>+</Op> ?</Eqn>,
      say: `Keep ${p} blocks, and drag the rest to the side.`,
      answer: {
        kind: 'custom', initial: { at: null, typed: '' } as Acted<number | null>,
        Input: ((q) => <SplitTower n={n} ask={false} {...q} />) as ActedInput,
        ready: (v: Acted<number | null>) => v.at !== null,
        check: (v: Acted<number | null>) => v.at === p,
        solution: { at: p, typed: '' } as Acted<number | null>,
      },
      explanation: 'Count up from the bottom to the end of the first part. Then drag the blocks above it to the side.',
    }),
    ({ n, p }) => ({
      key: `split-ask-${n}-${p}`,
      prompt: null,
      say: 'How many are in the other part?',
      answer: {
        kind: 'custom', initial: { at: p, typed: '' } as Acted<number | null>,
        Input: ((q) => <SplitTower n={n} ask {...q} />) as ActedInput,
        ready: (v: Acted<number | null>) => v.typed !== '',
        check: (v: Acted<number | null>) => Number(v.typed) === n - p,
        solution: { at: p, typed: String(n - p) } as Acted<number | null>,
      },
      explanation: 'Count the blocks in the other part. Together the two parts make the whole.',
    }),
  ),
};

/* ---------- level 2: the missing part ---------- */

const missing: ExerciseBlock = {
  id: 'missing',
  points: [1, 1, 1, 1, 1],
  title: 'Missing part',
  goal: 'Find the missing part of a number bond (whole 7, part 3: the other part is 4), or the whole from two parts; first within 10, then to 20.',
  thumb: <span className="thumb-bond"><Bond whole={7} a={3} b="?" /></span>,
  generate: (i) => {
    if (i < 3) {
      const { n, a, b } = split(10, 4);
      if (i === 2) {
        return {
          key: `whole-${a}-${b}`,
          prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> ?</Eqn>,
          say: 'What is the whole?',
          visual: <Bond whole="?" a={a} b={b} />,
          answer: { kind: 'number', value: n },
          explanation: WHOLE_RULE,
        };
      }
      return {
        key: `part-${n}-${a}`,
        prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> ?</Eqn>,
        say: 'What is the missing part?',
        visual: <Bond whole={n} a={a} b="?" />,
        answer: { kind: 'number', value: b },
        explanation: MISSING_PART,
      };
    }
    const { n, a, b } = split(20);
    if (i === 3) {
      return { key: `part20-${n}-${a}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', answer: { kind: 'number', value: b }, explanation: MISSING_PART };
    }
    return { key: `part20b-${n}-${b}`, prompt: <Eqn>? <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{n}</b></Eqn>, say: 'What number is missing?', answer: { kind: 'number', value: a }, explanation: MISSING_PART };
  },
};

/* ---------- level 3: turn it around, take it away (interactive) ---------- */

type FamilyGoal = 'turn' | 'away0' | 'away1';
type FamilyTask = { goal: FamilyGoal; a: number; b: number };

/*
 * One action per task, so the level comes in pairs (src/practice/pairs.ts). The towers stand over "3 + 4 = 7". First:
 * drag one onto the other's place to turn them around, or drag a part away. Then, on the same towers: the new fact is written under the old
 * one with its answer blank (4 + 3 = ?, 7 − 3 = ?), and the child types it.
 */
function familyTask(goal: FamilyGoal): FamilyTask {
  let a: number, b: number;
  do { a = int(1, 7); b = int(1, 9 - a + 1); } while (a === b || a + b > 10 || a + b < 4);
  return { goal, a, b };
}

function familyParts({ goal, a, b }: FamilyTask) {
  const parts: [number, number] = [a, b];
  const target: Family = goal === 'turn' ? { turned: true, away: null } : { turned: false, away: goal === 'away0' ? 0 : 1 };
  const input = (ask: boolean) => (q: { value: FamilyAnswer; onChange: (v: FamilyAnswer) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) =>
    <FamilyTowers parts={parts} mode={goal === 'turn' ? 'turn' : 'away'} ask={ask} {...q} />;
  return { parts, target, want: familySentence(parts, target), input };
}

function familyAct(task: FamilyTask): Question {
  const { parts, target, input } = familyParts(task);
  const gone = task.goal === 'away0' ? task.a : task.b;
  const same = (v: FamilyAnswer) => v.away === target.away && (target.away !== null || v.turned === target.turned);
  return {
    key: `hands-${task.goal}-${task.a}-${task.b}`,
    prompt: task.goal === 'turn' ? null : <><Op>−</Op> <b>{gone}</b></>,
    say: task.goal === 'turn' ? 'Drag one tower to the other’s place to turn them around.' : `Drag the ${gone} away.`,
    answer: {
      kind: 'custom', initial: { turned: false, away: null, typed: '' } as FamilyAnswer, Input: input(false),
      ready: (v: FamilyAnswer) => v.turned || v.away !== null,
      check: same,
      solution: { ...target, typed: '' } as FamilyAnswer,
    },
    explanation: task.goal === 'turn' ? 'Drag one tower over to the other, and the two towers swap places.' : `Drag away the tower with ${parts[target.away ?? 0]} blocks.`,
  };
}

function familyAsk(task: FamilyTask): Question {
  const { target, want, input } = familyParts(task);
  return {
    key: `hands-ask-${task.goal}-${task.a}-${task.b}`,
    prompt: null,
    say: task.goal === 'turn' ? 'How many blocks are there now?' : 'How many are left?',
    answer: {
      kind: 'custom', initial: { ...target, typed: '' } as FamilyAnswer, Input: input(true),
      ready: (v: FamilyAnswer) => v.typed !== '',
      check: (v: FamilyAnswer) => Number(v.typed) === want[3],
      solution: { ...target, typed: String(want[3]) } as FamilyAnswer,
    },
    explanation: task.goal === 'turn'
      ? 'Turning the parts around doesn’t add or take away any blocks, so the whole is the same number.'
      : 'Take one part away from the whole, and the other part is left.',
  };
}

const turn: ExerciseBlock = {
  id: 'turn',
  points: [2, 1, 2, 1, 1],
  title: 'Turn it around, take it away',
  goal: 'Turn two parts around, or take a part away; in the next task, finish the new fact: 3 + 4 and 4 + 3 make the same whole, and 7 − 3 leaves 4.',
  thumb: <span className="thumb-num">⇄</span>,
  generate: pairs<FamilyTask>(
    (i) => familyTask(i === 0 ? 'turn' : i === 2 ? pick(['away0', 'away1'] as const) : pick(['turn', 'away0', 'away1'] as const)),
    familyAct,
    familyAsk,
  ),
};

/* ---------- level 4: fact families ---------- */

const FAMILY_RULE = 'A fact family uses the same three numbers. The two parts add up to the whole, and taking a part from the whole leaves the other part.';

/** The four facts of a family, as [x, op, y, z]. */
const factsOf = (n: number, a: number, b: number) =>
  [[a, '+', b, n], [b, '+', a, n], [n, '−', a, b], [n, '−', b, a]] as [number, '+' | '−', number, number][];

function blankFact(n: number, a: number, b: number) {
  const [x, op, y, z] = pick(factsOf(n, a, b));
  const at = int(0, 2);
  const vals = [x, y, z];
  const shown = vals.map((v, k) => (k === at ? '?' : v));
  return { fact: <Fact x={shown[0]} op={op} y={shown[1]} z={shown[2]} />, value: vals[at], key: `${x}${op}${y}=${z}@${'abc'[at]}` };
}

const family: ExerciseBlock = {
  id: 'family',
  points: [1, 2, 2, 1, 1],
  title: 'Fact families',
  goal: 'Use the three numbers of a fact family to finish its facts, and spot a fact that doesn’t belong.',
  thumb: <span className="thumb-num">3·4·7</span>,
  generate: (i) => {
    switch (i % 4) {
      case 0: {
        const { n, a, b } = split(10, 4);
        const f = blankFact(n, a, b);
        return { key: `fam-${f.key}`, prompt: f.fact, say: 'What number is missing?', visual: <Bond whole={n} a={a} b={b} />, answer: { kind: 'number', value: f.value }, explanation: FAMILY_RULE };
      }
      case 1: {
        const { n, a, b } = split(i < 2 ? 10 : 20, 4);
        return {
          key: `use-${n}-${a}`,
          prompt: <><Fact x={a} op="+" y={b} z={n} /> <Op>→</Op> <Fact x={n} op="−" y={a} z="?" /></>,
          say: 'Use the first fact to find the missing number.',
          answer: { kind: 'number', value: b },
          explanation: 'If two parts make the whole, taking one part away leaves the other.',
        };
      }
      case 2: {
        // Choosing is the point: which one doesn't belong?
        let s = split(10, 5);
        while (s.a === s.b) s = split(10, 5);
        const { n, a, b } = s;
        const right = shuffle(factsOf(n, a, b)).slice(0, 2).map(([x, op, y, z]) => <Fact x={x} op={op} y={y} z={z} />);
        const wrong = pick([<Fact x={n} op="+" y={a} z={b} />, <Fact x={a} op="−" y={b} z={n} />, <Fact x={b} op="−" y={n} z={a} />]);
        const order = shuffle([0, 1, 2]);
        const options = [wrong, ...right];
        return {
          key: `odd-${n}-${a}-${Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 4)}`,
          prompt: null,
          say: 'Which fact is not in this family?',
          visual: <Bond whole={n} a={a} b={b} />,
          answer: { kind: 'choice', options: order.map((k) => options[k]), correct: order.indexOf(0) },
          explanation: 'In a family fact, the two parts add up to the whole, or a part is taken from the whole. The whole is never a part.',
        };
      }
      default: {
        const { n, a, b } = split(20);
        const f = blankFact(n, a, b);
        return {
          key: `fam20-${f.key}`,
          prompt: <><span className="pw-family">{a} · {b} · {n}</span> <Op>→</Op> {f.fact}</>,
          say: 'What number is missing?',
          answer: { kind: 'number', value: f.value },
          explanation: FAMILY_RULE,
        };
      }
    }
  },
};

/* ---------- level 5: cut it to size (interactive) ---------- */

/* One action per task: first drag the top of the taller tower off, down to size; then, on the same towers, count the blocks taken off. */
type CutTask = { tall: number; short: number };

const cut: ExerciseBlock = {
  id: 'cut',
  points: [2, 1, 2, 1, 1],
  title: 'Cut it to size',
  goal: 'Drag blocks off the taller tower until it is as tall as the other tower; in the next task, count the blocks taken off: that is how many more.',
  thumb: <MiniTowers ns={[3, 5]} unit={7} />,
  generate: pairs<CutTask>(
    (i) => { const tall = i < 2 ? int(4, 7) : int(6, 10); return { tall, short: int(1, tall - 1) }; },
    ({ tall, short }) => ({
      key: `cut-${tall}-${short}`,
      prompt: null, // the towers are the whole task
      say: 'Drag blocks off the taller tower until it is as tall as the other one.',
      answer: {
        kind: 'custom', initial: { at: null, typed: '' } as Acted<number | null>,
        Input: ((q) => <CompareCut tall={tall} short={short} ask={false} {...q} />) as ActedInput,
        ready: (v: Acted<number | null>) => v.at !== null,
        check: (v: Acted<number | null>) => v.at === short,
        solution: { at: short, typed: '' } as Acted<number | null>,
      },
      explanation: 'Pick up the first block that sticks out above the shorter tower, and drag it to the side. The blocks above it come too.',
    }),
    ({ tall, short }) => ({
      key: `cut-ask-${tall}-${short}`,
      prompt: null,
      say: 'How many blocks were taken off?',
      answer: {
        kind: 'custom', initial: { at: short, typed: '' } as Acted<number | null>,
        Input: ((q) => <CompareCut tall={tall} short={short} ask {...q} />) as ActedInput,
        ready: (v: Acted<number | null>) => v.typed !== '',
        check: (v: Acted<number | null>) => Number(v.typed) === tall - short,
        solution: { at: short, typed: String(tall - short) } as Acted<number | null>,
      },
      explanation: 'Line the towers up. The blocks that stick out over the shorter tower are how many more the taller one has.',
    }),
  ),
};

/* ---------- level 6: how many more? ---------- */

const BARS_RULE = 'The longer bar is the whole. The shorter bar is one part, and the difference is the other part.';

const more: ExerciseBlock = {
  id: 'more',
  points: [1, 1, 1, 1, 1],
  title: 'How many more?',
  goal: 'Compare two numbers: how many more, how many in all, how many fewer. First with towers, then with bar models, up to 20.',
  thumb: <svg className="icon" width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><rect x="2" y="3" width="36" height="10" rx="3" fill="#FFD9B5" /><rect x="2" y="17" width="22" height="10" rx="3" fill="#C4D8FF" /><rect x="25" y="17" width="13" height="10" rx="3" fill="#FFF6DA" stroke="#B58900" strokeDasharray="2.5 2" /></svg>,
  generate: (i) => {
    const k = i % 5;
    if (k === 0) {
      const tall = int(3, 10), short = int(1, tall - 1);
      return {
        key: `more-towers-${tall}-${short}`,
        prompt: <Eqn><b>{tall}</b> <Op>=</Op> <b>{short}</b> <Op>+</Op> ?</Eqn>,
        say: 'How many more blocks are in the taller tower?',
        visual: <TowersPicture ns={[short, tall]} />,
        answer: { kind: 'number', value: tall - short },
        explanation: 'Line the towers up. The blocks that stick out over the shorter tower are how many more the taller one has.',
      };
    }
    const { n: big, a: small, b: diff } = split(k === 1 ? 10 : 20, 3);
    const ask = k <= 2 ? 'diff' : k === 3 ? 'big' : 'small';
    return {
      key: `bars-${ask}-${big}-${small}`,
      prompt: ask === 'diff' ? <Eqn><b>{big}</b> <Op>=</Op> <b>{small}</b> <Op>+</Op> ?</Eqn> : ask === 'big' ? <Eqn><b>{small}</b> <Op>+</Op> <b>{diff}</b> <Op>=</Op> ?</Eqn> : <Eqn><b>{big}</b> <Op>−</Op> <b>{diff}</b> <Op>=</Op> ?</Eqn>,
      say: ask === 'diff' ? 'How much longer is the top bar?' : ask === 'big' ? 'How long is the top bar?' : 'How long is the bottom bar?',
      visual: <CompareBars big={big} small={small} ask={ask} />,
      answer: { kind: 'number', value: ask === 'diff' ? diff : ask === 'big' ? big : small },
      explanation: BARS_RULE,
    };
  },
};

/* ---------- level 7: predict — what's under the cup? ---------- */

const CUP_SAY = 'The number on top tells how many blocks there are in all. How many are under the cup?';

/** Which sign, without working anything out: what does turning, adding or taking away do? */
function predictSign(): Question {
  const kind = pick(['turn', 'add', 'take', 'bigger-part', 'take-more'] as const);
  let a = int(2, 8), b = int(1, 9 - a);
  if (a === b) b = a > 1 ? a - 1 : a + 1;
  const c = b + int(1, Math.max(1, 9 - a - b)) ; // a bigger second part
  const n = a + b;
  const flip = Math.random() < 0.5; // which side the expression is on
  let left: ReactNode, right: ReactNode, cmp: number, explanation: string;
  switch (kind) {
    case 'turn': left = <><b>{a}</b> <Op>+</Op> <b>{b}</b></>; right = <><b>{b}</b> <Op>+</Op> <b>{a}</b></>; cmp = 0; explanation = 'Turning the parts around doesn’t change the whole.'; break;
    case 'add': left = <><b>{a}</b> <Op>+</Op> <b>{b}</b></>; right = <b>{a}</b>; cmp = 1; explanation = 'Adding a part makes more.'; break;
    case 'take': left = <><b>{n}</b> <Op>−</Op> <b>{b}</b></>; right = <b>{n}</b>; cmp = -1; explanation = 'Taking a part away leaves less.'; break;
    case 'bigger-part': left = <><b>{a}</b> <Op>+</Op> <b>{b}</b></>; right = <><b>{a}</b> <Op>+</Op> <b>{c}</b></>; cmp = -1; explanation = 'Both start with the same number. The one that adds the bigger part makes more.'; break;
    default: left = <><b>{a + c}</b> <Op>−</Op> <b>{b}</b></>; right = <><b>{a + c}</b> <Op>−</Op> <b>{c}</b></>; cmp = 1; explanation = 'Both start with the same number. Taking more away leaves less.';
  }
  if (flip) { [left, right] = [right, left]; cmp = -cmp; }
  return signQuestion({
    key: `sign-${kind}-${a}-${b}-${c}-${flip}`,
    left: { body: <span className="sc-expr">{left}</span> },
    right: { body: <span className="sc-expr">{right}</span> },
    correct: cmp + 1,
    explanation: `${explanation} You don’t need to work it out!`,
  });
}

function cupQuestion(max: 10 | 20): Question {
  for (;;) {
    const total = max === 10 ? int(4, 10) : int(11, 20);
    const shown = int(1, Math.min(10, total - 1));
    if (max === 20 && !noCross(shown, total - shown)) continue;
    return {
      key: `cup-${total}-${shown}`,
      prompt: null,
      say: CUP_SAY,
      visual: <CupPicture total={total} shown={shown} />,
      answer: { kind: 'number', value: total - shown },
      explanation: 'The blocks you can see and the blocks under the cup make the whole. The missing part is under the cup.',
    };
  }
}

const cup: ExerciseBlock = {
  id: 'cup',
  points: [1, 1, 1, 1, 2],
  title: 'What’s under the cup?',
  goal: 'Predict: how many blocks hide under a cup when you know how many there are in all; and choose <, = or > without working anything out.',
  thumb: <CupIcon size={34} />,
  generate: (i) => {
    switch (i) {
      case 0: return cupQuestion(10);
      case 1: return predictSign();
      case 2: return cupQuestion(10);
      case 3: return predictSign();
      default: return cupQuestion(20);
    }
  },
};

/* ---------- level 8: puzzle — number pyramids ---------- */

const PyramidIcon = ({ size = 34 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {[[17, 4], [8, 18], [26, 18], [0, 32], [17, 32], [34, 32]].map(([x, y], k) => <rect key={k} x={x + 1} y={y + 1} width="13" height="12" rx="3" fill={k === 0 ? '#FFF6DA' : '#fff'} stroke={k === 0 ? '#FFC531' : '#C9C5DD'} strokeWidth="2" />)}
  </svg>
);

export function pyramidQuestion(puzzle: PyramidPuzzle, stumper = false): Question {
  const solution = puzzle.solution.map(String);
  const initial = puzzle.solution.map((n, k) => (puzzle.given[k] ? String(n) : ''));
  return {
    key: `pyr-${solution.join('.')}-${puzzle.given.map((g) => (g ? 'g' : 'o')).join('')}`,
    prompt: null,
    say: stumper ? 'A tricky pyramid! Each brick is the two bricks under it added together.' : 'Fill in the number pyramid. Each brick is the two bricks under it added together.',
    answer: {
      kind: 'custom', initial,
      Input: (p: { value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) => <PyramidInput puzzle={puzzle} {...p} />,
      ready: (v: string[]) => v.every((x) => x !== ''),
      check: (v: string[]) => v.every((x, k) => Number(x) === puzzle.solution[k]),
      solution,
    },
    explanation: stumper
      ? 'The middle bottom brick is added in twice on the way to the top. Take the two corners away from the top, then halve what is left.'
      : 'Add two bricks to get the brick above them. If you know a brick and one brick under it, the other one is the missing part.',
  };
}

/*
 * Pyramid starters: before the puzzle, the child works out its rule. Small pyramids (two bricks and one on top) whose
 * bricks hold blocks, the left brick's orange and the right one's green, with the top brick holding both. First the
 * top brick's blocks are shown (count them), then only the bottom bricks' (add them), then a bottom brick is missing
 * (the top's blocks of the other colour), then numbers alone; the last is a full pyramid with one brick empty.
 */
const MINI_TOP = 'The top brick holds the blocks of both bricks under it, so its number is the two numbers added together.';
const MINI_BOTTOM = 'The top brick holds the blocks of both bricks under it. Take away the brick you know: the rest belong to the empty brick.';

function miniQuestion(i: number): Question {
  const a = int(2, 5), b = int(2, i === 3 ? 5 : Math.min(5, 9 - a));
  const total = a + b;
  const missing: 0 | 1 | 2 = i === 2 ? pick([0, 1] as const) : 2;
  const blocks: MiniPyramid['blocks'] = i === 0 ? [true, true, true] : i === 1 ? [true, true, false] : i === 2 ? [missing !== 0, missing !== 1, true] : [false, false, false];
  const puzzle: MiniPyramid = { solution: [a, b, total], given: [missing !== 0, missing !== 1, missing !== 2], blocks };
  const solution = puzzle.solution.map(String);
  return {
    key: `mini-${'abcde'[i]}-${a}-${b}-${'lrt'[missing]}`,
    prompt: null,
    say: missing === 2 ? 'Which number goes in the top brick?' : 'Which number goes in the empty brick?',
    answer: {
      kind: 'custom',
      initial: solution.map((x, k) => (k === missing ? '' : x)),
      Input: (p: { value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) => <MiniPyramidInput puzzle={puzzle} {...p} />,
      ready: (v: string[]) => v[missing] !== '',
      check: (v: string[]) => Number(v[missing]) === puzzle.solution[missing],
      solution,
    },
    explanation: missing === 2 ? MINI_TOP : MINI_BOTTOM,
  };
}

/** A full pyramid with one brick empty: the middle row or the top. */
function oneEmptyPyramid(): Question {
  const full = makePyramid(0);
  const empty = pick([3, 4, 5]);
  const puzzle: PyramidPuzzle = { solution: full.solution, given: full.solution.map((_, k) => k !== empty) };
  const q = pyramidQuestion(puzzle);
  return { ...q, key: `${q.key}-one`, say: 'Which number goes in the empty brick?', explanation: 'Each brick is the two bricks under it added together.' };
}

const pyramidStart: ExerciseBlock = {
  id: 'pyr-start',
  points: [2, 2, 2, 2, 3],
  title: 'Pyramid starters',
  goal: 'Small number pyramids whose bricks hold blocks: work out that a brick holds the blocks of the two bricks under it, then use it with numbers alone.',
  thumb: <PyramidIcon size={30} />,
  generate: (i) => (i < 4 ? miniQuestion(i) : oneEmptyPyramid()),
};

const pyramid: ExerciseBlock = {
  id: 'pyramid',
  points: [4, 5, 5, 6, 6],
  title: 'Number pyramids',
  goal: 'Fill in number pyramids: each brick is the sum of the two bricks under it. Later ones need finding missing parts.',
  thumb: <PyramidIcon size={30} />,
  generate: (i) => pyramidQuestion(makePyramid([0, 1, 1, 2, 2][Math.min(i, 4)])),
};

/* ---------- stretch ---------- */

const stretchQuestions: (() => Question)[] = [
  // Both sides of = are the same: the answer isn't the total of everything.
  () => {
    const { n, a, b } = split(10, 5);
    let c = int(1, n - 1);
    while (c === a || c === b) c = int(1, n - 1);
    return {
      key: `balance-${a}-${b}-${c}`,
      prompt: <Eqn><b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>=</Op> <b>{c}</b> <Op>+</Op> ?</Eqn>,
      say: 'What number makes both sides the same? Careful!',
      answer: { kind: 'number', value: n - c },
      explanation: 'The equals sign means both sides make the same number. Work out the left side first, then find the missing part on the right.',
    };
  },
  // Tens make tens: 70 = 40 + 30.
  () => {
    const { n, a } = split(10, 3);
    return {
      key: `tens-${n}-${a}`,
      prompt: <Eqn><b>{n * 10}</b> <Op>=</Op> <b>{a * 10}</b> <Op>+</Op> ?</Eqn>,
      say: 'What is the missing part?',
      answer: { kind: 'number', value: (n - a) * 10 },
      explanation: 'Think in tens: the whole and the parts are all tens, so it works just like the ones.',
    };
  },
  // A number is its tens and its ones.
  () => {
    const t = int(2, 9), o = int(1, 9), n = t * 10 + o;
    return Math.random() < 0.5
      ? { key: `pv-o-${n}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{t * 10}</b> <Op>+</Op> ?</Eqn>, say: 'What is the missing part?', answer: { kind: 'number', value: o }, explanation: 'A number is made of its tens and its ones.' }
      : { key: `pv-t-${n}`, prompt: <Eqn><b>{n}</b> <Op>=</Op> ? <Op>+</Op> <b>{o}</b></Eqn>, say: 'What number is missing?', answer: { kind: 'number', value: t * 10 }, explanation: 'A number is made of its tens and its ones.' };
  },
  // Three parts.
  () => {
    const a = int(1, 4), b = int(1, 4), c = int(1, 9 - a - b + 1);
    const n = a + b + c;
    return {
      key: `three-${a}-${b}-${c}`,
      prompt: <Eqn><b>{n}</b> <Op>=</Op> <b>{a}</b> <Op>+</Op> <b>{b}</b> <Op>+</Op> ?</Eqn>,
      say: 'What is the missing part?',
      answer: { kind: 'number', value: c },
      explanation: 'Add the parts you know first. Then find what’s missing to make the whole.',
    };
  },
  // A pyramid that plain steps can't finish.
  () => pyramidQuestion(makePyramid(0, true), true),
  // A family fact to 20 with the part missing in the middle.
  () => {
    const { n, a, b } = split(20);
    return {
      key: `s-mid-${n}-${a}`,
      prompt: <Fact x={n} op="−" y="?" z={b} />,
      say: 'What number is missing?',
      answer: { kind: 'number', value: a },
      explanation: 'Taking a part away from the whole leaves the other part. So the missing number is the part that isn’t there.',
    };
  },
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  points: [2, 2, 2, 2, 2],
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: both sides of =, bonds of tens, three parts, a pyramid with the middle missing, and families to 20.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

/* ---------- logic puzzles: cup balances ---------- */

/*
 * Cup balances (see "Logic puzzles" in docs/design-decisions.md): level scales, with cups that hide blocks. Cups of
 * the same colour always hide the same number. Using what one scale tells on another is the new thing, so the maths
 * is this Concept's simplest: parts and wholes within 10, with every block in view. The starters come after *Missing
 * part* (one scale: the cup is the missing part; then two cups of a colour share the blocks); the puzzles, with two
 * scales to put together, after *Fact families*.
 */
export type BalanceKind = 'one' | 'plus' | 'two' | 'two-plus' | 'chain' | 'share-chain' | 'extra' | 'swap' | 'cup-plus' | 'bigger';

const BALANCE_RULE: Record<BalanceKind, string> = {
  one: 'The scales are level, so both sides weigh the same. The cup hides as many blocks as the other side has.',
  plus: 'Both sides weigh the same. Take the blocks next to the cup away from the other side: the rest are under the cup.',
  two: 'Cups of the same colour hide the same number of blocks. Share the blocks on the other side equally between the two cups.',
  'two-plus': 'Take away the blocks next to the cups first. Then share what is left equally between the two cups of the same colour.',
  chain: 'Find what the first cup hides on the scales where it is alone. Then use it on the other scales.',
  'share-chain': 'Two cups of the same colour share their blocks equally. Then use that cup on the other scales.',
  extra: 'The second scales have one cup more than the first. That cup makes the difference.',
  swap: 'The cup on its own balances some blocks, so it hides that many. The two cups of the same colour share them.',
  'cup-plus': 'Find what the cup on its own hides first. The other cup hides that many and the blocks next to it.',
  bigger: 'One cup is as heavy as the other cup and some blocks. Take those blocks away, and two cups of the same colour are left to share the rest.',
};

const pan = (cups: CupColour[], blocks = 0): Pan => ({ cups, blocks });

/**
 * The scales of a kind, the cup asked about and its number. `x` and `y` are the two cup colours. `max` is the most
 * blocks on a pan: 10 here; 20 when the puzzle comes back with crossing ten in the mixed chapter (P1.M1), where the
 * biggest pan always has more than ten blocks.
 */
function balancePuzzle(kind: BalanceKind, max: 10 | 20 = 10): { scales: Scale[]; ask: CupColour; value: number; nums: number[] } {
  const [x, y] = shuffle(['o', 'b', 'g'] as CupColour[]);
  for (;;) {
    const big = max === 20;
    const k = big ? int(3, 9) : int(1, 6), m = big ? int(3, 9) : int(1, 6), a = big ? int(2, 8) : int(1, 5);
    const r = balanceAttempt(kind, x, y, k, m, a, max);
    if (r && (!big || Math.max(...r.nums) > 10)) return r;
  }
}

function balanceAttempt(kind: BalanceKind, x: CupColour, y: CupColour, k: number, m: number, a: number, max: number): { scales: Scale[]; ask: CupColour; value: number; nums: number[] } | null {
  switch (kind) {
    case 'one': if (k < 2) return null; return { scales: [{ left: pan([x]), right: pan([], k) }], ask: x, value: k, nums: [k] };
    case 'plus': if (k + a > max) return null; return { scales: [{ left: pan([x], a), right: pan([], k + a) }], ask: x, value: k, nums: [a, k + a] };
    case 'two': if (2 * k > max) return null; return { scales: [{ left: pan([x, x]), right: pan([], 2 * k) }], ask: x, value: k, nums: [2 * k] };
    case 'two-plus': if (2 * k + a > max) return null; return { scales: [{ left: pan([x, x], a), right: pan([], 2 * k + a) }], ask: x, value: k, nums: [a, 2 * k + a] };
    case 'chain':
      if (k === m || k + m > max) return null;
      return { scales: [{ left: pan([x]), right: pan([], k) }, { left: pan([x, y]), right: pan([], k + m) }], ask: y, value: m, nums: [k, k + m] };
    case 'share-chain':
      if (k === m || 2 * k > max || k + m > max) return null;
      return { scales: [{ left: pan([x, x]), right: pan([], 2 * k) }, { left: pan([x, y]), right: pan([], k + m) }], ask: y, value: m, nums: [2 * k, k + m] };
    case 'extra':
      if (k === m || k + 2 * m > max) return null;
      return { scales: [{ left: pan([x, y]), right: pan([], k + m) }, { left: pan([x, y, y]), right: pan([], k + 2 * m) }], ask: y, value: m, nums: [k + m, k + 2 * m] };
    case 'swap':
      if (2 * k > max) return null;
      return { scales: [{ left: pan([x, x]), right: pan([y]) }, { left: pan([y]), right: pan([], 2 * k) }], ask: x, value: k, nums: [2 * k] };
    case 'cup-plus':
      if (m + a > max) return null;
      return { scales: [{ left: pan([x]), right: pan([y], a) }, { left: pan([y]), right: pan([], m) }], ask: x, value: m + a, nums: [a, m] };
    default: // bigger: x is y and a blocks; x and y together balance 2m + a
      if (2 * m + a > max) return null;
      return { scales: [{ left: pan([x, y]), right: pan([], 2 * m + a) }, { left: pan([x]), right: pan([y], a) }], ask: y, value: m, nums: [2 * m + a, a] };
  }
}

export function balanceQuestion(kind: BalanceKind, max: 10 | 20 = 10): Question {
  const { scales, ask, value, nums } = balancePuzzle(kind, max);
  const letters: Record<BalanceKind, string> = { one: 'a', plus: 'b', two: 'c', 'two-plus': 'd', chain: 'e', 'share-chain': 'f', extra: 'g', swap: 'h', 'cup-plus': 'i', bigger: 'j' };
  return {
    key: `bal-${letters[kind]}-${nums.join('-')}`,
    prompt: null, // the scales are the whole task
    say: `How many blocks are under the ${CUPS[ask].name} cup?`,
    visual: <Balances scales={scales} />,
    answer: { kind: 'number', value },
    explanation: BALANCE_RULE[kind],
  };
}

const balanceStart: ExerciseBlock = {
  id: 'bal-start',
  points: [2, 2, 2, 3, 3],
  title: 'Balance starters',
  goal: 'Logic: level scales weigh the same on both sides, and cups of the same colour hide the same number of blocks. How many are under a cup? One scale, then two.',
  logic: true,
  thumb: <BalanceIcon size={42} />,
  generate: (i) => balanceQuestion((['one', 'plus', 'two', 'two-plus', 'chain'] as const)[i]),
};

const balance: ExerciseBlock = {
  id: 'balance',
  points: [4, 4, 4, 4, 5],
  title: 'Cup balances',
  goal: 'Logic: put two scales together: share between cups of a colour, find the cup that makes the difference, put a cup in place of the blocks it balances.',
  logic: true,
  thumb: <BalanceIcon size={42} />,
  generate: (i) => balanceQuestion((['share-chain', 'extra', 'swap', 'cup-plus', 'bigger'] as const)[i]),
};

export const blocks: ExerciseBlock[] = [split1, missing, balanceStart, turn, family, balance, cut, more, cup, pyramidStart, pyramid, stretch];

/** The playground's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(23)} fill="#FFE3C8" /></svg>
    <MiniTowers ns={[3, 4]} unit={6} />
  </span>
);
