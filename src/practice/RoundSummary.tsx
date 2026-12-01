import LevelBadge from '../awards/LevelBadge';
import type { Concept } from '../concepts/registry';
import { ArrowIcon, CheckIcon, HomeIcon, RetryIcon } from '../kid/icons';
import { ROUND_SIZE, blockProgress, levelState, reviewOpensAt } from '../progress/mastery';
import type { Outcome } from './ExerciseRunner';
import type { ExerciseBlock } from './types';

/** What happened to each task of the level: solved in this round, solved before it, or not solved yet. */
export type SlotResult = 'right' | 'earlier' | 'missed';

interface Props {
  concept: Concept;
  block: ExerciseBlock;
  outcome: Outcome;
  /** Retake the tasks that weren't solved, with fresh numbers. */
  onRetake: () => void;
  /** Practise a complete level again (after a break, this is the check that makes it mastered). */
  onPractise: () => void;
  nextHref: string | null;
}

/**
 * The end of a round. Study material, not a game: it shows the level's badge, each of the level's five tasks as
 * solved or not, and one clear next step. While a task isn't solved, that step is to retake it (fresh numbers);
 * when all five are, the level is complete, its badge is earned, and the next level opens.
 */
export default function RoundSummary({ concept, block, outcome, onRetake, onPractise, nextHref }: Props) {
  const { results, completed, mastered, progress, review } = outcome;
  const index = concept.blocks.findIndex((b) => b.id === block.id);
  const bp = blockProgress(progress, concept.name, block.id);
  const state = levelState(bp, true);
  const missed = results.filter((r) => r === 'missed').length;
  const opens = reviewOpensAt(bp);

  const word = mastered ? 'Mastered!' : completed ? 'Level complete!' : missed === 0 ? 'All right!' : missed === 1 ? 'Nearly there!' : 'Keep going!';
  const note = missed > 0
    ? (review ? 'Retake the tasks you missed to finish the check.' : 'Retake the tasks you missed to complete the level.')
    : state === 'mastered' ? 'This level is mastered.'
      : opens ? 'Come back tomorrow to check it again. Then the badge turns gold.'
        : 'Practise it once more to check it again. Then the badge turns gold.';

  return (
    <section className={`summary${completed || mastered ? ' up' : ''}`} aria-label="Round finished">
      <div className="summary-in">
        <div className={`summary-badge${completed || mastered ? ' pop' : ''}`}>
          <LevelBadge colour={concept.colour} thumb={block.thumb} mark={block.stretch ? '★' : String(index + 1)} state={state} solved={bp.solved} size="big" stretch={block.stretch} />
        </div>
        <h2 className="summary-word">{word}</h2>
        <p className="summary-level">{block.title}</p>

        {/* The five tasks: which were solved and which still need a retake. */}
        <ol className="summary-tasks" aria-label={`${ROUND_SIZE - missed} of ${ROUND_SIZE} tasks solved`}>
          {results.map((r, i) => (
            <li key={i} className={r} title={r === 'missed' ? `Task ${i + 1}: not solved yet` : `Task ${i + 1}: solved`}>
              <span className="st-n">{i + 1}</span>
              <span className="st-icon">{r === 'missed' ? <RetryIcon size={22} /> : <CheckIcon size={20} />}</span>
            </li>
          ))}
        </ol>
        <p className="summary-note">{note}</p>

        <div className="summary-actions">
          <a className="kbtn ghost" href={`#learn/${concept.name}`} title="Back to the explainer"><HomeIcon size={30} /><span>Back</span></a>
          {missed > 0 ? (
            <button className="kbtn next" onClick={onRetake} autoFocus><RetryIcon size={26} /><span>Retake {missed}</span></button>
          ) : (
            <>
              {state !== 'mastered' && <button className="kbtn ghost" onClick={onPractise}><RetryIcon size={26} /><span>Practise</span></button>}
              {nextHref && <a className="kbtn next" href={nextHref} title="Next level"><span>Next</span><ArrowIcon size={28} /></a>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
