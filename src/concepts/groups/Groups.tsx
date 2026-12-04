import { useEffect, useRef, type ReactNode } from 'react';
import { useDrag } from '../../kid/drag';
import { Eq, Op, Side } from '../../practice/Equation';
import { int, shuffle } from '../../practice/random';
import { UNIT_BLOCK } from '../part-whole/Towers';

/*
 * Pictures and inputs for "Equal groups and arrays" (P1.6). Every block is the same plain unit block ("Same look, same
 * thing" in docs/design-decisions.md): what matters is how many, and how they're grouped.
 *
 *   GroupsPicture   plates, each with the same number of blocks (rows of five, like a ten frame)
 *   PlatesInput     drag blocks from a pile onto plates: put the same number on every plate (make), or share all of
 *                   them out equally (share); in the next task, say how many in all or on each plate
 *   ArrayPicture    rows and columns of blocks
 *   TurnArray       drag the array's corner to turn it a quarter turn: 3 rows of 4 become 4 rows of 3
 *   RectanglesInput cut a grid into rectangles by dragging across its squares; each holds one number, its size
 */

type Verdict = 'right' | 'wrong' | null | undefined;
const U = 30; // a block
const block = (x: number, y: number, key: string | number, extra?: { o?: number; cls?: string }) => (
  <rect key={key} className={extra?.cls} x={x + 1.5} y={y + 1.5} width={U - 3} height={U - 3} rx={5} fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} strokeWidth={2.5} opacity={extra?.o ?? 1} />
);

/* ---------- plates ---------- */

const PLATE_W = 5 * U + 24;
const plateBlocks = (k: number) => Array.from({ length: k }, (_, i) => ({ x: 12 + (i % 5) * U, y: -U - 6 - Math.floor(i / 5) * U }));

function Plate({ x, y, w = PLATE_W }: { x: number; y: number; w?: number }) {
  return <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={14} className="gp-plate" />;
}

