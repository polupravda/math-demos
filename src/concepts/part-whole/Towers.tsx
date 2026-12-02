import { useEffect, useRef, type ReactNode } from 'react';
import { TEN_WHITE, UNIT, darken, onesColumnColour } from '../../characters/palette';
import { range, useDrag } from '../../kid/drag';
import { STAR_FILL, STAR_STROKE, starPath } from '../../kid/Star';
import { Eq, Op, Side } from '../../practice/Equation';

/*
 * Towers of blocks for "Part-whole and fact families", and the three interactive pictures built from them.
 *
 * A number up to 10 stands as one tower in its character's colours (Seven is a rainbow, Ten is white with a red
 * outline). When a part steps out of a tower it turns into that part's own colours: inside Seven, the bottom three
 * blocks are red, orange and yellow; on their own they are Three, all yellow. That's the same idea as in Place value,
 * where a ten that steps out of Twenty-Three turns into Ten.
 *
 * Every block is its own element with a stable key, so CSS transitions slide it from its old place to its new one.
 *
 *   SplitTower    drag the blocks above the first part (counting up from the bottom) off to the side: they
 *                 become a second part. "7 = 3 + 4".
 *   FamilyTowers  two parts side by side under "3 + 4 = 7". Drag one onto the other's place to turn them around, or
 *                 drag one away; then say the missing number of the new fact (4 + 3 = ?, 7 − 3 = ?).
 *   CompareCut    two towers; drag the top of the taller one off until it's as tall as the other. The piece taken
 *                 off is how many more: "9 = 5 + 4".
 *
 * Everything moves by dragging (src/kid/drag.ts): a block picked up takes the blocks above it along, follows the
 * pointer, and glides to its new place (or back) when it's let go. Nothing moves by itself.
 */

type Verdict = 'right' | 'wrong' | null | undefined;

/** Picture units: one block, the gap between towers, room under the ground for labels. */
const U = 60;
const GAP = 0.7;
const LABEL = 1.2;

/** The colour of block k (from the bottom) of a tower of n, standing on its own. */
export function towerColour(n: number, k: number) {
  if (n >= 10) return { fill: TEN_WHITE.fill, border: TEN_WHITE.border };
  const fill = onesColumnColour(n, k);
  return { fill, border: darken(fill) };
}

/**
 * A plain unit block, all alike: for pictures where blocks must read as interchangeable units, such as weights on a
 * scale or a seesaw. Character colours would make blocks of different numbers look like different materials. (See
 * "Same look, same thing" in docs/design-decisions.md.) It's One's red, the app's picture for "a one".
 */
export const UNIT_BLOCK = { fill: UNIT[1], border: darken(UNIT[1]) };

export interface Brick {
  id: number;
  /** Column and row (from the ground), in blocks. Fractions are fine. */
  x: number;
  y: number;
  fill: string;
  border: string;
  /** 0 to 1; a part that has been taken away is faint. */
  o?: number;
}
export interface Label { id: string; x: number; text: string; o: number }

/** Blocks of a tower of `n` standing at column x, in its own colours; ids start at `id0`. */
export const tower = (n: number, x: number, id0: number, y0 = 0, o = 1): Brick[] =>
  Array.from({ length: n }, (_, k) => ({ id: id0 + k, x, y: y0 + k, o, ...towerColour(n, k) }));

/** Where a drop happened, in blocks: x from the left edge of column 0, y up from the ground; and how far it moved. */
export type BrickDrop = (ids: number[], at: { x: number; y: number }, moved: { dx: number; dy: number }) => void;

/** How far (in blocks) a drag has to go before it counts as taking blocks somewhere. */
export const FAR = 0.6;
export const far = (m: { dx: number; dy: number }) => Math.hypot(m.dx, m.dy) > FAR;

/**
 * Draws bricks on the ground, with a number label under a column. `size` is the room (in blocks) kept for the
 * picture, so it never changes size while blocks move.
 *
 * `grab(id)` says which blocks come along when block `id` is picked up (null: it can't be). `onDrop` gets them and
 * where they were let go; the picture then gives the blocks their new places, and they glide there.
 */
