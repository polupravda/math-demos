import { useEffect, useRef, type KeyboardEvent } from 'react';
import { int, pick, shuffle } from '../../practice/random';

/*
 * Number pyramids (a classic puzzle; Beast Academy has a similar style): each brick is the sum of the two bricks
 * under it. Three rows: three bricks at the bottom, two in the middle, one on top. Some bricks are given and the
 * child fills in the rest. Where a brick and one of the bricks under it are known, the other one is a missing part,
 * so the puzzles practise part-whole: adding goes up, subtracting comes down.
 *
 * Bricks are numbered bottom row first, left to right: 0 1 2 at the bottom, 3 4 in the middle, 5 on top.
 */

export interface PyramidPuzzle {
  solution: number[];
  given: boolean[];
}

/** a + b = c, by brick number. */
const RULES: [number, number, number][] = [[0, 1, 3], [1, 2, 4], [3, 4, 5]];

/** Adding within 20 without crossing a ten (that comes in the next Concept). */
export const noCross = (a: number, b: number) => a + b <= 10 || (a % 10) + (b % 10) <= 9;

/** Which bricks can be worked out from the given ones, one at a time, and how many of the steps were subtractions. */
function solveSteps(given: boolean[]): { all: boolean; subtractions: number } {
  const known = [...given];
  let subtractions = 0, changed = true;
  while (changed) {
    changed = false;
    for (const [a, b, c] of RULES) {
      const k = [known[a], known[b], known[c]];
      if (k.filter(Boolean).length !== 2) continue;
      if (!known[c]) known[c] = true;
      else { subtractions++; if (!known[a]) known[a] = true; else known[b] = true; }
      changed = true;
    }
  }
  return { all: known.every(Boolean), subtractions };
}

const SUBSETS: number[][] = [];
for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) SUBSETS.push([a, b, c]);

/**
 * A pyramid whose given bricks need `subtractions` subtraction steps to fill in (0: only adding up from the bottom;
 * 2 or more: working down). `stumper`: the two bottom corners and the top, which plain steps can't solve (the middle
 * bottom brick counts twice in the top). `big`: two-digit numbers, up to 100 at the top (Adding and subtracting within
 * 100).
 */
export function makePyramid(subtractions: number, stumper = false, big = false): PyramidPuzzle {
  for (;;) {
    // big (P1.5): two-digit bricks up to 100 at the top, crossing tens allowed
    const [b0, b1, b2] = big ? [int(8, 30), int(8, 30), int(8, 30)] : [int(1, 6), int(1, 6), int(1, 6)];
    const m0 = b0 + b1, m1 = b1 + b2, t = m0 + m1;
    if (big ? t > 100 : m0 > 10 || m1 > 10 || !noCross(m0, m1) || t > 20) continue;
    const solution = [b0, b1, b2, m0, m1, t];
    let set: number[];
    if (stumper) set = [0, 2, 5];
    else {
      const fits = SUBSETS.filter((s) => {
        const g = [0, 1, 2, 3, 4, 5].map((i) => s.includes(i));
        const r = solveSteps(g);
        return r.all && (subtractions >= 2 ? r.subtractions >= 2 : r.subtractions === subtractions);
      });
      set = pick(shuffle(fits));
    }
    return { solution, given: solution.map((_, i) => set.includes(i)) };
  }
}

/** Rows from the top, each brick's number; brick k of a row sits in grid columns that centre it over the two under it. */
const ROWS = [[5], [3, 4], [0, 1, 2]];

