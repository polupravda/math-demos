import { blobPath } from '../../kid/Blob';
import type { Placed } from '../../kid/Places';
import { pairs } from '../../practice/pairs';
import { pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import { LogicCharacter } from '../../kid/LogicCharacters';
import { Card, FitsInput, WORLDS as THINGS, type World as ThingWorld } from '../logic-1/Logic';
import { FACTS, WORLDS as DAYS, YES_NO, type Fact } from '../logic-2/Logic2';
import { CHAINS, TWO, chainAsk, direction, explainDir, type ChainDir, type Dir } from '../logic-2/exercises';
import {
  CardRow, FormulaCard, SignGlyph, SlideChainInput, and, answerOf, at, evalF, fromFact, fromItem, imp, keyOf, no, or,
  type Atom, type F,
} from './Logic3';

/*
 * "Logic: signs" (docs/logic-stories.md, L3). The children have met not, and, or and if in words in L1 and L2; now
 * each gets its sign, through its character: Notto ¬, Andy ∧, Orla ∨, Cliff →. Once a sign is introduced, clue cards
 * are shown in signs and pictures and are no longer read as sentences, so the child reads the signs; "Show me" still
 * says them in words.
 *
 *   Turn it over         ¬ in front of a picture: which pictures fit the card? which card says it?
 *   Andy or Orla?        ∧ and ∨ cards: which pictures fit?
 *   Which card is true?  a picture and three cards, one true
 *   Read the slide       → cards and a fact card: Yes, No or Can't tell (the four ways of L2, in signs)
 *   Which sign?          a sentence and a card with an empty circle: which sign goes in it?
 *   Groups               cards with a group (brackets): Yes, No or Can't tell
 *   Which card says it?  a sentence and three cards, two of them traps
 *   Slide chains         slide cards put in a row, then a question
 *   Stretch              the owner's example: the weather, going out, the park or Oma
 *
 * Every answer is worked out by trying every case (Logic3.tsx).
 */

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const thingWorld = () => pick(THINGS);
const A = (w: ThingWorld) => at(fromItem(w.id, 0));
const B = (w: ThingWorld) => at(fromItem(w.id, 1));
const WAYS: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];

/* ---------- every picture that fits a card ---------- */

function fitsCard(f: F, w: ThingWorld, how: boolean, explanation: string): Question {
  const ways = shuffle(WAYS);
  const has = ([a, b]: [boolean, boolean]) => (id: string) => (id.endsWith('a') ? a : b);
  const fit = ways.map((way, k) => (evalF(f, has(way)) ? k : -1)).filter((k) => k >= 0);
  const ask = how ? 'Drag every picture that fits the card into the frame.' : 'Which pictures fit the card?';
  return {
    key: `fc-${w.id}-${keyOf(f)}-${ways.map(([a, b]) => (a ? 'y' : 'n') + (b ? 'y' : 'n')).join('')}`, example: w.id,
    prompt: <CardRow cards={[f]} />, say: ask, speech: [ask],
    answer: {
      kind: 'custom', initial: [null, null, null, null] as Placed,
      Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => <FitsInput cards={ways.map(([a, b]) => w.draw(a, b))} {...p} />,
      ready: (v: Placed) => v.some((x) => x !== null),
      check: (v: Placed) => { const got = v.filter((x): x is number => x !== null).sort(); return got.length === fit.length && got.every((x, k) => x === fit[k]); },
      solution: ways.map((_, p) => fit[p] ?? null) as Placed,
    },
    explanation,
  };
}

/** A sentence and three cards: which card says it? */
function whichCard(key: string, example: string, sentence: string, right: F, traps: F[], explanation: string): Question {
  const cards = shuffle([right, ...traps]);
  const ask = 'Which card says it?';
  return {
    key, example, prompt: null, say: `${ask} ${sentence}`, speech: [ask, sentence],
    answer: { kind: 'choice', options: cards.map((f) => <FormulaCard f={f} />), correct: cards.indexOf(right) },
    explanation,
  };
}

/* ---------- level 1: turn it over (¬) ---------- */

