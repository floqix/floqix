import { useRef, useState, type ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { RenameField } from '@/components/common/RenameField';
import { ProjectSettingsDialog } from '@/components/project-settings-dialog/ProjectSettingsDialog';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';
import type { Project } from '@/lib/bridge';
import { ProjectMenu } from './components/ProjectMenu';

// A project in the sidebar's Projects section: its row, and under it while it's open
// (open) its sessions (children), rows as in the Sessions section, 14px in. A click on the
// row folds the sessions away or brings them back (onToggle). The row shows the chevron
// that says which, then the project's name (name), whose folder (path) shows when you
// point at it, and at its end a + that starts a session in the project (onNewSession) and
// the ⋮ menu (ProjectMenu). Rename there turns the name into a field (RenameField), which
// reports through onRename(name); Project settings opens them in a dialog
// (ProjectSettingsDialog), with the limit on its concurrent sessions
// (maxConcurrentSessions), which reports what you save through onSaveSettings; and Delete
// project asks first (ConfirmDialog), then calls onDelete, and when any of its sessions are
// forks with worktrees of their own (hasWorktrees), says those go too. While any of its
// sessions are unread, or wait on you to allow something (unread, how many), the name is
// semibold and near-black, as such a session's title is (see SidebarTab), and their number
// shows after it, before the + (UnreadCount), folded or not, as the user picked in a design
// review. Screen readers hear the number after the name.
//
// While the project is folded, its row lights up as Claude starts on a task in one of its
// sessions (taskStartedAt, when it last did), in place of the session's own, which doesn't
// show then (see SidebarTab).
//
// A project on a host has the host's name (host) in a badge at the end of its name, as
// the user picked in a design review: a round-ended outline 16px tall, 6px in at the
// sides, of 10px medium near-black text, taking up to half the row and truncated with …
// when it's longer. Pointing at the row says the folder is on the host, and so does what
// screen readers hear.
//
// Its look, with the chevron always there and no icon, as the user asked: a 32px row of
// 14px medium text in the grey of an unselected tab's title, 10px in from its start, the
// 14px chevron (CollapseChevron) 8px before the name, pointing down while open and right
// while folded, turning over 150ms. Pointing at the row darkens the name and, with a
// mouse only, tints the row 4%, at once; keyboard focus in it shows the tint alone, with
// no focus ring. The + and ⋮ are quiet 24px buttons (IconButton) 4px in from the row's
// end and 2px apart, always there; the name stops short of them. The + says "New session"
// when you point at it.
interface ProjectItemProps {
  name: string;
  path: string;
  host?: string;
  maxConcurrentSessions?: number;
  open: boolean;
  unread?: number;
  taskStartedAt?: number;
  hasWorktrees?: boolean;
  onToggle: () => void;
  onNewSession: () => void;
  onRename: (name: string) => void;
  onSaveSettings: (settings: Pick<Project, 'name' | 'maxConcurrentSessions'>) => void;
  onDelete: () => void;
  children?: ReactNode;
}

export function ProjectItem({
  name,
  path,
  host,
  maxConcurrentSessions,
  open,
  unread = 0,
  taskStartedAt = 0,
  hasWorktrees = false,
  onToggle,
  onNewSession,
  onRename,
  onSaveSettings,
  onDelete,
  children,
}: ProjectItemProps) {
  const [renaming, setRenaming] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const rowRef = useRef<HTMLButtonElement>(null);

  function handleToggle() {
    onToggle();
  }

  function handleNewSession() {
    onNewSession();
  }

  function handleRenameStart() {
    setRenaming(true);
  }

  function handleRename(newName: string) {
    setRenaming(false);
    onRename(newName);
  }

  function handleRenameCancel() {
    setRenaming(false);
  }

  function handleOpenSettings() {
    setSettingsOpen(true);
  }

  function handleSaveSettings(settings: Pick<Project, 'name' | 'maxConcurrentSessions'>) {
    onSaveSettings(settings);
  }

  function handleDeleteRequest() {
    setConfirmingDelete(true);
  }

  function handleDeleteConfirm() {
    setConfirmingDelete(false);
    onDelete();
  }

  const where = host ? `${name} sessions, on ${host}` : `${name} sessions`;
  const folderStays = host ? `The project's folder on ${host} stays as it is.` : "The project's folder stays as it is.";

  return (
    <div className="flex flex-col">
      <div
        data-project-row=""
        className="group/project relative flex h-8 w-full shrink-0 rounded-lg has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
      >
        {!open && <ArrivalGlow at={taskStartedAt} intoView />}
        {renaming ? (
          <div className="flex h-8 min-w-0 flex-1 items-center gap-2 pr-1 pl-2.5 text-foreground">
            <CollapseChevron open={open} />
            <RenameField currentName={name} onRename={handleRename} onCancel={handleRenameCancel} />
          </div>
        ) : (
          <>
            <button
              ref={rowRef}
              type="button"
              aria-expanded={open}
              aria-label={unread > 0 ? `Toggle ${where}, ${unread} unread` : `Toggle ${where}`}
              title={host ? `${path} on ${host}` : path}
              onClick={handleToggle}
              className="flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-[58px] pl-2.5 text-left text-label font-medium text-muted-foreground outline-none group-hover/project:text-foreground"
            >
              <CollapseChevron open={open} animated />
              <span className={`min-w-0 flex-1 truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{name}</span>
              {unread > 0 && <UnreadCount count={unread} />}
              {host && (
                <span
                  aria-hidden="true"
                  className="inline-flex h-4 max-w-1/2 min-w-0 shrink items-center overflow-hidden rounded-full border border-border px-1.5 text-micro font-medium whitespace-nowrap text-foreground"
                >
                  <span className="truncate">{host}</span>
                </span>
              )}
            </button>
            <span className="absolute inset-y-0 right-1 flex items-center gap-0.5">
              <IconButton label={`New session in ${name}`} tooltip="New session" onClick={handleNewSession}>
                <Plus size={14} aria-hidden="true" />
              </IconButton>
              <ProjectMenu name={name} onRename={handleRenameStart} onOpenSettings={handleOpenSettings} onDelete={handleDeleteRequest} />
            </span>
          </>
        )}
      </div>
      {open && <div className="ml-3.5 py-1">{children}</div>}
      <ProjectSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        project={{ name, path, maxConcurrentSessions }}
        host={host}
        returnFocusTo={rowRef}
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
        returnFocusTo={rowRef}
      />
    </div>
  );
}
