import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/*
 * Number crosswords with operations (P1.5): number squares in rows and columns, and every row and every column is a
 * number sentence. Two kinds:
 *
 *   cross sums (`full: false`)        equation crossword (`full: true`)
 *     A + B = C                         A ± B = C
 *     +   +                             ±   ±   ±
 *     D + E = F                         D ± E = F
 *     =   =                             =   =   =
 *     G   H                             G ± H = I
 *
 * In cross sums each row adds up to the number at its end and each column to the number under it. In an equation
 * crossword the results make a third row and a third column, and the rows share one sign and the columns another
 * (then the corner I is the same number either way). Squares are numbered row by row, 0 to 8 (8 is the corner, not
 * used in cross sums). Some squares are given, the rest are typed in.
 */

export type CrossOp = '+' | '−';
export type CrossValue = string[];

export interface CrossGrid {
  full: boolean;
  rowOp: CrossOp;
  colOp: CrossOp;
  /** The numbers of the solution, squares 0–8 (8 unused in cross sums). */
  values: number[];
  /** Which squares are already filled in. */
  given: boolean[];
}

/** The squares a grid uses, in reading order. */
export const squares = (g: Pick<CrossGrid, 'full'>) => (g.full ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [0, 1, 2, 3, 4, 5, 6, 7]);

/** The grid's number sentences: [x, y, z] meaning x op y = z. */
export function sentences(g: Pick<CrossGrid, 'full' | 'rowOp' | 'colOp'>): { sq: [number, number, number]; op: CrossOp }[] {
  const rows = g.full ? [0, 1, 2] : [0, 1], cols = g.full ? [0, 1, 2] : [0, 1];
  return [
    ...rows.map((r) => ({ sq: [r * 3, r * 3 + 1, r * 3 + 2] as [number, number, number], op: g.rowOp })),
    ...cols.map((c) => ({ sq: [c, c + 3, c + 6] as [number, number, number], op: g.colOp })),
  ];
}

/** Whether typed numbers fit every sentence. */
export function fits(g: CrossGrid, v: CrossValue) {
  const n = v.map((x) => (x === '' ? NaN : Number(x)));
  return sentences(g).every(({ sq: [x, y, z], op }) => (op === '+' ? n[x] + n[y] : n[x] - n[y]) === n[z]);
}

/**
 * Whether the given squares settle the rest, one sentence at a time: a sentence with only one empty square fills it.
 * A grid that can be filled this way has exactly one answer.
 */
export function solvable(g: Pick<CrossGrid, 'full' | 'rowOp' | 'colOp'>, given: boolean[]) {
  const known = [...given];
  for (let changed = true; changed;) {
    changed = false;
    for (const { sq } of sentences(g)) {
      const open = sq.filter((k) => !known[k]);
      if (open.length === 1) { known[open[0]] = true; changed = true; }
    }
  }
  return squares(g).every((k) => known[k]);
}

interface Props {
  grid: CrossGrid;
  value: CrossValue;
  onChange: (v: CrossValue) => void;
  disabled: boolean;
  onSubmit?: () => void;
  verdict?: 'right' | 'wrong' | null;
}

const NAMES = ['top left', 'top middle', 'top right', 'middle left', 'centre', 'middle right', 'bottom left', 'bottom middle', 'bottom right'];

export default function NumberCross({ grid, value, onChange, disabled, onSubmit, verdict }: Props) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const used = squares(grid);
  const open = used.filter((k) => !grid.given[k]);
  const focus = (k: number | undefined) => k !== undefined && inputs.current[k]?.focus({ preventScroll: true });

  // Like the answer field: the first empty square has the focus whenever the child can type.
  useEffect(() => {
    if (disabled || verdict) return;
    focus(open.find((k) => value[k] === '') ?? open[0]);
  }, [disabled, verdict]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: number, typed: string) => {
    const next = [...value];
    next[k] = typed;
    onChange(next);
  };

  const onKey = (k: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    const at = open.indexOf(k);
    if (e.key === 'Backspace' && value[k] === '' && at > 0) { e.preventDefault(); focus(open[at - 1]); return; }
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[e.key];
    if (step && open.includes(k + step)) { e.preventDefault(); focus(k + step); }
  };

  const square = (k: number) => grid.given[k]
    ? <span className="xw-cell given ncx-sq">{grid.values[k]}</span>
    : (
      <input
        ref={(el) => { inputs.current[k] = el; }}
        className={`xw-cell ncx-sq${verdict ? ` ${verdict}` : ''}`}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        aria-label={`${NAMES[k]} square`}
        value={value[k]}
        disabled={disabled}
        onFocus={(e) => e.target.select()}
        onChange={(e) => set(k, e.target.value.replace(/\D/g, '').slice(0, 2))}
        onKeyDown={onKey(k)}
      />
    );

  // The 5 × 5 layout: squares on even rows and columns, signs between them.
  const cells: { r: number; c: number; node: ReactNode }[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const k = r * 3 + c;
      if (!used.includes(k)) continue;
      cells.push({ r: r * 2, c: c * 2, node: square(k) });
      const rowHasSentence = grid.full || r < 2;
      const colHasSentence = grid.full || c < 2;
      if (c < 2 && rowHasSentence) cells.push({ r: r * 2, c: c * 2 + 1, node: c === 0 ? <span className="q-op ncx-op">{grid.rowOp}</span> : <span className="q-op q-eq ncx-op">=</span> });
      if (r < 2 && colHasSentence) cells.push({ r: r * 2 + 1, c: c * 2, node: r === 0 ? <span className="q-op ncx-op">{grid.colOp}</span> : <span className="q-op q-eq ncx-op">=</span> });
    }
  }

  return (
    <div className="ncx">
      {cells.map(({ r, c, node }) => <div key={`${r}-${c}`} className="ncx-place" style={{ gridRow: r + 1, gridColumn: c + 1 }}>{node}</div>)}
    </div>
  );
}

/** The dock picture: four squares with a + between them. */
export const CrossIcon = ({ minus = false, size = 40 }: { minus?: boolean; size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {[[2, 2], [28, 2], [2, 28], [28, 28]].map(([x, y], k) => <rect key={k} x={x} y={y} width="18" height="18" rx="4" fill="#fff" stroke="#7A7899" strokeWidth="2.6" />)}
    <path d="M20.5 11h7M24 7.5v7" stroke="#2B2A4C" strokeWidth="2.6" strokeLinecap="round" />
    <path d={minus ? 'M7.5 24h7' : 'M7.5 24h7M11 20.5v7'} stroke="#2B2A4C" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
