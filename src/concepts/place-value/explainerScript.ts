import { HUNDRED, TEN_WHITE, UNIT, darken, onesColumnColour, tenStyle } from '../../characters/palette';
import type { Step } from '../../kid/Storyboard';
import { digitColour } from './blocksPicture';

/*
 * The Place value explainer, as a storyboard (src/kid/Storyboard.tsx). The strategy is written up in
 * docs/design-decisions.md, "Explainer animations".
 *
 * Two numbers, told the same way:
 *   1. Meet the character (23, then 145) and hear its name.
 *   2. It's made of (hundreds,) tens and ones.
 *   3. Each part steps out of the character and becomes a character of its own: each ten turns into Ten
 *      (white, red outline), each one into One (red), and gets its value underneath.
 *   4. The parts gather: "ten and ten make twenty", "three ones make three".
 *   5. The number appears, written as stacked number cards: the 20 card lies under the 3 card, so the 3 hides
 *      the 20's zero. Each card pops out, showing the zero it was hiding: 23 = 20 + 3, 145 = 100 + 40 + 5.
 *
 * Everything is placed on a fixed 1200 × 570 stage (SVG user units), so nothing ever changes the page layout.
 */

export const STAGE = { w: 1200, h: 570 };
/** One block, in stage units. */
export const U = 34;
/** The ground the blocks stand on. */
export const G = 470;
/** Number cards: width of one digit, card height, top edge. */
export const DIGIT = 96;
export const CARD_H = 172;
export const CARD_Y = 330;
/** Value labels under the blocks. */
const LABEL_Y = G + 52;

export interface Look { fill: string; border: string }

export interface PieceDef {
  id: string;
  kind: 'hundred' | 'ten' | 'one';
  /** Colour inside the whole number (Twenty-Three's tens are apricot, its ones yellow). */
  own: Look;
  /** Colour as a character of its own: Ten is white with a red outline, One is red. */
  single: Look;
}
export interface LabelDef {
  id: string;
  text?: string;
  /** A small picture instead of text: the app's ten-stick, cube or hundred square. */
  icon?: 'hundred' | 'ten' | 'one';
  size?: number;
  colour?: string;
  /** Labels on the blocks layer shrink with the blocks when the number cards come in. */
  layer: 'blocks' | 'cards';
}
export interface CardDef {
  id: string;
  digits: string;
  colours: string[];
}

export interface Scene {
  pieces: Record<string, { x: number; y: number; single: boolean; o: number }>;
  labels: Record<string, { x: number; y: number; o: number }>;
  cards: Record<string, { x: number; o: number; apart: boolean; ring: boolean; peek?: number }>;
  /** The blocks move up and get smaller to make room for the number cards. */
  zoom: boolean;
}

/* ---------- the cast ---------- */

const ONE: Look = { fill: UNIT[1], border: darken(UNIT[1]) };
const HUNDRED_LOOK: Look = { fill: HUNDRED.a, border: HUNDRED.border };

function cast(prefix: string, hundreds: number, tens: number, ones: number): PieceDef[] {
  const out: PieceDef[] = [];
  for (let h = 0; h < hundreds; h++) out.push({ id: `${prefix}h${h}`, kind: 'hundred', own: HUNDRED_LOOK, single: HUNDRED_LOOK });
  for (let t = 0; t < tens; t++) out.push({ id: `${prefix}t${t}`, kind: 'ten', own: tenStyle(tens, t), single: TEN_WHITE });
  for (let k = 0; k < ones; k++) {
    const fill = onesColumnColour(ones, k);
    out.push({ id: `${prefix}o${k}`, kind: 'one', own: { fill, border: darken(fill) }, single: ONE });
  }
  return out;
}

export const PIECES: PieceDef[] = [...cast('a', 0, 2, 3), ...cast('b', 1, 4, 5)];

const num = (id: string, text: string, layer: LabelDef['layer'] = 'blocks', size = 40): LabelDef => ({ id, text, layer, size });
export const LABELS: LabelDef[] = [
  { id: 'a-name', text: 'Twenty-Three', layer: 'blocks', size: 46 },
  { id: 'a-icT', icon: 'ten', layer: 'blocks' },
  { id: 'a-icO', icon: 'one', layer: 'blocks' },
  num('a-10-0', '10'), num('a-10-1', '10'),
  num('a-1-0', '1'), num('a-1-1', '1'), num('a-1-2', '1'),
  num('a-20', '20', 'blocks', 48), num('a-3', '3', 'blocks', 48),
  num('a-plus', '+', 'cards', 110),
  { id: 'b-name', text: 'One Hundred and Forty-Five', layer: 'blocks', size: 46 },
  { id: 'b-icH', icon: 'hundred', layer: 'blocks' },
  { id: 'b-icT', icon: 'ten', layer: 'blocks' },
  { id: 'b-icO', icon: 'one', layer: 'blocks' },
  num('b-100', '100', 'blocks', 48),
  num('b-10-0', '10'), num('b-10-1', '10'), num('b-10-2', '10'), num('b-10-3', '10'),
  num('b-1-0', '1'), num('b-1-1', '1'), num('b-1-2', '1'), num('b-1-3', '1'), num('b-1-4', '1'),
  num('b-40', '40', 'blocks', 48), num('b-5', '5', 'blocks', 48),
  num('b-plus1', '+', 'cards', 110), num('b-plus2', '+', 'cards', 110),
];