export function BrickPicture({ bricks, labels = [], slots = [], size, grab, onDrop, className = '', title }: {
  bricks: Brick[]; labels?: Label[]; size: { w: number; h: number }; grab?: (id: number) => number[] | null; onDrop?: BrickDrop; className?: string; title: string;
  /** Empty places drawn behind the blocks (dashed), such as the places of a ten frame; `o` fades them. */
  slots?: { x: number; y: number; o?: number }[];
}) {
  const W = size.w * U, H = size.h * U, G = H; // the ground
  const { drag, start, offset } = useDrag((ids, at, moved) => onDrop?.(ids, { x: at.x / U, y: (G - at.y) / U }, { dx: moved.dx / U, dy: -moved.dy / U }));
  // The same order every time, so React keeps each block's element (moving an element would stop its glide).
  const sorted = [...bricks].sort((a, b) => a.id - b.id);
  return (
    <svg className={`tw-pic ${className}`} width={W + 12} height={H + LABEL * U + 12} viewBox={`-6 -6 ${W + 12} ${H + LABEL * U + 12}`} role="img" aria-label={title}>
      {slots.map((s, k) => (
        <rect key={`slot${k}`} className="tw-slot" x={s.x * U + 4} y={G - (s.y + 1) * U + 4} width={U - 8} height={U - 8} rx={6} style={{ opacity: s.o ?? 1 }} />
      ))}
      {sorted.map((b) => {
        const g = grab?.(b.id) ?? null;
        const o = offset(b.id);
        // While held, a block moves with the pointer but is hidden: its copy in the top layer (below) is what shows,
        // so it's never drawn behind other blocks. When it's let go it shows again and glides from where it was dropped.
        return (
          <rect
            key={b.id}
            className={`tw-block${g ? ' grabbable' : ''}${o.held ? ' held hidden' : ''}`}
            width={U - 4}
            height={U - 4}
            rx={7}
            style={{ transform: `translate(${b.x * U + 2 + o.dx}px, ${G - (b.y + 1) * U + 2 + o.dy}px)`, fill: b.fill, stroke: b.border, opacity: o.held ? 1 : b.o ?? 1 }}
            onPointerDown={g ? (e) => start(e, g) : undefined}
          />
        );
      })}
      {drag && sorted.filter((b) => drag.ids.includes(b.id)).map((b) => (
        <rect key={`held${b.id}`} className="tw-block held" width={U - 4} height={U - 4} rx={7} aria-hidden="true"
          style={{ transform: `translate(${b.x * U + 2 + drag.dx}px, ${G - (b.y + 1) * U + 2 + drag.dy}px)`, fill: b.fill, stroke: b.border }} />
      ))}
      {labels.map((l) => (
        <text key={l.id} className="tw-label" textAnchor="middle" style={{ transform: `translate(${l.x * U}px, ${G + LABEL * U * 0.72}px)`, opacity: l.o }}>{l.text}</text>
      ))}
    </svg>
  );
}

/**
 * Taking the top of a tower off to the side, and putting it back: the tower's blocks are ids `id0` … `id0 + n − 1`
 * from the bottom, and `keep` is how many stay (null while it's whole). Picking up a block takes the blocks above it
 * along; dropping them anywhere far enough away puts them beside the tower. Picking up the piece and dropping it
 * back on the tower (left of `pieceX`) joins it again.
 */
export function topOff({ n, keep, id0 = 0, pieceX, enabled, set }: {
  n: number; keep: number | null; id0?: number; pieceX: number; enabled: boolean; set: (keep: number | null) => void;
}) {
  const grab = (id: number) => {
    const k = id - id0;
    if (!enabled || k < 0 || k >= n) return null;
    if (keep === null) return k > 0 ? range(id, id0 + n) : null; // the bottom block can't go: nothing would be left
    return k >= keep ? range(id0 + keep, id0 + n) : null;
  };
  const onDrop: BrickDrop = (ids, at, moved) => {
    if (keep === null) { if (far(moved)) set(ids[0] - id0); }
    else if (at.x < pieceX - 0.2) set(null);
  };
  return { grab, onDrop };
}

const Sentence = ({ children }: { children: ReactNode }) => <p className="tw-sum" aria-live="polite">{children}</p>;

/** What the child did with the towers, and the number they say comes of it. */
export interface Acted<V> { at: V; typed: string }

/** The blank in a number sentence: a small answer field that takes the focus as soon as it's needed. */
function Blank({ value, onChange, open, disabled, onSubmit, verdict, finished }: {
  value: string; onChange: (t: string) => void; open: boolean; disabled: boolean; onSubmit?: () => void; verdict?: Verdict; finished: boolean;
}) {
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open && !disabled && !verdict) { field.current?.focus({ preventScroll: true }); field.current?.select(); }
  }, [open, disabled, verdict]);
  return (
    <input
      ref={field}
      className={`rg-field${verdict ? ` ${verdict}` : ''}${finished ? ' right' : ''}`}
      type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={2} placeholder="?" aria-label="The missing number"
      value={value} disabled={disabled || !open} tabIndex={open ? 0 : -1}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 2))}
      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }}
    />
  );
}