const NOT_FITS = 'Notto turns it over: not this thing. The pictures without it fit.';
const notLevel: ExerciseBlock = {
  id: 'not',
  title: 'Turn it over',
  goal: 'Notto’s sign ¬ in front of a picture: drag every picture that fits the card (¬ hat: the pictures without a hat); two Nottos turn it back; then which card says “Mia has no hat”.',
  points: [2, 2, 3, 2, 3],
  thumb: <span className="thumb-num">¬</span>,
  generate: (i) => {
    const w = thingWorld();
    switch (i) {
      case 0: return fitsCard(no(A(w)), w, true, NOT_FITS);
      case 1: return fitsCard(no(B(w)), w, false, NOT_FITS);
      case 2: return fitsCard(no(no(A(w))), w, false, 'Two Nottos turn it back: the pictures with this thing fit.');
      case 3: return whichCard(`wc-no-${w.id}`, w.id, `${w.who} has ${w.noA}.`, no(A(w)), [A(w), no(B(w))], `${cap(w.noA)}: Notto in front of the picture.`);
      default: return whichCard(`wc-nono-${w.id}`, w.id, `It is not true that ${w.mid} has ${w.noA}.`, no(no(A(w))), [no(A(w)), no(no(B(w)))], 'Two nots: two Nottos in front of the picture.');
    }
  },
};

/* ---------- level 2: Andy or Orla? (∧ ∨) ---------- */

const andyOrla: ExerciseBlock = {
  id: 'andy-orla',
  title: 'Andy or Orla?',
  goal: 'Cards with Andy’s ∧ (both) and Orla’s ∨ (one, the other or both), read from the signs alone: drag every picture that fits; then ∧ with ¬ (hat ∧ ¬ scarf, ¬ hat ∧ ¬ scarf).',
  points: [2, 2, 2, 3, 3],
  thumb: <span className="thumb-num">∧∨</span>,
  generate: (i) => {
    const w = thingWorld();
    return [
      () => fitsCard(and(A(w), B(w)), w, true, 'Andy needs both poles: only the picture with both things fits.'),
      () => fitsCard(or(A(w), B(w)), w, false, 'Orla catches one, the other, or both. Only the picture with neither one doesn’t fit.'),
      () => fitsCard(i === 2 ? or(A(w), B(w)) : and(A(w), B(w)), w, false, i === 2 ? 'Orla catches one, the other, or both. Only the picture with neither one doesn’t fit.' : 'Andy needs both poles: only the picture with both things fits.'),
      () => fitsCard(and(A(w), no(B(w))), w, false, 'Andy needs both: the first thing, and Notto’s not the second. Only one picture fits.'),
      () => fitsCard(and(no(A(w)), no(B(w))), w, false, 'Andy needs both: not the first and not the second. Only the picture with neither one fits.'),
    ][i]();
  },
};

/* ---------- level 3: which card is true? ---------- */

const POOL_EASY = (w: ThingWorld): F[] => [and(A(w), B(w)), or(A(w), B(w)), no(A(w)), no(B(w)), A(w), B(w)];
const POOL_HARD = (w: ThingWorld): F[] => [...POOL_EASY(w), and(A(w), no(B(w))), and(no(A(w)), B(w)), or(no(A(w)), B(w)), or(A(w), no(B(w))), and(no(A(w)), no(B(w))), no(and(A(w), B(w)))];

const trueCard: ExerciseBlock = {
  id: 'true',
  title: 'Which card is true?',
  goal: 'A picture (Mia with a hat and no scarf) and three cards in signs: only one is true for the picture; later cards mix ¬ with ∧ and ∨.',
  points: [2, 2, 3, 3, 3],
  thumb: <span className="thumb-num">✓?</span>,
  generate: (i) => {
    const w = thingWorld(), way = pick(WAYS);
    const has = (id: string) => (id.endsWith('a') ? way[0] : way[1]);
    const pool = shuffle(i < 2 ? POOL_EASY(w) : POOL_HARD(w));
    const yes = pool.find((f) => evalF(f, has))!, nos = pool.filter((f) => !evalF(f, has)).slice(0, 2);
    const cards = shuffle([yes, ...nos]);
    const ask = 'Which card is true for this picture?';
    return {
      key: `tc-${w.id}-${way.map((v) => (v ? 'y' : 'n')).join('')}-${cards.map(keyOf).join('-')}`, example: w.id,
      prompt: null, say: ask, speech: [ask],
      visual: <svg className="lc3-scene" viewBox="-76 -76 152 152" width={190} height={190} aria-label="What happened"><Card>{w.draw(way[0], way[1])}</Card></svg>,
      answer: { kind: 'choice', options: cards.map((f) => <FormulaCard f={f} />), correct: cards.indexOf(yes) },
      explanation: 'Check each card against the picture. Only one card is true.',
    };
  },
};

