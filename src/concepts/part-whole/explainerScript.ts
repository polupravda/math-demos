import type { Step } from '../../kid/Storyboard';

/*
 * The explainer for "Part-whole and fact families", as a storyboard (src/kid/Storyboard.tsx; the strategy is in
 * docs/design-decisions.md, "Explainer animations").
 *
 *   1. Meet Seven. Seven splits into two parts, three and four; each part steps out and turns into its own colours.
 *   2. The number bond: three and four are the parts, seven is the whole.
 *   3. The four facts, each one acted out: 3 + 4 = 7; turned around, 4 + 3 = 7; take three away, 7 − 3 = 4;
 *      take four away, 7 − 4 = 3. Four facts from the same three numbers: a fact family.
 *   4. A cup hides one part: seven in all, four in view, so three are hiding.
 *
 * Everything is placed on a fixed 1200 × 570 stage (SVG user units).
 */

export const STAGE = { w: 1200, h: 570 };
/** One block, and the ground the towers stand on. */
export const U = 50;
export const G = 470;
/** Where a tower can stand: the whole in the middle, the two parts left and right of it. */
export const X = { whole: 265, left: 190, right: 340 };
/** How far a part rises when it's taken away. */
const LIFT = 130;
export const PARTS = { a: 3, b: 4 };
export const WHOLE = PARTS.a + PARTS.b;

export interface Scene {
  /** Block k counts from the bottom of Seven: 0–2 are the part of three, 3–6 the part of four. */
  blocks: { x: number; y: number; own: boolean; o: number }[];
  labels: Record<'whole' | 'a' | 'b', { x: number; y: number; o: number }>;
  bond: number;
  /** Opacity of each of the four facts, and the ring round them when they're one family. */
  facts: number[];
  family: number;
  cup: { o: number; down: boolean };
}

/** The four facts, in the order they're acted out, and where they're written. */
export const FACTS: { text: string; x: number; y: number }[] = [
  { text: '3 + 4 = 7', x: 790, y: 430 },
  { text: '4 + 3 = 7', x: 1010, y: 430 },
  { text: '7 − 3 = 4', x: 790, y: 515 },
  { text: '7 − 4 = 3', x: 1010, y: 515 },
];
export const BOND = { whole: { x: 900, y: 95 }, a: { x: 800, y: 270 }, b: { x: 1000, y: 270 }, r: 56 };

const isA = (k: number) => k < PARTS.a;

function start(): Scene {
  return {
    blocks: Array.from({ length: WHOLE }, (_, k) => ({ x: X.whole, y: G - (k + 1) * U, own: false, o: 1 })),
    labels: {
      whole: { x: X.whole + U / 2, y: G - WHOLE * U - 24, o: 0 },
      a: { x: X.left + U / 2, y: G + 58, o: 0 },
      b: { x: X.right + U / 2, y: G + 58, o: 0 },
    },
    bond: 0,
    facts: [0, 0, 0, 0],
    family: 0,
    cup: { o: 0, down: false },
  };
}
export const START = start();

/** Stand part a (or b) at column x, lifted if it's been taken away. */
function place(s: Scene, part: 'a' | 'b', x: number, lifted = false) {
  s.blocks.forEach((bl, k) => {
    if (isA(k) !== (part === 'a')) return;
    const h = part === 'a' ? k : k - PARTS.a;
    Object.assign(bl, { x, y: G - (h + 1) * U - (lifted ? LIFT : 0), own: true, o: lifted ? 0.18 : 1 });
  });
  s.labels[part].x = x + U / 2;
  s.labels[part].o = lifted ? 0.3 : 1;
}

export const STEPS: Step<Scene>[] = [
  { say: 'Meet Seven!', caption: '7', change: (s) => { s.labels.whole.o = 1; }, small: true },
  {
    say: 'Watch Seven split into two parts!', caption: '7 splits into two parts.',
    change: (s) => { place(s, 'a', X.left); place(s, 'b', X.right); s.labels.a.o = 0; s.labels.b.o = 0; s.labels.whole.o = 0; },
  },
  { say: 'This part is three. And this part is four.', caption: '3 and 4', change: (s) => { s.labels.a.o = 1; s.labels.b.o = 1; } },
  { say: 'Three and four are the parts. Seven is the whole.', caption: 'The parts are 3 and 4. The whole is 7.', change: (s) => { s.bond = 1; } },
  { say: 'Three plus four makes seven.', caption: '3 + 4 = 7', change: (s) => { s.facts[0] = 1; } },
  {
    say: 'Turn them around. Four plus three still makes seven!', caption: '4 + 3 = 7',
    change: (s) => { place(s, 'a', X.right); place(s, 'b', X.left); s.facts[1] = 1; },
  },
  { say: 'Now take the three away. Four are left.', caption: '7 − 3 = 4', change: (s) => { place(s, 'a', X.right, true); s.facts[2] = 1; } },
  {
    say: 'Put it back, and take the four away. Three are left.', caption: '7 − 4 = 3',
    change: (s) => { place(s, 'a', X.right); place(s, 'b', X.left, true); s.facts[3] = 1; },
  },
  {
    say: 'Four facts from the same three numbers. That’s a fact family!', caption: 'A fact family: 3, 4 and 7',
    change: (s) => { place(s, 'b', X.left); s.family = 1; },
  },
  {
    say: 'Now a cup hides one part.', caption: 'A cup hides a part.',
    change: (s) => { s.family = 0; s.cup = { o: 1, down: true }; s.labels.a.o = 0; s.labels.whole = { x: (X.left + X.right + U) / 2, y: 70, o: 1 }; },
  },
  { say: 'There are seven in all, and I can see four. How many are under the cup?', caption: '7 in all, 4 in view. How many are hiding?', change: () => {} },
  { say: 'Three! Because four and three make seven.', caption: '4 + 3 = 7, so 3 are hiding.', change: (s) => { s.cup = { o: 0, down: false }; s.labels.a.o = 1; } },
];

/** Every line the explainer says, for the recording script. */
export const NARRATION = STEPS.map((s) => s.say);
