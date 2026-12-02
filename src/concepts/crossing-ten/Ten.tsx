import { useEffect, useRef, type ReactNode } from 'react';
import { darken, TEN_WHITE, UNIT } from '../../characters/palette';
import { range } from '../../kid/drag';
import { BrickPicture, far, topOff, tower, towerColour, type Brick, type BrickDrop, type Label } from '../part-whole/Towers';
import { Eq, Op, Side } from '../../practice/Equation';

/*
 * Pictures for "Crossing ten", built from the towers of Part-whole (a number up to 10 stands as one tower in its
 * character's colours; a part that steps out takes its own colours).
 *
 *   FillTen     the first number stands in a ten frame (a column of ten places), the second beside it. Drag blocks
 *               from the second tower into the frame (a block picked up brings the ones above it; only as many as
 *               fit go in, the rest glide back); when the ten is full it turns into Ten (white with a red outline)
 *               and "8 + 5 = 10 + 3" is written. Then: how many in all?
 *   BackToTen   a teen number as a ten and its ones. Drag blocks away: the ones first, then blocks of the ten (the
 *               ten can't be picked up while there are ones). Then: "13 − 5 = 10 − 2 = ?"
 *   NearDouble  two towers, one a block taller. Drag the block that sticks out to the side: "6 + 7 = 6 + 6 + 1".
 *
 * Everything moves by dragging (src/kid/drag.ts), and blocks glide to their places when they're let go; nothing moves
 * by itself. Blocks can always be dragged back.
 *
 * Every task has one action, so each picture has two modes (src/practice/pairs.ts): `ask: false` the child changes
 * the blocks; `ask: true` the blocks stand as they were left and the child types what came of it.
 */

type Verdict = 'right' | 'wrong' | null | undefined;
const COL = 1.7; // one block plus the gap between towers
const LIFT = 1.6; // a block taken away rises and fades

/** How many blocks the child moved (or took away), and the number they say comes of it. */
export interface Moved { n: number; typed: string }
/** Where the child cut (null before cutting), and the number they say comes of it. */
export interface Cut { at: number | null; typed: string }

interface Props<V> { value: V; onChange: (v: V) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }

/** A part of the sentence that appears once it's true. */
const Later = ({ when, children }: { when: boolean; children: ReactNode }) => <span className={`ct-later rg-after${when ? ' shown' : ''}`}>{children}</span>;

/** The answer blank at the end of the sentence: takes the focus as soon as it's needed, and again after "Try again". */
function Field({ value, onChange, open, disabled, onSubmit, verdict, finished }: {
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

const tenSlots = (o: number, x = 0) => Array.from({ length: 10 }, (_, k) => ({ x, y: k, o }));

/**
 * Whole tens standing on the left of a picture (P1.5: 38 + 5 is three tens, then 8 in a ten frame and 5 beside it).
 * They're plain tens, all alike (white with Ten's red outline), since every ten is worth the same ("Same look, same
 * thing" in docs/design-decisions.md), and they can't be picked up. Their ids start at 300.
 */
const wholeTens = (tens: number): Brick[] =>
  Array.from({ length: tens * 10 }, (_, k): Brick => ({ id: 300 + k, x: Math.floor(k / 10) * COL, y: k % 10, ...towerColour(10, k % 10) }));
const shift = (bricks: Brick[], dx: number) => bricks.map((b) => ({ ...b, x: b.x + dx }));

/* ---------- fill the ten ---------- */

/** The blocks of a ten frame holding `a`, with `b` beside it, after `m` blocks of b have hopped in (top ones first). */
function fillBricks(a: number, b: number, m: number): Brick[] {
  const full = a + m === 10;
  return [
    ...Array.from({ length: a }, (_, k): Brick => ({ id: k, x: 0, y: k, ...(full ? towerColour(10, k) : towerColour(a, k)) })),
    ...Array.from({ length: b }, (_, k): Brick => {
      const hop = b - 1 - k; // 0 for the top block, which hops first
      if (hop < m) return { id: 100 + k, x: 0, y: a + hop, ...(full ? towerColour(10, 0) : towerColour(b, k)) };
      return { id: 100 + k, x: COL, y: k, ...towerColour(b - m, k) };
    }),
  ];
}

export function FillTen({ a, b, tens = 0, ask, value, onChange, disabled, onSubmit, verdict }: { a: number; b: number; tens?: number; ask: boolean } & Props<Moved>) {
  const m = value.n, full = a + m === 10, left = b - m;
  const dx = tens * COL; // room for whole tens on the left
  const finished = disabled && ask && value.typed === String(tens * 10 + a + b);
  const labels: Label[] = [
    ...(tens ? [{ id: 't', x: (tens * COL - (COL - 1)) / 2, text: String(tens * 10), o: 1 }] : []),
    { id: 'a', x: dx + 0.5, text: String(a + m), o: 1 },
    { id: 'b', x: dx + COL + 0.5, text: String(left), o: left > 0 ? 1 : 0 },
  ];
  // Block 100 + k of the second tower is the (b − 1 − k)th to go in: the top one first, at the bottom of the gap.
  const hop = (id: number) => b - 1 - (id - 100);
  const grab = (id: number) => {
    if (disabled || ask || id < 100 || id >= 300) return null;
    if (hop(id) < m) return range(100 + b - m, id + 1); // in the frame: it and the blocks that went in after it (above it)
    return range(id, 100 + b - m); // in the tower: it and the blocks above it
  };
  const onDrop: BrickDrop = (ids, at) => {
    const overFrame = at.x < dx + (1 + COL) / 2 && at.x > dx - 0.5;
    if (hop(ids[0]) < m) { if (!overFrame) onChange({ n: m - ids.length, typed: '' }); }
    else if (overFrame) onChange({ n: m + Math.min(ids.length, 10 - a - m), typed: '' });
  };
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <BrickPicture bricks={[...wholeTens(tens), ...shift(fillBricks(a, b, m), dx)]} labels={labels} slots={tenSlots(full ? 0 : 1, dx)} size={{ w: dx + COL + 1, h: 10 }} grab={grab} onDrop={onDrop}
        title={`${tens ? `${tens} tens, ` : ''}${a} in a ten frame and ${b} beside it`} />
      <p className="tw-sum ct-sum" aria-live="polite">
        <Side><b>{tens * 10 + a}</b> <Op>+</Op> <b>{b}</b></Side>
        <Later when={full}><Eq /> <Side><b className="rg-n">{tens * 10 + 10}</b> <Op>+</Op> <b>{left}</b></Side></Later>
        <Later when={ask && full}>
          <Eq /> <Field value={value.typed} onChange={(t) => onChange({ ...value, typed: t })} open={ask && full} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} />
        </Later>
      </p>
    </div>
  );
}

