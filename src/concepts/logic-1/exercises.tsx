import type { ReactElement } from 'react';
import { blobPath } from '../../kid/Blob';
import type { Placed } from '../../kid/Places';
import { pick, shuffle } from '../../practice/random';
import type { ExerciseBlock, Question } from '../../practice/types';
import {
  Boxes, COLOURS, Children, FitsIcon, FitsInput, HIDE_H, HideIcon, SpotInput, StarPiece, TeddyPiece, WHO_H, WHO_HOME, WHO_W, WORLDS, WhoIcon,
  boxLetters, childLetters, hideHome, hidePlaces, hideWidth, whoPlaces, type Box, type Child, type Colour, type World,
} from './Logic';

/*
 * "Logic: and, or" (docs/logic-stories.md, L1). The first logic chapter: *and* (both), *or* (one, the other or
 * both), and *not* used freely in the clues. What a child already knows is assumed and not taught: whether a sentence
 * is true of a picture, what "not" means, and ruling out ("not in the red box, so in the blue one").
 *
 *   And, Or          a sentence and four picture cards (with both things, one, the other, neither): drag every
 *                    card that fits into the frame
 *   Who is it?       six children; clues about hats, scarves and jumpers; drag the star onto the one that fits
 *   Hide and seek    boxes of three colours, two sizes, with or without a lid; clues; drag the teddy into its box
 *   It is not true   "it is not true that …" in front of one thing, then "and" and "or", then "no" (two nots)
 *   Stretch          neither, not both, two nots, and hide and seek with "not both"
 *
 * The clues of Who is it? and Hide and seek come in many combinations, so each clue is its own recorded sentence and
 * a task reads them one after another (`speech`). Every generator builds its picture from the clues and checks that
 * exactly one child or box fits, and that every clue is needed.
 */

/* ---------- every picture that fits ---------- */

