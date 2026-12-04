import { useRef, type ReactNode } from 'react';
import { useDrag } from '../../kid/drag';
import { int, pick } from '../../practice/random';
import { UNIT_BLOCK } from '../part-whole/Towers';

/*
 * Pictures and inputs for "Length in centimetres" (P1.8). A ruler is a number line made of 1-cm cubes (Number line,
 * P1.2): every centimetre is one space between two marks. Lengths are written with a space: 12 cm.
 *
 *   Ruler, Thing, MeasurePicture   a ruler, things to measure (pencil, crayon, ribbon, straw, nail), both together
 *   LineUpInput                    drag a thing along the ruler until it starts at zero
 *   DrawLineInput                  drag the end of a line along the ruler to make it a length
 *   PathsPicture                   paths on dot grids, 1 cm a step (Wiggly lines)
 *   MazeInput                      drag along a maze's paths from start to end (Measure maze)
 *
 * "Same look, same thing": things differ by shape; the paths of a puzzle differ by colour and by the mark at their
 * ends (circle, square, triangle); every 1-cm cube is a plain unit block.
 */

type Verdict = 'right' | 'wrong' | null | undefined;
export const CM = 40; // one centimetre in the pictures' units

export type ThingKind = 'pencil' | 'crayon' | 'ribbon' | 'straw' | 'nail';
export const THINGS: ThingKind[] = ['pencil', 'crayon', 'ribbon', 'straw', 'nail'];

/** A thing to measure, from x = 0 to x = len centimetres, centred on y = 0. */
export function Thing({ kind, len }: { kind: ThingKind; len: number }): ReactNode {
  const L = len * CM;
  switch (kind) {
    case 'pencil': return (
      <g className="ln-thing">
        <rect x={0} y={-14} width={14} height={28} rx={4} fill="#F48FB1" stroke="#B5507A" strokeWidth={2.5} />
        <rect x={14} y={-14} width={L - 44} height={28} fill="#FFC53D" stroke="#B88A00" strokeWidth={2.5} />
        <path d={`M${L - 30} -14 L${L} 0 L${L - 30} 14 Z`} fill="#F1D5B0" stroke="#B88A00" strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M${L - 9} -4.2 L${L} 0 L${L - 9} 4.2 Z`} fill="#2B2A4C" />
      </g>
    );
    case 'crayon': return (
      <g className="ln-thing">
        <rect x={0} y={-15} width={L - 22} height={30} rx={6} fill="#3E63DD" stroke="#2A44A0" strokeWidth={2.5} />
        <rect x={L * 0.2} y={-15} width={L * 0.4} height={30} fill="#D9E2FF" stroke="#2A44A0" strokeWidth={2.5} />
        <path d={`M${L - 22} -11 L${L} -4 L${L} 4 L${L - 22} 11 Z`} fill="#3E63DD" stroke="#2A44A0" strokeWidth={2.5} strokeLinejoin="round" />
      </g>
    );
    case 'ribbon': return <path className="ln-thing" d={`M0 -11 H${L} L${L - 9} 0 L${L} 11 H0 L9 0 Z`} fill="#E5484D" stroke="#A52D31" strokeWidth={2.5} strokeLinejoin="round" />;
    case 'straw': return (
      <g className="ln-thing">
        <rect x={0} y={-8} width={L} height={16} rx={4} fill="#fff" stroke="#30A46C" strokeWidth={2.5} />
        {Array.from({ length: Math.floor(L / 18) }, (_, k) => <path key={k} d={`M${k * 18 + 6} -8 l8 16`} stroke="#30A46C" strokeWidth={5} />)}
      </g>
    );
    case 'nail': return (
      <g className="ln-thing">
        <rect x={0} y={-15} width={7} height={30} rx={2} fill="#8B8D98" />
        <rect x={7} y={-4} width={L - 21} height={8} fill="#B9BBC6" stroke="#8B8D98" strokeWidth={1.5} />
        <path d={`M${L - 14} -4 L${L} 0 L${L - 14} 4 Z`} fill="#8B8D98" />
      </g>
    );
  }
}

/** A ruler from `from` to `to` cm, its zero (or first mark) at x0. Numbers under every `every` cm. */
export function Ruler({ from = 0, to, every = 1, x0 = 0, y = 0, broken = false }: { from?: number; to: number; every?: number; x0?: number; y?: number; broken?: boolean }) {
  const W = (to - from) * CM;
  const left = `M${x0 - 6} 0 l8 12 l-8 12 l8 12 l-8 12 l8 14`;
  return (
    <g className="ln-ruler" transform={`translate(0 ${y})`}>
      <rect x={x0 - (broken ? 6 : 18)} y={0} width={W + (broken ? 24 : 36)} height={62} rx={broken ? 2 : 8} />
      {broken && <path className="ln-break" d={left} />}
      {Array.from({ length: (to - from) * 2 + 1 }, (_, k) => {
        const x = x0 + (k * CM) / 2, whole = k % 2 === 0;
        return <line key={k} x1={x} y1={0} x2={x} y2={whole ? 22 : 12} className="ln-tick" />;
      })}
      {Array.from({ length: to - from + 1 }, (_, k) => from + k).filter((v) => v % every === 0).map((v) => (
        <text key={v} x={x0 + (v - from) * CM} y={48} textAnchor="middle" className="ln-num">{v}</text>
      ))}
    </g>
  );
}

const PAD = 26;
/**
 * A thing above a ruler (or above a row of 1-cm cubes), starting at `start`. `to` is where the ruler ends.
 */
export function MeasurePicture({ kind, len, start = 0, from = 0, to, every = 1, cubes = false, ruler = true, broken = false }: {
  kind: ThingKind; len: number; start?: number; from?: number; to: number; every?: number; cubes?: boolean; ruler?: boolean; broken?: boolean;
}) {
  const W = (to - from) * CM + PAD * 2, x = (v: number) => PAD + (v - from) * CM;
  const H = cubes ? 40 + CM + 10 : ruler ? 40 + 70 : 50;
  return (
    <svg className="ln" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Something ${len} centimetres long`}>
      <g transform={`translate(${x(start)} 22)`}><Thing kind={kind} len={len} /></g>
      {cubes && Array.from({ length: len }, (_, k) => <rect key={k} x={x(start) + k * CM + 1.5} y={44} width={CM - 3} height={CM - 3} rx={5} fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} strokeWidth={2.5} />)}
      {ruler && !cubes && <Ruler from={from} to={to} every={every} x0={PAD} y={44} broken={broken} />}
    </svg>
  );
}

