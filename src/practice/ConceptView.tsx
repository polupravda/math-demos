import { useEffect, useState } from 'react';
import type { Concept } from '../concepts/registry';
import { Blob } from '../kid/Blob';
import { ArrowIcon, LockIcon, StarIcon } from '../kid/icons';
import { blockProgress } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import { LEVEL_NAMES, type UserProgress } from '../progress/types';
import ExerciseRunner from './ExerciseRunner';
import type { ConceptModule } from './types';

/**
 * Whether a block can be started. Blocks open one after another: the next one opens when the one before is Familiar.
 * The stretch opens when every other block is Proficient.
 */
export function isOpen(concept: Concept, p: UserProgress, index: number) {
  const b = concept.blocks[index];
  if (b.stretch) return concept.blocks.filter((x) => !x.stretch).every((x) => blockProgress(p, concept.name, x.id).level >= 3);
  return index === 0 || blockProgress(p, concept.name, concept.blocks[index - 1].id).level >= 2;
}

/** The block to suggest next: the first open one that isn't proficient yet. */
function suggested(concept: Concept, p: UserProgress) {
  return concept.blocks.find((b, i) => isOpen(concept, p, i) && blockProgress(p, concept.name, b.id).level < 3);
}

const loaded = new Map<string, ConceptModule>();
const THUMB_COLOURS = ['#FFE1E6', '#FFEFD2', '#DDF7E6', '#D9F3FF', '#E8E3FF'];

/**
 * A concept is a set of screens, one at a time: the playground first, filling the screen, then one screen per
 * block of exercises. The dock at the bottom shows them all as pictures, so a child can always jump back to the
 * playground or on to the next block without reading anything.
 */
export default function ConceptView({ concept, block }: { concept: Concept; block: string | null }) {
  const { progress, played } = useProgress();
  const [mod, setMod] = useState<ConceptModule | null>(() => loaded.get(concept.name) ?? null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (mod || !concept.load) return;
    concept.load().then((m) => { loaded.set(concept.name, m); setMod(m); }).catch(() => setFailed(true));
  }, [concept, mod]);

  if (failed) return <p className="loading">This didn’t load. Check your connection and reload the page.</p>;
  if (!mod) return <div className="kloading" aria-label="Loading"><span /><span /><span /></div>;

  const index = block ? concept.blocks.findIndex((b) => b.id === block) : -1;
  const exercise = index >= 0 && isOpen(concept, progress, index) ? mod.blocks.find((b) => b.id === block) : undefined;
  const next = suggested(concept, progress);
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
              return n && isOpen(concept, after, index + 1) ? `#learn/${concept.name}/${n.id}` : null;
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
          const open = isOpen(concept, progress, i);
          const info = mod.blocks.find((x) => x.id === b.id);
          const current = exercise?.id === b.id;
          const label = `${b.stretch ? b.title : `Level ${i + 1}: ${b.title}`}. ${open ? LEVEL_NAMES[bp.level] : 'Locked'}`;
          const inner = (
            <>
              <Blob seed={(i + 2) * 13} fill={b.stretch ? 'url(#rainbow)' : THUMB_COLOURS[i % THUMB_COLOURS.length]} className="dock-thumb">
                {info?.thumb}
              </Blob>
              <span className={`dock-num${b.stretch ? ' stretch' : ''}`} aria-hidden="true">{b.stretch ? '★' : i + 1}</span>
              <span className="dock-stars" aria-hidden="true">
                {open ? [1, 2, 3].map((s) => <StarIcon key={s} size={15} on={s <= bp.level - 1} />) : <LockIcon size={18} />}
              </span>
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
        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="rainbow" x1="0" x2="1" y1="0" y2="1">
              {['#FFD6DC', '#FFE6C7', '#FFF6B8', '#D5F5DF', '#CFEFFF', '#E0DAFF', '#FBD9F1'].map((c, i) => <stop key={c} offset={i / 6} stopColor={c} />)}
            </linearGradient>
          </defs>
        </svg>
      </nav>
    </div>
  );
}
