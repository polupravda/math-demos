import { useEffect, useRef, useState } from 'react';
import { darken, tenStyle, UNIT } from '../../characters/palette';
import { OneIcon, TenIcon } from '../../kid/icons';

/*
 * Break a ten, make a ten: an interactive picture for renaming (regrouping).
 *
 * The number stands as tens (columns of ten) and ones (rows of five, a gap away). Under the picture its number
 * sentence is written: "35 = 3 tens + 5 ones". Tapping a ten breaks it: its ten blocks slide over to the ones and
 * turn into ones. Tapping the ones, when there are at least ten of them, makes a ten.
 *
 * Doing what the task says isn't the point; seeing that the number doesn't change is. But every task has one action,
 * so the level comes in pairs of tasks. First the child changes the blocks ("act"). Then, in the next task, the blocks
 * stand as they were left and a second sentence is written under the first, lined up with it, with the number blank:
 * "? = 2 tens + 15 ones" ("ask"). The child types how many blocks there are now. After checking (or "Show me"), the
 * blocks are counted one ten and one block at a time, 10, 20, 21 … 35, and both sentences start with the same 35.
 *
 * There are no buttons and no written instructions: the child taps the blocks themselves (a ten to break it, the ones
 * to make a ten), and only the blocks that can change answer a tap.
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
  <span className="qty"><b>{n}</b>{of === 'ten' ? <TenIcon className="q-ten" /> : <OneIcon className="q-one" />}</span>
);

export default function RegroupInput({ value, onChange, disabled, onSubmit, verdict, start, target, room, mode }: Props) {
  const { blocks } = value;
  const t = blocks.tens.length, o = blocks.ones.length, n = t * 10 + o;
  const t0 = start.tens.length, o0 = start.ones.length;
  const breaking = target < t0;
  const done = mode === 'ask' && t === target; // the second sentence and its answer field show in "ask" tasks only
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
  const tap = (s: Spot) => {
    if (s.ten !== null && canBreak) set(breakTen(blocks, s.ten));
    else if (s.ten === null && canMake) set(makeTen(blocks));
  };

  return (
    <div className={`rg${verdict ? ` ${verdict}` : ''}${finished ? ' finished' : ''}`}>
      <p className="rg-count" aria-live="polite">{counted > 0 && <b key={counted}>{running}</b>}</p>
      <svg className="rg-pic" viewBox={`-4 -4 ${W + 8} ${H + 8}`} role="img" aria-label={`${t} tens and ${o} ones`}>
        {spots.map((s) => (
          <rect
            key={s.id}
            className={`rg-block${(s.ten !== null && canBreak) || (s.ten === null && canMake) ? ' tappable' : ''}${s.lit ? ' lit' : ''}`}
            width={U - 3}
            height={U - 3}
            rx={5}
            style={{ transform: `translate(${s.x + 1.5}px, ${s.y + 1.5}px)`, fill: s.fill, stroke: s.border }}
            onClick={() => tap(s)}
          />
        ))}
      </svg>

      {/* Before and after, lined up: the number, its tens and its ones. */}
      <div className="rg-lines">
        <b className="q-num rg-n">{t0 * 10 + o0}</b><span className="q-op">=</span><Qty n={t0} of="ten" /><span className="q-op">+</span><Qty n={o0} of="one" />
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
        <span className={`q-op rg-after${done ? ' shown' : ''}`}>=</span>
        <span className={`rg-after${done ? ' shown' : ''}`}><Qty n={t} of="ten" /></span>
        <span className={`q-op rg-after${done ? ' shown' : ''}`}>+</span>
        <span className={`rg-after${done ? ' shown' : ''}`}><Qty n={o} of="one" /></span>
      </div>

    </div>
  );
}
