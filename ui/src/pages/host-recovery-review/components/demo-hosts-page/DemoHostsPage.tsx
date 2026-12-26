import type { ReactNode } from 'react';
import type { DemoHost } from '../../lib/demo-host/demoHost';
import type { DemoHosts } from '../../lib/demoHosts';
import type { DemoKind } from '../../lib/demoScenario';
import { HostNews } from './lib/hostNews';
import { HostRow } from './components/host-row/HostRow';
import { LocalMachineRow } from './components/LocalMachineRow';

// The Hosts page in a demo, in a frame, as the app has it (see HostsPage): its heading, the line
// that counts what needs you, and its table, with your local machine, two containers and an SSH
// host. Each has the option's own Status (statusOf). Where the option says what came of it in the
// table, a row unfolds to hold that (unfolds), and one whose button is a split button has a
// wider Status in a narrow table (splitButton).
//
// Where the option has a panel, a name opens and closes it (onToggle), and it goes beside the
// table (panel) for the host whose kind is opened, or in its place in a narrow frame.
//
// A screen reader hears what happens on each host, from lines of their own beside the table, as
// one in it would go quiet while a panel is in the table's place. A popover that keeps the rest
// from screen readers leaves out what has aria-live, so that's written too.
interface DemoHostsPageProps {
  hosts: DemoHosts;
  statusOf: (host: DemoHost) => ReactNode;
  unfolds?: boolean;
  splitButton?: boolean;
  opened?: DemoKind;
  onToggle?: (host: DemoHost) => void;
  panel?: ReactNode;
}

export function DemoHostsPage({ hosts, statusOf, unfolds = false, splitButton = false, opened, onToggle, panel }: DemoHostsPageProps) {
  return (
    <div className="@container relative flex h-[520px] overflow-hidden rounded-lg border border-border bg-background">
      <section
        aria-label="Hosts"
        className={`@container relative min-w-0 flex-1 overflow-y-auto px-4 pt-4 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] ${panel ? '@max-2xl:hidden' : ''}`}
      >
        <h4 className="text-subtitle text-foreground">Hosts</h4>
        <p className="text-control text-muted-foreground">{hosts.summary()}</p>
        <table className="mt-2 w-full table-fixed border-collapse text-left">
          <colgroup>
            <col />
            <col className={splitButton ? 'w-42' : 'w-40 @max-md:w-36'} />
            <col className="w-28 @max-md:w-0" />
            <col className="w-32 @max-lg:w-0" />
            <col className="w-8" />
          </colgroup>
          <thead>
            <tr className="h-9 border-b border-border text-small text-muted-foreground">
              <th className="pl-1.5 font-normal">Name</th>
              <th className="pl-1.5 font-normal">Status</th>
              <th className="overflow-hidden pl-1.5 font-normal @max-md:invisible">Version</th>
              <th className="overflow-hidden pl-1.5 font-normal @max-lg:invisible">Sessions</th>
              <th className="font-normal">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <LocalMachineRow />
          {hosts.all().map((host) => (
            <HostRow key={host.kind} host={host} status={statusOf(host)} unfolds={unfolds} open={host.kind === opened} onToggle={onToggle && (() => onToggle(host))} />
          ))}
        </table>
      </section>
      {panel}
      {hosts.all().map((host) => (
        <p key={host.kind} role="status" aria-live="polite" className="sr-only">
          {HostNews.of(host)}
        </p>
      ))}
    </div>
  );
}
