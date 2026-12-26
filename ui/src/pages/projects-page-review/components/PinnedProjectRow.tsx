import { useState } from 'react';
import { Pin } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import { HostBadge } from './HostBadge';
import { LastActive } from './LastActive';
import { ProjectActions } from './ProjectActions';
import { ProjectName } from './ProjectName';

// A project on option D's page (listing), on one line: its pin, filled while it's pinned, which
// keeps it in the sidebar or takes it out, its name, which opens its latest session, its host, if
// it's on one, its folder where there's room, when you were last in it, and its + and ⋮.
interface PinnedProjectRowProps {
  demo: DemoSessions;
  listing: ProjectListing;
}

export function PinnedProjectRow({ demo, listing }: PinnedProjectRowProps) {
  const { project, host, lastActiveAt } = listing;
  const [renaming, setRenaming] = useState(false);
  const pinned = demo.isPinned(project.id);

  function handlePin() {
    demo.setPinned(project.id, !pinned);
  }

  function handleOpen() {
    demo.openLatestSession(project.id);
  }

  function handleRename() {
    setRenaming(true);
  }

  function handleRenamed() {
    setRenaming(false);
  }

  return (
    <div className="flex h-10 items-center gap-2 border-b border-divider hover:bg-interactive-hover">
      <IconButton label={`Pin ${project.name} to the sidebar`} tooltip={pinned ? 'Unpin from the sidebar' : 'Pin to the sidebar'} aria-pressed={pinned} onClick={handlePin}>
        <Pin size={14} fill={pinned ? 'currentColor' : 'none'} aria-hidden="true" />
      </IconButton>
      <ProjectName demo={demo} project={project} renaming={renaming} onOpen={handleOpen} onRenamed={handleRenamed} />
      {host && <HostBadge name={host.name} />}
      <span title={project.path} className="min-w-0 truncate text-caption text-passive @max-lg:hidden">
        {project.path}
      </span>
      <span className="ml-auto shrink-0 @max-3xs:hidden">
        <LastActive at={lastActiveAt} />
      </span>
      {!renaming && <ProjectActions demo={demo} listing={listing} onRename={handleRename} />}
    </div>
  );
}