/** `plates` plates with `each` blocks on each. */
export function GroupsPicture({ plates, each }: { plates: number; each: number }) {
  // a plate is as wide as its row of blocks (up to five), so plates of two aren't lost on plates made for five
  const pw = Math.min(each, 5) * U + 24, gap = 26, W = plates * pw + (plates - 1) * gap, rows = Math.ceil(each / 5), H = rows * U + 40;
  return (
    <svg className="gp" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${plates} plates with ${each} blocks on each`}>
      {Array.from({ length: plates }, (_, p) => {
        const x = p * (pw + gap), y = H - 16;
        return <g key={p}><Plate x={x} y={y} w={pw} />{plateBlocks(each).map((b, k) => block(x + b.x, y + b.y, k))}</g>;
      })}
    </svg>
  );
}

/** What the child has done with the blocks (the plate each one is on, -1 for the pile) and the number they say. */
export interface PlatesAnswer { at: number[]; typed: string }

/** The answer blank in a sentence: a small field that takes the focus when it's needed. */
function Blank({ value, onChange, open, disabled, onSubmit, verdict, finished }: { value: string; onChange: (t: string) => void; open: boolean; disabled: boolean; onSubmit?: () => void; verdict?: Verdict; finished: boolean }) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open && !disabled && !verdict) { field.current?.focus({ preventScroll: true }); field.current?.select(); } }, [open, disabled, verdict]);
  return (
    <input ref={field} className={`rg-field${verdict ? ` ${verdict}` : ''}${finished ? ' right' : ''}`} type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={2} placeholder="?"
      aria-label="The missing number" value={value} disabled={disabled || !open} tabIndex={open ? 0 : -1}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 2))}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }} />
  );
}

/**
 * Plates and a pile of blocks. `mode: 'make'`: put `each` blocks on every plate ("3 plates of 4 = ?"); `mode: 'share'`:
 * share every block out so each plate has the same ("12 : 3 = ?"). A block is dragged one at a time; dropped on a
 * plate it lands there, dropped anywhere else it goes back to the pile. `ask`: the blocks stay as they are and the
 * child types the number in the sentence.
 */
export function PlatesInput({ plates, total, mode, ask, value, onChange, disabled, onSubmit, verdict }: {
  plates: number; total: number; mode: 'make' | 'share'; ask: boolean; value: PlatesAnswer; onChange: (v: PlatesAnswer) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const gap = 26, W = Math.max(plates * PLATE_W + (plates - 1) * gap, 10 * U + 20);
  const plateY = 4 * U + 30; // up to 20 on a plate (four rows of five)
  const pileY = plateY + 40, H = pileY + Math.ceil(total / 10) * U + 10;
  const plateX = (p: number) => W / 2 - (plates * PLATE_W + (plates - 1) * gap) / 2 + p * (PLATE_W + gap);
  // where each block stands: its place on its plate (in the order it arrived), or its place in the pile
  const onPlate = Array.from({ length: plates }, (_, p) => value.at.map((a, i) => (a === p ? i : -1)).filter((i) => i >= 0));
  const pile = value.at.map((a, i) => (a < 0 ? i : -1)).filter((i) => i >= 0);
  const pos = (i: number) => {
    const p = value.at[i];
    if (p >= 0) { const k = onPlate[p].indexOf(i); const b = plateBlocks(k + 1)[k]; return { x: plateX(p) + b.x, y: plateY + b.y }; }
    const k = pile.indexOf(i);
    return { x: W / 2 - 5 * U + (k % 10) * U, y: pileY + Math.floor(k / 10) * U };
  };
  const { start, offset } = useDrag((ids, at) => {
    const i = ids[0];
    const p = Array.from({ length: plates }, (_, q) => q).find((q) => at.x >= plateX(q) - 6 && at.x <= plateX(q) + PLATE_W + 6 && at.y <= plateY + 20 && at.y >= plateY - 4 * U - 20);
    const next = [...value.at];
    next[i] = p === undefined || (mode === 'make' && p !== value.at[i] && onPlate[p].length >= 20) ? -1 : p;
    if (next[i] !== value.at[i]) onChange({ at: next, typed: '' });
  });
  const answer = mode === 'make' ? total : total / plates;
  const finished = disabled && ask && value.typed === String(answer);
  return (
    <div className={`tw gp-in${verdict ? ` ${verdict}` : ''}`}>
      <svg className="tw-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${plates} plates and ${total} blocks`}>
        {Array.from({ length: plates }, (_, p) => (
          <Plate key={p} x={plateX(p)} y={plateY} />
        ))}
        {value.at.map((_, i) => {
          const p = pos(i), o = offset(i);
          return (
            <g key={i} className={`gp-block${!disabled && !ask ? ' grabbable' : ''}${o.held ? ' held' : ''}`} style={{ transform: `translate(${p.x + o.dx}px, ${p.y + o.dy}px)` }}
              onPointerDown={!disabled && !ask ? (e) => start(e, [i]) : undefined}>
              {block(0, 0, 'b')}
            </g>
          );
        })}
      </svg>
      <p className="tw-sum" aria-live="polite">
        {mode === 'make'
          ? <><Side><b>{plates}</b> <Op>·</Op> <b>{total / plates}</b></Side>{ask && <><Eq /> <Blank value={value.typed} onChange={(t) => onChange({ ...value, typed: t })} open={ask} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} /></>}</>
          : <><Side><b>{total}</b> <Op>:</Op> <b>{plates}</b></Side>{ask && <><Eq /> <Blank value={value.typed} onChange={(t) => onChange({ ...value, typed: t })} open={ask} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} /></>}</>}
      </p>
    </div>
  );
}

/** Blocks shared out as evenly as they go, plate by plate (for "Show me" and the ask task). */
export const sharedOut = (total: number, plates: number) => Array.from({ length: total }, (_, i) => i % plates);
/** `each` blocks on each plate, the rest in the pile. */
export const madeUp = (total: number, plates: number, each: number) => Array.from({ length: total }, (_, i) => (i < plates * each ? i % plates : -1));

/* ---------- arrays ---------- */

