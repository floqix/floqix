import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import type { ProjectsTableProps } from '../lib/interfaces/ProjectsTableProps';
import { DemoApp } from './demo-app/DemoApp';
import { FolderLine } from './FolderLine';
import { HostName } from './HostName';
import { LastActive } from './LastActive';
import { LatestSession } from './LatestSession';
import { ListPage } from './ListPage';
import { ProjectRow } from './ProjectRow';
import { ProjectsTableHead } from './ProjectsTableHead';
import { SortHeader } from './SortHeader';
import { TableCell } from './TableCell';

// Option B3: each project with the session you were last in there, by name.
export function LatestSessionDemo() {
  return (
    <DemoApp hint="Click a session's name to open its chat, then Back to Projects, under the demo. The +2 after a name says how many more sessions the project has.">
      {(demo) => <ListPage demo={demo} Table={LatestSessionTable} />}
    </DemoApp>
  );
}

// Its table, in rows of two lines: each project's name over its folder, its host, its latest
// session, in three tenths of the table, as sessions' names are long, and when you were last in it.
// As it narrows, it leaves out Last active, then the folders, whose place the sessions take.
function LatestSessionTable({ demo, listings, showsHosts, sort, onSort }: ProjectsTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        {showsHosts && <col className="w-34 @max-md:w-26" />}
        <col className="w-3/10 @max-[33.75rem]:w-0" />
        <col className="w-23 @max-[39.75rem]:w-0" />
        <col className="w-14" />
      </colgroup>
      <ProjectsTableHead>
        <SortHeader label="Name" column="name" sort={sort} onSort={onSort} />
        {showsHosts && <SortHeader label="Host" column="host" sort={sort} onSort={onSort} />}
        <SortHeader label="Latest session" column="latest" sort={sort} hiddenBelow={540} onSort={onSort} />
        <SortHeader label="Last active" column="active" sort={sort} hiddenBelow={636} onSort={onSort} />
      </ProjectsTableHead>
      <tbody>
        {listings.map((listing) => (
          <ProjectRow key={listing.project.id} demo={demo} listing={listing} underName={<FolderOrSession demo={demo} listing={listing} />}>
            {showsHosts && (
              <TableCell>
                <HostName host={listing.host} lines={2} />
              </TableCell>
            )}
            <TableCell hiddenBelow={540}>
              <LatestSession demo={demo} listing={listing} lines={2} />
            </TableCell>
            <TableCell hiddenBelow={636}>
              <LastActive at={listing.lastActiveAt} />
            </TableCell>
          </ProjectRow>
        ))}
      </tbody>
    </table>
  );
}

// What's under a project's name (listing): its folder, or in a table with no room for the column
// of the latest sessions, that session, on one line.
interface FolderOrSessionProps {
  demo: DemoSessions;
  listing: ProjectListing;
}

function FolderOrSession({ demo, listing }: FolderOrSessionProps) {
  return (
    <>
      <div className="@max-[33.75rem]/table:hidden">
        <FolderLine path={listing.project.path} />
      </div>
      <div className="@min-[33.75rem]/table:hidden">
        <LatestSession demo={demo} listing={listing} lines={1} />
      </div>
    </>
  );
}