/** Zeros are written in a quiet grey: they only hold a place. */
const ZERO = '#7A7799';
const dc = (d: number, place: 'tens' | 'ones') => digitColour(d, place) ?? '#2B2A4C';
/** In drawing order: a card drawn later lies on top and hides the zeros of the cards under it. */
export const CARDS: CardDef[] = [
  { id: 'a-20', digits: '20', colours: [dc(2, 'tens'), ZERO] },
  { id: 'a-3', digits: '3', colours: [dc(3, 'ones')] },
  { id: 'b-100', digits: '100', colours: [HUNDRED.border, ZERO, ZERO] },
  { id: 'b-40', digits: '40', colours: [dc(4, 'tens'), ZERO] },
  { id: 'b-5', digits: '5', colours: [dc(5, 'ones')] },
];

/* ---------- where things stand ---------- */

/** A column of ones standing on the ground, bottom first. */
const onesColumn = (x: number, k: number) => ({ x, y: G - (k + 1) * U });
const tenAt = (x: number) => ({ x, y: G - 10 * U });
/** Centre of a piece `w` blocks wide whose left edge is at x. */
const mid = (x: number, w = 1) => x + (w * U) / 2;
/** Left edge of a card that's centred, `digits` wide, with the whole stack centred on the stage. */
const stackLeft = (total: number, slot: number) => STAGE.w / 2 - (total * DIGIT) / 2 + slot * DIGIT;

/**
 * "Hiding" shown, not just said: while the narration says that a number was hiding its zero, the card that was on
 * top slides back over that zero and away again, twice (`peek`: how far to slide, in stage units). PEEK_MS is how
 * long that takes; keep it in step with the story-peek animation in kid.css.
 */
export const PEEK_MS = 6000;
/** Left edge of slot `slot` of a card whose left edge is at x. */
const slotAt = (x: number, slot: number) => x + slot * DIGIT;

function start(): Scene {
  const s: Scene = { pieces: {}, labels: {}, cards: {}, zoom: false };
  // Twenty-Three as its character: two tens and Three's yellow column, standing in the middle.
  const a0 = STAGE.w / 2 - 1.5 * U;
  s.pieces.at0 = { ...tenAt(a0), single: false, o: 1 };
  s.pieces.at1 = { ...tenAt(a0 + U), single: false, o: 1 };
  for (let k = 0; k < 3; k++) s.pieces[`ao${k}`] = { ...onesColumn(a0 + 2 * U, k), single: false, o: 1 };
  // One Hundred and Forty-Five, waiting out of sight: the hundred, four tens and Five's column.
  const b0 = STAGE.w / 2 - 7.5 * U;
  s.pieces.bh0 = { x: b0, y: G - 10 * U, single: false, o: 0 };
  for (let t = 0; t < 4; t++) s.pieces[`bt${t}`] = { ...tenAt(b0 + (10 + t) * U), single: false, o: 0 };
  for (let k = 0; k < 5; k++) s.pieces[`bo${k}`] = { ...onesColumn(b0 + 14 * U, k), single: false, o: 0 };

  const hidden = { o: 0 };
  s.labels['a-name'] = { x: 600, y: G + 66, ...hidden };
  s.labels['a-icT'] = { x: mid(a0, 2), y: G - 10 * U - 46, ...hidden };
  s.labels['a-icO'] = { x: mid(a0 + 2 * U) + 30, y: G - 10 * U - 46, ...hidden }; // up with the other icon, not on the ones: it would look like another block
  s.labels['b-name'] = { x: 600, y: G + 66, ...hidden };
  s.labels['b-icH'] = { x: mid(b0, 10), y: G - 10 * U - 46, ...hidden };
  s.labels['b-icT'] = { x: mid(b0 + 10 * U, 4), y: G - 10 * U - 46, ...hidden };
  s.labels['b-icO'] = { x: mid(b0 + 14 * U) + 30, y: G - 10 * U - 46, ...hidden };
  for (const l of LABELS) s.labels[l.id] ??= { x: 600, y: LABEL_Y, ...hidden };

  // The cards lie stacked, right-aligned, so the number reads 23 (and 145).
  s.cards['a-20'] = { x: stackLeft(2, 0), o: 0, apart: false, ring: false };
  s.cards['a-3'] = { x: stackLeft(2, 1), o: 0, apart: false, ring: false };
  s.cards['b-100'] = { x: stackLeft(3, 0), o: 0, apart: false, ring: false };
  s.cards['b-40'] = { x: stackLeft(3, 1), o: 0, apart: false, ring: false };
  s.cards['b-5'] = { x: stackLeft(3, 2), o: 0, apart: false, ring: false };
  return s;
}
export const START = start();

