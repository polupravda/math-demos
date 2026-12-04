import { type ReactNode } from 'react';
import { useDrag } from '../../kid/drag';
import { PlacesBoard, type Placed } from '../../kid/Places';

/*
 * Pictures and inputs for "Money: euros and cents" (P1.7). Coins and notes are drawn simply, not copied from the real
 * ones (docs/curriculum.md, "Realia"): colour family, size and the value written on the face.
 *
 * "Same look, same thing": every coin of a value looks the same; coins of different values differ by size and by the
 * number on them, never by colour alone. Cent coins are copper (1, 2, 5) or gold (10, 20, 50), euro coins two-coloured,
 * notes are rectangles. In P1 an amount is whole: cents or euros, not both.
 *
 *   Coin, Note, MoneyPicture   coins and notes in a row, largest first or mixed up
 *   PriceTag                   a tag with a price: 45 ct
 *   SwapInput                  drag small coins to the bank to swap them for one bigger coin
 *   PayInput                   drag coins from the tray (or a purse) onto the mat to pay an amount
 *   ShopInput                  drag things from the shelf into the basket
 */

type Verdict = 'right' | 'wrong' | null | undefined;

export type CoinId = 'c1' | 'c2' | 'c5' | 'c10' | 'c20' | 'c50' | 'e1' | 'e2';
export type NoteId = 'n5' | 'n10' | 'n20';
export type MoneyId = CoinId | NoteId;

const COPPER = { ring: '#A85A2A', face: '#D9894F' };
const GOLD = { ring: '#B98A16', face: '#EBC14F' };
const SILVER = '#C9CED8';
export const COINS: Record<CoinId, { v: number; unit: 'ct' | '€'; r: number; ring: string; face: string; centre?: string }> = {
  c1: { v: 1, unit: 'ct', r: 17, ...COPPER },
  c2: { v: 2, unit: 'ct', r: 19, ...COPPER },
  c5: { v: 5, unit: 'ct', r: 21.5, ...COPPER },
  c10: { v: 10, unit: 'ct', r: 20.5, ...GOLD },
  c20: { v: 20, unit: 'ct', r: 23, ...GOLD },
  c50: { v: 50, unit: 'ct', r: 25, ...GOLD },
  e1: { v: 1, unit: '€', r: 24, ring: GOLD.face, face: GOLD.face, centre: SILVER },
  e2: { v: 2, unit: '€', r: 26.5, ring: SILVER, face: SILVER, centre: GOLD.face },
};
export const NOTES: Record<NoteId, { v: number; fill: string; edge: string }> = {
  n5: { v: 5, fill: '#B9C4B4', edge: '#7C8A76' },
  n10: { v: 10, fill: '#F2A28F', edge: '#C0604C' },
  n20: { v: 20, fill: '#8FB3EE', edge: '#4F78BF' },
};
export const CENT_COINS: CoinId[] = ['c50', 'c20', 'c10', 'c5', 'c2', 'c1'];
export const isNote = (id: MoneyId): id is NoteId => id[0] === 'n';
export const valueOf = (id: MoneyId) => (isNote(id) ? NOTES[id].v : COINS[id].v);
export const total = (ids: MoneyId[]) => ids.reduce((s, id) => s + valueOf(id), 0);
/** Largest first, as coins are counted. */
export const sorted = (ids: MoneyId[]) => [...ids].sort((a, b) => valueOf(b) - valueOf(a) || (isNote(b) ? 1 : 0) - (isNote(a) ? 1 : 0));

const S = 1.5; // coins in tasks are drawn this much bigger than their base size
const NOTE = { w: 132, h: 70 };
export const sizeOf = (id: MoneyId, s = S) => (isNote(id) ? { w: NOTE.w * (s / S), h: NOTE.h * (s / S) } : { w: COINS[id].r * 2 * s, h: COINS[id].r * 2 * s });