/** `rows` rows of `cols` blocks. */
export function ArrayPicture({ rows, cols, unit = U }: { rows: number; cols: number; unit?: number }) {
  return (
    <svg className="gp" width={cols * unit} height={rows * unit} viewBox={`0 0 ${cols * U} ${rows * U}`} role="img" aria-label={`${rows} rows of ${cols}`}>
      {Array.from({ length: rows * cols }, (_, k) => block((k % cols) * U, Math.floor(k / cols) * U, k))}
    </svg>
  );
}

/** Whether the array has been turned, and the number the child says. */
export interface TurnAnswer { turned: boolean; typed: string }

/**
 * An array that turns: drag its corner handle (a round knob at the bottom right) round, and it turns a quarter turn:
 * 3 rows of 4 become 4 rows of 3. Dragging it again turns it back. `ask`: it stays as it is, and the child says how
 * many blocks there are now.
 */
export function TurnArray({ rows, cols, ask, value, onChange, disabled, onSubmit, verdict }: {
  rows: number; cols: number; ask: boolean; value: TurnAnswer; onChange: (v: TurnAnswer) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const S = Math.max(rows, cols) * U + 60;
  const { start, offset } = useDrag((_ids, _at, moved) => { if (Math.hypot(moved.dx, moved.dy) > U * 1.2) onChange({ turned: !value.turned, typed: '' }); });
  const o = offset(1);
  const r = value.turned ? cols : rows, c = value.turned ? rows : cols;
  const finished = disabled && ask && value.typed === String(rows * cols);
  return (
    <div className={`tw gp-in${verdict ? ` ${verdict}` : ''}`}>
      <svg className="tw-pic" width={S} height={S} viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`${r} rows of ${c}`}>
        <g className="gp-turn" style={{ transform: `rotate(${value.turned ? 90 : 0}deg)`, transformOrigin: `${S / 2}px ${S / 2}px` }}>
          <g transform={`translate(${S / 2 - (cols * U) / 2}, ${S / 2 - (rows * U) / 2})`}>
            {Array.from({ length: rows * cols }, (_, k) => block((k % cols) * U, Math.floor(k / cols) * U, k))}
          </g>
        </g>
        {!ask && !disabled && (
          <g className={`gp-knob grabbable${o.held ? ' held' : ''}`} style={{ transform: `translate(${o.dx}px, ${o.dy}px)` }} onPointerDown={(e) => start(e, [1])}>
            <circle cx={S / 2 + (c * U) / 2 + 12} cy={S / 2 + (r * U) / 2 + 12} r={14} />
            <path d={`M${S / 2 + (c * U) / 2 + 5} ${S / 2 + (r * U) / 2 + 8} a8 8 0 1 0 8 -6`} className="gp-knob-arrow" />
          </g>
        )}
      </svg>
      <p className="tw-sum" aria-live="polite">
        <Side><b>{r}</b> <Op>·</Op> <b>{c}</b></Side>
        {ask && <><Eq /> <Blank value={value.typed} onChange={(t) => onChange({ ...value, typed: t })} open={ask} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} /></>}
      </p>
    </div>
  );
}

/* ---------- cut into rectangles ---------- */

export interface Rect { x: number; y: number; w: number; h: number }
export interface RectPuzzle { w: number; h: number; numbers: { x: number; y: number; n: number }[]; solution: Rect[]; given: Rect[] }