/** One thing next to a single 1-cm cube, no ruler: for guessing a length. */
export function GuessPicture({ kind, len }: { kind: ThingKind; len: number }) {
  const W = len * CM + 2 * PAD, H = 110;
  return (
    <svg className="ln" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Something to measure, and a 1-centimetre cube">
      <g transform={`translate(${PAD} 26)`}><Thing kind={kind} len={len} /></g>
      <rect x={PAD + 1.5} y={62} width={CM - 3} height={CM - 3} rx={5} fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} strokeWidth={2.5} />
    </svg>
  );
}

/** Two things, one above the other, both from zero, over one ruler: for "how much longer?". */
export function TwoThings({ a, b, to }: { a: { kind: ThingKind; len: number }; b: { kind: ThingKind; len: number }; to: number }) {
  const W = to * CM + PAD * 2, H = 50 + 46 + 70;
  return (
    <svg className="ln" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Two things, ${a.len} and ${b.len} centimetres long`}>
      <g transform={`translate(${PAD} 22)`}><Thing kind={a.kind} len={a.len} /></g>
      <g transform={`translate(${PAD} 68)`}><Thing kind={b.kind} len={b.len} /></g>
      <line x1={PAD} y1={2} x2={PAD} y2={92} className="ln-zero" />
      <Ruler to={to} x0={PAD} y={92} />
    </svg>
  );
}

/** Ribbon pieces laid end to end (gap between them if `cut`), over a ruler. */
export function RibbonsPicture({ parts, to, cut = false }: { parts: number[]; to: number; cut?: boolean }) {
  const W = to * CM + PAD * 2 + (cut ? 30 : 0), H = 40 + 70;
  let at = PAD;
  return (
    <svg className="ln" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Ribbons of ${parts.join(' and ')} centimetres`}>
      {parts.map((p, k) => { const x = at; at += p * CM + (cut ? 30 : 0); return <g key={k} transform={`translate(${x} 22)`}><Thing kind="ribbon" len={p} /></g>; })}
      {!cut && <Ruler to={to} x0={PAD} y={44} />}
    </svg>
  );
}

/* ---------- line up at zero ---------- */

