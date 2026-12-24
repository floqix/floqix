import { useRef, useState } from 'react';
import { CheckCircle, Circle, Pencil, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { MenuFocus } from '@/components/sidebar/lib/menuFocus';
import { TaskFields } from '@/components/tasks-page/lib/taskFields';
import type { Task } from '@/lib/bridge';

// The ⋮ at the end of a task's row and the menu it opens, drawn as a project's in the
// sidebar is (ProjectMenu): Edit, which opens the task on its own page (onEdit), Mark as
// done, or Mark as to do once it's done (onStatusChange), then below a line, Delete task,
// which asks first (onDelete).
//
// Edit waits until the menu has faded out before it opens the task, as a session's Rename
// does (see TabMenu): the menu would otherwise take the keyboard back from the
// description.
interface TaskMenuProps {
  task: Task;
  onEdit: () => void;
  onStatusChange: (status: Task['status']) => void;
  onDelete: () => void;
}

export function TaskMenu({ task, onEdit, onStatusChange, onDelete }: TaskMenuProps) {
  const [confirming, setConfirming] = useState(false);
  // Whether Edit was chosen, for when the menu has gone.
  const editChosen = useRef(false);
  const done = task.status === 'done';

  function handleEdit() {
    editChosen.current = true;
  }

  function handleToggleDone() {
    onStatusChange(done ? 'todo' : 'done');
  }

  function handleDeleteRequest() {
    setConfirming(true);
  }

  function handleConfirm() {
    setConfirming(false);
    onDelete();
  }

  function handleCloseAutoFocus(event: Event) {
    if (editChosen.current) {
      editChosen.current = false;
      event.preventDefault();
      onEdit();
      return;
    }
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <IconButton label={`Actions for ${TaskFields.key(task)}`}>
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
              Edit
            </DropdownMenu.Item>
            <DropdownMenu.Item onSelect={handleToggleDone} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
              {done ? <Circle size={15} aria-hidden="true" /> : <CheckCircle size={15} aria-hidden="true" />}
              {done ? 'Mark as to do' : 'Mark as done'}
            </DropdownMenu.Item>
            <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
            <DropdownMenu.Item onSelect={handleDeleteRequest} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
              <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              Delete task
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
}
