/**
 * Who is using the app: two children (the cat and the hedgehog) and a parent (the bird). Each has their own
 * progress, kept in this browser's local storage. The parent's mode is for grown-ups: every level is open, and the
 * parent overview (#parent) lists every exercise for review and holds the grown-up links.
 */
export type UserId = 'cat' | 'hedgehog' | 'parent';

export interface User {
  id: UserId;
  name: string;
  /** Button colour, and the colour of this player's highlights. */
  colour: string;
  /** The grown-ups' profile. */
  parent?: boolean;
}

export const USERS: User[] = [
  { id: 'cat', name: 'Cat', colour: '#E0569B' },
  { id: 'hedgehog', name: 'Hedgehog', colour: '#2F7BDE' },
  { id: 'parent', name: 'Parent', colour: '#2BA88F', parent: true },
];

/** The children, whose progress the parent overview shows. */
export const CHILDREN = USERS.filter((u) => !u.parent);

export const userById = (id: UserId) => USERS.find((u) => u.id === id)!;
