import { useSyncExternalStore } from 'react';
import { RAINBOW } from '../characters/palette';
import { concepts } from '../concepts/registry';
import { AWARDS } from '../awards/awards';
import { useProgress } from '../progress/ProgressContext';
import { explorationsHref, type Route } from '../router';
import UserIcon from '../users/UserIcon';
import { USERS } from '../users/users';
import { findDay } from '../sessions/sessions';
import { ExploreIcon, HomeIcon, LearnIcon, ListIcon, SoundOffIcon, SpeakerIcon, TrophyIcon } from './icons';
import { onSoundChange, setSoundOn, sfx, soundOn } from './sound';

/** The top bar of the Concepts area: big, colourful, and nearly wordless. Explorations keep their own top bar. */
export default function KidTopBar({ route }: { route: Route }) {
  const { progress, user, setUser, isParent } = useProgress();
  const sound = useSyncExternalStore(onSoundChange, soundOn);
  const concept = route.section === 'learn' && route.page ? concepts.find((c) => c.name === route.page) : null;

  return (
    <header className="ktop">
      <a className="klogo" href="#learn" aria-label="KitPeak: home">
        <span className="klogo-blocks" aria-hidden="true"><i /><i /><i /></span>
        <span className="klogo-word" aria-hidden="true">
          Kit
          {'Peak'.split('').map((ch, i) => <b key={i} style={{ color: RAINBOW[(i * 2) % 7] }}>{ch}</b>)}
        </span>
      </a>

      <nav className="ksections" aria-label="Sections">
        <a href="#learn" aria-current={route.section !== 'explore' ? 'page' : undefined} title="Concepts">
          <LearnIcon /><span>Concepts</span>
        </a>
        <a href={explorationsHref()} title="Explorations">
          <ExploreIcon /><span>Explorations</span>
        </a>
      </nav>

      {route.section === 'day' && (
        <a className="khome" href={route.block ? `#day/${route.page}` : '#learn'} title="Back">
          <HomeIcon size={30} label="Back" />
          <span>{(() => { const d = findDay(route.page); return d ? `Day ${d.n} · ${d.name}` : ''; /* the day's own alien name tells a player's days apart */ })()}</span>
        </a>
      )}

      {concept && (
        <a className="khome" href={route.section === 'learn' && route.block ? `#learn/${concept.name}` : '#learn'} title="Back">
          <HomeIcon size={30} label="Back" />
          <span>{concept.title}</span>
        </a>
      )}

      <div className="kright">
        <button
          className="kround sound"
          onClick={() => { setSoundOn(!sound); if (!sound) sfx('tap'); }}
          aria-pressed={sound}
          title={sound ? 'Sound on' : 'Sound off'}
        >
          {sound ? <SpeakerIcon size={26} label="Sound on" /> : <SoundOffIcon size={26} label="Sound off" />}
        </button>
        {isParent ? (
          // The parent's mode has the overview (every exercise, and the grown-up links) where children have their awards.
          <a className="kpoints parent" href="#parent" aria-current={route.section === 'parent' ? 'page' : undefined} title="Parent overview">
            <ListIcon size={28} />
            <b>Overview</b>
          </a>
        ) : (
          <a className="kpoints" href="#awards" aria-current={route.section === 'awards' ? 'page' : undefined} title={`${user.name}’s awards`}>
            <TrophyIcon size={28} />
            <b>{AWARDS.filter((a) => progress.awards[a.id]).length}</b>
            <span className="sr-only">badges: open awards</span>
          </a>
        )}
        <div className="kusers" role="group" aria-label="Who is playing?">
          {USERS.map((u) => (
            <button
              key={u.id}
              className="kuser"
              style={{ '--user': u.colour } as React.CSSProperties}
              aria-pressed={u.id === user.id}
              title={u.name}
              onClick={() => {
                sfx('tap');
                setUser(u.id);
                // The bird goes straight to the overview; a child leaving it goes to the Concepts page.
                if (u.parent) location.hash = '#parent';
                else if (route.section === 'parent' || route.section === 'reference') location.hash = '#learn';
              }}
            >
              <UserIcon id={u.id} size={34} />
              <span className="sr-only">{u.name}</span>
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
