/**
 * A piece cut out of the hundred square: a few boxes in their places, some with numbers, one with a "?".
 * In "find the mistake" mode every box is a button and the child taps the one with the wrong number.
 */
export interface PieceCell {
  /** Row and column inside the piece, from the top left. */
  r: number;
  c: number;
  /** What the box shows: a number, '?' (the one asked for), or '' (an empty box). */
  show: number | '?' | '';
}

function layout(cells: PieceCell[]) {
  const rows = Math.max(...cells.map((x) => x.r)) + 1;
  const cols = Math.max(...cells.map((x) => x.c)) + 1;
  return { gridTemplateColumns: `repeat(${cols}, var(--hp))`, gridTemplateRows: `repeat(${rows}, var(--hp))` };
}

export function HundredPiece({ cells }: { cells: PieceCell[] }) {
  return (
    <div className="hp" style={layout(cells)} role="img" aria-label="A piece of the hundred square">
      {cells.map((x, i) => (
        <span key={i} className={`hp-cell${x.show === '?' ? ' ask' : ''}`} style={{ gridRow: x.r + 1, gridColumn: x.c + 1 }}>{x.show}</span>
      ))}
    </div>
  );
}

/** The same piece, where every numbered box can be picked: "which number is wrong?". The value is the box's index. */
export function PieceChoice({ cells, value, onChange, disabled, verdict }: {
  cells: PieceCell[]; value: number | null; onChange: (v: number | null) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null;
}) {
  return (
    <div className="hp" style={layout(cells)} role="radiogroup" aria-label="Tap the wrong number">
      {cells.map((x, i) => (
        <button
          key={i}
          role="radio"
          aria-checked={value === i}
          className={`hp-cell pick${value === i ? ` picked${verdict ? ` ${verdict}` : ''}` : ''}`}
          style={{ gridRow: x.r + 1, gridColumn: x.c + 1 }}
          disabled={disabled}
          onClick={() => onChange(i)}
        >
          {x.show}
        </button>
      ))}
    </div>
  );
}