export function PyramidInput({ puzzle, value, onChange, disabled, onSubmit, verdict }: {
  puzzle: PyramidPuzzle; value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  // Typing order: bottom row first, as a child usually works up.
  const open = [0, 1, 2, 3, 4, 5].filter((i) => !puzzle.given[i]);

  useEffect(() => {
    if (disabled || verdict) return;
    const empty = open.find((i) => value[i] === '') ?? open[0];
    boxes.current[empty]?.focus({ preventScroll: true });
  }, [disabled, verdict]);

  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    const move = { ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, ArrowUp: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const at = open.indexOf(i);
    boxes.current[open[(at + move + open.length) % open.length]]?.focus();
  };

  return (
    <div className="pyr" role="group" aria-label="Number pyramid">
      {ROWS.map((row, r) => row.map((i, k) => {
        const col = 1 + (2 - r) + k * 2; // grid of 6 columns; each brick spans two
        const style = { gridRow: r + 1, gridColumn: `${col} / span 2` };
        return puzzle.given[i]
          ? <span key={i} className="pyr-cell given" style={style}>{puzzle.solution[i]}</span>
          : (
            <input
              key={i}
              ref={(el) => { boxes.current[i] = el; }}
              className={`pyr-cell${verdict ? ` ${verdict}` : ''}`}
              style={style}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              maxLength={3}
              aria-label={`Row ${r + 1}, brick ${k + 1}`}
              value={value[i]}
              disabled={disabled}
              onFocus={(e) => e.target.select()}
              onChange={(e) => { const v = [...value]; v[i] = e.target.value.replace(/\D/g, '').slice(0, 3); onChange(v); }}
              onKeyDown={onKey(i)}
            />
          );
      }))}
    </div>
  );
}

/* ---------- pyramid starters: work out the rule from a picture ---------- */

/*
 * Before the pyramid puzzle, the child works out its rule from small pyramids: two bricks with one on top. The bricks
 * can hold blocks: the left brick's are orange squares, the right one's green circles (shape too, so colour isn't the
 * only difference), and the top brick holds both, orange first, then green. So the top brick is visibly the two bricks under it put together, and a missing bottom brick is the part
 * of the top brick's blocks that isn't the other brick's colour.
 */

/** Bricks of a small pyramid: 0 and 1 at the bottom, 2 on top. */
export interface MiniPyramid {
  solution: [number, number, number];
  given: [boolean, boolean, boolean];
  /** Which bricks show their blocks. */
  blocks: [boolean, boolean, boolean];
}

const ORANGE = '#F68D39', GREEN = '#42B649';

/** The left brick's blocks are orange squares, the right brick's green circles: shape as well as colour tells them apart. */
function BrickBlocks({ counts }: { counts: { n: number; colour: string; round?: boolean }[] }) {
  return (
    <span className="mp-blocks" aria-hidden="true">
      {counts.flatMap(({ n, colour, round }, g) => Array.from({ length: n }, (_, k) => <i key={`${g}-${k}`} className={round ? 'round' : undefined} style={{ background: colour, borderColor: colour }} />))}
    </span>
  );
}

export function MiniPyramidInput({ puzzle, value, onChange, disabled, onSubmit, verdict }: {
  puzzle: MiniPyramid; value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (disabled || verdict) return;
    field.current?.focus({ preventScroll: true });
    field.current?.select();
  }, [disabled, verdict]);
  const [a, b] = puzzle.solution;
  const counts = [[{ n: a, colour: ORANGE }], [{ n: b, colour: GREEN, round: true }], [{ n: a, colour: ORANGE }, { n: b, colour: GREEN, round: true }]];

  const brick = (i: 0 | 1 | 2) => (
    <div key={i} className={`mp-brick${i === 2 ? ' top' : ''}${puzzle.given[i] ? ' given' : ''}`}>
      {puzzle.given[i]
        ? <b className="mp-num">{puzzle.solution[i]}</b>
        : (
          <input
            ref={field}
            className={`mp-num mp-field${verdict ? ` ${verdict}` : ''}`}
            type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={2} placeholder="?"
            aria-label="The number in the empty brick"
            value={value[i]} disabled={disabled}
            onChange={(e) => { const v = [...value]; v[i] = e.target.value.replace(/\D/g, '').slice(0, 2); onChange(v); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }}
          />
        )}
      {puzzle.blocks[i] && <BrickBlocks counts={counts[i]} />}
    </div>
  );

  return (
    <div className="mp" role="group" aria-label="A small number pyramid">
      <div className="mp-row">{brick(2)}</div>
      <div className="mp-row">{brick(0)}{brick(1)}</div>
    </div>
  );
}
