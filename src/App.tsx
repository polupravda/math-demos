import { useEffect, useLayoutEffect, useRef } from 'react';
import AwardsPage from './awards/AwardsPage';
import Celebration from './awards/Celebration';
import CharacterReference from './characters/CharacterReference';
import ConceptsHome from './components/ConceptsHome';
import TopBar from './components/TopBar';
import KidTopBar from './kid/KidTopBar';
import VoiceStatus from './kid/VoiceStatus';
import { concepts } from './concepts/registry';
import ExplorationHost from './explorations/ExplorationHost';
import { explorations } from './explorations/registry';
import ConceptView from './practice/ConceptView';
import SessionView from './sessions/SessionView';
import { dayLabel, findDay } from './sessions/sessions';
import ParentPage from './parent/ParentPage';
import { useProgress } from './progress/ProgressContext';
import { toHash, useRoute } from './router';

const SITE = 'KitPeak';

export default function App() {
  const route = useRoute();
  const { isParent } = useProgress();
  const mainRef = useRef<HTMLElement>(null);
  const concept = route.section === 'learn' && route.page ? concepts.find((c) => c.name === route.page) : undefined;
  const block = route.section === 'learn' ? (route.block ?? null) : null;
  const address = toHash(route);
  const title =
    route.section === 'explore'
      ? explorations.find((e) => e.name === route.page)?.title
      : route.section === 'reference'
        ? 'Number characters'
        : route.section === 'awards'
          ? 'Awards'
          : route.section === 'parent'
            ? 'Parent overview'
          : concept
            ? [concept.blocks.find((b) => b.id === block)?.title, concept.title].filter(Boolean).join(' · ')
            : route.section === 'day'
              ? (() => { const d = findDay(route.page); return d ? `${dayLabel(d)}: ${d.name}` : 'Concepts'; })()
              : 'Concepts';

  // The Concepts area (and its awards and reference pages) has its own bright look; Explorations keep theirs.
  const area = route.section === 'explore' ? 'explore' : 'learn';
  useLayoutEffect(() => { document.documentElement.dataset.area = area; }, [area]);

  useEffect(() => {
    document.title = `${title} | ${SITE}`;
    // A new page starts at the top. (The main area scrolls on wide screens, the window on narrow ones.)
    if (mainRef.current) mainRef.current.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [address, title]);

  return (
    <>
      {area === 'explore' ? <TopBar route={route} /> : <KidTopBar route={route} />}
      <main className="demos" ref={mainRef}>
        {route.section === 'learn' && !concept && <ConceptsHome />}
        {concept && (
          <section className="concept" aria-label={concept.title}>
            <ConceptView key={concept.name} concept={concept} block={block} />
          </section>
        )}
        {route.section === 'day' && (
          <section className="concept" aria-label={`Day ${route.page}`}>
            <SessionView key={route.page} id={route.page} item={route.block ?? null} />
          </section>
        )}
        {route.section === 'reference' && <CharacterReference />}
        {route.section === 'awards' && <AwardsPage />}
        {/* The overview is the bird's: anyone else sees the Concepts page. */}
        {route.section === 'parent' && (isParent ? <ParentPage /> : <ConceptsHome />)}
        <ExplorationHost active={route.section === 'explore' ? route.page : null} />
      </main>
      {area === 'learn' && <VoiceStatus />}
      <Celebration />
    </>
  );
}