/* ---------- split a tower into two parts ---------- */

/**
 * `at` is the size of the bottom part once the tower is split, or null while it's whole. The child counts up from the
 * bottom to the end of the first part and drags the blocks above it off to the right: they become the second part.
 * Then "7 = 4 + ?" appears, in the same order as the towers (the part on the left first), and the child counts the
 * part on the right. Its number shows under it only after checking.
 */
export function SplitTower({ n, ask, value, onChange, disabled, onSubmit, verdict }: {
  n: number; ask: boolean; value: Acted<number | null>; onChange: (v: Acted<number | null>) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const b = value.at;
  const right = 1 + GAP;
  const bricks: Brick[] = Array.from({ length: n }, (_, k) => {
    if (b === null) return { id: k, x: 0, y: k, ...towerColour(n, k) };
    return k < b ? { id: k, x: 0, y: k, ...towerColour(b, k) } : { id: k, x: right, y: k - b, ...towerColour(n - b, k - b) };
  });
  const finished = disabled && b !== null && value.typed === String(n - b);
  const labels: Label[] = [
    { id: 'whole', x: 0.5, text: String(n), o: b === null ? 1 : 0 },
    { id: 'a', x: 0.5, text: b === null ? '' : String(b), o: b === null ? 0 : 1 },
    { id: 'b', x: right + 0.5, text: b === null ? '' : String(n - b), o: finished ? 1 : 0 },
  ];
  const drag = topOff({ n, keep: b, pieceX: right, enabled: !disabled && !ask, set: (at) => onChange({ at, typed: '' }) });
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: right + 1, h: n }} {...drag}
        title={b === null ? `A tower of ${n}` : `${n} split into two parts`} />
      <Sentence>
        <span className={`rg-after${ask && b !== null ? ' shown' : ''}`}>
          <Side><b className="rg-n">{n}</b></Side> <Eq /> <Side><b>{b ?? ''}</b> <Op>+</Op>{' '}
          <Blank value={value.typed} onChange={(t) => onChange({ ...value, typed: t })} open={ask && b !== null} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} /></Side>
        </span>
      </Sentence>
    </div>
  );
}

/* ---------- turn the parts around, take one away ---------- */

export interface Family {
  /** The parts swapped places. */
  turned: boolean;
  /** The part taken away, if any: 0 for the first part, 1 for the second. */
  away: 0 | 1 | null;
}

/** The number sentence the picture shows: [left, '+', right, '=', whole] or [whole, '−', away, '=', left over]. */
export function familySentence(parts: [number, number], v: Family): [number, '+' | '−', number, number] {
  const whole = parts[0] + parts[1];
  if (v.away !== null) return [whole, '−', parts[v.away], parts[1 - v.away]];
  const [l, r] = v.turned ? [parts[1], parts[0]] : parts;
  return [l, '+', r, whole];
}

export interface FamilyAnswer extends Family {
  /** What the child says the blank in the new fact is. */
  typed: string;
}

const same = (a: Family, b: Family) => a.away === b.away && (a.away !== null || a.turned === b.turned);

/**
 * Two parts with "3 + 4 = 7" written under them, and nothing else. Turning them around or taking one away is only half the task: as
 * soon as the towers change, the new fact appears under the first one, lined up with it, with its answer blank
 * ("4 + 3 = ?", "7 − 3 = ?"), and the child types it. Seeing 7 under 7 is the point.
 */
