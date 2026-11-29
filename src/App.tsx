import { Suspense, useEffect, useRef } from 'react';
import ConceptsHome from './components/ConceptsHome';
import TopBar from './components/TopBar';
import { concepts } from './concepts/registry';
import ExplorationHost from './explorations/ExplorationHost';
import { explorations } from './explorations/registry';
import { toHash, useRoute } from './router';

const SITE = 'Moving Maths';

export default function App() {
  const route = useRoute();
  const mainRef = useRef<HTMLElement>(null);
  const concept = route.section === 'learn' && route.page ? concepts.find((c) => c.name === route.page) : undefined;
  const ConceptPage = concept?.page;
  const address = toHash(route);
  const title =
    route.section === 'explore' ? explorations.find((e) => e.name === route.page)?.title : (concept?.title ?? 'Concepts');

  useEffect(() => {
    document.title = `${title} | ${SITE}`;
    // A new page starts at the top. (The main area scrolls on wide screens, the window on narrow ones.)
    if (mainRef.current) mainRef.current.scrollTop = 0;
    window.scrollTo(0, 0);
  }, [address, title]);

  return (
    <>
      <TopBar route={route} />
      <main className="demos" ref={mainRef}>
        {route.section === 'learn' && !ConceptPage && <ConceptsHome />}
        {concept && ConceptPage && (
          <section className="concept" aria-label={concept.title}>
            <Suspense fallback={<p className="loading">Loading…</p>}>
              <ConceptPage />
            </Suspense>
          </section>
        )}
        <ExplorationHost active={route.section === 'explore' ? route.page : null} />
      </main>
    </>
  );
}
