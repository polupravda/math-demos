/*
 * The star: a number we don't know, in "star" tasks (see "Pattern before numbers" in docs/design-decisions.md).
 * It stands in a number sentence where a number would (★ + 5 = ★ + 2 + ?), so the child works out the pattern
 * without having to work out a sum. It's read aloud as "star".
 */

/** The star's colours, on the SVG itself, so it looks the same wherever a task is shown (the parent overview too). */
export const STAR_FILL = '#FFD43B';
export const STAR_STROKE = '#E8A100';

/** The star's outline, five points, centred on 0,0 with radius `r`. */
export function starPath(r: number, cx = 0, cy = 0) {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = (Math.PI / 5) * k - Math.PI / 2;
    const rr = k % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(a)).toFixed(2)} ${(cy + rr * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join(' L')} Z`;
}

/** The star as a symbol in a number sentence, as big as the numbers around it. */
export const Star = ({ size = '1em' }: { size?: string | number }) => (
  <svg className="star-sym" width={size} height={size} viewBox="-12 -12 24 24" role="img" aria-label="star">
    <path d={starPath(11)} fill={STAR_FILL} stroke={STAR_STROKE} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);
