import { useEffect, useState } from 'react';
import type { Concept } from '../concepts/registry';
import LevelBadge from '../awards/LevelBadge';
import { ArrowIcon } from '../kid/icons';
import { ROUND_SIZE, blockProgress, isComplete, levelState } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import type { LevelState, UserProgress } from '../progress/types';
import ExerciseRunner from './ExerciseRunner';
import type { ConceptModule } from './types';

/**
 * Whether a level can be started. Levels open one after another: the next one opens when the one before is complete
 * (every task solved), so the stretch opens when every other level is complete. In the parent's mode (`all`) every
 * level is open, for review.
 */
export function isOpen(concept: Concept, p: UserProgress, index: number, all = false) {
  return all || index === 0 || isComplete(blockProgress(p, concept.name, concept.blocks[index - 1].id));
}

/** The level to suggest next: the first open one that isn't complete yet. */
function suggested(concept: Concept, p: UserProgress, all: boolean) {
  return concept.blocks.find((b, i) => isOpen(concept, p, i, all) && !isComplete(blockProgress(p, concept.name, b.id)));
}

const STATE_WORDS: Record<LevelState, string> = {
  locked: 'Locked', open: 'Not started', started: 'Started', complete: 'Complete', mastered: 'Mastered',
};

const loaded = new Map<string, ConceptModule>();

/**
 * A concept is a set of screens, one at a time: the playground first, filling the screen, then one screen per
 * block of exercises. The dock at the bottom shows them all as pictures, so a child can always jump back to the
 * playground or on to the next block without reading anything.
 */
export default function ConceptView({ concept, block }: { concept: Concept; block: string | null }) {
  const { progress, played, isParent } = useProgress();
  const [mod, setMod] = useState<ConceptModule | null>(() => loaded.get(concept.name) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (mod || !concept.load) return;
    concept.load().then((m) => { loaded.set(concept.name, m); setMod(m); }).catch(() => setFailed(true));
  }, [concept, mod]);

  if (failed) return <p className="loading">This didn’t load. Check your connection and reload the page.</p>;
  if (!mod) return <div className="kloading" aria-label="Loading"><span /><span /><span /></div>;

  const index = block ? concept.blocks.findIndex((b) => b.id === block) : -1;
  const exercise = index >= 0 && isOpen(concept, progress, index, isParent) ? mod.blocks.find((b) => b.id === block) : undefined;
  const next = suggested(concept, progress, isParent);
  const { Playground } = mod;

  return (
    <div className="cscreen">
      <div className="cscreen-main">
        {exercise ? (
          <ExerciseRunner
            key={`${concept.name}/${exercise.id}`}
            concept={concept}
            block={exercise}
            nextHref={(after) => {
              const n = concept.blocks[index + 1];
              return n && isOpen(concept, after, index + 1, isParent) ? `#learn/${concept.name}/${n.id}` : null;
            }}
          />
        ) : (
          <>
            <Playground onPlay={() => played(concept.name)} />
            {next && (
              <a className="play-go" href={`#learn/${concept.name}/${next.id}`} title="Let’s practise!">
                <ArrowIcon size={40} label="Let’s practise!" />
              </a>
            )}
          </>
        )}
      </div>

      <nav className="dock" aria-label="Playground and levels">
        <a className={`dock-item play${exercise ? '' : ' current'}`} href={`#learn/${concept.name}`} title="Playground" aria-current={exercise ? undefined : 'page'}>
          <span className="dock-thumb">{mod.playThumb}</span>
          <span className="sr-only">Playground</span>
        </a>
        <span className="dock-sep" aria-hidden="true" />
        {concept.blocks.map((b, i) => {
          const bp = blockProgress(progress, concept.name, b.id);
          const open = isOpen(concept, progress, i, isParent);
          const info = mod.blocks.find((x) => x.id === b.id);
          const current = exercise?.id === b.id;
          const state = levelState(bp, open);
          const label = `${b.stretch ? b.title : `Level ${i + 1}: ${b.title}`}. ${STATE_WORDS[state]}${state === 'started' ? `: ${bp.solved.length} of ${ROUND_SIZE} tasks solved` : ''}`;
          // The level's button is its badge: the same picture as on the awards page and at the end of a round.
          const inner = (
            <>
              <LevelBadge colour={concept.colour} thumb={info?.thumb} mark={b.stretch ? '★' : String(i + 1)} state={state} solved={bp.solved} stretch={b.stretch} />
              <span className="sr-only">{label}</span>
            </>
          );
          const cls = `dock-item${current ? ' current' : ''}${open ? '' : ' locked'}${next?.id === b.id && !current ? ' suggest' : ''}${b.stretch ? ' stretch' : ''}`;
          return open ? (
            <a key={b.id} className={cls} href={`#learn/${concept.name}/${b.id}`} title={label} aria-current={current ? 'page' : undefined}>{inner}</a>
          ) : (
            <span key={b.id} className={cls} title={label}>{inner}</span>
          );
        })}
        {!exercise && next && (
          <a className="dock-go" href={`#learn/${concept.name}/${next.id}`} title="Let’s practise!">
            <ArrowIcon size={34} label="Let’s practise!" />
          </a>
        )}
      </nav>
    </div>
  );
}
