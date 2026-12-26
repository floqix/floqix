import { useState } from 'react';
import type { DemoSessions } from '../lib/demoSessions';
import { ProjectListings, type ProjectNeed } from '../lib/projectListings';
import { DemoApp } from './demo-app/DemoApp';
import { NoProjects } from './NoProjects';
import { ProjectsHeader } from './ProjectsHeader';
import { ProjectWithSessions } from './ProjectWithSessions';

// The groups, in order.
const GROUPS: { need: ProjectNeed; label: string }[] = [
  { need: 'you', label: 'Needs you' },
  { need: 'working', label: 'Claude is working' },
  { need: 'nothing', label: 'Nothing new' },
];

// Option C: the projects by whose turn it is, with their sessions under them, but for those with
// nothing new, which are a line each until you unfold them.
export function NeedsYouDemo() {
  return (
    <DemoApp hint="Click a session to open its chat, or a project to fold or unfold its sessions. Open the unread one in docs-site, then come back: the project has moved to Nothing new.">
      {(demo) => <GroupsPage demo={demo} />}
    </DemoApp>
  );
}

interface GroupsPageProps {
  demo: DemoSessions;
}

function GroupsPage({ demo }: GroupsPageProps) {
  const [query, setQuery] = useState('');
  const listings = ProjectListings.of(demo);
  const shown = ProjectListings.sorted(ProjectListings.matching(listings, query), ProjectListings.LATEST_FIRST);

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
        {GROUPS.map(({ need, label }) => {
          const group = shown.filter((listing) => ProjectListings.needOf(listing) === need);
          if (group.length === 0) return null;
          return (
            <section key={need} aria-label={label}>
              <h5 className="flex items-center gap-2 border-b border-border pb-1.5 text-small font-medium text-muted-foreground">
                {label}
                <span className="text-passive tabular-nums">{group.length}</span>
              </h5>
              {group.map((listing) => (
                <ProjectWithSessions key={listing.project.id} demo={demo} listing={listing} startsOpen={need !== 'nothing'} />
              ))}
            </section>
          );
        })}
        {shown.length === 0 && <NoProjects searching={listings.length > 0} onClearSearch={handleClearSearch} />}
      </div>
    </section>
  );
}
