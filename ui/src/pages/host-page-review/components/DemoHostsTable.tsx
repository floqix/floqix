import { useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { HostListings } from '@/components/hosts-page/lib/hostListings';
import type { DemoHostRun } from '../lib/demoHostRun';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import { DemoHostRow } from './DemoHostRow';

// The Hosts page in a demo, as the app has it (see HostsPage): its heading, the line under it
// that says what needs you, the search and Add, over the table, a row to each host (run). A
// click on a row opens the host (openKey, onOpen), and the name of the one you came back from
// takes the focus (returnedKey).
interface DemoHostsTableProps {
  run: DemoHostRun;
  openKey: string | null;
  returnedKey: string | null;
  onOpen: (host: DemoHost) => void;
  onAdd: () => void;
  onReconnect: (host: DemoHost) => void;
  onUpdate: (host: DemoHost) => void;
  onNewProject: (host: DemoHost) => void;
  onRemove: (host: DemoHost) => void;
}

export function DemoHostsTable({ run, openKey, returnedKey, onOpen, onAdd, onReconnect, onUpdate, onNewProject, onRemove }: DemoHostsTableProps) {
  const [query, setQuery] = useState('');
  const hosts = run.hosts();
  const matching = HostListings.matching(hosts, query);
  const shown = hosts.filter((host) => matching.includes(host));
  const troubled = hosts.map((host) => run.healthOf(host).status());
  const unhealthy = troubled.filter((status) => status === 'unhealthy').length;
  const offline = troubled.filter((status) => status === 'offline').length;
  const updates = hosts.filter((host) => host.update).length;
  const summary = [
    `${hosts.length} hosts`,
    unhealthy ? `${unhealthy} unhealthy` : '',
    offline ? `${offline} offline` : '',
    updates ? `${updates} with an update available` : '',
    '1 session needs your input',
  ];

  function handleAdd() {
    onAdd();
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <div className="h-full overflow-y-auto pr-4 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
      <div className="centre-column pt-6 pb-3">
        <header className="@container">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-1">
            <h4 className="text-heading text-foreground">Hosts</h4>
            <div className="flex items-center gap-1 @md:row-span-2">
              <ToolbarSearch label="Search hosts" query={query} onQueryChange={setQuery} />
              <button type="button" aria-label="Add a container or host" onClick={handleAdd} className={PageButtons.PRIMARY_SM}>
                Add
              </button>
            </div>
            <p className="text-control text-pretty text-muted-foreground @max-md:col-span-2">{summary.filter(Boolean).join(' · ')}</p>
          </div>
        </header>
      </div>
      <div className="centre-column @container pb-8">
        <table className="w-full table-fixed border-collapse text-left">
          <colgroup>
            <col />
            <col className="w-40 @max-sm:w-24" />
            <col className="w-28 @max-md:w-20 @max-sm:w-0" />
            <col className="w-32 @max-lg:w-0" />
            <col className="w-8" />
          </colgroup>
          <thead>
            <tr className="h-9 border-b border-border text-small text-muted-foreground">
              <th className="pl-1.5 font-normal">Name</th>
              <th className="pl-1.5 font-normal">Status</th>
              <th className="overflow-hidden pl-1.5 font-normal @max-sm:invisible">Version</th>
              <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
              <th className="font-normal">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((host) => (
              <DemoHostRow
                key={host.key}
                host={host}
                health={run.healthOf(host)}
                open={host.key === openKey}
                returned={host.key === returnedKey}
                onOpen={() => onOpen(host)}
                onReconnect={() => onReconnect(host)}
                onUpdate={() => onUpdate(host)}
                onNewProject={() => onNewProject(host)}
                onRemove={() => onRemove(host)}
              />
            ))}
          </tbody>
        </table>
        {shown.length === 0 && (
          <div className="flex flex-col items-center gap-1 py-12 text-center">
            <p className="text-control font-medium text-foreground">No hosts match.</p>
            <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
              Clear search
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
