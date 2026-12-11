import type { ReactElement } from 'react';
import { blobPath } from '../../kid/Blob';
import type { Placed } from '../../kid/Places';
import { pairs } from '../../practice/pairs';
import { pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import {
  CardsBoard, ChainInput, Clues, DayCard, DayIcon, DayOption, DominoIcon, FACTS, WORLDS, YES_NO, said,
  type Clue, type Fact, type Lit, type World,
} from './Logic2';

/*
 * "Logic: if … then" (docs/logic-stories.md, L2). A rule says what happens *if*: "If it rains, Paul takes his
 * umbrella." The four directions of "if" come apart, one at a time:
 *
 *   what happens       it rains, so he takes it (a sure Yes)
 *   it didn't happen   it doesn't rain: the rule says nothing, Can't tell
 *   backwards          he has no umbrella, so it didn't rain (a sure No)
 *   muddy paws         he has his umbrella: maybe it rained, maybe not, Can't tell
 *
 * Before any of them is asked in words, the child works with the four possible days of a world (the possibility
 * cards: rain or sun, umbrella or not): drags away the day that breaks the rule, then the days a fact rules out, and
 * reads the answer off the days that are left ("Show it before you change it"). Then chains of two rules, dominoes
 * to put in order, and rules whose "then" is two things (or, and).
 *
 * Every answer is worked out by trying every possible day (`answerOf`), never written by hand.
 */

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const lit = (fact: Fact, v = true): Lit => ({ fact, v });
const not = (l: Lit): Lit => ({ fact: l.fact, v: !l.v });

/* ---------- the engine: try every possible day ---------- */

function holds(c: Clue, has: (f: Fact) => boolean): boolean {
  const is = (l: Lit) => has(l.fact) === l.v;
  if (c.kind === 'fact') return is(c.l);
  if (c.kind === 'rule') return !is(c.a) || is(c.b);
  return !is(c.a) || (c.join === 'or' ? c.b.some(is) : c.b.every(is));
}
const factsOf = (clues: Clue[]): Fact[] => {
  const all = new Set<Fact>();
  for (const c of clues) {
    if (c.kind === 'fact') all.add(c.l.fact);
    else { all.add(c.a.fact); (c.kind === 'rule' ? [c.b] : c.b).forEach((l) => all.add(l.fact)); }
  }
  return [...all];
};
/** 0: Yes (true on every possible day), 1: No (false on every one), 2: Can't tell. */
export function answerOf(clues: Clue[], ask: Fact): 0 | 1 | 2 {
  const facts = factsOf(clues).includes(ask) ? factsOf(clues) : [...factsOf(clues), ask];
  const seen = new Set<boolean>();
  for (let m = 0; m < 1 << facts.length; m++) {
    const has = (f: Fact) => !!(m & (1 << facts.indexOf(f)));
    if (clues.every((c) => holds(c, has))) seen.add(has(ask));
  }
  return seen.size === 2 ? 2 : seen.has(true) ? 0 : 1;
}

const sentence = (c: Clue): string => (c.kind === 'fact' ? `${cap(said(c.l))}.` : c.kind === 'rule' ? `If ${said(c.a)}, ${said(c.b)}.` : '');
const letters = (clues: Clue[]) => clues.map((c) => (c.kind === 'fact' ? `${c.l.v ? '' : 'n'}${c.l.fact.id}` : c.kind === 'rule'
  ? `${c.a.v ? '' : 'n'}${c.a.fact.id}${c.b.v ? '' : 'n'}${c.b.fact.id}` : `${c.a.fact.id}${c.join}`)).join('-');

/* ---------- the four directions ---------- */

export type Dir = 'mp' | 'da' | 'mt' | 'ac';
/** A world's rule, "if p then q" (pos) or "if not p then not q" (neg), and the fact and question of a direction. */
export function direction(w: World, dir: Dir, neg = false): { rule: Clue & { kind: 'rule' }; fact: Lit; ask: Fact } {
  const a = lit(w.p, !neg), b = lit(w.q, !neg);
  const rule = { kind: 'rule' as const, a, b };
  switch (dir) {
    case 'mp': return { rule, fact: a, ask: w.q };
    case 'da': return { rule, fact: not(a), ask: w.q };
    case 'mt': return { rule, fact: not(b), ask: w.p };
    case 'ac': return { rule, fact: b, ask: w.p };
  }
}
export function explainDir(dir: Dir, a: Lit, b: Lit): string {
  switch (dir) {
    case 'mp': return `${cap(said(a))}, so ${said(b)}.`;
    case 'da': return `The rule only says what happens if ${said(a)}. Today ${said(not(a))}, so we can’t tell.`;
    case 'mt': return `If ${said(a)}, ${said(b)}. But ${said(not(b))}, so ${said(not(a))}.`;
    case 'ac': return `The rule goes one way only. ${cap(said(b))}, but maybe for another reason: we can’t tell if ${said(a)}.`;
  }
}

function yesNo(key: string, example: string, clues: Clue[], ask: Fact, explanation: string, extra: string[] = [], visual?: ReactElement): Question {
  const speech = [...clues.filter((c) => c.kind !== 'fact').map(sentence), ...extra, ...clues.filter((c) => c.kind === 'fact').map(sentence), ask.ask];
  return {
    key, example, prompt: <Clues clues={clues} />, say: speech.join(' '), speech, visual,
    answer: { kind: 'choice', options: YES_NO, correct: answerOf(clues, ask) },
    explanation,
  };
}

/** A direction asked in words (the rule as a domino, the fact as a card), with a second rule as a hint if `hint`. */
function dirQuestion(dir: Dir, neg: boolean, hint = false): Question {
  const w = pick(WORLDS);
  const { rule, fact, ask } = direction(w, dir, neg);
  return yesNo(`${dir}${hint ? 'h' : ''}-${w.id}-${letters([rule, { kind: 'fact', l: fact }])}`, w.id, [rule, { kind: 'fact', l: fact }], ask,
    explainDir(dir, rule.a, rule.b), hint ? [w.alt] : []);
}

/* ---------- level 1: what happens? ---------- */

const what: ExerciseBlock = {
  id: 'what',
  title: 'What happens?',
  goal: 'A rule and what is so today (if it rains, Paul takes his umbrella; it rains): which of three days is today? Then rules with “not” (if it does not rain, Paul does not take his umbrella).',
  points: [2, 2, 2, 3, 3],
  thumb: <DayIcon w={0} />,
  generate: (i) => {
    const w = pick(WORLDS), neg = i >= 3;
    const { rule, fact } = direction(w, 'mp', neg);
    const right: [boolean, boolean] = [rule.a.v, rule.b.v];
    const days = shuffle<[boolean, boolean]>([right, [right[0], !right[1]], [!right[0], right[1]]]);
    const speech = ['Which picture shows what happens?', sentence(rule), sentence({ kind: 'fact', l: fact })];
    return {
      key: `what-${w.id}-${neg ? 'n' : 'p'}-${days.map(([p, q]) => (p ? 'y' : 'n') + (q ? 'y' : 'n')).join('')}`, example: w.id,
      prompt: <Clues clues={[rule, { kind: 'fact', l: fact }]} />, say: speech.join(' '), speech,
      answer: { kind: 'choice', options: days.map(([p, q]) => <DayOption w={w} p={p} q={q} />), correct: days.indexOf(right) },
      explanation: explainDir('mp', rule.a, rule.b),
    };
  },
};

/* ---------- level 2: which day breaks the rule? ---------- */

const WAYS: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];
const dayCards = (w: World, days: [boolean, boolean][]) => days.map(([p, q]) => <DayCard w={w} p={p} q={q} />);
const placedSet = (v: Placed) => v.filter((x): x is number => x !== null).sort();
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x, k) => x === b[k]);

