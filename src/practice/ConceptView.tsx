import { useEffect, useState } from 'react';
import { concepts, visibleTo, type Concept } from '../concepts/registry';
import LevelBadge from '../awards/LevelBadge';
import { ArrowIcon } from '../kid/icons';
import { ROUND_SIZE, blockProgress, isComplete, levelState } from '../progress/mastery';
import { isOpen } from '../progress/unlock';
import { useProgress } from '../progress/ProgressContext';
import type { LevelState, UserProgress } from '../progress/types';
import ExerciseRunner from './ExerciseRunner';
import Helpers from '../kid/Helpers';
import type { ConceptModule, ExtraExplainer } from './types';

/*
 * Later explainers (docs/design-decisions.md, "Explainers before what they explain"): each comes just before the level
 * it prepares. It opens when that level opens, and until it has been watched it's what comes next: the dock suggests
 * it, the arrow on an explainer goes to it, and the end of the round before goes to it instead of to the level.
 */
const explainerHref = (concept: Concept, x: ExtraExplainer) => `#learn/${concept.name}/explain-${x.id}`;
const explainerBefore = (mod: ConceptModule, level: string) => mod.explainers?.find((x) => x.before === level);
const levelIndex = (concept: Concept, id: string) => concept.blocks.findIndex((b) => b.id === id);
const seenIt = (p: UserProgress, concept: Concept, x: ExtraExplainer) => !!p.concepts[concept.name]?.seen?.includes(x.id);
const explainerOpen = (concept: Concept, p: UserProgress, x: ExtraExplainer, all: boolean) => isOpen(concept, p, levelIndex(concept, x.before), all);

/** Where to go to reach a level: its unwatched explainer first, if it has one; else the level itself. */
function hrefFor(concept: Concept, mod: ConceptModule, p: UserProgress, level: string) {
  const x = explainerBefore(mod, level);
  return x && !seenIt(p, concept, x) ? explainerHref(concept, x) : `#learn/${concept.name}/${level}`;
}

/** What to suggest next: the first open level that isn't complete yet, or the explainer before it if it isn't watched. */
function suggested(concept: Concept, mod: ConceptModule, p: UserProgress, all: boolean) {
  const level = concept.blocks.find((b, i) => isOpen(concept, p, i, all) && !isComplete(blockProgress(p, concept.name, b.id)));
  if (!level) return null;
  const x = explainerBefore(mod, level.id);
  return { id: x && !seenIt(p, concept, x) ? `explain-${x.id}` : level.id, href: hrefFor(concept, mod, p, level.id) };
}

const STATE_WORDS: Record<LevelState, string> = {
  locked: 'Locked', open: 'Not started', started: 'Started', complete: 'Complete', mastered: 'Mastered',
};

const loaded = new Map<string, ConceptModule>();

/**
 * A concept is a set of screens, one at a time: the playground first, filling the screen, then one screen per
 * block of exercises, with later explainers before the levels they prepare. The dock at the bottom shows them all as pictures, so a child can always jump back to the
 * playground or on to the next block without reading anything.
 */
