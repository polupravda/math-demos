import type { ReactNode } from 'react';
import { BulbIcon, CheckIcon, CrownIcon, LockIcon } from '../kid/icons';
import { ROUND_SIZE } from '../progress/mastery';
import type { LevelState } from '../progress/types';

interface Props {
  /** The topic's colour: the frame of a complete level. */
  colour: string;
  /** The level's picture, as in the dock. */
  thumb?: ReactNode;
  /** The level's number, or ★ for the stretch. */
  mark: string;
  state: LevelState;
  /** Slots solved so far, shown as five pips while the level isn't complete. */
  solved: number[];
  size?: 'dock' | 'big';
  stretch?: boolean;
  /** A logic puzzle level: a lightbulb by its number. */
  logic?: boolean;
}

/**
 * A level's badge. The same picture is the level's button in the dock, its badge on the awards page and the badge
 * at the end of a round, so a child can see which award belongs to which level:
 * - not complete: a pale disc with five pips under it, one filled for each task solved;
 * - complete: framed in the topic's colour, with a tick;
 * - mastered (checked again later): a gold frame and a crown;
 * - locked: grey, with a padlock.
 */
export default function LevelBadge({ colour, thumb, mark, state, solved, size = 'dock', stretch, logic }: Props) {
  const done = state === 'complete' || state === 'mastered';
  return (
    <span className={`lbadge ${state} lb-${size}${stretch ? ' stretch' : ''}${logic ? ' logic' : ''}`} style={{ '--topic': colour } as React.CSSProperties}>
      <span className="lbadge-disc">{thumb}</span>
      <span className="lbadge-num" aria-hidden="true">{mark}</span>
      {logic && <span className="lbadge-bulb" aria-hidden="true"><BulbIcon size={size === 'big' ? 30 : 18} /></span>}
      {done && <span className="lbadge-mark" aria-hidden="true">{state === 'mastered' ? <CrownIcon size={size === 'big' ? 30 : 20} /> : <CheckIcon size={size === 'big' ? 26 : 16} />}</span>}
      {state === 'locked' && <span className="lbadge-mark lock" aria-hidden="true"><LockIcon size={size === 'big' ? 24 : 16} /></span>}
      {(state === 'open' || state === 'started') && (
        <span className="lbadge-pips" aria-hidden="true">
          {Array.from({ length: ROUND_SIZE }, (_, i) => <i key={i} className={solved.includes(i) ? 'on' : ''} />)}
        </span>
      )}
    </span>
  );
}
