/**
 * A number character is a shape made of unit blocks, one block per unit, in fixed colours.
 * Only the body is modelled: no faces, eyes, arms or accessories.
 */

/** One unit block. x counts columns from the left, y counts rows from the bottom; both start at 0. */
export interface Block {
  x: number;
  y: number;
  fill: string;
  /** Outline colour. For a ten, the outline goes round the whole group of ten, not round each block. */
  border: string;
  /** Blocks that share a group (a ten, or the hundred) get one outline round the group and thin seams inside. */
  group?: number;
}

export interface NumberCharacter {
  n: number;
  name: string;
  /** "featured": modelled on a character that appears in the show. "derived": built from the tens-and-ones rule. */
  source: 'featured' | 'derived';
  /** Size of the bounding box, in blocks. */
  width: number;
  height: number;
  blocks: Block[];
  /** How the blocks are arranged, in words. */
  note: string;
  /** Set when part of the design is our own guess, because the sources don't say. */
  assumed?: string;
}
