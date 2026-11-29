import { useEffect, useRef } from 'react';
import { concepts } from '../concepts/registry';
import { explorations } from '../explorations/registry';
import { explorationsHref, type Route } from '../router';

export default function TopBar({ route }: { route: Route }) {
  const menuRef = useRef<HTMLElement>(null);
  const concept = route.section === 'learn' && route.page ? concepts.find((c) => c.name === route.page) : null;

  // Keep the current exploration's tab in view when the menu scrolls sideways.
  useEffect(() => {
    if (route.section !== 'explore') return;
    menuRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [route]);

  const current = (on: boolean) => (on ? { 'aria-current': 'page' as const } : {});

  return (
    <header className="topbar">
      <a className="brand" href="#learn">
        Moving <em>Maths</em>
      </a>
      <nav className="sections" aria-label="Sections">
        <a href="#learn" {...current(route.section === 'learn')}>Concepts</a>
        <a href={explorationsHref()} {...current(route.section === 'explore')}>Explorations</a>
      </nav>
      {route.section === 'explore' && (
        <nav className="menu" ref={menuRef} aria-label="Explorations">
          {explorations.map((e) => (
            <a key={e.name} href={`#explore/${e.name}`} {...current(e.name === route.page)}>
              {e.title}
            </a>
          ))}
        </nav>
      )}
      {concept && (
        <div className="crumb">
          <a href="#learn">All concepts</a>
          <span aria-hidden="true">/</span>
          <b>{concept.title}</b>
        </div>
      )}
    </header>
  );
}
