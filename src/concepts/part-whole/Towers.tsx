import type { ReactNode } from 'react';
import { TEN_WHITE, darken, onesColumnColour } from '../../characters/palette';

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
 *   SplitTower    tap a block: it and the blocks above it step out as a second part. "7 = 3 + 4".
 *   FamilyTowers  two parts side by side. Turn them around (3 + 4 → 4 + 3), or tap one to take it away (7 − 3 = 4).
 *   CompareCut    two towers; tap a block of the taller one to cut it down to the other's height. The piece cut off
 *                 is how many more: "9 = 5 + 4".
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

/**
 * Draws bricks on the ground, with a number label under a column. `size` is the room (in blocks) kept for the
 * picture, so it never changes size while blocks move.
 */
export function BrickPicture({ bricks, labels = [], size, onTap, tappable, className = '', title }: {
  bricks: Brick[]; labels?: Label[]; size: { w: number; h: number }; onTap?: (id: number) => void; tappable?: (id: number) => boolean; className?: string; title: string;
}) {
  const W = size.w * U, H = size.h * U, G = H; // the ground
  const sorted = [...bricks].sort((a, b) => a.id - b.id); // the same order every time, so React keeps each block's element
  return (
    <svg className={`tw-pic ${className}`} width={W + 12} height={H + LABEL * U + 12} viewBox={`-6 -6 ${W + 12} ${H + LABEL * U + 12}`} role="img" aria-label={title}>
      {sorted.map((b) => (
        <rect
          key={b.id}
          className={`tw-block${tappable?.(b.id) ? ' tappable' : ''}`}
          width={U - 4}
          height={U - 4}
          rx={7}
          style={{ transform: `translate(${b.x * U + 2}px, ${G - (b.y + 1) * U + 2}px)`, fill: b.fill, stroke: b.border, opacity: b.o ?? 1 }}
          onClick={() => onTap?.(b.id)}
        />
      ))}
      {labels.map((l) => (
        <text key={l.id} className="tw-label" textAnchor="middle" style={{ transform: `translate(${l.x * U}px, ${G + LABEL * U * 0.72}px)`, opacity: l.o }}>{l.text}</text>
      ))}
    </svg>
  );
}

const Sentence = ({ children }: { children: ReactNode }) => <p className="tw-sum" aria-live="polite">{children}</p>;
const Op = ({ children }: { children: ReactNode }) => <span className="q-op">{children}</span>;

/* ---------- split a tower into two parts ---------- */

/** `value` is the size of the bottom part once the tower is split, or null while it's whole. */
export function SplitTower({ n, value, onChange, disabled, verdict }: { n: number; value: number | null; onChange: (v: number | null) => void; disabled: boolean; verdict?: Verdict }) {
  const b = value;
  const right = 1 + GAP;
  const bricks: Brick[] = Array.from({ length: n }, (_, k) => {
    if (b === null) return { id: k, x: 0, y: k, ...towerColour(n, k) };
    return k < b ? { id: k, x: 0, y: k, ...towerColour(b, k) } : { id: k, x: right, y: k - b, ...towerColour(n - b, k - b) };
  });
  const labels: Label[] = [
    { id: 'whole', x: 0.5, text: String(n), o: b === null ? 1 : 0 },
    { id: 'a', x: 0.5, text: String(b ?? ''), o: b === null ? 0 : 1 },
    { id: 'b', x: right + 0.5, text: String(b === null ? '' : n - b), o: b === null ? 0 : 1 },
  ];
  const tap = (k: number) => {
    if (disabled) return;
    if (b !== null) onChange(null);
    else if (k > 0) onChange(k);
  };
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: right + 1, h: n }} onTap={tap} tappable={(k) => !disabled && (b !== null || k > 0)}
        title={b === null ? `A tower of ${n}` : `${n} split into ${b} and ${n - b}`} />
      <Sentence>{b !== null && <><b>{n}</b><Op>=</Op><b>{b}</b><Op>+</Op><b>{n - b}</b></>}</Sentence>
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

export function FamilyTowers({ parts, value, onChange, disabled, verdict }: { parts: [number, number]; value: Family; onChange: (v: Family) => void; disabled: boolean; verdict?: Verdict }) {
  const right = 1 + GAP;
  const lift = 1.6; // a part taken away rises and fades
  const h = Math.max(...parts) + lift;
  const xOf = (p: 0 | 1) => ((p === 0) !== value.turned ? 0 : right);
  const bricks = ([0, 1] as const).flatMap((p) => tower(parts[p], xOf(p), p * 100, value.away === p ? lift : 0, value.away === p ? 0.18 : 1));
  const labels: Label[] = ([0, 1] as const).map((p) => ({ id: `p${p}`, x: xOf(p) + 0.5, text: String(parts[p]), o: value.away === p ? 0.3 : 1 }));
  const tap = (id: number) => {
    if (disabled) return;
    const p = id < 100 ? 0 : 1;
    onChange({ ...value, away: value.away === p ? null : p });
  };
  const [a, op, b, c] = familySentence(parts, value);
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: right + 1, h }} onTap={tap} tappable={() => !disabled}
        title={`Two parts, ${parts[0]} and ${parts[1]}`} />
      <Sentence><b>{a}</b><Op>{op}</Op><b>{b}</b><Op>=</Op><b>{c}</b></Sentence>
      <div className="tw-actions">
        <button className="rg-btn" disabled={disabled} onClick={() => onChange({ turned: !value.turned, away: null })} aria-label="Turn the parts around">
          <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true"><path d="M8 18h30m-8-8 8 8-8 8M40 32H10m8-8-8 8 8 8" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </div>
  );
}

/* ---------- cut the taller tower down to the other's height ---------- */

/** `value` is how many blocks the taller tower keeps after the cut, or null before cutting. */
export function CompareCut({ tall, short, value, onChange, disabled, verdict }: { tall: number; short: number; value: number | null; onChange: (v: number | null) => void; disabled: boolean; verdict?: Verdict }) {
  const xs = 0, xt = 1 + GAP, xc = 2 * (1 + GAP); // the short tower, the tall one, and the piece cut off
  const keep = value;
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
    { id: 'c', x: xc + 0.5, text: keep === null ? '' : `+${tall - keep}`, o: keep === null ? 0 : 1 },
  ];
  const tap = (id: number) => {
    if (disabled || id >= 100) return;
    if (keep !== null) onChange(null);
    else if (id > 0) onChange(id);
  };
  return (
    <div className={`tw${verdict ? ` ${verdict}` : ''}`}>
      <BrickPicture bricks={bricks} labels={labels} size={{ w: xc + 1, h: tall }} onTap={tap} tappable={(id) => !disabled && id < 100 && (keep !== null || id > 0)}
        title={`A tower of ${short} and a tower of ${tall}`} />
      <Sentence>{keep !== null && <><b>{tall}</b><Op>=</Op><b>{keep}</b><Op>+</Op><b>{tall - keep}</b></>}</Sentence>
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
