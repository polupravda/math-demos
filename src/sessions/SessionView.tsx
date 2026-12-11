import { useEffect, useState } from 'react';
import LevelBadge from '../awards/LevelBadge';
import { concepts } from '../concepts/registry';
import Helpers from '../kid/Helpers';
import { ArrowIcon } from '../kid/icons';
import ExerciseRunner from '../practice/ExerciseRunner';
import type { ConceptModule, ExerciseBlock } from '../practice/types';
import { blockProgress, levelState } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import { SESSIONS_CONCEPT, dayHref, dayItems, dayLabel, dayOpen, findDay, itemDone, itemKey, itemOpen, nextDay, reviewBlock, type DayItem } from './sessions';

/** The day's review, in the dock: two arrows going round. */
const ReviewIcon = () => (
  <svg className="icon" width="34" height="34" viewBox="0 0 48 48" aria-hidden="true">
    <path d="M38 20a15 15 0 0 0-27-5M10 28a15 15 0 0 0 27 5" fill="none" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" />
    <path d="M10 8v8h8M38 40v-8h-8" fill="none" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const loaded = new Map<string, ConceptModule>();
/** Each day's review level, made once (see below). */
const reviews = new Map<string, ExerciseBlock>();

/**
 * One session (learning day): its review, explainers and levels, from several topics, one screen at a time, with the
 * same dock as a topic (explainers left of the divider, then the review and the levels). The day goes in order: the
 * dock suggests the next thing to do, and the end of a round leads to it.
 */
export default function SessionView({ id, item }: { id: string; item: string | null }) {
  const { progress, played, watched, isParent, user } = useProgress();
  const s = findDay(id)!;
  const names = [...new Set([...s.items.map((it) => it.concept), ...s.review.map((r) => r.concept)])];
  const [mods, setMods] = useState<Record<string, ConceptModule>>(() => Object.fromEntries(names.filter((c) => loaded.has(c)).map((c) => [c, loaded.get(c)!])));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    for (const name of names) {
      if (mods[name]) continue;
      concepts.find((c) => c.name === name)?.load?.().then((m) => { loaded.set(name, m); setMods((all) => ({ ...all, [name]: m })); }).catch(() => setFailed(true));
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (failed) return <p className="loading">This didn’t load. Check your connection and reload the page.</p>;
  // a player's own days are only theirs (and the parent's)
  if ((s.player && s.player !== user.id && !isParent) || !dayOpen(progress, s, (it: DayItem) => it.kind === 'level' && !!concepts.find((c) => c.name === it.concept)?.blocks.find((b) => b.id === it.id)?.logic, isParent)) {
    location.replace('#learn');
    return null;
  }
  if (!names.every((c) => mods[c])) return <div className="kloading" aria-label="Loading"><span /><span /><span /></div>;

  const logic = (it: DayItem) => it.kind === 'level' && !!concepts.find((c) => c.name === it.concept)?.blocks.find((b) => b.id === it.id)?.logic;
  const items = dayItems(s);
  const open = dayOpen(progress, s, logic, isParent);
  const opens = items.map((_, i) => open && itemOpen(progress, s, i, logic, isParent));
  const index = item ? items.findIndex((it) => itemKey(it) === item) : -1;
  const current = index >= 0 && opens[index] ? items[index] : null;
  const nextIndex = items.findIndex((x, i) => opens[i] && !itemDone(progress, x));
  const next = nextIndex >= 0 ? items[nextIndex] : null;
  // Built once per day and kept: a new block on every render would make the round's tasks again (ExerciseRunner keys its
  // round on the block), so after a right answer a fresh task would show while the screen still said "right".
  let review = reviews.get(id) ?? null;
  if (!review && s.review.length) {
    review = reviewBlock(s, s.review.map((r) => mods[r.concept].blocks.find((b) => b.id === r.id) as ExerciseBlock));
    reviews.set(id, review);
  }
  const blockOf = (it: DayItem): ExerciseBlock | undefined => (it.kind === 'review' ? review ?? undefined : mods[it.concept].blocks.find((b) => b.id === it.id));
  const conceptOf = (it: DayItem) => (it.kind === 'review' ? SESSIONS_CONCEPT : concepts.find((c) => c.name === it.concept)!);

  // A day is either locked (on the Concepts page, not a link) or open: one reached while locked (an old address) goes back
  // to the days. An open day always shows something: the item chosen, else the next thing to do (an explainer first if
  // the day has one before it), else, when everything is done, its first item.
  const firstExplainer = items.find((it) => it.kind === 'explainer');
  const shown = current ?? next ?? firstExplainer ?? items[0];
  let screen: React.ReactNode = null;
  if (open && shown) {
    if (shown.kind === 'explainer') {
      const mod = mods[shown.concept];
      const later = shown.id === 'intro' ? null : mod.explainers?.find((x) => x.id === shown.id);
      const Playground = later ? later.Playground : mod.Playground;
      screen = (
        <>
          <Playground key={itemKey(shown)} onPlay={() => (later ? watched(shown.concept, shown.id) : played(shown.concept))} />
          {next && itemKey(next) !== itemKey(shown) && (
            <a className="play-go" href={dayHref(s, next)} title="Let’s practise!"><ArrowIcon size={40} label="Let’s practise!" /></a>
          )}
        </>
      );
    } else {
      const block = blockOf(shown)!;
      const at = items.indexOf(shown);
      screen = (
        <ExerciseRunner
          key={itemKey(shown)}
          concept={conceptOf(shown)}
          block={block}
          nextHref={(after) => {
            // the next thing in the day that's open after this round; at the end of the day, back to the days
            const ix = items.findIndex((_, i) => i > at && itemOpen(after, s, i, logic, isParent));
            const after2 = nextDay(s);
            return ix >= 0 ? dayHref(s, items[ix]) : isParent && after2 ? dayHref(after2) : '#learn';
          }}
        />
      );
    }
  }

  // The parent's mode: "Skip ⏭" goes on to the next explainer or level in the day without doing this one, and from the
  // day's last item to the next day, so a grown-up can look through several days in a row.
  const shownAt = shown ? items.indexOf(shown) : -1;
  const following = nextDay(s);
  const skip = !isParent || shownAt < 0 ? null
    : shownAt < items.length - 1 ? { href: dayHref(s, items[shownAt + 1]), label: 'Skip', title: 'Go to the next explainer or level (parent’s mode)' }
    : !following ? null : { href: dayHref(following), label: `Day ${following.n}`, title: `Go on to ${dayLabel(following).toLowerCase()} (parent’s mode)` };

  const explainers = items.map((it, i) => ({ it, i })).filter(({ it }) => it.kind === 'explainer');
  const rest = items.map((it, i) => ({ it, i })).filter(({ it }) => it.kind !== 'explainer');
  let levelNo = 0;

  return (
    <div className="cscreen">
      <div className="cscreen-main">
        {screen}
        <Helpers />
      </div>
      <nav className="dock" aria-label={`${dayLabel(s)}: explainers and levels`}>
        {explainers.map(({ it, i }) => {
          const mod = mods[it.concept];
          const thumb = it.id === 'intro' ? mod.playThumb : mod.explainers?.find((x) => x.id === it.id)?.thumb;
          const isCurrent = shown && itemKey(shown) === itemKey(it);
          const cls = `dock-item play${it.id === 'intro' ? '' : ' later'}${isCurrent ? ' current' : ''}${opens[i] ? '' : ' locked'}${next === it && !isCurrent ? ' suggest' : ''}`;
          const inner = <><span className="dock-thumb">{thumb}</span><span className="dock-play" aria-hidden="true" /><span className="sr-only">Explainer</span></>;
          return opens[i] ? <a key={itemKey(it)} className={cls} href={dayHref(s, it)} title="Explainer">{inner}</a> : <span key={itemKey(it)} className={cls}>{inner}</span>;
        })}
        {explainers.length > 0 && <span className="dock-sep" aria-hidden="true" />}
        {rest.map(({ it, i }) => {
          const c = conceptOf(it);
          const block = blockOf(it);
          const bp = blockProgress(progress, it.concept, it.id);
          const state = levelState(bp, opens[i]);
          const isCurrent = shown && itemKey(shown) === itemKey(it);
          const mark = it.kind === 'review' ? '↺' : it.id === 'stretch' ? '★' : String(++levelNo);
          const title = it.kind === 'review' ? `Review: ${block?.title.replace(/^Review: /, '') ?? ''}` : `${c.title}: ${block?.title ?? it.id}`;
          const inner = (
            <>
              <LevelBadge colour={c.colour} thumb={it.kind === 'review' ? <ReviewIcon /> : block?.thumb} mark={mark} state={state} solved={bp.solved} stretch={it.id === 'stretch'} logic={logic(it)} />
              <span className="sr-only">{title}</span>
            </>
          );
          const cls = `dock-item${isCurrent ? ' current' : ''}${opens[i] ? '' : ' locked'}${next === it && !isCurrent ? ' suggest' : ''}`;
          return opens[i] ? <a key={itemKey(it)} className={cls} href={dayHref(s, it)} title={title}>{inner}</a> : <span key={itemKey(it)} className={cls} title={title}>{inner}</span>;
        })}
        {next && next.kind !== 'explainer' && shown && itemKey(shown) !== itemKey(next) && (
          <a className="dock-go" href={dayHref(s, next)} title="Let’s practise!"><ArrowIcon size={34} label="Let’s practise!" /></a>
        )}
        {skip && <a className="dock-skip" href={skip.href} title={skip.title}>{skip.label} ⏭</a>}
      </nav>
    </div>
  );
}
