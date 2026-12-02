import { towerColour } from '../part-whole/Towers';
import { PlacesBoard, type Placed, type Point } from '../../kid/Places';
import { int, pick, shuffle } from '../../practice/random';

/*
 * Ten lines, a logic puzzle (magic lines; see "Logic puzzles" in docs/design-decisions.md). Circles stand on lines,
 * and number cards wait in a tray. Every line has a ten frame beside it, which fills with the blocks of the numbers
 * on that line as cards are dragged in. Fill every frame exactly: every line makes ten.
 *
 * The logic is the new thing: a circle where two lines cross counts in both, so the number in the middle of an X has
 * to suit two lines at once (with the cards 1 to 5 it can only be 5). So the maths is the simplest of this Concept:
 * three numbers that make ten, no crossing past it, and the frame shows how many are still missing.
 */

export interface LinesShape {
  id: string;
  points: Point[];
  lines: number[][];
  /** Where each line's ten frame stands (its middle). */
  frames: Point[];
  width: number;
  height: number;
}

const R = 46; // a circle
const FU = 24; // a block in a ten frame

const SHAPES: Record<'row' | 'v' | 'x' | 'tri', LinesShape> = {
  row: { id: 'row', points: [{ x: 120, y: 200 }, { x: 290, y: 200 }, { x: 460, y: 200 }], lines: [[0, 1, 2]], frames: [{ x: 290, y: 70 }], width: 580, height: 270 },
  v: {
    id: 'v',
    points: [{ x: 320, y: 90 }, { x: 225, y: 245 }, { x: 130, y: 400 }, { x: 415, y: 245 }, { x: 510, y: 400 }],
    lines: [[0, 1, 2], [0, 3, 4]],
    frames: [{ x: 95, y: 205 }, { x: 545, y: 205 }],
    width: 640, height: 470,
  },
  x: {
    id: 'x',
    points: [{ x: 300, y: 290 }, { x: 140, y: 290 }, { x: 460, y: 290 }, { x: 300, y: 130 }, { x: 300, y: 450 }],
    lines: [[1, 0, 2], [3, 0, 4]],
    frames: [{ x: 582, y: 290 }, { x: 300, y: 44 }],
    width: 660, height: 510,
  },
  tri: {
    id: 'tri',
    points: [{ x: 320, y: 80 }, { x: 110, y: 430 }, { x: 530, y: 430 }, { x: 215, y: 255 }, { x: 425, y: 255 }, { x: 320, y: 430 }],
    lines: [[0, 3, 1], [0, 4, 2], [1, 5, 2]],
    frames: [{ x: 100, y: 190 }, { x: 540, y: 190 }, { x: 320, y: 525 }],
    width: 640, height: 580,
  },
};

export interface LinesPuzzle {
  shape: LinesShape;
  /** A number for every circle that works (there may be others: any filling where every line makes ten is right). */
  solution: number[];
  given: boolean[];
  /** The cards in the tray. */
  cards: number[];
}

/** The circles that are open, in order: the places for cards. */
const openOf = (p: LinesPuzzle) => p.shape.points.map((_, k) => k).filter((k) => !p.given[k]);

/** The number in every circle, given or placed (null while empty). */
export function filled(p: LinesPuzzle, v: Placed): (number | null)[] {
  const open = openOf(p);
  return p.shape.points.map((_, k) => (p.given[k] ? p.solution[k] : (v[open.indexOf(k)] ?? null) === null ? null : p.cards[v[open.indexOf(k)] as number]));
}

export const linesRight = (p: LinesPuzzle, v: Placed) => {
  const nums = filled(p, v);
  return nums.every((x) => x !== null) && p.shape.lines.every((l) => l.reduce((s, k) => s + (nums[k] as number), 0) === 10);
};

/** Cards placed as in the puzzle's solution, for "Show me". */
export function linesSolution(p: LinesPuzzle): Placed {
  const used = new Set<number>();
  return openOf(p).map((k) => {
    const c = p.cards.findIndex((n, i) => n === p.solution[k] && !used.has(i));
    used.add(c);
    return c;
  });
}

