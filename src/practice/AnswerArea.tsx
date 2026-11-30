import { useEffect } from 'react';
import { GREY, UNIT, VIOLET } from '../characters/palette';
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
  if (a.kind === 'number') return Number.parseInt(String(v), 10) === a.value;
  if (a.kind === 'choice') return v === a.correct;
  return a.check(v);
}

export const solutionValue = (a: Answer): AnswerValue => (a.kind === 'number' ? String(a.value) : a.kind === 'choice' ? a.correct : a.solution);

/** Keypad keys wear the colours of their number characters; 0 is white. */
const KEY_COLOUR: Record<string, [string, string]> = {
  '1': [UNIT[1], '#fff'], '2': [UNIT[2], '#fff'], '3': [UNIT[3], '#4A4300'], '4': [UNIT[4], '#fff'], '5': [UNIT[5], '#fff'],
  '6': [UNIT[6], '#fff'], '7': [VIOLET, '#fff'], '8': [UNIT[8], '#fff'], '9': [GREY.mid, '#fff'], '0': ['#fff', '#2B2A4C'],
};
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
  const press = (k: string) => {
    if (disabled) return;
    sfx('tap');
    if (k === 'back') onChange(text.slice(0, -1));
    else if (text.length < MAX_DIGITS) onChange(text === '0' ? k : text + k);
  };

  // A keyboard works too: digits, Backspace, and Enter for Next.
  useEffect(() => {
    if (answer.kind !== 'number') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      // A focused button handles its own Enter; don't press Next twice.
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'BUTTON') return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('back');
      else if (e.key === 'Enter') { e.preventDefault(); onSubmit(); }
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (answer.kind === 'number') {
    return (
      <div className="numpad-wrap">
        <output className={`num-display${verdict ? ` ${verdict}` : ''}${text ? '' : ' empty'}`} aria-label="Your answer">{text || '?'}</output>
        <div className="numpad" role="group" aria-label="Number keys">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'back'].map((k) => (
            <button
              key={k}
              className={`key${k === 'back' ? ' back' : ''}`}
              style={k === 'back' ? undefined : ({ '--key': KEY_COLOUR[k][0], '--key-ink': KEY_COLOUR[k][1] } as React.CSSProperties)}
              disabled={disabled}
              onClick={() => press(k)}
              aria-label={k === 'back' ? 'Delete' : k}
            >
              {k === 'back' ? '⌫' : k}
            </button>
          ))}
        </div>
      </div>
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
            className={`choice c${i % 4}${value === i && verdict ? ` ${verdict}` : ''}`}
            disabled={disabled}
            onClick={() => { sfx('tap'); onChange(i); }}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  }

  const Input = answer.Input;
  return <Input value={value} onChange={(v: AnswerValue) => { sfx('tap'); onChange(v); }} disabled={disabled} />;
}
