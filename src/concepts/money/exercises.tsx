import { blobPath } from '../../kid/Blob';
import type { Placed } from '../../kid/Places';
import { Eqn, Op } from '../../practice/Equation';
import { pairs } from '../../practice/pairs';
import { int, pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import {
  CENT_COINS, COINS, CoinsIcon, ITEMS, ItemIcon, MoneyPicture, PayInput, PriceAndPurse, ShopInput, SwapInput, fewest, sorted, total, valueOf, waysToPay,
  type CoinId, type ItemId, type MoneyId, type NoteId, type Shelf,
} from './Money';

/*
 * "Money: euros and cents" (docs/curriculum.md, P1.7; the plan in docs/primary-1.md). Coins are counted on, largest
 * first; coins can be swapped without changing the amount; enough to buy, how much more, paying with the fewest coins.
 * German realia: coins of 1, 2, 5, 10, 20 and 50 cents, 1 € and 2 €; notes of 5, 10 and 20 €; amounts are whole in P1
 * (cents or euros, never both), written 45 ct and 5 €.
 *
 * Changes to what the child knows, each made by hand first ("Show it before you change it"):
 *   coins can be swapped without changing the amount → Swap the coins (then: how much is it now?)
 * "One coin can be worth many cents" is shown by the first explainer and counted from the first level on.
 *
 * Earlier chapters woven in (the spiral): equal groups (P1.6: 4 · 10 ct), counting on in tens and fives (P1.2), adding
 * within 100 (P1.5: counting mixed coins), the missing part (P1.3: how much more?).
 *
 * The logic puzzle is Fewest coins; the puzzle is Shopping lists, with its own starters.
 */

const keyOf = (ids: MoneyId[]) => ids.map((id) => (id[0] === 'c' ? valueOf(id) : `${id[0]}${valueOf(id)}`)).join('-');
const COUNT_ON = 'Start with the biggest coin, then count on: fifty, seventy, eighty, eighty-five.';

/** Coins (cents) that make `t`: the fewest coins, then a few split into smaller ones, so they aren't always the same. */
function coinsFor(t: number, splits = int(0, 2), maxCoins = 7): CoinId[] {
  let coins = fewest(t);
  const SPLIT: Partial<Record<CoinId, CoinId[]>> = { c50: ['c20', 'c20', 'c10'], c20: ['c10', 'c10'], c10: ['c5', 'c5'], c5: ['c2', 'c2', 'c1'], c2: ['c1', 'c1'] };
  for (let k = 0; k < splits; k++) {
    const can = coins.map((c, i) => (SPLIT[c] && coins.length - 1 + SPLIT[c]!.length <= maxCoins ? i : -1)).filter((i) => i >= 0);
    if (!can.length) break;
    const i = pick(can);
    coins = [...coins.slice(0, i), ...SPLIT[coins[i]]!, ...coins.slice(i + 1)];
  }
  return sorted(coins) as CoinId[];
}
/** Mixed up, and not by chance still largest first. */
function mixed<T extends MoneyId>(ids: T[]): T[] {
  if (new Set(ids).size < 2) return ids;
  for (;;) { const m = shuffle(ids); if (m.some((id, i) => id !== sorted(ids)[i])) return m; }
}

/* ---------- level 1: count same coins ---------- */

const count: ExerciseBlock = {
  id: 'count',
  title: 'Count same coins',
  goal: 'Coins of one kind: five 10-cent coins are 50 ct; count on in tens, twos, fives and twenties; then 4 · 10 ct as equal groups.',
  points: [1, 1, 2, 2, 2],
  thumb: <CoinsIcon a="c10" b="c10" />,
  generate: (i) => {
    const kind: CoinId = (['c10', 'c2', 'c5', 'c20', pick(['c10', 'c5'] as CoinId[])] as CoinId[])[i];
    const k = kind === 'c20' ? int(2, 4) : int(2, kind === 'c2' ? 7 : 6);
    const ids = Array<CoinId>(k).fill(kind), v = COINS[kind].v;
    if (i === 4) {
      return {
        key: `cs-times-${k}-${v}`, prompt: <Eqn><b>{k}</b> <Op>·</Op> <b>{v} ct</b> <Op>=</Op> ?</Eqn>, say: 'How many cents are there?',
        visual: <MoneyPicture ids={ids} />, answer: { kind: 'number', value: k * v }, explanation: 'Equal groups: count on in the same step for every coin.',
      };
    }
    return {
      key: `cs-${k}-${v}`, prompt: null, say: 'How many cents are there?', visual: <MoneyPicture ids={ids} />, answer: { kind: 'number', value: k * v },
      explanation: `Every coin is worth ${v === 1 ? 'one cent' : `${v} cents`}. Count on in ${v === 2 ? 'twos' : v === 5 ? 'fives' : v === 10 ? 'tens' : 'twenties'}.`,
    };
  },
};

/* ---------- level 2: swap the coins (interactive) ---------- */

const SWAPS: { from: CoinId; count: number; to: CoinId; say: string }[] = [
  { from: 'c1', count: 10, to: 'c10', say: 'Drag ten 1-cent coins to the bank, to swap them for a 10-cent coin.' },
  { from: 'c5', count: 2, to: 'c10', say: 'Drag two 5-cent coins to the bank, to swap them for a 10-cent coin.' },
  { from: 'c2', count: 5, to: 'c10', say: 'Drag five 2-cent coins to the bank, to swap them for a 10-cent coin.' },
  { from: 'c10', count: 2, to: 'c20', say: 'Drag two 10-cent coins to the bank, to swap them for a 20-cent coin.' },
  { from: 'c10', count: 5, to: 'c50', say: 'Drag five 10-cent coins to the bank, to swap them for a 50-cent coin.' },
];
type SwapTask = { s: number; coins: CoinId[] };

function swapTask(i: number): SwapTask {
  const s = i < 2 ? int(0, 2) : int(0, 4), sw = SWAPS[s];
  const swapped = sw.count * COINS[sw.from].v;
  const bigger = CENT_COINS.filter((c) => COINS[c].v > COINS[sw.from].v);
  for (;;) {
    const others = Array.from({ length: int(1, 3) }, () => pick(bigger));
    if (total(others) + swapped <= 99) return { s, coins: [...sorted(others) as CoinId[], ...Array<CoinId>(sw.count).fill(sw.from)] };
  }
}
const afterSwap = ({ s, coins }: SwapTask) => {
  const sw = SWAPS[s];
  return sorted([...coins.filter((c) => c !== sw.from), sw.to]) as CoinId[];
};

const swap: ExerciseBlock = {
  id: 'swap',
  title: 'Swap the coins',
  goal: 'Drag small coins to the bank to swap them for one bigger coin (ten 1-cent coins for a 10-cent coin); in the next task, say how much money there is now: still the same.',
  points: [3, 1, 3, 1, 1],
  thumb: <CoinsIcon a="c1" b="c10" />,
  generate: pairs<SwapTask>(
    swapTask,
    (t) => {
      const sw = SWAPS[t.s];
      return {
        key: `sw-${keyOf(t.coins)}`, prompt: null, say: sw.say,
        answer: {
          kind: 'custom', initial: [] as number[],
          Input: (q: { value: number[]; onChange: (v: number[]) => void; disabled: boolean }) => <SwapInput coins={t.coins} from={sw.from} count={sw.count} to={sw.to} {...q} />,
          ready: (v: number[]) => v.length > 0,
          check: (v: number[]) => v.length === sw.count,
          solution: t.coins.map((c, i) => (c === sw.from ? i : -1)).filter((i) => i >= 0),
        },
        explanation: 'Pick up the small coins one at a time and drop them on the bank. When they are all there, you get one bigger coin for them.',
      };
    },
    (t) => {
      const after = afterSwap(t);
      return {
        key: `sw-ask-${keyOf(after)}`, prompt: null, say: 'How much money is there now?', visual: <MoneyPicture ids={after} />,
        answer: { kind: 'number', value: total(after) },
        explanation: 'Swapping coins doesn’t change how much money there is. Count on from the biggest coin.',
      };
    },
  ),
};

/* ---------- level 3: count mixed coins ---------- */

function centCoins(min: number, max: number, n: [number, number]): CoinId[] {
  for (;;) {
    const ids = Array.from({ length: int(n[0], n[1]) }, () => pick(CENT_COINS));
    const t = total(ids);
    if (t >= min && t <= max && new Set(ids).size >= 2) return sorted(ids) as CoinId[];
  }
}

const mixedCoins: ExerciseBlock = {
  id: 'mixed',
  title: 'Count mixed coins',
  goal: 'Mixed coins: count on from the biggest (50, 70, 80, 85, 87 ct); first lined up largest first, then mixed up.',
  points: [2, 2, 2, 2, 2],
  thumb: <CoinsIcon a="c50" b="c2" />,
  generate: (i) => {
    const ids = centCoins(12, 99, i < 2 ? [3, 4] : [3, 5]);
    const shown = i < 2 ? ids : mixed(ids);
    return {
      key: `cm-${keyOf(ids)}`, prompt: null, say: 'How many cents are there?', visual: <MoneyPicture ids={shown} />,
      answer: { kind: 'number', value: total(ids) }, explanation: i < 2 ? COUNT_ON : `In your head, put the biggest coins first. ${COUNT_ON}`,
    };
  },
};

/* ---------- logic: fewest coins ---------- */

/*
 * Fewest coins (a Beast Academy style: make an amount with as few coins as possible). The child finds the rule
 * themselves: the biggest coin that still fits, then the biggest that fits what's left. Starters: small amounts with
 * the coins 1, 2, 5 and 10. Puzzles: amounts to 99 with every cent coin; then a purse with only some coins, where the
 * biggest coin first doesn't work (60 ct from 50, 20, 20, 20, 5: three 20s).
 */
type PayProps = { value: number[]; onChange: (v: number[]) => void; disabled: boolean };

function fewestQuestion(amount: number, kinds: CoinId[]): Question {
  const best = fewest(amount, kinds);
  return {
    key: `fw-${amount}-${kinds.length}`,
    prompt: null,
    say: 'Pay exactly this much, with as few coins as you can.',
    answer: {
      kind: 'custom', initial: [] as number[],
      Input: (q: PayProps) => <PayInput amount={amount} kinds={kinds} {...q} />,
      ready: (v: number[]) => v.length > 0,
      check: (v: number[]) => total(v.map((k) => kinds[k])) === amount && v.length === best.length,
      solution: best.map((c) => kinds.indexOf(c)),
    },
    explanation: 'Take the biggest coin that still fits. Then take the biggest coin that fits what is left, until it is exactly right.',
  };
}

/** A purse where taking the biggest coin first doesn't work, and the amount can be paid in one or two ways. */
function trickyPurse(): { purse: CoinId[]; amount: number } {
  for (let tries = 0; tries < 4000; tries++) {
    const purse = sorted(Array.from({ length: int(4, 6) }, () => pick(CENT_COINS))) as CoinId[];
    // the amount: some of the purse's coins, so it can always be paid
    const amount = total(purse.filter(() => Math.random() < 0.5));
    if (amount < 6 || amount > 99 || amount >= total(purse)) continue;
    const ways = waysToPay(purse, amount, 3);
    if (!ways.length || ways.length > 2) continue;
    // taking the biggest coin that fits, from this purse, gets stuck
    let left = amount;
    for (const c of purse) if (COINS[c].v <= left) left -= COINS[c].v;
    if (left > 0) return { purse, amount };
  }
  return { purse: ['c50', 'c20', 'c20', 'c20', 'c5'], amount: 60 };
}

function purseQuestion(): Question {
  const { purse, amount } = trickyPurse();
  const way = waysToPay(purse, amount, 1)[0];
  return {
    key: `fp-${amount}-${keyOf(purse)}`,
    prompt: null,
    say: 'Pay exactly this much with the coins you have.',
    answer: {
      kind: 'custom', initial: [] as number[],
      Input: (q: PayProps) => <PayInput amount={amount} purse={purse} {...q} />,
      ready: (v: number[]) => v.length > 0,
      check: (v: number[]) => total(v.map((k) => purse[k])) === amount,
      solution: way,
    },
    explanation: 'The biggest coin doesn’t always work. If it leaves an amount you can’t make, put it back and try the next coin.',
  };
}

const SMALL: CoinId[] = ['c10', 'c5', 'c2', 'c1'];
const fewestStart: ExerciseBlock = {
  id: 'fewest-start',
  title: 'Fewest coins starters',
  goal: 'Logic: pay a small amount (7 ct) with as few coins as possible, dragging 10, 5, 2 and 1 cent coins onto the mat.',
  logic: true,
  points: [3, 3, 3, 3, 3],
  thumb: <CoinsIcon a="c5" b="c2" />,
  generate: (i) => fewestQuestion(pick(i < 2 ? [3, 4, 6, 7] : [8, 9, 12, 14, 16, 17]), SMALL),
};

const fewestCoins: ExerciseBlock = {
  id: 'fewest',
  title: 'Fewest coins',
  goal: 'Logic: amounts to 99 ct with as few coins as possible; then a purse with only some coins, where the biggest coin first doesn’t work.',
  logic: true,
  points: [3, 3, 4, 4, 4],
  thumb: <CoinsIcon a="c50" b="c20" />,
  generate: (i) => (i < 3 ? fewestQuestion(int(23, 99), CENT_COINS) : purseQuestion()),
};

/* ---------- level 5: euro coins and notes ---------- */

const EURO: (CoinId | NoteId)[] = ['n20', 'n10', 'n5', 'e2', 'e1'];
function euros(kinds: (CoinId | NoteId)[], n: [number, number]): MoneyId[] {
  for (;;) {
    const ids = Array.from({ length: int(n[0], n[1]) }, () => pick(kinds));
    if (total(ids) <= 50 && new Set(ids).size >= 2) return sorted(ids);
  }
}

const eurosLevel: ExerciseBlock = {
  id: 'euros',
  title: 'Euro coins and notes',
  goal: 'Whole euros: 2 € + 2 € + 1 €, a 10 € note and a 5 € note, notes and coins together, then in numbers.',
  points: [1, 2, 2, 2, 2],
  thumb: <span className="thumb-num">5 €</span>,
  generate: (i) => {
    const ids = i === 0 ? euros(['e2', 'e1'], [3, 4]) : i === 1 ? euros(['n10', 'n5'], [2, 3]) : euros(EURO, [3, 5]);
    if (i === 4) {
      return {
        key: `eu-num-${keyOf(ids)}`, prompt: <Eqn>{ids.map((id, k) => <span key={k}>{k > 0 && <Op>+</Op>} <b>{valueOf(id)} €</b> </span>)}<Op>=</Op> ?</Eqn>,
        say: 'How many euros is that?', answer: { kind: 'number', value: total(ids) }, explanation: 'Start with the biggest number and count on.',
      };
    }
    return {
      key: `eu-${keyOf(ids)}`, prompt: null, say: 'How many euros are there?', visual: <MoneyPicture ids={i === 3 ? mixed(ids) : ids} maxW={640} />,
      answer: { kind: 'number', value: total(ids) }, explanation: 'Notes and coins are counted the same way: the biggest first, then count on.',
    };
  },
};

/* ---------- level 6: enough to buy? ---------- */

const ENOUGH = [
  <span className="mo-opt"><span className="mo-ico">▼</span> Not enough</span>,
  <span className="mo-opt"><span className="mo-ico">=</span> Just enough</span>,
  <span className="mo-opt"><span className="mo-ico">▲</span> More than enough</span>,
];

const enough: ExerciseBlock = {
  id: 'enough',
  title: 'Enough to buy?',
  goal: 'A price tag and a purse: not enough, just enough, or more than enough (three choices).',
  points: [2, 2, 2, 2, 2],
  thumb: <ItemIcon id="apple" />,
  generate: () => {
    const price = int(3, 18) * 5, way = pick([-1, 0, 1] as const);
    const t = way === 0 ? price : price + way * pick([10, 15, 20]);
    if (t < 5 || t > 99) return enough.generate(0);
    const ids = coinsFor(t), item = pick(ITEMS);
    return {
      key: `en-${price}-${keyOf(ids)}`, example: `${price}-${t}`,
      prompt: <PriceAndPurse item={item} amount={price} ids={ids} />,
      say: 'Is there enough money to buy it?',
      answer: { kind: 'choice', options: ENOUGH, correct: way + 1 },
      explanation: 'Count the coins, the biggest first, and compare with the price on the tag.',
    };
  },
};

/* ---------- level 7: how much more do you need? ---------- */

const more: ExerciseBlock = {
  id: 'more',
  title: 'How much more do you need?',
  goal: 'Part-whole with money: 30 ct in the purse, the apple costs 45 ct: count on to the price (15 ct more); with coins, then in numbers.',
  points: [2, 2, 1, 2, 3],
  thumb: <span className="thumb-num">+? ct</span>,
  generate: (i) => {
    const have = i === 4 ? int(11, 60) : int(1, 6) * 10;
    const need = i === 4 ? int(4, 19) : pick([5, 10, 15, 20, 25, 30]);
    const price = have + need;
    if (price > 99) return more.generate(i);
    const item: ItemId = pick(ITEMS);
    switch (i) {
      case 2: return { key: `mr-sum-${have}-${price}`, prompt: <Eqn><b>{have} ct</b> <Op>+</Op> ? <Op>=</Op> <b>{price} ct</b></Eqn>, say: 'What number is missing?', answer: { kind: 'number', value: need }, explanation: 'Count on from the money you have to the price.' };
      case 3: return { key: `mr-take-${have}-${price}`, prompt: <Eqn><b>{price} ct</b> <Op>−</Op> <b>{have} ct</b> <Op>=</Op> ?</Eqn>, say: 'What number do you get?', answer: { kind: 'number', value: need }, explanation: 'Taking away is the same as counting on from the smaller number to the bigger one.' };
      default: {
        const ids = coinsFor(have, i === 4 ? 1 : 0);
        return {
          key: `mr-${price}-${keyOf(ids)}`, prompt: <PriceAndPurse item={item} amount={price} ids={ids} />, say: 'How much more money do you need?',
          answer: { kind: 'number', value: need }, explanation: 'Count the coins. Then count on from there to the price: that is how much more you need.',
        };
      }
    }
  },
};

/* ---------- predict: could that be right? ---------- */

const PAID = [
  <span className="mo-opt"><span className="mo-ico">▼</span> Too little</span>,
  <span className="mo-opt"><span className="mo-ico">=</span> Just right</span>,
  <span className="mo-opt"><span className="mo-ico">▲</span> Too much</span>,
];

const predict: ExerciseBlock = {
  id: 'predict',
  title: 'Could that be right?',
  goal: 'Predict: Paul paid with these coins, mixed up. Too little, just right or too much? He is only a few cents out.',
  points: [2, 2, 2, 2, 2],
  thumb: <span className="thumb-num">≈?</span>,
  generate: () => {
    const price = int(12, 90), off = pick([0, 0, 0, -1, 1, -2, 2, -5, 5]);
    const t = price + off;
    if (t < 5 || t > 99) return predict.generate(0);
    const ids = coinsFor(t, int(1, 2));
    return {
      key: `pd-${price}-${keyOf(ids)}`, example: `${price}-${t}`,
      prompt: <PriceAndPurse item={pick(ITEMS)} amount={price} ids={mixed(ids)} />,
      say: 'Paul paid with these coins. Is it too little, just right, or too much?',
      answer: { kind: 'choice', options: PAID, correct: off < 0 ? 0 : off === 0 ? 1 : 2 },
      explanation: 'Count the coins carefully, the biggest first, and compare with the price. Even one cent makes a difference.',
    };
  },
};

/* ---------- puzzle: shopping lists ---------- */

function combos(n: number, k: number): number[][] {
  if (k === 0) return [[]];
  const out: number[][] = [];
  for (let i = 0; i < n; i++) for (const rest of combos(i, k - 1)) out.push([...rest, i]);
  return out;
}

/** A shelf of `n` things where exactly one set of `slots` of them costs `target` (with `chosen` already in the basket). */
function makeShelf(n: number, slots: number, target: number, step: number, chosen = false): Shelf {
  const ids = shuffle(ITEMS);
  for (;;) {
    const fixed = chosen ? int(1, target / step - slots) * step : 0;
    const rest = target - fixed;
    // the answer first: `slots` prices that make what's left
    const answer: number[] = [];
    let left = rest;
    for (let k = 0; k < slots - 1; k++) { const p = int(1, left / step - (slots - 1 - k)) * step; answer.push(p); left -= p; }
    answer.push(left);
    if (answer.some((p) => p <= 0)) continue;
    const prices = [...answer];
    while (prices.length < n) prices.push(int(1, Math.floor((target - step) / step)) * step);
    if (new Set(prices).size !== prices.length) continue;
    const ok = combos(n, slots).filter((c) => c.reduce((s, i) => s + prices[i], 0) === rest);
    if (ok.length !== 1) continue;
    const order = shuffle(prices.map((_, i) => i));
    return {
      items: order.map((i, k) => ({ id: ids[k], price: prices[i] })),
      target, slots,
      chosen: chosen ? { id: ids[n], price: fixed } : undefined,
    };
  }
}

function shopQuestion(shelf: Shelf, starter: boolean): Question {
  const rest = shelf.target - (shelf.chosen?.price ?? 0);
  const answer = combos(shelf.items.length, shelf.slots).find((c) => c.reduce((s, i) => s + shelf.items[i].price, 0) === rest)!;
  const blanks = Array.from({ length: shelf.slots + (shelf.chosen ? 1 : 0) }, (_, k) => (k === 0 && shelf.chosen ? <b key={k}>{shelf.chosen.price} ct</b> : <span key={k}>?</span>));
  return {
    key: `sh-${shelf.target}-${shelf.chosen ? `c${shelf.chosen.price}-` : ''}${shelf.items.map((it) => it.price).join('-')}`,
    prompt: <Eqn>{blanks.map((b, k) => <span key={k}>{k > 0 && <Op>+</Op>} {b} </span>)}<Op>=</Op> <b>{shelf.target} ct</b></Eqn>,
    say: shelf.chosen ? 'What else goes in the basket, to cost exactly this much?' : shelf.slots === 2 ? 'Put two things in the basket that cost exactly this much together.' : 'Put three things in the basket that cost exactly this much together.',
    answer: {
      kind: 'custom', initial: Array(shelf.slots).fill(null) as Placed,
      Input: (q: { value: Placed; onChange: (v: Placed) => void; disabled: boolean }) => <ShopInput shelf={shelf} {...q} />,
      ready: (v: Placed) => v.every((x) => x !== null),
      check: (v: Placed) => v.every((x) => x !== null) && v.reduce<number>((s, x) => s + shelf.items[x as number].price, 0) === rest,
      solution: answer as Placed,
    },
    explanation: starter
      ? 'Count on from what is in the basket to the price. Which thing costs exactly what is missing?'
      : 'Try the most expensive thing first, and work out how much is still missing. Is there something that costs exactly that?',
  };
}

const shopStart: ExerciseBlock = {
  id: 'shop-start',
  title: 'Shopping list starters',
  goal: 'A short shelf: one thing is already in the basket, find the one that makes the amount; then two things from three.',
  points: [2, 2, 3, 3, 3],
  thumb: <ItemIcon id="pretzel" />,
  generate: (i) => shopQuestion(i < 2 ? makeShelf(3, 1, pick([20, 30, 40, 50]), 5, true) : makeShelf(3, 2, pick([20, 30, 40, 50]), 5), true),
};

const shop: ExerciseBlock = {
  id: 'shop',
  title: 'Shopping lists',
  goal: 'Which two things cost exactly 50 ct together? Longer shelves, prices in single cents too; later, three things.',
  points: [4, 4, 4, 5, 5],
  thumb: <ItemIcon id="lolly" />,
  generate: (i) => shopQuestion(i < 2 ? makeShelf(4, 2, pick([30, 40, 50, 60]), 5) : i < 3 ? makeShelf(4, 2, pick([25, 36, 48, 50]), 1) : makeShelf(4, 3, pick([50, 60, 80]), 5), false),
};

/* ---------- stretch ---------- */

function threeCoins(): Question {
  for (;;) {
    const amount = int(4, 99);
    const way = CENT_COINS.flatMap((a) => CENT_COINS.flatMap((b) => CENT_COINS.map((c) => [a, b, c] as CoinId[]))).find((w) => total(w) === amount);
    if (!way || fewest(amount).length === 3) continue; // the fewest coins would answer it without the twist
    return {
      key: `s-three-${amount}`, prompt: <svg className="mo" width={150} height={50} viewBox="0 0 150 50" role="img" aria-label="Three coins">{[25, 75, 125].map((x) => <circle key={x} cx={x} cy={25} r={21} className="mo-blank-coin" />)}</svg>,
      say: 'Pay exactly this much with three coins. Careful!',
      answer: {
        kind: 'custom', initial: [] as number[],
        Input: (q: PayProps) => <PayInput amount={amount} kinds={CENT_COINS} {...q} />,
        ready: (v: number[]) => v.length > 0,
        check: (v: number[]) => v.length === 3 && total(v.map((k) => CENT_COINS[k])) === amount,
        solution: way.map((c) => CENT_COINS.indexOf(c)),
      },
      explanation: 'Not the fewest coins this time, but exactly three. Swap one coin for two smaller ones, or two for one bigger one.',
    };
  }
}

const stretchQuestions: (() => Question)[] = [
  threeCoins,
  () => { const k = pick(['c10', 'c5', 'c20', 'c2'] as CoinId[]), t = pick([20, 40, 60]); const v = COINS[k].v; return t % v ? stretchQuestions[1]() : { key: `s-howmany-${v}-${t}`, prompt: <Eqn>? <Op>·</Op> <b>{v} ct</b> <Op>=</Op> <b>{t} ct</b></Eqn>, say: 'How many coins make it?', answer: { kind: 'number', value: t / v }, explanation: 'Count on in the coin’s step until you reach the amount. Count the steps.' }; },
  () => { const a = pick([50, 20, 10]), b = pick([20, 10, 5]), c = pick([20, 10]); const r = a + b - 2 * c; return r <= 0 ? stretchQuestions[2]() : { key: `s-sides-${a}-${b}-${c}`, prompt: <Eqn><b>{a} ct</b> <Op>+</Op> <b>{b} ct</b> <Op>=</Op> <b>{c} ct</b> <Op>+</Op> <b>{c} ct</b> <Op>+</Op> ?</Eqn>, say: 'What number makes both sides the same?', answer: { kind: 'number', value: r }, explanation: 'Work out the left side first. Then count on from the right side’s coins to it.' }; },
  () => { const has = pick([50, 60, 80]), cost = int(2, has / 5 - 1) * 5; return { key: `s-left-${has}-${cost}`, prompt: <Eqn><b>{has} ct</b> <Op>−</Op> <b>{cost} ct</b> <Op>=</Op> ?</Eqn>, say: 'Lena has this much money and buys a pretzel. How much does she have left?', answer: { kind: 'number', value: has - cost }, explanation: 'Count on from the price to the money she had: that is what is left.' }; },
  () => ({ key: 'tens-in-euro', example: 'euro', prompt: <Eqn><b>1 €</b> <Op>=</Op> ? <Op>·</Op> <b>10 ct</b></Eqn>, say: 'One euro is a hundred cents. How many 10-cent coins make one euro?', answer: { kind: 'number', value: 10 }, explanation: 'Count on in tens to a hundred: ten, twenty, thirty… Count the tens.' }),
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: tricky questions',
  goal: 'Harder and sneakier: exactly three coins (not the fewest), how many coins make an amount, both sides of =, money left after buying, 10-cent coins in a euro.',
  stretch: true,
  points: [3, 3, 3, 3, 3],
  thumb: <span className="thumb-stretch">?!</span>,
  generate: () => pick(stretchQuestions)(),
};

export const blocks: ExerciseBlock[] = [count, swap, mixedCoins, fewestStart, eurosLevel, enough, more, fewestCoins, predict, shopStart, shop, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(71)} fill="#FFF1D6" /></svg>
    <CoinsIcon a="c50" b="c20" />
  </span>
);

