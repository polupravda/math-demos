import { useEffect, useRef, useState } from 'react';
import { darken, tenStyle, UNIT } from '../../characters/palette';
import { useDrag } from '../../kid/drag';
import { OneIcon, TenIcon } from '../../kid/icons';

/*
 * Break a ten, make a ten: an interactive picture for renaming (regrouping).
 *
 * The number stands as tens (columns of ten) and ones (rows of five, a gap away). Under the picture its number
 * sentence is written: "35 = 3 tens + 5 ones". Dragging a ten over to the ones breaks it: its ten blocks land among
 * the ones and turn into ones. Picking up the ones, when there are at least ten of them, picks up ten of them, and
 * dragging them over to the tens makes a ten. Dropped anywhere else, the blocks glide back.
 *
 * Doing what the task says isn't the point; seeing that the number doesn't change is. But every task has one action,
 * so the level comes in pairs of tasks. First the child changes the blocks ("act"). Then, in the next task, the blocks
 * stand as they were left and a second sentence is written under the first, lined up with it, with the number blank:
 * "? = 2 tens + 15 ones" ("ask"). The child types how many blocks there are now. After checking (or "Show me"), the
 * blocks are counted one ten and one block at a time, 10, 20, 21 … 35, and both sentences start with the same 35.
 *
 * In the "act" task the sentence follows the change too, once the blocks have moved: when a ten breaks, a "1 ten"
 * chip pops out of the tens (5 → 4, with a little drop), flies over to the ones, turns into "10 ones" on the way,
 * and lands on them with a bounce (1 → 11, in green). Making a ten runs the other way. The number itself, 51, stays.
 *
 * There are no buttons and no written instructions: the child drags the blocks themselves (src/kid/drag.ts), and
 * only the blocks that can change can be picked up. Nothing moves by itself.
 *
 * Every block is its own element with a stable key, so CSS transitions move it from its old place to its new one.
 */

export interface Regroup {
  /** Each ten is the ids of its ten blocks. */
  tens: number[][];
  /** Ids of the ones. */
  ones: number[];
}

/** A number as `t` tens and `o` ones, with block ids that stay with each block when it moves. */
export function regroupOf(t: number, o: number): Regroup {
  return {
    tens: Array.from({ length: t }, (_, i) => Array.from({ length: 10 }, (_, k) => i * 10 + k)),
    ones: Array.from({ length: o }, (_, k) => 1000 + k),
  };
}

export const breakTen = (v: Regroup, i = v.tens.length - 1): Regroup =>
  i < 0 || i >= v.tens.length ? v : { tens: v.tens.filter((_, k) => k !== i), ones: [...v.ones, ...v.tens[i]] };

export const makeTen = (v: Regroup): Regroup =>
  v.ones.length < 10 ? v : { tens: [...v.tens, v.ones.slice(0, 10)], ones: v.ones.slice(10) };

/** The picture, plus what the child says the number is now. */
export interface RegroupAnswer {
  blocks: Regroup;
  typed: string;
}

const U = 40, GAP = 6;
const TEN_MS = 700, ONE_MS = 170;
/** The numbers wait for the blocks to finish moving (0.8 s in kid.css), then the chip flies for FLY_MS. */
const NUMBERS_AFTER_MS = 850, FLY_MS = 950, SETTLE_MS = 900;

/** A chip flying from the tens to the ones (a ten broken) or back (a ten made), in "act" tasks. */
interface Flight { dir: 'break' | 'make'; phase: 'fly' | 'land'; x: number; y: number; dx: number; id: number }

interface Props {
  value: RegroupAnswer;
  onChange: (v: RegroupAnswer) => void;
  disabled: boolean;
  onSubmit?: () => void;
  verdict?: 'right' | 'wrong' | null;
  /** How the number stood at the start. */
  start: Regroup;
  /** How many tens the task asks for; the blocks can only be changed towards it. */
  target: number;
  /** Room to keep in the picture, so nothing jumps: the most tens and the most ones there can be. */
  room: { tens: number; ones: number };
  /**
   * The two kinds of task, one action each. "act": change the blocks (break a ten, or make one). "ask": the blocks
   * have already been changed, and the child says how many there are now.
   */
  mode: 'act' | 'ask';
}

const Qty = ({ n, of }: { n: number; of: 'ten' | 'one' }) => (
  <span className="qty"><b key={n}>{n}</b>{of === 'ten' ? <TenIcon className="q-ten" /> : <OneIcon className="q-one" />}</span>
);

