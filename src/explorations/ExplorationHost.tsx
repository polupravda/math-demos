import { useEffect, useRef, useState } from 'react';
import { loadExploration } from './registry';
import './explorations.css';

/**
 * Runs the plain-JavaScript explorations inside the React app.
 *
 * An exploration is loaded and mounted the first time it is opened, then kept in the page, hidden,
 * so it keeps its state when you come back. Each demo pauses itself while its section is hidden.
 * The demos never unmount, so this component must stay rendered: hide it, don't remove it.
 */
const mounted = new Set<string>(); // outside the component, so StrictMode's double effects don't mount twice

export default function ExplorationHost({ active }: { active: string | null }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    activeRef.current = active;
    const host = hostRef.current!;
    for (const el of host.children) (el as HTMLElement).hidden = el.id !== `d-${active}`;
    if (!active || mounted.has(active)) return;

    mounted.add(active);
    setFailed(null);
    loadExploration(active)
      .then(({ html, mount }) => {
        host.insertAdjacentHTML('beforeend', html);
        const section = host.lastElementChild as HTMLElement;
        section.hidden = section.id !== `d-${activeRef.current}`;
        mount();
      })
      .catch((err) => {
        mounted.delete(active);
        console.error(err);
        setFailed(active);
      });
  }, [active]);

  return (
    <>
      {/* React renders no children here; the demos' sections are added by hand. */}
      <div className="explorations" ref={hostRef} hidden={active === null} />
      {failed && failed === active && (
        <p className="load-error">This exploration didn’t load. Check your connection and reload the page.</p>
      )}
    </>
  );
}
