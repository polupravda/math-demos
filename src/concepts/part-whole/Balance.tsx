import { UNIT_BLOCK } from './Towers';

/*
 * Cup balances, a logic puzzle (see "Logic puzzles" in docs/design-decisions.md). Pan scales stand level, so both
 * pans weigh the same. Cups hide blocks, and cups of the same colour always hide the same number of blocks. How many
 * are under a cup? With two scales, what one scale tells is used on the other (if the orange cup is 3, then orange
 * and blue making 7 means blue is 4), and two cups of a colour are the same number twice.
 *
 * The logic is the new thing, so the maths is the simplest of this Concept: parts and wholes within 10, where the
 * child can count every block in view. Every block is the same plain unit block (one colour on every pan), because
 * blocks of different colours would look as if they weighed differently.
 */

export type CupColour = 'o' | 'b' | 'g';
export interface Pan { cups: CupColour[]; blocks: number }
export interface Scale { left: Pan; right: Pan }

export const CUPS: Record<CupColour, { fill: string; edge: string; name: string; mark: 'circle' | 'triangle' | 'square' }> = {
  o: { fill: '#FFC08A', edge: '#E07A22', name: 'orange', mark: 'circle' },
  b: { fill: '#9CC9FF', edge: '#3D86DA', name: 'blue', mark: 'triangle' },
  g: { fill: '#A8E07A', edge: '#5E9E2E', name: 'green', mark: 'square' },
};

const U = 34; // a block
const CUP_W = 74, CUP_H = 104, GAP = 12;
const BEAM_Y = 70, HANG = 230; // the beam, and how far the pans hang under it
const PAN_PAD = 22;

/** A cup in its colour, with its mark, standing on (0, 0) with its middle at x = 0. */
export function Cup({ c, w = CUP_W, h = CUP_H }: { c: CupColour; w?: number; h?: number }) {
  const s = CUPS[c];
  const t = w * 0.16;
  const mid = -h * 0.5;
  const r = w * 0.15;
  return (
    <g>
      <path d={`M${-w / 2 + t} ${-h} H${w / 2 - t} L${w / 2} 0 H${-w / 2} Z`} fill={s.fill} stroke={s.edge} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-w * 0.16} y={-h - w * 0.13} width={w * 0.32} height={w * 0.16} rx={w * 0.06} fill={s.fill} stroke={s.edge} strokeWidth={3.5} />
      {s.mark === 'circle' && <circle cx={0} cy={mid} r={r} fill="#fff" />}
      {s.mark === 'triangle' && <path d={`M0 ${mid - r * 1.1} L${r * 1.2} ${mid + r * 0.9} H${-r * 1.2} Z`} fill="#fff" />}
      {s.mark === 'square' && <rect x={-r} y={mid - r} width={r * 2} height={r * 2} rx={3} fill="#fff" />}
    </g>
  );
}

/** How wide the things on a pan are: cups side by side, then the blocks as a tower, or past 6 in rows of five like a ten frame. */
const cols = (n: number) => (n === 0 ? 0 : n > 6 ? 5 : 1);
const panWidth = (p: Pan) => Math.max(120, p.cups.length * (CUP_W + GAP) + cols(p.blocks) * U + 2 * PAN_PAD - (p.blocks ? 0 : GAP));

function PanThings({ p, cx, y }: { p: Pan; cx: number; y: number }) {
  const w = p.cups.length * (CUP_W + GAP) + cols(p.blocks) * U - (p.blocks ? 0 : GAP);
  const x0 = cx - w / 2;
  return (
    <g>
      {p.cups.map((c, k) => <g key={k} transform={`translate(${x0 + k * (CUP_W + GAP) + CUP_W / 2}, ${y})`}><Cup c={c} /></g>)}
      {Array.from({ length: p.blocks }, (_, k) => {
        // up to 6: one tower; more: rows of five from the bottom, so ten is two full rows
        const col = p.blocks > 6 ? k % 5 : 0, row = p.blocks > 6 ? Math.floor(k / 5) : k;
        const x = x0 + p.cups.length * (CUP_W + GAP) + col * U;
        return <rect key={k} x={x + 1.5} y={y - (row + 1) * U + 1.5} width={U - 3} height={U - 3} rx={5} fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} strokeWidth={2.5} />;
      })}
    </g>
  );
}

