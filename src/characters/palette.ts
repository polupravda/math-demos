/**
 * Colours of the number characters.
 *
 * Unit colours 1–9 are the flat colours of the official 1–10 character cards (print material);
 * no official screen colours are published. Tens and seams are derived from them, see tint() and darken().
 */

export const UNIT: Record<number, string> = {
  1: '#D21F39', // red
  2: '#F68D39', // orange
  3: '#E6DD18', // yellow
  4: '#42B649', // green
  5: '#00BBD0', // cyan
  6: '#4E3C97', // indigo
  8: '#E20881', // magenta
};

export const VIOLET = '#BD60A5';

/** Seven's blocks from the bottom up. Also the order of Seventy's tens, left to right. */
export const RAINBOW = [UNIT[1], UNIT[2], UNIT[3], UNIT[4], UNIT[5], UNIT[6], VIOLET];

/** Nine's three greys: dark on top, light at the bottom. */
export const GREY = { dark: '#81888A', mid: '#A6A9A9', light: '#C0C2C3' };

/** A ten when the number has exactly one ten (10–19): white blocks, red outline. */
export const TEN_WHITE = { fill: '#FFFFFF', border: UNIT[1] };

/** One Hundred: a checkerboard of salmon and puce inside a maroon outline. Approximate colours. */
export const HUNDRED = { a: '#F4A08C', b: '#C98C93', border: '#7B1E2E' };

/** Thin lines between the blocks inside a group. */
export const SEAM = 'rgba(0, 0, 0, 0.16)';

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
const mix = (hex: string, to: number, t: number) => toHex(toRgb(hex).map((v) => v + (to - v) * t));

/** The light tint used to fill the tens of 20–90: the unit colour mixed 45% with white. */
export const tint = (hex: string) => mix(hex, 255, 0.45);
/** The outline of a unit block: its colour mixed 25% with black. */
export const darken = (hex: string) => mix(hex, 0, 0.25);

/**
 * Colours of one ten in a number with `tens` tens. `i` counts the tens from the left, starting at 0.
 * Ten (one ten) is white with a red outline. From Twenty up, each ten is a light tint of the tens digit's colour
 * with an outline in the full colour; Seventy's tens run through the rainbow and Ninety's through the greys.
 */
export function tenStyle(tens: number, i: number) {
  if (tens === 1) return TEN_WHITE;
  const base =
    tens === 7 ? RAINBOW[i % 7] : tens === 9 ? [GREY.dark, GREY.mid, GREY.light][Math.min(2, Math.floor(i / 3))] : UNIT[tens];
  // Grey tens: a lighter grey, outlined in a darker one. (A 45% tint would make the light greys almost white.)
  if (tens === 9) return { fill: mix(base, 255, 0.2), border: darken(base) };
  return { fill: tint(base), border: base };
}

/** Colour of a ones block when the ones stand in a single column; k counts from the bottom. */
export function onesColumnColour(ones: number, k: number) {
  if (ones === 7) return RAINBOW[k];
  if (ones === 9) return k < 3 ? GREY.light : k < 6 ? GREY.mid : GREY.dark;
  return UNIT[ones];
}

/** Names of the colours, for descriptions. */
export const ONES_COLOUR_NAME: Record<number, string> = {
  1: 'red',
  2: 'orange',
  3: 'yellow',
  4: 'green',
  5: 'cyan',
  6: 'indigo',
  7: 'rainbow: red, orange, yellow, green, cyan, indigo, violet',
  8: 'magenta',
  9: 'grey: three dark, three mid, three light',
};

export const TENS_COLOUR_NAME: Record<number, string> = {
  1: 'white with a red outline',
  2: 'apricot (light orange) with an orange outline',
  3: 'light yellow with a yellow outline',
  4: 'light green with a green outline',
  5: 'light cyan with a cyan outline',
  6: 'lavender with an indigo outline',
  7: 'pastel rainbow, one colour per ten from red to violet, each outlined in its full colour',
  8: 'pink with a magenta outline',
  9: 'grey with darker grey outlines: three dark, three mid and three light tens',
};
