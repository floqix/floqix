import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { RenameField } from '@/components/common/RenameField';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import { ProjectListings } from '../lib/projectListings';
import { HostBadge } from './HostBadge';
import { LastActive } from './LastActive';
import { ProjectActions } from './ProjectActions';
import { SessionLine } from './SessionLine';

// A project on option C's page (listing), as its row in the sidebar is, across the page: a row
// that folds and unfolds its sessions (startsOpen), with its host, its folder where there's room,
// when you were last in it, and its + and ⋮; then its sessions, those that need you first.
interface ProjectWithSessionsProps {
  demo: DemoSessions;
  listing: ProjectListing;
  startsOpen: boolean;
}

export function ProjectWithSessions({ demo, listing, startsOpen }: ProjectWithSessionsProps) {
  const { project, host, sessions, lastActiveAt } = listing;
  const [open, setOpen] = useState(startsOpen);
  const [renaming, setRenaming] = useState(false);

  function handleToggle() {
    setOpen(!open);
  }

  function handleRenameStart() {
    setRenaming(true);
  }

  function handleRename(name: string) {
    demo.saveProject(project.id, { name });
    setRenaming(false);
  }

  function handleRenameCancel() {
    setRenaming(false);
  }

  return (
    <div className="border-b border-divider">
      <div className="flex h-10 items-center gap-3 rounded-lg hover:bg-interactive-hover">
        {renaming ? (
          <span className="flex h-full min-w-0 flex-1 items-center gap-2 pl-1.5">
            <CollapseChevron open={open} tone="muted" />
            <RenameField currentName={project.name} onRename={handleRename} onCancel={handleRenameCancel} />
          </span>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            title={project.path}
            onClick={handleToggle}
            className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pl-1.5 text-left outline-none focus-visible:bg-interactive-hover"
          >
            <CollapseChevron open={open} tone="muted" animated />
            <span className="min-w-0 truncate text-control font-medium text-foreground">{project.name}</span>
            {host && <HostBadge name={host.name} />}
            <span className="min-w-0 flex-1 truncate text-caption text-passive @max-lg:hidden">{project.path}</span>
          </button>
        )}
        {host?.offline ? <span className="text-small text-muted-foreground">Offline</span> : !open && <LastActive at={lastActiveAt} />}
        {!renaming && <ProjectActions demo={demo} listing={listing} onRename={handleRenameStart} />}
      </div>
      {open && (
        <div className="flex flex-col pb-2 pl-5">
          {ProjectListings.byNeed(sessions).map((session) => (
            <SessionLine key={session.id} demo={demo} session={session} />
          ))}
          {sessions.length === 0 && <p className="px-1.5 py-1.5 text-control text-muted-foreground">No sessions yet.</p>}
        </div>
      )}
    </div>
  );
}
