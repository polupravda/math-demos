/**
 * A piece cut out of the hundred square: a few boxes in their places, some with numbers, one with a "?".
 * In "find the mistake" mode every box is a button and the child taps the one with the wrong number.
 *
 * So that it's clear the piece belongs to the hundred square, it's drawn inside the boxes around it, two rings of
 * them, empty and fading out with distance. Where the piece is near the edge of the hundred square the empty boxes
 * stop there too, so the edge shows.
 */
export interface PieceCell {
  /** Row and column inside the piece, from the top left. */
  r: number;
  c: number;
  /** What the box shows: a number, '?' (the one asked for), or '' (an empty box). */
  show: number | '?' | '';
}

/** Where the piece's top-left box is in the hundred square: row and column from 0 to 9. */
export interface Origin { R: number; C: number }

/** How many rings of faded boxes surround the piece. */
const RINGS = 2;

/** The frame around the piece: its grid size, where the piece sits in it, and the faded boxes with their distance. */
function frame(cells: PieceCell[], origin: Origin) {
  const rows = Math.max(...cells.map((x) => x.r)) + 1, cols = Math.max(...cells.map((x) => x.c)) + 1;
  const r0 = Math.max(0, origin.R - RINGS), r1 = Math.min(9, origin.R + rows - 1 + RINGS);
  const c0 = Math.max(0, origin.C - RINGS), c1 = Math.min(9, origin.C + cols - 1 + RINGS);
  const dr = origin.R - r0, dc = origin.C - c0; // where the piece's top left sits in the frame
  const taken = new Set(cells.map((x) => `${x.r + dr},${x.c + dc}`));
  const fade: { r: number; c: number; d: number }[] = [];
  for (let r = 0; r <= r1 - r0; r++) {
    for (let c = 0; c <= c1 - c0; c++) {
      if (taken.has(`${r},${c}`)) continue;
      // Distance to the nearest box of the piece, counting diagonal steps as one.
      const d = Math.min(...cells.map((x) => Math.max(Math.abs(x.r + dr - r), Math.abs(x.c + dc - c))));
      if (d <= RINGS) fade.push({ r, c, d });
    }
  }
  const W = c1 - c0 + 1, H = r1 - r0 + 1;
  return {
    style: { gridTemplateColumns: `repeat(${W}, var(--hp))`, gridTemplateRows: `repeat(${H}, var(--hp))`, ['--cols' as string]: W },
    dr, dc, fade,
  };
}

const Faded = ({ fade }: { fade: { r: number; c: number; d: number }[] }) => (
  <>{fade.map((f) => <span key={`f${f.r},${f.c}`} className={`hp-cell fade d${f.d}`} style={{ gridRow: f.r + 1, gridColumn: f.c + 1 }} aria-hidden="true" />)}</>
);

export function HundredPiece({ cells, origin }: { cells: PieceCell[]; origin: Origin }) {
  const { style, dr, dc, fade } = frame(cells, origin);
  return (
    <div className="hp" style={style} role="img" aria-label="A piece of the hundred square">
      <Faded fade={fade} />
      {cells.map((x, i) => (
        <span key={i} className={`hp-cell${x.show === '?' ? ' ask' : ''}`} style={{ gridRow: x.r + dr + 1, gridColumn: x.c + dc + 1 }}>{x.show}</span>
      ))}
    </div>
  );
}

/** The same piece, where every numbered box can be picked: "which number is wrong?". The value is the box's index. */
export function PieceChoice({ cells, origin, value, onChange, disabled, verdict }: {
  cells: PieceCell[]; origin: Origin; value: number | null; onChange: (v: number | null) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null;
}) {
  const { style, dr, dc, fade } = frame(cells, origin);
  return (
    <div className="hp" style={style} role="radiogroup" aria-label="Tap the wrong number">
      <Faded fade={fade} />
      {cells.map((x, i) => (
        <button
          key={i}
          role="radio"
          aria-checked={value === i}
          className={`hp-cell pick${value === i ? ` picked${verdict ? ` ${verdict}` : ''}` : ''}`}
          style={{ gridRow: x.r + dr + 1, gridColumn: x.c + dc + 1 }}
          disabled={disabled}
          onClick={() => onChange(i)}
        >
          {x.show}
        </button>
      ))}
    </div>
  );
}
