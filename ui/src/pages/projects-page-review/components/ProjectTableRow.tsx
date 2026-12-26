import { useState, type MouseEvent } from 'react';
import { SessionCounts } from '@/components/hosts-page/components/SessionCounts';
import type { DemoSessions } from '../lib/demoSessions';
import type { ProjectListing } from '../lib/interfaces/ProjectListing';
import { HostBadge } from './HostBadge';
import { LastActive } from './LastActive';
import { ProjectActions } from './ProjectActions';
import { ProjectName } from './ProjectName';

// A project's row in the table that options A and B share (listing; see ProjectsTable): its name,
// over its host, if it's on one, and its folder; its sessions by what Claude is doing in them, or
// that its host is offline, as the app can't tell then; how many of its tasks are open; when you
// were last in it; and its + and ⋮, which are gone while you rename it, as in the sidebar. A click
// on the name, or anywhere on the row but its buttons, as on the Tasks page, opens the project
// (onOpen), in a panel beside the table (opensPanel, open) or not.
interface ProjectTableRowProps {
  demo: DemoSessions;
  listing: ProjectListing;
  open: boolean;
  opensPanel: boolean;
  onOpen: () => void;
}

export function ProjectTableRow({ demo, listing, open, opensPanel, onOpen }: ProjectTableRowProps) {
  const { project, host, sessions, openTasks, lastActiveAt } = listing;
  const [renaming, setRenaming] = useState(false);

  // A click in the row's menu or dialogs comes through here too, though they're drawn elsewhere.
  function handleRowClick(event: MouseEvent<HTMLTableRowElement>) {
    if (!(event.target instanceof Element) || !event.currentTarget.contains(event.target)) return;
    if (event.target.closest('button, input') === null) onOpen();
  }

  function handleRename() {
    setRenaming(true);
  }

  function handleRenamed() {
    setRenaming(false);
  }

  return (
    <tr onClick={handleRowClick} className={`h-13 cursor-pointer border-b border-divider ${open ? 'bg-interactive-active' : 'hover:bg-interactive-hover'}`}>
      <td className="pr-3 pl-1.5">
        <span className="flex min-w-0 flex-col items-start">
          <ProjectName demo={demo} project={project} renaming={renaming} expanded={opensPanel ? open : undefined} onOpen={onOpen} onRenamed={handleRenamed} />
          <span className="flex max-w-full min-w-0 items-center gap-1.5">
            {host && <HostBadge name={host.name} />}
            <span title={project.path} className="min-w-0 truncate text-caption text-muted-foreground">
              {project.path}
            </span>
          </span>
        </span>
      </td>
      <td className="pl-1.5">
        {host?.offline ? (
          <span title={`The app can't reach ${host.name}, so it can't tell what Claude is doing there.`} className="text-small text-muted-foreground">
            Offline
          </span>
        ) : (
          <SessionCounts sessions={sessions} />
        )}
      </td>
      <td className="pl-1.5 text-small tabular-nums @max-lg:invisible">
        <span className={`block overflow-hidden ${openTasks.length ? 'text-foreground' : 'text-passive'}`}>{openTasks.length || 'None'}</span>
      </td>
      <td className="pl-1.5 @max-md:invisible">
        <span className="block overflow-hidden">
          <LastActive at={lastActiveAt} />
        </span>
      </td>
      <td>
        {!renaming && <ProjectActions demo={demo} listing={listing} onRename={handleRename} />}
      </td>
    </tr>
  );
}
