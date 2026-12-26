import type { ProjectsTableProps } from '../lib/interfaces/ProjectsTableProps';
import { DemoApp } from './demo-app/DemoApp';
import { FolderLine } from './FolderLine';
import { HostName } from './HostName';
import { LastActive } from './LastActive';
import { ListPage } from './ListPage';
import { OpenTasks } from './OpenTasks';
import { ProjectRow } from './ProjectRow';
import { ProjectSessions } from './ProjectSessions';
import { ProjectsTableHead } from './ProjectsTableHead';
import { SortHeader } from './SortHeader';
import { TableCell } from './TableCell';

// Option B1: the table the user picked, with the host in a column of its own.
export function HostColumnDemo() {
  return (
    <DemoApp hint="Click Host, over the table, to bring each host's projects together. Search for atlas to find what's on it.">
      {(demo) => <ListPage demo={demo} Table={HostColumnTable} />}
    </DemoApp>
  );
}

// Its table, in rows of two lines, as the Hosts page's are: each project's name over its folder,
// its host, its sessions by what Claude is doing in them, how many of its tasks are open, and when
// you were last in it. As it narrows, it leaves out Open tasks first, then Last active.
function HostColumnTable({ demo, listings, showsHosts, sort, onSort }: ProjectsTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        {showsHosts && <col className="w-34 @max-md:w-26" />}
        <col className="w-25 @max-md:w-20 @max-[22.5rem]:w-0" />
        <col className="w-24 @max-[39.75rem]:w-0" />
        <col className="w-23 @max-[33.75rem]:w-0" />
        <col className="w-14" />
      </colgroup>
      <ProjectsTableHead>
        <SortHeader label="Name" column="name" sort={sort} onSort={onSort} />
        {showsHosts && <SortHeader label="Host" column="host" sort={sort} onSort={onSort} />}
        <SortHeader label="Sessions" column="sessions" sort={sort} hiddenBelow={360} onSort={onSort} />
        <SortHeader label="Open tasks" column="tasks" sort={sort} hiddenBelow={636} onSort={onSort} />
        <SortHeader label="Last active" column="active" sort={sort} hiddenBelow={540} onSort={onSort} />
      </ProjectsTableHead>
      <tbody>
        {listings.map((listing) => (
          <ProjectRow key={listing.project.id} demo={demo} listing={listing} underName={<FolderLine path={listing.project.path} />}>
            {showsHosts && (
              <TableCell>
                <HostName host={listing.host} lines={2} />
              </TableCell>
            )}
            <TableCell hiddenBelow={360}>
              <ProjectSessions listing={listing} />
            </TableCell>
            <TableCell hiddenBelow={636}>
              <OpenTasks tasks={listing.openTasks} />
            </TableCell>
            <TableCell hiddenBelow={540}>
              <LastActive at={listing.lastActiveAt} />
            </TableCell>
          </ProjectRow>
        ))}
      </tbody>
    </table>
  );
}
