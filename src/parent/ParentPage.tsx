import { Component, Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AWARDS, topicProgress } from '../awards/awards';
import { concepts, visibleTo, type Concept } from '../concepts/registry';
import { PLAN } from '../concepts/plan';
import { useOfflineStatus } from '../offline';
import { Alien } from '../sessions/Alien';
import { PLAYER_SESSION_BUDGET, SESSION_BUDGET } from '../sessions/plan';
import { ALL_DAYS, SESSIONS_CONCEPT, dayHref, dayId, dayItems, dayLabel, dayTopics, reviewBlock, type DayItem } from '../sessions/sessions';
import { ArrowIcon, BulbIcon, SpeakerIcon } from '../kid/icons';
import { Chomper } from '../kid/Chomper';
import { Stepper } from '../kid/Helpers';
import { LOGIC_CHARACTERS, LogicCharacter } from '../kid/LogicCharacters';
import NumberCharacterView from '../characters/NumberCharacterView';
import { character } from '../characters/characters';
import { speak } from '../kid/sound';
import type { ConceptModule, ExerciseBlock, Question } from '../practice/types';
import { makeTasks } from '../practice/round';
import { ROUND_SIZE } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import { loadProgress } from '../progress/storage';
import { downloadProgress, importProgress } from '../progress/transfer';
import UserIcon from '../users/UserIcon';
import { CHILDREN, type User } from '../users/users';

/**
 * The parent overview (#parent), shown in the bird's mode. For grown-ups, so it uses plain words:
 * - the characters: a number character builder (with a link to the reference sheet), Chomp and the logic-sign characters;
 * - each child's progress, with "start over" (moved here from the awards page);
 * - every exercise of every topic: each level's goal and one fresh example of each of its five tasks, with what is
 *   read aloud, the answer and the explanation. Every level is open in this mode, so any of them can be tried.
 */
/*
 * Where the grown-up was on the overview, so that coming back (from "Try it", an explainer or the number characters)
 * lands in the same place instead of at the top. Kept for the browser tab's session. On wide screens the main area
 * scrolls; on narrow ones the window does, so both are kept.
 */
const SCROLL_KEY = 'moving-maths:parent-scroll';
/** Which way the overview is shown: by days (sessions) or by topics. */
const VIEW_KEY = 'moving-maths:parent-view';
type Scroll = { main: number; win: number };
function readScroll(): Scroll {
  try { return JSON.parse(sessionStorage.getItem(SCROLL_KEY) ?? '') as Scroll; } catch { return { main: 0, win: 0 }; }
}
function writeScroll(s: Scroll) {
  try { sessionStorage.setItem(SCROLL_KEY, JSON.stringify(s)); } catch { /* storage blocked: only this visit forgets */ }
}

/** Remembers the scroll position while the overview is open, and goes back to it once every topic has loaded. */
function useRememberedScroll(ready: boolean) {
  const restored = useRef(false);
  useEffect(() => {
    if (!ready || restored.current) return;
    const saved = readScroll();
    // Two frames: the page starts at the top when it opens (App), and the levels need to be laid out first.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const main = document.querySelector<HTMLElement>('main.demos');
      if (main) main.scrollTop = saved.main;
      window.scrollTo(0, saved.win);
      restored.current = true;
    }));
  }, [ready]);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('main.demos');
    const onScroll = () => {
      // Only once the old position is back, and only on the overview itself (not while the page is being left).
      if (!restored.current || location.hash !== '#parent') return;
      writeScroll({ main: main?.scrollTop ?? 0, win: window.scrollY });
    };
    main?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { main?.removeEventListener('scroll', onScroll); window.removeEventListener('scroll', onScroll); };
  }, []);
}

