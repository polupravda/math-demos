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
  /**
   * A logic puzzle level (docs/design-decisions.md, "Logic puzzles"): a rule to work out, on maths the child already
   * knows well. It opens like any level but never holds the way forward (src/progress/unlock.ts).
   */
  logic?: boolean;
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
    blurb: 'Tens and ones up to 99. Build numbers from blocks, rename a ten as ten ones, add and take away 1 and 10, and solve number crosswords.',
    colour: '#F68D39',
    blocks: [
      { id: 'read', title: 'Count the tens and ones' },
      { id: 'build', title: 'Build the number' },
      { id: 'digits', title: 'What is each digit worth?' },
      { id: 'train-start', title: 'Train starters', logic: true },
      { id: 'regroup', title: 'Break a ten, make a ten' },
      { id: 'rename', title: 'Make it another way' },
      { id: 'train', title: 'Pattern trains', logic: true },
      { id: 'predict', title: 'What will change?' },
      { id: 'xw-start', title: 'Crossword starters' },
      { id: 'crossword', title: 'Number crossword' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./place-value').then((m) => m.default),
  },
  {
    name: 'number-line',
    title: 'Number line and hundred square',
    blurb: 'Compare numbers to 100, find them on a number line, move around the hundred square, count in steps, and solve number paths.',
    colour: '#00BBD0',
    blocks: [
      { id: 'compare', title: 'Greater or less?' },
      { id: 'see-start', title: 'Seesaw starters', logic: true },
      { id: 'line', title: 'Where on the line?' },
      { id: 'make', title: 'Make the hundred square' },
      { id: 'square', title: 'The hundred square' },
      { id: 'seesaw', title: 'Seesaws', logic: true },
      { id: 'predict', title: 'Which ten is closer?' },
      { id: 'path', title: 'Number paths' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./number-line').then((m) => m.default),
  },
  {
    name: 'part-whole',
    title: 'Part-whole and fact families',
    blurb: 'Split a number into two parts, turn the parts around and take one away, find the missing part, compare with “how many more?”, and solve number pyramids.',
    colour: '#42B649',
    blocks: [
      { id: 'split', title: 'Split the tower' },
      { id: 'missing', title: 'Missing part' },
      { id: 'bal-start', title: 'Balance starters', logic: true },
      { id: 'turn', title: 'Turn it around, take it away' },
      { id: 'family', title: 'Fact families' },
      { id: 'balance', title: 'Cup balances', logic: true },
      { id: 'cut', title: 'Cut it to size' },
      { id: 'more', title: 'How many more?' },
      { id: 'cup', title: 'What’s under the cup?' },
      { id: 'pyr-start', title: 'Pyramid starters' },
      { id: 'pyramid', title: 'Number pyramids' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./part-whole').then((m) => m.default),
  },
  {
    name: 'crossing-ten',
    title: 'Crossing ten',
    blurb: 'Add and take away within 20 by making a ten and going back to ten, use doubles and near doubles, add three numbers, and follow operation trails.',
    colour: '#4E3C97',
    blocks: [
      { id: 'fill', title: 'Fill the ten' },
      { id: 'star-add', title: 'Star sums' },
      { id: 'make-ten', title: 'Make ten' },
      { id: 'lines-start', title: 'Ten line starters', logic: true },
      { id: 'back', title: 'Take it back to ten' },
      { id: 'star-take', title: 'Star take-aways' },
      { id: 'take', title: 'Back to ten' },
      { id: 'near', title: 'One more than a double' },
      { id: 'doubles', title: 'Doubles and near doubles' },
      { id: 'three', title: 'Add three numbers' },
      { id: 'lines', title: 'Ten lines', logic: true },
      { id: 'predict', title: 'More, less or equal?' },
      { id: 'trail-start', title: 'Trail starters' },
      { id: 'trail', title: 'Operation trails' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./crossing-ten').then((m) => m.default),
  },
];

export const conceptByName = (name: string) => concepts.find((c) => c.name === name);
