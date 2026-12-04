import { UNIT_BLOCK } from '../part-whole/Towers';
import { BlockStory, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import { PlatesIcon } from './Groups';

/*
 * Sharing out (before *Share it out*; see "Explainers before what they explain" in docs/design-decisions.md).
 * Twelve blocks in a pile and three plates: one block to every plate, again and again, until the pile is empty.
 * Every plate has four: twelve shared by three is four (12 : 3 = 4), and three groups of four make twelve.
 */

const U = 36, INK = '#2B2A4C', PLATE_W = 190, PLATE_Y = 430;
const plateX = (p: number) => 180 + p * 260;
/** A heap, not an array (an array of 3 · 4 would already show the answer): rows of 5, 4 and 3 stacked. */
const pile = (k: number) => { const r = k < 5 ? 0 : k < 9 ? 1 : 2, i = k - [0, 5, 9][r]; return { x: 900 + r * (U / 2) + i * U, y: 300 - r * U }; };
const onPlate = (p: number, j: number) => ({ x: plateX(p) + PLATE_W / 2 - U + (j % 2) * U, y: PLATE_Y - 12 - (Math.floor(j / 2) + 1) * U });

function start(): StoryScene {
  const s: StoryScene = {};
  for (let p = 0; p < 3; p++) s[`plate${p}`] = { kind: 'box', x: plateX(p), y: PLATE_Y - 10, w: PLATE_W, h: 26, r: 13, stroke: '#B9B5D2', fill: '#E8E4F7', o: 1 };
  for (let k = 0; k < 12; k++) s[`b${k}`] = { kind: 'block', ...pile(k), u: U, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border, o: 1 };
  const text = (x: number, y: number, t: string, size = 50) => ({ kind: 'text' as const, x, y, text: t, size, fill: INK, o: 0 });
  s.e1 = text(510, 530, '12 : 3 = 4');
  s.e2 = text(1010, 530, '3 · 4 = 12', 40);
  return s;
}

/** Deal round `round` (0–3): one block to every plate, from the top of the heap. */
const deal = (s: StoryScene, round: number) => { for (let p = 0; p < 3; p++) Object.assign(s[`b${11 - (round * 3 + p)}`], onPlate(p, round)); };

const STEPS: Step<StoryScene>[] = [
  { say: 'Here are twelve blocks and three plates. Let’s share the blocks out, so every plate has the same.', caption: '12 blocks, 3 plates', change: () => {} },
  { say: 'One block for every plate.', caption: '1, 1, 1', change: (s) => deal(s, 0) },
  { say: 'And one more for every plate.', caption: '2, 2, 2', change: (s) => deal(s, 1) },
  { say: 'Again, and again, until the pile is empty.', caption: '4, 4, 4', change: (s) => { deal(s, 2); deal(s, 3); } },
  { say: 'Every plate has four. Twelve shared by three is four.', caption: '12 : 3 = 4', change: (s) => show(s, 'e1') },
  { say: 'And three groups of four make twelve again.', caption: '3 · 4 = 12', change: (s) => show(s, 'e2') },
];

const START = start();

export const groupsExplainers: ExtraExplainer[] = [
  {
    id: 'sharing',
    title: 'Sharing out',
    before: 'share',
    Playground: ({ onPlay }) => <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Twelve blocks shared onto three plates" />,
    narration: STEPS.map((s) => s.say),
    thumb: <PlatesIcon each={4} />,
  },
];
