import { UNIT_BLOCK } from '../part-whole/Towers';
import { PlacesBoard, type Placed, type Point } from '../../kid/Places';
import { pick, shuffle } from '../../practice/random';

/*
 * Seesaws, a logic puzzle (see "Logic puzzles" in docs/design-decisions.md). Seesaws show which of two things is
 * heavier: the heavier side goes down. The child puts the things on a staircase in order, the lightest on the lowest
 * step (a feather stands beside it) and the heaviest on the highest (beside a dumbbell),
 * by dragging them there.
 *
 * The logic is the new thing (putting comparisons together: the red bag is heavier than the blue one, the blue one
 * heavier than the green one, so the red one is the heaviest), so the maths is as simple as it gets: ordering, with
 * no numbers at all. In the starters the things are towers of blocks the child can count, so they find out from what
 * they already know which way a seesaw tips; then the towers are hidden in bags, and only the seesaws tell.
 */

export interface SeesawPuzzle {
  /** What each thing weighs: blocks in a tower, or only its rank for a bag. */
  weights: number[];
  /** Which things are towers (seen); the others are bags (hidden). */
  towers: boolean[];
  /** The seesaws: the thing on the left, the thing on the right. */
  pairs: [number, number][];
  /** How each bag looks, in the order the bags stand on the tray. */
  looks: BagLook[];
}

/**
 * Bags: a colour and a mark, so they can be told apart without colour too. Every puzzle picks new ones (see
 * `freshLooks`): with the same four bags each time, a child remembered which bag "is the heaviest" instead of reading
 * the seesaws.
 */
export interface BagLook { fill: string; edge: string; mark: Mark }
type Mark = 'circle' | 'triangle' | 'square' | 'diamond' | 'star' | 'heart' | 'moon' | 'cross';
const MARKS: Mark[] = ['circle', 'triangle', 'square', 'diamond', 'star', 'heart', 'moon', 'cross'];
const COLOURS = [
  { fill: '#FF9BB0', edge: '#D9577A' }, // pink
  { fill: '#8CC8FF', edge: '#3D8BD9' }, // blue
  { fill: '#C3A6FF', edge: '#7F5BD6' }, // purple
  { fill: '#A8E07A', edge: '#5E9E2E' }, // green
  { fill: '#FFC08A', edge: '#D9762A' }, // orange
  { fill: '#FFE27A', edge: '#C29A00' }, // yellow
  { fill: '#8EE3D6', edge: '#26A08A' }, // teal
];

let lastLooks: BagLook[] = [];

/** n bags that look different from each other and share no mark (and, as far as there are colours, no colour) with the last puzzle's bags. */
function freshLooks(n: number): BagLook[] {
  const usedMarks = new Set(lastLooks.map((l) => l.mark)), usedFills = new Set(lastLooks.map((l) => l.fill));
  const marks = shuffle(MARKS.filter((m) => !usedMarks.has(m))).slice(0, n);
  const colours = [...shuffle(COLOURS.filter((c) => !usedFills.has(c.fill))), ...shuffle(COLOURS.filter((c) => usedFills.has(c.fill)))].slice(0, n);
  const looks = marks.map((mark, k) => ({ ...colours[k], mark }));
  if (looks.length) lastLooks = looks;
  return looks;
}

/** A five-pointed star around (0, -36). */
const STAR = Array.from({ length: 10 }, (_, k) => {
  const r = k % 2 ? 7 : 16, a = -Math.PI / 2 + (k * Math.PI) / 5;
  return `${(r * Math.cos(a)).toFixed(1)} ${(-36 + r * Math.sin(a)).toFixed(1)}`;
}).join(' L');

const BU = 24; // a block of a tower
const BAG_H = 92;
const SEE_W = 400; // room for one seesaw
const ARM = 118; // half a plank
const TILT = 0.24; // radians
const SEE_Y = 205; // the plank's middle
const STAND = 62; // the stand under the plank
const STEP_RISE = 38;

function Bag({ look }: { look: BagLook }) {
  const { fill, edge, mark: m } = look;
  return (
    <g>
      <path d="M-40 0 C-50 -40 -36 -70 -16 -76 L-22 -88 L22 -88 L16 -76 C36 -70 50 -40 40 0 Z" fill={fill} stroke={edge} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-18 -78 H18" stroke={edge} strokeWidth={5} strokeLinecap="round" />
      {m === 'circle' && <circle cx={0} cy={-36} r={12} fill="#fff" />}
      {m === 'triangle' && <path d="M0 -50 L14 -24 H-14 Z" fill="#fff" />}
      {m === 'square' && <rect x={-11} y={-47} width={22} height={22} rx={3} fill="#fff" />}
      {m === 'diamond' && <path d="M0 -51 L14 -36 L0 -21 L-14 -36 Z" fill="#fff" />}
      {m === 'star' && <path d={`M${STAR} Z`} fill="#fff" strokeLinejoin="round" />}
      {m === 'heart' && <path d="M0 -23 C-20 -35 -16 -54 -5 -50 C-2 -49 0 -46 0 -44 C0 -46 2 -49 5 -50 C16 -54 20 -35 0 -23 Z" fill="#fff" />}
      {m === 'moon' && <path d="M4 -50 A14 14 0 1 0 14 -27 A11 11 0 1 1 4 -50 Z" fill="#fff" />}
      {m === 'cross' && <path d="M-5 -50 H5 V-41 H14 V-31 H5 V-22 H-5 V-31 H-14 V-41 H-5 Z" fill="#fff" strokeLinejoin="round" />}
    </g>
  );
}

