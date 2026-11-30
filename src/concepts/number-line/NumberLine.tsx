import { useRef, type KeyboardEvent, type MouseEvent } from 'react';

/**
 * A number line for questions: ticks every `tick`, labels every `label` (or only at the ends), an arrow above one
 * value, and optionally a dot the child has placed. Drawn on a 1000 × 190 canvas that scales to the width available.
 */
export interface LineSpec {
  from: number;
  to: number;
  tick: number;
  /** Label every `label` units; 'ends' labels only the two ends. */
  label: number | 'ends';
  /** The value the arrow points at. */
  arrow?: number;
}

const W = 1000, H = 190, X0 = 60, X1 = 940, Y = 120;
const xOf = (v: number, s: LineSpec) => X0 + ((v - s.from) / (s.to - s.from)) * (X1 - X0);

function Drawing({ spec, placed, verdict }: { spec: LineSpec; placed?: number | null; verdict?: 'right' | 'wrong' | null }) {
  const ticks: number[] = [];
  for (let v = spec.from; v <= spec.to; v += spec.tick) ticks.push(v);
  const labelled = (v: number) => (spec.label === 'ends' ? v === spec.from || v === spec.to : (v - spec.from) % spec.label === 0);
  return (
    <>
      <line x1={X0 - 24} x2={X1 + 24} y1={Y} y2={Y} stroke="#2B2A4C" strokeWidth={5} strokeLinecap="round" />
      {ticks.map((v) => {
        const big = labelled(v);
        return (
          <g key={v} transform={`translate(${xOf(v, spec)} ${Y})`}>
            <line y1={big ? -18 : -11} y2={big ? 18 : 11} stroke="#2B2A4C" strokeWidth={big ? 4 : 2.5} />
            {big && <text y={58} textAnchor="middle" fontSize={34} fontWeight={700} fill="#2B2A4C" fontFamily="var(--k-font)">{v}</text>}
          </g>
        );
      })}
      {spec.arrow !== undefined && (
        <path transform={`translate(${xOf(spec.arrow, spec)} ${Y - 26})`} d="M-18 -46 H18 V-24 H30 L0 6 L-30 -24 H-18 Z" fill="#4D7CFE" stroke="#2F5BD8" strokeWidth={3} strokeLinejoin="round" />
      )}
      {placed !== undefined && placed !== null && (
        <g transform={`translate(${xOf(placed, spec)} ${Y})`}>
          <circle r={17} fill={verdict === 'right' ? '#2FC266' : '#FFC531'} stroke="#2B2A4C" strokeWidth={3} />
        </g>
      )}
    </>
  );
}

/** A number line to read from (shown above the answer field). */
export function NumberLine({ spec }: { spec: LineSpec }) {
  return (
    <svg className="nl" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`A number line from ${spec.from} to ${spec.to}`}>
      <Drawing spec={spec} />
    </svg>
  );
}

/**
 * The answer is a place on the line: tap (or click) where the number goes. Arrow keys move the dot one step, and
 * Enter checks. The value is the number at the dot, rounded to a whole number.
 */
export function NumberLineTap({ spec, value, onChange, disabled, onSubmit, verdict }: {
  spec: LineSpec; value: number | null; onChange: (v: number | null) => void; disabled: boolean; onSubmit?: () => void; verdict?: 'right' | 'wrong' | null;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const clamp = (v: number) => Math.max(spec.from, Math.min(spec.to, Math.round(v)));
  const onClick = (e: MouseEvent<SVGSVGElement>) => {
    if (disabled || !svg.current) return;
    const ctm = svg.current.getScreenCTM();
    if (!ctm) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    onChange(clamp(spec.from + ((pt.x - X0) / (X1 - X0)) * (spec.to - spec.from)));
  };
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (disabled) return;
    if (e.key === 'Enter') { e.preventDefault(); onSubmit?.(); return; }
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    onChange(clamp((value ?? Math.round((spec.from + spec.to) / 2)) + step));
  };
  return (
    <svg
      ref={svg}
      className={`nl nl-tap${verdict === 'wrong' ? ' wrong' : ''}`}
      viewBox={`0 0 ${W} ${H}`}
      role="slider"
      tabIndex={0}
      aria-label="Tap where the number goes"
      aria-valuemin={spec.from}
      aria-valuemax={spec.to}
      aria-valuenow={value ?? undefined}
      onClick={onClick}
      onKeyDown={onKey}
    >
      {/* a wide invisible strip, so a tap near the line counts */}
      <rect x={0} y={Y - 70} width={W} height={140} fill="transparent" />
      <Drawing spec={spec} placed={value} verdict={verdict} />
    </svg>
  );
}
