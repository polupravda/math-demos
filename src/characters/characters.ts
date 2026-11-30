/**
 * The library of number characters, 1 to 100.
 *
 * Featured characters follow the body designs of the characters in the show (blocks and colours only).
 * Every other number is derived with the tens-and-ones rule: its tens stand as columns of ten on the left
 * and its ones stand as one column on the right, all standing on the bottom row.
 *
 * Featured shapes are drawn below as rows of letters, top row first, one letter per block:
 *   R O Y G C I V M   ones: red, orange, yellow, green, cyan, indigo, violet, magenta
 *   1 2 3             ones: dark, mid and light grey (Nine's colours)
 *   W                 the white ten of 10–19
 *   a b c …           tens, coloured by the number's tens digit. A letter with 10 blocks is one ten.
 *                     A letter with 20, 30 … blocks is several tens whose split isn't known: it gets one outline
 *                     round the whole region (for 70–79 and 90–99 it's split column by column, to colour each ten).
 *   .                 no block
 */
import type { Block, NumberCharacter } from './types.ts';
import { GREY, HUNDRED, UNIT, VIOLET, darken, onesColumnColour, tenStyle } from './palette.ts';

const ONES_COLOURS: Record<string, string> = {
  R: UNIT[1], O: UNIT[2], Y: UNIT[3], G: UNIT[4], C: UNIT[5], I: UNIT[6], V: VIOLET, M: UNIT[8],
  '1': GREY.dark, '2': GREY.mid, '3': GREY.light,
};

interface Featured {
  rows: string[];
  note: string;
  assumed?: string;
}

const rep = (row: string, times: number) => Array<string>(times).fill(row);

