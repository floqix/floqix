import { useCallback, useRef, useState, type RefCallback } from 'react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { RenameField } from '@/components/common/RenameField';
import { ReorderGrip } from '@/components/common/reorder-list/ReorderList';
import { StatusIndicator } from '@/components/status-indicator/StatusIndicator';
import { IdSource } from '@/lib/idSource';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import type { ReorderHandle } from '@/lib/interfaces/ReorderHandle';
import { SessionStates } from '@/lib/session-state/sessionStates';
import { DeleteButton } from './components/DeleteButton';
import { MarkUnreadButton } from './components/MarkUnreadButton';
import { MessageAge } from './components/MessageAge';
import { TabMenu } from './components/TabMenu';

// One tab in the sidebar: what Claude is doing in it (StatusIndicator: working, waiting
// on you to allow or deny something (asking), waiting its turn to run while its project
// runs as many sessions as it may (waiting), whether its latest answer was an error,
// failed, or is unread), the tab's title, and how long since you last sent it a message
// (lastMessageAt, a Date.now() time, or undefined before the first; see MessageAge). A
// click selects the tab through onSelect, which also marks it read; the page keeps which
// tab is selected, and what Claude is doing in each.
//
// Pointing at the row shows a trash button at its end in the time's place
// (DeleteButton, SidebarTab.css), and a right-click opens a menu with Rename and Delete
// session (TabMenu). The right-click also selects the tab, as a click does, so the
// session you rename or delete is the one you're in, as the user asked. Deleting asks
// first (ConfirmDialog) and then calls onDelete. For the tab of a fork with a worktree of
// its own (hasWorktree), the dialog says the worktree goes too.
// Once the tab is read, unless Claude is at work in it or it waits its turn, its status
// indicator is also a button (MarkUnreadButton, laid over it) that marks it unread again
// through onMarkUnread; pointing at it turns the dot into the indicator the tab would get,
// the green check, while the red alert of a tab whose latest answer was an error stays as
// it is, as it shows whether the tab is read or not (see StatusIndicator). An unread tab's
// indicator is no button, so a click on it, as anywhere else on the row, selects the tab.
// Renaming turns the title into a field to type the new name into (RenameField), once
// the menu has faded out (TabMenu), and calls onRename(name) once you've given it one.
// The row then lights up in the blue that selected the name and fades back over a
// second (SidebarTab.css), as the user picked in a design review, so you see the new
// name took; keeping the old one, with Escape, doesn't.
//
// The row lights up in that blue as Claude starts on the session's task too (taskStartedAt,
// when it last did), together with the task's own row on the Tasks page, and comes into
// view (ArrivalGlow), as the user picked in a design review, so you see which session has
// the task.
//
// The row's button is also where a drag to reorder the tabs starts (dragHandle, the
// props SessionList's ReorderList hands it). While there are others to move it past
// (reorderable), the pointer over it is an open hand, closing while pressed; and while
// it's being dragged (reordering), its grip icon (ReorderGrip) shows at the row's end in
// place of the time and the trash, and the row keeps the look of one you point at, the
// 4% tint and the dark title, as the pointer stays on it while it moves (ReorderList's
// layer takes the pointer meanwhile).
//
// Pointing at the row tints it 4% and darkens the title at once, with no fade; the
// selected tab keeps a 7% tint and the dark title. Keyboard focus in the row shows the
// 4% tint and leaves the title grey, with no focus ring. The pointer is a hand over the
// row. The colours are explained in Sidebar.tsx.
//
// While the tab is unread, its title is semibold and near-black too, as the user picked
// in a design review, so an answer you haven't opened stands out in a long list, as
// unread conversations do in Element's and Mattermost's sidebars. The project and the
// section it's in are semibold meanwhile too, and say how many of theirs are unread
// (ProjectItem, SectionHeading). So is it, and so do they, while Claude waits on you to
// allow or deny something (asking), as the user asked, so a question you'd miss behind a
// spinner stands out as a finished tab does.
//
// While Claude works, nothing sweeps across the title, as the user asked. With a time
// to show, the title stops 36px short of the row's end, so the two never meet, and the
// same while the trash shows. The time is part of the row's button, so a click on it
// selects the tab too. Screen readers hear just the title.
//
// The log of when the page hung says which session's row you clicked by its ID (id), as
// its title is yours (see PressedElement).
interface SidebarTabProps {
  id: number;
  title: string;
  selected: boolean;
  working?: boolean;
  asking?: boolean;
  waiting?: PositionInLine;
  failed?: boolean;
  unread?: boolean;
  lastMessageAt?: number;
  taskStartedAt?: number;
  hasWorktree?: boolean;
  reordering?: boolean;
  reorderable?: boolean;
  dragHandle?: ReorderHandle;
  onSelect: () => void;
  onRename: (name: string) => void;
  onDelete: () => void;
  onMarkUnread: () => void;
}