const breaks: ExerciseBlock = {
  id: 'breaks',
  title: 'Which day breaks the rule?',
  goal: 'Four possible days of a world and a rule: drag the one day that can’t happen into the grey box (only rain without the umbrella breaks “if it rains, Paul takes his umbrella”).',
  points: [2, 2, 2, 3, 3],
  thumb: <DayIcon w={1} />,
  generate: (i) => {
    const w = pick(WORLDS), neg = i >= 3;
    const { rule } = direction(w, 'mp', neg);
    const days = shuffle(WAYS);
    const bad = days.findIndex(([p, q]) => p === rule.a.v && q !== rule.b.v);
    const ask = i === 0 ? 'Which day breaks the rule? Drag it into the grey box.' : 'Which day breaks the rule?';
    const speech = [ask, sentence(rule)];
    return {
      key: `brk-${w.id}-${neg ? 'n' : 'p'}-${days.map(([p, q]) => (p ? 'y' : 'n') + (q ? 'y' : 'n')).join('')}`, example: w.id,
      prompt: <Clues clues={[rule]} />, say: speech.join(' '), speech,
      answer: {
        kind: 'custom', initial: [null] as Placed,
        Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => <CardsBoard cards={dayCards(w, days)} places={1} {...p} />,
        ready: (v: Placed) => v[0] !== null, check: (v: Placed) => v[0] === bad, solution: [bad] as Placed,
      },
      explanation: `A day when ${said(rule.a)} but ${said(not(rule.b))} breaks the rule.`,
    };
  },
};