const FEATURED: Record<number, Featured> = {
  1: { rows: ['R'], note: 'A single red block.' },
  2: { rows: rep('O', 2), note: 'Two orange blocks stacked.' },
  3: { rows: rep('Y', 3), note: 'Three yellow blocks stacked.' },
  4: { rows: rep('GG', 2), note: 'A 2 × 2 green square.' },
  5: { rows: rep('C', 5), note: 'Five cyan blocks stacked.' },
  6: { rows: rep('II', 3), note: 'Indigo, 2 wide and 3 tall.' },
  7: { rows: ['V', 'I', 'C', 'G', 'Y', 'O', 'R'], note: 'A column of seven, one rainbow colour each: red at the bottom up to violet on top.' },
  8: { rows: rep('MM', 4), note: 'Magenta, 2 wide and 4 tall.' },
  9: { rows: ['111', '222', '333'], note: 'A 3 × 3 square in three greys: dark top row, mid middle row, light bottom row.' },
  10: { rows: rep('WW', 5), note: 'White, 2 wide and 5 tall, with one red outline round all ten.' },
  11: { rows: ['.R', ...rep('WW', 5)], note: 'Ten with One’s red block on top of the right-hand column.' },
  12: { rows: ['WWW', 'WOW', 'WOW', 'WWW'], note: 'A 3 × 4 rectangle: the white ten forms a frame round Two’s orange pair in the middle.' },
  13: { rows: ['.YY', 'WWY', ...rep('WW.', 4)], note: 'Ten as a 2 × 5 column, with Three’s yellow blocks bent round its top right corner.' },
  14: { rows: ['GG', 'GG', ...rep('WW', 5)], note: 'Ten with Four’s green 2 × 2 square on top.' },
  15: {
    rows: ['....C', '...WC', '..WWC', '.WWWC', 'WWWWC'],
    note: 'A staircase 5 wide and 5 tall: the white ten forms the steps of 1, 2, 3 and 4, and Five’s cyan column is the tallest step on the right.',
  },
  16: { rows: ['WWWW', 'WWWW', 'WIIW', 'IIII'], note: 'A 4 × 4 square: white ten on top, Six’s indigo blocks filling the bottom row and the middle of the row above.' },
  17: {
    rows: ['...V', 'YGCI', 'OWW.', 'RWW.', ...rep('.WW.', 3)],
    note: 'Ten as a 2 × 5 column; Seven’s rainbow climbs its left side from red, turns along the top, and ends with violet raised at the right.',
  },
  18: { rows: [...rep('WWM', 5), 'MMM'], note: 'A 3 × 6 rectangle: Eight’s magenta wraps the right side and the bottom of the white ten.' },
  19: {
    rows: ['W.', 'W1', 'W1', 'W1', 'W2', 'W2', 'W2', 'W3', 'W3', 'W3'],
    note: 'Ten as one column of ten, with Nine as a column of nine beside it.',
    assumed: 'The order of the greys in the nine column (dark at the top, as in Nine).',
  },
  21: { rows: [...rep('aaa', 3), 'aRa', ...rep('aaa', 3)], note: 'A 3 × 7 rectangle of apricot with One’s red block in the very centre.' },
  22: { rows: ['.OO.', ...rep('aaaa', 5)], note: 'Twenty as a 4 × 5 rectangle with Two’s orange pair centred on top.' },
  23: { rows: [...rep('ab.', 7), ...rep('abY', 3)], note: 'Tens and ones: two columns of ten with Three’s yellow column beside them at the bottom.' },
  24: {
    rows: ['aaa', 'aaa', ...rep('aGa', 4), 'aaa', 'aaa'],
    note: 'A 3 × 8 rectangle of apricot with Four’s green blocks in the middle.',
    assumed: 'Where the green blocks sit: here, a column of four in the centre.',
  },
  25: { rows: [...rep('aaaaa', 4), 'CCCCC'], note: 'A 5 × 5 square: four rows of apricot and one row of Five’s cyan.' },
  26: {
    rows: ['.aa.', ...rep('aaaa', 4), 'IaaI', 'IIII'],
    note: 'Twenty in a 4-wide shape with two blocks centred on top; Six’s indigo wraps the bottom.',
    assumed: 'Exactly which bottom blocks are indigo.',
  },
  27: {
    rows: ['aaV', 'aaI', 'aaC', 'aaG', 'aaY', 'aaO', 'aaR', 'aaa', 'aaa'],
    note: 'In the show, a 3 × 3 × 3 cube with Seven’s rainbow on its faces. Drawn flat here, as its 3 × 9 alternative shape.',
    assumed: 'The colours of the flat 3 × 9 shape: here, Seven’s rainbow up the right-hand column.',
  },
  28: {
    rows: ['MMM', 'M.M', 'MMM', 'a.a', 'aaa', 'a.a', 'aaa', 'a.a', 'aaa', 'a.a', 'aaa'],
    note: 'A tower 3 wide and 11 tall with windows: full rows alternate with rows that have a gap in the middle.',
    assumed: 'Where Eight’s magenta blocks sit: here, the top three rows.',
  },
  29: { rows: ['ab.', 'ab1', 'ab1', 'ab1', 'ab2', 'ab2', 'ab2', 'ab3', 'ab3', 'ab3'], note: 'Tens and ones: two columns of ten with Nine’s grey column beside them.', assumed: 'The order of the greys (dark at the top, as in Nine).' },
  31: { rows: [...rep('aaaaaaa', 4), 'aaR....'], note: 'A calendar: four full weeks of 7, then 3 more days; One’s red block is the 31st.' },
  32: {
    rows: ['cccc', 'cOOc', 'cccc', ...rep('aabb', 5)],
    note: 'A 4 × 8 rectangle: two 2 × 5 tens side by side at the bottom, and the third ten on top wrapped round Two’s orange pair.',
    assumed: 'The exact rows of the top ten.',
  },
  33: { rows: [...rep('abc.', 7), ...rep('abcY', 3)], note: 'Tens and ones: three columns of ten with Three’s yellow column beside them at the bottom.' },
  34: { rows: ['..GG..', '..GG..', ...rep('aaaaaa', 5)], note: 'Thirty as a 6 × 5 rectangle with Four’s green square centred on top.' },
  35: {
    rows: ['CCCCC', ...rep('aaaaa', 6)],
    note: 'A 5 × 7 rectangle: thirty light yellow blocks and a row of Five’s cyan.',
    assumed: 'Where the cyan blocks sit: here, the top row.',
  },
  36: { rows: [...rep('aaaaaa', 5), 'IIIIII'], note: 'A 6 × 6 square: five rows of light yellow and a row of Six’s indigo.' },
  37: {
    rows: ['OYGCI', 'RabcV', ...rep('.abc.', 9)],
    note: 'Three columns of ten with Seven’s rainbow arching over the top, two blocks deep at the ends.',
    assumed: 'The order of the rainbow: here, red at the left end, over the top, to violet at the right end.',
  },
  38: {
    rows: ['.MM.', ...rep('MaaM', 3), ...rep('aaaa', 6)],
    note: 'Thirty in a 4-wide shape with two magenta blocks centred on top; the rest of Eight’s magenta is on the upper sides.',
    assumed: 'Where the magenta blocks below the top pair sit.',
  },
  39: {
    rows: ['21112', '2abc3', '3abc3', ...rep('.abc.', 8)],
    note: 'Three columns of ten wearing Nine’s greys as a mop of hair: a full row on top and two blocks down each side.',
    assumed: 'Which grey shade each hair block has.',
  },
  41: { rows: ['.R..', ...rep('abcd', 10)], note: 'Four columns of ten with One’s red block on top of the second column.' },
  42: { rows: ['.OO.', ...rep('abcd', 10)], note: 'Four columns of ten with Two’s orange pair centred on top.' },
  43: {
    rows: ['aaaaaaaaaa', 'aaaaaaaaaa', ...rep('a........a', 4), 'a..YYY...a', 'aaaaaaaaaa'],
    note: 'A film clapboard, 10 wide and 8 tall: a thick top bar, two posts, and a bottom bar.',
    assumed: 'Where Three’s yellow blocks sit: here, in the middle of the row above the bottom bar.',
  },
  44: { rows: ['GGGG', ...rep('abcd', 10)], note: 'Four columns of ten with Four’s green as a row on top.', assumed: 'That the green forms one row on top.' },
  45: {
    rows: ['........C', '.......CC', '......aCC', '.....aaaa', '....aaaaa', '...aaaaaa', '..aaaaaaa', '.aaaaaaaa', 'aaaaaaaaa'],
    note: 'A staircase 9 wide and 9 tall, with Five’s cyan at the top.',
    assumed: 'Which top blocks are cyan.',
  },
  46: { rows: ['.II.', 'IIII', ...rep('abcd', 10)], note: 'Four columns of ten with Six’s indigo on top: a row of four and a centred pair.' },
  47: {
    rows: ['aaaaa.', 'aaaaaV', 'aaaaaI', 'aaaaaC', 'aaaaaG', 'aaaaaY', 'aaaaaO', 'aaaaaR'],
    note: 'A 5 × 8 block of light green with Seven’s rainbow column standing at its right side.',
    assumed: 'That the rainbow runs red at the bottom to violet at the top.',
  },
  48: { rows: ['MMMMMMMM', ...rep('aaaaaaaa', 5)], note: 'An 8 × 6 rectangle: five rows of light green and a row of Eight’s magenta on top.' },
  49: {
    rows: ['aa111aa', 'aa222aa', 'aa333aa', ...rep('aaaaaaa', 4)],
    note: 'A 7 × 7 square of light green with Nine’s greys.',
    assumed: 'Where the greys sit: here, as Nine’s 3 × 3 square at the top centre.',
  },
  54: {
    rows: ['aaaaaaaGG', 'aaaaaaaGG', ...rep('aaaaaaaaa', 4)],
    note: 'A 9 × 6 rectangle of light cyan with Four’s green.',
    assumed: 'Where the green sits: here, a 2 × 2 square in the top right corner.',
  },
  55: {
    rows: [...rep('..C..', 5), ...rep('..a..', 3), ...rep('.aaa.', 3), ...rep('aaaaa', 4), ...rep('aa.aa', 3), ...rep('a...a', 3)],
    note: 'A rocket 5 wide and 21 tall: a long nose, a body, and legs.',
    assumed: 'Where Five’s cyan sits: here, the tip of the nose.',
  },
  56: { rows: ['.III.', '.III.', ...rep('abcde', 10)], note: 'Five columns of ten with Six’s indigo as a 3 × 2 block centred on top.' },
  63: {
    rows: ['aaYYYaa', ...rep('aaaaaaa', 8)],
    note: 'A 7 × 9 rectangle of lavender with Three’s yellow.',
    assumed: 'Where the yellow sits: here, the middle of the top row.',
  },
  64: {
    rows: ['aaaGGaaa', 'aaaGGaaa', ...rep('aaaaaaaa', 6)],
    note: 'An 8 × 8 square of lavender with Four’s green (in the show also a 4 × 4 × 4 cube).',
    assumed: 'Where the green sits: here, a 2 × 2 square at the top centre.',
  },
  72: {
    rows: ['aaOOaa', ...rep('aaaaaa', 11)],
    note: 'A 6 × 12 rectangle of pastel rainbow tens with Two’s orange pair.',
    assumed: 'Where the orange sits (here, top centre) and how the seventy splits into tens.',
  },
  81: {
    rows: [...rep('aaaaaaaaa', 3), 'aaaaRaaaa', ...rep('aaaaaaaaa', 5)],
    note: 'A 9 × 9 square of pink with One’s red block in the upper middle.',
    assumed: 'The exact position of the red block.',
  },
};