const inside = (r: Rect, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Every way to cover the grid: for each number, the rectangles of its size that hold it and no other number. Counts up to `limit`. */
function countSolutions(p: Omit<RectPuzzle, 'solution' | 'given'>, given: Rect[], limit = 2): number {
  const options = p.numbers.map((num) => {
    const out: Rect[] = [];
    for (let w = 1; w <= num.n; w++) {
      if (num.n % w) continue;
      const h = num.n / w;
      for (let x = num.x - w + 1; x <= num.x; x++) for (let y = num.y - h + 1; y <= num.y; y++) {
        if (x < 0 || y < 0 || x + w > p.w || y + h > p.h) continue;
        const r = { x, y, w, h };
        if (p.numbers.some((o) => o !== num && inside(r, o.x, o.y))) continue;
        out.push(r);
      }
    }
    return out;
  });
  let count = 0;
  const chosen: Rect[] = [...given];
  const pending = p.numbers.map((num, i) => ({ num, i })).filter(({ num }) => !given.some((g) => inside(g, num.x, num.y)));
  const go = (k: number) => {
    if (count >= limit) return;
    if (k === pending.length) { count++; return; }
    for (const r of options[pending[k].i]) {
      if (chosen.some((c) => overlap(c, r))) continue;
      chosen.push(r); go(k + 1); chosen.pop();
    }
  };
  go(0);
  return count;
}

/** A grid cut into rectangles of 2 to `max` squares, with one number in each; only puzzles with exactly one answer. */
export function makeRectangles(w: number, h: number, givenCount: number, max = 6): RectPuzzle {
  for (;;) {
    // cut the grid at random: take the first empty square, grow a rectangle from it
    const taken: boolean[][] = Array.from({ length: h }, () => Array(w).fill(false));
    const rects: Rect[] = [];
    let ok = true;
    for (let y = 0; y < h && ok; y++) for (let x = 0; x < w && ok; x++) {
      if (taken[y][x]) continue;
      const shapes = shuffle(Array.from({ length: max * max }, (_, k) => ({ rw: (k % max) + 1, rh: Math.floor(k / max) + 1 })))
        .filter(({ rw, rh }) => rw * rh >= 2 && rw * rh <= max && x + rw <= w && y + rh <= h)
        .filter(({ rw, rh }) => { for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) if (taken[yy][xx]) return false; return true; });
      if (!shapes.length) { ok = false; break; }
      const { rw, rh } = shapes[0];
      for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) taken[yy][xx] = true;
      rects.push({ x, y, w: rw, h: rh });
    }
    if (!ok || rects.length < 3) continue;
    const numbers = rects.map((r) => ({ x: r.x + int(0, r.w - 1), y: r.y + int(0, r.h - 1), n: r.w * r.h }));
    const given = shuffle(rects).slice(0, Math.min(givenCount, rects.length - 1));
    if (countSolutions({ w, h, numbers }, given) !== 1) continue;
    return { w, h, numbers, solution: rects, given };
  }
}

/** Whether rectangles cut the grid as the numbers ask: every square covered once, each rectangle one number, its size. */
export function rectanglesRight(p: RectPuzzle, drawn: Rect[]) {
  const all = [...p.given, ...drawn];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) if (all.filter((r) => inside(r, x, y)).length !== 1) return false;
  return all.every((r) => { const ns = p.numbers.filter((n) => inside(r, n.x, n.y)); return ns.length === 1 && ns[0].n === r.w * r.h; });
}

const C = 64; // a square of the grid

/**
 * The grid: drag from one square to another to draw a rectangle between them (a new rectangle replaces any it
 * overlaps). Given rectangles (starters) are drawn already and stay.
 */
