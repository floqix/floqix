import { HostStatusCell } from '@/components/hosts-page/components/HostStatusCell';
import type { DemoSessions } from '../lib/demoSessions';
import type { DemoHost } from '../lib/interfaces/DemoHost';
import type { HostGroup } from '../lib/interfaces/HostGroup';
import type { ProjectsTableProps } from '../lib/interfaces/ProjectsTableProps';
import { ProjectListings } from '../lib/projectListings';
import { DemoApp } from './demo-app/DemoApp';
import { FolderLine } from './FolderLine';
import { HostIcon } from './HostIcon';
import { LastActive } from './LastActive';
import { ListPage } from './ListPage';
import { OpenTasks } from './OpenTasks';
import { ProjectRow } from './ProjectRow';
import { ProjectSessions } from './ProjectSessions';
import { ProjectsTableHead } from './ProjectsTableHead';
import { SortHeader } from './SortHeader';
import { TableCell } from './TableCell';

// Option B4: the projects by host, with the host first, and named once for all of them.
export function HostFirstDemo() {
  return (
    <DemoApp hint="Click Name, over the table, to sort the projects of each host. The hosts stay where they are, in the Hosts page's order.">
      {(demo) => <ListPage demo={demo} Table={HostFirstTable} />}
    </DemoApp>
  );
}

// How many columns it has, with a project's + and ⋮.
const COLUMNS = 6;

// Its table, in rows of two lines: a host, in a cell as tall as its projects' rows, then each
// project as in option B1. As it narrows, it leaves out Open tasks, and then the hosts' column, for
// a heading over each host's projects.
function HostFirstTable({ demo, listings, showsHosts, sort, onSort }: ProjectsTableProps) {
  const groups = showsHosts ? ProjectListings.byHost(listings) : [{ listings }];

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        {showsHosts && <col className="w-42 @max-2xl:w-36 @max-[33.75rem]:w-0" />}
        <col />
        <col className="w-25 @max-md:w-20" />
        <col className="w-24 @max-[39.75rem]:w-0" />
        <col className="w-23 @max-[22.5rem]:w-0" />
        <col className="w-14" />
      </colgroup>
      <ProjectsTableHead>
        {showsHosts && <th className="px-1.5 text-small font-medium text-muted-foreground @max-[33.75rem]:invisible">Host</th>}
        <SortHeader label="Name" column="name" sort={sort} onSort={onSort} />
        <SortHeader label="Sessions" column="sessions" sort={sort} onSort={onSort} />
        <SortHeader label="Open tasks" column="tasks" sort={sort} hiddenBelow={636} onSort={onSort} />
        <SortHeader label="Last active" column="active" sort={sort} hiddenBelow={360} onSort={onSort} />
      </ProjectsTableHead>
      {groups.map((group) => (
        <tbody key={group.host?.id ?? 'local'}>
          {showsHosts && <HostHeadingRow demo={demo} group={group} />}
          {group.listings.map((listing, index) => (
            <ProjectRow
              key={listing.project.id}
              demo={demo}
              listing={listing}
              underName={<FolderLine path={listing.project.path} />}
              endsHost={index === group.listings.length - 1}
              hostCell={showsHosts && index === 0 && <HostCell demo={demo} group={group} />}
            >
              <TableCell>
                <ProjectSessions listing={listing} />
              </TableCell>
              <TableCell hiddenBelow={636}>
                <OpenTasks tasks={listing.openTasks} />
              </TableCell>
              <TableCell hiddenBelow={360}>
                <LastActive at={listing.lastActiveAt} />
              </TableCell>
            </ProjectRow>
          ))}
        </tbody>
      ))}
    </table>
  );
}

// A host and the projects it's named for (group).
interface HostGroupProps {
  demo: DemoSessions;
  group: HostGroup;
}

// The host in the first column, a header for all of its projects' rows: the icon of its kind, its
// name in line with the first project's, and under it its kind, or that it's offline, with Retry,
// as on the Hosts page. It stays in view under the column headers while its projects scroll past.
function HostCell({ demo, group: { host, listings } }: HostGroupProps) {
  return (
    <th scope="rowgroup" rowSpan={listings.length} className="cursor-default bg-background pr-3 pl-1.5 align-top font-normal @max-[33.75rem]:invisible">
      <span className="sticky top-9 flex min-w-0 items-start gap-2 py-2">
        <span className="flex h-5 shrink-0 items-center">
          <HostIcon host={host} />
        </span>
        <span className="flex min-w-0 flex-col">
          <span title={nameOf(host)} className="truncate text-control font-medium text-foreground">
            {nameOf(host)}
          </span>
          {host?.offline ? <OfflineHost demo={demo} host={host} /> : <span className="truncate text-caption text-muted-foreground">{kindOf(host)}</span>}
        </span>
      </span>
    </th>
  );
}

// The same as a heading over the projects, in a table too narrow for the hosts' column, as the
// Tasks page heads a group: its icon, its name, and how many projects it has.
function HostHeadingRow({ demo, group: { host, listings } }: HostGroupProps) {
  return (
    <tr className="@min-[33.75rem]:hidden">
      <th scope="rowgroup" colSpan={COLUMNS} className="pt-4 pb-1 pl-1.5 text-small font-medium text-muted-foreground">
        <span className="flex min-w-0 items-center gap-2">
          <HostIcon host={host} />
          <span className="truncate">{nameOf(host)}</span>
          <span className="text-passive tabular-nums">{listings.length}</span>
          {host?.offline && <OfflineHost demo={demo} host={host} />}
        </span>
      </th>
    </tr>
  );
}

function nameOf(host?: DemoHost) {
  return host?.name ?? 'Local machine';
}

function kindOf(host?: DemoHost) {
  if (!host) return 'Where Floqix runs';
  return host.kind === 'container' ? 'Container' : 'SSH host';
}

// That a host is offline (host), with the Hosts page's Retry, which the demo only says.
interface OfflineHostProps {
  demo: DemoSessions;
  host: DemoHost;
}

function OfflineHost({ demo, host }: OfflineHostProps) {
  function handleRetry() {
    demo.say(`Tries to reach ${host.name} again, as Retry does on the Hosts page.`);
  }

  return (
    <span className="flex font-normal">
      <HostStatusCell name={host.name} status="offline" onRetry={handleRetry} />
    </span>
  );
}
