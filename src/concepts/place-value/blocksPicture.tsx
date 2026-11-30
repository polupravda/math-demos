import NumberCharacterView from '../../characters/NumberCharacterView';
import { TEN_WHITE, UNIT, darken, onesColumnColour, tenStyle } from '../../characters/palette';
import type { Block, NumberCharacter } from '../../characters/types';

/**
 * A picture of `tens` tens and `ones` ones in the number characters' colours.
 * Tens stand as columns on the left. Up to 9 ones stand as one column beside them, in the ones digit's colours.
 * Exactly 10 ones are drawn as ten loose white blocks, just before they group into a ten.
 * More than 10 ones are "loose ones": red unit blocks in rows of five, a gap away from the tens,
 * so they never look like a ten.
 */
export function tensOnes(tens: number, ones: number): NumberCharacter {
  const blocks: Block[] = [];
  for (let t = 0; t < tens; t++) {
    const style = tenStyle(tens, t);
    for (let y = 0; y < 10; y++) blocks.push({ x: t, y, ...style, group: t });
  }
  if (ones <= 10) {
    for (let k = 0; k < ones; k++) {
      const fill = ones === 10 ? TEN_WHITE.fill : onesColumnColour(ones, k);
      blocks.push({ x: tens, y: k, fill, border: ones === 10 ? TEN_WHITE.border : darken(fill) });
    }
  } else {
    const x0 = tens + (tens ? 1 : 0);
    for (let k = 0; k < ones; k++) blocks.push({ x: x0 + (k % 5), y: Math.floor(k / 5), fill: UNIT[1], border: darken(UNIT[1]) });
  }
  const width = blocks.length ? Math.max(...blocks.map((b) => b.x)) + 1 : 1;
  const height = blocks.length ? Math.max(...blocks.map((b) => b.y)) + 1 : 1;
  return { n: tens * 10 + ones, name: '', source: 'derived', width, height, blocks, note: '' };
}

export default function BlocksPicture({ tens, ones, unit = 18, className }: { tens: number; ones: number; unit?: number; className?: string }) {
  if (tens === 0 && ones === 0) return <div className={`pv-empty ${className ?? ''}`}>No blocks yet</div>;
  return <NumberCharacterView className={className} character={tensOnes(tens, ones)} unit={unit} />;
}

/** The colour to write a digit in: the tens digit in its tens colour, the ones digit in its ones colour. */
export function digitColour(digit: number, place: 'tens' | 'ones') {
  if (digit === 0) return undefined;
  if (digit === 3) return '#A89A00'; // yellow, darkened enough to read as text
  if (place === 'tens') return digit === 1 ? TEN_WHITE.border : tenStyle(digit, 0).border;
  return digit === 7 ? '#8E4FA0' : digit === 9 ? '#6E7577' : UNIT[digit];
}