export function FamilyTowers({ parts, mode, ask, value, onChange, disabled, onSubmit, verdict }: {
  parts: [number, number]; mode: 'turn' | 'away'; ask: boolean; value: FamilyAnswer; onChange: (v: FamilyAnswer) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const blank = 3;
  const right = 1 + GAP;
  const lift = 1.6; // a part taken away rises and fades
  const h = Math.max(...parts) + lift;
  const xOf = (p: 0 | 1) => ((p === 0) !== value.turned ? 0 : right);
  const bricks = ([0, 1] as const).flatMap((p) => tower(parts[p], xOf(p), p * 100, value.away === p ? lift : 0, value.away === p ? 0.18 : 1));
  const labels: Label[] = ([0, 1] as const).map((p) => ({ id: `p${p}`, x: xOf(p) + 0.5, text: String(parts[p]), o: value.away === p ? 0.3 : 1 }));
  const done = ask && !same(value, { turned: false, away: null });
  const after = familySentence(parts, value);
  const finished = disabled && done && value.typed === String(after[blank]);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (done && !disabled && !verdict) { field.current?.focus({ preventScroll: true }); field.current?.select(); }
  }, [done, disabled, verdict]);

  const set = (f: Family) => onChange({ ...f, typed: '' });
  // No buttons. A tower is picked up whole. In a "turn" task, dropping it nearer the other tower's place swaps them;
  // otherwise dragging a tower away takes it away, and dragging a part that's been taken away brings it back.
  const partOf = (id: number): 0 | 1 => (id < 100 ? 0 : 1);
  const grab = (id: number) => {
    if (disabled || ask) return null;
    const p = partOf(id);
    if (mode === 'away' && value.away !== null && value.away !== p) return null;
    return range(p * 100, p * 100 + parts[p]);
  };
  const onDrop: BrickDrop = (ids, at, moved) => {
    const p = partOf(ids[0]);
    if (mode === 'turn') {
      const mine = xOf(p) + 0.5, other = xOf((1 - p) as 0 | 1) + 0.5;
      if (Math.abs(at.x - other) < Math.abs(at.x - mine)) set({ turned: !value.turned, away: null });
    } else if (far(moved)) set({ turned: value.turned, away: value.away === p ? null : p });
  };
  const shown = `rg-after${done ? ' shown' : ''}`;
  // The whole lines up under the whole: in "4 + 3 = 7" it's the last number, in "7 − 3 = 4" the first.
  const isWhole = (k: 0 | 2 | 3) => (after[1] === '+' ? k === 3 : k === 0);
  const cell = (k: 0 | 2 | 3) => k === blank
    ? (
      <input
        ref={field}
        className={`rg-field${verdict ? ` ${verdict}` : ''}`}
        type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={2} placeholder="?" aria-label="The missing number"
        value={value.typed} disabled={disabled || !done} tabIndex={done ? 0 : -1}
        onChange={(e) => onChange({ ...value, typed: e.target.value.replace(/\D/g, '').slice(0, 2) })}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }}
      />
    )
    : <b className={isWhole(k) ? 'rg-n' : ''}>{after[k]}</b>;

  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: right + 1, h }} grab={grab} onDrop={onDrop}
        title={`Two parts, ${parts[0]} and ${parts[1]}`} />
      <div className="rg-lines">
        <b>{parts[0]}</b><Op>+</Op><b>{parts[1]}</b><Eq /><b className="rg-n">{parts[0] + parts[1]}</b>
        <span className={shown}>{cell(0)}</span>
        <span className={shown}><Op>{after[1]}</Op></span>
        <span className={shown}>{cell(2)}</span>
        <span className={shown}><Eq /></span>
        <span className={shown}>{cell(3)}</span>
      </div>
    </div>
  );
}

/* ---------- cut the taller tower down to the other's height ---------- */

/**
 * `at` is how many blocks the taller tower keeps, or null before any are taken off. The child drags the top of the
 * taller tower off (the block picked up brings the ones above it). Then "9 = 5 + ?" appears and the child counts the
 * piece taken off: that's how many more. Its number shows only after checking.
 */
export function CompareCut({ tall, short, ask, value, onChange, disabled, onSubmit, verdict }: {
  tall: number; short: number; ask: boolean; value: Acted<number | null>; onChange: (v: Acted<number | null>) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const xs = 0, xt = 1 + GAP, xc = 2 * (1 + GAP); // the short tower, the tall one, and the piece cut off
  const keep = value.at;
  const finished = disabled && keep !== null && value.typed === String(tall - keep);
  const bricks: Brick[] = [
    ...tower(short, xs, 100),
    ...Array.from({ length: tall }, (_, k): Brick => {
      if (keep === null) return { id: k, x: xt, y: k, ...towerColour(tall, k) };
      return k < keep ? { id: k, x: xt, y: k, ...towerColour(keep, k) } : { id: k, x: xc, y: k - keep, ...towerColour(tall - keep, k - keep) };
    }),
  ];
  const labels: Label[] = [
    { id: 's', x: xs + 0.5, text: String(short), o: 1 },
    { id: 't', x: xt + 0.5, text: String(keep ?? tall), o: 1 },
    { id: 'c', x: xc + 0.5, text: keep === null ? '' : `+${tall - keep}`, o: finished ? 1 : 0 },
  ];
  const drag = topOff({ n: tall, keep, pieceX: xc, enabled: !disabled && !ask, set: (at) => onChange({ at, typed: '' }) });
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: xc + 1, h: tall }} {...drag}
        title={`A tower of ${short} and a tower of ${tall}`} />
      <Sentence>
        <span className={`rg-after${ask && keep !== null ? ' shown' : ''}`}>
          <Side><b className="rg-n">{tall}</b></Side> <Eq /> <Side><b>{keep ?? ''}</b> <Op>+</Op>{' '}
          <Blank value={value.typed} onChange={(t) => onChange({ ...value, typed: t })} open={ask && keep !== null} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} /></Side>
        </span>
      </Sentence>
    </div>
  );
}