/* ---------- level 3: what's left? (pairs: drag away, then answer) ---------- */

type Left = { w: World; days: [boolean, boolean][]; fact: Lit };
const LEFT_SAY = ['All the days left say yes.', 'All the days left say no.', 'One day left says yes, and one says no. We can’t tell.'];

/** The days still possible, as a row of cards to read the answer from. */
const DaysRow = ({ w, days }: { w: World; days: [boolean, boolean][] }) => (
  <svg className="lc-days" viewBox={`0 0 ${days.length * 160} 160`} width={days.length * 160} height={160} aria-label="The days that are left">
    {days.map(([p, q], k) => <g key={k} transform={`translate(${80 + k * 160} 80)`}><DayCard w={w} p={p} q={q} /></g>)}
  </svg>
);

const left: ExerciseBlock = {
  id: 'left',
  title: 'What’s left?',
  goal: 'The three days a rule allows and what is so today: drag away the days that can’t be today; in the next task, read the answer off the days that are left (Yes, No, or Can’t tell when they disagree).',
  points: [2, 2, 2, 2, 3],
  thumb: <DayIcon w={2} />,
  generate: pairs<Left>(
    (i) => {
      const w = pick(WORLDS);
      const days = shuffle(WAYS.filter(([p, q]) => !(p && !q)));
      const fact = i < 2 ? lit(w.p, Math.random() < 0.5) : i < 4 ? lit(w.q, Math.random() < 0.5) : lit(pick([w.p, w.q]), Math.random() < 0.5);
      return { w, days, fact };
    },
    ({ w, days, fact }, i) => {
      const rule: Clue = { kind: 'rule', a: lit(w.p), b: lit(w.q) };
      const isP = fact.fact === w.p;
      const gone = days.map(([p, q], k) => ((isP ? p : q) !== fact.v ? k : -1)).filter((k) => k >= 0);
      const solution: Placed = [gone[0] ?? null, gone[1] ?? null];
      const ask = i === 0 ? 'Drag away the days that can’t be today.' : 'Which days can’t be today?';
      const speech = [ask, sentence(rule), sentence({ kind: 'fact', l: fact })];
      return {
        key: `lft-${w.id}-${letters([{ kind: 'fact', l: fact }])}-${days.map(([p, q]) => (p ? 'y' : 'n') + (q ? 'y' : 'n')).join('')}`, example: w.id,
        prompt: <Clues clues={[rule, { kind: 'fact', l: fact }]} />, say: speech.join(' '), speech,
        answer: {
          kind: 'custom', initial: [null, null] as Placed,
          Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => <CardsBoard cards={dayCards(w, days)} places={2} {...p} />,
          ready: (v: Placed) => v.some((x) => x !== null), check: (v: Placed) => sameSet(placedSet(v), [...gone].sort()), solution,
        },
        explanation: `Today ${said(fact)}. Drag away the days where that isn’t so.`,
      };
    },
    ({ w, days, fact }) => {
      const rule: Clue = { kind: 'rule', a: lit(w.p), b: lit(w.q) };
      const isP = fact.fact === w.p;
      const kept = days.filter(([p, q]) => (isP ? p : q) === fact.v);
      const clues: Clue[] = [rule, { kind: 'fact', l: fact }];
      const ask = isP ? w.q : w.p;
      const q = yesNo(`lfa-${w.id}-${letters(clues)}`, w.id, clues, ask, '', [], <DaysRow w={w} days={kept} />);
      return { ...q, explanation: LEFT_SAY[(q.answer as { correct: number }).correct] };
    },
  ),
};

