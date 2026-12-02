import { TEN_WHITE, UNIT, darken, onesColumnColour, tenStyle } from '../../characters/palette';
import { BlockStory, hide, show, type StoryScene } from '../../kid/BlockStory';
import type { Step } from '../../kid/Storyboard';
import type { ExtraExplainer } from '../../practice/types';
import { TenIcon, OneIcon } from '../../kid/icons';

/*
 * Two more explainers for Place value, each placed before the levels it prepares (see "Explainers before what they
 * explain" in docs/design-decisions.md):
 *
 *   A ten is ten ones (before *Break a ten, make a ten*): 35 as 3 tens and 5 ones; one ten breaks into ten ones, so
 *     it's 2 tens and 15 ones, and it's still 35; ten ones join up into a ten again.
 *   One more, ten more (before *What will change?*): 47, one more one is 48, one more ten is 58; then 59, and one more
 *     makes ten ones, which make a new ten: 60; take a ten away: 50.
 *
 * Blocks wear the number characters' colours as in the rest of Place value: a ten in its number's tens colour, ones in
 * a column in the ones' colours, and loose ones (more than nine) red.
 */

const G = 500; // the ground

/* ---------- a ten is ten ones ---------- */

const U1 = 32;
const col = (t: number) => 140 + t * (U1 + 10);
const onesX = col(3) + 14;
const looseX = (i: number) => col(2) + 14 + (i % 5) * U1;
const looseY = (i: number) => G - (Math.floor(i / 5) + 1) * U1;

function tenBlock(s: StoryScene, t: number, y: number, tens: number) {
  const st = tenStyle(tens, t);
  Object.assign(s[`t${t}-${y}`], { x: col(t), y: G - (y + 1) * U1, fill: st.fill, stroke: st.border });
}
/** 35 as 3 tens and 5 ones, everything in its place. */
function asThreeTens(s: StoryScene) {
  for (let t = 0; t < 3; t++) for (let y = 0; y < 10; y++) tenBlock(s, t, y, 3);
  for (let k = 0; k < 5; k++) { const f = onesColumnColour(5, k); Object.assign(s[`o${k}`], { x: onesX, y: G - (k + 1) * U1, fill: f, stroke: darken(f) }); }
}
/** 35 as 2 tens and 15 loose ones: the third ten's blocks join the ones. */
function asTwoTens(s: StoryScene) {
  for (let t = 0; t < 2; t++) for (let y = 0; y < 10; y++) tenBlock(s, t, y, 2);
  const red = { fill: UNIT[1], stroke: darken(UNIT[1]) };
  for (let k = 0; k < 5; k++) Object.assign(s[`o${k}`], { x: looseX(k), y: looseY(k), ...red });
  for (let y = 0; y < 10; y++) Object.assign(s[`t2-${y}`], { x: looseX(5 + y), y: looseY(5 + y), ...red });
}

function tenStart(): StoryScene {
  const s: StoryScene = {};
  for (let t = 0; t < 3; t++) for (let y = 0; y < 10; y++) s[`t${t}-${y}`] = { kind: 'block', x: 0, y: 0, u: U1, fill: '#fff', stroke: '#000', o: 1 };
  for (let k = 0; k < 5; k++) s[`o${k}`] = { kind: 'block', x: 0, y: 0, u: U1, fill: '#fff', stroke: '#000', o: 1 };
  asThreeTens(s);
  const text = (x: number, y: number, t: string, size = 54) => ({ kind: 'text' as const, x, y, text: t, size, fill: '#2B2A4C', o: 0 });
  s.line1 = text(830, 200, '35 = 3 tens + 5 ones');
  s.line2 = text(830, 300, '35 = 2 tens + 15 ones');
  s.still = text(830, 410, 'Still 35!', 50);
  s.line3 = text(830, 300, '35 = 3 tens + 5 ones');
  s.ring = { kind: 'box', x: looseX(0) - 8, y: looseY(14) - 8, w: 5 * U1 + 16, h: 2 * U1 + 16, stroke: '#FFC531', dash: true, o: 0 };
  return s;
}

const TEN_STEPS: Step<StoryScene>[] = [
  { say: 'Here is thirty-five: three tens and five ones.', caption: '35 = 3 tens + 5 ones', change: (s) => show(s, 'line1') },
  { say: 'Watch one ten break into ten ones!', caption: '1 ten → 10 ones', change: (s) => asTwoTens(s) },
  { say: 'Now there are two tens and fifteen ones.', caption: '2 tens + 15 ones', change: (s) => show(s, 'line2') },
  { say: 'Count them all: still thirty-five! Nothing was added, and nothing was taken away.', caption: 'Still 35!', change: (s) => show(s, 'still') },
  { say: 'Now ten ones join up into a ten again!', caption: '10 ones → 1 ten', change: (s) => show(s, 'ring'), small: true },
  { say: 'Three tens and five ones. Thirty-five again!', caption: '35 = 3 tens + 5 ones', change: (s) => { hide(s, 'ring', 'line2', 'still'); asThreeTens(s); show(s, 'line3'); } },
];

/* ---------- one more, ten more ---------- */

const U2 = 30;
const col2 = (t: number) => 150 + t * (U2 + 8);
const onesX2 = col2(5) + 16; // room for a fifth ten to appear beside the four

