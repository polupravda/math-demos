import { useProgress } from '../progress/ProgressContext';
import UserIcon from './UserIcon';
import { USERS } from './users';

/** The two player buttons in the top bar. The pressed one is the player whose progress is shown and saved. */
export default function UserSwitch() {
  const { user, setUser, progress } = useProgress();
  return (
    <div className="users" role="group" aria-label="Who is playing?">
      {USERS.map((u) => {
        const on = u.id === user.id;
        return (
          <button
            key={u.id}
            className="user-btn"
            style={{ '--user': u.colour } as React.CSSProperties}
            aria-pressed={on}
            title={on ? `${u.name} is playing: ${progress.points} points` : `Play as ${u.name}`}
            onClick={() => setUser(u.id)}
          >
            <UserIcon id={u.id} size={22} variant="line" />
            <span className="sr-only">{u.name}</span>
            {on && <span className="user-points" aria-hidden="true">{progress.points}</span>}
          </button>
        );
      })}
    </div>
  );
}
