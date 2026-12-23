import { useState } from 'react';
import { Trash } from '@mynaui/icons-react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';
import { IconButton } from '@/components/common/IconButton';

// The trash on a task on the Tasks page, as on a task's row in the sidebar (see TaskRow):
// the quiet 24px button with Myna's trash, which says "Delete task" when you point at it,
// and asks first, in the same popup, then calls onDelete. Whoever draws it shows it while
// you point at the task.
interface TaskDeleteButtonProps {
  onDelete: () => void;
}

export function TaskDeleteButton({ onDelete }: TaskDeleteButtonProps) {
  const [confirming, setConfirming] = useState(false);

  function handleClick() {
    setConfirming(true);
  }

  function handleConfirm() {
    setConfirming(false);
    onDelete();
  }

  return (
    <>
      <IconButton label="Delete task" tooltip="Delete task" onClick={handleClick}>
        <Trash size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
      </IconButton>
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
