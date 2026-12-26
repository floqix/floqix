import type { ProjectsTableProps } from '../lib/interfaces/ProjectsTableProps';
import { DemoApp } from './demo-app/DemoApp';
import { FolderPath } from './FolderPath';
import { HostName } from './HostName';
import { LastActive } from './LastActive';
import { ListPage } from './ListPage';
import { ProjectRow } from './ProjectRow';
import { ProjectsTableHead } from './ProjectsTableHead';
import { SortHeader } from './SortHeader';
import { TableCell } from './TableCell';

// Option B2: a line to each project, with only which one it is and where.
export function OneLineDemo() {
  return (
    <DemoApp hint="Click Host, over the table, to sort by where the projects are. Point at a name or a folder that's truncated to see all of it.">
      {(demo) => <ListPage demo={demo} Table={OneLineTable} />}
    </DemoApp>
  );
}

// Its table, in rows of one line, as the Tasks page's are, with a column for each thing: the
// project's name, its host, which has room for Offline after its name, its folder, and when you
// were last in it. As it narrows, it leaves out Folder.
function OneLineTable({ demo, listings, showsHosts, sort, onSort }: ProjectsTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        {showsHosts && <col className="w-40 @max-md:w-26" />}
        <col className="w-52 @max-2xl:w-44 @max-[39.75rem]:w-0" />
        <col className="w-23 @max-[22.5rem]:w-0" />
        <col className="w-14" />
      </colgroup>
      <ProjectsTableHead>
        <SortHeader label="Name" column="name" sort={sort} onSort={onSort} />
        {showsHosts && <SortHeader label="Host" column="host" sort={sort} onSort={onSort} />}
        <SortHeader label="Folder" column="folder" sort={sort} hiddenBelow={636} onSort={onSort} />
        <SortHeader label="Last active" column="active" sort={sort} hiddenBelow={360} onSort={onSort} />
      </ProjectsTableHead>
      <tbody>
        {listings.map((listing) => (
          <ProjectRow key={listing.project.id} demo={demo} listing={listing}>
            {showsHosts && (
              <TableCell>
                <HostName host={listing.host} lines={1} />
              </TableCell>
            )}
            <TableCell hiddenBelow={636}>
              <span className="text-small">
                <FolderPath path={listing.project.path} />
              </span>
            </TableCell>
            <TableCell hiddenBelow={360}>
              <LastActive at={listing.lastActiveAt} />
            </TableCell>
          </ProjectRow>
        ))}
      </tbody>
    </table>
  );
}