/** A thing above a ruler that can be dragged along it; it snaps to whole centimetres. `value` is where it starts. */
export function LineUpInput({ kind, len, to, value, onChange, disabled, verdict }: {
  kind: ThingKind; len: number; to: number; value: number; onChange: (v: number) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const W = to * CM + PAD * 2, H = 40 + 70;
  const { start, offset } = useDrag((_ids, _at, moved) => {
    const s = Math.max(0, Math.min(to - len, Math.round(value + moved.dx / CM)));
    if (s !== value) onChange(s);
  });
  const o = offset(0);
  return (
    <div className={`tw ln-in${verdict ? ` ${verdict}` : ''}`}>
      <svg className="tw-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Something to line up with the ruler">
        <Ruler to={to} x0={PAD} y={44} />
        <g className={`ln-piece${disabled ? '' : ' grabbable'}${o.held ? ' held' : ''}`} style={{ transform: `translate(${PAD + value * CM + o.dx}px, ${22 + o.dy}px)` }}
          onPointerDown={disabled ? undefined : (e) => start(e, [0])}>
          <rect x={-6} y={-22} width={len * CM + 12} height={44} fill="transparent" />
          <Thing kind={kind} len={len} />
        </g>
      </svg>
    </div>
  );
}

/* ---------- draw a line ---------- */

/** A line from zero along a ruler; drag the knob at its end. `value` is the line's length in cm. */
export function DrawLineInput({ to, value, onChange, disabled, verdict }: { to: number; value: number; onChange: (v: number) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) {
  const W = to * CM + PAD * 2, H = 40 + 70;
  const { start, offset } = useDrag((_ids, _at, moved) => {
    const v = Math.max(0, Math.min(to, Math.round(value + moved.dx / CM)));
    if (v !== value) onChange(v);
  });
  const o = offset(0);
  const end = Math.max(PAD, Math.min(PAD + to * CM, PAD + value * CM + o.dx));
  return (
    <div className={`tw ln-in${verdict ? ` ${verdict}` : ''}`}>
      <svg className="tw-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A line to draw along the ruler">
        <Ruler to={to} x0={PAD} y={44} />
        <line x1={PAD} y1={22} x2={end} y2={22} className={`ln-line${o.held ? ' held' : ''}`} />
        <circle cx={PAD} cy={22} r={6} className="ln-line-start" />
        <g className={`ln-knob${disabled ? '' : ' grabbable'}${o.held ? ' held' : ''}`} style={{ transform: `translate(${end}px, 22px)` }} onPointerDown={disabled ? undefined : (e) => start(e, [0])}>
          <circle r={16} />
        </g>
      </svg>
    </div>
  );
}

/* ---------- wiggly lines ---------- */

export type Pt = [number, number];
export const MARKS = ['circle', 'square', 'triangle'] as const;
export const PATH_COLOURS = ['#E5484D', '#3E63DD', '#30A46C'];
const G = 40; // one centimetre on the dot grid

/** A random path of `n` 1-cm steps on a `cols` × `rows` dot grid that never crosses itself; `turny` makes it turn more. */
export function randomPath(n: number, cols: number, rows: number, turny: number): Pt[] | null {
  for (let tries = 0; tries < 200; tries++) {
    const p: Pt[] = [[int(0, cols - 1), int(0, rows - 1)]];
    let dir = int(0, 3);
    const DIRS: Pt[] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    while (p.length <= n) {
      const [x, y] = p[p.length - 1];
      const options = [0, 1, 2, 3].filter((d) => {
        const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
        return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !p.some(([a, b]) => a === nx && b === ny);
      });
      if (!options.length) break;
      const d = options.includes(dir) && Math.random() > turny ? dir : pick(options);
      dir = d;
      p.push([x + DIRS[d][0], y + DIRS[d][1]]);
    }
    if (p.length === n + 1) return p;
  }
  return null;
}
/** How far apart a path's ends look (straight across), so a puzzle can pick a long path that looks short. */
export const span = (p: Pt[]) => Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]);

function Mark({ kind, x, y, fill }: { kind: (typeof MARKS)[number]; x: number; y: number; fill: string }) {
  if (kind === 'circle') return <circle cx={x} cy={y} r={8} fill={fill} />;
  if (kind === 'square') return <rect x={x - 7.5} y={y - 7.5} width={15} height={15} fill={fill} />;
  return <path d={`M${x} ${y - 9} L${x + 9} ${y + 7} L${x - 9} ${y + 7} Z`} fill={fill} />;
}

