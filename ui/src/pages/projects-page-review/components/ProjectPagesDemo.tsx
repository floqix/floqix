import { useState } from 'react';
import type { DemoSessions } from '../lib/demoSessions';
import { ProjectListings } from '../lib/projectListings';
import { DemoApp } from './demo-app/DemoApp';
import { NoProjects } from './NoProjects';
import { ProjectPage } from './project-page/ProjectPage';
import { ProjectsHeader } from './ProjectsHeader';
import { ProjectsTable } from './ProjectsTable';

// Option B: the same table, whose projects each open a page of their own in its place, as a task
// does on the Tasks page.
export function ProjectPagesDemo() {
  return (
    <DemoApp hint="Click a project to open its page, then go through its tabs. Projects, at the page's top left, goes back to the table as you left it.">
      {(demo) => <ListPage demo={demo} />}
    </DemoApp>
  );
}

interface ListPageProps {
  demo: DemoSessions;
}

function ListPage({ demo }: ListPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(ProjectListings.LATEST_FIRST);
  const listings = ProjectListings.of(demo);
  const shown = ProjectListings.sorted(ProjectListings.matching(listings, query), sort);
  const open = listings.find(({ project }) => project === demo.openProject());

  function handleOpen(id: number) {
    demo.openProjectPage(id);
  }

  function handleBack() {
    demo.openPage();
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <>
      {/* Kept while a project's page is open, so it's as you left it when you go back. */}
      <section
        aria-label="Projects"
        hidden={open !== undefined}
        className="h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <ProjectsHeader demo={demo} summary={ProjectListings.summary(listings)} query={query} onQueryChange={setQuery} />
        <div className="centre-column @container pb-8">
          {shown.length > 0 ? (
            <ProjectsTable demo={demo} listings={shown} sort={sort} opensPanel={false} openId={null} onSort={setSort} onOpen={handleOpen} />
          ) : (
            <NoProjects searching={listings.length > 0} onClearSearch={handleClearSearch} />
          )}
        </div>
      </section>
      {open && <ProjectPage key={open.project.id} demo={demo} listing={open} onBack={handleBack} />}
    </>
  );
}