/** Twenty, Thirty, … Ninety: one column of ten per tens digit. Also featured. */
const DECADE_NOTE = (t: number) => `${t} columns of ten side by side, ${t} wide and 10 tall. Each ten has its own outline.`;

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
  'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

export function numberName(n: number) {
  if (n === 100) return 'One Hundred';
  if (n < 20) return ONES[n];
  const t = Math.floor(n / 10), u = n % 10;
  return u ? `${TENS[t]}-${ONES[u]}` : TENS[t];
}

export const MAX = 100;

function check(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > MAX) throw new RangeError(`Number characters go from 1 to ${MAX}, not ${n}`);
}

function bounds(blocks: Block[]) {
  return { width: Math.max(...blocks.map((b) => b.x)) + 1, height: Math.max(...blocks.map((b) => b.y)) + 1 };
}

/** Builds blocks from rows of letters (top row first). See the key at the top of this file. */
function fromRows(n: number, rows: string[]): Block[] {
  const tens = Math.floor(n / 10), ones = n % 10;
  const blocks: Block[] = [];
  const tenCells = new Map<string, { x: number; y: number }[]>();
  rows.forEach((row, r) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      const y = rows.length - 1 - r;
      if (ch === 'W' || (ch >= 'a' && ch <= 'j')) {
        if (!tenCells.has(ch)) tenCells.set(ch, []);
        tenCells.get(ch)!.push({ x, y });
      } else {
        const fill = ONES_COLOURS[ch];
        if (!fill) throw new Error(`${n}: unknown letter "${ch}"`);
        blocks.push({ x, y, fill, border: darken(fill) });
      }
    }),
  );
  if (blocks.length !== ones) throw new Error(`${n}: has ${blocks.length} ones blocks, expected ${ones}`);

  let ten = 0;
  for (const ch of [...tenCells.keys()].sort()) {
    const cells = tenCells.get(ch)!.sort((p, q) => p.x - q.x || p.y - q.y); // column by column, bottom up
    if (cells.length % 10) throw new Error(`${n}: "${ch}" has ${cells.length} blocks, not a whole number of tens`);
    // Where the sources don't say how a region splits into tens, a one-colour region gets a single outline.
    // Seventy and Ninety need one colour per ten, so theirs is split column by column.
    const split = tens === 7 || tens === 9;
    const group = ten;
    for (let k = 0; k < cells.length; k += 10, ten++) {
      const style = tenStyle(ch === 'W' ? 1 : tens, ten);
      for (const c of cells.slice(k, k + 10)) blocks.push({ ...c, ...style, group: split ? ten : group });
    }
  }
  if (ten !== tens) throw new Error(`${n}: has ${ten} tens, expected ${tens}`);
  return blocks;
}

