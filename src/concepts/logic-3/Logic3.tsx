import type { ReactNode } from 'react';
import { PlacesBoard, type Placed } from '../../kid/Places';
import { ITEM_ICONS } from '../logic-1/Logic';
import { LitIcon, type Fact } from '../logic-2/Logic2';

/*
 * Formulas for "Logic: signs" (docs/logic-stories.md, L3): pictures joined by the signs ¬ ∧ ∨ →, each sign drawn in
 * its character's colour (Notto teal, Andy purple, Orla gold, Cliff green; src/kid/LogicCharacters.tsx), with
 * brackets drawn as lavender groups, as each side of = is grouped in Equation.tsx. Never letters: a fact is its
 * picture.
 *
 *   Atom, F          a fact and a formula; `evalF`, `answerOf` try every case
 *   FormulaCard      a formula on a white card; `CardRow` several in a row (the clues)
 *   SignGlyph        a sign alone (the answer buttons of "Which sign goes in the circle?")
 *   SlideChainInput  slide cards (A → B) dragged into a row
 */

/* ---------- facts and formulas ---------- */

export interface Atom { id: string; icon: ReactNode; fact?: Fact }
export const fromFact = (fact: Fact): Atom => ({ id: fact.id, icon: <LitIcon l={{ fact, v: true }} />, fact });
/** The first or second thing of an L1 world (Mia's hat, her scarf …), drawn as on its picture cards. */
export const fromItem = (world: string, k: 0 | 1): Atom => ({ id: `${world}${k ? 'b' : 'a'}`, icon: ITEM_ICONS[world][k] });

export type Op = 'and' | 'or' | 'imp';
export type F = { k: 'atom'; a: Atom } | { k: 'not'; x: F; blank?: boolean } | { k: Op; x: F; y: F; blank?: boolean };

export const at = (a: Atom): F => ({ k: 'atom', a });
export const no = (x: F): F => ({ k: 'not', x });
export const and = (x: F, y: F): F => ({ k: 'and', x, y });
export const or = (x: F, y: F): F => ({ k: 'or', x, y });
export const imp = (x: F, y: F): F => ({ k: 'imp', x, y });

export function evalF(f: F, has: (id: string) => boolean): boolean {
  switch (f.k) {
    case 'atom': return has(f.a.id);
    case 'not': return !evalF(f.x, has);
    case 'and': return evalF(f.x, has) && evalF(f.y, has);
    case 'or': return evalF(f.x, has) || evalF(f.y, has);
    case 'imp': return !evalF(f.x, has) || evalF(f.y, has);
  }
}
export function atomsOf(fs: F[]): Atom[] {
  const out = new Map<string, Atom>();
  const walk = (f: F) => { if (f.k === 'atom') out.set(f.a.id, f.a); else if (f.k === 'not') walk(f.x); else { walk(f.x); walk(f.y); } };
  fs.forEach(walk);
  return [...out.values()];
}
/** Every way the facts can be that keeps all the clues true. */
export function cases(clues: F[], extra: Atom[] = []): ((id: string) => boolean)[] {
  const atoms = atomsOf([...clues, ...extra.map(at)]);
  const out: ((id: string) => boolean)[] = [];
  for (let m = 0; m < 1 << atoms.length; m++) {
    const has = (id: string) => !!(m & (1 << atoms.findIndex((a) => a.id === id)));
    if (clues.every((c) => evalF(c, has))) out.push(has);
  }
  return out;
}
/** 0: Yes (true in every case the clues allow), 1: No, 2: Can't tell. With no case at all (clues that clash): -1. */
export function answerOf(clues: F[], ask: Atom): 0 | 1 | 2 | -1 {
  const seen = new Set(cases(clues, [ask]).map((has) => has(ask.id)));
  return seen.size === 0 ? -1 : seen.size === 2 ? 2 : seen.has(true) ? 0 : 1;
}
/** The formula as letters, for keys (atoms by id; no numbers). */
export const keyOf = (f: F): string => (f.k === 'atom' ? f.a.id : f.k === 'not' ? `n${keyOf(f.x)}` : `p${keyOf(f.x)}${f.k[0]}${keyOf(f.y)}q`);

/* ---------- drawing ---------- */

export const SIGN_COLOUR = { not: '#239C8E', and: '#7D52D6', or: '#DB9512', imp: '#3A9A4C' } as const;
const SIGN_PATH = {
  not: 'M-14 -7 H14 V9',
  and: 'M-13 13 L0 -13 L13 13',
  or: 'M-13 -13 L0 13 L13 -13',
  imp: 'M-17 0 H15 M5 -10 L16 0 L5 10',
} as const;

/** A sign drawn around (0, 0); `blank` is the empty circle a sign goes in. */
export function Sign({ op, x = 0, y = 0, blank = false }: { op: keyof typeof SIGN_PATH; x?: number; y?: number; blank?: boolean }) {
  if (blank) return <circle cx={x} cy={y} r={19} fill="#fff" stroke="#9A98B0" strokeWidth={3.5} strokeDasharray="7 5" />;
  return <path transform={`translate(${x} ${y})`} d={SIGN_PATH[op]} fill="none" stroke={SIGN_COLOUR[op]} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />;
}

