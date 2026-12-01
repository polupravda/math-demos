import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/**
 * A 2 × 2 number crossword: four digit squares. The top row, the bottom row, the left column and the right column
 * each read as a two-digit number. Row clues stand to the right of their row, column clues under their column.
 * A missing clue shows a grey "?": that number has to be worked out from the numbers crossing it.
 * Squares marked `given` are already filled in and can't be changed (the starter crosswords leave only one or two
 * squares empty).
 *
 *   a b  → row 1 = ab
 *   c d  → row 2 = cd
 *   ↓ ↓
 *   column 1 = ac, column 2 = bd
 */
export type Cells = [string, string, string, string];

export interface Clues {
  row1?: ReactNode;
  row2?: ReactNode;
  col1?: ReactNode;
  col2?: ReactNode;
}

interface Props {
  clues: Clues;
  /** Squares already filled in; their value comes with `value`. */
  given?: boolean[];
  value: Cells;
  onChange: (v: Cells) => void;
  disabled: boolean;
  onSubmit?: () => void;
  verdict?: 'right' | 'wrong' | null;
}

const MISSING = <span className="xw-missing">?</span>;

export default function Crossword({ clues, given = [false, false, false, false], value, onChange, disabled, onSubmit, verdict }: Props) {
  const cells = useRef<(HTMLInputElement | null)[]>([]);
  const open = [0, 1, 2, 3].filter((i) => !given[i]);
  const focus = (i: number) => cells.current[i]?.focus({ preventScroll: true });
  /** The open square `step` places after (or before) square i, in reading order. */
  const near = (i: number, step: number) => open[open.indexOf(i) + step];

  // Like the answer field: the first empty square has the focus whenever the child can type.
  useEffect(() => {
    if (disabled || verdict) return;
    focus(open.find((i) => value[i] === '') ?? open[0]);
  }, [disabled, verdict]);

  const set = (i: number, digit: string) => {
    const next = [...value] as Cells;
    next[i] = digit;
    onChange(next);
    const after = near(i, 1);
    if (digit && after !== undefined) focus(after);
  };

  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    const before = near(i, -1);
    if (e.key === 'Backspace' && value[i] === '' && before !== undefined) { e.preventDefault(); set(before, ''); focus(before); return; }
    const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[e.key];
    if (move && !given[i + move] && i + move >= 0 && i + move < 4) { e.preventDefault(); focus(i + move); }
  };

  const cell = (i: number) => given[i] ? <span key={i} className="xw-cell given">{value[i]}</span> : (
    <input
      key={i}
      ref={(el) => { cells.current[i] = el; }}
      className={`xw-cell${verdict ? ` ${verdict}` : ''}`}
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      autoComplete="off"
      aria-label={`${i < 2 ? 'Top' : 'Bottom'} ${i % 2 ? 'right' : 'left'} square`}
      value={value[i]}
      disabled={disabled}
      onFocus={(e) => e.target.select()}
      onChange={(e) => set(i, e.target.value.replace(/\D/g, '').slice(-1))}
      onKeyDown={onKey(i)}
    />
  );

  return (
    <div className="xw">
      {cell(0)}{cell(1)}<div className="xw-clue across">{clues.row1 ?? MISSING}</div>
      {cell(2)}{cell(3)}<div className="xw-clue across">{clues.row2 ?? MISSING}</div>
      <div className="xw-clue down">{clues.col1 ?? MISSING}</div>
      <div className="xw-clue down">{clues.col2 ?? MISSING}</div>
    </div>
  );
}