/* ---------- take it back to ten ---------- */

function backBricks(n: number, t: number): Brick[] {
  const o = n - 10, t1 = Math.min(t, o), t2 = Math.max(0, t - o);
  const tenLeft = 10 - t2, onesLeft = o - t1;
  return [
    ...Array.from({ length: 10 }, (_, k): Brick => k < tenLeft
      ? { id: k, x: 0, y: k, ...(t2 === 0 ? towerColour(10, k) : towerColour(tenLeft, k)) }
      : { id: k, x: 0, y: k + LIFT, o: 0.18, ...towerColour(10, k) }),
    ...Array.from({ length: o }, (_, k): Brick => k < onesLeft
      ? { id: 100 + k, x: COL, y: k, ...towerColour(onesLeft, k) }
      : { id: 100 + k, x: COL, y: k + LIFT, o: 0.18, ...towerColour(o, k) }),
  ];
}

export function BackToTen({ n, take, tens = 0, ask, value, onChange, disabled, onSubmit, verdict }: { n: number; take: number; tens?: number; ask: boolean } & Props<Moved>) {
  const o = n - 10, t = value.n;
  const t1 = Math.min(t, o), t2 = Math.max(0, t - o);
  const dx = tens * COL, whole = tens * 10 + n; // whole tens stand on the left (P1.5: 43 − 5)
  const finished = disabled && ask && value.typed === String(whole - take);
  const labels: Label[] = [
    ...(tens ? [{ id: 't', x: (tens * COL - (COL - 1)) / 2, text: String(tens * 10), o: 1 }] : []),
    { id: 'ten', x: dx + 0.5, text: String(10 - t2), o: 1 },
    { id: 'ones', x: dx + COL + 0.5, text: String(o - t1), o: o - t1 > 0 ? 1 : 0 },
  ];
  // The order blocks go in: the ones from the top down, then the ten from the top down. The first t are gone.
  const idx = (id: number) => (id >= 100 ? o - 1 - (id - 100) : o + 9 - id);
  const idOf = (j: number) => (j < o ? 100 + o - 1 - j : 9 - (j - o));
  // The ones go first: blocks of the ten can only be picked up once the ones are all gone. A block taken away can be
  // dragged back, and brings back the blocks taken after it.
  const grab = (id: number) => {
    if (disabled || ask || id >= 300) return null;
    const j = idx(id);
    if (j < t) return range(j, t).map(idOf);
    if (id >= 100 ? t1 < o : t1 === o) return range(t, j + 1).map(idOf); // it and the blocks above it
    return null;
  };
  const onDrop: BrickDrop = (ids, _at, moved) => {
    if (!far(moved)) return;
    const j = idx(ids[0]);
    onChange({ n: j < t ? j : t + ids.length, typed: '' });
  };
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <BrickPicture bricks={[...wholeTens(tens), ...shift(backBricks(n, t), dx)]} labels={labels} size={{ w: dx + COL + 1, h: 10 + LIFT }} grab={grab} onDrop={onDrop}
        title={`${whole}: ${tens ? `${tens + 1} tens` : 'a ten'} and ${o} ones`} />
      <p className="tw-sum ct-sum" aria-live="polite">
        <Side><b className="rg-n">{whole}</b> <Op>−</Op> <b>{take}</b></Side>
        <Later when={ask}><Eq /> <Side><b>{tens * 10 + 10}</b> <Op>−</Op> <b>{take - o}</b></Side></Later>
        <Later when={ask}>
          <Eq /> <Field value={value.typed} onChange={(v) => onChange({ ...value, typed: v })} open={ask} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} />
        </Later>
      </p>
    </div>
  );
}