/* ---------- level 4: read the slide (→) ---------- */

const litF = (fact: Fact, v: boolean): F => (v ? at(fromFact(fact)) : no(at(fromFact(fact))));

function yesNoCards(key: string, example: string, cards: F[], ask: Atom, explanation: string): Question {
  const say = ask.fact!.ask;
  const correct = answerOf(cards, ask);
  if (correct < 0) throw new Error(`clues clash: ${key}`);
  return { key, example, prompt: <CardRow cards={cards} />, say, speech: [say], answer: { kind: 'choice', options: YES_NO, correct }, explanation };
}

function slideQuestion(dir: Dir, neg: boolean): Question {
  const w = pick(DAYS);
  const { rule, fact, ask } = direction(w, dir, neg);
  const cards = [imp(litF(rule.a.fact, rule.a.v), litF(rule.b.fact, rule.b.v)), litF(fact.fact, fact.v)];
  return yesNoCards(`sl-${dir}-${w.id}-${cards.map(keyOf).join('-')}`, w.id, cards, fromFact(ask), explainDir(dir, rule.a, rule.b));
}

const slide: ExerciseBlock = {
  id: 'slide',
  title: 'Read the slide',
  goal: 'Cliff’s slide → on a card (rain → umbrella) and what is so today, in signs only: Yes, No or Can’t tell; the four ways of L2, then a slide with Notto on both ends.',
  points: [3, 3, 3, 3, 4],
  thumb: <span className="thumb-num">→</span>,
  generate: (i) => slideQuestion((['mp', 'da', 'mt', 'ac', 'mt'] as Dir[])[i], i === 4),
};

/* ---------- level 5: which sign goes in the circle? ---------- */

const SIGNS = ['not', 'and', 'or', 'imp'] as const;
const SIGN_SAY = {
  not: 'Not is Notto: its sign goes in front.',
  and: 'And means both: that’s Andy.',
  or: 'Or is Orla, who catches one, the other, or both.',
  imp: 'If … then is Cliff’s slide.',
};

function signQuestion(key: string, example: string, sentence: string, card: F, sign: typeof SIGNS[number]): Question {
  const ask = 'Which sign goes in the circle?';
  return {
    key, example, prompt: <CardRow cards={[card]} />, say: `${ask} ${sentence}`, speech: [ask, sentence],
    answer: { kind: 'choice', options: SIGNS.map((s) => <SignGlyph op={s} />), correct: SIGNS.indexOf(sign) },
    explanation: SIGN_SAY[sign],
  };
}

const whichSign: ExerciseBlock = {
  id: 'which-sign',
  title: 'Which sign?',
  goal: 'A sentence read aloud and a card with an empty circle: which sign goes in it, ¬, ∧, ∨ or →? Last, the circle inside a group.',
  points: [2, 2, 2, 3, 3],
  thumb: <span className="thumb-num">○</span>,
  generate: (i) => {
    if (i === 0 || i === 3) {
      const w = pick(DAYS), P = at(fromFact(w.p)), Q = at(fromFact(w.q));
      return i === 0
        ? signQuestion(`sg-imp-${w.id}`, w.id, `If ${w.p.yes}, ${w.q.yes}.`, { k: 'imp', x: P, y: Q, blank: true }, 'imp')
        : signQuestion(`sg-not-${w.id}`, w.id, `If ${w.p.no}, ${w.q.no}.`, imp({ k: 'not', x: P, blank: true }, no(Q)), 'not');
    }
    if (i === 4) {
      const t = pick(TWO);
      return signQuestion(`sg-grp-${t.cond.id}`, t.cond.id, `If ${t.cond.yes}, ${t.or}.`, imp(at(fromFact(t.cond)), { k: 'or', x: at(fromFact(t.b1)), y: at(fromFact(t.b2)), blank: true }), 'or');
    }
    const w = thingWorld(), op = i === 1 ? 'and' : 'or';
    return signQuestion(`sg-${op}-${w.id}`, w.id, `${w.who} has ${w.a} ${op} ${w.b}.`, { k: op, x: A(w), y: B(w), blank: true }, op);
  },
};

/* ---------- level 6: groups ---------- */

