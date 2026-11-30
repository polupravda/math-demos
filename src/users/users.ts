/** The two players. Each has their own progress, kept in this browser's local storage. */
export type UserId = 'cat' | 'hedgehog';

export interface User {
  id: UserId;
  name: string;
  /** Button colour, and the colour of this player's highlights. */
  colour: string;
}

export const USERS: User[] = [
  { id: 'cat', name: 'Cat', colour: '#E0569B' },
  { id: 'hedgehog', name: 'Hedgehog', colour: '#2F7BDE' },
];

export const userById = (id: UserId) => USERS.find((u) => u.id === id)!;
