import { useEffect, useState } from 'react';
import { concepts } from './concepts/registry';
import { explorations } from './explorations/registry';

/**
 * Addresses live in the hash, so the site works from any folder and on GitHub Pages:
 *   #learn          the Concepts page
 *   #learn/NAME     one concept
 *   #explore/NAME   one exploration (#explore alone opens the last one visited)
 * Addresses from the single-file version, such as #falling-ball, open their exploration.
 * Anything else opens the Concepts page.
 */
export type Route = { section: 'learn'; page: string | null } | { section: 'explore'; page: string };

let lastExploration = explorations[0].name;

function resolve(hash: string): Route {
  const [section, name] = hash.split('/');
  if (section === 'learn') {
    const live = concepts.some((c) => c.name === name && c.page);
    return { section: 'learn', page: live ? name : null };
  }
  if (section === 'explore') {
    const known = explorations.some((e) => e.name === name);
    return { section: 'explore', page: known ? name : lastExploration };
  }
  if (explorations.some((e) => e.name === section)) return { section: 'explore', page: section };
  return { section: 'learn', page: null };
}

export const toHash = (r: Route) => '#' + (r.page ? `${r.section}/${r.page}` : r.section);

/** Where the Explorations switch goes: back to the exploration last visited. */
export const explorationsHref = () => `#explore/${lastExploration}`;

function readRoute(): Route {
  const want = decodeURIComponent(location.hash.slice(1));
  const route = resolve(want);
  const hash = toHash(route);
  if ('#' + want !== hash) history.replaceState(null, '', hash);
  if (route.section === 'explore') lastExploration = route.page;
  return route;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onChange = () => setRoute(readRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