/** Paths, each on its own dot grid side by side, each with its colour and the mark at both ends. */
export function PathsPicture({ paths, cols, rows }: { paths: Pt[][]; cols: number; rows: number }) {
  const pw = (cols - 1) * G + 30, ph = (rows - 1) * G + 30, gap = 34;
  const W = paths.length * pw + (paths.length - 1) * gap;
  return (
    <svg className="ln" width={W} height={ph} viewBox={`0 0 ${W} ${ph}`} role="img" aria-label="Paths on dot grids">
      {paths.map((p, k) => (
        <g key={k} transform={`translate(${k * (pw + gap) + 15} 15)`}>
          <rect x={-15} y={-15} width={pw} height={ph} rx={14} className="ln-panel" />
          {Array.from({ length: cols * rows }, (_, d) => <circle key={d} cx={(d % cols) * G} cy={Math.floor(d / cols) * G} r={2.6} className="ln-dot" />)}
          <polyline points={p.map(([x, y]) => `${x * G},${y * G}`).join(' ')} fill="none" stroke={PATH_COLOURS[k]} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
          <Mark kind={MARKS[k]} x={p[0][0] * G} y={p[0][1] * G} fill={PATH_COLOURS[k]} />
          <Mark kind={MARKS[k]} x={p[p.length - 1][0] * G} y={p[p.length - 1][1] * G} fill={PATH_COLOURS[k]} />
        </g>
      ))}
    </svg>
  );
}

/** A choice button's picture for path k: its mark in its colour. */
export const PathOption = ({ k }: { k: number }) => (
  <span className="ln-opt"><svg width="34" height="34" viewBox="-17 -17 34 34" aria-hidden="true"><Mark kind={MARKS[k]} x={0} y={0} fill={PATH_COLOURS[k]} /></svg></span>
);

/* ---------- measure maze ---------- */

export interface Maze { cols: number; rows: number; len: Record<string, number>; target: number; solution: number[]; given: number[] }
const edgeKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
export const pathLength = (m: Maze, path: number[]) => path.slice(1).reduce((s, n, i) => s + (m.len[edgeKey(path[i], n)] ?? 0), 0);

function neighbours(cols: number, rows: number, n: number) {
  const x = n % cols, y = Math.floor(n / cols), out: number[] = [];
  if (x > 0) out.push(n - 1);
  if (x < cols - 1) out.push(n + 1);
  if (y > 0) out.push(n - cols);
  if (y < rows - 1) out.push(n + cols);
  return out;
}
function allPaths(cols: number, rows: number): number[][] {
  const end = cols * rows - 1, out: number[][] = [];
  const go = (p: number[]) => {
    const n = p[p.length - 1];
    if (n === end) { out.push([...p]); return; }
    for (const m of neighbours(cols, rows, n)) if (!p.includes(m)) { p.push(m); go(p); p.pop(); }
  };
  go([0]);
  return out;
}

/** A maze from the top left to the bottom right where exactly one path adds up to the target. `keep`: edges of it drawn already. */
export function makeMaze(cols: number, rows: number, max: number, keep = 0): Maze {
  const paths = allPaths(cols, rows);
  for (;;) {
    const len: Record<string, number> = {};
    for (let n = 0; n < cols * rows; n++) for (const m of neighbours(cols, rows, n)) if (m > n) len[edgeKey(n, m)] = int(1, max);
    const solution = pick(paths);
    const m: Maze = { cols, rows, len, target: 0, solution, given: [] };
    m.target = pathLength(m, solution);
    if (m.target > 99) continue;
    if (paths.filter((p) => pathLength(m, p) === m.target).length !== 1) continue;
    m.given = solution.slice(0, Math.max(1, solution.length - keep));
    if (keep === 0) m.given = [0];
    return m;
  }
}

