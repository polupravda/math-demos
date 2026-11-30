import { blobPath } from '../../kid/Blob';
import { BuildIcon, OneIcon, ScaleIcon, TenIcon } from '../../kid/icons';
import { int, pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import BlocksPicture, { digitColour } from './blocksPicture';

/*
 * Questions are written for children who can't read well yet: each prompt is a short picture equation
 * (numbers, a ten-stick icon for "tens", a cube icon for "ones") and `say` is the same question in words,
 * read aloud.
 */

const plural = (k: number, word: string) => `${k} ${word}${k === 1 ? '' : 's'}`;
const split = (n: number) => ({ t: Math.floor(n / 10), o: n % 10 });

const Ten = () => <TenIcon className="q-ten" />;
const One = () => <OneIcon className="q-one" />;
/** A number of tens or ones: "4 ▮" or "7 ■". */
const Qty = ({ n, of }: { n: number; of: 'ten' | 'one' }) => <span className="qty"><b>{n}</b>{of === 'ten' ? <Ten /> : <One />}</span>;
/** A two-digit number with each digit in its colour; `mark` circles one digit. */
const Num = ({ n, mark }: { n: number; mark?: 'tens' | 'ones' }) => {
  const { t, o } = split(n);
  return (
    <span className="q-num">
      <span className={mark === 'tens' ? 'mark' : ''} style={{ color: digitColour(t, 'tens') }}>{t}</span>
      <span className={mark === 'ones' ? 'mark' : ''} style={{ color: digitColour(o, 'ones') }}>{o}</span>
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
    if (i % 3 === 0) return { key: `read-t-${n}`, prompt: <>How many <Ten />?</>, say: 'How many tens?', visual, answer: { kind: 'number', value: t }, explanation };
    if (i % 3 === 1) return { key: `read-o-${n}`, prompt: <>How many <One />?</>, say: 'How many ones?', visual, answer: { kind: 'number', value: o }, explanation };
    return { key: `read-n-${n}`, prompt: <>What number?</>, say: 'What number is this?', visual, answer: { kind: 'number', value: n }, explanation };
  },
};

/* ---------- level 2: build a number ---------- */

const build: ExerciseBlock = {
  id: 'build',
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
          prompt: <><Num n={n} mark="tens" /> <span className="q-op">→</span> ?</>,
          say: `In ${n}, what is the ${t} worth?`,
          answer: { kind: 'number', value: t * 10 },
          explanation: `The ${t} is in the tens place. It means ${t} tens: ${t * 10}.`,
        };
      case 1:
        return {
          key: `compose-${n}`,
          prompt: <><Qty n={t} of="ten" /> <span className="q-op">+</span> <Qty n={o} of="one" /> <span className="q-op">=</span> ?</>,
          say: `${plural(t, 'ten')} and ${plural(o, 'one')} make what number?`,
          answer: { kind: 'number', value: n },
          explanation: `${t} tens are ${t * 10}, and ${o} more make ${n}.`,
        };
      case 2:
        return {
          key: `sum-${n}`,
          prompt: <>{t * 10} <span className="q-op">+</span> {o} <span className="q-op">=</span> ?</>,
          say: `${t * 10} plus ${o}?`,
          answer: { kind: 'number', value: n },
          explanation: `${t * 10} is ${t} tens. Add ${plural(o, 'one')} to get ${n}.`,
        };
      default:
        return {
          key: `tens-in-${n}`,
          prompt: <><Num n={n} /> <span className="q-op">→</span> ? <Ten /></>,
          say: `How many tens are in ${n}?`,
          answer: { kind: 'number', value: t },
          explanation: `${n} is ${t} tens and ${plural(o, 'one')}.`,
        };
    }
  },
};

/* ---------- stretch: questions that try to trip you up ---------- */

