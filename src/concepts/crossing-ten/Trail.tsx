import { Fragment, useEffect, useRef, type KeyboardEvent } from 'react';
import { int } from '../../practice/random';

/*
 * Operation trails (docs/curriculum.md, §4; Beast Academy has a similar style): circles joined by arrows, each arrow
 * saying what to do ("+5", "−7"). Start at the first circle, follow the arrows, and write what you get in each circle.
 * Later trails hide a number on an arrow, or the start (work backwards).
 *
 * The answer is one list of strings: the circles first, then the arrows' numbers.
 */

export interface Trail {
  /** The numbers in the circles. */
  nodes: number[];
  /** What each arrow adds (positive) or takes away (negative). */
  ops: number[];
  givenNodes: boolean[];
  givenOps: boolean[];
}

/** Every value of a trail as the answer list: circles, then arrows' numbers (without the sign). */
export const trailSolution = (t: Trail) => [...t.nodes.map(String), ...t.ops.map((k) => String(Math.abs(k)))];
export const trailInitial = (t: Trail) => trailSolution(t).map((v, i) => (i < t.nodes.length ? t.givenNodes[i] : t.givenOps[i - t.nodes.length]) ? v : '');

/**
 * A trail of `len` circles within 1–20. With `cross`, every step crosses ten: from below ten it adds past it, from
 * above it takes away past it. Without, the numbers stay under ten and only add (for the first starters).
 */
export function makeTrail(len: number, cross = true): { nodes: number[]; ops: number[] } {
  if (!cross) {
    const nodes = [int(1, 4)], ops: number[] = [];
    while (nodes.length < len) {
      const cur = nodes[nodes.length - 1];
      const k = int(1, Math.max(1, Math.min(4, 9 - cur)));
      ops.push(k); nodes.push(cur + k);
    }
    return nodes[len - 1] <= 10 ? { nodes, ops } : makeTrail(len, false);
  }
  const nodes = [Math.random() < 0.6 ? int(4, 9) : int(11, 16)], ops: number[] = [];
  while (nodes.length < len) {
    const cur = nodes[nodes.length - 1];
    const k = cur < 10 ? int(11 - cur, Math.min(9, 20 - cur)) : cur > 10 ? -int(cur - 9, Math.min(9, cur - 1)) : (Math.random() < 0.5 ? 1 : -1) * int(2, 9);
    ops.push(k); nodes.push(cur + k);
  }
  return { nodes, ops };
}

export function TrailInput({ trail, value, onChange, disabled, onSubmit, verdict }: {
  trail: Trail; value: string[]; onChange: (v: string[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const N = trail.nodes.length;
  const boxes = useRef<(HTMLInputElement | null)[]>([]);
  // Typing order: along the trail, each arrow before the circle it leads to.
  const order = trail.nodes.flatMap((_, i) => (i === 0 ? [0] : [N + i - 1, i])).filter((i) => (i < N ? !trail.givenNodes[i] : !trail.givenOps[i - N]));

  useEffect(() => {
    if (disabled || verdict) return;
    const empty = order.find((i) => value[i] === '') ?? order[0];
    boxes.current[empty]?.focus({ preventScroll: true });
  }, [disabled, verdict]);

  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    const at = order.indexOf(i);
    boxes.current[order[(at + move + order.length) % order.length]]?.focus();
  };

  const field = (i: number, cls: string, label: string) => (
    <input
      ref={(el) => { boxes.current[i] = el; }}
      className={`${cls}${verdict ? ` ${verdict}` : ''}`}
      type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={2} placeholder="?" aria-label={label}
      value={value[i]} disabled={disabled}
      onFocus={(e) => e.target.select()}
      onChange={(e) => { const v = [...value]; v[i] = e.target.value.replace(/\D/g, '').slice(0, 2); onChange(v); }}
      onKeyDown={onKey(i)}
    />
  );

  return (
    <div className="trail" role="group" aria-label="Operation trail">
      {trail.nodes.map((n, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <span className="trail-step">
              <span className="trail-op">
                {trail.ops[i - 1] < 0 ? '−' : '+'}
                {trail.givenOps[i - 1] ? Math.abs(trail.ops[i - 1]) : field(N + i - 1, 'trail-opfield', `The number on arrow ${i}`)}
              </span>
              <svg className="trail-arrow" viewBox="0 0 60 20" aria-hidden="true"><path d="M2 10 H52 M42 3 L54 10 L42 17" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          )}
          {trail.givenNodes[i] ? <span className={`trail-node given${i === 0 ? ' start' : ''}`}>{n}</span> : field(i, `trail-node${i === 0 ? ' start' : ''}`, `Circle ${i + 1}`)}
        </Fragment>
      ))}
    </div>
  );
}

/** A small trail, for the dock. */
export const TrailIcon = ({ size = 40 }: { size?: number }) => (
  <svg className="icon" width={size} height={size * 0.5} viewBox="0 0 80 40" aria-hidden="true">
    <circle cx="12" cy="24" r="10" fill="#FFF6DA" stroke="#FFC531" strokeWidth="3" />
    <circle cx="68" cy="24" r="10" fill="#fff" stroke="#C9C5DD" strokeWidth="3" />
    <path d="M26 24 H50 M44 19 L52 24 L44 29" fill="none" stroke="#8F8AB5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <text x="39" y="13" textAnchor="middle" fontSize="13" fontWeight="700" fill="#2B2A4C">+5</text>
  </svg>
);