/**
 * Any number from 1 to 99 as tens and ones: tens as columns of ten on the left, ones as one column on the right,
 * all standing on the bottom row. This is how the show draws numbers that have no character of their own,
 * and it is the shape to use when a demo is about place value.
 */
export function tensAndOnes(n: number): NumberCharacter {
  if (!Number.isInteger(n) || n < 1 || n > 99) throw new RangeError(`tensAndOnes works from 1 to 99, not ${n}`);
  const tens = Math.floor(n / 10), ones = n % 10;
  const blocks: Block[] = [];
  for (let t = 0; t < tens; t++) {
    const style = tenStyle(tens, t);
    for (let y = 0; y < 10; y++) blocks.push({ x: t, y, ...style, group: t });
  }
  for (let k = 0; k < ones; k++) {
    const fill = onesColumnColour(ones, k);
    blocks.push({ x: tens, y: k, fill, border: darken(fill) });
  }
  const what = [tens && `${tens} column${tens > 1 ? 's' : ''} of ten`, ones && `a column of ${ones} one${ones > 1 ? 's' : ''} beside ${tens > 1 ? 'them' : 'it'}`]
    .filter(Boolean)
    .join(' and ');
  return {
    n, name: numberName(n), source: 'derived', ...bounds(blocks), blocks,
    note: tens ? `Tens and ones: ${what}, all standing on the bottom row.` : `A column of ${ones}.`,
  };
}

