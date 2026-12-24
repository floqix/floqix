import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import type { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';
import type { DemoSession } from '../lib/interfaces/DemoSession';

// A session on a host, as a row that opens it: the indicator it has in the sidebar, its name,
// its project, and what the indicator means. While its host is offline (stale), it's as the
// app last had it, in grey.
interface SessionLineProps {
  session: DemoSession;
  demo: DemoHosts;
  stale: boolean;
}

export function SessionLine({ session, demo, stale }: SessionLineProps) {
  function handleOpen() {
    demo.say(`Opens the session “${session.name}”.`);
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      className={`flex h-8 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-left text-control outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover ${stale ? 'text-muted-foreground' : 'text-foreground'}`}
    >
      <StatusIndicator state={session.state} />
      <span className="min-w-0 truncate">{session.name}</span>
      <span className="shrink-0 text-small text-passive">{session.project}</span>
      <span className="ml-auto shrink-0 text-small text-muted-foreground">{stale ? 'Last known' : HostWords.STATES[session.state]}</span>
    </button>
  );
}
