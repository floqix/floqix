import { useState } from 'react';
import type { DemoSessions } from '../lib/demoSessions';
import { ProjectListings } from '../lib/projectListings';
import { DemoApp } from './demo-app/DemoApp';
import { NoProjects } from './NoProjects';
import { PinnedProjectRow } from './PinnedProjectRow';
import { ProjectsHeader } from './ProjectsHeader';

// Option D: a line to each project, with a pin that keeps it in the sidebar, which no longer
// lists the rest.
export function PinsDemo() {
  return (
    <DemoApp
      pinnedOnly
      hint="The sidebar now has the pinned projects, and any where Claude is working or something waits for you, such as mobile-app. Pin another, or unpin docs-site and read its unread session, and watch the sidebar. A click on a project opens its latest session."
    >
      {(demo) => <PinsPage demo={demo} />}
    </DemoApp>
  );
}

interface PinsPageProps {
  demo: DemoSessions;
}

function PinsPage({ demo }: PinsPageProps) {
  const [query, setQuery] = useState('');
  const listings = ProjectListings.of(demo);
  const shown = ProjectListings.sorted(ProjectListings.matching(listings, query), ProjectListings.LATEST_FIRST);
  const groups = [
    { label: 'Pinned to the sidebar', projects: shown.filter(({ project }) => demo.isPinned(project.id)) },
    { label: 'Other projects', projects: shown.filter(({ project }) => !demo.isPinned(project.id)) },
  ];

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <section
      aria-label="Projects"
      className="h-full overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
    >
      <ProjectsHeader demo={demo} summary={ProjectListings.summary(listings)} query={query} onQueryChange={setQuery} />
      <div className="centre-column @container flex flex-col gap-4 pt-2 pb-8">
        {groups.map(
          ({ label, projects }) =>
            projects.length > 0 && (
              <section key={label} aria-label={label}>
                <h5 className="flex items-center gap-2 border-b border-border pb-1.5 text-small font-medium text-muted-foreground">
                  {label}
                  <span className="text-passive tabular-nums">{projects.length}</span>
                </h5>
                {projects.map((listing) => (
                  <PinnedProjectRow key={listing.project.id} demo={demo} listing={listing} />
                ))}
              </section>
            ),
        )}
        {shown.length === 0 && <NoProjects searching={listings.length > 0} onClearSearch={handleClearSearch} />}
      </div>
    </section>
  );
}
