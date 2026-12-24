import { useState } from 'react';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { DemoPage } from './DemoPage';
import { HostActions } from './HostActions';
import { HostIcon } from './HostIcon';
import { HostStatus } from './HostStatus';

// Option D: each host's memory as a lane, with a block for each of its sessions, as wide as
// its share of it, the rest of the system, and the room left, where the next session starts.
export function RoomDemo() {
  const demo = DemoHosts.useDemoHosts();
  const [query, setQuery] = useState('');
  const shown = demo.all().filter((host) => HostWords.matches(host, query));

  // What of a host's memory its sessions don't use, though it's in use.
  function restOf(host: DemoHost) {
    return host.memory.used - host.sessions.reduce((sum, session) => sum + session.memory, 0);
  }

  return (
    <DemoPage
      demo={demo}
      hint="Each lane is all of a host's memory. Click a block to open its session, or the free room to start one there."
      query={query}
      onQueryChange={setQuery}
    >
      <div className="centre-column flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6 [scrollbar-width:thin]">
        {shown.map((host) => (
          <section key={host.id} className="flex flex-col gap-1.5">
            <header className="flex h-6 items-center gap-2">
              <HostIcon kind={host.kind} />
              <h5 className="shrink-0 text-control font-medium text-foreground">{host.name}</h5>
              <HostStatus host={host} onFix={(each) => demo.fix(each)} />
              {HostWords.measured(host) && (
                <span className="ml-auto shrink-0 text-small @max-md:invisible @max-md:w-0 text-muted-foreground tabular-nums">
                  {host.cpu}% CPU · {host.memory.total} GB memory
                </span>
              )}
              <span className={HostWords.measured(host) ? '' : 'ml-auto'}>
                <HostActions host={host} demo={demo} />
              </span>
            </header>
            {HostWords.measured(host) ? (
              <div className="flex h-11 gap-0.5 overflow-hidden rounded-lg bg-meter-track">
                {host.sessions
                  .filter((session) => session.memory > 0)
                  .map((session) => (
                    <button
                      key={session.id}
                      type="button"
                      title={`${session.name} · ${HostWords.STATES[session.state]} · ${HostWords.gigabytes(session.memory)}`}
                      onClick={() => demo.say(`Opens the session “${session.name}”.`)}
                      style={{ flexGrow: session.memory }}
                      className="flex min-w-8 basis-0 cursor-pointer items-center gap-1 overflow-hidden border border-border bg-card px-1 text-left text-small text-foreground outline-none hover:bg-secondary focus-visible:bg-secondary"
                    >
                      <StatusIndicator state={session.state} />
                      <span className="truncate">{session.name}</span>
                    </button>
                  ))}
                <div
                  style={{ flexGrow: restOf(host) }}
                  title={`The rest of the system uses ${HostWords.gigabytes(restOf(host))}`}
                  className="flex min-w-0 basis-0 items-center overflow-hidden bg-interactive-active px-2 text-small text-muted-foreground"
                >
                  <span className="truncate">Rest of the system</span>
                </div>
                <button
                  type="button"
                  title={`Start a session on ${host.name}`}
                  onClick={() => demo.say(`Starts a session on ${host.name}.`)}
                  style={{ flexGrow: host.memory.total - host.memory.used }}
                  className="flex min-w-8 basis-0 cursor-pointer items-center overflow-hidden px-2 text-left text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
                >
                  <span className="truncate">{HostWords.gigabytes(host.memory.total - host.memory.used)} free</span>
                </button>
              </div>
            ) : (
              <div className="flex h-11 items-center rounded-lg border border-dashed border-border px-3 text-small text-muted-foreground">
                Nothing to show until it connects.
              </div>
            )}
          </section>
        ))}
      </div>
    </DemoPage>
  );
}
