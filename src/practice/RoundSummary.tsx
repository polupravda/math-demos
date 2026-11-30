import type { Award } from '../awards/awards';
import Badge from '../awards/Badge';
import type { Concept } from '../concepts/registry';
import { Backdrop } from '../kid/Blob';
import { ArrowIcon, HomeIcon, RetryIcon, StarIcon } from '../kid/icons';
import { ROUND_SIZE, blockProgress, masteryOpensAt, type RoundOutcome } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import { LEVEL_NAMES } from '../progress/types';
import UserIcon from '../users/UserIcon';
import type { ExerciseBlock } from './types';

interface Props {
  concept: Concept;
  block: ExerciseBlock;
  outcome: RoundOutcome & { score: number; bonusRedeemed: boolean };
  /** Awards earned during this round. */
  earned: Award[];
  onAgain: () => void;
  nextHref: string | null;
}

/**
 * The end of a round, as pictures: the player, the block's stars (one per level: Familiar, Proficient, Mastered),
 * the first-try score as five dots, points, and new badges, with one cheering word. Shown, not read aloud.
 */
export default function RoundSummary({ concept, block, outcome, earned, onAgain, nextHref }: Props) {
  const { user } = useProgress();
  const { score, from, to, points, progress } = outcome;
  const up = to > from, down = to < from;
  const opens = masteryOpensAt(blockProgress(progress, concept.name, block.id));
  const stars = Math.max(0, to - 1);

  const word = to === 4 && up ? 'Mastered!' : up && to >= 3 ? 'Level up!' : up && to === 2 ? 'Good job!' : up ? 'Nice try!' : score === ROUND_SIZE ? 'Perfect!' : down ? 'Keep going!' : 'Nice try!';
  const sentence =
    down ? 'Practise a bit more to get your stars back.'
      : to < 3 ? 'Get them all right to win two stars!'
        : to === 3 && opens ? 'Come back tomorrow for the third star!'
          : to === 3 ? 'Get them all right again for the third star!'
            : 'You have all three stars!';


  return (
    <section className={`summary${up ? ' up' : ''}`} aria-label="Round finished">
      <Backdrop seed={7} />
      <div className="summary-in">
        <span className="summary-avatar" style={{ background: user.colour }}><UserIcon id={user.id} size={84} /></span>
        <h2 className="summary-word">{word}</h2>

        <div className="summary-stars" role="img" aria-label={LEVEL_NAMES[to]}>
          {[1, 2, 3].map((i) => (
            <span key={i} className={`sstar${i <= stars ? ' on' : ''}${up && i > Math.max(0, from - 1) && i <= stars ? ' new' : ''}`} style={{ animationDelay: `${0.3 + i * 0.25}s` }}>
              <StarIcon size={i === 2 ? 84 : 66} on={i <= stars} />
            </span>
          ))}
        </div>

        <ol className="summary-dots" aria-label={`${score} of ${ROUND_SIZE} right the first time`}>
          {Array.from({ length: ROUND_SIZE }, (_, i) => <li key={i} className={i < score ? 'right' : ''} />)}
        </ol>
        {points > 0 && <p className="summary-points"><StarIcon size={26} /> +{points}</p>}
        <p className="summary-note">{sentence}</p>

        <div className="summary-actions">
          <a className="kbtn ghost" href={`#learn/${concept.name}`} title="Back to the playground"><HomeIcon size={30} /><span>Back</span></a>
          <button className="kbtn ghost" onClick={onAgain} title="Play again"><RetryIcon size={28} /><span>Again</span></button>
          {nextHref && <a className="kbtn go" href={nextHref} title="Next level"><span>Next</span><ArrowIcon size={28} /></a>}
        </div>

        {earned.length > 0 && (
          <div className="summary-awards">
            {earned.map((a) => (
              <figure key={a.id} className="pop">
                <Badge award={a} size={70} />
                <figcaption>{a.title}</figcaption>
              </figure>
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