const stretchQuestions: (() => Question)[] = [
  // The ones come first, so writing the digits in order gives the wrong number.
  () => {
    const t = int(2, 9), o = int(1, 9), n = t * 10 + o;
    return {
      key: `swap-${n}`,
      prompt: <><Qty n={o} of="one" /> <span className="q-op">+</span> <Qty n={t} of="ten" /> <span className="q-op">=</span> ?</>,
      say: `${plural(o, 'one')} and ${plural(t, 'ten')} make what number?`,
      answer: { kind: 'number', value: n },
      explanation: `Careful with the order! The tens are ${t * 10} and the ones are ${o}, so it’s ${n}.`,
    };
  },
  // More than nine ones: they have to be regrouped.
  () => {
    const t = int(1, 6), o = int(11, 19), n = t * 10 + o;
    return {
      key: `regroup-${t}-${o}`,
      prompt: <><Qty n={t} of="ten" /> <span className="q-op">+</span> <Qty n={o} of="one" /> <span className="q-op">=</span> ?</>,
      say: `${plural(t, 'ten')} and ${plural(o, 'one')} make what number?`,
      answer: { kind: 'number', value: n },
      explanation: `${o} ones are 1 ten and ${plural(o - 10, 'one')}. So it’s ${plural(t + 1, 'ten')} and ${plural(o - 10, 'one')}: ${n}.`,
    };
  },
  // Loose ones in the picture: count them, don't just read the columns.
  () => {
    const t = int(1, 5), o = int(11, 16), n = t * 10 + o;
    return {
      key: `loose-${t}-${o}`,
      prompt: <>What number?</>,
      say: 'What number do these blocks make? Count carefully!',
      visual: <BlocksPicture tens={t} ones={o} unit={64} />,
      answer: { kind: 'number', value: n },
      explanation: `${plural(t, 'ten')} and ${o} loose ones. ${o} ones are 1 ten and ${plural(o - 10, 'one')}, so it’s ${n}.`,
    };
  },
  // Ones can be worth more than tens when there are lots of them. A quiz: choosing between the two is the point.
  () => {
    const t = int(3, 7);
    const more = Math.random() < 0.5;
    const ones = more ? t * 10 + int(1, 9) : t * 10 - int(1, 9);
    const tensOpt = <Qty n={t} of="ten" />, onesOpt = <Qty n={ones} of="one" />, same = <span className="q-op">=</span>;
    const options = [tensOpt, onesOpt, same];
    const order = shuffle([0, 1, 2]);
    return {
      key: `compare-${t}-${ones}`,
      prompt: <><ScaleIcon size={44} /> ?</>,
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
        prompt: <><Qty n={0} of="ten" /> <span className="q-op">+</span> <Qty n={d} of="one" /> <span className="q-op">=</span> ?</>,
        say: `0 tens and ${plural(d, 'one')} make what number?`,
        answer: { kind: 'number', value: d },
        explanation: `No tens, just ${d} ones: ${d}.`,
      }
      : {
        key: `zero-ones-${d}`,
        prompt: <><Num n={d * 10} /> <span className="q-op">→</span> ? <One /></>,
        say: `How many ones are in ${d * 10}?`,
        answer: { kind: 'number', value: 0 },
        explanation: `${d * 10} is ${d} tens and 0 ones. The 0 says there are no loose ones.`,
      };
  },
  // How many tens can you make from a pile of ones?
  () => {
    const n = int(23, 89);
    return {
      key: `make-tens-${n}`,
      prompt: <><Qty n={n} of="one" /> <span className="q-op">→</span> ? <Ten /></>,
      say: `You have ${n} ones. How many tens can you make?`,
      answer: { kind: 'number', value: Math.floor(n / 10) },
      explanation: `Every 10 ones make a ten. ${n} ones make ${plural(Math.floor(n / 10), 'ten')}, with ${n % 10} left over.`,
    };
  },
  // Build a number from a description in an unusual order.
  () => {
    const t = int(2, 8), o = int(10, 14), n = t * 10 + o;
    return buildQuestion(n, `build-regroup-${t}-${o}`, <><BuildIcon size={44} /> <Qty n={o} of="one" /> <span className="q-op">+</span> <Qty n={t} of="ten" /></>, `Build ${plural(o, 'one')} and ${plural(t, 'ten')}.`);
  },
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: tricky ones',
  goal: 'Harder and sneakier: the order is swapped, there are too many ones, or a place is empty.',
  stretch: true,
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

export const blocks: ExerciseBlock[] = [read, build, digits, stretch];

/** The playground's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(77)} fill="#C9F0D3" /></svg>
    <BlocksPicture tens={2} ones={3} unit={5} />
  </span>
);