/* ---------- pictures to answer from ---------- */

/** Towers side by side, standing on the same ground, with their numbers under them. */
export function TowersPicture({ ns, labelled = true }: { ns: number[]; labelled?: boolean }) {
  const bricks = ns.flatMap((n, i) => tower(n, i * (1 + GAP), i * 100));
  const labels = labelled ? ns.map((n, i) => ({ id: String(i), x: i * (1 + GAP) + 0.5, text: String(n), o: 1 })) : [];
  return <BrickPicture bricks={bricks} labels={labels} size={{ w: ns.length * (1 + GAP) - GAP, h: Math.max(...ns) }} title={`Towers of ${ns.join(' and ')}`} />;
}

/**
 * Some blocks in view, the rest under a cup. The cup is always the same size, so it gives nothing away, and the
 * number of blocks in all stands over both.
 */
export function CupPicture({ total, shown }: { total: number; shown: number }) {
  const cupW = 2.2, cupH = 4.2, h = Math.max(shown, cupH) + 1.6;
  const W = (1 + GAP + cupW) * U, H = h * U, G = H;
  const x1 = (1 + GAP) * U;
  return (
    <svg className="tw-pic" width={W + 12} height={H + 12} viewBox={`-6 -6 ${W + 12} ${H + 12}`} role="img" aria-label={`${total} blocks in all; ${shown} in view, the rest under a cup`}>
      {Array.from({ length: shown }, (_, k) => {
        const c = towerColour(shown, k);
        return <rect key={k} className="tw-block" x={2} y={G - (k + 1) * U + 2} width={U - 4} height={U - 4} rx={7} style={{ fill: c.fill, stroke: c.border }} />;
      })}
      <path className="tw-cup" d={`M${x1 + 0.22 * U} ${G - cupH * U} H${x1 + (cupW - 0.22) * U} L${x1 + cupW * U} ${G} H${x1} Z`} />
      <path className="tw-cup-rim" d={`M${x1 - 4} ${G - 4} H${x1 + cupW * U + 4}`} />
      {/* the number in all, over a bracket spanning the blocks and the cup */}
      <path className="tw-bracket" d={`M4 ${1.3 * U} V${0.9 * U} H${W - 4} V${1.3 * U}`} />
      <text className="tw-total" x={W / 2} y={0.62 * U} textAnchor="middle">{total}</text>
    </svg>
  );
}

/**
 * A star number: a cup with a star on it hides a number of blocks we don't know, and `n` blocks are added beside it
 * or, with `take`, lifted off it (faded, as taken blocks are elsewhere). Every picture is the same height, so two of
 * them side by side are drawn at the same scale.
 */
export function StarCupPicture({ n, take = false }: { n: number; take?: boolean }) {
  const cupW = 2.2, cupH = 4.2, lift = take ? 1.4 : 0, h = 10.4;
  const W = (cupW + GAP + 1) * U, H = h * U, G = H;
  const x = (cupW + GAP) * U;
  return (
    <svg className="tw-pic" width={W + 12} height={H + 12} viewBox={`-6 -6 ${W + 12} ${H + 12}`} role="img"
      aria-label={take ? `A star number of blocks under a cup, and ${n} blocks taken off` : `A star number of blocks under a cup, and ${n} blocks more`}>
      <path className="tw-cup" d={`M${0.22 * U} ${G - cupH * U} H${(cupW - 0.22) * U} L${cupW * U} ${G} H0 Z`} />
      <path className="tw-cup-rim" d={`M-4 ${G - 4} H${cupW * U + 4}`} />
      <path d={starPath(0.62 * U, (cupW / 2) * U, G - cupH * U * 0.48)} fill={STAR_FILL} stroke={STAR_STROKE} strokeWidth={5} strokeLinejoin="round" />
      {Array.from({ length: n }, (_, k) => {
        const c = towerColour(n, k);
        return <rect key={k} className="tw-block" x={x + 2} y={G - (k + 1 + lift) * U + 2} width={U - 4} height={U - 4} rx={7}
          style={{ fill: c.fill, stroke: c.border, opacity: take ? 0.25 : 1 }} />;
      })}
    </svg>
  );
}

