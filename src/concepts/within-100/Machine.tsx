/*
 * Number machines, a logic puzzle (see "Logic puzzles" in docs/design-decisions.md; Building Thinking Skills and Beast
 * Academy have similar ones). A machine does the same thing to every number that goes in: it adds or takes away a
 * number nobody says. A few numbers have gone through, each shown going in on the left and coming out on the right;
 * the child works out what the machine does and finds the missing number: what comes out, what went in, or the number
 * the machine adds.
 *
 * Working out a hidden rule, and running it backwards, is the new thing, so the maths is the chapter's simplest: adding
 * and taking away ones and whole tens, which the blocks of Place value already show.
 */

export interface MachineRow { input: number | null; output: number | null }

const ROW = 92, W = 760;
const INK = '#2B2A4C';

function Card({ x, y, v, side }: { x: number; y: number; v: number | null; side: 'in' | 'out' }) {
  const ask = v === null;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-70} y={-34} width={140} height={68} rx={18} fill={ask ? '#FFF6DA' : side === 'in' ? '#EEF4FF' : '#E3F8EA'} stroke={ask ? '#FFC531' : side === 'in' ? '#9DB8F5' : '#8FD9AA'} strokeWidth={4} strokeDasharray={ask ? '10 7' : undefined} />
      <text y={16} textAnchor="middle" fontSize={44} fontWeight={700} fill={ask ? '#B58900' : INK} fontFamily="var(--k-font)">{ask ? '?' : v}</text>
    </g>
  );
}

/** The machine in the middle, with every number going in on the left and coming out on the right. */
export function Machine({ rows, rule }: { rows: MachineRow[]; rule: string | null }) {
  const H = rows.length * ROW + 40;
  const top = 30, mx = W / 2, mw = 200;
  return (
    <svg className="mc" width={W} height={H + 60} viewBox={`0 -40 ${W} ${H + 60}`} role="img" aria-label="A number machine: numbers go in on the left and come out on the right">
      {/* the machine: a box with lights and the rule on its front (a question mark while it's hidden) */}
      <rect x={mx - mw / 2} y={top - 50} width={mw} height={H + 20} rx={28} fill="#E8E4F7" stroke="#8F8AB5" strokeWidth={5} />
      {[-50, 0, 50].map((d, k) => <circle key={d} cx={mx + d} cy={top - 22} r={9} fill={['#FF5E7E', '#FFC531', '#2FC266'][k]} />)}
      <rect x={mx - 62} y={top + H / 2 - 52} width={124} height={84} rx={18} fill="#fff" stroke="#8F8AB5" strokeWidth={4} />
      <text x={mx} y={top + H / 2 + 6} textAnchor="middle" fontSize={rule ? 44 : 60} fontWeight={700} fill={rule ? INK : '#8F8AB5'} fontFamily="var(--k-font)">{rule ?? '?'}</text>
      {rows.map((r, k) => {
        const y = top + 20 + k * ROW;
        return (
          <g key={k}>
            <path d={`M${170} ${y} H${mx - mw / 2 - 8} M${mx - mw / 2 - 20} ${y - 10} L${mx - mw / 2 - 6} ${y} L${mx - mw / 2 - 20} ${y + 10}`} stroke="#B9B5D2" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${mx + mw / 2 + 8} ${y} H${W - 170} M${W - 184} ${y - 10} L${W - 170} ${y} L${W - 184} ${y + 10}`} stroke="#B9B5D2" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <Card x={95} y={y} v={r.input} side="in" />
            <Card x={W - 95} y={y} v={r.output} side="out" />
          </g>
        );
      })}
    </svg>
  );
}

/** A small machine, for the dock. */
export const MachineIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size * 0.75} viewBox="0 0 48 36" aria-hidden="true">
    <rect x="15" y="4" width="18" height="28" rx="5" fill="#E8E4F7" stroke="#8F8AB5" strokeWidth="2.5" />
    <text x="24" y="23" textAnchor="middle" fontSize="13" fontWeight="700" fill="#8F8AB5">?</text>
    <path d="M2 18 H12 M36 18 H46" stroke="#B9B5D2" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="5" cy="18" r="4" fill="#9DB8F5" /><circle cx="43" cy="18" r="4" fill="#8FD9AA" />
  </svg>
);
