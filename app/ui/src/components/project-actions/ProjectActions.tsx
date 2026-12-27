import { useRef, useState, type RefObject } from 'react';
import { Plus } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { ProjectSettingsDialog } from '@/components/project-settings-dialog/ProjectSettingsDialog';
import type { Host, Project } from '@/lib/bridge';
import { ProjectActionsMenu } from './components/ProjectActionsMenu';

// What you can do to a project (project, on the host host, if it's on one) at the end
// of its row, the same wherever it has one: a + that starts a session in it (onNewSession),
// which says "New session" when you point at it, and the ⋮ menu (ProjectActionsMenu).
// Rename there has the row turn the name into a field (onRename); Project settings opens
// them in a dialog (ProjectSettingsDialog), with its folder and the limit on its concurrent sessions, which
// reports what you save through onSaveSettings; and Delete project asks first
// (ConfirmDialog), then calls onDelete, and when any of its sessions are forks with
// worktrees of their own (hasWorktrees), says those go too. Either dialog gives the focus
// to returnFocusTo as it closes, such as the row's own button, or without one, to the ⋮.
//
// Its look: two quiet 24px buttons (IconButton), 2px apart. In a table's row (inTable), the
// menu opens under the ⋮ rather than beside it.
interface ProjectActionsProps {
  project: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>;
  host?: Pick<Host, 'id' | 'name' | 'linux'>;
  hasWorktrees: boolean;
  inTable?: boolean;
  returnFocusTo?: RefObject<HTMLElement | null>;
  onNewSession: () => void;
  onRename: () => void;
  onSaveSettings: (settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) => void;
  onDelete: () => void;
}

export function ProjectActions({
  project,
  host,
  hasWorktrees,
  inTable = false,
  returnFocusTo,
  onNewSession,
  onRename,
  onSaveSettings,
  onDelete,
}: ProjectActionsProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const menuRef = useRef<HTMLButtonElement>(null);
  const folderStays = host ? `The project's folder on ${host.name} stays as it is.` : "The project's folder stays as it is.";

  function handleNewSession() {
    onNewSession();
  }

  function handleRename() {
    onRename();
  }

  function handleOpenSettings() {
    setSettingsOpen(true);
  }

  function handleSaveSettings(settings: Pick<Project, 'name' | 'path' | 'maxConcurrentSessions'>) {
    onSaveSettings(settings);
  }

  function handleDeleteRequest() {
    setConfirmingDelete(true);
  }

  function handleDeleteConfirm() {
    setConfirmingDelete(false);
    onDelete();
  }

  return (
    <>
      <span className="flex items-center gap-0.5">
        <IconButton label={`New session in ${project.name}`} tooltip="New session" onClick={handleNewSession}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
        <ProjectActionsMenu
          ref={menuRef}
          name={project.name}
          inTable={inTable}
          onRename={handleRename}
          onOpenSettings={handleOpenSettings}
          onDelete={handleDeleteRequest}
        />
      </span>
      <ProjectSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        project={project}
        host={host}
        returnFocusTo={returnFocusTo ?? menuRef}
        onSave={handleSaveSettings}
      />
      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title="Are you sure you want to delete this project?"
        description={
          hasWorktrees
            ? `Its sessions and their conversations are deleted, as are the worktrees of its forks, with any uncommitted changes in them. ${folderStays} This can't be undone.`
            : `Its sessions and their conversations are deleted. ${folderStays} This can't be undone.`
        }
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        returnFocusTo={returnFocusTo ?? menuRef}
      />
    </>
  );
}