function OneScale({ s, x0 }: { s: Scale; x0: number }) {
  const lw = panWidth(s.left), rw = panWidth(s.right);
  const arm = Math.max(lw, rw) / 2 + 30;
  const cx = x0 + arm + Math.max(lw, rw) / 2;
  const L = cx - arm, R = cx + arm, panY = BEAM_Y + HANG;
  const pan = (x: number, w: number) => (
    <g>
      <path d={`M${x} ${BEAM_Y} L${x - w / 2 + 8} ${panY} M${x} ${BEAM_Y} L${x + w / 2 - 8} ${panY}`} className="bl-string" />
      <path d={`M${x - w / 2} ${panY} H${x + w / 2} Q${x + w / 2 - 6} ${panY + 22} ${x + w / 2 - 26} ${panY + 22} H${x - w / 2 + 26} Q${x - w / 2 + 6} ${panY + 22} ${x - w / 2} ${panY} Z`} className="bl-pan" />
    </g>
  );
  return (
    <g>
      <path d={`M${cx} ${BEAM_Y} V${panY + 150}`} className="bl-post" />
      <path d={`M${cx - 70} ${panY + 154} H${cx + 70}`} className="bl-foot" />
      <path d={`M${L} ${BEAM_Y} H${R}`} className="bl-beam" />
      <circle cx={cx} cy={BEAM_Y} r={11} className="bl-pivot" />
      {/* level: the pointer stands straight up */}
      <path d={`M${cx} ${BEAM_Y - 12} V${BEAM_Y - 48}`} className="bl-pointer" />
      {pan(L, lw)}
      {pan(R, rw)}
      <PanThings p={s.left} cx={L} y={panY} />
      <PanThings p={s.right} cx={R} y={panY} />
    </g>
  );
}

const scaleWidth = (s: Scale) => 2 * Math.max(panWidth(s.left), panWidth(s.right)) + 60;

/** Level scales side by side. */
export function Balances({ scales }: { scales: Scale[] }) {
  const gap = 50;
  const widths = scales.map(scaleWidth);
  const W = widths.reduce((a, b) => a + b, 0) + gap * (scales.length - 1);
  const H = BEAM_Y + HANG + 160;
  let x = 0;
  return (
    <svg className="bl" width={W} height={H} viewBox={`0 -60 ${W} ${H + 60}`} role="img" aria-label="Level scales with cups and blocks. Cups of the same colour hide the same number of blocks.">
      {scales.map((s, k) => { const g = <OneScale key={k} s={s} x0={x} />; x += widths[k] + gap; return g; })}
    </svg>
  );
}

/** The cup asked about, for the prompt: "[cup] = ?". */
export const CupMark = ({ c }: { c: CupColour }) => (
  <svg className="bl-mark" width="1.1em" height="1.4em" viewBox="-40 -122 80 126" aria-label={`the ${CUPS[c].name} cup`}>
    <Cup c={c} />
  </svg>
);

/** A small pan scale, for the dock. */
export const BalanceIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size * 0.8} viewBox="0 0 60 48" aria-hidden="true">
    <path d="M30 8 V44 M18 45 H42" stroke="#8F8AB5" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M8 10 H52" stroke="#8F8AB5" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M2 28 H22 Q20 33 15 33 H9 Q4 33 2 28 Z M38 28 H58 Q56 33 51 33 H45 Q40 33 38 28 Z" fill="#E8E4F7" stroke="#8F8AB5" strokeWidth="2" />
    <path d="M8 27 L10 15 H16 L18 27 Z" fill="#FFC08A" stroke="#E07A22" strokeWidth="2" strokeLinejoin="round" />
    <rect x="41" y="21" width="6" height="6" rx="1.5" fill="#E6DD18" stroke="#A89A00" strokeWidth="1.2" />
    <rect x="49" y="21" width="6" height="6" rx="1.5" fill="#E6DD18" stroke="#A89A00" strokeWidth="1.2" />
    <rect x="45" y="15" width="6" height="6" rx="1.5" fill="#E6DD18" stroke="#A89A00" strokeWidth="1.2" />
  </svg>
);
