import type { ReactNode } from 'react';
import MiniSquare from './number-line/MiniSquare';
import BlocksPicture from './place-value/blocksPicture';
import { MiniTowers } from './part-whole/Towers';
import { MiniTen } from './crossing-ten/Ten';
import { ArrayPicture } from './groups/Groups';
import { MoneyPicture } from './money/Money';
import { MeasurePicture } from './length/Length';
import { Card, WORLDS } from './logic-1/Logic';
import { DayCard, WORLDS as DAY_WORLDS } from './logic-2/Logic2';
import { LogicCharacter } from '../kid/LogicCharacters';

/** The picture on each concept's card on the Concepts page, by concept name. */
export const COVERS: Record<string, ReactNode> = {
  'place-value': <BlocksPicture tens={3} ones={4} unit={14} />,
  'number-line': <MiniSquare size={112} />,
  'part-whole': <MiniTowers ns={[3, 4, 7]} unit={18} />,
  'crossing-ten': <MiniTen unit={15} />,
  'mixed-1': <MiniTowers ns={[10, 3]} unit={12} />,
  'within-100': <MiniTowers ns={[10, 10, 10, 8, 5]} unit={11} />,
  groups: <ArrayPicture rows={3} cols={4} unit={22} />,
  length: <MeasurePicture kind="pencil" len={4} to={5} />,
  'logic-1': <svg width={112} height={112} viewBox="-74 -74 148 148" aria-hidden="true"><Card>{WORLDS[0].draw(true, true)}</Card></svg>,
  'logic-2': <svg width={112} height={112} viewBox="-76 -76 152 152" aria-hidden="true"><DayCard w={DAY_WORLDS[0]} p q /></svg>,
  'logic-3': <LogicCharacter sign="¬" size={112} />,
  money: <MoneyPicture ids={['c50', 'c20', 'c10', 'c5']} s={1} maxW={130} />,
};
