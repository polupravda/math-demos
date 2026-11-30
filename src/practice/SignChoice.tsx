import { useEffect, type ReactNode } from 'react';
import type { Question } from './types';

/*
 * "Which sign goes in the circle?": a comparison laid out as the sentence it makes.
 *
 * The two things to compare stand at opposite sides of the canvas, each with its picture (if any) above it. Between
 * them stand the empty circle and, right under it, the three signs as circles of the same size: picking one drops
 * its sign into the circle. With pictures, that middle block is centred on the pictures, so it lines up with the
 * number characters; without them, the circle is on the same line as the numbers, so the row reads "47 ○ 52" and,
 * once a sign is picked, "47 < 52". Read down the middle, it's the circle and then what can go in it.
 *
 * The question is written next to the speaker button (it's a sentence a child hears and, later, reads), so the work
 * area holds only the comparison itself.
 */

export const SIGN_TEXT = ['<', '=', '>'] as const;
export const SIGN_PROMPT = 'Which sign goes in the circle?';

/** 0 if a < b, 1 if equal, 2 if a > b: the index of the sign that goes between them. */
export const signOf = (a: number, b: number) => (a < b ? 0 : a === b ? 1 : 2);

type Verdict = 'right' | 'wrong' | null | undefined;

interface Side { body: ReactNode; pic?: ReactNode }

function SignChoice({ left, right, value, onChange, disabled, onSubmit, verdict }: {
  left: Side; right: Side; value: number | null; onChange: (v: number | null) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  // Arrow keys pick a sign, Enter checks.
  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); onSubmit?.(); return; }
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      onChange(value === null ? (step > 0 ? 0 : 2) : (value + step + 3) % 3);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pics = !!(left.pic || right.pic);
  return (
    <div className={`sc${verdict ? ` ${verdict}` : ''}`}>
      {pics && <div className="sc-pic left">{left.pic}</div>}
      {pics && <div className="sc-pic right">{right.pic}</div>}
      <div className="sc-side left">{left.body}</div>
      <div className="sc-side right">{right.body}</div>
      <div className="sc-mid">
        <span className="sc-slot" aria-label={value === null ? 'Empty circle' : `The circle holds ${SIGN_TEXT[value]}`}>
          {value !== null && <b key={value}>{SIGN_TEXT[value]}</b>}
        </span>
        <div className="sc-signs" role="radiogroup" aria-label="Choose a sign">
          {SIGN_TEXT.map((s, i) => (
            <button key={s} role="radio" aria-checked={value === i} aria-label={['less than', 'equal to', 'greater than'][i]}
              className={`sc-sign${value === i ? ' picked' : ''}`} disabled={disabled} onClick={() => onChange(i)}>
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** A "which sign?" question: `correct` is 0 for <, 1 for =, 2 for >. */
export function signQuestion({ key, left, right, correct, say = SIGN_PROMPT, explanation }: {
  key: string; left: Side; right: Side; correct: number; say?: string; explanation: string;
}): Question {
  const Input = (p: { value: number | null; onChange: (v: number | null) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) =>
    <SignChoice left={left} right={right} {...p} />;
  return {
    key,
    prompt: <span className="q-text">{SIGN_PROMPT}</span>,
    say,
    answer: { kind: 'custom', initial: null, Input, ready: (v: number | null) => v !== null, check: (v: number | null) => v === correct, solution: correct },
    explanation,
  };
}
