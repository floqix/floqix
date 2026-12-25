import { useCallback, useState, type ComponentType } from 'react';
import { Box, Monitor, Servers } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import { DemoHostList } from '../lib/demoHostList';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import type { HostMarkProps } from '../lib/interfaces/HostMarkProps';
import type { SidebarMarkProps } from '../lib/interfaces/SidebarMarkProps';
import { FixButton } from './FixButton';
import { UpdateHostDialog } from './UpdateHostDialog';

// The icon of each kind, as the Hosts page has them.
const ICONS = { local: Monitor, container: Box, ssh: Servers };

// The sidebar's Tasks and Hosts rows beside the Hosts page's table, as an option draws a host
// with an update: at the end of the Hosts row (SidebarMark), after a host's name (NameMark),
// after its status (StatusMark), or in a column of its own (VersionCell). A host that's too
// old for the app to connect to says so in its status, with Update, the same in each, as
// it's a problem like being offline. Each Update opens the same dialog (UpdateHostDialog).
// Under them, Start over puts every host back.
interface DemoHostsPageProps {
  SidebarMark: ComponentType<SidebarMarkProps>;
  NameMark?: ComponentType<HostMarkProps>;
  StatusMark?: ComponentType<HostMarkProps>;
  VersionCell?: ComponentType<HostMarkProps>;
}

export function DemoHostsPage({ SidebarMark, NameMark, StatusMark, VersionCell }: DemoHostsPageProps) {
  const [list, setList] = useState(DemoHostList.start);
  const [updating, setUpdating] = useState<string | undefined>(undefined);
  const [startKey, setStartKey] = useState(0);
  const [note, setNote] = useState('');
  const updatingHost = list.all().find((host) => host.key === updating);
  const count = list.withUpdates().length;

  function handleUpdate(host: DemoHost) {
    setUpdating(host.key);
    setStartKey(startKey + 1);
  }

  function handleOpenChange(open: boolean) {
    if (!open) setUpdating(undefined);
  }

  const handleUpdated = useCallback((key: string) => {
    setList((before) => before.updated(key));
    setNote(`${key === 'docker' ? 'floqix' : key} is up to date.`);
  }, []);

  function handleReset() {
    setList(DemoHostList.start());
    setNote('');
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap overflow-hidden rounded-lg border border-border bg-background">
        <nav aria-label="Sidebar" className="flex w-50 shrink-0 flex-col bg-sidebar py-2 max-[540px]:w-full">
          <p className="px-4.5 pb-1 text-caption text-muted-foreground">Sidebar</p>
          <span className="mx-2 flex h-8 items-center rounded-lg pr-1 pl-2.5 text-label font-medium text-muted-foreground">Tasks</span>
          <span className="mx-2 mt-0.5 flex h-8 items-center gap-2 rounded-lg pr-2 pl-2.5 text-label font-medium text-muted-foreground hover:bg-interactive-hover hover:text-foreground">
            <span className="min-w-0 flex-1 truncate">Hosts</span>
            {count > 0 && <SidebarMark count={count} />}
          </span>
        </nav>
        <section aria-label="Hosts page" className="@container min-w-70 flex-1 px-4 pt-4 pb-3">
          <h3 className="text-subtitle text-foreground">Hosts</h3>
          <p className="text-control text-muted-foreground">{summary(list)}</p>
          <table className="mt-2 w-full table-fixed border-collapse text-left">
            <colgroup>
              <col />
              <col className="w-40 @max-md:w-32" />
              {VersionCell && <col className="w-28 @max-md:w-24" />}
              <col className="w-28 @max-lg:w-0" />
            </colgroup>
            <thead>
              <tr className="h-9 border-b border-border text-small text-muted-foreground">
                <th className="pl-1.5 font-normal">Name</th>
                <th className="pl-1.5 font-normal">Status</th>
                {VersionCell && <th className="pl-1.5 font-normal">Version</th>}
                <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
              </tr>
            </thead>
            <tbody>
              {list.all().map((host) => {
                const Icon = ICONS[host.kind];
                const update = DemoHostList.updateOf(host);
                const onUpdate = () => handleUpdate(host);
                return (
                  <tr key={host.key} className="h-13 border-b border-divider hover:bg-interactive-hover">
                    <td className="pr-3 pl-1.5">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Icon size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                        <span className="flex min-w-0 flex-col items-start">
                          <span className="flex max-w-full min-w-0 items-center gap-1.5">
                            <span className="truncate text-control font-medium text-foreground">{host.name}</span>
                            {NameMark && update === 'available' && <NameMark host={host} onUpdate={onUpdate} />}
                          </span>
                          <span className="max-w-full truncate text-caption text-muted-foreground">{host.where}</span>
                        </span>
                      </span>
                    </td>
                    <td className="pl-1.5">
                      <span className="flex min-w-0 items-center gap-1.5 text-small text-foreground">
                        <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${update === 'needed' ? 'bg-destructive' : 'bg-success'}`} />
                        <span className="truncate">{update === 'needed' ? 'Too old' : 'Connected'}</span>
                        {update === 'needed' && <FixButton label={`Update ${host.name}`} words="Update" onClick={onUpdate} />}
                        {StatusMark && update === 'available' && <StatusMark host={host} onUpdate={onUpdate} />}
                      </span>
                    </td>
                    {VersionCell && (
                      <td className="pl-1.5">
                        <VersionCell host={host} onUpdate={onUpdate} />
                      </td>
                    )}
                    <td className="overflow-hidden pl-1.5 @max-lg:invisible">
                      {update === 'needed' ? <span className="text-small text-passive">–</span> : <SessionCounts sessions={host.sessions} />}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={handleReset} className={PageButtons.QUIET_SM}>
          Start over
        </button>
        <p role="status" className="text-small text-muted-foreground">
          {note}
        </p>
      </div>
      <UpdateHostDialog host={updatingHost} startKey={startKey} onOpenChange={handleOpenChange} onUpdated={handleUpdated} />
    </div>
  );
}

// The line under the page's heading, as HostListings.summary writes it, with the updates.
function summary(list: DemoHostList) {
  const hosts = list.all();
  const needed = hosts.filter((host) => DemoHostList.updateOf(host) === 'needed').length;
  const available = hosts.filter((host) => DemoHostList.updateOf(host) === 'available').length;
  const parts = [`${hosts.length} hosts`];
  if (needed) parts.push(`${needed} ${needed === 1 ? 'needs' : 'need'} an update`);
  if (available) parts.push(`${available} with an update available`);
  return parts.join(' · ');
}