const MG = 130; // maze spacing
/** Drag from the end of the drawn path to a neighbouring dot to go on; drag back onto the dot before to undo a step. */
export function MazeInput({ maze, value, onChange, disabled, verdict }: { maze: Maze; value: number[]; onChange: (v: number[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) {
  const svg = useRef<SVGSVGElement>(null);
  const path = value.length ? value : maze.given;
  const W = (maze.cols - 1) * MG + 80, H = (maze.rows - 1) * MG + 80;
  const at = (n: number) => ({ x: 40 + (n % maze.cols) * MG, y: 40 + Math.floor(n / maze.cols) * MG });
  const end = maze.cols * maze.rows - 1;
  const toSvg = (e: { clientX: number; clientY: number }) => {
    const m = svg.current?.getScreenCTM()?.inverse();
    return m ? new DOMPoint(e.clientX, e.clientY).matrixTransform(m) : null;
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled) return;
    const p0 = toSvg(e);
    if (!p0) return;
    e.preventDefault();
    let cur = [...path];
    const move = (ev: PointerEvent) => {
      const p = toSvg(ev);
      if (!p) return;
      const last = cur[cur.length - 1];
      for (const n of neighbours(maze.cols, maze.rows, last)) {
        const q = at(n);
        if (Math.hypot(q.x - p.x, q.y - p.y) > 34) continue;
        if (cur.length > maze.given.length && n === cur[cur.length - 2]) cur = cur.slice(0, -1); // back a step
        else if (!cur.includes(n) && last !== end) cur = [...cur, n];
        else continue;
        onChange(cur);
        break;
      }
    };
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const edges = Object.entries(maze.len);
  const on = (a: number, b: number) => path.some((n, i) => i > 0 && edgeKey(n, path[i - 1]) === edgeKey(a, b));
  return (
    <div className={`ln-maze${verdict ? ` ${verdict}` : ''}`}>
      <svg ref={svg} className="ln-maze-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A maze of paths with lengths" onPointerDown={down}>
        {edges.map(([k]) => {
          const [a, b] = k.split('-').map(Number), p = at(a), q = at(b);
          return <line key={k} x1={p.x} y1={p.y} x2={q.x} y2={q.y} className={`ln-edge${on(a, b) ? ' on' : ''}`} />;
        })}
        {edges.map(([k, l]) => {
          const [a, b] = k.split('-').map(Number), p = at(a), q = at(b);
          return <g key={`t${k}`} transform={`translate(${(p.x + q.x) / 2} ${(p.y + q.y) / 2})`}><circle r={21} className="ln-edge-tag" /><text y={9} textAnchor="middle" className="ln-edge-num">{l}</text></g>;
        })}
        {Array.from({ length: maze.cols * maze.rows }, (_, n) => { const p = at(n); return <circle key={n} cx={p.x} cy={p.y} r={n === 0 || n === end ? 18 : 9} className={`ln-node${n === 0 ? ' start' : n === end ? ' end' : ''}${path.includes(n) ? ' on' : ''}`} />; })}
      </svg>
    </div>
  );
}

/* ---------- dock icons ---------- */

export const RulerIcon = () => (
  <svg className="icon" width="44" height="22" viewBox="0 0 88 44" aria-hidden="true">
    <rect x={2} y={8} width={84} height={30} rx={5} fill="#FFE08A" stroke="#C9A800" strokeWidth={3} />
    {Array.from({ length: 9 }, (_, k) => <line key={k} x1={8 + k * 9} y1={8} x2={8 + k * 9} y2={k % 2 ? 16 : 22} stroke="#7A5A00" strokeWidth={2} />)}
  </svg>
);
export const ThingIcon = ({ kind }: { kind: ThingKind }) => (
  <svg className="icon" width="46" height="20" viewBox={`-4 -18 ${5 * CM + 8} 36`} aria-hidden="true"><Thing kind={kind} len={5} /></svg>
);
export const MazeIcon = () => (
  <svg className="icon" width="34" height="34" viewBox="0 0 40 40" aria-hidden="true">
    <path d="M6 6 H34 V34 M6 6 V34 H34 M20 6 V34 M6 20 H34" stroke="#C9C5DD" strokeWidth="3" fill="none" />
    <path d="M6 6 H20 V20 H34 V34" stroke="#FFC531" strokeWidth="4" fill="none" strokeLinejoin="round" />
    <circle cx="6" cy="6" r="4" fill="#30A46C" /><circle cx="34" cy="34" r="4" fill="#E5484D" />
  </svg>
);
export const PathsIcon = () => (
  <svg className="icon" width="40" height="30" viewBox="0 0 40 30" aria-hidden="true">
    <path d="M4 6 H16 V18 H8 V26" stroke="#E5484D" strokeWidth="3.5" fill="none" strokeLinejoin="round" />
    <path d="M22 24 H38" stroke="#3E63DD" strokeWidth="3.5" fill="none" />
  </svg>
);

