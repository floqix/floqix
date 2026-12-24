import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';
import { DemoPage } from './DemoPage';
import { HostActions } from './HostActions';
import { HostIcon } from './HostIcon';
import { HostStatus } from './HostStatus';
import { SessionLine } from './SessionLine';

// Option C: each host a heading over its sessions, as VS Code's Remote Explorer and
// Proxmox's tree put what runs on a machine under it.
export function SessionsDemo() {
  const demo = DemoHosts.useDemoHosts();
  const [query, setQuery] = useState('');
  const [folded, setFolded] = useState<number[]>([]);
  const shown = demo.all().filter((host) => HostWords.matches(host, query));

  function toggle(id: number) {
    setFolded(folded.includes(id) ? folded.filter((each) => each !== id) : [...folded, id]);
  }

  return (
    <DemoPage demo={demo} hint="Click a host to fold its sessions, or a session to open it." query={query} onQueryChange={setQuery}>
      <div className="centre-column flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-6 pb-6 [scrollbar-width:thin]">
        {shown.map((host) => {
          const open = !folded.includes(host.id);
          return (
            <section key={host.id} className="flex flex-col gap-1">
              <header className="flex h-9 items-center gap-2 border-b border-border">
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => toggle(host.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-left outline-none focus-visible:bg-interactive-hover"
                >
                  <CollapseChevron open={open} tone="muted" animated />
                  <HostIcon kind={host.kind} />
                  <span className="shrink-0 text-control font-medium text-foreground">{host.name}</span>
                  <span className="truncate text-small text-muted-foreground">{HostWords.where(host)}</span>
                </button>
                <HostStatus host={host} onFix={(each) => demo.fix(each)} />
                <HostActions host={host} demo={demo} />
              </header>
              {open && (
                <div className="flex flex-col pl-5">
                  {host.sessions.map((session) => (
                    <SessionLine key={session.id} session={session} demo={demo} stale={host.status === 'offline'} />
                  ))}
                  {host.sessions.length === 0 && <p className="px-1.5 py-1.5 text-control text-muted-foreground">No sessions yet.</p>}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </DemoPage>
  );
}
