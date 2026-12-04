import { UNIT_BLOCK } from '../part-whole/Towers';
import { BlockStory, show, hide, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';

/*
 * The first explainer of "Equal groups and arrays" (P1.6): Twelve's rectangles. Twelve blocks stand in one long row,
 * then in two rows of six, three rows of four, and turned round, four rows of three: always twelve. Thirteen tries too:
 * in rows of two, three or four one block is always left over, so thirteen can only stand in one row.
 * All blocks are plain unit blocks: every block is worth one ("Same look, same thing").
 */

const U = 40, CX = 420, CY = 300, INK = '#2B2A4C';

/** Where block k goes when the blocks stand in `rows` rows of `cols`, centred on the stage's left part. */
function place(k: number, rows: number, cols: number) {
  const x0 = CX - (cols * U) / 2, y0 = CY - (rows * U) / 2;
  return { x: x0 + (k % cols) * U, y: y0 + Math.floor(k / cols) * U };
}

function start(): StoryScene {
  const s: StoryScene = {};
  for (let k = 0; k < 13; k++) s[`b${k}`] = { kind: 'block', ...place(k, 1, 12), u: U, fill: UNIT_BLOCK.fill, stroke: UNIT_BLOCK.border, o: k < 12 ? 1 : 0 };
  s.b12 = { ...s.b12, ...place(12, 1, 13) } as StoryScene[string];
  const text = (y: number, t: string) => ({ kind: 'text' as const, x: 1000, y, text: t, size: 46, fill: INK, o: 0 });
  s.e1 = text(150, '2 · 6 = 12');
  s.e2 = text(230, '3 · 4 = 12');
  s.e3 = text(310, '4 · 3 = 12');
  s.e4 = text(420, '13 = 4 · 3 + 1');
  return s;
}

const arrange = (s: StoryScene, rows: number, cols: number, n = 12) => {
  for (let k = 0; k < n; k++) Object.assign(s[`b${k}`], place(k, rows, cols));
};

const STEPS: Step<StoryScene>[] = [
  { say: 'Here are twelve blocks in one long row.', caption: '12', change: () => {} },
  { say: 'Let’s make two equal rows: two rows of six. Two times six is twelve.', caption: '2 · 6 = 12', change: (s) => { arrange(s, 2, 6); show(s, 'e1'); } },
  { say: 'Now three equal rows: three rows of four. Three times four is twelve.', caption: '3 · 4 = 12', change: (s) => { arrange(s, 3, 4); show(s, 'e2'); } },
  { say: 'Turn it round: four rows of three. Four times three is still twelve.', caption: '4 · 3 = 12', change: (s) => { arrange(s, 4, 3); show(s, 'e3'); } },
  { say: 'Here is thirteen, in one long row.', caption: '13', change: (s) => { arrange(s, 1, 13, 13); show(s, 'b12'); hide(s, 'e1', 'e2', 'e3'); } },
  {
    say: 'Let’s try rows of three. One block is left over!', caption: '13 = 4 · 3 + 1',
    change: (s) => { arrange(s, 4, 3); Object.assign(s.b12, { x: place(0, 4, 3).x + 3 * U + 40, y: place(0, 4, 3).y + 3 * U }); show(s, 'e4'); },
  },
  { say: 'Two rows, three rows, four rows: always one left over. Thirteen can only stand in one row.', caption: '13', change: (s) => { arrange(s, 1, 13, 13); hide(s, 'e4'); } },
];

const START = start();
export const NARRATION = STEPS.map((s) => s.say);

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Twelve blocks in equal rows" />;
}
