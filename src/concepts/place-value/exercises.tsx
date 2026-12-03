import type { ReactNode } from 'react';
import { blobPath } from '../../kid/Blob';
import { BuildIcon, OneIcon, TenIcon } from '../../kid/icons';
import { pairs } from '../../practice/pairs';
import { int, pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import BlocksPicture, { digitColour } from './blocksPicture';
import Crossword, { type Cells, type Clues } from './Crossword';
import RegroupInput, { breakTen, makeTen, regroupOf, type RegroupAnswer } from './Regroup';
import { Eqn, Op } from '../../practice/Equation';
import { Train, TrainIcon } from './Train';

/*
 * Questions are written for children who can't read well yet: each prompt is a short picture equation
 * (numbers, a ten-stick icon for "tens", a cube icon for "ones") and `say` is the same question in words,
 * read aloud.
 *
 * The levels follow docs/curriculum.md (P1.1): see it (pictures), build it, read the digits, break and make tens by
 * hand, rename in numbers (a ten as ten ones), predict, then a puzzle (number crosswords), then the stretch.
 */

const plural = (k: number, word: string) => `${k} ${word}${k === 1 ? '' : 's'}`;
const split = (n: number) => ({ t: Math.floor(n / 10), o: n % 10 });

const Ten = () => <TenIcon className="q-ten" />;
const One = () => <OneIcon className="q-one" />;
/** A number of tens or ones: "4 ▮" or "7 ■". */
const Qty = ({ n, of }: { n: number; of: 'ten' | 'one' }) => <span className="qty"><b>{n}</b>{of === 'ten' ? <Ten /> : <One />}</span>;
/** "+ 7": an operator kept on the same line as what follows it, when a clue wraps. */
const Then = ({ op, children }: { op: string; children: ReactNode }) => <span className="q-then"><Op>{op}</Op> {children}</span>;
/** "4 ▮ + 7 ■" */
const TensOnes = ({ t, o }: { t: number; o: number }) => <><Qty n={t} of="ten" /> <Then op="+"><Qty n={o} of="one" /></Then></>;
/** A two-digit number with each digit in its colour; `mark` circles one digit, or both. */
const Num = ({ n, mark }: { n: number; mark?: 'tens' | 'ones' | 'both' }) => {
  const { t, o } = split(n);
  return (
    <span className="q-num">
      <span className={mark === 'tens' || mark === 'both' ? 'mark' : ''} style={{ color: digitColour(t, 'tens') }}>{t}</span>
      <span className={mark === 'ones' || mark === 'both' ? 'mark' : ''} style={{ color: digitColour(o, 'ones') }}>{o}</span>
    </span>
  );
};

/* ---------- the build input: make a number from tens and ones ---------- */

interface Built {
  tens: number;
  ones: number;
}

function BuildInput({ value, onChange, disabled }: { value: Built; onChange: (v: Built) => void; disabled: boolean }) {
  const set = (tens: number, ones: number) => onChange({ tens: Math.max(0, Math.min(9, tens)), ones: Math.max(0, Math.min(9, ones)) });
  const row = (kind: 'ten' | 'one') => {
    const n = kind === 'ten' ? value.tens : value.ones;
    const change = (d: number) => (kind === 'ten' ? set(value.tens + d, value.ones) : set(value.tens, value.ones + d));
    return (
      <div className="stepper">
        <button className="step-btn minus" disabled={disabled || n === 0} onClick={() => change(-1)} aria-label={`One ${kind} fewer`}>−</button>
        <span className="step-val">{kind === 'ten' ? <TenIcon size={44} /> : <OneIcon size={30} />}<b>{n}</b></span>
        <button className="step-btn plus" disabled={disabled || n === 9} onClick={() => change(1)} aria-label={`One ${kind} more`}>+</button>
      </div>
    );
  };
  return (
    <div className="build">
      <div className="build-pic">
        <BlocksPicture tens={value.tens} ones={value.ones} unit={60} />
      </div>
      <div className="build-steppers">
        {row('ten')}
        {row('one')}
      </div>
    </div>
  );
}

function buildQuestion(n: number, key: string, prompt: Question['prompt'], say: string): Question {
  const { t, o } = split(n);
  return {
    key,
    prompt,
    say,
    answer: { kind: 'custom', initial: { tens: 0, ones: 0 }, Input: BuildInput, check: (v: Built) => v.tens === t && v.ones === o, solution: { tens: t, ones: o } },
    explanation: `${n} is ${plural(t, 'ten')} and ${plural(o, 'one')}.`,
  };
}

/* ---------- level 1: read tens and ones from a picture ---------- */

const read: ExerciseBlock = {
  id: 'read',
  points: [2, 2, 2, 2, 2],
  title: 'Count the tens and ones',
  goal: 'Look at the blocks and say how many tens, how many ones, and what number they make.',
  thumb: (
    <span className="thumb-stack">
      <BlocksPicture tens={1} ones={4} unit={5} />
      <b className="thumb-q">?</b>
    </span>
  ),
  generate: (i) => {
    const n = int(11, 49);
    const { t, o } = split(n);
    const visual = <BlocksPicture tens={t} ones={o} unit={64} />; // drawn big; CSS shrinks it to the space there is
    const explanation = `${plural(t, 'ten')} and ${plural(o, 'one')} make ${n}.`;
    if (i % 3 === 0) return { key: `read-t-${n}`, prompt: null, say: 'How many tens?', visual, answer: { kind: 'number', value: t }, explanation };
    // Not "How many ones?": every ten in the picture is made of ones too, so all the blocks are ones. Asking for
    // the ones next to the tens is the usual "_ tens and _ ones" split.
    if (i % 3 === 1) return { key: `read-o-${n}`, prompt: <><Qty n={t} of="ten" /> <Op>+</Op> ? <One /></>, say: `${plural(t, 'ten')} and how many ones?`, visual, answer: { kind: 'number', value: o }, explanation };
    return { key: `read-n-${n}`, prompt: null, say: 'What number is this?', visual, answer: { kind: 'number', value: n }, explanation };
  },
};

/* ---------- level 2: build a number ---------- */

const build: ExerciseBlock = {
  id: 'build',
  points: [2, 2, 2, 2, 2],
  title: 'Build the number',
  goal: 'Make a number from tens and ones.',
  thumb: (
    <span className="thumb-stack">
      <BuildIcon size={30} />
      <b className="thumb-n">36</b>
    </span>
  ),
  generate: (i) => {
    // Smaller numbers first, then up to 99; the last one has no ones at all.
    const n = i === 4 ? int(2, 9) * 10 : i < 2 ? int(12, 39) : int(41, 99);
    return buildQuestion(n, `build-${n}`, <><BuildIcon size={44} /> <Num n={n} /></>, `Build ${n}.`);
  },
};

/* ---------- level 3: what each digit is worth ---------- */

const digits: ExerciseBlock = {
  id: 'digits',
  points: [1, 1, 1, 1, 1],
  title: 'What is each digit worth?',
  goal: 'Use the digits of a number up to 99: the tens digit counts tens, the ones digit counts ones.',
  thumb: <span className="thumb-num"><Num n={47} /></span>,
  generate: (i) => {
    const n = int(21, 98);
    const { t, o } = split(n);
    if (o === 0 || t === o) return digits.generate(i);
    switch (i % 4) {
      case 0:
        // Typed, not picked: multiple choice is kept for quiz questions where choosing is the point.
        return {
          key: `value-${n}`,
          prompt: <><Num n={n} mark="tens" /> <Op>→</Op> ?</>,
          say: `In ${n}, what is the ${t} worth?`,
          answer: { kind: 'number', value: t * 10 },
          explanation: `The ${t} is in the tens place. It means ${t} tens: ${t * 10}.`,
        };
      case 1:
        return {
          key: `compose-${n}`,
          prompt: <Eqn><TensOnes t={t} o={o} /> <Op>=</Op> ?</Eqn>,
          say: `${plural(t, 'ten')} and ${plural(o, 'one')} make what number?`,
          answer: { kind: 'number', value: n },
          explanation: `${t} tens are ${t * 10}, and ${o} more make ${n}.`,
        };
      case 2:
        return {
          key: `sum-${n}`,
          prompt: <Eqn>{t * 10} <Op>+</Op> {o} <Op>=</Op> ?</Eqn>,
          say: `${t * 10} plus ${o}?`,
          answer: { kind: 'number', value: n },
          explanation: `${t * 10} is ${t} tens. Add ${plural(o, 'one')} to get ${n}.`,
        };
      default:
        return {
          key: `tens-in-${n}`,
          prompt: <><Num n={n} /> <Op>→</Op> ? <Ten /></>,
          say: `How many tens are in ${n}?`,
          answer: { kind: 'number', value: t },
          explanation: `${n} is ${t} tens and ${plural(o, 'one')}.`,
        };
    }
  },
};

/* ---------- level 4: break a ten, make a ten (interactive) ---------- */

/*
 * Before renaming is asked in numbers ("45 is 3 tens and how many ones?"), the child does it with their hands: drag a
 * ten over to the ones and it breaks into ten ones, or drag ten ones over to the tens and they make a ten. Doing it isn't enough, though: the
 * point is that the number stays the same. Every task has one action, so the level comes in pairs: first the child
 * changes the blocks; in the next task the blocks stand as they were left, a second sentence is written under the
 * first ("35 = 3 tens + 5 ones", "? = 2 tens + 15 ones"), and the child says how many blocks there are now, then
 * watches them being counted. See "Show it before you change it" in design-decisions.md.
 *
 * Nothing else is on the screen: no prompt and no buttons.
 */
interface RegroupTask { t: number; o: number; change: -2 | -1 | 1 }

function regroupParts({ t, o, change }: RegroupTask) {
  // `change` is how the number of tens changes: -1 or -2 break tens, +1 makes one.
  const start = change > 0 ? regroupOf(t - 1, o + 10) : regroupOf(t, o);
  const target = start.tens.length + change;
  let after = start;
  for (let k = 0; k < Math.abs(change); k++) after = change > 0 ? makeTen(after) : breakTen(after);
  const room = { tens: Math.max(start.tens.length, target), ones: Math.max(start.ones.length, after.ones.length) };
  const input = (mode: 'act' | 'ask') =>
    (p: { value: RegroupAnswer; onChange: (v: RegroupAnswer) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) =>
      <RegroupInput start={start} target={target} room={room} mode={mode} {...p} />;
  return { n: t * 10 + o, start, target, after, input };
}

/** Change the blocks: break a ten, or make one. */
function regroupAct(task: RegroupTask): Question {
  const { n, start, target, after, input } = regroupParts(task);
  const make = task.change > 0;
  return {
    key: `regroup-${n}-${task.change}`,
    prompt: null, // the blocks and their sentence are the whole task
    say: make ? 'Drag ten ones over to the tens to make a ten.' : 'Drag a ten over to the ones to break it.',
    answer: {
      kind: 'custom',
      initial: { blocks: start, typed: '' } as RegroupAnswer,
      Input: input('act'),
      ready: (v: RegroupAnswer) => v.blocks.tens.length === target,
      check: (v: RegroupAnswer) => v.blocks.tens.length === target,
      solution: { blocks: after, typed: '' } as RegroupAnswer,
    },
    explanation: make ? 'Pick up the ones and drag them over to the tens: ten of them come together as a ten.' : 'Drag a ten over to the ones: its ten blocks become ten ones.',
  };
}

/** The blocks have been changed: how many are there now? */
function regroupAsk(task: RegroupTask): Question {
  const { n, after, input } = regroupParts(task);
  return {
    key: `regroup-ask-${n}-${task.change}`,
    prompt: null,
    say: 'How many blocks are there now?',
    answer: {
      kind: 'custom',
      initial: { blocks: after, typed: '' } as RegroupAnswer,
      Input: input('ask'),
      ready: (v: RegroupAnswer) => v.typed !== '',
      check: (v: RegroupAnswer) => Number(v.typed) === n,
      solution: { blocks: after, typed: String(n) } as RegroupAnswer,
    },
    explanation: task.change > 0
      ? 'Making a ten doesn’t add or take away any blocks. There are more tens and fewer ones, but it’s the same number.'
      : 'Breaking a ten doesn’t add or take away any blocks. There are fewer tens and more ones, but it’s the same number.',
  };
}

const regroup: ExerciseBlock = {
  id: 'regroup',
  points: [2, 1, 2, 1, 1],
  title: 'Break a ten, make a ten',
  goal: 'Break a ten into 10 ones, or make a ten from 10 ones; in the next task, say how many blocks there are now. The number stays the same, only the tens and ones change.',
  thumb: (
    <span className="thumb-stack">
      <TenIcon size={30} />
      <b className="thumb-q">↔</b>
      <OneIcon size={14} />
    </span>
  ),
  generate: pairs<RegroupTask>(
    (i) => i === 0 ? { t: int(2, 7), o: int(1, 9), change: -1 }
      : i === 2 ? { t: int(2, 8), o: int(0, 9), change: 1 }
        : pick([{ t: int(3, 6), o: int(0, 9), change: -2 }, { t: int(4, 9), o: int(0, 9), change: -1 }, { t: int(2, 9), o: int(0, 9), change: 1 }] as RegroupTask[]),
    regroupAct,
    regroupAsk,
  ),
};

/* ---------- level 5: make it another way (renaming, in numbers) ---------- */

/*
 * Renaming is the syllabus's word for regrouping: 64 is 6 tens and 4 ones, and also 5 tens and 14 ones.
 * It's what column subtraction will need later (P1.5), and what the stretch's "too many ones" questions build on.
 */
const rename: ExerciseBlock = {
  id: 'rename',
  points: [2, 2, 2, 2, 2],
  title: 'Make it another way',
  goal: 'Rename a number: break one ten into 10 ones (64 is 5 tens and 14 ones), and back.',
  thumb: (
    <span className="thumb-stack">
      <BlocksPicture tens={1} ones={12} unit={4} />
    </span>
  ),
  generate: (i) => {
    const t = int(2, 9), o = int(0, 9), n = t * 10 + o;
    const broken = `Break one ten into 10 ones: ${n} is ${plural(t - 1, 'ten')} and ${o + 10} ones.`;
    switch (i % 4) {
      case 0:
        // With the picture: the loose ones can be counted.
        return {
          key: `rename-ones-pic-${n}`,
          prompt: <Eqn><Num n={n} /> <Op>=</Op> <Qty n={t - 1} of="ten" /> <Op>+</Op> ? <One /></Eqn>,
          say: `${n} is ${plural(t - 1, 'ten')} and how many ones?`,
          visual: <BlocksPicture tens={t - 1} ones={o + 10} unit={64} />,
          answer: { kind: 'number', value: o + 10 },
          explanation: broken,
        };
      case 1:
        return {
          key: `rename-ones-${n}`,
          prompt: <Eqn><Num n={n} /> <Op>=</Op> <Qty n={t - 1} of="ten" /> <Op>+</Op> ? <One /></Eqn>,
          say: `${n} is ${plural(t - 1, 'ten')} and how many ones?`,
          answer: { kind: 'number', value: o + 10 },
          explanation: broken,
        };
      case 2:
        return {
          key: `rename-tens-${n}`,
          prompt: <Eqn><Num n={n} /> <Op>=</Op> ? <Ten /> <Op>+</Op> <Qty n={o + 10} of="one" /></Eqn>,
          say: `${n} is how many tens and ${o + 10} ones?`,
          answer: { kind: 'number', value: t - 1 },
          explanation: `${o + 10} ones are 1 ten and ${plural(o, 'one')}. So ${n} is ${plural(t - 1, 'ten')} and ${o + 10} ones.`,
        };
      default: {
        // Choosing is the point: the wrong options forget the broken ten, or keep it as well.
        const options = [<TensOnes t={t - 1} o={o + 10} />, <TensOnes t={t - 1} o={o} />, <TensOnes t={t} o={o + 10} />];
        const order = shuffle([0, 1, 2]);
        return {
          key: `rename-pick-${n}`,
          prompt: <Eqn>? <Op>=</Op> <Num n={n} /></Eqn>,
          say: `Which one makes ${n}?`,
          answer: { kind: 'choice', options: order.map((k) => options[k]), correct: order.indexOf(0) },
          explanation: broken,
        };
      }
    }
  },
};

/* ---------- level 6: predict ---------- */

type Step = { by: 1 | 10; sign: 1 | -1 };

/** A number and a change (±1 or ±10) that keeps it between 10 and 99. Half the ±1 changes cross a ten. */
function stepQuestion(): { n: number; step: Step; r: number } {
  const step: Step = { by: pick([1, 10] as const), sign: pick([1, -1] as const) };
  let n: number;
  if (step.by === 10) n = step.sign > 0 ? int(10, 89) : int(20, 99);
  else if (Math.random() < 0.5) n = step.sign > 0 ? int(1, 8) * 10 + 9 : int(2, 9) * 10; // crosses a ten
  else n = step.sign > 0 ? int(1, 9) * 10 + int(0, 8) : int(1, 9) * 10 + int(1, 9);
  return { n, step, r: n + step.sign * step.by };
}

const StepPrompt = ({ n, step }: { n: number; step: Step }) => <><Num n={n} /> <Op>{step.sign > 0 ? '+' : '−'}</Op> {step.by}</>;

/*
 * The step questions' spoken lines don't repeat the numbers: they are on screen, and every number in a sentence
 * would be another recording (see "Recording rule" in docs/curriculum.md). The explanations say the rule instead.
 */
function stepExplanation(n: number, step: Step, r: number) {
  // Said in tens and ones, not digits: see "No 'digit' in tasks" in docs/design-decisions.md.
  if (step.by === 10) return step.sign > 0 ? 'Adding 10 is one more ten. The ones stay the same.' : 'Taking away 10 is one ten fewer. The ones stay the same.';
  if (Math.floor(n / 10) === Math.floor(r / 10)) return step.sign > 0 ? 'Adding 1 is one more one. The tens stay the same.' : 'Taking away 1 is one one fewer. The tens stay the same.';
  return step.sign > 0
    ? '9 ones and 1 more make a new ten. So there is one more ten, and 0 ones.'
    : 'There are no ones to take away, so a ten is broken into 10 ones. Take 1 away: 9 ones are left, and one ten fewer.';
}

/** Clue sentences for "Who am I?". Each comes with its picture. */
function riddle(): Question {
  // No clue mentions digits ("My two digits add up to 7" was taken out): clues are about tens, ones and where the
  // number stands.
  const kind = pick(['tens+more', 'ones+more', 'ones+between', 'ones+between', 'tens+same'] as const);
  let t: number, o: number;
  if (kind === 'tens+more' || kind === 'ones+more') { t = int(1, 8); o = t + int(1, Math.min(5, 9 - t)); }
  else if (kind === 'tens+same') { t = int(1, 9); o = t; }
  else { t = int(1, 9); o = int(1, 9); }
  const n = t * 10 + o, k = o - t;

  const tensClue = { say: `I have ${plural(t, 'ten')}.`, pic: <Qty n={t} of="ten" /> };
  const onesClue = { say: `I have ${plural(o, 'one')}.`, pic: <Qty n={o} of="one" /> };
  const moreClue = { say: `I have ${k} more ones than tens.`, pic: <span className="qty"><Eqn><One /> <Op>=</Op> <Ten /> <Op>+</Op> <b>{k}</b></Eqn></span> };
  const betweenClue = { say: `I’m between ${t * 10} and ${t * 10 + 10}.`, pic: <span className="qty"><b>{t * 10}</b> <Op>…</Op> ? <Op>…</Op> <b>{t * 10 + 10}</b></span> };
  const sameClue = { say: 'I have as many ones as tens.', pic: <span className="qty"><Eqn><Ten /> <Op>=</Op> <One /></Eqn></span> };

  const found = `${plural(t, 'ten')} and ${plural(o, 'one')}: I am ${n}.`;
  const [a, b, explanation] = {
    'tens+more': [tensClue, moreClue, found],
    'ones+more': [onesClue, moreClue, found],
    'ones+between': [onesClue, betweenClue, found],
    'tens+same': [tensClue, sameClue, found],
  }[kind] as [typeof tensClue, typeof tensClue, string];

  return {
    key: `riddle-${kind}-${n}`,
    prompt: <>{a.pic} {b.pic} <Op>→</Op> ?</>,
    say: `${a.say} ${b.say} Who am I?`,
    answer: { kind: 'number', value: n },
    explanation,
  };
}

const predict: ExerciseBlock = {
  id: 'predict',
  points: [2, 2, 2, 2, 2],
  title: 'What will change?',
  goal: 'Add or take away 1 or 10 (sometimes crossing a ten), and find a number from two clues.',
  thumb: <span className="thumb-num">+1?</span>,
  // "Which digits will change?" was taken out: the owner found the question too confusing for children.
  generate: (i) => {
    if (i % 2 === 1) return riddle();
    const { n, step, r } = stepQuestion();
    return {
      key: `step-${n}-${step.sign * step.by}`,
      prompt: <Eqn><StepPrompt n={n} step={step} /> <Op>=</Op> ?</Eqn>,
      say: step.sign > 0 ? 'What number do you get?' : 'What number is left?',
      answer: { kind: 'number', value: r },
      explanation: stepExplanation(n, step, r),
    };
  },
};

/* ---------- level 7: puzzle — number crosswords ---------- */

type ClueStyle = 'tensOnes' | 'expanded' | 'tenMore' | 'oneMore' | 'renamed';

/** A clue for a two-digit number, as a picture equation. Falls back to tens and ones where a style doesn't fit. */
function clue(n: number, style: ClueStyle): ReactNode {
  const { t, o } = split(n);
  if (style === 'expanded' && o > 0) return <>{t * 10} <Then op="+">{o}</Then></>;
  if (style === 'tenMore' && t >= 2) return <>{n - 10} <Then op="+">10</Then></>;
  if (style === 'oneMore') return <>{n - 1} <Then op="+">1</Then></>;
  if (style === 'renamed' && t >= 2) return <TensOnes t={t - 1} o={o + 10} />;
  return <TensOnes t={t} o={o} />;
}

const CrosswordIcon = ({ size = 34 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {[[4, 4], [25, 4], [4, 25], [25, 25]].map(([x, y], k) => <rect key={k} x={x} y={y} width="19" height="19" rx="4" fill="#fff" stroke="#7A7899" strokeWidth="2.6" />)}
    <text x="13.5" y="19" textAnchor="middle" fontSize="14" fontWeight="700" fill="#F68D39">4</text>
    <text x="34.5" y="19" textAnchor="middle" fontSize="14" fontWeight="700" fill="#D21F39">7</text>
  </svg>
);

/*
 * Each round gets harder: first every number has a tens-and-ones clue; then the clues mix styles
 * (40 + 7, 37 + 10, 46 + 1); from the third puzzle one number has no clue and must be read from the numbers
 * crossing it; the last one uses renamed clues (3 tens and 14 ones).
 */
const STYLES: ClueStyle[][] = [
  ['tensOnes'],
  ['tensOnes', 'expanded'],
  ['tensOnes', 'expanded', 'tenMore'],
  ['expanded', 'tenMore', 'oneMore'],
  ['tenMore', 'oneMore', 'renamed', 'renamed'],
];

/*
 * Before the crossword puzzle: crossword starters. The clues are plain numbers, and only some squares are empty, so a
 * child can work out by themselves how a crossword works (each row reads as a number, each column too, and they share
 * the square where they cross). The first two have one empty square; then two, three, and finally all four.
 */
const StarterIcon = ({ size = 34 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {[[4, 4], [25, 4], [4, 25], [25, 25]].map(([x, y], k) => <rect key={k} x={x} y={y} width="19" height="19" rx="4" fill={k === 3 ? '#FFF6DA' : '#fff'} stroke={k === 3 ? '#FFC531' : '#7A7899'} strokeWidth="2.6" />)}
    <text x="13.5" y="19" textAnchor="middle" fontSize="14" fontWeight="700" fill="#F68D39">4</text>
    <text x="34.5" y="19" textAnchor="middle" fontSize="14" fontWeight="700" fill="#D21F39">7</text>
    <text x="13.5" y="40" textAnchor="middle" fontSize="14" fontWeight="700" fill="#4E3C97">6</text>
  </svg>
);

const EMPTIES = [1, 1, 2, 3, 4];

const starter: ExerciseBlock = {
  id: 'xw-start',
  points: [2, 2, 3, 4, 5],
  title: 'Crossword starters',
  goal: 'Small number crosswords with number clues and only some squares empty: work out how the rows and columns fit together.',
  thumb: <StarterIcon size={30} />,
  generate: (i) => {
    // a b / c d: every row and column starts with a non-zero number; b ≠ c, so no row repeats a column.
    const a = int(1, 9), b = int(1, 9), c = int(1, 9), d = int(0, 9);
    if (b === c) return starter.generate(i);
    const solution: Cells = [a, b, c, d].map(String) as Cells;
    const empty = new Set(shuffle([0, 1, 2, 3]).slice(0, EMPTIES[Math.min(i, 4)]));
    const given = [0, 1, 2, 3].map((k) => !empty.has(k));
    const clues: Clues = { row1: <Num n={a * 10 + b} />, row2: <Num n={c * 10 + d} />, col1: <Num n={a * 10 + c} />, col2: <Num n={b * 10 + d} /> };
    const Input = (p: { value: Cells; onChange: (v: Cells) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) =>
      <Crossword clues={clues} given={given} {...p} />;
    return {
      key: `xws-${solution.join('')}-${given.map((g) => (g ? 'g' : 'o')).join('')}`,
      prompt: null,
      say: empty.size === 1 ? 'Which number goes in the empty square?' : 'Fill in the empty squares.',
      answer: {
        kind: 'custom',
        initial: solution.map((x, k) => (given[k] ? x : '')) as Cells,
        Input,
        ready: (v: Cells) => v.every((x) => x !== ''),
        check: (v: Cells) => v.every((x, k) => x === solution[k]),
        solution,
      },
      explanation: 'Each row makes a number, read from left to right. Each column makes a number, read from the top down. A square in the middle of both belongs to both numbers.',
    };
  },
};

const crossword: ExerciseBlock = {
  id: 'crossword',
  points: [5, 5, 5, 5, 5],
  title: 'Number crossword',
  goal: 'Fill in a small number crossword from tens-and-ones clues. Where a row and a column cross, they share a square.',
  thumb: <CrosswordIcon size={30} />,
  generate: (i) => {
    // a b / c d: every row and column starts with a non-zero digit; b ≠ c, so no row repeats a column.
    const a = int(1, 9), b = int(1, 9), c = int(1, 9), d = int(0, 9);
    if (b === c) return crossword.generate(i);
    const solution: Cells = [a, b, c, d].map(String) as Cells;
    const nums = { row1: a * 10 + b, row2: c * 10 + d, col1: a * 10 + c, col2: b * 10 + d };
    const level = Math.min(i, STYLES.length - 1);
    const hidden = level >= 2 ? pick(['row1', 'row2', 'col1', 'col2'] as const) : null;
    const clues: Clues = {};
    for (const k of ['row1', 'row2', 'col1', 'col2'] as const) if (k !== hidden) clues[k] = clue(nums[k], pick(STYLES[level]));
    const Input = (p: { value: Cells; onChange: (v: Cells) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null }) => <Crossword clues={clues} {...p} />;
    return {
      key: `xw-${solution.join('')}`,
      prompt: null,
      say: hidden
        ? 'Fill in the number crossword. One number has no clue: find it from the numbers that cross it.'
        : 'Fill in the number crossword. Each row and each column makes a number.',
      answer: {
        kind: 'custom',
        initial: ['', '', '', ''] as Cells,
        Input,
        ready: (v: Cells) => v.every((x) => x !== ''),
        check: (v: Cells) => v.every((x, k) => x === solution[k]),
        solution,
      },
      explanation: 'Write each clue’s number, tens first. Where a row and a column cross, they share a square, so the numbers must fit together.',
    };
  },
};

/* ---------- stretch: questions that try to trip you up ---------- */

const stretchQuestions: (() => Question)[] = [
  // The ones come first, so writing the digits in order gives the wrong number.
  () => {
    const t = int(2, 9), o = int(1, 9), n = t * 10 + o;
    return {
      key: `swap-${n}`,
      prompt: <Eqn><Qty n={o} of="one" /> <Op>+</Op> <Qty n={t} of="ten" /> <Op>=</Op> ?</Eqn>,
      say: `${plural(o, 'one')} and ${plural(t, 'ten')} make what number?`,
      answer: { kind: 'number', value: n },
      explanation: `Careful with the order! The tens are ${t * 10} and the ones are ${o}, so it’s ${n}.`,
    };
  },
  // Twenty-something ones: two tens hide in them.
  () => {
    const t = int(1, 7), o = int(20, 29), n = t * 10 + o;
    return {
      key: `rename-big-${t}-${o}`,
      prompt: <Eqn><TensOnes t={t} o={o} /> <Op>=</Op> ?</Eqn>,
      say: `${plural(t, 'ten')} and ${o} ones make what number?`,
      answer: { kind: 'number', value: n },
      explanation: `${o} ones are 2 tens and ${plural(o - 20, 'one')}. So it’s ${plural(t + 2, 'ten')} and ${plural(o - 20, 'one')}: ${n}.`,
    };
  },
  // Loose ones in the picture: count them, don't just read the columns.
  () => {
    const t = int(1, 5), o = int(11, 16), n = t * 10 + o;
    return {
      key: `loose-${t}-${o}`,
      prompt: null,
      say: 'What number do these blocks make? Count carefully!',
      visual: <BlocksPicture tens={t} ones={o} unit={64} />,
      answer: { kind: 'number', value: n },
      explanation: `${plural(t, 'ten')} and ${o} ones. ${o} ones are 1 ten and ${plural(o - 10, 'one')}, so it’s ${n}.`,
    };
  },
  // Ones can be worth more than tens when there are lots of them. A quiz: choosing between the two is the point.
  () => {
    const t = int(3, 7);
    const more = Math.random() < 0.5;
    const ones = more ? t * 10 + int(1, 9) : t * 10 - int(1, 9);
    const tensOpt = <Qty n={t} of="ten" />, onesOpt = <Qty n={ones} of="one" />, same = <span className="q-op q-eq">=</span>;
    const options = [tensOpt, onesOpt, same];
    const order = shuffle([0, 1, 2]);
    return {
      key: `compare-${t}-${ones}`,
      prompt: null,
      say: `Which is more: ${t} tens, or ${ones} ones?`,
      answer: { kind: 'choice', options: order.map((k) => options[k]), correct: order.indexOf(more ? 1 : 0) },
      explanation: `${t} tens are ${t * 10}. ${ones} ones are ${ones}. ${more ? `${ones} is more than ${t * 10}.` : `${t * 10} is more than ${ones}.`}`,
    };
  },
  // Zero in a place.
  () => {
    const d = int(2, 9);
    return Math.random() < 0.5
      ? {
        key: `zero-tens-${d}`,
        prompt: <Eqn><TensOnes t={0} o={d} /> <Op>=</Op> ?</Eqn>,
        say: `0 tens and ${plural(d, 'one')} make what number?`,
        answer: { kind: 'number', value: d },
        explanation: `No tens, just ${d} ones: ${d}.`,
      }
      : {
        // Not "How many ones are in 60?": in maths that asks for all the ones, and 60 is the right answer to it.
        // The usual way to ask for the ones digit is to split the number: "60 is 6 tens and how many ones?"
        key: `zero-ones-${d}`,
        prompt: <Eqn><Num n={d * 10} /> <Op>=</Op> <Qty n={d} of="ten" /> <Op>+</Op> ? <One /></Eqn>,
        say: `${d * 10} is ${plural(d, 'ten')} and how many ones?`,
        answer: { kind: 'number', value: 0 },
        explanation: `${d * 10} is ${plural(d, 'ten')} and 0 ones. The 0 is in the ones place.`,
      };
  },
  // How many tens can you make from a pile of ones?
  () => {
    const n = int(23, 89);
    return {
      key: `make-tens-${n}`,
      prompt: <><Qty n={n} of="one" /> <Op>→</Op> ? <Ten /></>,
      say: `You have ${n} ones. How many tens can you make?`,
      answer: { kind: 'number', value: Math.floor(n / 10) },
      explanation: `Every 10 ones make a ten. ${n} ones make ${plural(Math.floor(n / 10), 'ten')}, with ${n % 10} left over.`,
    };
  },
  // Two digit cards: which order makes the biggest (or smallest) number?
  () => {
    const [x, y] = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
    const hi = Math.max(x, y), lo = Math.min(x, y);
    const biggest = Math.random() < 0.5;
    return {
      key: `cards-${biggest ? 'max' : 'min'}-${lo}${hi}`,
      prompt: <><span className="q-card">{x}</span> <span className="q-card">{y}</span> <Op>→</Op> {biggest ? '▲' : '▼'} ?</>,
      say: `Use the cards ${x} and ${y} to make the ${biggest ? 'biggest' : 'smallest'} number you can.`,
      answer: { kind: 'number', value: biggest ? hi * 10 + lo : lo * 10 + hi },
      explanation: biggest
        ? `The first card counts tens, so put the bigger card, ${hi}, first: ${hi * 10 + lo}.`
        : `The first card counts tens, so put the smaller card, ${lo}, first: ${lo * 10 + hi}.`,
    };
  },
  // Build a number from a description in an unusual order.
  () => {
    const t = int(2, 8), o = int(10, 14), n = t * 10 + o;
    return buildQuestion(n, `build-regroup-${t}-${o}`, <><BuildIcon size={44} /> <Qty n={o} of="one" /> <Op>+</Op> <Qty n={t} of="ten" /></>, `Build ${plural(o, 'one')} and ${plural(t, 'ten')}.`);
  },
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  points: [2, 2, 2, 2, 2],
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: the order is swapped, there are far too many ones, a place is empty, or you choose where the digits go.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

/* ---------- logic puzzles: pattern trains ---------- */

/*
 * Pattern trains (see "Logic puzzles" in docs/design-decisions.md): wagons carry numbers as tens and ones, following a
 * rule nobody says. The child finds the rule in the pictures and types the empty wagon's number. Finding the rule is
 * the new thing, so every rule is one the blocks show: one more ten is one more column, one more one is one more block.
 * The starters come after the child can read tens and ones; the trains, with rules that change tens and ones at once
 * or cross a ten, come after *Make it another way*.
 */
type Rule = 'up1' | 'up10' | 'down1' | 'down10' | 'up20' | 'up11' | 'cross' | 'up9' | 'down11' | 'grow';

const RULE_SAY: Record<Rule, string> = {
  up1: 'Each wagon has one more one than the wagon before it.',
  up10: 'Each wagon has one more ten than the wagon before it. The ones stay the same.',
  down1: 'Each wagon has one block fewer than the wagon before it.',
  down10: 'Each wagon has one ten fewer than the wagon before it. The ones stay the same.',
  up20: 'Each wagon has two more tens than the wagon before it.',
  up11: 'Each wagon has one more ten and one more one.',
  cross: 'Each wagon has one more one. Ten ones make a new ten, so after nine ones comes the next ten.',
  up9: 'Each wagon has one more ten, and one block fewer in the ones.',
  down11: 'Each wagon has one ten fewer, and one block fewer in the ones.',
  grow: 'The steps grow: add one, then two, then three, then four.',
};

/** The numbers on a train for a rule: four wagons (five for steps that grow). */
function trainNumbers(rule: Rule): number[] {
  const step = { up1: 1, up10: 10, down1: -1, down10: -10, up20: 20, up11: 11, cross: 1, up9: 9, down11: -11, grow: 0 }[rule];
  let start: number;
  switch (rule) {
    case 'up1': start = int(1, 6) * 10 + int(1, 5); break;
    case 'up10': start = int(1, 5) * 10 + int(1, 9); break;
    case 'down1': start = int(1, 8) * 10 + int(5, 9); break;
    case 'down10': start = int(6, 9) * 10 + int(1, 9); break;
    case 'up20': start = 10 + int(1, 9); break;
    case 'up11': start = int(1, 4) * 10 + int(1, 5); break;
    case 'cross': start = int(1, 7) * 10 + 7; break;
    case 'up9': start = int(1, 4) * 10 + int(5, 9); break;
    case 'down11': start = int(6, 9) * 10 + int(5, 9); break;
    default: {
      const s0 = int(11, 25);
      return [s0, s0 + 1, s0 + 3, s0 + 6, s0 + 10];
    }
  }
  return Array.from({ length: 4 }, (_, k) => start + k * step);
}

function trainQuestion(rule: Rule, gap: 'end' | 'middle'): Question {
  const nums = trainNumbers(rule);
  const at = gap === 'end' ? nums.length - 1 : int(1, nums.length - 2);
  const cars = nums.map((n, k) => (k === at ? null : n));
  return {
    key: `train-${nums.join('-')}-${gap === 'end' ? 'e' : 'm'}`,
    prompt: null, // the train is the whole task
    say: gap === 'end' ? 'What number comes next on the train?' : 'Which number is missing from the train?',
    visual: <Train cars={cars} />,
    answer: { kind: 'number', value: nums[at] },
    explanation: RULE_SAY[rule],
  };
}

const trainStart: ExerciseBlock = {
  id: 'train-start',
  points: [2, 2, 2, 2, 2],
  title: 'Train starters',
  goal: 'Logic: find the rule of a train of numbers from its pictures (one more one, one more ten, one less, two more tens) and say the next number or the missing one.',
  logic: true,
  thumb: <TrainIcon size={44} />,
  generate: (i) => [
    () => trainQuestion('up1', 'end'),
    () => trainQuestion('up10', 'end'),
    () => trainQuestion(pick(['down1', 'down10'] as const), 'end'),
    () => trainQuestion(pick(['up1', 'up10'] as const), 'middle'),
    () => trainQuestion('up20', 'end'),
  ][i](),
};

const train: ExerciseBlock = {
  id: 'train',
  points: [3, 3, 3, 3, 3],
  title: 'Pattern trains',
  goal: 'Logic: harder train rules: tens and ones change together (+11, +9, −11), a train that crosses a ten, and steps that grow.',
  logic: true,
  thumb: <TrainIcon size={44} />,
  generate: (i) => [
    () => trainQuestion('up11', 'end'),
    () => trainQuestion('cross', 'end'),
    () => trainQuestion('up9', 'end'),
    () => trainQuestion('down11', 'middle'),
    () => trainQuestion('grow', 'end'),
  ][i](),
};

export const blocks: ExerciseBlock[] = [read, build, digits, trainStart, regroup, rename, train, predict, starter, crossword, stretch];

/** The playground's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(77)} fill="#C9F0D3" /></svg>
    <BlocksPicture tens={2} ones={3} unit={5} />
  </span>
);
