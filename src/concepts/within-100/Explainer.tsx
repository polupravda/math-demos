import { UNIT_BLOCK, towerColour } from '../part-whole/Towers';
import { BlockStory, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';

/*
 * The first explainer of "Adding and subtracting within 100" (P1.5): the moves of Crossing ten, with tens in front.
 * 34 + 5: the ones join the ones (39). + 20: the tens join the tens, and the ones stay (59). + 4: one block fills the
 * ones up to ten, ten ones make a new ten, three are left (63). − 5: the three ones go first, back to the ten (60), then
 * two blocks leave a ten and the eight left are ones (58).
 *
 * Tens are plain tens (white with Ten's red outline) and ones plain red blocks: every ten is worth the same, and so is
 * every one ("Same look, same thing" in docs/design-decisions.md).
 */

const U = 30, G = 480, INK = '#2B2A4C';
const TEN = (k: number) => towerColour(10, k);
const col = (t: number) => 110 + t * (U + 8);
const ONES = col(6) + 18, EXTRA = ONES + U + 16;

function start(): StoryScene {
  const s: StoryScene = {};
  for (let t = 0; t < 6; t++) for (let y = 0; y < 10; y++) s[`t${t}-${y}`] = { kind: 'block', x: col(t), y: G - (y + 1) * U, u: U, ...{ fill: TEN(y).fill, stroke: TEN(y).border }, o: t < 3 ? 1 : 0 };
  for (let k = 0; k < 13; k++) {
    const extra = k >= 9;
    s[`o${k}`] = { kind: 'block', x: extra ? EXTRA : ONES, y: G - ((extra ? k - 9 : k) + 1) * U, u: U, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border, o: k < 4 ? 1 : 0 };
  }
  const text = (y: number, t: string) => ({ kind: 'text' as const, x: 880, y, text: t, size: 44, fill: INK, o: 0 });
  s.e1 = text(110, '34 + 5 = 39');
  s.e2 = text(180, '39 + 20 = 59');
  s.e3 = text(250, '59 + 4 = 60 + 3');
  s.e4 = text(320, '60 + 3 = 63');
  s.e5 = text(400, '63 − 3 = 60');
  s.e6 = text(470, '60 − 2 = 58');
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Here is thirty-four: three tens and four ones.', caption: '34', change: () => {} },
  { say: 'Add five ones. They join the ones: thirty-nine.', caption: '34 + 5 = 39', change: (s) => { show(s, 'o4', 'o5', 'o6', 'o7', 'o8', 'e1'); } },
  { say: 'Now add two tens. They join the tens, and the ones stay the same: fifty-nine.', caption: '39 + 20 = 59', change: (s) => { for (const t of [3, 4]) for (let y = 0; y < 10; y++) show(s, `t${t}-${y}`); show(s, 'e2'); } },
  { say: 'Now add four more ones.', caption: '59 + 4', change: (s) => show(s, 'o9', 'o10', 'o11', 'o12'), small: true },
  { say: 'One of them fills the ones up to ten.', caption: '9 + 1 = 10', change: (s) => Object.assign(s.o9, { x: ONES, y: G - 10 * U }) },
  {
    say: 'Ten ones make a new ten! Three ones are left.', caption: '59 + 4 = 60 + 3',
    change: (s) => {
      for (let k = 0; k < 10; k++) Object.assign(s[`o${k}`], { x: col(5), y: G - (k + 1) * U, fill: TEN(k).fill, stroke: TEN(k).border });
      for (let k = 10; k < 13; k++) Object.assign(s[`o${k}`], { x: ONES, y: G - (k - 9) * U });
      show(s, 'e3');
    },
  },
  { say: 'Sixty and three make sixty-three.', caption: '60 + 3 = 63', change: (s) => show(s, 'e4') },
  {
    say: 'Now take five away. The three ones go first: back to sixty.', caption: '63 − 3 = 60',
    change: (s) => { for (let k = 10; k < 13; k++) Object.assign(s[`o${k}`], { y: (s[`o${k}`] as { y: number }).y - 120, o: 0 }); show(s, 'e5'); },
  },
  {
    say: 'Then two more come from a ten. The rest of that ten are ones now: fifty-eight.', caption: '60 − 2 = 58',
    change: (s) => {
      for (const k of [8, 9]) Object.assign(s[`o${k}`], { y: (s[`o${k}`] as { y: number }).y - 120, o: 0 });
      for (let k = 0; k < 8; k++) Object.assign(s[`o${k}`], { x: ONES, y: G - (k + 1) * U, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border });
      show(s, 'e6');
    },
  },
];

const START = start();
export const NARRATION = STEPS.map((s) => s.say);

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Thirty-four, adding and taking away" />;
}
