import { useState } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { SortButton } from '@/components/common/SortButton';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import type { Host, Project, Tab } from '@/lib/bridge';
import { ColumnArea } from '@/lib/columnArea';
import { HostAvailability } from '@/lib/host-availability/hostAvailability';
import { NewProjectOpener } from '@/services/newProjectOpener';
import { ProjectTableRow } from './components/ProjectTableRow';
import { FolderColumn } from './lib/folderColumn';
import { ProjectListings, type ProjectColumn } from './lib/projectListings';

// The table's columns, in order, with each one's name in its header.
const COLUMNS: { column: ProjectColumn; label: string }[] = [
  { column: 'name', label: 'Name' },
  { column: 'host', label: 'Host' },
  { column: 'folder', label: 'Folder' },
  { column: 'active', label: 'Last active' },
];

// The Projects page, which the sidebar's All projects row opens in the chat's place, as the user
// picked from a design review: every project (projects) in a table, a line to each
// (ProjectTableRow), with its name, the host it's on (from hosts), its folder and when you were
// last in it (from tabs), and nothing of what Claude is doing there, which the sidebar shows.
// While no project is on a host, there's no Host column. Beside a host's name, it says while
// Claude can't work there, as the Hosts page does (see HostAvailability).
//
// Those you were last in come first. A click on a column header (SortButton) sorts them by it, a
// second one the other way. At the top, over the table, are the page's heading, the search, once
// there's more than one project, and New project, which opens the same dialog as the sidebar's
// (see NewProjectOpener). A row's + starts a session in its project (onNewSession), and its ⋮
// renames it (onRenameProject), opens its settings (onSaveProjectSettings) or deletes it, after
// asking (onDeleteProject). How the table is sorted and searched, and how far it's scrolled, last
// until the app closes, so coming back finds the page as you left it (see CentrePanel).
//
// Its look is the Hosts page's: the heading, the search and the button, over a table with 36px
// column headers that stay at the top as it scrolls, as wide as the panel's column
// (centre-column). A narrow table leaves out Folder (see FolderColumn).
interface ProjectsPageProps {
  projects: Project[];
  hosts: Host[];
  tabs: Tab[];
  onNewSession: (projectId: number) => void;
  onRenameProject: (id: number, name: string) => void;
  onSaveProjectSettings: (id: number, settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) => void;
  onDeleteProject: (id: number) => void;
}

export function ProjectsPage({
  projects,
  hosts,
  tabs,
  onNewSession,
  onRenameProject,
  onSaveProjectSettings,
  onDeleteProject,
}: ProjectsPageProps) {
  const newProject = NewProjectOpener.useNewProjectOpener();
  const statusOf = HostAvailability.useStatusOf(hosts);
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState(ProjectListings.LATEST_FIRST);
  const listings = ProjectListings.of({ projects, hosts, tabs });
  const showsHosts = ProjectListings.onHosts(listings);
  const columns = COLUMNS.filter(({ column }) => column !== 'host' || showsHosts);
  // The Host column takes its sorting with it as it goes, with the last project on a host.
  const sort = columns.some(({ column }) => column === picked.column) ? picked : ProjectListings.LATEST_FIRST;
  const shown = ProjectListings.sorted(ProjectListings.matching(listings, query), sort);

  function handleNewProject() {
    newProject.openAtStart();
  }

  // The first click on a column header sorts from A to Z, or by when you were last in each, from
  // the latest.
  function handleSort(column: ProjectColumn) {
    setPicked({ column, ascending: column === sort.column ? !sort.ascending : column !== 'active' });
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <section
      aria-label="Projects"
      ref={ColumnArea.ref}
      className="h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      <header className="centre-column flex items-start justify-between gap-4 pt-6 pb-3">
        <h1 className="shrink-0 text-heading text-foreground">Projects</h1>
        <div className="flex min-w-0 items-center gap-1">
          {(listings.length > 1 || query !== '') && <ToolbarSearch label="Search projects" query={query} onQueryChange={setQuery} />}
          <button type="button" onClick={handleNewProject} className={PageButtons.PRIMARY_SM}>
            New project
          </button>
        </div>
      </header>
      <div className="centre-column @container pb-8">
        {listings.length === 0 ? (
          <div className="flex flex-col items-center gap-1 py-12 text-center">
            <p className="text-control font-medium text-foreground">No projects yet.</p>
            <p className="max-w-72 text-small text-pretty text-muted-foreground">A project is a folder Claude works in, with sessions of its own.</p>
          </div>
        ) : (
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col />
              {showsHosts && <col className="w-40 @max-md:w-26" />}
              <col className={FolderColumn.col(showsHosts)} />
              <col className="w-23" />
              <col className="w-14" />
            </colgroup>
            <thead className="sticky top-0 z-10 bg-background">
              <tr className="h-9 border-b border-border">
                {columns.map(({ column, label }) => (
                  <th
                    key={column}
                    aria-sort={sort.column === column ? (sort.ascending ? 'ascending' : 'descending') : undefined}
                    className={`overflow-hidden font-normal ${column === 'folder' ? FolderColumn.cell(showsHosts) : ''}`}
                  >
                    <SortButton label={label} sorted={sort.column === column} ascending={sort.ascending} onSort={() => handleSort(column)} />
                  </th>
                ))}
                <th className="font-normal">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {shown.map((listing) => (
                <ProjectTableRow
                  key={listing.project.id}
                  listing={listing}
                  showsHost={showsHosts}
                  hostStatus={listing.host && statusOf(listing.host.id)}
                  onNewSession={() => onNewSession(listing.project.id)}
                  onRename={(name) => onRenameProject(listing.project.id, name)}
                  onSaveSettings={(settings) => onSaveProjectSettings(listing.project.id, settings)}
                  onDelete={() => onDeleteProject(listing.project.id)}
                />
              ))}
            </tbody>
          </table>
        )}
        {listings.length > 0 && shown.length === 0 && (
          <div className="flex flex-col items-center gap-1 py-12 text-center">
            <p className="text-control font-medium text-foreground">No projects match.</p>
            <button type="button" onClick={handleClearSearch} className={PageButtons.QUIET_SM}>
              Clear search
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