function TowerThing({ n }: { n: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        // every block alike: a tower is heavier only because it has more blocks, not because of its colour
        return <rect key={k} x={-BU / 2 + 1} y={-(k + 1) * BU + 1} width={BU - 2} height={BU - 2} rx={4} fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} strokeWidth={2} />;
      })}
    </g>
  );
}

/** Thing `i` of a puzzle, standing on (0, 0). Bags get their looks in the order they stand on the tray. */
function thing(p: SeesawPuzzle, i: number) {
  if (p.towers[i]) return <TowerThing n={p.weights[i]} />;
  const k = p.towers.slice(0, i).filter((t) => !t).length;
  return <Bag look={p.looks[k]} />;
}

function Seesaw({ p, pair, cx }: { p: SeesawPuzzle; pair: [number, number]; cx: number }) {
  const [l, r] = pair;
  const a = p.weights[r] > p.weights[l] ? TILT : -TILT; // the heavier side goes down
  const dx = ARM * Math.cos(a), dy = ARM * Math.sin(a);
  const end = (s: -1 | 1) => ({ x: cx + s * dx, y: SEE_Y + s * dy });
  const L = end(-1), R = end(1);
  return (
    <g className="ss-seesaw">
      <path d={`M${cx} ${SEE_Y + 6} L${cx + 34} ${SEE_Y + STAND} H${cx - 34} Z`} className="ss-stand" />
      <line x1={cx - (ARM + 16) * Math.cos(a)} y1={SEE_Y - (ARM + 16) * Math.sin(a)} x2={cx + (ARM + 16) * Math.cos(a)} y2={SEE_Y + (ARM + 16) * Math.sin(a)} className="ss-plank" />
      <g transform={`translate(${L.x}, ${L.y - 8})`}>{thing(p, l)}</g>
      <g transform={`translate(${R.x}, ${R.y - 8})`}>{thing(p, r)}</g>
    </g>
  );
}

/** A feather, the picture for "lightest", standing on (0, 0) with its middle at x = 0. */
function Feather() {
  return (
    <g className="ss-feather">
      <path d="M-26 -4 C-34 -40 -18 -86 22 -112 C30 -78 20 -34 -26 -4 Z" className="ss-feather-vane" />
      <path d="M-30 4 C-14 -30 4 -70 22 -112" className="ss-feather-shaft" />
      <path d="M-14 -40 L-2 -48 M-8 -62 L6 -68 M0 -82 L12 -88 M-20 -22 L-8 -28" className="ss-feather-shaft" />
    </g>
  );
}

/** A dumbbell, the picture for "heaviest", lying on (0, 0) with its middle at x = 0. */
function Dumbbell() {
  return (
    <g className="ss-dumbbell">
      <rect x={-44} y={-34} width={88} height={14} rx={7} className="ss-db-bar" />
      <rect x={-60} y={-62} width={22} height={70} rx={8} className="ss-db-plate" />
      <rect x={38} y={-62} width={22} height={70} rx={8} className="ss-db-plate" />
      <rect x={-74} y={-50} width={16} height={46} rx={6} className="ss-db-plate" />
      <rect x={58} y={-50} width={16} height={46} rx={6} className="ss-db-plate" />
    </g>
  );
}

/**
 * Where things wait (the tray, under the seesaws) and the steps of the staircase (under the tray), for `n` things in
 * a picture `w` wide whose tallest thing is `tall`: a thing on the top step stays clear of the tray above it.
 */
function layout(n: number, w: number, tall: number) {
  const gap = Math.min(170, (w - 120) / n);
  const x0 = w / 2 - (gap * (n - 1)) / 2;
  const tray = SEE_Y + STAND + 40 + tall;
  const ground = tray + 30 + tall + STEP_RISE * n;
  const homes: Point[] = Array.from({ length: n }, (_, k) => ({ x: x0 + k * gap, y: tray }));
  const places: Point[] = Array.from({ length: n }, (_, k) => ({ x: x0 + k * gap, y: ground - (k + 1) * STEP_RISE }));
  return { homes, places, gap, ground, tray };
}

