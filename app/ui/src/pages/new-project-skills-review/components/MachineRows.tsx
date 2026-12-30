import { ChevronRight, Plus } from '@mynaui/icons-react';
import type { DemoHost } from '../lib/interfaces/DemoHost';

// Each row's look, New project's own (see MachineList).
const ROW =
  'flex w-full cursor-pointer items-center gap-2.5 rounded-md border border-border px-3 py-2 text-left outline-none hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-interactive-active';

// Where a new project's sessions run, as New project asks first now (see MachineList): a row for
// the local machine, one for each container and SSH host (hosts), and Add a container or host, which
// does nothing here. A click on a row picks it (onPick).
interface MachineRowsProps {
  hosts: DemoHost[];
  onPick: (host: DemoHost) => void;
}

export function MachineRows({ hosts, onPick }: MachineRowsProps) {
  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
      {hosts.map((host) => (
        <button key={host.name} type="button" onClick={() => onPick(host)} className={ROW}>
          <host.Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-control font-medium text-foreground">{host.name}</span>
            <span className="truncate text-caption text-muted-foreground">{host.note}</span>
          </span>
          {host.offline && <span className="shrink-0 text-small text-muted-foreground">Offline</span>}
          <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        </button>
      ))}
      <button type="button" className={ROW}>
        <Plus size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-control font-medium text-foreground">Add a container or host</span>
          <span className="truncate text-caption text-muted-foreground">Where sessions keep going while you're offline</span>
        </span>
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      </button>
    </div>
  );
}