const AW = 64, SW = 46, PAD = 10, H = 84;
type Laid = { w: number; draw: (x: number) => ReactNode };
let keyN = 0;
function lay(f: F, group: boolean): Laid {
  const inner = layBare(f);
  if (!group) return inner;
  const w = inner.w + 2 * PAD;
  return { w, draw: (x) => <g key={keyN++}><rect x={x + 2} y={-H / 2 + 6} width={w - 4} height={H - 12} rx={16} fill="#F1EEFC" stroke="#CFC6F2" strokeWidth={3} />{inner.draw(x + PAD)}</g> };
}
function layBare(f: F): Laid {
  if (f.k === 'atom') return { w: AW, draw: (x) => <g key={keyN++} transform={`translate(${x + AW / 2} 0) scale(0.8)`}>{f.a.icon}</g> };
  if (f.k === 'not') {
    const x0 = lay(f.x, f.x.k !== 'atom' && f.x.k !== 'not');
    return { w: SW + x0.w, draw: (x) => <g key={keyN++}><Sign op="not" x={x + SW / 2} blank={f.blank} />{x0.draw(x + SW)}</g> };
  }
  const l = lay(f.x, f.x.k !== 'atom' && f.x.k !== 'not'), r = lay(f.y, f.y.k !== 'atom' && f.y.k !== 'not');
  return { w: l.w + SW + r.w, draw: (x) => <g key={keyN++}>{l.draw(x)}<Sign op={f.k} x={x + l.w + SW / 2} blank={f.blank} />{r.draw(x + l.w + SW)}</g> };
}
const CARD_PAD = 14;
export const cardWidth = (f: F) => lay(f, false).w + 2 * CARD_PAD;

/** A formula on a white card, drawn with its left edge at x and its middle at y = 0. */
export function CardAt({ f, x, fill = '#fff', edge = '#C9C5DD' }: { f: F; x: number; fill?: string; edge?: string }) {
  const l = lay(f, false);
  return (
    <g>
      <rect x={x} y={-H / 2 - 4} width={l.w + 2 * CARD_PAD} height={H + 8} rx={18} fill={fill} stroke={edge} strokeWidth={4} />
      {l.draw(x + CARD_PAD)}
    </g>
  );
}

/** One formula card on its own (an answer to pick). */
export function FormulaCard({ f, className = 'lc3-card' }: { f: F; className?: string }) {
  const w = cardWidth(f);
  return <svg className={className} viewBox={`-4 ${-H / 2 - 8} ${w + 8} ${H + 16}`} width={w + 8} height={H + 16} aria-label="A card in signs"><CardAt f={f} x={0} /></svg>;
}

/** Clue cards in a row: rules white, facts (what is so today) light yellow, as in L2. */
export function CardRow({ cards }: { cards: F[] }) {
  const GAP = 18;
  let x = 0;
  const xs = cards.map((f) => { const at0 = x; x += cardWidth(f) + GAP; return at0; });
  const W = x - GAP;
  return (
    <svg className="lc-clues" viewBox={`-4 ${-H / 2 - 8} ${W + 8} ${H + 16}`} width={W + 8} height={H + 16} aria-hidden="true">
      {cards.map((f, k) => {
        const fact = f.k === 'atom' || (f.k === 'not' && f.x.k === 'atom');
        return <CardAt key={k} f={f} x={xs[k]} fill={fact ? '#FFFBEF' : '#fff'} edge={fact ? '#E9D9A6' : '#C9C5DD'} />;
      })}
    </svg>
  );
}

/** A sign alone, for the answer buttons. */
export const SignGlyph = ({ op }: { op: keyof typeof SIGN_PATH }) => (
  <svg className="lc3-sign" viewBox="-24 -24 48 48" width="48" height="48" aria-label={{ not: 'not', and: 'and', or: 'or', imp: 'if … then' }[op]}><Sign op={op} /></svg>
);

/* ---------- slide cards in a row ---------- */

/** Slide cards (A → B) on a tray; drag them into a row so each card's right picture meets the next card's left one. */
export function SlideChainInput({ cards, places, value, onChange, disabled, verdict }: {
  cards: F[]; places: number; value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null;
}) {
  const cw = Math.max(...cards.map(cardWidth)), SP = cw + 26, n = cards.length;
  const W = Math.max(n, places) * SP + 40, TRAY = 70, ROW = 230;
  const hx = (k: number, m: number) => W / 2 + (k - (m - 1) / 2) * SP;
  const homes = cards.map((_, k) => ({ x: hx(k, n), y: TRAY }));
  const spots = Array.from({ length: places }, (_, k) => ({ x: hx(k, places), y: ROW }));
  return (
    <div className={`lg${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard width={W} height={300} places={spots} homes={homes} value={value} onChange={onChange} disabled={disabled}
        piece={(i) => <CardAt f={cards[i]} x={-cardWidth(cards[i]) / 2} />} reach={110} title="Slide cards, and a row to put them in">
        <rect className="lg-tray" x={hx(0, n) - SP / 2} y={TRAY - 62} width={SP * n} height={124} rx={30} />
        {spots.map((p, k) => <rect key={k} className="lc-row" x={p.x - cw / 2 - 8} y={p.y - H / 2 - 12} width={cw + 16} height={H + 24} rx={20} />)}
      </PlacesBoard>
    </div>
  );
}
