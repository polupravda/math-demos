import { useEffect, useRef, type KeyboardEvent } from 'react';
import { int, shuffle } from '../../practice/random';

/*
 * Number path: a small grid where consecutive numbers run as one path, each number touching the next one
 * up, down, left or right (a classic puzzle genre; Beast Academy's version is "Number Paths").
 * Some numbers are given; the child fills in the rest. Puzzles are generated so that exactly one path fits.
 */

export interface PathPuzzle {
  w: number;
  h: number;
  /** The number in each box, row by row. */
  solution: number[];
  /** Which boxes show their number. */
  given: boolean[];
}

const neighbours = (i: number, w: number, h: number) => {
  const r = Math.floor(i / w), c = i % w, out: number[] = [];
  if (r > 0) out.push(i - w);
  if (r < h - 1) out.push(i + w);
  if (c > 0) out.push(i - 1);
  if (c < w - 1) out.push(i + 1);
  return out;
};
const distance = (a: number, b: number, w: number) => Math.abs(Math.floor(a / w) - Math.floor(b / w)) + Math.abs((a % w) - (b % w));

/** A random path through every box of a w × h grid (backtracking; the grids are tiny). */
function randomPath(w: number, h: number): number[] {
  const n = w * h;
  const path: number[] = [];
  const used = new Array(n).fill(false);
  const go = (at: number): boolean => {
    path.push(at);
    used[at] = true;
    if (path.length === n) return true;
    // Fewest onward moves first (Warnsdorff), with ties broken at random: finds a path fast.
    const next = shuffle(neighbours(at, w, h).filter((j) => !used[j]))
      .sort((a, b) => neighbours(a, w, h).filter((j) => !used[j]).length - neighbours(b, w, h).filter((j) => !used[j]).length);
    for (const j of next) if (go(j)) return true;
    path.pop();
    used[at] = false;
    return false;
  };
  // On grids with an odd number of boxes, some boxes can't start a path at all: try another start.
  while (!go(int(0, n - 1))) path.length = 0;
  return path;
}

/** How many ways (0, 1 or "2 or more") the numbers can be placed, given the boxes already shown. */
function countSolutions(p: PathPuzzle, limit = 2): number {
  const { w, h } = p;
  const n = w * h;
  const first = Math.min(...p.solution);
  const at = new Map<number, number>(); // number → box, for the given ones
  p.given.forEach((g, i) => { if (g) at.set(p.solution[i], i); });
  const givenBox = new Set(at.values());
  const used = new Array(n).fill(false);
  let found = 0;
  const nextGiven = (k: number) => { for (let m = k; m < first + n; m++) if (at.has(m)) return m; return null; };
  const place = (k: number, box: number) => {
    if (found >= limit) return;
    if (k === first + n - 1) { found++; return; }
    used[box] = true;
    const want = at.get(k + 1);
    const target = nextGiven(k + 1);
    for (const j of neighbours(box, w, h)) {
      if (used[j]) continue;
      if (want !== undefined ? j !== want : givenBox.has(j)) continue;
      // The next shown number must still be reachable in time.
      if (target !== null && distance(j, at.get(target)!, w) > target - (k + 1)) continue;
      place(k + 1, j);
    }
    used[box] = false;
  };
  const start = at.get(first);
  if (start !== undefined) place(first, start);
  else for (let b = 0; b < n; b++) if (!givenBox.has(b)) place(first, b);
  return found;
}

/**
 * A puzzle on a w × h grid numbered from `first`. The first and last numbers are always shown; more numbers are
 * shown, at random, until only one path fits. `extra` shows a few more, for an easier start.
 */
export function makePath(w: number, h: number, first: number, extra = 0): PathPuzzle {
  const order = randomPath(w, h);
  const solution = new Array(w * h).fill(0);
  order.forEach((box, k) => { solution[box] = first + k; });
  const given = new Array(w * h).fill(false);
  given[order[0]] = true;
  given[order[order.length - 1]] = true;
  const p: PathPuzzle = { w, h, solution, given };
  const hidden = () => shuffle(given.map((g, i) => (g ? -1 : i)).filter((i) => i >= 0));
  while (countSolutions(p) > 1) {
    const h1 = hidden();
    if (!h1.length) break;
    given[h1[0]] = true;
  }
  for (let e = 0; e < extra; e++) { const h2 = hidden(); if (h2.length > 2) given[h2[0]] = true; }
  return p;
}

/** The grid: shown numbers in bold, empty boxes to type into. The value is the text in every box. */
export function PathInput({ puzzle, value, onChange, disabled, onSubmit, verdict }: {
  puzzle: PathPuzzle; value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const { w } = puzzle;
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  const open = puzzle.given.map((g, i) => (g ? -1 : i)).filter((i) => i >= 0);

  useEffect(() => {
    if (disabled || verdict) return;
    const empty = open.find((i) => value[i] === '') ?? open[0];
    boxes.current[empty]?.focus({ preventScroll: true });
  }, [disabled, verdict]);

  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    const at = open.indexOf(i);
    if (e.key === 'Tab') return;
    const move = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (move) { e.preventDefault(); boxes.current[open[(at + move + open.length) % open.length]]?.focus(); }
  };

  return (
    <div className="np" style={{ gridTemplateColumns: `repeat(${w}, var(--np))` }}>
      {puzzle.solution.map((n, i) =>
        puzzle.given[i]
          ? <span key={i} className="np-cell given">{n}</span>
          : (
            <input
              key={i}
              ref={(el) => { boxes.current[i] = el; }}
              className={`np-cell${verdict ? ` ${verdict}` : ''}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={3}
              aria-label={`Row ${Math.floor(i / w) + 1}, box ${(i % w) + 1}`}
              value={value[i]}
              disabled={disabled}
              onFocus={(e) => e.target.select()}
              onChange={(e) => { const v = [...value]; v[i] = e.target.value.replace(/\D/g, '').slice(0, 3); onChange(v); }}
              onKeyDown={onKey(i)}
            />
          ))}
    </div>
  );
}