/** A line's ten frame (two rows of five), filled with the blocks of its numbers in their colours; any past ten stand beside it, faded. */
function Frame({ at, nums }: { at: Point; nums: (number | null)[] }) {
  const blocks = nums.flatMap((n) => (n === null ? [] : Array.from({ length: n }, (_, k) => towerColour(n, k))));
  const x0 = at.x - 2.5 * FU, y0 = at.y - FU;
  const cell = (k: number) => ({ x: x0 + (k % 5) * FU, y: y0 + Math.floor(k / 5) * FU });
  return (
    <g className="tl-frame">
      <rect x={x0 - 5} y={y0 - 5} width={5 * FU + 10} height={2 * FU + 10} rx={9} className="tl-frame-box" />
      {Array.from({ length: 10 }, (_, k) => { const c = cell(k); return <rect key={`e${k}`} x={c.x + 2} y={c.y + 2} width={FU - 4} height={FU - 4} rx={4} className="tl-slot" />; })}
      {blocks.slice(0, 10).map((b, k) => { const c = cell(k); return <rect key={k} x={c.x + 2} y={c.y + 2} width={FU - 4} height={FU - 4} rx={4} fill={b.fill} stroke={b.border} strokeWidth={2} />; })}
      {blocks.slice(10).map((b, k) => (
        <rect key={`o${k}`} x={x0 + 5 * FU + 10 + (k % 3) * FU} y={y0 + Math.floor(k / 3) * FU + 2} width={FU - 4} height={FU - 4} rx={4} fill={b.fill} stroke={b.border} strokeWidth={2} opacity={0.4} />
      ))}
    </g>
  );
}

const Card = ({ n, given = false }: { n: number; given?: boolean }) => (
  <g>
    <circle r={R - 6} className={`tl-card${given ? ' given' : ''}`} />
    <text y={15} textAnchor="middle" className="tl-num">{n}</text>
  </g>
);