export function SidebarTab({
  id,
  title,
  selected,
  working,
  asking,
  waiting,
  failed,
  unread,
  lastMessageAt,
  taskStartedAt = 0,
  hasWorktree = false,
  reordering = false,
  reorderable = false,
  dragHandle = {},
  onSelect,
  onRename,
  onDelete,
  onMarkUnread,
}: SidebarTabProps) {
  const [renaming, setRenaming] = useState(false);
  // The glow of the latest name the tab was given here, until it fades, with an ID of its
  // own, so each new one lights the row up again (glowIdSource).
  const glowIdSource = IdSource.useIdSource();
  const [glowId, setGlowId] = useState<number>();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const selectRef = useRef<HTMLButtonElement>(null);
  const { ref: dragRef, ...dragProps } = dragHandle;
  // The row's button is both where the delete dialog returns focus and where a drag
  // starts.
  const setSelectRef = useCallback<RefCallback<HTMLButtonElement>>(
    (node) => {
      selectRef.current = node;
      dragRef?.(node);
    },
    [dragRef],
  );

  function handleClick() {
    onSelect();
  }

  // A right-click, or the keyboard's menu key, on the row. TabMenu opens its menu after
  // this, as nothing here stops it.
  function handleContextMenu() {
    onSelect();
  }

  function handleRenameStart() {
    setRenaming(true);
  }

  function handleRename(name: string) {
    setRenaming(false);
    setGlowId(glowIdSource.newId());
    onRename(name);
  }

  function handleRenameCancel() {
    setRenaming(false);
  }

  function handleGlowEnd() {
    setGlowId(undefined);
  }

  function handleDeleteRequest() {
    setConfirmingDelete(true);
  }

  function handleDeleteConfirm() {
    setConfirmingDelete(false);
    onDelete();
  }

  const state = SessionStates.of({ asking, waiting, working, failed, unseen: unread });
  // An answer you haven't opened, or a question for you, which the title stands out for.
  const needsYou = unread || asking;
  // The row's tint: 7% while selected, otherwise 4% while it's dragged, while keyboard
  // focus is in it, or while you point at it with a mouse (SidebarTab.css).
  const tint = selected ? 'bg-interactive-active' : reordering ? 'bg-interactive-hover' : 'has-[:focus-visible]:bg-interactive-hover';

  if (renaming) {
    return (
      <div className={`relative flex h-8 w-full shrink-0 items-center gap-1.5 rounded-lg pr-1 pl-1.5 ${tint}`}>
        <StatusIndicator state={state} positionInLine={waiting} />
        <RenameField
          currentName={title}
          roomAtEnd={Boolean(lastMessageAt)}
          onRename={handleRename}
          onCancel={handleRenameCancel}
        />
        {lastMessageAt && <MessageAge at={lastMessageAt} />}
      </div>
    );
  }

  return (
    <>
      <TabMenu title={title} onRename={handleRenameStart} onDelete={handleDeleteRequest}>
        <div
          data-tab-row=""
          data-logged-as={`session ${id}`}
          data-selected={selected ? '' : undefined}
          onContextMenu={handleContextMenu}
          className={`group/tab relative flex h-8 w-full shrink-0 rounded-lg ${tint}`}
        >
          {/* Under the row's button, which is placed over them, so the title stays as it is. */}
          {glowId !== undefined && <span key={glowId} aria-hidden="true" className="tab-renamed-glow" onAnimationEnd={handleGlowEnd} />}
          <ArrivalGlow at={taskStartedAt} intoView />
          <button
            ref={setSelectRef}
            type="button"
            data-tab-select=""
            aria-current={selected || undefined}
            aria-label={title}
            {...dragProps}
            onClick={handleClick}
            className={[
              'relative flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-lg pl-1.5 text-left text-label outline-none',
              reorderable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer',
              lastMessageAt ? 'pr-[36px]' : 'pr-2.5',
              selected || reordering ? 'text-foreground' : 'text-muted-foreground group-hover/tab:text-foreground',
            ].join(' ')}
          >
            {/* Hidden while the button over it is pointed at or has keyboard focus. */}
            <span className="flex group-has-[[data-read-mark]:hover]/tab:opacity-0 group-has-[[data-read-mark]_:focus-visible]/tab:opacity-0">
              <StatusIndicator state={state} positionInLine={waiting} />
            </span>
            <span className={`min-w-0 flex-1 truncate ${needsYou ? 'font-semibold text-foreground' : ''}`}>{title}</span>
            {lastMessageAt && <MessageAge at={lastMessageAt} />}
          </button>
          {!working && !waiting && !needsYou && (
            <span data-read-mark="" className="absolute top-1 left-1 flex">
              <MarkUnreadButton onMarkUnread={onMarkUnread}>
                <StatusIndicator state={failed ? SessionStates.FAILED : SessionStates.UNREAD} />
              </MarkUnreadButton>
            </span>
          )}
          {reordering ? (
            <span className="absolute inset-y-0 right-1 flex items-center">
              <ReorderGrip />
            </span>
          ) : (
            <span data-tab-actions="" className="absolute inset-y-0 right-1 flex items-center">
              <DeleteButton onDelete={handleDeleteRequest} />
            </span>
          )}
        </div>
      </TabMenu>
      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title="Are you sure you want to delete this session?"
        description={
          hasWorktree
            ? "Its conversation goes with it, and so does its worktree, with any uncommitted changes in it. This can't be undone."
            : "Its conversation goes with it, and this can't be undone."
        }
        confirmLabel="Delete"
        onConfirm={handleDeleteConfirm}
        returnFocusTo={selectRef}
      />
    </>
  );
}
