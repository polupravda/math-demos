import { darken, tenStyle, UNIT } from '../../characters/palette';
import { OneIcon, TenIcon } from '../../kid/icons';

/*
 * Break a ten, make a ten: an interactive picture for renaming (regrouping).
 *
 * The number stands as tens (columns of ten) and loose ones (rows of five, a gap away). Tapping a ten breaks it:
 * its ten blocks slide over to the loose ones and turn into ones. Tapping the loose ones, when there are at least
 * ten of them, makes a ten: ten of them slide into a new column. Every block is its own element with a stable key,
 * so CSS transitions move it from its old place to its new one. Under the picture, the number stays the same while
 * the tens and ones change: "45 = 3 tens + 15 ones".
 */

export interface Regroup {
  /** Each ten is the ids of its ten blocks. */
  tens: number[][];
  /** Ids of the loose ones. */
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

const U = 40, GAP = 6;

interface Props {
  value: Regroup;
  onChange: (v: Regroup) => void;
  disabled: boolean;
  verdict?: 'right' | 'wrong' | null;
  /** Room to keep in the picture, so nothing jumps: the most tens and the most ones there can be. */
  room: { tens: number; ones: number };
}

export default function RegroupInput({ value, onChange, disabled, verdict, room }: Props) {
  const t = value.tens.length, o = value.ones.length, n = t * 10 + o;
  const onesX = (room.tens + 1) * (U + GAP);
  const onesRows = Math.ceil(room.ones / 5);
  const W = onesX + 5 * U, H = Math.max(10, onesRows) * U;

  type Spot = { id: number; x: number; y: number; fill: string; border: string; ten: number | null };
  const spots: Spot[] = [];
  value.tens.forEach((ids, i) => {
    const style = tenStyle(Math.max(1, t), i);
    ids.forEach((id, k) => spots.push({ id, x: i * (U + GAP), y: H - (k + 1) * U, fill: style.fill, border: style.border, ten: i }));
  });
  value.ones.forEach((id, k) => spots.push({ id, x: onesX + (k % 5) * U, y: H - (Math.floor(k / 5) + 1) * U, fill: UNIT[1], border: darken(UNIT[1]), ten: null }));
  spots.sort((a, b) => a.id - b.id); // the same order every time, so React keeps each block's element

  const tap = (s: Spot) => {
    if (disabled) return;
    if (s.ten !== null) onChange(breakTen(value, s.ten));
    else if (o >= 10) onChange(makeTen(value));
  };

  return (
    <div className={`rg${verdict ? ` ${verdict}` : ''}`}>
      <svg className="rg-pic" viewBox={`-4 -4 ${W + 8} ${H + 8}`} role="img" aria-label={`${t} tens and ${o} ones`}>
        {spots.map((s) => (
          <rect
            key={s.id}
            className={`rg-block${s.ten !== null || o >= 10 ? ' tappable' : ''}`}
            width={U - 3}
            height={U - 3}
            rx={5}
            style={{ transform: `translate(${s.x + 1.5}px, ${s.y + 1.5}px)`, fill: s.fill, stroke: s.border }}
            onClick={() => tap(s)}
          />
        ))}
      </svg>
      <p className="rg-sum" aria-live="polite">
        <b className="q-num">{n}</b> <span className="q-op">=</span>
        <span className="qty"><b>{t}</b><TenIcon className="q-ten" /></span> <span className="q-op">+</span>
        <span className="qty"><b>{o}</b><OneIcon className="q-one" /></span>
      </p>
      <div className="rg-actions">
        <button className="rg-btn" disabled={disabled || t === 0} onClick={() => onChange(breakTen(value))} aria-label="Break a ten into ones">
          <TenIcon size={34} /><span className="q-op">→</span><b>10</b><OneIcon size={22} />
        </button>
        <button className="rg-btn" disabled={disabled || o < 10} onClick={() => onChange(makeTen(value))} aria-label="Make a ten from ten ones">
          <b>10</b><OneIcon size={22} /><span className="q-op">→</span><TenIcon size={34} />
        </button>
      </div>
    </div>
  );
}