export default function RegroupInput({ value, onChange, disabled, onSubmit, verdict, start, target, room, mode }: Props) {
  const { blocks } = value;
  const t = blocks.tens.length, o = blocks.ones.length, n = t * 10 + o;
  const t0 = start.tens.length, o0 = start.ones.length;
  const breaking = target < t0;
  const done = mode === 'ask' && t === target;

  // "act" tasks: the first sentence follows the blocks, with a chip flying from the part that loses to the part that
  // gains. `shown` is what the sentence says at the moment.
  const [shown, setShown] = useState({ t, o });
  const [flight, setFlight] = useState<Flight | null>(null);
  const prev = useRef({ t, o });
  const lines = useRef<HTMLDivElement>(null), tensQty = useRef<HTMLSpanElement>(null), onesQty = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (mode !== 'act') return;
    const p = prev.current;
    prev.current = { t, o };
    if (p.t === t && p.o === o) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setShown({ t, o }); return; }
    const dir = t < p.t ? 'break' : 'make';
    const id = Date.now();
    const timers = [
      window.setTimeout(() => {
        const box = lines.current?.getBoundingClientRect();
        const from = (dir === 'break' ? tensQty : onesQty).current?.getBoundingClientRect();
        const to = (dir === 'break' ? onesQty : tensQty).current?.getBoundingClientRect();
        if (!box || !from || !to) { setShown({ t, o }); return; }
        setFlight({ dir, phase: 'fly', id, x: from.left + from.width / 2 - box.left, y: from.top - box.top, dx: to.left + to.width / 2 - (from.left + from.width / 2) });
        // The part the chip leaves loses it straight away.
        setShown(dir === 'break' ? { t, o: p.o } : { t: p.t, o });
      }, NUMBERS_AFTER_MS),
      // It lands: the other part gains.
      window.setTimeout(() => { setShown({ t, o }); setFlight((f) => (f && f.id === id ? { ...f, phase: 'land' } : f)); }, NUMBERS_AFTER_MS + FLY_MS),
      window.setTimeout(() => setFlight((f) => (f && f.id === id ? null : f)), NUMBERS_AFTER_MS + FLY_MS + SETTLE_MS),
    ];
    return () => timers.forEach((k) => window.clearTimeout(k));
  }, [t, o, mode]);
  const loses = (part: 'tens' | 'ones') => flight?.phase === 'fly' && (flight.dir === 'break') === (part === 'tens');
  const gains = (part: 'tens' | 'ones') => flight?.phase === 'land' && (flight.dir === 'break') === (part === 'ones');
  const first = mode === 'act' ? shown : { t: t0, o: o0 }; // the second sentence and its answer field show in "ask" tasks only
  const field = useRef<HTMLInputElement>(null);

  // Counting, once the answer is in: the tens one at a time (10, 20 …), then the ones (21, 22 …).
  const finished = disabled && done && value.typed === String(n);
  const [counted, setCounted] = useState(0);
  useEffect(() => {
    if (!finished) { setCounted(0); return; }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setCounted(t + o); return; }
    let k = 0, timer = 0;
    const tick = () => {
      k++;
      setCounted(k);
      if (k < t + o) timer = window.setTimeout(tick, k < t ? TEN_MS : ONE_MS);
    };
    timer = window.setTimeout(tick, 400);
    return () => window.clearTimeout(timer);
  }, [finished, t, o]);
  const running = Math.min(counted, t) * 10 + Math.max(0, counted - t);

  // The answer field gets the focus as soon as it appears, and again after "Try again".
  useEffect(() => {
    if (done && !disabled && !verdict) { field.current?.focus({ preventScroll: true }); field.current?.select(); }
  }, [done, disabled, verdict]);

  const onesX = (room.tens + 1) * (U + GAP);
  const onesRows = Math.ceil(room.ones / 5);
  const W = onesX + 5 * U, H = Math.max(10, onesRows) * U;

  type Spot = { id: number; x: number; y: number; fill: string; border: string; ten: number | null; lit: boolean };
  const spots: Spot[] = [];
  blocks.tens.forEach((ids, i) => {
    const style = tenStyle(Math.max(1, t), i);
    ids.forEach((id, k) => spots.push({ id, x: i * (U + GAP), y: H - (k + 1) * U, fill: style.fill, border: style.border, ten: i, lit: i < counted }));
  });
  blocks.ones.forEach((id, k) => spots.push({ id, x: onesX + (k % 5) * U, y: H - (Math.floor(k / 5) + 1) * U, fill: UNIT[1], border: darken(UNIT[1]), ten: null, lit: t + k < counted }));
  spots.sort((a, b) => a.id - b.id); // the same order every time, so React keeps each block's element

  const canBreak = mode === 'act' && !disabled && breaking && t > target;
  const canMake = mode === 'act' && !disabled && !breaking && t < target && o >= 10;
  const set = (b: Regroup) => onChange({ blocks: b, typed: '' });
  // A ten is picked up whole; picking up the ones picks up the ten of them that will become a ten.
  const grab = (s: Spot) => (s.ten !== null && canBreak ? blocks.tens[s.ten] : s.ten === null && canMake ? blocks.ones.slice(0, 10) : null);
  const { drag, start: pickUp, offset } = useDrag((ids, at) => {
    const ten = blocks.tens.findIndex((t10) => t10.includes(ids[0]));
    if (ten >= 0) { if (at.x > onesX - U) set(breakTen(blocks, ten)); }
    else if (at.x < onesX - GAP) set(makeTen(blocks));
  });

  return (
    <div className={`rg${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <p className="rg-count" aria-live="polite">{counted > 0 && <b key={counted}>{running}</b>}</p>
      <svg className="rg-pic" viewBox={`-4 -4 ${W + 8} ${H + 8}`} role="img" aria-label={`${t} tens and ${o} ones`}>
        {spots.map((s) => {
          const g = grab(s);
          const o = offset(s.id);
          return (
            <rect
              key={s.id}
              className={`rg-block${g ? ' grabbable' : ''}${o.held ? ' held hidden' : ''}${s.lit ? ' lit' : ''}`}
              width={U - 3}
              height={U - 3}
              rx={5}
              style={{ transform: `translate(${s.x + 1.5 + o.dx}px, ${s.y + 1.5 + o.dy}px)`, fill: s.fill, stroke: s.border }}
              onPointerDown={g ? (e) => pickUp(e, g) : undefined}
            />
          );
        })}
        {/* The blocks being carried, drawn on top of everything (see BrickPicture in part-whole/Towers.tsx). */}
        {drag && spots.filter((s) => drag.ids.includes(s.id)).map((s) => (
          <rect key={`held${s.id}`} className="rg-block held" width={U - 3} height={U - 3} rx={5} aria-hidden="true"
            style={{ transform: `translate(${s.x + 1.5 + drag.dx}px, ${s.y + 1.5 + drag.dy}px)`, fill: s.fill, stroke: s.border }} />
        ))}
      </svg>

      {/* Before and after, lined up: the number, its tens and its ones. */}
      <div className="rg-lines" ref={lines}>
        <b className="q-num rg-n">{t0 * 10 + o0}</b><span className="q-op q-eq">=</span>
        <span ref={tensQty} className={`rg-part${loses('tens') ? ' lose' : ''}${gains('tens') ? ' gain' : ''}`}><Qty n={first.t} of="ten" /></span>
        <span className="q-op">+</span>
        <span ref={onesQty} className={`rg-part${loses('ones') ? ' lose' : ''}${gains('ones') ? ' gain' : ''}`}><Qty n={first.o} of="one" /></span>
        {flight?.phase === 'fly' && (
          <span key={flight.id} className="rg-chip" style={{ left: flight.x, top: flight.y, ['--dx' as string]: `${flight.dx}px` }} aria-hidden="true">
            <span className="rg-chip-arc">
              <span className="rg-chip-from qty">{flight.dir === 'break' ? <><b>1</b><TenIcon className="q-ten" /></> : <><b>10</b><OneIcon className="q-one" /></>}</span>
              <span className="rg-chip-to qty">{flight.dir === 'break' ? <><b>10</b><OneIcon className="q-one" /></> : <><b>1</b><TenIcon className="q-ten" /></>}</span>
            </span>
          </span>
        )}
        <span className={`rg-after${done ? ' shown' : ''}`}>
          <input
            ref={field}
            className={`rg-field${verdict ? ` ${verdict}` : ''}`}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={2}
            placeholder="?"
            aria-label="How many blocks now?"
            value={value.typed}
            disabled={disabled || !done}
            tabIndex={done ? 0 : -1}
            onChange={(e) => onChange({ blocks, typed: e.target.value.replace(/\D/g, '').slice(0, 2) })}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); } }}
          />
        </span>
        <span className={`q-op q-eq rg-after${done ? ' shown' : ''}`}>=</span>
        <span className={`rg-after${done ? ' shown' : ''}`}><Qty n={t} of="ten" /></span>
        <span className={`q-op rg-after${done ? ' shown' : ''}`}>+</span>
        <span className={`rg-after${done ? ' shown' : ''}`}><Qty n={o} of="one" /></span>
      </div>

    </div>
  );
}
