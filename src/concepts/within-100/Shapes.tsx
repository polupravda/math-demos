import { Fragment, type ReactNode } from 'react';
import { Eqn, Op } from '../../practice/Equation';

/*
 * Shapes as numbers (P1.5, *Shape starters* and *Shape sums*): a shape stands for a number we don't know, and the same
 * shape is always the same number (● + ● = 8, so ● = 4). Shapes differ by shape as well as colour ("Same look, same
 * thing"), and none is a star: the star means "any number" in pattern tasks, a shape means one number to find.
 */

export type ShapeId = 'circle' | 'square' | 'triangle';

export const SHAPES: Record<ShapeId, { fill: string; stroke: string; word: string }> = {
  circle: { fill: '#F7859F', stroke: '#C73E62', word: 'circle' },
  square: { fill: '#5CCDB9', stroke: '#1E8C79', word: 'square' },
  triangle: { fill: '#B79CF7', stroke: '#6B45C9', word: 'triangle' },
};

/** A shape as a symbol in a number sentence, as big as the numbers around it. */
export function ShapeSym({ id, size = '1em' }: { id: ShapeId; size?: string | number }) {
  const { fill, stroke, word } = SHAPES[id];
  return (
    <svg className="shape-sym" width={size} height={size} viewBox="-12 -12 24 24" role="img" aria-label={word}>
      {id === 'circle' && <circle r={10} fill={fill} stroke={stroke} strokeWidth={2.2} />}
      {id === 'square' && <rect x={-9.5} y={-9.5} width={19} height={19} rx={2.5} fill={fill} stroke={stroke} strokeWidth={2.2} />}
      {id === 'triangle' && <path d="M0 -10.5 L11 9.5 L-11 9.5 Z" fill={fill} stroke={stroke} strokeWidth={2.2} strokeLinejoin="round" />}
    </svg>
  );
}

/** One term of a shape sentence: a shape or a number. */
export type Term = ShapeId | number;

/** A sentence of shapes and numbers added (or taken away) on the left, a number on the right: ● + ■ = 9. */
export interface ShapeLine { terms: Term[]; ops?: ('+' | '−')[]; total: number }

const term = (t: Term) => (typeof t === 'number' ? <b>{t}</b> : <ShapeSym id={t} />);

/** The sentences, one under another. */
export function ShapeLines({ lines }: { lines: ShapeLine[] }): ReactNode {
  return (
    <span className="shape-lines">
      {lines.map((l, k) => (
        <span key={k} className="shape-line">
          <Eqn>
            {l.terms.map((t, j) => <Fragment key={j}>{j > 0 && <> <Op>{l.ops?.[j - 1] ?? '+'}</Op> </>}{term(t)}</Fragment>)}
            {' '}<Op>=</Op> <b>{l.total}</b>
          </Eqn>
        </span>
      ))}
    </span>
  );
}

/** The dock picture: a circle and a square. */
export const ShapesIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="15" cy="17" r="10" fill={SHAPES.circle.fill} stroke={SHAPES.circle.stroke} strokeWidth="2.6" />
    <rect x="23" y="23" width="20" height="20" rx="3" fill={SHAPES.square.fill} stroke={SHAPES.square.stroke} strokeWidth="2.6" />
  </svg>
);