/* ---------- levels 4–7: the directions in words ---------- */

const didnt: ExerciseBlock = {
  id: 'didnt',
  title: 'It didn’t happen',
  goal: 'The rule’s “if” is not so today (it does not rain): the rule says nothing, so Can’t tell. The first task names another reason in a second rule; one sure Yes among them.',
  points: [3, 3, 2, 3, 3],
  thumb: <span className="thumb-num">?</span>,
  generate: (i) => [() => dirQuestion('da', false, true), () => dirQuestion('da', false), () => dirQuestion('mp', false), () => dirQuestion('da', false), () => dirQuestion('da', true)][i](),
};

const muddy: ExerciseBlock = {
  id: 'muddy',
  title: 'Muddy paws starters',
  goal: 'What follows is so (Paul takes his umbrella): did the “if” happen? Can’t tell, since a rule goes one way only; the first task names another reason. One backwards task (a sure No) among them.',
  points: [3, 3, 3, 3, 3],
  thumb: <span className="thumb-num">?!</span>,
  generate: (i) => [() => dirQuestion('ac', false, true), () => dirQuestion('ac', false), () => dirQuestion('mt', false), () => dirQuestion('ac', false), () => dirQuestion('ac', true)][i](),
};

const backwards: ExerciseBlock = {
  id: 'backwards',
  title: 'Backwards',
  goal: 'What follows is not so (Paul has no umbrella), so the “if” didn’t happen: a sure No. Last, a rule with “not” turned round: a sure Yes.',
  points: [3, 3, 3, 3, 4],
  thumb: <span className="thumb-num">↩</span>,
  generate: (i) => dirQuestion('mt', i === 4),
};

const allFour: ExerciseBlock = {
  id: 'all-four',
  title: 'All four ways',
  goal: 'One of each, in a new world every time: what happens (Yes), it didn’t happen (Can’t tell), backwards (No), muddy paws (Can’t tell), backwards with “not” (Yes).',
  points: [3, 3, 3, 3, 4],
  thumb: <DayIcon w={3} />,
  generate: (i) => dirQuestion((['mp', 'da', 'mt', 'ac', 'mt'] as Dir[])[i], i === 4),
};

/* ---------- chains ---------- */

export const CHAINS: Fact[][] = [
  [FACTS.lsnow, FACTS.sledging, FACTS.cold, FACTS.cocoa],
  [FACTS.rain, FACTS.puddles, FACTS.wellies, FACTS.jump],
  [FACTS.shine, FACTS.lake, FACTS.boat, FACTS.ducks],
  [FACTS.practise, FACTS.well, FACTS.claps, FACTS.sticker],
  [FACTS.oma, FACTS.cake, FACTS.smell, FACTS.happy],
];
export const rulesOf = (chain: Fact[], n: number): (Clue & { kind: 'rule' })[] =>
  chain.slice(0, n).map((f, k) => ({ kind: 'rule' as const, a: lit(f), b: lit(chain[k + 1]) }));

