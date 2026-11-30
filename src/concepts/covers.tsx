import type { ReactNode } from 'react';
import MiniSquare from './number-line/MiniSquare';
import BlocksPicture from './place-value/blocksPicture';

/** The picture on each concept's card on the Concepts page, by concept name. */
export const COVERS: Record<string, ReactNode> = {
  'place-value': <BlocksPicture tens={3} ones={4} unit={14} />,
  'number-line': <MiniSquare size={150} />,
};
