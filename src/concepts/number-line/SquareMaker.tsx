import { createPortal } from 'react-dom';
import { useEffect, useRef } from 'react';
import { range, useDrag } from '../../kid/drag';

/*
 * Make the hundred square: two interactive pictures for the change the hundred square makes to counting.
 * A child knows numbers as one long row (counting, the number line); the hundred square cuts that row after every
 * ten and stacks the pieces, so one step down is suddenly 10 more. Before any question asks that in numbers, the
 * child makes the square and walks on it (see "Show it before you change it" in docs/design-decisions.md).
 *
 *   TrackCutter  a number track of two or three tens in one long row. Picking up a box picks up the rest of its
 *                row with it; dragging that down makes it a new row under the first (it glides into place when let
 *                go). Dragging the start of a lower row back up joins it to the row above.
 *                Cut after every ten and the columns line up: 34, 44 and 54 stand on top of each other. Then the
 *                child says which number has landed under a yellow box (it shows "?").
 *   SquareWalk   the whole hundred square with a counter. The arrows move it one box at a time; going right past
 *                the end of a row carries on at the start of the next one, as in the track. Under the square, the
 *                number sentence follows the counter: one step down turns "34" into "34 + 10 = 44".
 */

type Verdict = 'right' | 'wrong' | null | undefined;
const C = 44; // one box, in picture units
const ROW_GAP = 10;

/* ---------- cut the track into rows ---------- */

/** Where each box stands, given the cuts (each cut is the index of the box a row ends with). */
function trackLayout(count: number, cuts: number[]) {
  const sorted = [...cuts].sort((a, b) => a - b);
  let row = 0, rowStart = 0;
  return Array.from({ length: count }, (_, i) => {
    const at = { col: i - rowStart, row };
    if (sorted.includes(i)) { row++; rowStart = i + 1; }
    return at;
  });
}

export interface Cuts {
  /** Each cut is the index of the box a row ends with. */
  at: number[];
  /** The number the child says is in the question box. */
  typed: string;
}

/**
 * Two tasks, one action each. "Cut" (asking false): drag the numbers after a ten down into a new row. "Ask" (asking true): the rows are already cut; one box of the first row is yellow and the box under it
 * shows "?", and the child says which number it is: ten steps along the row is one step down.
 */
