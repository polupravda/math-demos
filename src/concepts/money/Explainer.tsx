import { BlockStory, show, hide, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { CoinId } from './Money';
import { addCoin, addNote, fade, moveCoin } from './story';

/*
 * The first explainer of "Money: euros and cents" (P1.7). Five coins lie mixed up: 2, 50, 5, 20 and 10 cents. A coin
 * can be worth many cents. They line up, the biggest first, and are counted on: 50, 70, 80, 85, 87 cents. Then euros:
 * two 2-euro coins and a 1-euro coin, counted the same way: 2, 4, 5 euros; and a 5-euro note is worth five euros too.
 */

const INK = '#2B2A4C', ROW = 250, TOTAL = 400;
const CENTS: CoinId[] = ['c50', 'c20', 'c10', 'c5', 'c2'];
const MESSY: Record<string, [number, number]> = { c50: [700, 330], c20: [420, 210], c10: [900, 190], c5: [560, 400], c2: [300, 380] };
const xs = [230, 410, 570, 720, 860];
const RUN = ['50', '70', '80', '85', '87 ct'];

function start(): StoryScene {
  const s: StoryScene = {};
  CENTS.forEach((id) => addCoin(s, id, id, ...MESSY[id]));
  RUN.forEach((t, k) => { s[`run${k}`] = { kind: 'text', x: xs[k], y: TOTAL, text: t, size: 52, fill: INK, o: 0, weight: 700 }; });
  (['e2', 'e2', 'e1'] as CoinId[]).forEach((id, k) => addCoin(s, `eu${k}`, id, 300 + k * 170, ROW, 0));
  ['2 €', '4 €', '5 €'].forEach((t, k) => { s[`erun${k}`] = { kind: 'text', x: 300 + k * 170, y: TOTAL, text: t, size: 52, fill: INK, o: 0, weight: 700 }; });
  addNote(s, 'note', 'n5', 930, ROW, 0);
  s.eq = { kind: 'text', x: 930, y: TOTAL, text: '5 €', size: 52, fill: INK, o: 0, weight: 700 };
  return s;
}

const STEPS: Step<StoryScene>[] = [
  { say: 'Here are some coins, all mixed up. One coin can be worth many cents.', caption: 'Coins', change: () => {} },
  { say: 'Let’s line them up, the biggest first.', caption: 'The biggest first', change: (s) => CENTS.forEach((id, k) => moveCoin(s, id, xs[k], ROW)) },
  { say: 'Fifty cents.', caption: '50 ct', change: (s) => show(s, 'run0') },
  { say: 'Count on: seventy, eighty, eighty-five, eighty-seven.', caption: '50, 70, 80, 85, 87', change: (s) => show(s, 'run1', 'run2', 'run3', 'run4') },
  { say: 'That’s eighty-seven cents.', caption: '87 ct', change: () => {}, small: true },
  {
    say: 'Euros are counted the same way: two, four, five euros.', caption: '2 €, 4 €, 5 €',
    change: (s) => { CENTS.forEach((id) => fade(s, id, 0)); hide(s, 'run0', 'run1', 'run2', 'run3', 'run4'); [0, 1, 2].forEach((k) => fade(s, `eu${k}`, 1)); show(s, 'erun0', 'erun1', 'erun2'); },
  },
  { say: 'A five-euro note is worth five euros too.', caption: '5 €', change: (s) => { fade(s, 'note', 1); show(s, 'eq'); } },
];

const START = start();
export const NARRATION = STEPS.map((s) => s.say);

export default function Explainer({ onPlay }: { onPlay: () => void }) {
  return <BlockStory start={START} steps={STEPS} onPlay={onPlay} label="Counting coins, the biggest first" />;
}
