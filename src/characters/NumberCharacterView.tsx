import { layout } from './render.ts';
import type { NumberCharacter } from './types.ts';

interface Props {
  character: NumberCharacter;
  /** Side of one block, in CSS pixels. */
  unit?: number;
  className?: string;
}

/** Draws a number character as SVG. */
export default function NumberCharacterView({ character: c, unit = 20, className }: Props) {
  const w = c.width * unit, h = c.height * unit;
  return (
    <svg className={className} width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${c.name}, ${c.n}`}>
      {layout(c, unit).map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} fill={r.fill} />
      ))}
    </svg>
  );
}

/** The same drawing on a canvas, for playgrounds that use the canvas API. (x, y) is the top-left corner. */
export function drawNumberCharacter(ctx: CanvasRenderingContext2D, c: NumberCharacter, x: number, y: number, unit: number) {
  for (const r of layout(c, unit)) {
    ctx.fillStyle = r.fill;
    ctx.fillRect(x + r.x, y + r.y, r.w, r.h);
  }
}