export type ChainDir = 'fwd' | 'back' | 'ac' | 'da';
export function chainAsk(chain: Fact[], n: number, dir: ChainDir): { fact: Lit; ask: Fact; explanation: string } {
  const first = chain[0], last = chain[n], mid = chain.slice(1, n);
  switch (dir) {
    case 'fwd': return { fact: lit(first), ask: last, explanation: `${cap(first.yes)}, so ${[...mid, last].map((f) => f.yes).join(', so ')}.` };
    case 'back': return { fact: lit(last, false), ask: first, explanation: `${cap(last.no)}, so ${[...mid].reverse().concat(first).map((f) => f.no).join(', so ')}.` };
    case 'ac': return { fact: lit(last), ask: first, explanation: `The dominoes go one way only. ${cap(last.yes)}, but maybe for another reason: we can’t tell if ${first.yes}.` };
    case 'da': return { fact: lit(first, false), ask: last, explanation: `The dominoes only say what happens if ${first.yes}. Today ${first.no}, so we can’t tell.` };
  }
}

const chains: ExerciseBlock = {
  id: 'chains',
  title: 'Chains',
  goal: 'Two rules in a row (if it snows, we go sledging; if we go sledging, our hands get cold): forwards (Yes), backwards (No), and the two ways that give Can’t tell.',
  points: [3, 3, 4, 4, 4],
  thumb: <DominoIcon />,
  generate: (i) => {
    const chain = pick(CHAINS);
    const rules = rulesOf(chain, 2);
    const dir = (['fwd', 'fwd', 'back', 'ac', 'da'] as ChainDir[])[i];
    const { fact, ask, explanation } = chainAsk(chain, 2, dir);
    const clues: Clue[] = [...rules, { kind: 'fact', l: fact }];
    return yesNo(`chn-${dir}-${letters(clues)}`, chain[0].id, clues, ask, explanation);
  },
};

/* ---------- dominoes (pairs: put them in order, then answer) ---------- */

type Dom = { chain: Fact[]; n: number; tray: { a: Lit; b: Lit }[]; order: number[] };
const DOM_DIR: ChainDir[] = ['fwd', 'fwd', 'back', 'back', 'ac'];

const dominoes: ExerciseBlock = {
  id: 'dominoes',
  title: 'Domino chains',
  goal: 'Rules as one-way dominoes: drag them into a row so each picture meets the same picture on the next one (later with one that doesn’t belong); in the next task, answer from the chain.',
  points: [3, 3, 4, 4, 4],
  thumb: <DominoIcon />,
  generate: pairs<Dom>(
    (i) => {
      const chain = pick(CHAINS), n = i < 2 ? 2 : 3;
      const rules = rulesOf(chain, n).map((r) => ({ a: r.a, b: r.b }));
      const extra = i >= 2 ? [pick(rulesOf(pick(CHAINS.filter((c) => c !== chain)), 3))].map((r) => ({ a: r.a, b: r.b })) : [];
      const tray = shuffle([...rules, ...extra]);
      return { chain, n, tray, order: rules.map((r) => tray.indexOf(r)) };
    },
    ({ chain, n, tray, order }, i) => {
      const ask = i === 0 ? 'Put the dominoes in a row, so the pictures meet.' : 'Put the dominoes in a row.';
      return {
        key: `dom-${chain.slice(0, n + 1).map((f) => f.id).join('')}-${tray.map((d) => d.a.fact.id).join('')}`, example: chain[0].id,
        prompt: null, say: ask, speech: [ask],
        answer: {
          kind: 'custom', initial: Array(n).fill(null) as Placed,
          Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => <ChainInput dominoes={tray} places={n} {...p} />,
          ready: (v: Placed) => v.every((x) => x !== null), check: (v: Placed) => v.every((x, k) => x === order[k]), solution: order as Placed,
        },
        explanation: 'Start with the domino whose left picture is on no other domino. Then find the one that starts with its right picture.',
      };
    },
    ({ chain, n }, i) => {
      const { fact, ask, explanation } = chainAsk(chain, n, DOM_DIR[i]);
      const clues: Clue[] = [...rulesOf(chain, n), { kind: 'fact', l: fact }];
      return yesNo(`doa-${DOM_DIR[i]}-${letters(clues)}`, chain[0].id, clues, ask, explanation);
    },
  ),
};