export type Form = 'and' | 'or' | 'andNot' | 'noAnd' | 'notA' | 'notB' | 'notAnd' | 'notNo' | 'notBoth' | 'neither' | 'notOr';
const FITS: Record<Form, (a: boolean, b: boolean) => boolean> = {
  and: (a, b) => a && b,
  or: (a, b) => a || b,
  andNot: (a, b) => a && !b,
  noAnd: (a, b) => !a && b,
  notA: (a) => !a,
  notB: (_a, b) => !b,
  notAnd: (a, b) => !(a && b),
  notNo: (a) => a,
  notBoth: (a, b) => !(a && b),
  neither: (a, b) => !a && !b,
  notOr: (a, b) => !(a || b),
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
function sentence(f: Form, w: World): string {
  switch (f) {
    case 'and': return `${w.who} has ${w.a} and ${w.b}.`;
    case 'or': return `${w.who} has ${w.a} or ${w.b}.`;
    case 'andNot': return `${w.who} has ${w.a} and ${w.noB}.`;
    // what is there comes first, so "no" covers only what follows it ("no book and a pencil" sounds like neither)
    case 'noAnd': return `${w.who} has ${w.b} and ${w.noA}.`;
    case 'notA': return `It is not true that ${w.mid} has ${w.a}.`;
    case 'notB': return `It is not true that ${w.mid} has ${w.b}.`;
    case 'notAnd': return `It is not true that ${w.mid} has ${w.a} and ${w.b}.`;
    case 'notNo': return `It is not true that ${w.mid} has ${w.noA}.`;
    case 'notBoth': return `${cap(w.doesNotHave)} both ${w.a} and ${w.b}.`;
    case 'neither': return `${w.who} has ${w.noA} and ${w.noB}.`;
    case 'notOr': return `It is not true that ${w.mid} has ${w.a} or ${w.b}.`;
  }
}
const FIT_EXPLAIN: Record<Form, string> = {
  and: 'And means both. Only the picture with both things fits.',
  or: 'Or is happy with one, the other, or both. Only the picture with neither one doesn’t fit.',
  andNot: 'One thing must be there, and the other must not. Only one picture fits.',
  noAnd: 'One thing must be there, and the other must not. Only one picture fits.',
  notA: 'It is not true that it is there, so it is not there. Both pictures without it fit.',
  notB: 'It is not true that it is there, so it is not there. Both pictures without it fit.',
  notAnd: 'It is not true that both are there. One, the other, or neither is fine. Only the picture with both things doesn’t fit.',
  notNo: 'Two nots turn it back: the first thing is there. Both pictures with it fit.',
  notBoth: 'Not both: one, the other, or neither is fine. Only the picture with both things doesn’t fit.',
  neither: 'Neither thing may be there. Only the picture with neither one fits.',
  notOr: 'If either thing were there, it would be true. So only the picture with neither one fits.',
};
const FIT_ASK = 'Which pictures fit?';
const FIT_HOW = 'Drag every picture that fits into the frame.';

/** Every card is one of the four ways: with both things, the first only, the second only, neither. */
const WAYS: [boolean, boolean][] = [[true, true], [true, false], [false, true], [false, false]];

export function fitsQuestion(form: Form, world: World, how: boolean): Question {
  const ways = shuffle(WAYS);
  const fit = ways.map(([a, b], k) => (FITS[form](a, b) ? k : -1)).filter((k) => k >= 0);
  const said = sentence(form, world), ask = how ? FIT_HOW : FIT_ASK;
  const solution: Placed = ways.map((_, p) => fit[p] ?? null);
  return {
    key: `fit-${form}-${world.id}-${ways.map(([a, b]) => (a ? 'y' : 'n') + (b ? 'y' : 'n')).join('')}`,
    example: world.id,
    prompt: null,
    // what to do first, the sentence to check last, so it's still in mind when the child starts
    say: `${ask} ${said}`,
    speech: [ask, said],
    answer: {
      kind: 'custom',
      initial: [null, null, null, null] as Placed,
      Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => (
        <FitsInput cards={ways.map(([a, b]) => world.draw(a, b))} {...p} />
      ),
      ready: (v: Placed) => v.some((x) => x !== null),
      check: (v: Placed) => {
        const placed = v.filter((x): x is number => x !== null).sort();
        return placed.length === fit.length && placed.every((x, k) => x === fit[k]);
      },
      solution,
    },
    explanation: FIT_EXPLAIN[form],
  };
}

export const world = () => pick(WORLDS);

const and: ExerciseBlock = {
  id: 'and',
  title: 'And',
  goal: 'A sentence with “and” (Mia has a hat and a scarf) and four pictures: drag every one that fits; then one thing and not the other (a hat and no scarf).',
  points: [2, 2, 2, 3, 3],
  thumb: <FitsIcon world={0} />,
  generate: (i) => fitsQuestion((['and', 'and', 'andNot', 'noAnd', 'andNot'] as Form[])[i], world(), i === 0),
};

const or: ExerciseBlock = {
  id: 'or',
  title: 'Or',
  goal: 'A sentence with “or” (Ben has an apple or a pear): one, the other or both fit; then “and” and “or” mixed, so the word decides.',
  points: [2, 2, 2, 3, 3],
  thumb: <FitsIcon world={1} />,
  generate: (i) => fitsQuestion((['or', 'or', 'or', 'and', 'or'] as Form[])[i], world(), i === 0),
};

/* ---------- clues, for Who is it? and Hide and seek ---------- */

interface Clue<T> { id: string; text: string; test: (x: T) => boolean }

/**
 * Picks `n` different things for the picture so that exactly one fits every clue and, where it can, every clue is
 * needed (without any one of them, more than one thing would fit). Returns null when the clues can't be met with `n`
 * things (too many or too few fit), so the caller picks other clues.
 */
function pickThings<T>(all: T[], clues: Clue<T>[], n: number, strict: boolean): { things: T[]; target: number } | null {
  const fits = (x: T, cs: Clue<T>[]) => cs.every((c) => c.test(x));
  const yes = all.filter((x) => fits(x, clues)), no = all.filter((x) => !fits(x, clues));
  if (yes.length === 0 || no.length < n - 1) return null;
  for (let t = 0; t < 60; t++) {
    const things = shuffle([pick(yes), ...shuffle(no).slice(0, n - 1)]);
    const needed = clues.length < 2 || clues.every((_, k) => things.filter((x) => fits(x, clues.filter((__, j) => j !== k))).length > 1);
    if (needed || !strict) return { things, target: things.findIndex((x) => fits(x, clues)) };
  }
  return null;
}

/** Tries clue sets from `make` until one can be pictured; after many tries, gives up on "every clue is needed". */
function build<T>(all: T[], make: () => Clue<T>[], n: number): { clues: Clue<T>[]; things: T[]; target: number } {
  for (let t = 0; ; t++) {
    const clues = make();
    const got = pickThings(all, clues, n, t < 200);
    if (got) return { clues, ...got };
  }
}

const spotAnswer = (n: number, target: number, Input: (p: { value: Placed; onChange: (v: Placed) => void; disabled: boolean; verdict?: 'right' | 'wrong' | null }) => ReactElement) => {
  const solution: Placed = Array(n).fill(null);
  solution[target] = 0;
  return {
    kind: 'custom' as const,
    initial: Array(n).fill(null) as Placed,
    Input,
    ready: (v: Placed) => v.some((x) => x !== null),
    check: (v: Placed) => v[target] === 0,
    solution,
  };
};

/* ---------- who is it? ---------- */

const ALL_CHILDREN: Child[] = [true, false].flatMap((hat) => [true, false].flatMap((scarf) => COLOURS.map((colour) => ({ hat, scarf, colour }))));
type Thing = 'hat' | 'scarf';
const other = (t: Thing): Thing => (t === 'hat' ? 'scarf' : 'hat');
const has = (t: Thing, v: boolean): Clue<Child> => ({ id: `${v ? '' : 'no'}${t}`, text: `The child has ${v ? 'a' : 'no'} ${t}.`, test: (c) => c[t] === v });
const jumper = (col: Colour, v: boolean): Clue<Child> => ({ id: `${v ? '' : 'not'}${col}`, text: `The child’s jumper is ${v ? '' : 'not '}${col}.`, test: (c) => (c.colour === col) === v });
// what the child has comes first, so "no" covers only what follows it
const hatAndScarf = (h: boolean, s: boolean): Clue<Child> => ({
  id: `and${h ? 'h' : 'n'}${s ? 's' : 'n'}`,
  text: !h && s ? 'The child has a scarf and no hat.' : `The child has ${h ? 'a hat' : 'no hat'} and ${s ? 'a scarf' : 'no scarf'}.`,
  test: (c) => c.hat === h && c.scarf === s,
});
const hatOrScarf: Clue<Child> = { id: 'or', text: 'The child has a hat or a scarf.', test: (c) => c.hat || c.scarf };
const thingOrJumper = (t: Thing, col: Colour): Clue<Child> => ({ id: `or${t}${col}`, text: `The child has a ${t} or a ${col} jumper.`, test: (c) => c[t] || c.colour === col });

const bool = () => Math.random() < 0.5;
const thing = (): Thing => pick(['hat', 'scarf'] as Thing[]);
const colour = () => pick(COLOURS);

export const WHO_CLUES: (() => Clue<Child>[])[] = [
  () => [Math.random() < 0.6 ? has(thing(), bool()) : jumper(colour(), true)],
  () => [hatAndScarf(bool(), bool())],
  () => [has(thing(), bool()), jumper(colour(), false)],
  () => [hatOrScarf, jumper(colour(), false)],
  () => { const t = thing(); return [has(t, false), thingOrJumper(other(t), colour())]; },
];

export function whoQuestion(make: () => Clue<Child>[], how: boolean, n = 6): Question {
  const { clues, things: kids, target } = build(ALL_CHILDREN, make, n);
  const ask = how ? 'Who is it? Drag the star onto the child.' : 'Who is it?';
  const places = whoPlaces(kids.length);
  return {
    key: `who-${clues.map((c) => c.id).join('-')}-${kids.map(childLetters).join('')}`,
    example: clues.map((c) => c.id).join('-'),
    prompt: null,
    say: [ask, ...clues.map((c) => c.text)].join(' '),
    speech: [ask, ...clues.map((c) => c.text)],
    answer: spotAnswer(kids.length, target, (p) => (
      <SpotInput width={WHO_W} height={WHO_H} home={WHO_HOME} places={places} piece={<StarPiece />} title={`${kids.length} children, and a star to put on the one the clues describe`} {...p}>
        <Children kids={kids} />
      </SpotInput>
    )),
    explanation: 'Take the clues one at a time, and rule out every child that doesn’t fit. Only one child is left.',
  };
}

const who: ExerciseBlock = {
  id: 'who',
  title: 'Who is it?',
  goal: 'Six children with or without a hat and a scarf, in red, blue or green jumpers; one or two clues with and, or, not: drag the star onto the one child who fits.',
  points: [2, 2, 3, 3, 4],
  thumb: <WhoIcon />,
  generate: (i) => whoQuestion(WHO_CLUES[i], i === 0),
};

/* ---------- hide and seek ---------- */

const ALL_BOXES: Box[] = COLOURS.flatMap((c) => [true, false].flatMap((big) => [true, false].map((lid) => ({ colour: c, big, lid }))));
const inColour = (col: Colour, v: boolean): Clue<Box> => ({ id: `${v ? '' : 'not'}${col}`, text: v ? `It is in a ${col} box.` : `It is not in a ${col} box.`, test: (b) => (b.colour === col) === v });
const inBig = (v: boolean): Clue<Box> => ({ id: v ? 'big' : 'notbig', text: v ? 'It is in a big box.' : 'It is not in a big box.', test: (b) => b.big === v });
const withLid = (v: boolean): Clue<Box> => ({ id: v ? 'lid' : 'nolid', text: v ? 'It is in a box with a lid.' : 'It is in a box with no lid.', test: (b) => b.lid === v });
const colourOrBig = (col: Colour): Clue<Box> => ({ id: `or${col}big`, text: `It is in a ${col} box or a big box.`, test: (b) => b.colour === col || b.big });
const lidOrColour = (col: Colour): Clue<Box> => ({ id: `orlid${col}`, text: `It is in a box with a lid or in a ${col} box.`, test: (b) => b.lid || b.colour === col });
const notNot = (col: Colour): Clue<Box> => ({ id: `notnot${col}`, text: `It is not in a ${col} box and not in a big box.`, test: (b) => b.colour !== col && !b.big });
const notBoth = (col: Colour): Clue<Box> => ({ id: `notboth${col}`, text: `It is not in a box that is ${col} and big.`, test: (b) => !(b.colour === col && b.big) });

const anyOr = () => (bool() ? colourOrBig(colour()) : lidOrColour(colour()));
const anyLiteral = () => pick([() => inColour(colour(), bool()), () => inBig(bool()), () => withLid(bool())])();

const HIDE: { n: number; make: () => Clue<Box>[] }[] = [
  { n: 4, make: () => [anyOr(), anyLiteral()] },
  { n: 4, make: () => [withLid(bool()), inColour(colour(), true)] },
  { n: 5, make: () => [inBig(bool()), inColour(colour(), false), withLid(bool())] },
  { n: 6, make: () => [anyOr(), inBig(bool()), inColour(colour(), false)] },
  { n: 6, make: () => [notNot(colour()), anyOr()] },
];

function hideQuestion(n: number, make: () => Clue<Box>[], how: boolean): Question {
  const { clues, things: boxes, target } = build(ALL_BOXES, make, n);
  const ask = how ? 'Where is the teddy? Drag it into its box.' : 'Where is the teddy?';
  return {
    key: `hide-${clues.map((c) => c.id).join('-')}-${boxes.map(boxLetters).join('')}`,
    example: clues.map((c) => c.id).join('-'),
    prompt: null,
    say: [ask, ...clues.map((c) => c.text)].join(' '),
    speech: [ask, ...clues.map((c) => c.text)],
    answer: spotAnswer(boxes.length, target, (p) => (
      <SpotInput width={hideWidth(boxes.length)} height={HIDE_H} home={hideHome(boxes.length)} places={hidePlaces(boxes)} piece={<TeddyPiece />} title="Boxes, and a teddy to put in the box the clues describe" {...p}>
        <Boxes boxes={boxes} />
      </SpotInput>
    )),
    explanation: 'Take the clues one at a time, and rule out every box that doesn’t fit. Only one box is left.',
  };
}

const hide: ExerciseBlock = {
  id: 'hide',
  title: 'Hide and seek',
  goal: 'Four to six boxes in three colours, big or small, with or without a lid; two or three clues mixing and, or, not: drag the teddy into the one box that fits.',
  points: [2, 3, 3, 4, 4],
  thumb: <HideIcon />,
  generate: (i) => hideQuestion(HIDE[i].n, HIDE[i].make, i === 0),
};

/* ---------- it is not true ---------- */

/*
 * "It is not true that …" first in front of something plain (a hat), then in front of "and" and "or", and only then
 * in front of "no" (two nots), so the stretch doesn't open with a double negation.
 */
const notTrue: ExerciseBlock = {
  id: 'not-true',
  title: 'It is not true',
  goal: '“It is not true that Mia has a hat” (the pictures without a hat fit), then in front of “and” and “or”, then two nots: “it is not true that Mia has no hat”.',
  points: [2, 2, 3, 3, 3],
  thumb: <FitsIcon world={2} />,
  generate: (i) => fitsQuestion((['notA', 'notB', 'notAnd', 'notOr', 'notNo'] as Form[])[i], world(), false),
};

/* ---------- stretch ---------- */

const stretch: ExerciseBlock = {
  id: 'stretch',
  title: 'Stretch: tricky not',
  goal: 'Neither (no apple and no pear), not both (does not have both), two nots, then hide and seek with “not in a box that is red and big”.',
  stretch: true,
  points: [3, 3, 3, 3, 4],
  thumb: <span className="thumb-stretch">?!</span>,
  generate: (i) => (i < 3
    ? fitsQuestion((['neither', 'notBoth', 'notNo'] as Form[])[i], world(), false)
    : i === 3 ? hideQuestion(5, () => [notBoth(colour()), withLid(bool())], false)
      : hideQuestion(6, () => [notBoth(colour()), anyOr()], false)),
};

export const blocks: ExerciseBlock[] = [and, or, who, hide, notTrue, stretch];

/** The explainer's picture in the dock. */
export const playThumb = (
  <span className="thumb-play">
    <svg viewBox="0 0 100 100" aria-hidden="true"><path d={blobPath(41)} fill="#EDE5FF" /></svg>
    <FitsIcon world={0} />
  </span>
);
