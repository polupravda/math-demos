import { useEffect, useState } from 'react';
import { concepts } from './concepts/registry';
import { explorations } from './explorations/registry';
import { findDay } from './sessions/sessions';

/**
 * Addresses live in the hash, so the site works from any folder and on GitHub Pages:
 *   #learn          the Concepts page
 *   #learn/NAME     one concept: its playground and its blocks of exercises
 *   #learn/NAME/ID  one block's exercises
 *   #learn/NAME/explain-ID  one of the concept's later explainers (the concept checks the id once it has loaded)
 *   #day/N          one session (learning day): its review, explainers and levels (src/sessions/); a player's own
 *                   days are #day/PLAYER-N (#day/hedgehog-2)
 *   #day/N/ITEM     one thing in it: `review`, `l~CONCEPT~LEVEL` or `x~CONCEPT~EXPLAINER`
 *   #explore/NAME   one exploration (#explore alone opens the last one visited)
 *   #reference      the reference sheet of number characters
 *   #awards         the current player's awards
 *   #parent         the parent overview: every exercise for review, and the grown-up links (the bird's mode)
 * Addresses from the single-file version, such as #falling-ball, open their exploration.
 * Anything else opens the Concepts page.
 */
export type Route =
  | { section: 'learn'; page: string | null; block?: string }
  | { section: 'day'; page: string; block?: string }
  | { section: 'explore'; page: string }
  | { section: 'reference' | 'awards' | 'parent'; page: null };

let lastExploration = explorations[0].name;

function resolve(hash: string): Route {
  const [section, name, block] = hash.split('/');
  if (section === 'learn') {
    const concept = concepts.find((c) => c.name === name && c.load);
    if (!concept) return { section: 'learn', page: null };
    return concept.blocks.some((b) => b.id === block) || /^explain-[a-z0-9-]+$/.test(block ?? '') ? { section: 'learn', page: name, block } : { section: 'learn', page: name };
  }
  if (section === 'day') {
    if (!name || !findDay(name)) return { section: 'learn', page: null };
    return block && /^(review|[lx]~[a-z0-9-]+~[a-z0-9-]+)$/.test(block) ? { section: 'day', page: name, block } : { section: 'day', page: name };
  }
  if (section === 'explore') {
    const known = explorations.some((e) => e.name === name);
    return { section: 'explore', page: known ? name : lastExploration };
  }
  if (section === 'reference' || section === 'awards' || section === 'parent') return { section, page: null };
  if (explorations.some((e) => e.name === section)) return { section: 'explore', page: section };
  return { section: 'learn', page: null };
}

export const toHash = (r: Route) =>
  '#' + (r.page ? `${r.section}/${r.page}${(r.section === 'learn' || r.section === 'day') && r.block ? `/${r.block}` : ''}` : r.section);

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
