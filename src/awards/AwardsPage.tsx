import { useEffect, useState } from 'react';
import { concepts } from '../concepts/registry';
import type { ConceptModule } from '../practice/types';
import { ROUND_SIZE, blockProgress, isComplete, levelState } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import UserIcon from '../users/UserIcon';
import { topicProgress } from './awards';
import LevelBadge from './LevelBadge';
import TopicMedal from './TopicMedal';

/**
 * The current player's progress, as awards: for each topic, its medal and then one badge per level, drawn exactly
 * like the level's button in the dock. A badge in colour is a complete level, a gold one a mastered level, a pale
 * one shows how many of its tasks are solved, and a grey one is still locked. Tapping a level opens it.
 */
export default function AwardsPage() {
  const { progress: p, user, reset } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const [mods, setMods] = useState<Record<string, ConceptModule>>({});
  const topics = concepts.filter((c) => c.load);

  // The level pictures live in each concept's module.
  useEffect(() => {
    for (const c of topics) c.load!().then((m) => setMods((all) => ({ ...all, [c.name]: m }))).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="kawards" aria-labelledby="kawards-title" style={{ '--user': user.colour } as React.CSSProperties}>
      <div className="khome-in">
        <div className="kawards-head">
          <span className="kawards-avatar"><UserIcon id={user.id} size={92} /></span>
          <h1 id="kawards-title" className="sr-only">{user.name}’s awards</h1>
        </div>

        {topics.map((c) => {
          const { done, total } = topicProgress(c, p);
          return (
            <section key={c.name} className="ktopic" style={{ '--topic': c.colour } as React.CSSProperties}>
              <a className="ktopic-head" href={`#learn/${c.name}`}>
                <TopicMedal concept={c} done={done} total={total} size={96} />
                <span>
                  <h2>{c.title}</h2>
                  <span className="ktopic-count">{done} / {total}</span>
                </span>
              </a>
              <ol className="klevels">
                {c.blocks.map((b, i) => {
                  const bp = blockProgress(p, c.name, b.id);
                  const open = i === 0 || isComplete(blockProgress(p, c.name, c.blocks[i - 1].id));
                  const state = levelState(bp, open);
                  const thumb = mods[c.name]?.blocks.find((x) => x.id === b.id)?.thumb;
                  const badge = <LevelBadge colour={c.colour} thumb={thumb} mark={b.stretch ? '★' : String(i + 1)} state={state} solved={bp.solved} stretch={b.stretch} />;
                  const hint = state === 'started' ? `${bp.solved.length} of ${ROUND_SIZE} tasks solved` : state;
                  return (
                    <li key={b.id} className={state}>
                      {open || state === 'complete' || state === 'mastered'
                        ? <a href={`#learn/${c.name}/${b.id}`} title={`${b.title}: ${hint}`}>{badge}<b>{b.title}</b></a>
                        : <span title={`${b.title}: locked`}>{badge}<b>{b.title}</b></span>}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}

        <div className="kreset">
          {confirming ? (
            <>
              <span>Delete all of {user.name}’s progress and badges on this device?</span>
              <button className="kbtn danger small" onClick={() => { reset(); setConfirming(false); }}>Yes, start over</button>
              <button className="kbtn ghost small" onClick={() => setConfirming(false)}>Cancel</button>
            </>
          ) : (
            <button className="klink" onClick={() => setConfirming(true)}>For grown-ups: start {user.name}’s progress over…</button>
          )}
        </div>
      </div>
    </section>
  );
}
