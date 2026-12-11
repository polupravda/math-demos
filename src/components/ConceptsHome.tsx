import { topicProgress } from '../awards/awards';
import TopicMedal from '../awards/TopicMedal';
import { COVERS } from '../concepts/covers';
import { concepts, visibleTo } from '../concepts/registry';
import { Backdrop, Blob } from '../kid/Blob';
import { CheckIcon, LockIcon } from '../kid/icons';
import { useProgress } from '../progress/ProgressContext';
import UserIcon from '../users/UserIcon';
import { useState } from 'react';
import { Alien } from '../sessions/Alien';
import { dayDone, dayHref, dayId, dayOpen, dayProgress, dayTopics, daysFor, type DayItem } from '../sessions/sessions';
import { userById, type UserId } from '../users/users';

const CARD_COLOURS = ['#FFEFD2', '#D9F3FF', '#DDF7E6', '#E8E3FF', '#FFE1E6'];

const VIEW_KEY = 'moving-maths:home-view';
type View = 'days' | 'topics';
const readView = (): View => { try { return localStorage.getItem(VIEW_KEY) === 'topics' ? 'topics' : 'days'; } catch { return 'days'; } };

/** A level that doesn't hold the way on in a day (a logic level). */
const isLogic = (it: DayItem) => it.kind === 'level' && !!concepts.find((c) => c.name === it.concept)?.blocks.find((b) => b.id === it.id)?.logic;

/**
 * The Concepts page. A switch under the greeting shows either the days (sessions: one learning day each, with its own
 * alien) or the topics (a picture card per concept). Both show how much is done; hardly any words.
 */
export default function ConceptsHome() {
  const { progress, user, isParent } = useProgress();
  const [view, setView] = useState<View>(readView);
  const choose = (v: View) => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* not remembered */ } };

  return (
    <section className="khome-page" aria-labelledby="khome-title">
      <Backdrop seed={1} />
      <div className="khome-in">
        <h1 id="khome-title" className="khello">
          <span className="khello-avatar" style={{ background: user.colour }}><UserIcon id={user.id} size={58} /></span>
          <span>Hi!</span>
        </h1>

        {/* days (sessions) or topics: two pictures and a word each */}
        <div className="kview" role="tablist" aria-label="Show days or topics">
          <button role="tab" aria-selected={view === 'days'} className={view === 'days' ? 'on' : ''} onClick={() => choose('days')}>
            <Alien seed={11} size={34} title="" /><span>Days</span>
          </button>
          <button role="tab" aria-selected={view === 'topics'} className={view === 'topics' ? 'on' : ''} onClick={() => choose('topics')}>
            <span className="kview-topics" aria-hidden="true"><i /><i /><i /><i /></span><span>Topics</span>
          </button>
        </div>

        {view === 'days' ? (
          <ul className="kcards kdays">
            {daysFor(user.id, isParent).map((s, i) => {
              const open = dayOpen(progress, s, isLogic, isParent);
              const { done, total } = dayProgress(progress, s);
              const finished = dayDone(progress, s, isLogic);
              const card = (
                <>
                  <Blob seed={s.seed} fill={CARD_COLOURS[i % CARD_COLOURS.length]} className="kcard-art">
                    <Alien seed={s.seed} size={150} title={s.name} />
                  </Blob>
                  <h2>{s.name}</h2>
                  {/* a player's own day: the day's number beside that player's face */}
                  <span className="kday-n">{s.player && <span className="kday-own" style={{ background: userById(s.player as UserId).colour }}><UserIcon id={s.player as UserId} size={22} /></span>}Day {s.n}</span>
                  {/* the day's topics, small: for children starting to read and for grown-ups */}
                  <span className="kday-topics">{dayTopics(s, (c) => concepts.find((x) => x.name === c)?.title ?? c).join(' · ')}</span>
                  {open ? (
                    <span className="kcard-stars" aria-label={`${done} of ${total} done`}>
                      <span className={`kcard-check${finished ? '' : ' none'}`}><CheckIcon size={18} /></span> <b>{done}</b><span>/{total}</span>
                    </span>
                  ) : (
                    <span className="kcard-stars"><LockIcon size={22} /></span>
                  )}
                </>
              );
              return (
                <li key={dayId(s)}>
                  {open
                    ? <a className={`kcard kday${finished ? ' done' : ''}${s.player ? ' own' : ''}`} href={dayHref(s)} title={`Day ${s.n}: ${s.name}`}>{card}</a>
                    : <div className="kcard kday soon" title={`Day ${s.n}: ${s.name}. Finish the day before it first.`}>{card}</div>}
                </li>
              );
            })}
          </ul>
        ) : (
        <ul className="kcards">
          {concepts.filter((c) => visibleTo(c, user.id, isParent)).map((c, i) => {
            const { done, total } = topicProgress(c, progress);
            const earned = c.load && done === total;
            const card = (
              <>
                {/* A finished topic shows its medal: the same picture, now in the medal's ring. */}
                {earned ? (
                  <span className="kcard-art kcard-medal"><TopicMedal concept={c} done={done} total={total} size={150} /></span>
                ) : (
                  <Blob seed={i * 7 + 5} fill={CARD_COLOURS[i % CARD_COLOURS.length]} className="kcard-art">
                    {COVERS[c.name]}
                  </Blob>
                )}
                <h2>{c.title}</h2>
                {c.load ? (
                  <span className="kcard-stars" aria-label={`${done} of ${total} levels complete`}>
                    <span className={`kcard-check${done ? '' : ' none'}`}><CheckIcon size={18} /></span> <b>{done}</b><span>/{total}</span>
                  </span>
                ) : (
                  <span className="kcard-stars"><LockIcon size={22} /> <span>Soon</span></span>
                )}
              </>
            );
            return (
              <li key={c.name}>
                {c.load ? (
                  <a className="kcard" href={`#learn/${c.name}`} style={{ '--card': c.colour } as React.CSSProperties} title={c.blurb}>{card}</a>
                ) : (
                  <div className="kcard soon" title={c.blurb}>{card}</div>
                )}
              </li>
            );
          })}
        </ul>
        )}

      </div>
    </section>
  );
}