function hundred(): NumberCharacter {
  const blocks: Block[] = [];
  for (let x = 0; x < 10; x++)
    for (let y = 0; y < 10; y++) blocks.push({ x, y, fill: (x + y) % 2 ? HUNDRED.b : HUNDRED.a, border: HUNDRED.border, group: 0 });
  return {
    n: 100, name: 'One Hundred', source: 'featured', width: 10, height: 10, blocks,
    note: 'A 10 × 10 square in a checkerboard of salmon and puce, with one maroon outline round the whole square.',
    assumed: 'The exact shades: the sources describe the colours by name only.',
  };
}

const cache = new Map<number, NumberCharacter>();

/** The character for n, 1 to 100: its featured design if it has one, otherwise derived as tens and ones. */
export function character(n: number): NumberCharacter {
  check(n);
  let c = cache.get(n);
  if (c) return c;
  const spec = FEATURED[n];
  if (n === 100) c = hundred();
  else if (spec) {
    const blocks = fromRows(n, spec.rows);
    c = { n, name: numberName(n), source: 'featured', ...bounds(blocks), blocks, note: spec.note, assumed: spec.assumed };
  } else if (n % 10 === 0) c = { ...tensAndOnes(n), source: 'featured', note: DECADE_NOTE(n / 10) };
  else c = tensAndOnes(n);
  if (n === 70) c.assumed = 'The order of the colours: here, red on the left through to violet on the right.';
  if (n === 90) c.assumed = 'The order of the greys: here, dark on the left through to light on the right.';
  cache.set(n, c);
  return c;
}

/** Every character from 1 to 100. */
export const allCharacters = () => Array.from({ length: MAX }, (_, i) => character(i + 1));