function moreStart(): StoryScene {
  const s: StoryScene = {};
  for (let t = 0; t < 5; t++) for (let y = 0; y < 10; y++) s[`t${t}-${y}`] = { kind: 'block', x: col2(t), y: G - (y + 1) * U2, u: U2, fill: '#fff', stroke: '#000', o: t < 4 ? 1 : 0 };
  for (let k = 0; k < 10; k++) s[`o${k}`] = { kind: 'block', x: onesX2, y: G - (k + 1) * U2, u: U2, fill: '#fff', stroke: '#000', o: k < 7 ? 1 : 0 };
  paint(s, 4, 7);
  const big = (t: string) => ({ kind: 'text' as const, x: 820, y: 250, text: t, size: 130, fill: '#2B2A4C', o: 0 });
  const parts = (t: string) => ({ kind: 'text' as const, x: 820, y: 340, text: t, size: 44, fill: '#7A7799', o: 0 });
  for (const [n, p] of [['47', '4 tens + 7 ones'], ['48', '4 tens + 8 ones'], ['58', '5 tens + 8 ones'], ['59', '5 tens + 9 ones'], ['59b', '5 tens + 10 ones'], ['60', '6 tens'], ['50', '5 tens']] as const) {
    s[`n${n}`] = big(n === '59b' ? '59 + 1' : n);
    s[`p${n}`] = parts(p);
  }
  s.n47.o = 1; s.p47.o = 1;
  return s;
}

/** Colours for `tens` tens and `ones` ones (blocks that aren't shown keep their place). Ten ones are white, just before they make a ten. */
function paint(s: StoryScene, tens: number, ones: number) {
  for (let t = 0; t < 5; t++) for (let y = 0; y < 10; y++) {
    const st = tenStyle(Math.max(tens, 1), t);
    Object.assign(s[`t${t}-${y}`], { fill: st.fill, stroke: st.border, o: t < tens ? 1 : 0 });
  }
  for (let k = 0; k < 10; k++) {
    // a block that isn't shown keeps the colour of the top block, so it fades in already in the right colour
    const f = ones === 10 ? TEN_WHITE.fill : onesColumnColour(Math.max(ones, 1), Math.min(k, Math.max(ones, 1) - 1));
    Object.assign(s[`o${k}`], { fill: f, stroke: ones === 10 ? TEN_WHITE.border : darken(f), o: k < ones ? 1 : 0 });
  }
}
const say = (s: StoryScene, from: string, to: string) => { hide(s, `n${from}`, `p${from}`); show(s, `n${to}`, `p${to}`); };

const MORE_STEPS: Step<StoryScene>[] = [
  { say: 'Here is forty-seven: four tens and seven ones.', caption: '47 = 4 tens + 7 ones', change: () => {} },
  { say: 'Add one more one. The ones go up: forty-eight.', caption: '47 + 1 = 48', change: (s) => { paint(s, 4, 8); say(s, '47', '48'); } },
  { say: 'Now add one more ten. The tens go up, and the ones stay the same: fifty-eight.', caption: '48 + 10 = 58', change: (s) => { paint(s, 5, 8); say(s, '48', '58'); } },
  { say: 'One more one: fifty-nine.', caption: '58 + 1 = 59', change: (s) => { paint(s, 5, 9); say(s, '58', '59'); }, small: true },
  { say: 'And one more! Now there are ten ones.', caption: '5 tens + 10 ones', change: (s) => { paint(s, 5, 10); say(s, '59', '59b'); } },
  {
    say: 'Ten ones make a new ten. Six tens: sixty!', caption: '59 + 1 = 60',
    change: (s) => {
      // the ten ones slide over and become the sixth ten, in Sixty's colours
      const sixth = tenStyle(6, 5);
      for (let k = 0; k < 10; k++) Object.assign(s[`o${k}`], { x: col2(5), fill: sixth.fill, stroke: sixth.border });
      for (let t = 0; t < 5; t++) for (let y = 0; y < 10; y++) { const st = tenStyle(6, t); Object.assign(s[`t${t}-${y}`], { fill: st.fill, stroke: st.border }); }
      say(s, '59b', '60');
    },
  },
  {
    say: 'Take one ten away: fifty. The ones stay the same.', caption: '60 − 10 = 50',
    change: (s) => {
      for (let k = 0; k < 10; k++) Object.assign(s[`o${k}`], { o: 0, y: (s[`o${k}`] as { y: number }).y - 120 });
      for (let t = 0; t < 5; t++) for (let y = 0; y < 10; y++) { const st = tenStyle(5, t); Object.assign(s[`t${t}-${y}`], { fill: st.fill, stroke: st.border }); }
      say(s, '60', '50');
    },
  },
];

/* ---------- the explainers ---------- */

const TEN_START = tenStart(), MORE_START = moreStart();

export const placeValueExplainers: ExtraExplainer[] = [
  {
    id: 'ten-ones',
    title: 'A ten is ten ones',
    before: 'regroup',
    Playground: ({ onPlay }) => <BlockStory start={TEN_START} steps={TEN_STEPS} onPlay={onPlay} label="Thirty-five as tens and ones" />,
    narration: TEN_STEPS.map((s) => s.say),
    thumb: <span className="thumb-stack"><TenIcon size={30} /><span className="thumb-q">=</span><OneIcon size={14} /><OneIcon size={14} /></span>,
  },
  {
    id: 'one-more',
    title: 'One more, ten more',
    before: 'predict',
    Playground: ({ onPlay }) => <BlockStory start={MORE_START} steps={MORE_STEPS} onPlay={onPlay} label="Forty-seven, one more and ten more" />,
    narration: MORE_STEPS.map((s) => s.say),
    thumb: <span className="thumb-num">+1 +10</span>,
  },
];
