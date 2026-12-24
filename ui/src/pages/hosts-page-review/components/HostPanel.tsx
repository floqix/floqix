import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SidePanelSection } from '@/components/common/SidePanel';
import type { DemoHosts } from '../lib/demoHosts';
import { HostWords } from '../lib/hostWords';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { HostStatus } from './HostStatus';
import { SessionLine } from './SessionLine';
import { UsageMeter } from './UsageMeter';

// The panel beside option A's table, as the Skills page has one: a host's status, its
// sessions, its projects and its usage. In a narrow window it takes the table's place.
interface HostPanelProps {
  host: DemoHost;
  demo: DemoHosts;
  measuring: boolean;
  onClose: () => void;
}

export function HostPanel({ host, demo, measuring, onClose }: HostPanelProps) {
  function handleClose() {
    onClose();
  }

  return (
    <aside
      aria-label={host.name}
      className="flex w-80 shrink-0 flex-col gap-5 overflow-y-auto border-l border-border p-4 [scrollbar-width:thin] @max-2xl:w-full"
    >
      <header className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <h5 className="truncate text-subtitle text-foreground">{host.name}</h5>
          <p className="truncate text-small text-muted-foreground">{HostWords.where(host)}</p>
        </div>
        <IconButton label="Close panel" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </header>
      <HostStatus host={host} onFix={(each) => demo.fix(each)} />
      <SidePanelSection title="Sessions">
        {host.sessions.length ? (
          <div className="-mx-1.5 flex flex-col">
            {host.sessions.map((session) => (
              <SessionLine key={session.id} session={session} demo={demo} stale={host.status === 'offline'} />
            ))}
          </div>
        ) : (
          <p className="text-control text-muted-foreground">None yet.</p>
        )}
      </SidePanelSection>
      <SidePanelSection title="Projects">
        <p className="text-control text-foreground">{host.projects.join(', ') || 'None yet.'}</p>
      </SidePanelSection>
      {measuring && HostWords.measured(host) && (
        <SidePanelSection title="CPU and memory">
          <div className="grid grid-cols-2 gap-4">
            <UsageMeter label="CPU" percent={host.cpu} figure={`${host.cpu}% CPU`} />
            <UsageMeter
              label="Memory"
              percent={(100 * host.memory.used) / host.memory.total}
              figure={`${Math.round(host.memory.used)} of ${host.memory.total} GB`}
            />
          </div>
        </SidePanelSection>
      )}
    </aside>
  );
}