/* ---------- the story ---------- */

const show = (s: Scene, ...ids: string[]) => ids.forEach((id) => { s.labels[id].o = 1; });
const hide = (s: Scene, ...ids: string[]) => ids.forEach((id) => { s.labels[id].o = 0; });
const label = (s: Scene, id: string, x: number, y = LABEL_Y) => Object.assign(s.labels[id], { x, y, o: 1 });
const piece = (s: Scene, id: string, at: { x: number; y: number }, single = true) => Object.assign(s.pieces[id], at, { single });
const fade = (s: Scene, prefix: string, o: number) => {
  for (const id in s.pieces) if (id.startsWith(prefix)) s.pieces[id].o = o;
  for (const id in s.labels) if (id.startsWith(`${prefix}-`)) s.labels[id].o = 0;
  for (const id in s.cards) if (id.startsWith(`${prefix}-`)) Object.assign(s.cards[id], { o: o ? s.cards[id].o : 0, ring: false });
};

export const STEPS: Step<Scene>[] = [
  // ----- 23: meet the character -----
  { say: 'Meet Twenty-Three!', caption: 'Meet Twenty-Three!', change: (s) => show(s, 'a-name') },
  { say: 'Twenty-Three is made of tens and ones.', caption: '23 is made of tens and ones.', change: (s) => show(s, 'a-icT', 'a-icO') },
  // the tens step out and each becomes Ten
  {
    say: 'Watch the two tens step out!', caption: 'Watch the two tens step out!',
    change: (s) => { hide(s, 'a-name', 'a-icT', 'a-icO'); piece(s, 'at0', tenAt(330)); piece(s, 'at1', tenAt(420)); },
  },
  { say: 'Ten, and ten.', caption: '10 and 10', change: (s) => { label(s, 'a-10-0', mid(330)); label(s, 'a-10-1', mid(420)); } },
  // the ones hop out and each becomes One
  {
    say: 'Now watch the three ones hop out!', caption: 'Now watch the three ones hop out!',
    change: (s) => [760, 830, 900].forEach((x, k) => piece(s, `ao${k}`, onesColumn(x, 0))),
  },
  { say: 'One, two, three ones.', caption: '1, 2, 3 ones', change: (s) => [760, 830, 900].forEach((x, k) => label(s, `a-1-${k}`, mid(x))) },
  // they gather into twenty and three
  {
    say: 'Ten and ten make twenty.', caption: '10 and 10 make 20.',
    change: (s) => { hide(s, 'a-10-0', 'a-10-1'); piece(s, 'at0', tenAt(360)); piece(s, 'at1', tenAt(360 + U)); label(s, 'a-20', mid(360, 2)); },
  },
  {
    say: 'And three ones make three.', caption: '3 ones make 3.',
    change: (s) => { hide(s, 'a-1-0', 'a-1-1', 'a-1-2'); [0, 1, 2].forEach((k) => piece(s, `ao${k}`, onesColumn(830, k))); label(s, 'a-3', mid(830)); },
  },
  // the number, and the zero hiding in it
  {
    say: 'Here is the number twenty-three.', caption: 'Here is the number 23.',
    change: (s) => { s.zoom = true; s.cards['a-20'].o = 1; s.cards['a-3'].o = 1; },
  },
  {
    say: 'Watch twenty pop out of twenty-three!', caption: 'Watch 20 pop out of 23!',
    change: (s) => { Object.assign(s.cards['a-20'], { x: 396, apart: true }); Object.assign(s.cards['a-3'], { x: 708, apart: true }); },
  },
  {
    say: 'Twenty was hiding its zero behind the three!', caption: '20 was hiding its 0 behind the 3!', motion: PEEK_MS,
    // The 3 slides back over the 20's zero and away again, twice.
    change: (s) => { s.cards['a-20'].ring = true; s.cards['a-3'].peek = slotAt(s.cards['a-20'].x, 1) - s.cards['a-3'].x; },
  },
  {
    say: 'So twenty-three is twenty plus three.', caption: '23 is 20 + 3',
    change: (s) => { s.cards['a-20'].ring = false; delete s.cards['a-3'].peek; label(s, 'a-plus', 648, CARD_Y + 128); },
  },

  // ----- 145: the same story with a hundred -----
  {
    say: 'Now meet a bigger number: One Hundred and Forty-Five!', caption: 'Now meet a bigger number: One Hundred and Forty-Five!',
    change: (s) => { fade(s, 'a', 0); s.zoom = false; fade(s, 'b', 1); show(s, 'b-name'); },
  },
  { say: 'It is made of a hundred, tens and ones.', caption: '145 is made of a hundred, tens and ones.', change: (s) => show(s, 'b-icH', 'b-icT', 'b-icO') },
  {
    say: 'Watch the hundred step out!', caption: 'Watch the hundred step out!',
    change: (s) => { hide(s, 'b-name', 'b-icH', 'b-icT', 'b-icO'); piece(s, 'bh0', { x: 110, y: G - 10 * U }); label(s, 'b-100', mid(110, 10)); },
  },
  {
    say: 'Now watch the four tens step out!', caption: 'Now watch the four tens step out!',
    change: (s) => [0, 1, 2, 3].forEach((t) => { const x = 520 + t * 64; piece(s, `bt${t}`, tenAt(x)); label(s, `b-10-${t}`, mid(x)); }),
  },
  {
    say: 'And watch the five ones hop out!', caption: 'And watch the five ones hop out!',
    change: (s) => [0, 1, 2, 3, 4].forEach((k) => { const x = 850 + k * 62; piece(s, `bo${k}`, onesColumn(x, 0)); label(s, `b-1-${k}`, mid(x)); }),
  },
  {
    say: 'Four tens make forty.', caption: '4 tens make 40.',
    change: (s) => { hide(s, 'b-10-0', 'b-10-1', 'b-10-2', 'b-10-3'); [0, 1, 2, 3].forEach((t) => piece(s, `bt${t}`, tenAt(560 + t * U))); label(s, 'b-40', mid(560, 4)); },
  },
  {
    say: 'And five ones make five.', caption: '5 ones make 5.',
    change: (s) => { hide(s, 'b-1-0', 'b-1-1', 'b-1-2', 'b-1-3', 'b-1-4'); [0, 1, 2, 3, 4].forEach((k) => piece(s, `bo${k}`, onesColumn(950, k))); label(s, 'b-5', mid(950)); },
  },
  {
    say: 'Here is the number one hundred and forty-five.', caption: 'Here is the number 145.',
    change: (s) => { s.zoom = true; ['b-100', 'b-40', 'b-5'].forEach((id) => { s.cards[id].o = 1; }); },
  },
  {
    say: 'Watch one hundred pop out of one hundred and forty-five!', caption: 'Watch 100 pop out of 145!',
    change: (s) => { Object.assign(s.cards['b-100'], { x: 192, apart: true }); },
  },
  {
    say: 'One hundred was hiding its two zeros behind forty-five!', caption: '100 was hiding its two 0s behind 45!', motion: PEEK_MS,
    // 45 (the 40 and 5 cards together) slides back over the 100's zeros and away again, twice.
    change: (s) => {
      s.cards['b-100'].ring = true;
      const by = slotAt(s.cards['b-100'].x, 1) - s.cards['b-40'].x;
      s.cards['b-40'].peek = by;
      s.cards['b-5'].peek = by;
    },
  },
  {
    say: 'Now watch forty pop out of forty-five!', caption: 'Now watch 40 pop out of 45!',
    change: (s) => { s.cards['b-100'].ring = false; delete s.cards['b-40'].peek; delete s.cards['b-5'].peek; Object.assign(s.cards['b-40'], { x: 600, apart: true }); Object.assign(s.cards['b-5'], { x: 912, apart: true }); },
  },
  {
    say: 'Forty was hiding its zero behind the five!', caption: '40 was hiding its 0 behind the 5!', motion: PEEK_MS,
    // The 5 slides back over the 40's zero and away again, twice.
    change: (s) => { s.cards['b-40'].ring = true; s.cards['b-5'].peek = slotAt(s.cards['b-40'].x, 1) - s.cards['b-5'].x; },
  },
  {
    say: 'So one hundred and forty-five is one hundred, plus forty, plus five.', caption: '145 is 100 + 40 + 5',
    change: (s) => { s.cards['b-40'].ring = false; delete s.cards['b-5'].peek; label(s, 'b-plus1', 540, CARD_Y + 128); label(s, 'b-plus2', 852, CARD_Y + 128); },
  },
];

/** Every line the explainer says, for the recording script. */
export const NARRATION = STEPS.map((s) => s.say);