export function TenLinesInput({ puzzle, value, onChange, disabled, verdict }: {
  puzzle: LinesPuzzle; value: Placed; onChange: (v: Placed) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const { shape } = puzzle;
  const open = openOf(puzzle);
  const nums = filled(puzzle, value);
  const trayY = shape.height + 70;
  const gap = Math.min(112, (shape.width - 40) / puzzle.cards.length);
  const homes = puzzle.cards.map((_, k) => ({ x: shape.width / 2 + (k - (puzzle.cards.length - 1) / 2) * gap, y: trayY }));
  return (
    <div className={`tl${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard
        width={shape.width} height={trayY + R + 6} places={open.map((k) => shape.points[k])} homes={homes} value={value} onChange={onChange} disabled={disabled}
        piece={(i) => <Card n={puzzle.cards[i]} />} reach={R * 1.4}
        title="Circles on lines, each line with a ten frame beside it, and number cards to drag into the circles"
        front={shape.points.map((pt, k) => (puzzle.given[k] ? <g key={k} transform={`translate(${pt.x}, ${pt.y})`}><Card n={puzzle.solution[k]} given /></g> : null))}
      >
        {shape.lines.map((l, k) => (
          <polyline key={k} className="tl-line" points={l.map((i) => `${shape.points[i].x},${shape.points[i].y}`).join(' ')} />
        ))}
        {shape.points.map((pt, k) => <circle key={k} cx={pt.x} cy={pt.y} r={R} className="tl-place" />)}
        {shape.lines.map((l, k) => <Frame key={k} at={shape.frames[k]} nums={l.map((i) => nums[i])} />)}
        <rect x={10} y={trayY - R - 4} width={shape.width - 20} height={2 * R + 8} rx={R} className="tl-tray" />
      </PlacesBoard>
    </div>
  );
}

/* ---------- making puzzles ---------- */

/** `count` numbers from 1–9 that aren't in `used`. */
const others = (used: number[], count: number) => shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !used.includes(n))).slice(0, count);

/** One line of three that makes ten, all different. */
function rowNumbers(): number[] {
  for (;;) {
    const a = int(1, 7), b = int(1, 8 - a), c = 10 - a - b;
    if (c >= 1 && new Set([a, b, c]).size === 3) return shuffle([a, b, c]);
  }
}

/**
 * Two lines through one shared circle (an X or a V): the shared number and two pairs, all different. The cards are
 * exactly the numbers, so the shared circle has to be found.
 */
function twoLines(): number[] {
  for (;;) {
    const m = int(1, 6), rest = 10 - m;
    const pairs: [number, number][] = [];
    for (let a = 1; a < rest - a; a++) if (a !== m && rest - a !== m) pairs.push([a, rest - a]);
    if (pairs.length < 2) continue;
    const [p, q] = shuffle(pairs);
    return [m, ...shuffle(p), ...shuffle(q)];
  }
}

/** The magic triangle where every side makes ten: corners 1, 3, 5 and the middles 6, 2, 4; turned or flipped at random. */
function triangle(): number[] {
  const corners = shuffle([1, 3, 5]);
  const [c0, c1, c2] = corners;
  return [c0, c1, c2, 10 - c0 - c1, 10 - c0 - c2, 10 - c1 - c2];
}

/**
 * The puzzles, from nearly finished to wide open:
 *   'row1'    a row of three, one circle open, three cards to choose from
 *   'row2'    a row of three, two open (one given)
 *   'v-ends'  two lines sharing a corner, the corner given, one open circle on each line
 *   'v-mid'   the same, only the shared corner open: one card has to suit both lines
 *   'x'       two lines crossing, every circle open, the cards exactly the numbers
 *   'v'       two lines sharing a corner, every circle open
 *   'tri-c'   a triangle, the corners given
 *   'tri-1'   a triangle, one corner given
 *   'tri'     a triangle, every circle open: the cards 1 to 6
 */
export type LinesKind = 'row1' | 'row2' | 'v-ends' | 'v-mid' | 'x' | 'v' | 'tri-c' | 'tri-1' | 'tri';

export function makeLines(kind: LinesKind): LinesPuzzle {
  if (kind === 'row1' || kind === 'row2') {
    const sol = rowNumbers();
    const open = kind === 'row1' ? [pick([0, 1, 2])] : shuffle([0, 1, 2]).slice(0, 2);
    // the other cards are numbers that aren't in the row, so only one choice makes ten
    const need = open.map((k) => sol[k]);
    return { shape: SHAPES.row, solution: sol, given: sol.map((_, k) => !open.includes(k)), cards: shuffle([...need, ...others(sol, 3 - need.length)]) };
  }
  if (kind === 'tri-c' || kind === 'tri-1' || kind === 'tri') {
    const sol = triangle();
    const given = sol.map((_, k) => (kind === 'tri-c' ? k < 3 : kind === 'tri-1' ? k === 0 : false));
    return { shape: SHAPES.tri, solution: sol, given, cards: shuffle(sol.filter((_, k) => !given[k])) };
  }
  // both shapes list the shared circle first, then each line's other two (v: [0,1,2] [0,3,4]; x: [1,0,2] [3,0,4])
  const shape = kind === 'x' ? SHAPES.x : SHAPES.v;
  const sol = twoLines();
  if (kind === 'v-ends' || kind === 'v-mid') {
    // v-ends: the corner and the far end of each line are given; v-mid: only the corner is open
    const given = kind === 'v-ends' ? [true, false, true, false, true] : [false, true, true, true, true];
    const need = sol.filter((_, k) => !given[k]);
    const cards = shuffle([...need, ...others(sol, 3 - need.length)]);
    return { shape, solution: sol, given, cards };
  }
  return { shape, solution: sol, given: sol.map(() => false), cards: shuffle(sol) };
}

/** A small X of circles, for the dock. */
export const TenLinesIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M6 24 H42 M24 6 V42" stroke="#C9C5DD" strokeWidth="3" />
    {[[24, 24], [8, 24], [40, 24], [24, 8], [24, 40]].map(([x, y], k) => (
      <circle key={k} cx={x} cy={y} r="6.5" fill={k === 0 ? '#FFF6DA' : '#fff'} stroke={k === 0 ? '#FFC531' : '#8F8AB5'} strokeWidth="2.5" />
    ))}
  </svg>
);
