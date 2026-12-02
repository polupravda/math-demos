/*
 * Chomp, the comparison character (see "Chomp, the comparison character" in docs/design-decisions.md): a round,
 * friendly creature whose mouth is the sign. It opens wide towards the greater number (< and >) and shuts flat for
 * equals (=), and its eyes look at the greater number. It's our own design: the idea of a mouth that opens towards the
 * greater number is a common classroom one, but the character (a round coral body, eyes on top, no fins or snout) is
 * deliberately unlike any TV character.
 *
 * Drawn around (0, 0), about 150 units wide and 150 tall; scale it with a transform.
 */

export type Sign = '<' | '>' | '=';

const BODY = '#FF8A65', EDGE = '#E0603A', BELLY = '#FFD2BF', INK = '#2B2A4C';

/** The mouth, as the sign itself: thick dark strokes across the body. */
const MOUTH: Record<Sign, string> = {
  '<': 'M52 -30 L-48 4 L52 38',
  '>': 'M-52 -30 L48 4 L-52 38',
  '=': 'M-48 -8 H48 M-48 26 H48',
};

export function ChomperBody({ sign }: { sign: Sign }) {
  // the eyes look towards the open side of the mouth, where the greater number is
  const look = sign === '<' ? 7 : sign === '>' ? -7 : 0;
  return (
    <g className="chomp">
      {/* feet */}
      <ellipse cx={-30} cy={62} rx={18} ry={9} fill={EDGE} />
      <ellipse cx={30} cy={62} rx={18} ry={9} fill={EDGE} />
      {/* the body, and a lighter tummy */}
      <path d="M0 -58 C42 -58 68 -32 68 4 C68 40 42 62 0 62 C-42 62 -68 40 -68 4 C-68 -32 -42 -58 0 -58 Z" fill={BODY} stroke={EDGE} strokeWidth={4} />
      <ellipse cx={0} cy={30} rx={42} ry={22} fill={BELLY} />
      {/* eyes on top, looking at the greater number */}
      {[-26, 26].map((x) => (
        <g key={x}>
          <circle cx={x} cy={-58} r={21} fill="#fff" stroke={EDGE} strokeWidth={4} />
          <circle cx={x + look} cy={-56} r={9} fill={INK} />
          <circle cx={x + look + 3} cy={-60} r={3} fill="#fff" />
        </g>
      ))}
      {/* rosy cheeks */}
      <circle cx={-50} cy={-14} r={8} fill="#FF5E7E" opacity={0.35} />
      <circle cx={50} cy={-14} r={8} fill="#FF5E7E" opacity={0.35} />
      {/* the mouth is the sign */}
      <path d={MOUTH[sign]} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Chomp on its own, for anywhere outside an SVG stage. */
export const Chomper = ({ sign, size = 80, label }: { sign: Sign; size?: number; label?: string }) => (
  <svg width={size} height={size} viewBox="-80 -86 160 160" role="img" aria-label={label ?? (sign === '<' ? 'is less than' : sign === '>' ? 'is greater than' : 'equals')}>
    <ChomperBody sign={sign} />
  </svg>
);