export function SeesawInput({ puzzle, value, onChange, disabled, verdict }: {
  puzzle: SeesawPuzzle; value: Placed; onChange: (v: Placed) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const n = puzzle.weights.length;
  const w = Math.max(640, puzzle.pairs.length * SEE_W + 20, n * 170 + 340); // room for the feather and the dumbbell beside the stairs
  const tall = Math.max(...puzzle.weights.map((x, i) => (puzzle.towers[i] ? x * BU : BAG_H)));
  const { homes, places, gap, ground, tray } = layout(n, w, tall);
  const seesawX = (k: number) => w / 2 + (k - (puzzle.pairs.length - 1) / 2) * SEE_W;
  return (
    <div className={`ss${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard
        width={w} height={ground + 6} places={places} homes={homes} value={value} onChange={onChange} disabled={disabled}
        piece={(i) => thing(puzzle, i)} reach={gap * 0.6} middle={{ x: 0, y: -tall / 2 }}
        title="Seesaws, and a staircase to put the things on from the lightest, by the feather, to the heaviest, by the dumbbell"
      >
        {puzzle.pairs.map((pair, k) => <Seesaw key={k} p={puzzle} pair={pair} cx={seesawX(k)} />)}
        {/* the tray the things wait in, so they don't look as if they were on the seesaws */}
        <rect className="ss-tray" x={homes[0].x - gap / 2} y={tray - tall - 16} width={gap * n} height={tall + 30} rx={22} />
        {/* the staircase: each step a little higher, the lowest on the left */}
        {places.map((pl, k) => (
          <rect key={k} className="ss-step" x={pl.x - gap / 2 + 4} y={pl.y} width={gap - 8} height={ground - pl.y} rx={10} />
        ))}
        {/* the lightest goes by the feather, the heaviest by the dumbbell */}
        <g transform={`translate(${places[0].x - gap / 2 - 62}, ${ground})`}><Feather /></g>
        <g transform={`translate(${places[n - 1].x + gap / 2 + 84}, ${ground})`}><Dumbbell /></g>
      </PlacesBoard>
    </div>
  );
}

/** Whether things in places are in order, the lightest first. */
export const inOrder = (p: SeesawPuzzle, v: Placed) =>
  v.every((x) => x !== null) && v.every((x, k) => k === 0 || p.weights[x as number] > p.weights[v[k - 1] as number]);

/** The things in order, the lightest first. */
export const orderOf = (p: SeesawPuzzle): Placed => p.weights.map((_, i) => i).sort((a, b) => p.weights[a] - p.weights[b]);

/** Seesaws that compare neighbours in weight order, so together they settle the whole order; `extra` adds one more. */
function chain(order: number[], extra = false): [number, number][] {
  const pairs: [number, number][] = order.slice(1).map((x, k) => [order[k], x]);
  if (extra && order.length > 2) pairs.push([order[0], order[order.length - 1]]);
  return shuffle(pairs).map(([a, b]) => (Math.random() < 0.5 ? [a, b] : [b, a]));
}

/** Things in a random order on the tray, with weights 1…n by rank (towers: blocks). */
export function makeSeesaws(opts: { n: number; towers: 'all' | 'none' | 'ends'; extra?: boolean; maxBlocks?: number }): SeesawPuzzle {
  const { n, towers } = opts;
  const ranks = shuffle(Array.from({ length: n }, (_, k) => k)); // ranks[i]: how heavy thing i is, 0 = lightest
  let weights = ranks.map((r) => r + 1);
  if (towers === 'all') {
    const counts = shuffle(Array.from({ length: opts.maxBlocks ?? 6 }, (_, k) => k + 1)).slice(0, n).sort((a, b) => a - b);
    weights = ranks.map((r) => counts[r]);
  }
  if (towers === 'ends') {
    // the lightest and heaviest are towers anyone can count; the bags weigh something in between
    const lo = pick([1, 2]), hi = pick([5, 6]);
    weights = ranks.map((r) => (r === 0 ? lo : r === n - 1 ? hi : lo + r));
  }
  const isTower = ranks.map((r) => towers === 'all' || (towers === 'ends' && (r === 0 || r === n - 1)));
  const order = ranks.map((_, i) => i).sort((a, b) => ranks[a] - ranks[b]);
  return { weights, towers: isTower, pairs: chain(order, opts.extra), looks: freshLooks(isTower.filter((t) => !t).length) };
}

/** A small seesaw, for the dock. */
export const SeesawIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size * 0.7} viewBox="0 0 60 42" aria-hidden="true">
    <path d="M30 28 L38 40 H22 Z" fill="#C9C5DD" />
    <line x1="6" y1="20" x2="54" y2="32" stroke="#8F8AB5" strokeWidth="4" strokeLinecap="round" />
    <path d="M4 16 C2 8 6 2 12 2 C18 2 22 8 20 18 Z" fill="#8CC8FF" stroke="#3D8BD9" strokeWidth="2" />
    <path d="M40 28 C38 20 42 13 48 13 C54 13 58 20 56 30 Z" fill="#FF9BB0" stroke="#D9577A" strokeWidth="2" />
  </svg>
);
