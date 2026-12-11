import type { ConceptModule } from '../practice/types';
import type { UserId } from '../users/users';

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
  /**
   * The skills and concepts the chapter teaches, in the curriculum's words (docs/curriculum.md), for grown-ups: listed
   * under the chapter's title in the parent overview's contents.
   */
  skills: string[];
  /** The earlier chapters (names) whose ideas this one uses: the spiral (docs/curriculum.md, "The spiral"). */
  buildsOn: string[];
  blocks: BlockInfo[];
  load?: () => Promise<ConceptModule>;
  /**
   * A set made for some players only (docs/design-decisions.md, "Sets for one player"): only they (and the parent) see
   * it, in Topics and in their own days, which come before the shared days. It isn't part of the curriculum's plan.
   */
  players?: UserId[];
}

export const concepts: Concept[] = [
  {
    name: 'place-value',
    title: 'Place value',
    blurb: 'Tens and ones up to 99. Build numbers from blocks, rename a ten as ten ones, add and take away 1 and 10, and solve number crosswords.',
    colour: '#F68D39',
    skills: [
      'Tens and ones to 100: count them, build a number from them',
      'The value of each digit: the tens place and the ones place',
      'Renaming: a ten is ten ones (64 = 6 tens 4 ones = 5 tens 14 ones)',
      '1 more, 1 less, 10 more, 10 less, across a ten',
      'A hidden number from clues (who am I?)',
      'Number crosswords',
      'Logic: find the unspoken rule of a pattern (pattern trains)',
    ],
    buildsOn: [],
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
    skills: [
      'Compare numbers to 100 with <, = and >; greatest and least',
      'The number line: read where an arrow points, place a number, estimate on an unmarked line',
      'The hundred square: rows of ten; right and left is 1 more or less, down and up is 10 more or less',
      'Which ten is closer (the start of rounding)',
      'Counting in steps',
      'Number paths: counting order as a path',
      'Logic: put comparisons together to order things (seesaws)',
    ],
    buildsOn: ['place-value'],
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
    skills: [
      'Number bonds: a number is two parts; the missing part',
      'Adding and subtracting within 20 without crossing a ten',
      'Fact families: 3 + 4 = 7, 4 + 3 = 7, 7 − 3 = 4, 7 − 4 = 3; parts can turn around',
      '“How many more?”: comparing with towers and bar models',
      'Predicting <, = or > without working it out; both sides of =',
      'Number pyramids',
      'Logic: equal sides and the same cup for the same number (cup balances)',
    ],
    buildsOn: ['place-value', 'number-line'],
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
    skills: [
      'Adding within 20 by making a ten: 8 + 5 = 8 + 2 + 3 = 10 + 3',
      'Subtracting within 20 by going back to ten: 13 − 5 = 13 − 3 − 2',
      'Doubles, near doubles and halves',
      'Adding three numbers by finding a ten',
      'Patterns with a number we don’t know (★ + 5 = ★ + 2 + ?)',
      'More, less or equal without working it out',
      'Operation trails, forwards and backwards',
      'Logic: lines that share a circle (ten lines, magic lines)',
    ],
    buildsOn: ['part-whole', 'place-value', 'number-line'],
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
  {
    name: 'mixed-1',
    title: 'Mixed: numbers to 20 and 100',
    blurb: 'Everything so far, together: teen numbers as a ten and ones, sums on the number line, missing parts across ten, tens that make tens, and a mixed round.',
    colour: '#D6338A',
    skills: [
      'Nothing new: each level joins two chapters already learned',
      'Teen numbers as a ten and ones, in bonds (16 = 10 + 6)',
      'Counting on and back past ten on the number line; comparing a sum with a number',
      'Missing parts across ten (13 = 8 + ?), with the cup and in fact families',
      'Bonds of tens (70 = 40 + ?) and partners of tens to 100',
      'Logic returns: cup balances with sums past ten',
      'A mixed round: one task from each chapter in turn',
    ],
    buildsOn: ['place-value', 'number-line', 'part-whole', 'crossing-ten'],
    blocks: [
      { id: 'teen', title: 'Teen numbers are ten and some more' },
      { id: 'line-sums', title: 'Sums on the number line' },
      { id: 'parts-ten', title: 'Missing parts across ten' },
      { id: 'tens', title: 'Tens make tens' },
      { id: 'balance-20', title: 'Cup balances to 20', logic: true },
      { id: 'mixed', title: 'Mixed round' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./mixed-1').then((m) => m.default),
  },
  {
    name: 'within-100',
    title: 'Adding and subtracting within 100',
    blurb: 'Add and take away ones and tens, fill up to the next ten and go back to the ten with tens in front, add in columns, find the number a shape stands for, spot answers that can’t be right, and solve number machines, pyramids, cross sums and equation crosswords.',
    colour: '#C28A00',
    skills: [
      'Adding and taking away ones and whole tens within 100 (34 + 5, 34 + 20)',
      'Adding past a ten by filling the next ten: 38 + 5 = 38 + 2 + 3 = 40 + 3',
      'Taking away past a ten by going back to the ten: 43 − 5 = 43 − 3 − 2 = 40 − 2',
      'The column method, with a ten carried over to the tens',
      'Shapes as numbers: the same shape is always the same number (● + ● = 68, ● + ■ = 50: ■ = ?)',
      'Could that be right? Estimating a sum with tens',
      'Cross sums: rows and columns that add up to their clues',
      'Number pyramids with two-digit numbers',
      'Equation crosswords: every row and column a number sentence, with + and −',
      'Logic: number machines (find a hidden rule, run it backwards)',
    ],
    buildsOn: ['place-value', 'number-line', 'crossing-ten', 'mixed-1'],
    blocks: [
      { id: 'ones', title: 'Add and take away ones' },
      { id: 'tens', title: 'Add and take away tens' },
      { id: 'mach-start', title: 'Machine starters', logic: true },
      { id: 'fill', title: 'Fill the next ten' },
      { id: 'next-ten', title: 'To the next ten' },
      { id: 'back', title: 'Take it back to the ten' },
      { id: 'back-ten', title: 'Back to the ten' },
      { id: 'machines', title: 'Number machines', logic: true },
      { id: 'shape-start', title: 'Shape starters' },
      { id: 'col-start', title: 'Column starters' },
      { id: 'columns', title: 'Column sums' },
      { id: 'shapes', title: 'Shape sums' },
      { id: 'predict', title: 'Could that be right?' },
      { id: 'cross-start', title: 'Cross sum starters' },
      { id: 'cross-sums', title: 'Cross sums' },
      { id: 'pyramids', title: 'Pyramids to 100' },
      { id: 'eq-start', title: 'Equation crossword starters' },
      { id: 'eq-cross', title: 'Equation crosswords' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./within-100').then((m) => m.default),
  },
  {
    name: 'groups',
    title: 'Equal groups and arrays',
    blurb: 'Count and make equal groups, see them as adding again, turn arrays round, share blocks out and group them, and cut grids into rectangles.',
    colour: '#8E4EC6',
    skills: [
      'Equal groups: how many groups, how many in each, how many in all',
      'Multiplication as adding the same number again: 3 · 4 = 4 + 4 + 4',
      'Arrays in rows and columns; turned round they are the same number (3 · 4 = 4 · 3)',
      'Division as sharing out (12 : 3 = 4) and as grouping (how many groups of 3?)',
      'Predicting whether blocks make equal rows; numbers that only make one row',
      'Logic: odd one out',
      'Puzzle: cutting a grid into rectangles',
    ],
    buildsOn: ['place-value', 'number-line', 'part-whole', 'crossing-ten', 'within-100'],
    blocks: [
      { id: 'count', title: 'Count equal groups' },
      { id: 'make', title: 'Make equal groups' },
      { id: 'adding', title: 'Groups are adding again' },
      { id: 'odd-start', title: 'Odd one out starters', logic: true },
      { id: 'rows', title: 'Rows and columns' },
      { id: 'turn', title: 'Turn the array' },
      { id: 'times', title: 'Arrays in numbers' },
      { id: 'share', title: 'Share it out' },
      { id: 'share-group', title: 'Share and group' },
      { id: 'odd', title: 'Odd one out', logic: true },
      { id: 'predict', title: 'Will it work?' },
      { id: 'rect-start', title: 'Rectangle starters' },
      { id: 'rect', title: 'Cut into rectangles' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./groups').then((m) => m.default),
  },
  {
    name: 'money',
    title: 'Money: euros and cents',
    blurb: 'Count coins on from the biggest, swap coins at the bank, see if there is enough to buy something and how much more is needed, pay with the fewest coins, and fill a shopping basket.',
    colour: '#B5651D',
    skills: [
      'Euro coins and notes: 1, 2, 5, 10, 20, 50 ct, 1 € and 2 €; 5, 10 and 20 € notes (whole amounts: cents or euros)',
      'Counting coins on, the biggest first (50, 70, 80, 85, 87 ct)',
      'Coins can be swapped without changing the amount (ten 1-cent coins for one 10-cent coin)',
      'Enough to buy? Comparing a price with the money in a purse',
      'How much more is needed: counting on to the price',
      'Logic: paying with the fewest coins; paying exactly from a purse',
      'Puzzle: shopping lists (things that cost exactly an amount together)',
    ],
    buildsOn: ['place-value', 'number-line', 'part-whole', 'within-100', 'groups'],
    blocks: [
      { id: 'count', title: 'Count same coins' },
      { id: 'swap', title: 'Swap the coins' },
      { id: 'mixed', title: 'Count mixed coins' },
      { id: 'fewest-start', title: 'Fewest coins starters', logic: true },
      { id: 'euros', title: 'Euro coins and notes' },
      { id: 'enough', title: 'Enough to buy?' },
      { id: 'more', title: 'How much more do you need?' },
      { id: 'fewest', title: 'Fewest coins', logic: true },
      { id: 'predict', title: 'Could that be right?' },
      { id: 'shop-start', title: 'Shopping list starters' },
      { id: 'shop', title: 'Shopping lists' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./money').then((m) => m.default),
  },
  {
    name: 'length',
    title: 'Length in centimetres',
    blurb: 'Measure with 1-cm cubes and a ruler from zero, line things up, measure things that don’t start at zero, compare, draw lines, add lengths, and find paths in wiggly lines and measure mazes.',
    colour: '#0F8C6E',
    skills: [
      'A ruler is a number line in centimetres: 1-cm cubes become a ruler (12 cm)',
      'Measuring starts at zero; a length stays the same when it is moved',
      'Measuring from any mark: count the spaces, not the marks (9 − 3 = 6)',
      'Comparing lengths with the signs, and how many centimetres longer',
      'Drawing a line of a given length; adding and taking away lengths',
      'Estimating a length before measuring',
      'Logic: wiggly lines (a path that turns is longer than it looks)',
      'Puzzle: measure mazes (a path whose lengths add up to a target)',
    ],
    buildsOn: ['number-line', 'part-whole', 'crossing-ten', 'within-100'],
    blocks: [
      { id: 'count', title: 'Count the centimetres' },
      { id: 'line-up', title: 'Line it up' },
      { id: 'read', title: 'Read the ruler' },
      { id: 'wiggly-start', title: 'Wiggly lines starters', logic: true },
      { id: 'not-zero', title: 'Not at zero' },
      { id: 'compare', title: 'Longer or shorter?' },
      { id: 'draw', title: 'Draw a line' },
      { id: 'add-take', title: 'Add and take away lengths' },
      { id: 'wiggly', title: 'Wiggly lines', logic: true },
      { id: 'predict', title: 'Before you measure' },
      { id: 'maze-start', title: 'Measure maze starters' },
      { id: 'maze', title: 'Measure maze' },
      { id: 'stretch', title: 'Stretch: tricky questions', stretch: true },
    ],
    load: () => import('./length').then((m) => m.default),
  },
  {
    name: 'logic-1',
    title: 'Logic: and, or',
    blurb: 'And means both; or is one, the other, or both. Find every picture that fits, find the child from clues, and find where the teddy hides.',
    colour: '#D9483B',
    skills: [
      'And: both things are true (Mia has a hat and a scarf)',
      'Or: one, the other, or both (Ben has an apple or a pear)',
      'Not inside clues: one thing and not the other, not both, neither',
      '“It is not true that …”, in front of one thing, of and and or, and of no (two nots)',
      'Putting clues together and ruling out what doesn’t fit (who is it?, hide and seek)',
    ],
    buildsOn: [],
    blocks: [
      { id: 'and', title: 'And' },
      { id: 'or', title: 'Or' },
      { id: 'who', title: 'Who is it?' },
      { id: 'hide', title: 'Hide and seek' },
      { id: 'not-true', title: 'It is not true' },
      { id: 'stretch', title: 'Stretch: tricky not', stretch: true },
    ],
    load: () => import('./logic-1').then((m) => m.default),
  },
  {
    name: 'logic-2',
    title: 'Logic: if … then',
    blurb: 'A rule says what happens if: it rains, so Paul takes his umbrella. Find the day that breaks a rule, work backwards, and find out when we can’t tell.',
    colour: '#2C7DA0',
    skills: [
      'A rule says what happens if: it rules out only the day that breaks it',
      'The four ways: what happens (Yes), backwards (No), and the two that give Can’t tell',
      'Possibility cards: drag away the days a rule or a fact rules out, and read the answer off the rest',
      'Chains of rules, and dominoes to put in order',
      'Rules whose “then” is two things (or, and)',
    ],
    buildsOn: ['logic-1'],
    blocks: [
      { id: 'what', title: 'What happens?' },
      { id: 'breaks', title: 'Which day breaks the rule?' },
      { id: 'left', title: 'What’s left?' },
      { id: 'didnt', title: 'It didn’t happen' },
      { id: 'muddy', title: 'Muddy paws starters' },
      { id: 'backwards', title: 'Backwards' },
      { id: 'all-four', title: 'All four ways' },
      { id: 'chains', title: 'Chains' },
      { id: 'dominoes', title: 'Domino chains' },
      { id: 'stretch', title: 'Stretch: if … then … or', stretch: true },
    ],
    load: () => import('./logic-2').then((m) => m.default),
  },
  {
    name: 'logic-3',
    title: 'Logic: signs',
    blurb: 'Meet Notto ¬, Andy ∧, Orla ∨ and Cliff →. Read cards written in signs, find the sign that goes in the circle, and answer from chains and groups.',
    colour: '#239C8E',
    skills: [
      'The signs ¬ (not), ∧ (and), ∨ (or) and → (if … then), each with its character',
      'Reading a card in signs: which pictures fit it, is it true for a picture?',
      'The four ways of “if”, read from cards in signs',
      'Writing a sentence in signs: the sign in the circle, the card that says it',
      'Groups (brackets) and chains of slides',
    ],
    buildsOn: ['logic-1', 'logic-2'],
    blocks: [
      { id: 'not', title: 'Turn it over' },
      { id: 'andy-orla', title: 'Andy or Orla?' },
      { id: 'true', title: 'Which card is true?' },
      { id: 'slide', title: 'Read the slide' },
      { id: 'which-sign', title: 'Which sign?' },
      { id: 'groups', title: 'Groups' },
      { id: 'says', title: 'Which card says it?' },
      { id: 'slide-chains', title: 'Slide chains' },
      { id: 'stretch', title: 'Stretch: the weather and Oma', stretch: true },
    ],
    load: () => import('./logic-3').then((m) => m.default),
  },
  {
    name: 'hedgehog-20',
    title: 'Practice to 20',
    blurb: 'The hedgehog’s own practice: adding and taking away within 20, with gentle logic puzzles from later days (machines, paths, odd one out, and and or, who is it?).',
    colour: '#7C8B2A',
    skills: [
      'Adding and taking away within 10, bonds and missing parts (warm-up)',
      'Teen numbers as a ten and ones; sums and take-aways that leave the ten alone',
      'Adding and taking away past ten: on the number line, with a ten frame, in numbers, missing numbers, fact families',
      'Shapes as numbers within 20; small cross sums',
      'Logic, simplified from later chapters: number machines to 20, which path is longer, odd one out with sums, and and or, who is it? with four children',
    ],
    buildsOn: ['place-value', 'number-line', 'part-whole', 'crossing-ten'],
    players: ['hedgehog'],
    blocks: [
      { id: 'warm', title: 'Sums to 10' },
      { id: 'teen', title: 'Ten and some more' },
      { id: 'machines', title: 'Number machines to 20', logic: true },
      { id: 'add', title: 'Add past ten' },
      { id: 'paths', title: 'Which path is longer?', logic: true },
      { id: 'take', title: 'Take away past ten' },
      { id: 'odd', title: 'Odd one out', logic: true },
      { id: 'and-or', title: 'And, or', logic: true },
      { id: 'shapes', title: 'Shape sums' },
      { id: 'who', title: 'Who is it?', logic: true },
      { id: 'cross', title: 'Cross sums' },
      { id: 'mixed', title: 'Mixed round' },
    ],
    load: () => import('./hedgehog-20').then((m) => m.default),
  },
];

export const conceptByName = (name: string) => concepts.find((c) => c.name === name);

/** Whether a player sees a chapter: everyone sees the shared ones; a set for some players only they and the parent see. */
export const visibleTo = (c: Concept, user: UserId, parent = false) => parent || !c.players || c.players.includes(user);