/* ---------- one more than a double ---------- */

export function NearDouble({ s, ask, value, onChange, disabled, onSubmit, verdict }: { s: number; ask: boolean } & Props<Cut>) {
  const tall = s + 1, keep = value.at;
  const xt = COL, xc = 2 * COL;
  const finished = disabled && ask && value.typed === String(s + tall);
  const bricks: Brick[] = [
    ...tower(s, 0, 100),
    ...Array.from({ length: tall }, (_, k): Brick => {
      if (keep === null) return { id: k, x: xt, y: k, ...towerColour(tall, k) };
      return k < keep ? { id: k, x: xt, y: k, ...towerColour(keep, k) } : { id: k, x: xc, y: k - keep, ...towerColour(tall - keep, k - keep) };
    }),
  ];
  const labels: Label[] = [
    { id: 's', x: 0.5, text: String(s), o: 1 },
    { id: 't', x: xt + 0.5, text: String(keep ?? tall), o: 1 },
    { id: 'c', x: xc + 0.5, text: keep === null ? '' : String(tall - keep), o: keep === null ? 0 : 1 },
  ];
  const drag = topOff({ n: tall, keep, pieceX: xc, enabled: !disabled && !ask, set: (at) => onChange({ at, typed: '' }) });
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: xc + 1, h: tall }} {...drag}
        title={`Towers of ${s} and ${tall}`} />
      <p className="tw-sum ct-sum" aria-live="polite">
        <Side><b>{s}</b> <Op>+</Op> <b>{tall}</b></Side>
        <Later when={keep !== null}><Eq /> <Side><b>{s}</b> <Op>+</Op> <b>{keep ?? ''}</b> <Op>+</Op> <b>{keep === null ? '' : tall - keep}</b></Side></Later>
        <Later when={ask && keep !== null}>
          <Eq /> <Field value={value.typed} onChange={(v) => onChange({ ...value, typed: v })} open={ask && keep !== null} disabled={disabled} onSubmit={onSubmit} verdict={verdict} finished={finished} />
        </Later>
      </p>
    </div>
  );
}

/* ---------- pictures to answer from ---------- */

/**
 * `a` in a ten frame and `b` beside it. Unfilled: nothing moved yet. `filled`: the ten is already full and the rest of
 * b stands beside it under a "?", for "8 + 5 = 10 + ?". (An unfilled frame there reads as if the question were about
 * its empty places.)
 */
export function TenFramePicture({ a, b, filled = false }: { a: number; b: number; filled?: boolean }) {
  const labels: Label[] = filled
    ? [{ id: 'a', x: 0.5, text: '10', o: 1 }, { id: 'b', x: COL + 0.5, text: '?', o: 1 }]
    : [{ id: 'a', x: 0.5, text: String(a), o: 1 }, { id: 'b', x: COL + 0.5, text: String(b), o: 1 }];
  return <BrickPicture bricks={fillBricks(a, b, filled ? 10 - a : 0)} labels={labels} slots={tenSlots(filled ? 0 : 1)} size={{ w: COL + 1, h: 10 }}
    title={filled ? `A full ten, and the rest of ${b} beside it` : `${a} in a ten frame and ${b} beside it`} />;
}

/** A teen number as a ten and its ones. */
export function TeenPicture({ n }: { n: number }) {
  const labels: Label[] = [{ id: 'ten', x: 0.5, text: '10', o: 1 }, { id: 'ones', x: COL + 0.5, text: String(n - 10), o: 1 }];
  return <BrickPicture bricks={backBricks(n, 0)} labels={labels} size={{ w: COL + 1, h: 10 }} title={`${n}: a ten and ${n - 10} ones`} />;
}

/** A small ten frame filled with 8 and 2 more, and 3 beside it: for the Concepts page and the dock. */
export function MiniTen({ unit = 8 }: { unit?: number }) {
  const cell = (x: number, y: number, fill: string, border: string, key: string) =>
    <rect key={key} x={x * unit + 0.5} y={(9 - y) * unit + 0.5} width={unit - 1} height={unit - 1} rx={unit * 0.18} fill={fill} stroke={border} strokeWidth={1} />;
  return (
    <svg width={unit * 2.6} height={unit * 10} viewBox={`0 0 ${unit * 2.6} ${unit * 10}`} aria-hidden="true">
      {Array.from({ length: 8 }, (_, k) => cell(0, k, UNIT[8], darken(UNIT[8]), `a${k}`))}
      {[8, 9].map((k) => cell(0, k, UNIT[5], darken(UNIT[5]), `m${k}`))}
      {[0, 1, 2].map((k) => cell(1.6, k, UNIT[5], darken(UNIT[5]), `b${k}`))}
      <rect x={0.5} y={0.5} width={unit - 1} height={unit * 10 - 1} rx={unit * 0.2} fill="none" stroke={TEN_WHITE.border} strokeWidth={1} strokeDasharray="2 2" opacity={0.5} />
    </svg>
  );
}
