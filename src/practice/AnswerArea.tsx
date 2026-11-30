import { useEffect, useRef } from 'react';
import { sfx } from '../kid/sound';
import type { Answer } from './types';

/** The value the learner has entered so far: text for a typed number, an index for a choice, anything for custom. */
export type AnswerValue = unknown;

export const initialValue = (a: Answer): AnswerValue => (a.kind === 'number' ? '' : a.kind === 'choice' ? null : a.initial);

/** Whether there's enough of an answer to check. An empty answer isn't wrong; it just can't be checked yet. */
export function isReady(a: Answer, v: AnswerValue) {
  if (a.kind === 'number') return typeof v === 'string' && v.trim() !== '';
  if (a.kind === 'choice') return v !== null;
  return a.ready ? a.ready(v) : JSON.stringify(v) !== JSON.stringify(a.initial);
}

export function isCorrect(a: Answer, v: AnswerValue) {
  if (a.kind === 'number') return Math.abs(Number.parseInt(String(v), 10) - a.value) <= (a.tolerance ?? 0);
  if (a.kind === 'choice') return v === a.correct;
  return a.check(v);
}

export const solutionValue = (a: Answer): AnswerValue => (a.kind === 'number' ? String(a.value) : a.kind === 'choice' ? a.correct : a.solution);

const MAX_DIGITS = 3;

interface Props {
  answer: Answer;
  value: AnswerValue;
  onChange: (v: AnswerValue) => void;
  onSubmit: () => void;
  disabled: boolean;
  /** 'right' or 'wrong' after checking, to colour the answer. */
  verdict: 'right' | 'wrong' | null;
}

export default function AnswerArea({ answer, value, onChange, onSubmit, disabled, verdict }: Props) {
  const text = String(value ?? '');
  const inputRef = useRef<HTMLInputElement>(null);

  // The answer field has the focus whenever the child can type: when the question appears (each question mounts
  // a fresh AnswerArea) and again after "Try again", with the old answer selected so typing replaces it.
  useEffect(() => {
    if (answer.kind !== 'number' || disabled || verdict) return;
    inputRef.current?.focus({ preventScroll: true });
    inputRef.current?.select();
  }, [answer.kind, disabled, verdict]);

  const choose = (i: number) => {
    if (disabled || answer.kind !== 'choice') return;
    sfx('tap');
    onChange(i);
  };

  // Keyboard outside the field. Numbers: a digit typed anywhere (say, while "Try again" has the focus) goes into the
  // field. Choices: arrow keys pick, and Enter checks.
  useEffect(() => {
    if (answer.kind === 'custom') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (answer.kind === 'number') {
        const input = inputRef.current;
        if (!input || disabled || e.target === input || !/^[0-9]$/.test(e.key)) return;
        input.focus({ preventScroll: true });
        input.select(); // the keystroke then lands in the field and replaces the old answer
        return;
      }
      // A focused button handles its own Enter; don't press Next twice.
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'BUTTON') return;
      if (e.key === 'Enter') { e.preventDefault(); onSubmit(); return; }
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      const n = answer.options.length;
      const at = typeof value === 'number' ? value : step > 0 ? -1 : n;
      choose((at + step + n) % n);
      (document.querySelectorAll<HTMLElement>('.choice')[(at + step + n) % n])?.focus();
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (answer.kind === 'number') {
    return (
      <input
        ref={inputRef}
        className={`num-input${verdict ? ` ${verdict}` : ''}`}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        maxLength={MAX_DIGITS}
        placeholder="?"
        aria-label="Your answer"
        value={text}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, MAX_DIGITS))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit(); } }}
      />
    );
  }

  if (answer.kind === 'choice') {
    return (
      <div className="choices" role="radiogroup" aria-label="Choose an answer">
        {answer.options.map((opt, i) => (
          <button
            key={i}
            role="radio"
            aria-checked={value === i}
            className={`choice${value === i && verdict ? ` ${verdict}` : ''}`}
            disabled={disabled}
            tabIndex={value === i || (value === null && i === 0) ? 0 : -1}
            onClick={() => choose(i)}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  }

  const Input = answer.Input;
  return <Input value={value} onChange={(v: AnswerValue) => { sfx('tap'); onChange(v); }} disabled={disabled} onSubmit={onSubmit} verdict={verdict} />;
}