export function TrackCutter({ from, count, mark, asking, value, onChange, disabled, onSubmit, verdict }: {
  from: number; count: number; mark: number; asking: boolean; value: Cuts; onChange: (v: Cuts) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const rows = count / 10;
  const maxCuts = rows - 1;
  const at = trackLayout(count, value.at);
  const W = count * C, H = rows * C + (rows - 1) * ROW_GAP;
  const done = asking && value.at.length === maxCuts;
  const hidden = mark + 10;
  const finished = disabled && done && value.typed === String(from + hidden);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (done && !disabled && !verdict) { field.current?.focus({ preventScroll: true }); field.current?.select(); }
  }, [done, disabled, verdict]);

  // A box picks up the rest of its row. The first box of a lower row can go back up (join); any other box, except
  // in the first column, can go down (a new row), while there are rows to spare.
  const rowEnd = (i: number) => { let j = i; while (j + 1 < count && at[j + 1].row === at[i].row) j++; return j; };
  const grab = (i: number) => {
    if (disabled || asking) return null;
    if (at[i].col === 0) return at[i].row > 0 ? range(i, rowEnd(i) + 1) : null;
    return value.at.length < maxCuts ? range(i, rowEnd(i) + 1) : null;
  };
  const half = (C + ROW_GAP) / 2;
  const { drag, start, offset } = useDrag((ids, _p, moved) => {
    const i = ids[0];
    if (at[i].col === 0) { if (moved.dy < -half) onChange({ at: value.at.filter((c) => c !== i - 1), typed: '' }); }
    else if (moved.dy > half) onChange({ at: [...value.at, i - 1].sort((a, b) => a - b), typed: '' });
  });

  // The long row sits in a box that scrolls sideways, which clips anything outside it, so boxes being dragged above,
  // below or past its edge would vanish. While they're held, they're drawn in a layer over the whole page instead
  // (the originals stay in place, hidden), lined up with the picture through its screen transform.
  const svg = useRef<SVGSVGElement>(null);
  const ctm = drag ? svg.current?.getScreenCTM() : null;
  const box = (i: number) => (
    <>
      <rect width={C - 4} height={C - 4} x={2} y={2} rx={7} className={asking && i === mark ? 'mark' : asking && i === hidden ? 'ask' : !asking && value.at.includes(i) ? 'end' : ''} />
      <text x={C / 2} y={C / 2 + 7} textAnchor="middle">{asking && i === hidden && !finished ? '?' : from + i}</text>
    </>
  );

  return (
    <div className={`sm${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      {/* Boxes stay big enough to tap: on a narrow screen the long row scrolls sideways instead of shrinking. */}
      <div className="sm-scroll">
        <svg ref={svg} className="sm-pic sm-track" style={{ ['--n' as string]: count }} viewBox={`-3 -3 ${W + 6} ${H + 6}`} role="img" aria-label={`The numbers ${from} to ${from + count - 1} in ${value.at.length + 1} rows`}>
          {at.map((p, i) => {
            const g = grab(i);
            const o = offset(i);
            return (
              <g key={i} className={`sm-box${g ? ' grabbable' : ''}${o.held ? ' held hidden' : ''}`} style={{ transform: `translate(${p.col * C + o.dx}px, ${p.row * (C + ROW_GAP) + o.dy}px)` }}
                onPointerDown={g ? (e) => start(e, g) : undefined}>
                {box(i)}
              </g>
            );
          })}
        </svg>
      </div>
      {drag && ctm && createPortal(
        <div className="sm sm-float" aria-hidden="true">
          <svg>
            <g transform={`matrix(${ctm.a} ${ctm.b} ${ctm.c} ${ctm.d} ${ctm.e} ${ctm.f})`}>
              {drag.ids.map((i) => (
                <g key={i} className="sm-box held" style={{ transform: `translate(${at[i].col * C + drag.dx}px, ${at[i].row * (C + ROW_GAP) + drag.dy}px)` }}>{box(i)}</g>
              ))}
            </g>
          </svg>
        </div>,
        document.body,
      )}
      <p className={`sm-sum rg-after${done ? ' shown' : ''}`}>
        <b className="sm-mark">{from + mark}</b><span className="q-op">↓</span>
        <input
          ref={field}
          className={`rg-field${verdict ? ` ${verdict}` : ''}${finished ? ' right' : ''}`}
          type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={3} placeholder="?" aria-label="The number in the question box"
          value={value.typed} disabled={disabled || !done} tabIndex={done ? 0 : -1}
          onChange={(e) => onChange({ ...value, typed: e.target.value.replace(/\D/g, '').slice(0, 3) })}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }}
        />
      </p>
    </div>
  );
}

/* ---------- walk on the hundred square ---------- */

export interface Walk {
  start: number;
  /** Where the counter is. */
  at: number;
  /** The boxes it went into, and how: along the row (1) or down or up a column (10). */
  trail: { n: number; by: 1 | 10 }[];
}

export const walkStart = (n: number): Walk => ({ start: n, at: n, trail: [] });

/** One step: right is 1 more (carrying on at the start of the next row), down is 10 more. */
export function step(w: Walk, by: 1 | -1 | 10 | -10): Walk {
  const next = w.at + by;
  if (next < 1 || next > 100) return w;
  // Going back the way it came takes the last step off the trail.
  const before = w.trail.length > 1 ? w.trail[w.trail.length - 2].n : w.trail.length === 1 ? w.start : null;
  if (next === before) return { ...w, at: next, trail: w.trail.slice(0, -1) };
  return { ...w, at: next, trail: [...w.trail, { n: next, by: Math.abs(by) as 1 | 10 }] };
}

/** The steps from n to n + d: down or up for the tens, then right or left for the ones. */
export function walkTo(n: number, d: number): Walk {
  const tens = Math.round(d / 10), ones = d - tens * 10;
  let w = walkStart(n);
  for (let k = 0; k < Math.abs(tens); k++) w = step(w, tens > 0 ? 10 : -10);
  for (let k = 0; k < Math.abs(ones); k++) w = step(w, ones > 0 ? 1 : -1);
  return w;
}

const ARROWS: { by: 1 | -1 | 10 | -10; key: string; label: string; path: string }[] = [
  { by: -1, key: 'ArrowLeft', label: 'One step left', path: 'M30 12 14 24l16 12' },
  { by: -10, key: 'ArrowUp', label: 'One step up', path: 'M12 30 24 14l12 16' },
  { by: 10, key: 'ArrowDown', label: 'One step down', path: 'M12 18 24 34l12-16' },
  { by: 1, key: 'ArrowRight', label: 'One step right', path: 'M18 12 34 24 18 36' },
];

export function SquareWalk({ value, onChange, disabled, onSubmit, verdict }: {
  value: Walk; onChange: (v: Walk) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const { start } = value;
  // Arrow keys move the counter too, and Enter checks.
  useEffect(() => {
    if (disabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' && (e.target as HTMLElement).tagName !== 'BUTTON') { e.preventDefault(); onSubmit?.(); return; }
      const a = ARROWS.find((x) => x.key === e.key);
      if (!a) return;
      e.preventDefault();
      const next = step(value, a.by);
      if (next !== value) onChange(next);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const hue = new Map(value.trail.map((t) => [t.n, t.by]));
  const d = value.at - start;
  const W = 10 * C;

  return (
    <div className={`sm${verdict ? ` ${verdict}` : ''}`}>
      <svg className="sm-pic sm-square" viewBox={`-3 -3 ${W + 6} ${W + 6}`} role="img" aria-label={`The hundred square. The counter is on ${value.at}.`}>
        {Array.from({ length: 100 }, (_, k) => {
          const n = k + 1;
          const cls = n === value.at ? 'here' : n === start ? 'start' : hue.get(n) === 10 ? 'by10' : hue.get(n) === 1 ? 'by1' : '';
          return (
            <g key={n} transform={`translate(${(k % 10) * C}, ${Math.floor(k / 10) * C})`}>
              <rect width={C - 4} height={C - 4} x={2} y={2} rx={7} className={cls} />
              <text x={C / 2} y={C / 2 + 6} textAnchor="middle">{n}</text>
            </g>
          );
        })}
      </svg>
      <p className="sm-sum" aria-live="polite">
        <b>{start}</b>
        {d !== 0 && <><span className="q-op">{d > 0 ? '+' : '−'}</span><b>{Math.abs(d)}</b><span className="q-op q-eq">=</span><b className="sm-at">{value.at}</b></>}
      </p>
      <div className="sm-arrows">
        {ARROWS.map((a) => (
          <button key={a.key} className="rg-btn sm-arrow" disabled={disabled || step(value, a.by) === value} onClick={() => onChange(step(value, a.by))} aria-label={a.label}>
            <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><path d={a.path} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ))}
      </div>
    </div>
  );
}