const IF2: { x: Fact; y: Fact; z: Fact; join: 'and' | 'or' }[] = [
  { x: FACTS.rain, y: FACTS.lsnow, z: FACTS.wellies, join: 'or' },
  { x: FACTS.oma, y: FACTS.birthday, z: FACTS.cake, join: 'or' },
  { x: FACTS.sunny, y: FACTS.saturday, z: FACTS.lake, join: 'and' },
  { x: FACTS.birthday, y: FACTS.sunny, z: FACTS.park, join: 'and' },
];
const CASE_SAY = ['Every way that fits the cards says yes.', 'Every way that fits the cards says no.', 'Some ways that fit the cards say yes, and some say no. We can’t tell.'];

function groupQuestion(i: number): Question {
  const F_ = (f: Fact, v = true) => litF(f, v);
  if (i === 0 || i === 3) {
    const t = pick(TWO);
    const rule = imp(F_(t.cond), i === 0 ? or(F_(t.b1), F_(t.b2)) : and(F_(t.b1), F_(t.b2)));
    const cards = i === 0 ? [rule, F_(t.cond), F_(t.b2, false)] : [rule, F_(t.b2, false)];
    const ask = i === 0 ? t.b1 : t.cond;
    const q = yesNoCards(`gr-${'abcde'[i]}-${cards.map(keyOf).join('-')}`, t.cond.id, cards, fromFact(ask), '');
    return { ...q, explanation: CASE_SAY[(q.answer as { correct: number }).correct] };
  }
  const want = i === 1 ? 'and' : 'or';
  const g = pick(IF2.filter((x) => x.join === want));
  const rule = imp(want === 'and' ? and(F_(g.x), F_(g.y)) : or(F_(g.x), F_(g.y)), F_(g.z));
  const cards = i === 1 ? [rule, F_(g.x), F_(g.y, false)] : i === 2 ? [rule, F_(g.z, false)] : [rule, F_(g.z)];
  const ask = i === 1 ? g.z : g.x;
  const q = yesNoCards(`gr-${'abcde'[i]}-${cards.map(keyOf).join('-')}`, g.z.id, cards, fromFact(ask), '');
  return { ...q, explanation: CASE_SAY[(q.answer as { correct: number }).correct] };
}

const groups: ExerciseBlock = {
  id: 'groups',
  title: 'Groups',
  goal: 'Cards with a group, read from the signs: the slide lands in a group (sun → park ∨ pool) or starts from one (rain ∨ snow → wellies); Yes, No or Can’t tell.',
  points: [3, 4, 4, 4, 4],
  thumb: <span className="thumb-num">( )</span>,
  generate: groupQuestion,
};

/* ---------- level 7: which card says it? ---------- */

const says: ExerciseBlock = {
  id: 'says',
  title: 'Which card says it?',
  goal: 'A sentence read aloud and three cards: the right one and two traps (the slide turned round, ∧ for ∨, the group in the wrong place, Notto in the wrong place).',
  points: [3, 3, 4, 4, 4],
  thumb: <span className="thumb-num">?→</span>,
  generate: (i) => {
    if (i === 0 || i === 3) {
      const w = pick(DAYS), P = at(fromFact(w.p)), Q = at(fromFact(w.q));
      return i === 0
        ? whichCard(`sy-imp-${w.id}`, w.id, `If ${w.p.yes}, ${w.q.yes}.`, imp(P, Q), [imp(Q, P), and(P, Q)], 'The slide goes from what happens first to what follows.')
        : whichCard(`sy-neg-${w.id}`, w.id, `If ${w.p.no}, ${w.q.no}.`, imp(no(P), no(Q)), [imp(P, no(Q)), imp(no(Q), no(P))], 'Both ends have Notto in front, and the slide goes from the “if”.');
    }
    if (i === 2) {
      const t = pick(TWO), C = at(fromFact(t.cond)), B1 = at(fromFact(t.b1)), B2 = at(fromFact(t.b2));
      return whichCard(`sy-grp-${t.cond.id}`, t.cond.id, `If ${t.cond.yes}, ${t.and}.`, imp(C, and(B1, B2)), [imp(and(C, B1), B2), and(C, and(B1, B2))], 'The slide goes from the “if” to the group of both things.');
    }
    const w = thingWorld();
    return i === 1
      ? whichCard(`sy-or-${w.id}`, w.id, `${w.who} has ${w.a} or ${w.b}.`, or(A(w), B(w)), [and(A(w), B(w)), imp(A(w), B(w))], 'Or is Orla.')
      : whichCard(`sy-nand-${w.id}`, w.id, `It is not true that ${w.mid} has ${w.a} and ${w.b}.`, no(and(A(w), B(w))), [and(no(A(w)), B(w)), and(no(A(w)), no(B(w)))], 'Notto in front of the whole group: not both.');
  },
};

