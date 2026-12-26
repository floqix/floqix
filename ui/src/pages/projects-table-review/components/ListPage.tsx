import { useState, type ComponentType } from 'react';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectsTableProps } from '../lib/interfaces/ProjectsTableProps';
import { ProjectListings } from '../lib/projectListings';
import { NoProjects } from './NoProjects';
import { ProjectsHeader } from './ProjectsHeader';

// A demo's Projects page: its header over the option's own table (Table), which lists the
// projects the search finds, the ones you were last in first until you sort by another column.
// It scrolls as the app's pages do. The table says which host each project is on only once one of
// them is on a host.
interface ListPageProps {
  demo: DemoSessions;
  Table: ComponentType<ProjectsTableProps>;
}

export function ListPage({ demo, Table }: ListPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(ProjectListings.LATEST_FIRST);
  const listings = ProjectListings.of(demo);
  const shown = ProjectListings.sorted(ProjectListings.matching(listings, query), sort);

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <section
      aria-label="Projects"
      className="h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      <ProjectsHeader demo={demo} query={query} onQueryChange={setQuery} />
      <div className="centre-column @container/table pb-8">
        {shown.length > 0 ? (
          <Table demo={demo} listings={shown} showsHosts={ProjectListings.onHosts(listings)} sort={sort} onSort={setSort} />
        ) : (
          <NoProjects searching={listings.length > 0} onClearSearch={handleClearSearch} />
        )}
      </div>
    </section>
  );
}
