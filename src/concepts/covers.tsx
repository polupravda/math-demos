import type { ReactNode } from 'react';
import MiniSquare from './number-line/MiniSquare';
import BlocksPicture from './place-value/blocksPicture';
import { MiniTowers } from './part-whole/Towers';
import { MiniTen } from './crossing-ten/Ten';

/** The picture on each concept's card on the Concepts page, by concept name. */
export const COVERS: Record<string, ReactNode> = {
  'place-value': <BlocksPicture tens={3} ones={4} unit={14} />,
  'number-line': <MiniSquare size={150} />,
  'part-whole': <MiniTowers ns={[3, 4, 7]} unit={18} />,
  'crossing-ten': <MiniTen unit={15} />,
};