/** A coin centred on (x, y). */
export function Coin({ id, x = 0, y = 0, s = S, ghost = false }: { id: CoinId; x?: number; y?: number; s?: number; ghost?: boolean }) {
  const c = COINS[id], r = c.r * s;
  const big = c.unit === '€' ? r * 0.62 : String(c.v).length > 1 ? r * 0.72 : r * 0.86;
  return (
    <g className={`mo-coin${ghost ? ' ghost' : ''}`} transform={`translate(${x} ${y})`}>
      <circle r={r} fill={c.ring} stroke={c.unit === '€' ? '#8E8F99' : c.ring} strokeWidth={2} />
      {c.centre ? <circle r={r * 0.7} fill={c.centre} stroke="#8E8F99" strokeWidth={1.5} /> : <circle r={r * 0.84} fill={c.face} />}
      <text className="mo-coin-v" y={c.unit === '€' ? big * 0.36 : big * 0.2} fontSize={big} textAnchor="middle">{c.unit === '€' ? `${c.v} €` : c.v}</text>
      {c.unit === 'ct' && <text className="mo-coin-u" y={r * 0.62} fontSize={r * 0.34} textAnchor="middle">ct</text>}
    </g>
  );
}

/** A note centred on (x, y). */
export function Note({ id, x = 0, y = 0, s = S }: { id: NoteId; x?: number; y?: number; s?: number }) {
  const n = NOTES[id], { w, h } = sizeOf(id, s);
  return (
    <g className="mo-note" transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill={n.fill} stroke={n.edge} strokeWidth={2.5} />
      <rect x={-w / 2 + 7} y={-h / 2 + 7} width={w - 14} height={h - 14} rx={4} fill="none" stroke={n.edge} strokeWidth={1.5} opacity={0.6} />
      <circle cx={w / 4} r={h * 0.26} fill="#fff" opacity={0.45} />
      <text className="mo-note-v" x={-w / 8} y={h * 0.16} fontSize={h * 0.46} textAnchor="middle">{n.v} €</text>
    </g>
  );
}

export const Piece = ({ id, x = 0, y = 0, s = S }: { id: MoneyId; x?: number; y?: number; s?: number }) =>
  isNote(id) ? <Note id={id} x={x} y={y} s={s} /> : <Coin id={id} x={x} y={y} s={s} />;

/** Centres for pieces laid out in rows, left to right, wrapping at `maxW`. All of a row's pieces share its middle line. */
export function layout(ids: MoneyId[], maxW: number, s = S, gap = 12) {
  const rows: { ids: number[]; w: number; h: number }[] = [];
  let cur = { ids: [] as number[], w: 0, h: 0 };
  ids.forEach((id, i) => {
    const { w, h } = sizeOf(id, s);
    if (cur.ids.length && cur.w + gap + w > maxW) { rows.push(cur); cur = { ids: [], w: 0, h: 0 }; }
    cur.w += (cur.ids.length ? gap : 0) + w; cur.h = Math.max(cur.h, h); cur.ids.push(i);
  });
  if (cur.ids.length) rows.push(cur);
  const W = Math.max(0, ...rows.map((r) => r.w));
  const pos: { x: number; y: number }[] = [];
  let y = 0;
  for (const r of rows) {
    let x = (W - r.w) / 2;
    for (const i of r.ids) { const { w } = sizeOf(ids[i], s); pos[i] = { x: x + w / 2, y: y + r.h / 2 }; x += w + gap; }
    y += r.h + gap;
  }
  return { pos, W, H: Math.max(0, y - gap) };
}