export default function ConceptView({ concept, block }: { concept: Concept; block: string | null }) {
  const { progress, played, watched, isParent, user } = useProgress();
  const [mod, setMod] = useState<ConceptModule | null>(() => loaded.get(concept.name) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (mod || !concept.load) return;
    concept.load().then((m) => { loaded.set(concept.name, m); setMod(m); }).catch(() => setFailed(true));
  }, [concept, mod]);

  // a set made for another player ("Sets for one player") isn't this player's: back to the Concepts page
  if (!visibleTo(concept, user.id, isParent)) { location.replace('#learn'); return null; }
  if (failed) return <p className="loading">This didn’t load. Check your connection and reload the page.</p>;
  if (!mod) return <div className="kloading" aria-label="Loading"><span /><span /><span /></div>;

  const index = block ? concept.blocks.findIndex((b) => b.id === block) : -1;
  const exercise = index >= 0 && isOpen(concept, progress, index, isParent) ? mod.blocks.find((b) => b.id === block) : undefined;
  const later = block?.startsWith('explain-') ? mod.explainers?.find((x) => `explain-${x.id}` === block) : undefined;
  const story = later && explainerOpen(concept, progress, later, isParent) ? later : undefined;
  const next = suggested(concept, mod, progress, isParent);
  const Playground = story ? story.Playground : mod.Playground;
  const onPlay = () => (story ? watched(concept.name, story.id) : played(concept.name));
  const currentId = exercise ? exercise.id : story ? `explain-${story.id}` : 'intro';
  // The parent's mode: "Skip ⏭" goes on to the next explainer or level in teaching order without doing this one, and
  // from the last level to the next built topic.
  const order = ['intro', ...concept.blocks.flatMap((b) => { const x = explainerBefore(mod, b.id); return x ? [`explain-${x.id}`, b.id] : [b.id]; })];
  const after = order[order.indexOf(currentId) + 1];
  const built = concepts.filter((c) => c.load && visibleTo(c, user.id, isParent));
  const nextTopic = built[built.findIndex((c) => c.name === concept.name) + 1];
  const skip = !isParent ? null
    : after ? { href: `#learn/${concept.name}/${after}`, label: 'Skip', title: 'Go to the next explainer or level (parent’s mode)' }
    : nextTopic ? { href: `#learn/${nextTopic.name}`, label: nextTopic.title, title: `Go on to ${nextTopic.title} (parent’s mode)` } : null;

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
              return n && isOpen(concept, after, index + 1, isParent) ? hrefFor(concept, mod, after, n.id) : null;
            }}
          />
        ) : (
          <>
            <Playground key={currentId} onPlay={onPlay} />
            {next && next.id !== currentId && (
              <a className="play-go" href={next.href} title="Let’s practise!">
                <ArrowIcon size={40} label="Let’s practise!" />
              </a>
            )}
          </>
        )}
        {/* quick pictures to call up while working: number characters and arrays (never checked or scored) */}
        <Helpers />
      </div>

      <nav className="dock" aria-label="Playground and levels">
        {/* the explainers, together, before the levels: the first one, then each later one in the order it comes */}
        <a className={`dock-item play${currentId === 'intro' ? ' current' : ''}`} href={`#learn/${concept.name}`} title="Explainer" aria-current={currentId === 'intro' ? 'page' : undefined}>
          <span className="dock-thumb">{mod.playThumb}</span>
          <span className="dock-play" aria-hidden="true" />
          <span className="sr-only">Explainer</span>
        </a>
        {mod.explainers?.map((x) => {
          const open = explainerOpen(concept, progress, x, isParent);
          const id = `explain-${x.id}`;
          const current = currentId === id;
          const before = levelIndex(concept, x.before) + 1;
          const label = `Explainer: ${x.title} (before level ${before})${open ? '' : '. Locked'}`;
          const cls = `dock-item play later${current ? ' current' : ''}${open ? '' : ' locked'}${next?.id === id && !current ? ' suggest' : ''}`;
          const inner = <><span className="dock-thumb">{x.thumb}</span><span className="dock-play" aria-hidden="true" /><span className="sr-only">{label}</span></>;
          return open
            ? <a key={x.id} className={cls} href={explainerHref(concept, x)} title={label} aria-current={current ? 'page' : undefined}>{inner}</a>
            : <span key={x.id} className={cls} title={label}>{inner}</span>;
        })}
        <span className="dock-sep" aria-hidden="true" />
        {concept.blocks.map((b, i) => {
          const bp = blockProgress(progress, concept.name, b.id);
          const open = isOpen(concept, progress, i, isParent);
          const info = mod.blocks.find((x) => x.id === b.id);
          const current = exercise?.id === b.id;
          const state = levelState(bp, open);
          const label = `${b.stretch ? b.title : `Level ${i + 1}${b.logic ? ', a logic puzzle' : ''}: ${b.title}`}. ${STATE_WORDS[state]}${state === 'started' ? `: ${bp.solved.length} of ${ROUND_SIZE} tasks solved` : ''}`;
          // The level's button is its badge: the same picture as on the awards page and at the end of a round.
          const inner = (
            <>
              <LevelBadge colour={concept.colour} thumb={info?.thumb} mark={b.stretch ? '★' : String(i + 1)} state={state} solved={bp.solved} stretch={b.stretch} logic={b.logic} />
              <span className="sr-only">{label}</span>
            </>
          );
          const cls = `dock-item${current ? ' current' : ''}${open ? '' : ' locked'}${next?.id === b.id && !current ? ' suggest' : ''}${b.stretch ? ' stretch' : ''}${b.logic ? ' logic' : ''}`;
          return open ? (
            <a key={b.id} className={cls} href={`#learn/${concept.name}/${b.id}`} title={label} aria-current={current ? 'page' : undefined}>{inner}</a>
          ) : (
            <span key={b.id} className={cls} title={label}>{inner}</span>
          );
        })}
        {!exercise && next && next.id !== currentId && (
          <a className="dock-go" href={next.href} title="Let’s practise!">
            <ArrowIcon size={34} label="Let’s practise!" />
          </a>
        )}
        {skip && <a className="dock-skip" href={skip.href} title={skip.title}>{skip.label} ⏭</a>}
      </nav>
    </div>
  );
}
