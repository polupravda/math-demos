import type { ConceptModule } from '../practice/types';

/**
 * The Concepts: one idea each, taught with a playground followed by blocks of exercises,
 * easiest first. The last block is always the stretch: harder, and meant to trip you up.
 *
 * Each concept's playground and exercises live in ./NAME/ and load when the concept is opened.
 * Its block ids and titles are listed here too, so progress and awards work without loading it.
 * A concept without `load` appears on the Concepts page as "Coming soon".
 */
export interface BlockInfo {
  id: string;
  title: string;
  stretch?: boolean;
}

export interface Concept {
  name: string;
  title: string;
  /** One line for the card on the Concepts page. */
  blurb: string;
  /** The colour of this chapter's awards. */
  colour: string;
  blocks: BlockInfo[];
  load?: () => Promise<ConceptModule>;
}

export const concepts: Concept[] = [
  {
    name: 'place-value',
    title: 'Place value',
    blurb: 'Tens and ones. Build a number from blocks, swap ten ones for a ten, then read and write numbers up to 99.',
    colour: '#F68D39',
    blocks: [
      { id: 'read', title: 'Count the tens and ones' },
      { id: 'build', title: 'Build the number' },
      { id: 'digits', title: 'What is each digit worth?' },
      { id: 'stretch', title: 'Stretch: tricky ones', stretch: true },
    ],
    load: () => import('./place-value').then((m) => m.default),
  },
];

export const conceptByName = (name: string) => concepts.find((c) => c.name === name);