export function RectanglesInput({ puzzle, value, onChange, disabled, verdict }: { puzzle: RectPuzzle; value: Rect[]; onChange: (v: Rect[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) {
  const W = puzzle.w * C, H = puzzle.h * C;
  const svg = useRef<SVGSVGElement>(null);
  const drawing = useRef<{ x: number; y: number } | null>(null);
  const preview = useRef<SVGRectElement>(null);
  const cellAt = (e: React.PointerEvent | PointerEvent) => {
    const m = svg.current?.getScreenCTM()?.inverse();
    if (!m) return null;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return { x: Math.max(0, Math.min(puzzle.w - 1, Math.floor(pt.x / C))), y: Math.max(0, Math.min(puzzle.h - 1, Math.floor(pt.y / C))) };
  };
  const rectOf = (a: { x: number; y: number }, b: { x: number; y: number }): Rect => ({ x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1 });
  const showPreview = (r: Rect | null) => {
    const el = preview.current;
    if (!el) return;
    if (!r) { el.setAttribute('opacity', '0'); return; }
    el.setAttribute('x', String(r.x * C + 4)); el.setAttribute('y', String(r.y * C + 4)); el.setAttribute('width', String(r.w * C - 8)); el.setAttribute('height', String(r.h * C - 8)); el.setAttribute('opacity', '1');
  };
  const down = (e: React.PointerEvent<SVGSVGElement>) => {
    if (disabled) return;
    const c = cellAt(e);
    if (!c || puzzle.given.some((g) => inside(g, c.x, c.y))) return;
    e.preventDefault();
    drawing.current = c;
    showPreview(rectOf(c, c));
    const move = (ev: PointerEvent) => { const d = cellAt(ev); if (d && drawing.current) showPreview(rectOf(drawing.current, d)); };
    const up = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
      const d = cellAt(ev), a = drawing.current;
      drawing.current = null; showPreview(null);
      if (!a || !d) return;
      const r = rectOf(a, d);
      if (puzzle.given.some((g) => overlap(g, r))) return;
      onChange([...value.filter((x) => !overlap(x, r)), r]);
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
  const hue = (k: number) => ['#FFE3C8', '#D9F3FF', '#DDF7E6', '#E8E3FF', '#FFE1E6', '#FFF4C2', '#E0F2F1'][k % 7];
  return (
    <div className={`rc${verdict ? ` ${verdict}` : ''}`}>
      <svg ref={svg} className="rc-grid" width={W + 8} height={H + 8} viewBox={`-4 -4 ${W + 8} ${H + 8}`} role="img" aria-label="A grid to cut into rectangles" onPointerDown={down}>
        {Array.from({ length: puzzle.w * puzzle.h }, (_, k) => <rect key={k} className="rc-cell" x={(k % puzzle.w) * C} y={Math.floor(k / puzzle.w) * C} width={C} height={C} />)}
        {[...puzzle.given.map((r) => ({ r, given: true })), ...value.map((r) => ({ r, given: false }))].map(({ r, given }, k) => (
          <rect key={`${given ? 'g' : 'd'}${k}`} className={`rc-rect${given ? ' given' : ''}`} x={r.x * C + 4} y={r.y * C + 4} width={r.w * C - 8} height={r.h * C - 8} rx={12} style={{ fill: hue(k) }} />
        ))}
        <rect ref={preview} className="rc-preview" rx={12} opacity={0} />
        {puzzle.numbers.map((n, k) => <text key={k} className="rc-num" x={n.x * C + C / 2} y={n.y * C + C / 2 + 12} textAnchor="middle">{n.n}</text>)}
      </svg>
    </div>
  );
}

/** A small grid cut into rectangles, for the dock. */
export const RectIcon = ({ size = 34 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
    <rect x="2" y="2" width="22" height="14" rx="3" fill="#FFE3C8" stroke="#F68D39" strokeWidth="2" />
    <rect x="26" y="2" width="12" height="36" rx="3" fill="#D9F3FF" stroke="#00BBD0" strokeWidth="2" />
    <rect x="2" y="18" width="22" height="20" rx="3" fill="#DDF7E6" stroke="#42B649" strokeWidth="2" />
    <text x="13" y="13" textAnchor="middle" fontSize="9" fontWeight="700" fill="#2B2A4C">4</text>
  </svg>
);

/** Plates of blocks, small, for the dock. */
export const PlatesIcon = ({ size = 54, each = 3 }: { size?: number; each?: number }): ReactNode => (
  <svg className="icon" width={size} height={size * 0.6} viewBox="0 0 60 36" aria-hidden="true">
    {[0, 1, 2].map((p) => (
      <g key={p}>
        <ellipse cx={10 + p * 20} cy={30} rx={9} ry={3} fill="#E8E4F7" stroke="#B9B5D2" />
        {Array.from({ length: each }, (_, k) => <rect key={k} x={5 + p * 20 + (k % 2) * 5} y={22 - Math.floor(k / 2) * 5} width="4.5" height="4.5" rx="1" fill={UNIT_BLOCK.fill} />)}
      </g>
    ))}
  </svg>
);
