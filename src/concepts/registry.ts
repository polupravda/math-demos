import type { ComponentType, LazyExoticComponent } from 'react';

/**
 * The Concepts: one idea each, taught with a playground followed by a series of exercises.
 *
 * Each concept is a React component in ./NAME/, shown at #learn/NAME. Load it lazily:
 *   page: lazy(() => import('./place-value/PlaceValue'))
 * A concept without a page yet appears on the Concepts page as "Coming soon".
 * The order here is the order of the cards.
 */
export interface Concept {
  name: string;
  title: string;
  /** One line for the card on the Concepts page. */
  blurb: string;
  /** Leave it out until the page exists. */
  page?: LazyExoticComponent<ComponentType>;
}

export const concepts: Concept[] = [
  {
    name: 'place-value',
    title: 'Place value',
    blurb: 'Ones, tens and hundreds. Build a number from blocks, swap ten ones for a ten, then read and write numbers.',
  },
];
