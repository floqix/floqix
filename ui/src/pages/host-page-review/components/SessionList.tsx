import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { Tab } from '@/lib/bridge';
import { SessionStates } from '@/lib/sessionStates';
import { SessionWords } from '@/lib/sessionWords';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// The sessions on a host (host), as its panel lists them now (see HostPanel): each with its
// indicator, its name, its project and what Claude is doing in it. A click opens one (onOpen).
interface SessionListProps {
  host: DemoHost;
  onOpen: (title: string) => void;
}

export function SessionList({ host, onOpen }: SessionListProps) {
  if (host.sessions.length === 0) return <p className="px-2 text-control text-muted-foreground">None yet.</p>;
  return (
    <ul className="flex flex-col">
      {host.sessions.map((session) => (
        <li key={session.id}>
          <SessionRow session={session} project={host.projects.find((project) => project.id === session.projectId)?.name} onOpen={() => onOpen(session.title)} />
        </li>
      ))}
    </ul>
  );
}

// One of them (session, in project), as a button that opens it (onOpen).
interface SessionRowProps {
  session: Tab;
  project: string | undefined;
  onOpen: () => void;
}

function SessionRow({ session, project, onOpen }: SessionRowProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex h-8 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-2 text-left text-control text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <StatusIndicator state={SessionStates.of(session)} />
      <span className="min-w-0 truncate">{session.title}</span>
      {project && <span className="max-w-24 shrink-0 truncate text-small text-passive @max-2xs:hidden">{project}</span>}
      <span className="ml-auto shrink-0 text-small text-muted-foreground">{SessionWords.of(session)}</span>
    </button>
  );
}
