import { useRef, useState, type createRef } from 'react';
import { Plus } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import type { ProjectHost } from '@/lib/bridge';
import { ProjectActionsMenu } from './components/ProjectActionsMenu';

// What you can do to a project (name, on the host host, if it's on one) at the end of its row,
// the same wherever it has one: a + that starts a session in it (onNewSession), which says
// "New session" when you point at it, and the ⋮ menu (ProjectActionsMenu). Rename there has the
// row turn the name into a field (onRename); Project settings opens the project's page on them
// (onOpenSettings); and Delete project asks first (ConfirmDialog), then calls onDelete, and when
// any of its sessions are forks with worktrees of their own (hasWorktrees), says those go too.
// The dialog gives the focus to returnFocusTo as it closes, such as the row's own button, or
// without one, to the ⋮.
//
// Its look: two quiet 24px buttons (IconButton), 2px apart. In a table's row (inTable), the
// menu opens under the ⋮ rather than beside it.
interface ProjectActionsProps {
  name: string;
  host?: ProjectHost;
  hasWorktrees: boolean;
  inTable?: boolean;
  returnFocusTo?: ReturnType<typeof createRef<HTMLElement>>;
  onNewSession: () => void;
  onRename: () => void;
  onOpenSettings: () => void;
  onDelete: () => void;
}

export function ProjectActions({
  name,
  host,
  hasWorktrees,
  inTable = false,
  returnFocusTo,
  onNewSession,
  onRename,
  onOpenSettings,
  onDelete,
}: ProjectActionsProps) {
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
    onOpenSettings();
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
        <IconButton label={`New session in ${name}`} tooltip="New session" onClick={handleNewSession}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
        <ProjectActionsMenu
          ref={menuRef}
          name={name}
          inTable={inTable}
          onRename={handleRename}
          onOpenSettings={handleOpenSettings}
          onDelete={handleDeleteRequest}
        />
      </span>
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