export default function ParentPage() {
  const topics = concepts.filter((c) => c.load);
  const [mods, setMods] = useState<Record<string, ConceptModule>>({});
  useEffect(() => {
    for (const c of topics) c.load!().then((m) => setMods((all) => ({ ...all, [c.name]: m }))).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useRememberedScroll(topics.every((c) => mods[c.name]));
  const [view, setView] = useState<'days' | 'topics'>(() => { try { return localStorage.getItem(VIEW_KEY) === 'topics' ? 'topics' : 'days'; } catch { return 'days'; } });
  const choose = (v: 'days' | 'topics') => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* not remembered */ } };
  // the timeline follows the page: the general sections first, then the overview by days or topics and its sections
  const stops = useMemo(() => [
    { id: 'links', el: 'parent-links', title: 'Characters', colour: INK },
    { id: 'overview', el: 'parent-overview', title: view === 'topics' ? 'Topics' : 'Days', colour: INK, group: true },
    ...(view === 'topics'
      ? topics.map((c) => ({ id: c.name, el: `topic-${c.name}`, title: c.title, colour: c.colour }))
      : ALL_DAYS.map((d) => ({ id: `day-${dayId(d)}`, el: `day-${dayId(d)}`, title: `${dayLabel(d)}: ${d.name}`, colour: '#8B5CF6' }))),
  ], [view]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section className="parent" aria-labelledby="parent-title">
      <Timeline stops={stops} />
      <div className="parent-in">
        <header className="parent-head">
          <span className="parent-avatar"><UserIcon id="parent" size={64} /></span>
          <div>
            <h1 id="parent-title">Parent overview</h1>
            <p>Every exercise in the app, for review, and the settings for grown-ups. In this mode every level is open.</p>
            <p className="parent-offline"><OfflineLine /></p>
          </div>
        </header>

        {/* general things first: the children's progress, then links and settings for grown-ups */}
        <section id="parent-kids" className="parent-card" aria-labelledby="kids-title">
          <h2 id="kids-title">Children’s progress</h2>
          <div className="parent-kids">
            {CHILDREN.map((u) => <ChildProgress key={u.id} user={u} topics={topics.filter((c) => visibleTo(c, u.id))} />)}
          </div>
        </section>

        <section id="parent-links" className="parent-card" aria-labelledby="links-title">
          <h2 id="links-title">Characters</h2>
          <Characters />
        </section>

        {/* below the general sections: the whole overview by day (sessions) or by topic, as on the Concepts page */}
        <div id="parent-overview" className="kview parent-view" role="tablist" aria-label="Show the overview by days or by topics">
          <button role="tab" aria-selected={view === 'days'} className={view === 'days' ? 'on' : ''} onClick={() => choose('days')}>
            <Alien seed={11} size={34} title="" /><span>Days</span>
          </button>
          <button role="tab" aria-selected={view === 'topics'} className={view === 'topics' ? 'on' : ''} onClick={() => choose('topics')}>
            <span className="kview-topics" aria-hidden="true"><i /><i /><i /><i /></span><span>Topics</span>
          </button>
        </div>

        {view === 'topics' ? <Contents topics={topics} mods={mods} /> : <ParentDays mods={mods} />}

        {view === 'days' ? <AllDays mods={mods} /> : (
        <section id="parent-exercises" aria-labelledby="ex-title">
          <h2 id="ex-title" className="parent-section-title">All exercises</h2>
          {topics.map((c) => (
            <section key={c.name} id={`topic-${c.name}`} className="parent-topic" style={{ '--topic': c.colour } as React.CSSProperties}>
              <h3>{c.title}</h3>
              <p className="parent-blurb">{c.blurb} <a href={`#learn/${c.name}`}>Watch the explainer</a></p>
              {/* the later explainers, each placed before the level it prepares */}
              {mods[c.name]?.explainers?.length ? (
                <p className="parent-explainers">
                  Later explainers:{' '}
                  {mods[c.name].explainers!.map((x, k) => (
                    <span key={x.id}>{k > 0 && ' · '}<a href={`#learn/${c.name}/explain-${x.id}`}>{x.title}</a> (before level {c.blocks.findIndex((b) => b.id === x.before) + 1})</span>
                  ))}
                </p>
              ) : null}
              {mods[c.name]
                ? mods[c.name].blocks.map((b, i) => <LevelReview key={b.id} concept={c} block={b} index={i} />)
                : <p className="parent-muted">Loading…</p>}
            </section>
          ))}
        </section>
        )}
      </div>
      <ToTop />
    </section>
  );
}

