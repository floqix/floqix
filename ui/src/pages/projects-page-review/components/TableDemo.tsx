import { useRef, useState } from 'react';
import { SidePanelRoom } from '@/lib/sidePanelRoom';
import type { DemoSessions } from '../lib/demoSessions';
import { ProjectListings } from '../lib/projectListings';
import { SampleProjects } from '../lib/sampleProjects';
import { DemoApp } from './demo-app/DemoApp';
import { NoProjects } from './NoProjects';
import { ProjectPanel } from './ProjectPanel';
import { ProjectsHeader } from './ProjectsHeader';
import { ProjectsTable } from './ProjectsTable';

// Option A: the Hosts page, with projects. A row to each, and a panel beside the table for the
// one whose name you click.
export function TableDemo() {
  return (
    <DemoApp hint="Click another project to see it in the panel, or a session in the panel to open its chat. Click Sessions, over the table, to have what needs you come first. With more room than there is here, Open tasks and Last active stay in the table beside the panel, and with less, the panel covers the table until you close it.">
      {(demo) => <TablePage demo={demo} />}
    </DemoApp>
  );
}

interface TablePageProps {
  demo: DemoSessions;
}

function TablePage({ demo }: TablePageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState(ProjectListings.LATEST_FIRST);
  // The project whose panel is open, or null for none. Until you pick one, the demo shows the
  // first's, where there's room for it beside the table.
  const [pickedId, setPickedId] = useState<number | null | undefined>(undefined);
  const pageRef = useRef<HTMLDivElement>(null);
  const tooNarrow = SidePanelRoom.useTooNarrow(pageRef);
  const openId = pickedId === undefined && !tooNarrow ? SampleProjects.ONE_ID : (pickedId ?? null);
  const listings = ProjectListings.of(demo);
  const shown = ProjectListings.sorted(ProjectListings.matching(listings, query), sort);
  const open = shown.find(({ project }) => project.id === openId);

  function handleOpen(id: number) {
    setPickedId(id === openId ? null : id);
  }

  function handleClose() {
    setPickedId(null);
  }

  function handleClearSearch() {
    setQuery('');
  }

  return (
    <div ref={pageRef} className="relative flex h-full min-h-0">
      <section
        aria-label="Projects"
        inert={tooNarrow && open !== undefined}
        className="min-w-0 flex-1 overflow-y-auto pr-8.5 pl-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-gutter:stable] [scrollbar-width:thin]"
      >
        <ProjectsHeader demo={demo} summary={ProjectListings.summary(listings)} query={query} onQueryChange={setQuery} />
        <div className="centre-column @container pb-8">
          {shown.length > 0 ? (
            <ProjectsTable demo={demo} listings={shown} sort={sort} opensPanel openId={openId} onSort={setSort} onOpen={handleOpen} />
          ) : (
            <NoProjects searching={listings.length > 0} onClearSearch={handleClearSearch} />
          )}
        </div>
      </section>
      {open && <ProjectPanel key={open.project.id} demo={demo} listing={open} covering={tooNarrow} onClose={handleClose} />}
    </div>
  );
}
