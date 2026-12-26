import { SortButton } from '@/components/tasks-page/components/column-headers/components/SortButton';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import type { ProjectColumn, ProjectSort } from '../lib/projectListings';
import { ProjectTableRow } from './ProjectTableRow';

// The table of projects that options A and B share (listings), so that only what a click on a
// project opens (onOpen) differs between them: a row to each, with its name, its sessions by
// what Claude is doing in them, how many of its tasks are open, and when you were last in it.
// opensPanel says that a click opens a panel beside the table, for the project whose ID is
// openId. A click on a column header sorts by it, then the other way (sort, onSort).
//
// Its look is the Hosts page's table, with the Tasks page's column headers. In a narrow one,
// Open tasks is hidden first, then Last active.
interface ProjectsTableProps {
  demo: DemoSessions;
  listings: ProjectListing[];
  sort: ProjectSort;
  opensPanel: boolean;
  openId: number | null;
  onSort: (sort: ProjectSort) => void;
  onOpen: (id: number) => void;
}

export function ProjectsTable({ demo, listings, sort, opensPanel, openId, onSort, onOpen }: ProjectsTableProps) {
  return (
    <table className="w-full table-fixed border-collapse text-left">
      <colgroup>
        <col />
        <col className="w-28 @max-sm:w-24" />
        <col className="w-24 @max-lg:w-0" />
        <col className="w-24 @max-md:w-0" />
        <col className="w-14" />
      </colgroup>
      <thead className="sticky top-0 z-10 bg-background">
        <tr className="h-9 border-b border-border">
          <SortHeader label="Name" column="name" sort={sort} onSort={onSort} />
          <SortHeader label="Sessions" column="sessions" sort={sort} onSort={onSort} />
          <SortHeader label="Open tasks" column="tasks" sort={sort} onSort={onSort} />
          <SortHeader label="Last active" column="active" sort={sort} onSort={onSort} />
          <th>
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {listings.map((listing) => (
          <ProjectTableRow
            key={listing.project.id}
            demo={demo}
            listing={listing}
            open={listing.project.id === openId}
            opensPanel={opensPanel}
            onOpen={() => onOpen(listing.project.id)}
          />
        ))}
      </tbody>
    </table>
  );
}

// The columns that a narrow table hides, by what hides each. Tailwind only finds class names
// written out in full.
const HIDDEN: Record<ProjectColumn, string> = { name: '', sessions: '', tasks: '@max-lg:invisible', active: '@max-md:invisible' };

// A column's header (label, column), which sorts the table by it (onSort): the way that's of use
// first, which is A to Z for the names, what needs you most for the sessions, the most for the
// tasks and the latest for when you were last there; then the other way.
interface SortHeaderProps {
  label: string;
  column: ProjectColumn;
  sort: ProjectSort;
  onSort: (sort: ProjectSort) => void;
}

function SortHeader({ label, column, sort, onSort }: SortHeaderProps) {
  const sorted = sort.column === column;

  function handleSort() {
    onSort({ column, ascending: sorted ? !sort.ascending : column === 'name' || column === 'sessions' });
  }

  return (
    <th aria-sort={sorted ? (sort.ascending ? 'ascending' : 'descending') : undefined} className={`overflow-hidden font-normal ${HIDDEN[column]}`}>
      <SortButton label={label} sorted={sorted} ascending={sort.ascending} onSort={handleSort} />
    </th>
  );
}