/*
 * The timeline down the left side (wide screens), in the page's order: the top of the page (the children's progress),
 * for grown-ups, then the overview by days or topics and one stop per day or topic section, in
 * its colour, joined by a line; a gap sets the overview apart from the general sections.
 * The topic being read is highlighted (it's the last one whose heading has passed the top fifth of the window), and
 * the line is coloured up to it. A stop scrolls to its topic. Only the topic sections are on it, not the levels: the
 * contents at the top list those. Wide screens scroll the main area, narrow ones the window, so it watches both.
 */
const INK = '#2B2A4C';

function Timeline({ stops }: { stops: { id: string; el: string; title: string; colour: string; group?: boolean }[] }) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('main.demos');
    const check = () => {
      const line = window.innerHeight * 0.2; // high enough that a short section (for grown-ups) is the one read when it is at the top
      let current: string | null = null;
      for (const t of stops) {
        const el = document.getElementById(t.el);
        if (el && el.getBoundingClientRect().top <= line) current = t.id;
      }
      setActive(current);
    };
    check();
    main?.addEventListener('scroll', check, { passive: true });
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { main?.removeEventListener('scroll', check); window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [stops]);
  const at = stops.findIndex((t) => t.id === active);
  // keep the highlighted stop in view when the list is longer than the window (the days): scroll the timeline itself only
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const box = nav.current, li = box?.querySelectorAll('li')[at + 1] as HTMLElement | undefined; // +1: Start comes first
    if (!box || !li) return;
    const top = li.offsetTop - box.clientHeight / 3;
    if (li.offsetTop < box.scrollTop || li.offsetTop + li.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTo({ top, behavior: 'smooth' });
  }, [at]);
  const toStart = (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector<HTMLElement>('main.demos')?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const go = (el: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(el)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <nav ref={nav} className="parent-timeline" aria-label="Sections">
      <ol>
        {/* the top of the page, where the children's progress is; highlighted until the next section is reached */}
        <li className={`start${at < 0 ? ' on' : ' past'}`} style={{ '--topic': '#2B2A4C' } as React.CSSProperties}>
          <a href="#parent" onClick={toStart} aria-current={at < 0 ? 'location' : undefined}>
            <span className="parent-timeline-dot" aria-hidden="true" />
            <span className="parent-timeline-label">Children’s progress</span>
          </a>
        </li>
        {stops.map((t, i) => (
          <li key={t.id} className={`${i === at ? 'on' : ''}${i < at ? ' past' : ''}${t.group ? ' group' : ''}`} style={{ '--topic': t.colour } as React.CSSProperties}>
            <a href="#parent" onClick={go(t.el)} aria-current={i === at ? 'location' : undefined}>
              <span className="parent-timeline-dot" aria-hidden="true" />
              <span className="parent-timeline-label">{t.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/*
 * "To top": a round button in the bottom corner, shown once the page has scrolled down, that jumps straight back to
 * the top (instantly, not a slow scroll through every level). Wide screens scroll the main area, narrow ones the
 * window, so it watches and resets both.
 */
function ToTop() {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('main.demos');
    const check = () => setShown((main?.scrollTop ?? 0) > 400 || window.scrollY > 400);
    check();
    main?.addEventListener('scroll', check, { passive: true });
    window.addEventListener('scroll', check, { passive: true });
    return () => { main?.removeEventListener('scroll', check); window.removeEventListener('scroll', check); };
  }, []);
  const top = () => {
    document.querySelector<HTMLElement>('main.demos')?.scrollTo({ top: 0, behavior: 'instant' });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };
  if (!shown) return null;
  return (
    <button className="kround parent-top" onClick={top} title="To top" aria-label="To top">
      <ArrowIcon size={26} className="up" />
    </button>
  );
}

/**
 * The table of contents at the top: first a map of every chapter in the curriculum, built or not, then every built
 * topic with the skills it teaches and the earlier topics it builds on (the curriculum's spiral), then its levels. The
 * app's address lives in the hash (#parent), so the links scroll to their place instead of changing the address.
 * Level titles come from the registry, so the contents are complete before the topics have loaded.
 */
function Contents({ topics, mods }: { topics: Concept[]; mods: Record<string, ConceptModule> }) {
  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const link = (id: string, text: ReactNode) => <a href="#parent" onClick={go(id)}>{text}</a>;
  return (
    <nav className="parent-card parent-contents" aria-labelledby="contents-title">
      <h2 id="contents-title">Contents</h2>
      <ChapterMap topics={topics} go={go} />
      <ol className="parent-contents-topics">
        {topics.map((c) => (
          <li key={c.name} id={`contents-${c.name}`} className="parent-contents-topic" style={{ '--topic': c.colour } as React.CSSProperties}>
            {link(`topic-${c.name}`, <b>{c.title}</b>)}
            {/* what the chapter teaches (from the curriculum) and what it builds on, folded away until opened */}
            <details className="parent-contents-about">
              <summary>What it teaches</summary>
              <p className="parent-contents-builds">
                {c.buildsOn.length
                  ? <>Builds on: {c.buildsOn.map((n) => topics.find((t) => t.name === n)?.title ?? n).join(', ')}</>
                  : <>Starts from: counting to 100 and adding within 10</>}
              </p>
              <ul className="parent-contents-skills" aria-label={`Skills taught in ${c.title}`}>
                {c.skills.map((k) => <li key={k}>{k}</li>)}
              </ul>
            </details>
            {/* the chapter in the order it's played: explainers (play mark, they open the explainer) among the levels
                (logic levels with a bulb, as on their badges) */}
            <ol className="parent-contents-levels">
              <li className="explainer"><a href={`#learn/${c.name}`}><span className="parent-contents-n"><PlayMark /></span>First explainer</a></li>
              {c.blocks.map((b, i) => {
                const x = mods[c.name]?.explainers?.find((e) => e.before === b.id);
                return (
                  <Fragment key={b.id}>
                    {x && <li className="explainer"><a href={`#learn/${c.name}/explain-${x.id}`}><span className="parent-contents-n"><PlayMark /></span>{x.title}</a></li>}
                    <li className={b.logic ? 'logic' : undefined}>
                      {link(levelId(c, b.id), <><span className="parent-contents-n">{b.stretch ? '★' : i + 1}</span>{b.title}{b.logic && <BulbIcon size={16} className="parent-contents-bulb" label="logic puzzle" />}</>)}
                    </li>
                  </Fragment>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}

const levelId = (c: Concept, block: string) => `level-${c.name}-${block}`;

/*
 * "All exercises" by day: for each session, its topics, then its review and levels in order, each with fresh example
 * tasks, their points and answers (as in the topics' view), and its explainers as links. "Try it" opens the thing inside
 * the day.
 */
const parentReviews = new Map<string, ExerciseBlock>();

function AllDays({ mods }: { mods: Record<string, ConceptModule> }) {
  const conceptOf = (name: string) => concepts.find((c) => c.name === name)!;
  if (!concepts.filter((c) => c.load).every((c) => mods[c.name])) return <p className="parent-muted">Loading…</p>;
  return (
    <section id="parent-exercises" aria-labelledby="ex-title">
      <h2 id="ex-title" className="parent-section-title">All exercises, day by day</h2>
      {ALL_DAYS.map((d) => {
        // made once and kept, so its example tasks don't change every time the page redraws
        let review = parentReviews.get(dayId(d)) ?? null;
        if (!review && d.review.length) { review = reviewBlock(d, d.review.map((r) => mods[r.concept].blocks.find((b) => b.id === r.id) as ExerciseBlock)); parentReviews.set(dayId(d), review); }
        let n = 0;
        return (
          <section key={dayId(d)} id={`day-${dayId(d)}`} className="parent-topic parent-dayblock" style={{ '--topic': '#8B5CF6' } as React.CSSProperties}>
            <h3 className="parent-dayhead"><Alien seed={d.seed} size={48} title={d.name} /> {dayLabel(d)}: {d.name} <span className="parent-points">{d.points} points</span></h3>
            <p className="parent-blurb">{dayTopics(d, (c) => conceptOf(c).title).join(' · ')}. <a href={dayHref(d)}>Open the day</a></p>
            {dayItems(d).map((it) => {
              if (it.kind === 'explainer') {
                const title = it.id === 'intro' ? `${conceptOf(it.concept).title}: first explainer` : mods[it.concept].explainers?.find((x) => x.id === it.id)?.title;
                return <p key={`x-${it.concept}-${it.id}`} className="parent-explainers"><span className="parent-contents-play" aria-label="explainer" /> <a href={dayHref(d, it)}>{title}</a> ({it.points} points)</p>;
              }
              if (it.kind === 'review' && review) return <LevelReview key="review" concept={SESSIONS_CONCEPT} block={review} index={0} mark="↺" href={dayHref(d, it)} />;
              const c = conceptOf(it.concept);
              const block = mods[it.concept].blocks.find((b) => b.id === it.id) as ExerciseBlock;
              return <LevelReview key={`${it.concept}-${it.id}`} concept={c} block={block} index={n++} mark={block.stretch ? '★' : undefined} href={dayHref(d, it)} />;
            })}
          </section>
        );
      })}
    </section>
  );
}


/*
 * Every session (learning day) laid out for grown-ups, so they can go through any day and prepare: its alien and
 * points, its topics, its review (which earlier levels come back), every explainer and level in order with its points
 * (each opens that thing in the day), and what the day teaches. Every day is open in the parent's mode.
 */
function ParentDays({ mods }: { mods: Record<string, ConceptModule> }) {
  const conceptOf = (name: string) => concepts.find((c) => c.name === name);
  const levelTitle = (c: string, id: string) => conceptOf(c)?.blocks.find((b) => b.id === id)?.title ?? id;
  const itemTitle = (it: DayItem) => {
    if (it.kind === 'review') return 'Review';
    if (it.kind === 'level') return levelTitle(it.concept, it.id);
    return it.id === 'intro' ? `${conceptOf(it.concept)?.title}: first explainer` : mods[it.concept]?.explainers?.find((x) => x.id === it.id)?.title ?? 'Explainer';
  };
  return (
    <section id="parent-days" className="parent-card" aria-labelledby="days-title">
      <h2 id="days-title">Days</h2>
      <p className="parent-muted">The hedgehog’s own days come first: a set of {PLAYER_SESSION_BUDGET}-point days only the hedgehog sees, before the shared days. Each shared day (session) is about {SESSION_BUDGET} points of work. From the second day on it starts with a review of two levels from earlier days, then its explainers (▶) and levels in order. Open any day, or any part of it, to try it.</p>
      <ol className="parent-days">
        {ALL_DAYS.map((s) => {
          let n = 0;
          return (
            <li key={dayId(s)} className="parent-day">
              <header>
                <Alien seed={s.seed} size={64} title={s.name} />
                <div>
                  <h3><a href={dayHref(s)}>{dayLabel(s)}: {s.name}</a> <span className="parent-points">{s.points} points</span></h3>
                  <p className="parent-day-topics">{dayTopics(s, (c) => conceptOf(c)?.title ?? c).join(' · ')}</p>
                </div>
              </header>
              <ol className="parent-day-items">
                {dayItems(s).map((it) => {
                  const c = it.kind === 'review' ? null : conceptOf(it.concept);
                  const logic = it.kind === 'level' && !!c?.blocks.find((b) => b.id === it.id)?.logic;
                  const mark = it.kind === 'explainer' ? <span className="parent-contents-play" aria-label="explainer" /> : it.kind === 'review' ? '↺' : it.id === 'stretch' ? '★' : ++n;
                  return (
                    <li key={`${it.kind}-${it.concept}-${it.id}`} className={it.kind} style={c ? { '--topic': c.colour } as React.CSSProperties : undefined}>
                      <span className="parent-day-mark">{mark}</span>
                      <a href={dayHref(s, it)}>{itemTitle(it)}</a>
                      {logic && <BulbIcon size={15} className="parent-contents-bulb" label="logic puzzle" />}
                      {it.kind === 'review' && <span className="parent-day-from">{s.review.map((r) => levelTitle(r.concept, r.id)).join(' + ')}</span>}
                      <span className="parent-day-pts">{it.points}</span>
                    </li>
                  );
                })}
              </ol>
              <p className="parent-day-learnt"><b>Learnt:</b> {s.learnt.join('; ')}.</p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}


/** Whether the app works offline on this device, and how many voice recordings are saved for it. */
/*
 * The characters the app uses, for grown-ups: a number character builder (the same as the children's drawer: type a
 * number, see its character) with a link to the full reference sheet; Chomp, the comparison character, with its three
 * signs; and the logic-sign characters planned for the logic chapters (docs/logic-stories.md §6).
 */
function Characters() {
  const [n, setN] = useState(23);
  return (
    <div className="parent-chars">
      <div className="parent-chars-builder">
        <h3>Number characters</h3>
        <p>Type a number from 1 to 100 to see its character. <a href="#reference">All of them</a>: how every number is drawn, and where the designs come from.</p>
        <div className="parent-chars-make">
          <Stepper value={n} onChange={setN} min={1} max={100} label="Number" />
          <div className="parent-chars-pic"><NumberCharacterView character={character(n)} unit={16} /></div>
        </div>
      </div>
      <div>
        <h3>Sign characters</h3>
        <p>Each one’s pose is its sign. Chomp is in the Number line explainer; the logic characters are for the planned logic chapters and not in any task yet.</p>
        <ul className="parent-chars-signs">
          <li className="chomp">
            <span className="parent-chars-chomp">
              {(['<', '=', '>'] as const).map((s) => <Chomper key={s} sign={s} size={64} />)}
            </span>
            <span><b>Chomp</b> <span className="parent-chars-sign">&lt; = &gt;</span><br />Its mouth opens towards the greater number, and shuts flat when both are the same.</span>
          </li>
          {LOGIC_CHARACTERS.map((c) => (
            <li key={c.sign}>
              <LogicCharacter sign={c.sign} size={84} />
              <span><b>{c.name}</b> <span className="parent-chars-sign">{c.sign}</span> <i>{c.word}</i><br />{c.line}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function OfflineLine() {
  const s = useOfflineStatus();
  if (s.state === 'off') return <><b>Offline use</b>: set up in the published app (not while developing, or not in this browser).</>;
  if (s.state === 'ready') return <><b>Offline use</b>: ready. The app and all {s.total} voice recordings are saved on this device, so it works without internet.</>;
  return <><b>Offline use</b>: saving the voice recordings for offline use, {s.saved} of {s.total}. Keep the app open on Wi-Fi until it's done.</>;
}

/** The mark of an explainer in the chapter list: a small play button in the topic's colour. */
const PlayMark = () => <span className="parent-contents-play" role="img" aria-label="explainer" />;

/*
 * Every chapter planned in docs/curriculum.md (src/concepts/plan.ts), stage by stage, so a grown-up can see how much of
 * the curriculum is built and how much is still to come. A built chapter is a link to its entry in the contents list
 * below (its skills and levels), in the topic's colour; a planned one is greyed out and can't be opened. Mixed chapters (the spiral) have a dashed edge.
 */
function ChapterMap({ topics, go }: { topics: Concept[]; go: (id: string) => (e: React.MouseEvent) => void }) {
  const built = (name?: string) => (name ? topics.find((t) => t.name === name) : undefined);
  const all = PLAN.flatMap((s) => s.chapters);
  const done = all.filter((c) => built(c.concept)).length;
  return (
    <div className="parent-plan">
      <p className="parent-plan-sum">
        <b>{done} of {all.length} chapters built</b>
        <span className="parent-plan-bar" aria-hidden="true"><i style={{ width: `${(100 * done) / all.length}%` }} /></span>
      </p>
      {PLAN.map((stage) => {
        const n = stage.chapters.filter((c) => built(c.concept)).length;
        return (
          <section key={stage.id} className="parent-plan-stage" aria-label={stage.title}>
            <h3>{stage.title} <span>{n} of {stage.chapters.length}</span></h3>
            <ol>
              {stage.chapters.map((c) => {
                const t = built(c.concept);
                const inner = <><span className="parent-plan-id">{c.id.split('.')[1]}</span><span className="parent-plan-title">{c.title}</span></>;
                return (
                  <li key={c.id} className={`${t ? 'built' : 'planned'}${c.mixed ? ' mixed' : ''}`} style={t ? { '--topic': t.colour } as React.CSSProperties : undefined}>
                    {t
                      ? <a href="#parent" onClick={go(`contents-${t.name}`)} title={`${c.id} ${c.title}`}>{inner}</a>
                      : <span aria-disabled="true" title={`${c.id} ${c.title}: planned, not built yet`}>{inner}</span>}
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </div>
  );
}

/** A child's levels complete per topic and badges earned, and "start over" with a confirmation. */
function ChildProgress({ user, topics }: { user: User; topics: Concept[] }) {
  const { resetUser } = useProgress();
  const [version, setVersion] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const p = useMemo(() => loadProgress(user.id), [user.id, version]);
  const badges = AWARDS.filter((a) => p.awards[a.id]).length;
  // the progress file: download after a day's practice, upload to bring it back (src/progress/transfer.ts)
  const fileInput = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const upload = async (f: File | undefined) => {
    if (!f) return;
    try {
      const r = importProgress(user, await f.text());
      setVersion((v) => v + 1);
      setNote({ ok: true, text: `Loaded ${r.levels} levels from the file${r.player && r.player !== user.name ? ` (saved for ${r.player})` : ''}: ${r.newlyComplete} newly complete on this device.${r.unmatched.length ? ` Not found in this version: ${r.unmatched.join(', ')}.` : ''}` });
    } catch (e) {
      setNote({ ok: false, text: (e as Error).message });
    }
    if (fileInput.current) fileInput.current.value = '';
  };
  return (
    <div className="parent-kid">
      <span className="parent-kid-icon" style={{ background: user.colour }}><UserIcon id={user.id} size={40} /></span>
      <div>
        <b>{user.name}</b>
        <ul>
          {topics.map((c) => { const t = topicProgress(c, p); return <li key={c.name}>{c.title}: {t.done} of {t.total} levels complete</li>; })}
          <li>{badges} {badges === 1 ? 'badge' : 'badges'} and medals</li>
        </ul>
        <div className="parent-transfer">
          <button className="kbtn ghost small" onClick={() => downloadProgress(user)} title="Save this progress to a file on this computer">Download progress</button>
          <button className="kbtn ghost small" onClick={() => fileInput.current?.click()} title="Load a progress file: it's added to what's already here, nothing is taken away">Upload progress</button>
          <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => upload(e.target.files?.[0])} />
        </div>
        {note && <p className={`parent-transfer-note${note.ok ? '' : ' error'}`} role="status">{note.text}</p>}
        {confirming ? (
          <p className="parent-confirm">
            Delete all of {user.name}’s progress and badges on this device?{' '}
            <button className="kbtn danger small" onClick={() => { resetUser(user.id); setConfirming(false); setVersion((v) => v + 1); }}>Yes, start over</button>{' '}
            <button className="kbtn ghost small" onClick={() => setConfirming(false)}>Cancel</button>
          </p>
        ) : (
          <button className="klink" onClick={() => setConfirming(true)}>Start {user.name}’s progress over…</button>
        )}
      </div>
    </div>
  );
}

/** One level: its goal, and one fresh example of each of its tasks (made in order, so paired tasks match). */
function LevelReview({ concept, block, index, href, mark }: { concept: Concept; block: ExerciseBlock; index: number; href?: string; mark?: string }) {
  const [seed, setSeed] = useState(0);
  // Made like a round (src/practice/round.ts): in order, so paired tasks match, and no two tasks in a row on the same numbers.
  const tasks = useMemo(() => makeTasks(block, Array.from({ length: ROUND_SIZE }, (_, i) => i), new Set(), null).map((t) => t.q), [block, seed]);
  return (
    <article id={levelId(concept, block.id)} className="parent-level">
      <header>
        <span className={`parent-level-num${block.stretch ? ' stretch' : ''}`}>{mark ?? (block.stretch ? '★' : index + 1)}</span>
        <div>
          <h4>{block.title} <span className="parent-points" title="Duration points: how much work the level's five tasks are">{block.points.reduce((a, b) => a + b, 0)} points</span></h4>
          <p>{block.goal}</p>
        </div>
        <div className="parent-level-actions">
          <button className="kbtn ghost small" onClick={() => setSeed((n) => n + 1)}>New examples</button>
          <a className="kbtn ghost small" href={href ?? `#learn/${concept.name}/${block.id}`}>Try it</a>
        </div>
      </header>
      <ol className="parent-tasks">
        {tasks.map((q, i) => (
          <li key={`${seed}-${i}`}>
            <Safe><TaskCard q={q} slot={i} points={block.points[i]} /></Safe>
          </li>
        ))}
      </ol>
    </article>
  );
}

function TaskCard({ q, slot, points }: { q: Question; slot: number; points: number }) {
  return (
    <div className="parent-task">
      <div className="parent-task-top">
        <span className="parent-task-n">Task {slot + 1} · {points} {points === 1 ? 'point' : 'points'}</span>
        {q.prompt && <span className="parent-task-prompt">{q.prompt}</span>}
      </div>
      {q.visual && <div className="parent-pic">{q.visual}</div>}
      <p className="parent-say">
        <button className="kround small" onClick={() => speak(q.speech ?? q.say, true)} title="Listen"><SpeakerIcon size={20} label="Listen" /></button>
        <span>“{q.say}”</span>
      </p>
      <div className="parent-answer"><b>Answer:</b> <AnswerView q={q} /></div>
      <p className="parent-explain">
        <button className="kround small" onClick={() => speak(q.explanation, true)} title="Listen"><SpeakerIcon size={20} label="Listen" /></button>
        <span><b>Show me:</b> {q.explanation}</span>
      </p>
    </div>
  );
}

/** The right answer: the number, the right option, or a concept's own control showing its solution. */
function AnswerView({ q }: { q: Question }) {
  const a = q.answer;
  if (a.kind === 'number') return <span className="parent-num">{a.value}{a.tolerance ? ` (anything from ${a.value - a.tolerance} to ${a.value + a.tolerance} counts)` : ''}</span>;
  if (a.kind === 'choice') {
    return (
      <span className="parent-choices">
        {a.options.map((o, i) => <span key={i} className={i === a.correct ? 'right' : ''}>{o}{i === a.correct ? ' ✓' : ''}</span>)}
      </span>
    );
  }
  const Input = a.Input;
  return (
    <div className="parent-pic parent-solution">
      <Input value={a.solution} onChange={() => {}} disabled onSubmit={() => {}} verdict="right" />
    </div>
  );
}

/** Keeps one task that fails to draw from taking the whole overview with it. */
class Safe extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <p className="parent-muted">This task couldn’t be shown here.</p> : this.props.children; }
}