/* ---------- level 8: slide chains (pairs) ---------- */

type Chain = { chain: Fact[]; tray: F[]; order: number[] };
const CH_DIR: ChainDir[] = ['fwd', 'fwd', 'back', 'back', 'ac'];
const slideRules = (chain: Fact[], n: number) => chain.slice(0, n).map((f, k) => imp(at(fromFact(f)), at(fromFact(chain[k + 1]))));

const slideChains: ExerciseBlock = {
  id: 'slide-chains',
  title: 'Slide chains',
  goal: 'Three slide cards (snow → sledging, sledging → cold hands …) dragged into a row, later with one that doesn’t belong; in the next task, a question answered from the chain.',
  points: [3, 3, 4, 4, 4],
  thumb: <span className="thumb-num">→→</span>,
  generate: pairs<Chain>(
    (i) => {
      const chain = pick(CHAINS);
      const rules = slideRules(chain, 3);
      const extra = i >= 2 ? [pick(slideRules(pick(CHAINS.filter((c) => c !== chain)), 3))] : [];
      const tray = shuffle([...rules, ...extra]);
      return { chain, tray, order: rules.map((r) => tray.indexOf(r)) };
    },
    ({ chain, tray, order }, i) => {
      const ask = i === 0 ? 'Put the slide cards in a row, so the pictures meet.' : 'Put the slide cards in a row.';
      return {
        key: `sc-${chain.map((f) => f.id).join('')}-${tray.map(keyOf).join('-')}`, example: chain[0].id, prompt: null, say: ask, speech: [ask],
        answer: {
          kind: 'custom', initial: [null, null, null] as Placed,
          Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => <SlideChainInput cards={tray} places={3} {...p} />,
          ready: (v: Placed) => v.every((x) => x !== null), check: (v: Placed) => v.every((x, k) => x === order[k]), solution: order as Placed,
        },
        explanation: 'Start with the card whose first picture is on no other card. Then find the card that starts with its last picture.',
      };
    },
    ({ chain }, i) => {
      const { fact, ask, explanation } = chainAsk(chain, 3, CH_DIR[i]);
      const cards = [...slideRules(chain, 3), litF(fact.fact, fact.v)];
      return yesNoCards(`sca-${CH_DIR[i]}-${cards.map(keyOf).join('-')}`, chain[0].id, cards, fromFact(ask), explanation);
    },
  ),
};

/* ---------- stretch: the owner's example ---------- */

const EX_EXPLAIN = [
  'The weather is nice, so we go out. We go out, so to the park or to Oma. Not the park, so Oma.',
  'The cards say nothing about bad weather. Maybe we went out and visited Oma, maybe we stayed at home. We can’t tell.',
  'If the weather had been nice, we would have gone out, and then to the park or to Oma. We went to neither, so the weather was not nice.',
  'We visited Oma, but maybe we went out in bad weather. We can’t tell if the weather was nice.',
  'We went out, so to the park or to Oma. Not the park, so Oma.',
];

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: the weather and Oma',
  goal: 'Nice weather → out; out → park ∨ Oma; ¬ park; and one more card: did we visit Oma? Was the weather nice? Sure answers and Can’t tell.',
  stretch: true,
  points: [4, 4, 4, 4, 4],
  thumb: <span className="thumb-stretch">?!</span>,
  generate: (i) => {
    const N = at(fromFact(FACTS.nice)), O = at(fromFact(FACTS.out)), P = at(fromFact(FACTS.park2)), V = at(fromFact(FACTS.visit));
    const base = [imp(N, O), imp(O, or(P, V)), no(P)];
    const [extra, ask] = ([[N, FACTS.visit], [no(N), FACTS.visit], [no(V), FACTS.nice], [V, FACTS.nice], [O, FACTS.visit]] as [F, Fact][])[i];
    return yesNoCards(`ex-${'abcde'[i]}`, 'ex', [...base, extra], fromFact(ask), EX_EXPLAIN[i]);
  },
};

export const blocks: ExerciseBlock[] = [notLevel, andyOrla, trueCard, slide, whichSign, groups, says, slideChains, stretch];

/** The explainer's picture in the dock: Notto's sign. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(67)} fill="#DDF5F1" /></svg>
    <LogicCharacter sign="¬" size={40} />
  </span>
);

