import type { ReactNode } from 'react';
import { useDrag } from './drag';

/*
 * Pieces dragged into places, for logic puzzles (see "Logic puzzles" in docs/design-decisions.md): bags onto the
 * steps of a shelf, number cards into the circles of a line. Pieces wait in a tray (each at its own home) until the
 * child drags one to a place; dropping it on a place that's taken swaps the two, and dropping it anywhere else sends
 * it back to the tray. Everything moves by dragging (src/kid/drag.ts) and glides to where it lands.
 *
 * `value[p]` is the piece standing in place p, or null. Positions are in the SVG's own units; a piece is drawn by
 * `piece(i)` around its anchor (0, 0), which is where it stands on a place or in the tray.
 */

export interface Point { x: number; y: number }
export type Placed = (number | null)[];

interface Props {
  width: number;
  height: number;
  places: Point[];
  homes: Point[];
  value: Placed;
  onChange: (v: Placed) => void;
  disabled: boolean;
  piece: (i: number) => ReactNode;
  /** How near (in SVG units) a piece's anchor must land to a place to go in it. */
  reach: number;
  /** Where the anchor sits relative to the piece's middle, so "near" is measured from the middle of what is seen. */
  middle?: Point;
  /** Drawn behind the pieces. */
  children?: ReactNode;
  /** Drawn in front of the pieces that aren't held. */
  front?: ReactNode;
  title: string;
  className?: string;
}

export function PlacesBoard({ width, height, places, homes, value, onChange, disabled, piece, reach, middle = { x: 0, y: 0 }, children, front, title, className = '' }: Props) {
  const where = (i: number): Point => {
    const p = value.indexOf(i);
    return p >= 0 ? places[p] : homes[i];
  };
  const { drag, start, offset } = useDrag((ids, _at, moved) => {
    const i = ids[0];
    const from = value.indexOf(i);
    const at = where(i);
    const x = at.x + moved.dx + middle.x, y = at.y + moved.dy + middle.y;
    let best = -1, bestD = reach;
    places.forEach((pl, k) => {
      const d = Math.hypot(pl.x + middle.x - x, pl.y + middle.y - y);
      if (d < bestD) { best = k; bestD = d; }
    });
    const next = [...value];
    if (best < 0) { if (from >= 0) next[from] = null; }
    else if (best !== from) {
      const other = next[best];
      next[best] = i;
      if (from >= 0) next[from] = other; // swap with the piece that was there (or leave the old place empty)
    }
    if (next.some((v, k) => v !== value[k])) onChange(next);
  });

  const pieces = homes.map((_, i) => i);
  return (
    <svg className={`pl ${className}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
      {children}
      {pieces.map((i) => {
        const p = where(i), o = offset(i);
        return (
          <g key={i} className={`pl-piece${disabled ? '' : ' grabbable'}${o.held ? ' held hidden' : ''}`}
            style={{ transform: `translate(${p.x + o.dx}px, ${p.y + o.dy}px)` }}
            onPointerDown={disabled ? undefined : (e) => start(e, [i])}>
            {piece(i)}
          </g>
        );
      })}
      {front}
      {drag && drag.ids.map((i) => {
        const p = where(i);
        return <g key={`held${i}`} className="pl-piece held" aria-hidden="true" style={{ transform: `translate(${p.x + drag.dx}px, ${p.y + drag.dy}px)` }}>{piece(i)}</g>;
      })}
    </svg>
  );
}