/** A number bond: the whole on top, its two parts under it. Any of them can be '?'. */
export function Bond({ whole, a, b }: { whole: number | '?'; a: number | '?'; b: number | '?' }) {
  const R = 58;
  const circle = (x: number, y: number, v: number | '?', main: boolean) => (
    <g transform={`translate(${x}, ${y})`}>
      <circle r={R} className={`bond-c${main ? ' whole' : ''}${v === '?' ? ' ask' : ''}`} />
      <text y={20} textAnchor="middle" className="bond-t">{v}</text>
    </g>
  );
  return (
    <svg className="bond" width={400} height={330} viewBox="0 0 400 330" role="img" aria-label={`Whole ${whole}, parts ${a} and ${b}`}>
      <path d="M200 80 L95 250 M200 80 L305 250" className="bond-line" />
      {circle(200, 70, whole, true)}
      {circle(95, 255, a, false)}
      {circle(305, 255, b, false)}
    </svg>
  );
}

/**
 * A comparison bar model (the Singapore "model drawing"): the bigger number as a long bar, the smaller one as a
 * shorter bar under it, and the difference as a dashed piece that makes the shorter bar as long as the longer one.
 * `ask` puts the question mark on the difference, the longer bar or the shorter bar.
 */
export function CompareBars({ big, small, ask }: { big: number; small: number; ask: 'diff' | 'big' | 'small' }) {
  const u = 40, h = 74, gap = 26, w = big * u;
  const t = (v: number, which: typeof ask) => (ask === which ? '?' : String(v));
  return (
    <svg className="bars" width={w + 8} height={2 * h + gap + 8} viewBox={`-4 -4 ${w + 8} ${2 * h + gap + 8}`} role="img" aria-label={`Bars of ${t(big, 'big')} and ${t(small, 'small')}; the difference is ${t(big - small, 'diff')}`}>
      <rect className="bar big" width={w} height={h} rx={14} />
      <text className="bar-t" x={w / 2} y={h / 2 + 15} textAnchor="middle">{t(big, 'big')}</text>
      <rect className="bar small" y={h + gap} width={small * u} height={h} rx={14} />
      <text className="bar-t" x={(small * u) / 2} y={h + gap + h / 2 + 15} textAnchor="middle">{t(small, 'small')}</text>
      <rect className="bar diff" x={small * u + 4} y={h + gap} width={(big - small) * u - 4} height={h} rx={14} />
      <text className="bar-t diff" x={small * u + ((big - small) * u) / 2 + 2} y={h + gap + h / 2 + 15} textAnchor="middle">{t(big - small, 'diff')}</text>
    </svg>
  );
}

/** A small, fixed-size picture of towers, for the Concepts page and the dock. */
export function MiniTowers({ ns, unit = 14 }: { ns: number[]; unit?: number }) {
  const h = Math.max(...ns);
  return (
    <svg width={ns.length * unit * 1.5} height={h * unit} viewBox={`0 0 ${ns.length * 1.5 * unit} ${h * unit}`} aria-hidden="true">
      {ns.flatMap((n, i) => tower(n, i * 1.5, i * 100).map((b) => (
        <rect key={b.id} x={b.x * unit + 0.5} y={(h - b.y - 1) * unit + 0.5} width={unit - 1} height={unit - 1} rx={unit * 0.15} fill={b.fill} stroke={b.border} strokeWidth={1} />
      )))}
    </svg>
  );
}

/** A cup, for prompts: "what's under the cup?" */
export const CupIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M14 10h20l6 32H8z" fill="#E8E4F7" stroke="#8F8AB5" strokeWidth="3" strokeLinejoin="round" />
    <rect x="19" y="4" width="10" height="7" rx="3" fill="#E8E4F7" stroke="#8F8AB5" strokeWidth="3" />
  </svg>
);
