import { useRef, useState, type ReactNode } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { RenameField } from '@/components/common/RenameField';
import { ProjectActions } from '@/components/project-actions/ProjectActions';
import { UnreadCount } from '@/components/sidebar/components/UnreadCount';
import type { ProjectHost } from '@/lib/bridge';

// A project in the sidebar's Projects section: its row, and under it while it's open
// (open) its sessions (children), rows as in the Sessions section, 14px in. A click on the
// row folds the sessions away or brings them back (onToggle). The row shows the chevron
// that says which, then the project's name (name), whose folder (path) shows when you
// point at it, and at its end its + and ⋮ (ProjectActions), which start a session in it
// (onNewSession), open its page (onOpenSettings), or delete it, which asks first (onDelete,
// hasWorktrees). Rename, in the ⋮'s menu, turns the name into a field (RenameField), which
// reports through onRename(name). While its page is open (selected), the row is marked as
// where you are, as a session's is. While any of its sessions are unread, or wait on you to
// allow something (unread, how many), the name is semibold and near-black, as such a
// session's title is (see SidebarTab), and their number shows after it, before the +
// (UnreadCount), folded or not, as the user picked in a design review. Screen readers hear
// the number after the name.
//
// While the project is folded, its row lights up as Claude starts on a task in one of its
// sessions (taskStartedAt, when it last did), in place of the session's own, which doesn't
// show then (see SidebarTab).
//
// A project on a host (host) has the host's name in a badge at the end of its name, as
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
// no focus ring. While its page is open, the name is near-black and the row filled with 7%,
// whatever points at it. The + and ⋮ are 4px in from the row's end, always there; the name
// stops short of them.
//
// The log of when the page hung says which project's row you clicked by its ID (id), as its
// name is yours (see PressedElement).
interface ProjectItemProps {
  id: number;
  name: string;
  path: string;
  host?: ProjectHost;
  open: boolean;
  selected: boolean;
  unread?: number;
  taskStartedAt?: number;
  hasWorktrees?: boolean;
  onToggle: () => void;
  onNewSession: () => void;
  onRename: (name: string) => void;
  onOpenSettings: () => void;
  onDelete: () => void;
  children?: ReactNode;
}

export function ProjectItem({
  id,
  name,
  path,
  host,
  open,
  selected,
  unread = 0,
  taskStartedAt = 0,
  hasWorktrees = false,
  onToggle,
  onNewSession,
  onRename,
  onOpenSettings,
  onDelete,
  children,
}: ProjectItemProps) {
  const [renaming, setRenaming] = useState(false);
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
    onOpenSettings();
  }

  function handleDelete() {
    onDelete();
  }

  const where = host ? `${name} sessions, on ${host.name}` : `${name} sessions`;

  return (
    <div className="flex flex-col">
      <div
        data-project-row=""
        data-logged-as={`project ${id}`}
        className={`group/project relative flex h-8 w-full shrink-0 rounded-lg ${
          selected ? 'bg-interactive-active' : 'has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover'
        }`}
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
              aria-current={selected ? 'page' : undefined}
              aria-label={unread > 0 ? `Toggle ${where}, ${unread} unread` : `Toggle ${where}`}
              title={host ? `${path} on ${host.name}` : path}
              onClick={handleToggle}
              className={`flex h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg pr-[58px] pl-2.5 text-left text-label font-medium outline-none ${
                selected ? 'text-foreground' : 'text-muted-foreground group-hover/project:text-foreground'
              }`}
            >
              <CollapseChevron open={open} animated />
              <span className={`min-w-0 flex-1 truncate ${unread > 0 ? 'font-semibold text-foreground' : ''}`}>{name}</span>
              {unread > 0 && <UnreadCount count={unread} />}
              {host && (
                <span
                  aria-hidden="true"
                  className="inline-flex h-4 max-w-1/2 min-w-0 shrink items-center overflow-hidden rounded-full border border-border px-1.5 text-micro font-medium whitespace-nowrap text-foreground"
                >
                  <span className="truncate">{host.name}</span>
                </span>
              )}
            </button>
            <span className="absolute inset-y-0 right-1 flex items-center">
              <ProjectActions
                name={name}
                host={host}
                hasWorktrees={hasWorktrees}
                returnFocusTo={rowRef}
                onNewSession={handleNewSession}
                onRename={handleRenameStart}
                onOpenSettings={handleOpenSettings}
                onDelete={handleDelete}
              />
            </span>
          </>
        )}
      </div>
      {open && <div className="ml-3.5 py-1">{children}</div>}
    </div>
  );
}
