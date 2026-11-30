import { useEffect, useRef } from 'react';
import { concepts } from '../concepts/registry';
import { explorations } from '../explorations/registry';
import { explorationsHref, type Route } from '../router';
import UserSwitch from '../users/UserSwitch';

export default function TopBar({ route }: { route: Route }) {
  const menuRef = useRef<HTMLElement>(null);
  const concept = route.section === 'learn' && route.page ? concepts.find((c) => c.name === route.page) : null;
  const block = concept && route.section === 'learn' && route.block ? concept.blocks.find((b) => b.id === route.block) : null;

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
      {route.section === 'reference' && (
        <div className="crumb">
          <span>Reference</span>
          <span aria-hidden="true">/</span>
          <b>Number characters</b>
        </div>
      )}
      {route.section === 'awards' && (
        <div className="crumb">
          <b>Awards</b>
        </div>
      )}
      {concept && (
        <div className="crumb">
          <a href="#learn">All concepts</a>
          <span aria-hidden="true">/</span>
          {block ? <a href={`#learn/${concept.name}`}>{concept.title}</a> : <b>{concept.title}</b>}
          {block && (
            <>
              <span aria-hidden="true">/</span>
              <b>{block.title}</b>
            </>
          )}
        </div>
      )}
      <div className="top-right">
        <a className="awards-link" href="#awards" title="Awards" {...current(route.section === 'awards')}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
            <path d="M6 3h12v2.2h2.6v2.3c0 2.6-1.9 4.6-4.3 5A5.2 5.2 0 0 1 13.2 15v2.6h3.3V21h-9v-3.4h3.3V15a5.2 5.2 0 0 1-3.1-2.5c-2.4-.4-4.3-2.4-4.3-5V5.2H6zm0 4.3H5.4v.2c0 1 .5 1.9 1.3 2.4A7.6 7.6 0 0 1 6 7.3zm12 0c0 1-.2 1.8-.7 2.6.8-.5 1.3-1.4 1.3-2.4v-.2z" />
          </svg>
          <span className="sr-only">Awards</span>
        </a>
        <UserSwitch />
      </div>
    </header>
  );
}