/* ---------- stretch: if … then … or / and ---------- */

export const TWO: { cond: Fact; b1: Fact; b2: Fact; or: string; and: string }[] = [
  { cond: FACTS.sunny, b1: FACTS.park, b2: FACTS.pool, or: 'we go to the park or to the pool', and: 'we go to the park and to the pool' },
  { cond: FACTS.saturday, b1: FACTS.pancakes, b2: FACTS.waffles, or: 'Opa makes pancakes or waffles', and: 'Opa makes pancakes and waffles' },
  { cond: FACTS.birthday, b1: FACTS.bike, b2: FACTS.helmet, or: 'Mia gets a bike or a helmet', and: 'Mia gets a bike and a helmet' },
];

function stretchQuestion(i: number): Question {
  const t = pick(TWO);
  const join: 'or' | 'and' = i === 2 || i === 4 ? 'and' : 'or';
  const rule: Clue = { kind: 'group', a: lit(t.cond), b: [lit(t.b1), lit(t.b2)], join };
  const ruleSaid = `If ${t.cond.yes}, ${join === 'or' ? t.or : t.and}.`;
  const [facts, ask, explanation]: [Lit[], Fact, string] = [
    [[lit(t.cond), lit(t.b2, false)], t.b1, `${cap(t.cond.yes)}, so ${t.or}. ${cap(t.b2.no)}, so ${t.b1.yes}.`],
    [[lit(t.b1, false), lit(t.b2, false)], t.cond, `If ${t.cond.yes}, ${t.or}. But ${t.b1.no}, and ${t.b2.no}. So ${t.cond.no}.`],
    [[lit(t.b1)], t.cond, `${cap(t.b1.yes)}, but maybe for another reason: we can’t tell if ${t.cond.yes}.`],
    [[lit(t.cond), lit(t.b2)], t.b1, `Or can be both: ${t.b2.yes}, and maybe ${t.b1.yes} too. We can’t tell.`],
    [[lit(t.b2, false)], t.cond, `If ${t.cond.yes}, ${t.and}. But ${t.b2.no}, so ${t.cond.no}.`],
  ][i] as [Lit[], Fact, string];
  const clues: Clue[] = [rule, ...facts.map((l) => ({ kind: 'fact' as const, l }))];
  const speech = [ruleSaid, ...facts.map((l) => `${cap(said(l))}.`), ask.ask];
  return {
    key: `str-${'abcde'[i]}-${t.cond.id}`, example: t.cond.id, prompt: <Clues clues={clues} />, say: speech.join(' '), speech,
    answer: { kind: 'choice', options: YES_NO, correct: answerOf(clues, ask) }, explanation,
  };
}

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: if … then … or',
  goal: 'Rules whose “then” is two things: if it is sunny, we go to the park or to the pool. Ruling out one, ruling out both (backwards), and the two ways that give Can’t tell (or can be both).',
  stretch: true,
  points: [4, 4, 4, 4, 4],
  thumb: <span className="thumb-stretch">?!</span>,
  generate: stretchQuestion,
};

export const blocks: ExerciseBlock[] = [what, breaks, left, didnt, muddy, backwards, allFour, chains, dominoes, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(53)} fill="#E3F4FF" /></svg>
    <DayIcon w={0} />
  </span>
);
