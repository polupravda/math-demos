import { Component, Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AWARDS, topicProgress } from '../awards/awards';
import { concepts, type Concept } from '../concepts/registry';
import { PLAN } from '../concepts/plan';
import { useOfflineStatus } from '../offline';
import { ArrowIcon, BulbIcon, SpeakerIcon } from '../kid/icons';
import { speak } from '../kid/sound';
import type { ConceptModule, ExerciseBlock, Question } from '../practice/types';
import { makeTasks } from '../practice/round';
import { ROUND_SIZE } from '../progress/mastery';
import { useProgress } from '../progress/ProgressContext';
import { loadProgress } from '../progress/storage';
import UserIcon from '../users/UserIcon';
import { CHILDREN, type User } from '../users/users';

/**
 * The parent overview (#parent), shown in the bird's mode. For grown-ups, so it uses plain words:
 * - the grown-up links that used to sit at the bottom of the children's pages (the number characters);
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

  return (
    <section className="parent" aria-labelledby="parent-title">
      <Timeline topics={topics} />
      <div className="parent-in">
        <header className="parent-head">
          <span className="parent-avatar"><UserIcon id="parent" size={64} /></span>
          <div>
            <h1 id="parent-title">Parent overview</h1>
            <p>Every exercise in the app, for review, and the settings for grown-ups. In this mode every level is open.</p>
          </div>
        </header>

        <Contents topics={topics} mods={mods} />

        <section id="parent-links" className="parent-card" aria-labelledby="links-title">
          <h2 id="links-title">For grown-ups</h2>
          <ul className="parent-links">
            <li><a href="#reference">The number characters</a>: how every number from 1 to 100 is drawn, and where the designs come from.</li>
            <li><OfflineLine /></li>
          </ul>
        </section>

        <section id="parent-kids" className="parent-card" aria-labelledby="kids-title">
          <h2 id="kids-title">Children’s progress</h2>
          <div className="parent-kids">
            {CHILDREN.map((u) => <ChildProgress key={u.id} user={u} topics={topics} />)}
          </div>
        </section>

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
      </div>
      <ToTop />
    </section>
  );
}

/*
 * The timeline down the left side (wide screens): Start (the top of the page), then one stop per topic section, in the topic's colour, joined by a line.
 * The topic being read is highlighted (it's the last one whose heading has passed the upper third of the window), and
 * the line is coloured up to it. A stop scrolls to its topic. Only the topic sections are on it, not the levels: the
 * contents at the top list those. Wide screens scroll the main area, narrow ones the window, so it watches both.
 */
function Timeline({ topics }: { topics: Concept[] }) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const main = document.querySelector<HTMLElement>('main.demos');
    const check = () => {
      const line = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const c of topics) {
        const el = document.getElementById(`topic-${c.name}`);
        if (el && el.getBoundingClientRect().top <= line) current = c.name;
      }
      setActive(current);
    };
    check();
    main?.addEventListener('scroll', check, { passive: true });
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { main?.removeEventListener('scroll', check); window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [topics]);
  const at = topics.findIndex((c) => c.name === active);
  const toStart = (e: React.MouseEvent) => {
    e.preventDefault();
    document.querySelector<HTMLElement>('main.demos')?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const go = (name: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById(`topic-${name}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  return (
    <nav className="parent-timeline" aria-label="Topics">
      <ol>
        {/* the top of the page (the contents); highlighted until the first topic is reached */}
        <li className={`start${at < 0 ? ' on' : ' past'}`} style={{ '--topic': '#2B2A4C' } as React.CSSProperties}>
          <a href="#parent" onClick={toStart} aria-current={at < 0 ? 'location' : undefined}>
            <span className="parent-timeline-dot" aria-hidden="true" />
            <span className="parent-timeline-label">Start</span>
          </a>
        </li>
        {topics.map((c, i) => (
          <li key={c.name} className={`${i === at ? 'on' : ''}${i < at ? ' past' : ''}`} style={{ '--topic': c.colour } as React.CSSProperties}>
            <a href="#parent" onClick={go(c.name)} aria-current={i === at ? 'location' : undefined}>
              <span className="parent-timeline-dot" aria-hidden="true" />
              <span className="parent-timeline-label">{c.title}</span>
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

/** Whether the app works offline on this device, and how many voice recordings are saved for it. */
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
  return (
    <div className="parent-kid">
      <span className="parent-kid-icon" style={{ background: user.colour }}><UserIcon id={user.id} size={40} /></span>
      <div>
        <b>{user.name}</b>
        <ul>
          {topics.map((c) => { const t = topicProgress(c, p); return <li key={c.name}>{c.title}: {t.done} of {t.total} levels complete</li>; })}
          <li>{badges} {badges === 1 ? 'badge' : 'badges'} and medals</li>
        </ul>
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
function LevelReview({ concept, block, index }: { concept: Concept; block: ExerciseBlock; index: number }) {
  const [seed, setSeed] = useState(0);
  // Made like a round (src/practice/round.ts): in order, so paired tasks match, and no two tasks in a row on the same numbers.
  const tasks = useMemo(() => makeTasks(block, Array.from({ length: ROUND_SIZE }, (_, i) => i), new Set(), null).map((t) => t.q), [block, seed]);
  return (
    <article id={levelId(concept, block.id)} className="parent-level">
      <header>
        <span className={`parent-level-num${block.stretch ? ' stretch' : ''}`}>{block.stretch ? '★' : index + 1}</span>
        <div>
          <h4>{block.title}</h4>
          <p>{block.goal}</p>
        </div>
        <div className="parent-level-actions">
          <button className="kbtn ghost small" onClick={() => setSeed((n) => n + 1)}>New examples</button>
          <a className="kbtn ghost small" href={`#learn/${concept.name}/${block.id}`}>Try it</a>
        </div>
      </header>
      <ol className="parent-tasks">
        {tasks.map((q, i) => (
          <li key={`${seed}-${i}`}>
            <Safe><TaskCard q={q} slot={i} /></Safe>
          </li>
        ))}
      </ol>
    </article>
  );
}

function TaskCard({ q, slot }: { q: Question; slot: number }) {
  return (
    <div className="parent-task">
      <div className="parent-task-top">
        <span className="parent-task-n">Task {slot + 1}</span>
        {q.prompt && <span className="parent-task-prompt">{q.prompt}</span>}
      </div>
      {q.visual && <div className="parent-pic">{q.visual}</div>}
      <p className="parent-say">
        <button className="kround small" onClick={() => speak(q.say, true)} title="Listen"><SpeakerIcon size={20} label="Listen" /></button>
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
