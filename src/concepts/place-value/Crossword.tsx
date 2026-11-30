import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/**
 * A 2 × 2 number crossword: four digit squares. The top row, the bottom row, the left column and the right column
 * each read as a two-digit number. Row clues stand to the right of their row, column clues under their column.
 * A missing clue shows a grey "?": that number has to be worked out from the numbers crossing it.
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
  value: Cells;
  onChange: (v: Cells) => void;
  disabled: boolean;
  onSubmit?: () => void;
  verdict?: 'right' | 'wrong' | null;
}

const MISSING = <span className="xw-missing">?</span>;

export default function Crossword({ clues, value, onChange, disabled, onSubmit, verdict }: Props) {
  const cells = useRef<(HTMLInputElement | null)[]>([]);
  const focus = (i: number) => cells.current[Math.max(0, Math.min(3, i))]?.focus({ preventScroll: true });

  // Like the answer field: the first empty square has the focus whenever the child can type.
  useEffect(() => {
    if (disabled || verdict) return;
    const empty = value.findIndex((v) => v === '');
    focus(empty < 0 ? 0 : empty);
  }, [disabled, verdict]);

  const set = (i: number, digit: string) => {
    const next = [...value] as Cells;
    next[i] = digit;
    onChange(next);
    if (digit && i < 3) focus(i + 1);
  };

  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    if (e.key === 'Backspace' && value[i] === '' && i > 0) { e.preventDefault(); set(i - 1, ''); focus(i - 1); return; }
    const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2 }[e.key];
    if (move) { e.preventDefault(); focus(i + move); }
  };

  const cell = (i: number) => (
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
