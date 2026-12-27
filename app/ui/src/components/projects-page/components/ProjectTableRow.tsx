import { useState } from 'react';
import { PathLine } from '@/components/common/path-line/PathLine';
import { RenameField } from '@/components/common/RenameField';
import { ProjectActions } from '@/components/project-actions/ProjectActions';
import type { Project } from '@/lib/bridge';
import type { Availability } from '@/lib/host-availability/availabilityStatus';
import { FolderColumn } from '../lib/folderColumn';
import type { ProjectListing } from '../lib/ProjectListing';
import { HostName } from './HostName';
import { LastActive } from './LastActive';

// A project's row in the Projects page's table (listing): its name, the host it's on, while the
// table has a column for it (showsHost), with whether Claude can work there (hostStatus), its
// folder, how long ago you were last in it, and at its end the + and ⋮ of its row in the sidebar
// (ProjectActions), which start a session in it (onNewSession), save its settings
// (onSaveSettings) or delete it (onDelete). Rename, in the ⋮'s menu, turns the name into a field
// (RenameField), which reports the new one through onRename, and the + and ⋮ are gone until you're
// done, as in the sidebar. A click on the row does nothing yet.
//
// Its look: a 40px row with a hairline under it, tinted 4% as you point at it, as the Tasks page's
// are, with the name in 13px medium near-black. A long name is truncated, or where its column is
// narrower than 8rem, goes on two lines, and pointing at it shows all of it.
interface ProjectTableRowProps {
  listing: ProjectListing;
  showsHost: boolean;
  hostStatus?: Availability;
  onNewSession: () => void;
  onRename: (name: string) => void;
  onSaveSettings: (settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) => void;
  onDelete: () => void;
}

export function ProjectTableRow({ listing, showsHost, hostStatus, onNewSession, onRename, onSaveSettings, onDelete }: ProjectTableRowProps) {
  const { project, host, hasWorktrees, lastActiveAt } = listing;
  const [renaming, setRenaming] = useState(false);

  function handleNewSession() {
    onNewSession();
  }

  function handleRenameStart() {
    setRenaming(true);
  }

  function handleRename(name: string) {
    setRenaming(false);
    onRename(name);
  }

  function handleRenameCancel() {
    setRenaming(false);
  }

  function handleSaveSettings(settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) {
    onSaveSettings(settings);
  }

  function handleDelete() {
    onDelete();
  }

  return (
    <tr className="h-10 border-b border-divider hover:bg-interactive-hover">
      <td className="py-1.5 pr-3 pl-1.5">
        <div className="@container">
          {renaming ? (
            <span className="flex h-5 min-w-0 items-center">
              <RenameField currentName={project.name} inTable onRename={handleRename} onCancel={handleRenameCancel} />
            </span>
          ) : (
            <span
              title={project.name}
              className="text-control font-medium text-foreground @min-[8rem]:block @min-[8rem]:truncate @max-[8rem]:line-clamp-2 @max-[8rem]:wrap-anywhere"
            >
              {project.name}
            </span>
          )}
        </div>
      </td>
      {showsHost && (
        <td className="pr-2 pl-1.5">
          <HostName host={host} status={hostStatus} />
        </td>
      )}
      <td className={`pr-2 pl-1.5 ${FolderColumn.cell(showsHost)}`}>
        <PathLine path={project.path} />
      </td>
      <td className="pr-2 pl-1.5">
        <LastActive at={lastActiveAt} />
      </td>
      <td className="pr-1">
        {!renaming && (
          <span className="flex justify-end">
            <ProjectActions
              project={project}
              host={host}
              hasWorktrees={hasWorktrees}
              inTable
              onNewSession={handleNewSession}
              onRename={handleRenameStart}
              onSaveSettings={handleSaveSettings}
              onDelete={handleDelete}
            />
          </span>
        )}
      </td>
    </tr>
  );
}
