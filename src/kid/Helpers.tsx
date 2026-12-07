import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import NumberCharacterView from '../characters/NumberCharacterView';
import { character } from '../characters/characters';
import { UNIT_BLOCK } from '../concepts/part-whole/Towers';

/*
 * Helper drawers (see "Helper drawers" in docs/design-decisions.md): quick pictures a child can call up while working
 * on any task, as a visual aid, the way a child reaches for blocks on the table. Each drawer has a round button on the
 * right edge of the concept screen; pressing it slides the drawer in, pressing it again (or ×, or Escape) slides it
 * away.
 *
 *   1. Number character: type a number (1–100), or step it with − and +, and see it as its number character.
 *   2. Array: choose rows and columns (1–10 each) the same way, and see the array of blocks. The columns stepper
 *      stands along the top of the array and the rows stepper down its left side, so each sits by what it changes.
 *
 * They never interrupt the task: the drawer doesn't cover the Next button, nothing behind it is blocked, and keys
 * pressed inside a drawer don't reach the task (digits would go into the answer field, arrows would move the counter
 * on the hundred square). And they never judge: nothing is checked, saved, scored, read aloud or rewarded, and the
 * array shows no total; the child counts it if they want to.
 */

type Which = 'number' | 'array';

/** What the drawers last showed, so they show the same again on the next screen. */
const remembered = { n: 7, rows: 3, cols: 4 };

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** A number field between − and + buttons. Typing shows a number as soon as it's in range; leaving the field tidies it. */
export function Stepper({ value, onChange, min, max, label, vertical = false }: { value: number; onChange: (v: number) => void; min: number; max: number; label: string; vertical?: boolean }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { setText(String(value)); }, [value]);
  const set = (v: number) => onChange(clamp(v, min, max));
  return (
    // Vertical (rows, beside the array): + on top, − at the bottom, so the buttons point the way the array grows.
    <div className={`hd-stepper${vertical ? ' vertical' : ''}`} role="group" aria-label={label}>
      <button className="hd-step" onClick={() => set(value - 1)} disabled={value <= min} aria-label={`${label}: one less`}>−</button>
      <input
        className="hd-field" type="text" inputMode="numeric" pattern="[0-9]*" autoComplete="off" maxLength={String(max).length}
        aria-label={label} value={text}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const t = e.target.value.replace(/\D/g, '').slice(0, String(max).length);
          setText(t);
          const v = Number(t);
          if (t !== '' && v >= min && v <= max) onChange(v);
        }}
        onBlur={() => setText(String(value))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp') { e.preventDefault(); set(value + 1); }
          if (e.key === 'ArrowDown') { e.preventDefault(); set(value - 1); }
          if (e.key === 'Enter') setText(String(value));
        }}
      />
      <button className="hd-step" onClick={() => set(value + 1)} disabled={value >= max} aria-label={`${label}: one more`}>+</button>
    </div>
  );
}

/**
 * An array: rows × cols plain unit blocks, all alike (see "Same look, same thing" in docs/design-decisions.md), with a
 * glowing beam along every row and every column that shines out past the edges, so the rows and the columns can be
 * seen and counted from the outside. The beams fade out at their ends.
 */
const AU = 34; // a block (drawn big; CSS shrinks the picture to fit the drawer)
const REACH = 1.7; // how far a beam shines out past the array, in blocks
const BEAM = 0.56; // how thick a beam is, in blocks

function ArrayPicture({ rows, cols }: { rows: number; cols: number }) {
  const W = cols * AU, H = rows * AU, out = REACH * AU, t = BEAM * AU;
  const beam = (x: number, y: number, w: number, h: number, dir: 'h' | 'v', k: string) => (
    <g key={k}>
      <rect x={x} y={y} width={w} height={h} rx={Math.min(w, h) / 2} fill={`url(#hd-glow-${dir})`} filter="url(#hd-soft)" />
      {/* the bright core of the beam */}
      <rect x={dir === 'h' ? x + out * 0.35 : x + t * 0.32} y={dir === 'h' ? y + t * 0.32 : y + out * 0.35}
        width={dir === 'h' ? w - out * 0.7 : t * 0.36} height={dir === 'h' ? t * 0.36 : h - out * 0.7} rx={t * 0.18} fill={`url(#hd-core-${dir})`} />
    </g>
  );
  return (
    <svg className="hd-arr" width={W + 2 * out} height={H + 2 * out} viewBox={`${-out} ${-out} ${W + 2 * out} ${H + 2 * out}`} role="img" aria-label={`An array of ${rows} rows and ${cols} columns`}>
      <defs>
        {(['h', 'v'] as const).map((d) => {
          const end = d === 'h' ? { x2: '1', y2: '0' } : { x2: '0', y2: '1' };
          return (
            <g key={d}>
              <linearGradient id={`hd-glow-${d}`} x1="0" y1="0" {...end}>
                <stop offset="0" stopColor="#FF7A7A" stopOpacity="0" />
                <stop offset="0.16" stopColor="#FF8F6B" stopOpacity="0.85" />
                <stop offset="0.5" stopColor="#FFB45C" />
                <stop offset="0.84" stopColor="#FF8F6B" stopOpacity="0.85" />
                <stop offset="1" stopColor="#FF7A7A" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`hd-core-${d}`} x1="0" y1="0" {...end}>
                <stop offset="0" stopColor="#FFF4C2" stopOpacity="0" />
                <stop offset="0.25" stopColor="#FFF4C2" />
                <stop offset="0.75" stopColor="#FFF4C2" />
                <stop offset="1" stopColor="#FFF4C2" stopOpacity="0" />
              </linearGradient>
            </g>
          );
        })}
        <filter id="hd-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      {Array.from({ length: rows }, (_, r) => beam(-out, r * AU + (AU - t) / 2, W + 2 * out, t, 'h', `r${r}`))}
      {Array.from({ length: cols }, (_, c) => beam(c * AU + (AU - t) / 2, -out, t, H + 2 * out, 'v', `c${c}`))}
      {Array.from({ length: rows * cols }, (_, k) => (
        <rect key={k} x={(k % cols) * AU + 1} y={Math.floor(k / cols) * AU + 1} width={AU - 2} height={AU - 2} rx={4} fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} strokeWidth={2} />
      ))}
    </svg>
  );
}

