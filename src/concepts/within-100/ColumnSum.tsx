import { useEffect, useRef } from 'react';
import { OneIcon, TenIcon } from '../../kid/icons';

/*
 * A sum written in columns (the column method): tens under tens, ones under ones, a line, and the answer boxes under
 * it. With `carry`, a small box above the tens holds the ten made from the ones (8 + 5 = 13: 3 stays, the ten goes
 * over to the tens). The child types the answer, ones first, as the method goes. Given boxes (in the starters) are
 * filled in and can't be changed.
 *
 * The value is the typed tens, ones and carry, as strings.
 */

export interface ColumnValue { tens: string; ones: string; carry: string }

export interface ColumnTask {
  a: number;
  b: number;
  op: '+' | '−';
  /** Whether the carry box is shown (sums whose ones make a ten). */
  carry: boolean;
  /** Boxes already filled in (starters). */
  given: { tens?: boolean; ones?: boolean; carry?: boolean };
}

export const columnAnswer = (t: ColumnTask): ColumnValue => {
  const r = t.op === '+' ? t.a + t.b : t.a - t.b;
  const carry = t.op === '+' && (t.a % 10) + (t.b % 10) >= 10;
  return { tens: String(Math.floor(r / 10)), ones: String(r % 10), carry: carry ? '1' : '' };
};

export function ColumnSum({ task, value, onChange, disabled, onSubmit, verdict }: {
  task: ColumnTask; value: ColumnValue; onChange: (v: ColumnValue) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const refs = { ones: useRef<HTMLInputElement>(null), carry: useRef<HTMLInputElement>(null), tens: useRef<HTMLInputElement>(null) };
  const order = (['ones', 'carry', 'tens'] as const).filter((k) => !task.given[k] && (k !== 'carry' || task.carry));
  useEffect(() => {
    if (disabled || verdict) return;
    const first = order.find((k) => value[k] === '') ?? order[0];
    refs[first]?.current?.focus({ preventScroll: true });
  }, [disabled, verdict]); // eslint-disable-line react-hooks/exhaustive-deps

  const box = (k: 'tens' | 'ones' | 'carry') => {
    const answer = columnAnswer(task)[k];
    if (task.given[k]) return <span className={`cs-box given${k === 'carry' ? ' carry' : ''}`}>{answer}</span>;
    return (
      <input
        ref={refs[k]}
        className={`cs-box${k === 'carry' ? ' carry' : ''}${verdict ? ` ${verdict}` : ''}`}
        type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={1} placeholder={k === 'carry' ? '' : '?'}
        aria-label={k === 'carry' ? 'The ten carried over to the tens' : `The answer's ${k}`}
        value={value[k]} disabled={disabled}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, '').slice(-1);
          onChange({ ...value, [k]: v });
          // the method goes ones first, then the carry, then the tens: move on
          const next = order[order.indexOf(k) + 1];
          if (v && next) refs[next].current?.focus();
        }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }}
      />
    );
  };
  const digits = (n: number) => [Math.floor(n / 10), n % 10];
  const [at, ao] = digits(task.a), [bt, bo] = digits(task.b);
  return (
    <div className={`cs${verdict ? ` ${verdict}` : ''}`} role="group" aria-label={`${task.a} ${task.op === '+' ? 'plus' : 'minus'} ${task.b}, in columns`}>
      {/* a grid of three columns: the sign, the tens, the ones; the ten-stick and the cube head the columns */}
      <span className="cs-op" /><span className="cs-head"><TenIcon size={34} /></span><span className="cs-head"><OneIcon size={20} /></span>
      <span className="cs-op" />
      {task.carry ? <span className="cs-cell">{box('carry')}</span> : <span className="cs-cell" />}<span className="cs-cell" />
      <span className="cs-op" />
      <span className="cs-cell cs-n">{at}</span><span className="cs-cell cs-n">{ao}</span>
      <span className="cs-op">{task.op}</span>
      <span className="cs-cell cs-n">{bt}</span><span className="cs-cell cs-n">{bo}</span>
      <span className="cs-line" />
      <span className="cs-op" />
      <span className="cs-cell">{box('tens')}</span><span className="cs-cell">{box('ones')}</span>
    </div>
  );
}
