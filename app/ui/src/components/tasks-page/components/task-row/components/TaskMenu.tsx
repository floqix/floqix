import { memo, useRef, useState } from 'react';
import { CheckCircle, CircleDashed, Pencil, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { Task } from '@/lib/bridge';
import type { TaskContents } from '@/lib/interfaces/TaskContents';
import { TaskFields } from '@/lib/task-fields/taskFields';

// The ⋮ at the end of a task's row and the menu it opens, as the user picked from a design
// review: Edit, which opens the task's page (onOpen); Mark as done, or Mark as not done
// once it's done (onChange); then, below a line, Delete task, which asks first
// (onDelete). A task marked as not done goes to No status rather than To do, which would
// have Claude pick it up again.
//
// Edit waits until the menu has faded out before it opens the page, as a session's Rename
// does (see TabMenu), as the menu would otherwise take the keyboard back from the page's
// description.
//
// Its look: the quiet 24px button (IconButton) with lucide's vertical ellipsis, as a
// project's in the sidebar, and the menu 4px under it, its right edge on the button's,
// drawn as the app's menus are (see menuStyles).
//
// Drawn again only when the task changes, rather than at each step of a drag, as the row's
// menus are (see FieldCells).
interface TaskMenuProps {
  task: Task;
  onOpen: (id: number) => void;
  onChange: (ids: number[], changes: Partial<TaskContents>) => void;
  onDelete: (ids: number[]) => void;
}

export const TaskMenu = memo(function TaskMenu({ task, onOpen, onChange, onDelete }: TaskMenuProps) {
  const [confirming, setConfirming] = useState(false);
  // Whether Edit was chosen, for when the menu has gone.
  const editChosen = useRef(false);
  const done = task.status === 'done';

  function handleEdit() {
    editChosen.current = true;
  }

  function handleToggleDone() {
    onChange([task.id], { status: done ? 'none' : 'done' });
  }

  function handleDeleteRequest() {
    setConfirming(true);
  }

  function handleConfirm() {
    setConfirming(false);
    onDelete([task.id]);
  }

  // Once the menu has gone, Radix puts focus back on the ⋮. After Edit, it's the page's to
  // take instead, and after Delete task, the dialog's that asks.
  function handleCloseAutoFocus(event: Event) {
    if (editChosen.current) {
      editChosen.current = false;
      event.preventDefault();
      onOpen(task.id);
      return;
    }
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <IconButton label={`Actions for ${TaskFields.displayId(task)}`}>
            <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
          </IconButton>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={4}
            collisionPadding={8}
            onCloseAutoFocus={handleCloseAutoFocus}
            className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
          >
            <DropdownMenu.Item onSelect={handleEdit} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
              <Pencil size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              <span className="min-w-0 truncate">Edit</span>
            </DropdownMenu.Item>
            <DropdownMenu.Item onSelect={handleToggleDone} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
              {done ? (
                <CircleDashed size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              ) : (
                <CheckCircle size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              )}
              <span className="min-w-0 truncate">{done ? 'Mark as not done' : 'Mark as done'}</span>
            </DropdownMenu.Item>
            <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
            <DropdownMenu.Item onSelect={handleDeleteRequest} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
              <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              <span className="min-w-0 truncate">Delete task</span>
            </DropdownMenu.Item>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Are you sure you want to delete this task?"
        description="This can't be undone."
        confirmLabel="Delete"
        onConfirm={handleConfirm}
      />
    </>
  );
});