/* ---------- the buttons' pictures ---------- */

const NumberMark = () => <NumberCharacterView character={character(4)} unit={11} />;
const ArrayMark = () => (
  <svg width="30" height="24" viewBox="0 0 30 24" aria-hidden="true">
    {Array.from({ length: 12 }, (_, k) => <rect key={k} x={(k % 4) * 7.5 + 0.5} y={Math.floor(k / 4) * 8 + 0.5} width="6.5" height="7" rx="1.5" fill={UNIT_BLOCK.fill} stroke={UNIT_BLOCK.border} />)}
  </svg>
);

/* ---------- the drawers ---------- */

export default function Helpers() {
  const [open, setOpen] = useState<Which | null>(null);
  const [n, setN] = useState(remembered.n);
  const [rows, setRows] = useState(remembered.rows);
  const [cols, setCols] = useState(remembered.cols);
  const tabs = useRef<Record<Which, HTMLButtonElement | null>>({ number: null, array: null });
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { Object.assign(remembered, { n, rows, cols }); }, [n, rows, cols]);

  const toggle = (w: Which) => setOpen((o) => (o === w ? null : w));
  const close = () => { const w = open; setOpen(null); if (w) tabs.current[w]?.focus(); };
  // Moving into an opened drawer: the focus goes to its first field, so typing works straight away.
  useEffect(() => { if (open) panel.current?.querySelector<HTMLInputElement>('.hd-field')?.focus({ preventScroll: true }); }, [open]);

  // Keys inside the drawers stay there: the task's own keys listen on the window (digits fill the answer field,
  // arrows move pieces, Enter checks), and the drawers must never act on the task.
  const keep = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') close();
  };

  const tab = (w: Which, label: string, mark: ReactNode) => (
    <button
      ref={(el) => { tabs.current[w] = el; }}
      className={`hd-tab hd-tab-${w}${open === w ? ' on' : ''}`}
      onClick={() => toggle(w)}
      aria-expanded={open === w}
      aria-controls="helper-drawer"
      title={label}
    >
      {mark}
      <span className="sr-only">{label}</span>
    </button>
  );

  return (
    <div className={`hd${open ? ' open' : ''}`} onKeyDown={keep}>
      <div className="hd-tabs">
        {tab('number', 'Number characters: see any number', <NumberMark />)}
        {tab('array', 'Arrays: rows and columns of blocks', <ArrayMark />)}
      </div>
      <div ref={panel} id="helper-drawer" className={`hd-panel hd-panel-${open ?? 'none'}`} role="region" aria-label={open === 'array' ? 'Array builder' : 'Number characters'} inert={!open}>
        <button className="hd-close kround small" onClick={close} aria-label="Close">×</button>
        {open !== 'array' ? (
          <>
            <Stepper value={n} onChange={setN} min={1} max={100} label="Number" />
            <div className="hd-pic"><NumberCharacterView character={character(n)} unit={28} /></div>
          </>
        ) : (
          <>
            {/* each stepper stands by the side of the array it changes: columns along the top, rows down the left */}
            <div className="hd-array">
              <div className="hd-array-cols"><Stepper value={cols} onChange={setCols} min={1} max={10} label="Columns (how wide)" /></div>
              <div className="hd-array-rows"><Stepper value={rows} onChange={setRows} min={1} max={10} label="Rows (how tall)" vertical /></div>
              <div className="hd-array-pic"><ArrayPicture rows={rows} cols={cols} /></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