/** Coins and notes in a row, in the order given. */
export function MoneyPicture({ ids, maxW = 560, s = S }: { ids: MoneyId[]; maxW?: number; s?: number }) {
  const { pos, W, H } = layout(ids, maxW, s);
  const pad = 4;
  return (
    <svg className="mo" width={W + pad * 2} height={H + pad * 2} viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}`} role="img" aria-label={`Coins and notes: ${total(ids)}`}>
      {ids.map((id, i) => <Piece key={i} id={id} x={pos[i].x} y={pos[i].y} s={s} />)}
    </svg>
  );
}

/* ---------- price tags ---------- */

const tagWidth = (text: string) => 34 + text.length * 19;
/** A price tag with its hole on the left, its left end at (x, y - 24). */
function Tag({ text, x = 0, y = 0 }: { text: string; x?: number; y?: number }) {
  const w = tagWidth(text), h = 48;
  return (
    <g className="mo-tag" transform={`translate(${x} ${y})`}>
      <path d={`M0 0 L16 ${-h / 2} H${w} V${h / 2} H16 Z`} />
      <circle cx={14} r={4.5} className="mo-tag-hole" />
      <text x={16 + (w - 16) / 2} y={11} textAnchor="middle">{text}</text>
    </g>
  );
}
export const money = (v: number, unit: 'ct' | '€' = 'ct') => `${v} ${unit}`;

export function PriceTag({ amount, unit = 'ct' }: { amount: number; unit?: 'ct' | '€' }) {
  const text = money(amount, unit), w = tagWidth(text);
  return <svg className="mo mo-pricetag" width={w + 4} height={52} viewBox={`-2 -26 ${w + 4} 52`} role="img" aria-label={`Price ${text}`}><Tag text={text} /></svg>;
}

/** A thing to buy and its price, side by side, then the money: for "enough to buy?" and "how much more?". */
export function PriceAndPurse({ item, amount, ids }: { item: ItemId; amount: number; ids: MoneyId[] }) {
  const text = money(amount), tw = tagWidth(text);
  const { pos, W, H } = layout(ids, 420);
  const left = 90 + tw, gap = 60, Wt = left + gap + W, Ht = Math.max(90, H);
  return (
    <svg className="mo" width={Wt + 8} height={Ht + 8} viewBox={`-4 -4 ${Wt + 8} ${Ht + 8}`} role="img" aria-label={`${text}, and ${total(ids)} cents`}>
      <g transform={`translate(0 ${Ht / 2 - 40})`}><Item id={item} /></g>
      <Tag text={text} x={84} y={Ht / 2} />
      <line className="mo-sep" x1={left + gap / 2} y1={6} x2={left + gap / 2} y2={Ht - 6} />
      <g transform={`translate(${left + gap} ${(Ht - H) / 2})`}>{ids.map((id, i) => <Piece key={i} id={id} x={pos[i].x} y={pos[i].y} />)}</g>
    </svg>
  );
}

/* ---------- things to buy ---------- */

export type ItemId = 'apple' | 'banana' | 'carrot' | 'pencil' | 'ball' | 'sticker' | 'lolly' | 'cookie' | 'pretzel' | 'juice';
export const ITEMS: ItemId[] = ['apple', 'banana', 'carrot', 'pencil', 'ball', 'sticker', 'lolly', 'cookie', 'pretzel', 'juice'];

/** A thing to buy, drawn in an 80 × 80 box from (0, 0). Every thing differs by shape. */
export function Item({ id }: { id: ItemId }): ReactNode {
  switch (id) {
    case 'apple': return <g><circle cx={40} cy={46} r={26} fill="#E5484D" /><path d="M40 22 q2 -10 8 -12" stroke="#6B4423" strokeWidth={4} fill="none" strokeLinecap="round" /><ellipse cx={51} cy={18} rx={9} ry={5} fill="#46A758" transform="rotate(-25 51 18)" /></g>;
    case 'banana': return <path d="M14 30 q8 40 52 30 q6 -2 4 -8 q-34 8 -46 -24 q-6 -4 -10 2 z" fill="#F5D90A" stroke="#C9A800" strokeWidth={3} strokeLinejoin="round" />;
    case 'carrot': return <g><path d="M30 26 L58 30 L28 72 z" fill="#F76B15" stroke="#C2510E" strokeWidth={2.5} strokeLinejoin="round" /><path d="M44 26 l6 -16 M44 26 l12 -10 M44 26 l-2 -16" stroke="#46A758" strokeWidth={5} strokeLinecap="round" /></g>;
    case 'pencil': return <g transform="rotate(-35 40 40)"><rect x={8} y={32} width={50} height={16} fill="#FFC53D" stroke="#B88A00" strokeWidth={2.5} /><path d="M58 32 L74 40 L58 48 z" fill="#F1D5B0" stroke="#B88A00" strokeWidth={2.5} strokeLinejoin="round" /><path d="M70 38 L74 40 L70 42 z" fill="#2B2A4C" /><rect x={2} y={32} width={8} height={16} fill="#F48FB1" stroke="#B88A00" strokeWidth={2.5} /></g>;
    case 'ball': return <g><circle cx={40} cy={42} r={28} fill="#3E63DD" /><path d="M14 34 q26 14 52 0 M18 58 q22 -12 44 0" stroke="#fff" strokeWidth={5} fill="none" /></g>;
    case 'sticker': return <path d="M40 10 L48 32 L72 32 L53 46 L60 70 L40 56 L20 70 L27 46 L8 32 L32 32 Z" fill="#FFB224" stroke="#C47F00" strokeWidth={3} strokeLinejoin="round" />;
    case 'lolly': return <g><rect x={37} y={44} width={6} height={34} rx={3} fill="#C9C5DD" /><circle cx={40} cy={30} r={22} fill="#E93D82" /><path d="M40 30 m-12 0 a12 12 0 1 1 12 12 a6 6 0 1 1 -6 -6" stroke="#FFD1E3" strokeWidth={4} fill="none" /></g>;
    case 'cookie': return <g><circle cx={40} cy={42} r={27} fill="#D6A35C" stroke="#A8753A" strokeWidth={3} /><circle cx={30} cy={34} r={4} fill="#5B3A1A" /><circle cx={48} cy={38} r={4} fill="#5B3A1A" /><circle cx={36} cy={52} r={4} fill="#5B3A1A" /><circle cx={52} cy={54} r={3.5} fill="#5B3A1A" /></g>;
    case 'pretzel': return <path d="M24 64 C4 50 10 20 30 22 C44 24 44 44 40 52 C36 44 36 24 50 22 C70 20 76 50 56 64 M24 64 L56 40 M56 64 L24 40" stroke="#A0522D" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    case 'juice': return <g><rect x={22} y={22} width={36} height={52} rx={4} fill="#30A46C" stroke="#1F7A4D" strokeWidth={3} /><rect x={28} y={36} width={24} height={20} rx={3} fill="#FFE066" /><path d="M48 22 L52 6 L60 6" stroke="#E5484D" strokeWidth={4} fill="none" strokeLinecap="round" /></g>;
  }
}

/* ---------- swap coins at the bank ---------- */

/**
 * A purse of coins and the bank. Drag `count` coins of the small kind (`from`) into the bank: when it holds them all,
 * they're swapped for one coin of the bigger kind (`to`), which joins the purse. Coins in the bank can be dragged back
 * out until the swap is made. `value` is which purse coins (by index) are in the bank.
 */
export function SwapInput({ coins, from, count, to, value, onChange, disabled, verdict }: {
  coins: CoinId[]; from: CoinId; count: number; to: CoinId; value: number[]; onChange: (v: number[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const swapped = value.length >= count;
  const purse: { key: string; id: CoinId; i: number }[] = coins.map((id, i) => ({ key: `c${i}`, id, i })).filter((c) => !value.includes(c.i));
  if (swapped) {
    const at = purse.findIndex((c) => valueOf(c.id) < valueOf(to));
    purse.splice(at < 0 ? purse.length : at, 0, { key: 'new', id: to, i: -1 });
  }
  const purseW = 620;
  const L = layout(purse.map((c) => c.id), purseW);
  const bank = { x: 130, y: 0, w: 360, h: 150 };
  const top = bank.h + 40, W = purseW, H = top + Math.max(L.H, 60) + 10;
  const bankPos = (k: number) => ({ x: bank.x + 40 + (k % 5) * 56, y: bank.y + 44 + Math.floor(k / 5) * 60 });
  const { start, offset } = useDrag((ids, at) => {
    const i = ids[0];
    const inBank = at.x >= bank.x - 10 && at.x <= bank.x + bank.w + 10 && at.y >= bank.y - 10 && at.y <= bank.y + bank.h + 10;
    const was = value.includes(i);
    if (inBank && !was) onChange([...value, i]);
    else if (!inBank && was) onChange(value.filter((x) => x !== i));
  });
  const where = (i: number) => {
    const k = value.indexOf(i);
    if (k >= 0) return bankPos(k);
    const j = purse.findIndex((c) => c.i === i);
    return { x: (W - L.W) / 2 + L.pos[j].x, y: top + L.pos[j].y };
  };
  const newPos = () => { const j = purse.findIndex((c) => c.i === -1); return { x: (W - L.W) / 2 + L.pos[j].x, y: top + L.pos[j].y }; };
  const canMove = (i: number) => !disabled && !swapped && coins[i] === from;
  return (
    <div className={`tw mo-in${verdict ? ` ${verdict}` : ''}`}>
      <svg className="tw-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="A purse of coins and the bank">
        <rect className="mo-bank" x={bank.x} y={bank.y} width={bank.w} height={bank.h} rx={22} />
        <path className="mo-arrow" opacity={swapped ? 0 : 1} d={`M${bank.x + bank.w + 14} ${bank.h / 2} h44 m-12 -10 l12 10 l-12 10`} />
        <g opacity={swapped ? 0 : 0.35}><Coin id={to} x={bank.x + bank.w + 104} y={bank.h / 2} /></g>
        {coins.map((id, i) => {
          if (swapped && value.includes(i)) return <g key={i} className="mo-piece gone" style={{ transform: `translate(${bankPos(value.indexOf(i)).x}px, ${bankPos(value.indexOf(i)).y}px)` }}><Coin id={id} /></g>;
          const p = where(i), o = offset(i);
          return (
            <g key={i} className={`mo-piece${canMove(i) ? ' grabbable' : ''}${o.held ? ' held' : ''}`} style={{ transform: `translate(${p.x + o.dx}px, ${p.y + o.dy}px)` }}
              onPointerDown={canMove(i) ? (e) => start(e, [i]) : undefined}>
              <Coin id={id} />
            </g>
          );
        })}
        {swapped && <g className="mo-piece arrive" style={{ transform: `translate(${newPos().x}px, ${newPos().y}px)` }}><Coin id={to} /></g>}
      </svg>
    </div>
  );
}

/* ---------- pay with coins ---------- */

/** The fewest coins (cents) that make `amount`, largest first: taking the biggest coin that fits is always fewest with euro coins. */
export function fewest(amount: number, kinds: CoinId[] = CENT_COINS): CoinId[] {
  const out: CoinId[] = [];
  let left = amount;
  for (const k of [...kinds].sort((a, b) => COINS[b].v - COINS[a].v)) while (COINS[k].v <= left) { out.push(k); left -= COINS[k].v; }
  return left === 0 ? out : [];
}

/** Every way to pick coins of `purse` (by index) that make `amount`; up to `limit` ways. */
export function waysToPay(purse: CoinId[], amount: number, limit = 50): number[][] {
  const ways: number[][] = [];
  const go = (i: number, left: number, chosen: number[]) => {
    if (ways.length >= limit) return;
    if (left === 0) { ways.push([...chosen]); return; }
    if (i >= purse.length || left < 0) return;
    chosen.push(i); go(i + 1, left - COINS[purse[i]].v, chosen); chosen.pop();
    go(i + 1, left, chosen);
  };
  go(0, amount, []);
  return ways;
}

/**
 * Coins to pay with, above a mat. With `kinds`, the tray holds a pile of each kind, never running out; with `purse`, the
 * tray holds just those coins, each usable once. Drag a coin onto the mat to pay with it; drag it off the mat to take
 * it back. `value` lists the mat's coins: kinds by index into `kinds`, or purse coins by index into `purse`.
 */
export function PayInput({ amount, kinds, purse, value, onChange, disabled, verdict }: {
  amount: number; kinds?: CoinId[]; purse?: CoinId[]; value: number[]; onChange: (v: number[]) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict;
}) {
  const tray: CoinId[] = purse ?? kinds ?? [];
  const W = 640, slot = W / Math.max(tray.length, 6), trayY = 52;
  const trayPos = (k: number) => ({ x: slot / 2 + k * slot + (W - slot * tray.length) / 2, y: trayY });
  const mat = { x: 20, y: 130, w: W - 40, h: 190 };
  const matIds = value.map((k) => tray[k]);
  const L = layout(matIds, mat.w - 150 - 40, S, 8);
  const matPos = (j: number) => ({ x: mat.x + 150 + 20 + L.pos[j].x, y: mat.y + mat.h / 2 - L.H / 2 + L.pos[j].y });
  const H = mat.y + mat.h + 6;
  const { start, offset } = useDrag((ids, at) => {
    const id = ids[0];
    const onMat = at.x >= mat.x && at.x <= mat.x + mat.w && at.y >= mat.y - 10 && at.y <= mat.y + mat.h + 10;
    if (id >= 1000) {
      const k = id - 1000;
      if (onMat && (!purse || !value.includes(k))) onChange([...value, k]);
    } else if (!onMat) onChange(value.filter((_, j) => j !== id));
  });
  const used = (k: number) => !!purse && value.includes(k);
  const text = money(amount);
  return (
    <div className={`tw mo-in${verdict ? ` ${verdict}` : ''}`}>
      <svg className="tw-pic" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Coins to pay ${text}`}>
        <rect className="mo-mat" x={mat.x} y={mat.y} width={mat.w} height={mat.h} rx={26} />
        <Tag text={text} x={mat.x + 22} y={mat.y + mat.h / 2} />
        {tray.map((id, k) => {
          const p = trayPos(k), o = offset(1000 + k);
          if (used(k)) return <g key={`t${k}`} opacity={0.18} transform={`translate(${p.x} ${p.y})`}><Coin id={id} /></g>;
          const can = !disabled;
          return (
            <g key={`t${k}`}>
              {!purse && <g opacity={0.55} transform={`translate(${p.x + 4} ${p.y + 5})`}><Coin id={id} /></g>}
              {o.held && !purse && <g transform={`translate(${p.x} ${p.y})`}><Coin id={id} /></g>}
              <g className={`mo-piece${can ? ' grabbable' : ''}${o.held ? ' held' : ''}`} style={{ transform: `translate(${p.x + o.dx}px, ${p.y + o.dy}px)`, transition: o.held ? undefined : 'none' }}
                onPointerDown={can ? (e) => start(e, [1000 + k]) : undefined}>
                <Coin id={id} />
              </g>
            </g>
          );
        })}
        {matIds.map((id, j) => {
          const p = matPos(j), o = offset(j);
          return (
            <g key={`m${j}-${value[j]}`} className={`mo-piece${disabled ? '' : ' grabbable'}${o.held ? ' held' : ''}`} style={{ transform: `translate(${p.x + o.dx}px, ${p.y + o.dy}px)` }}
              onPointerDown={disabled ? undefined : (e) => start(e, [j])}>
              <Coin id={id} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ---------- shopping basket ---------- */

export interface Shelf { items: { id: ItemId; price: number }[]; target: number; slots: number; chosen?: { id: ItemId; price: number } }

/** Things on a shelf, each with its price; drag them into the basket's places. `chosen` is already in the basket. */
export function ShopInput({ shelf, value, onChange, disabled, verdict }: { shelf: Shelf; value: Placed; onChange: (v: Placed) => void; disabled: boolean; onSubmit?: () => void; verdict?: Verdict }) {
  const n = shelf.items.length, cell = 150, W = Math.max(n * cell, 620);
  const homes = shelf.items.map((_, i) => ({ x: (W - n * cell) / 2 + i * cell + cell / 2, y: 90 }));
  const fixed = shelf.chosen ? 1 : 0, all = shelf.slots + fixed;
  const basket = { w: all * cell + 40, y: 200, h: 160 };
  const bx = (W - basket.w) / 2;
  const placeAt = (k: number) => ({ x: bx + 20 + k * cell + cell / 2, y: basket.y + 88 });
  const places = Array.from({ length: shelf.slots }, (_, k) => placeAt(k + fixed));
  // the thing above, its tag under it, both centred on the anchor
  const piece = (it: { id: ItemId; price: number }) => {
    const text = money(it.price), tw = tagWidth(text) * 0.8;
    return (
      <g>
        <rect x={-62} y={-82} width={124} height={136} fill="transparent" />
        <g transform="translate(-34 -78) scale(0.85)"><Item id={it.id} /></g>
        <g transform={`translate(${-tw / 2} 22) scale(0.8)`}><Tag text={text} /></g>
      </g>
    );
  };
  return (
    <div className={`tw mo-in${verdict ? ` ${verdict}` : ''}`}>
      <PlacesBoard width={W} height={basket.y + basket.h + 10} places={places} homes={homes} value={value} onChange={onChange} disabled={disabled} reach={90}
        piece={(i) => piece(shelf.items[i])} title="Things to buy and a basket" className="mo-shop tw-pic"
        middle={{ x: 0, y: -20 }}>
        <rect className="mo-shelf" x={0} y={146} width={W} height={10} rx={5} />
        <path className="mo-basket" d={`M${bx} ${basket.y} H${bx + basket.w} L${bx + basket.w - 24} ${basket.y + basket.h} H${bx + 24} Z`} />
        {places.map((p, k) => <rect key={k} className="mo-slot" x={p.x - 64} y={p.y - 84} width={128} height={140} rx={18} />)}
        {shelf.chosen && <g transform={`translate(${placeAt(0).x} ${placeAt(0).y})`}>{piece(shelf.chosen)}</g>}
      </PlacesBoard>
    </div>
  );
}

/* ---------- icons for the dock ---------- */

export const CoinsIcon = ({ a = 'c10' as CoinId, b = 'c5' as CoinId }) => (
  <svg className="icon" width="44" height="34" viewBox="0 0 88 68" aria-hidden="true">
    <Coin id={a} x={30} y={34} s={1.2} /><Coin id={b} x={62} y={38} s={1.2} />
  </svg>
);
export const ItemIcon = ({ id }: { id: ItemId }) => <svg className="icon" width="36" height="36" viewBox="0 0 80 80" aria-hidden="true"><Item id={id} /></svg>;
