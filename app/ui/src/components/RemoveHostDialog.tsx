import type { createRef } from 'react';
import { ConfirmDialog } from '@/components/common/dialog/ConfirmDialog';

// Asks before a container or a host (name) is removed from the app, from its row in the
// sidebar (HostRow) or on the Hosts page (HostActionsMenu), saying that its projects go too
// when it has any (hasProjects), and that nothing on it changes. Remove calls onRemove.
interface RemoveHostDialogProps {
  name: string;
  hasProjects: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRemove: () => void;
  returnFocusTo?: ReturnType<typeof createRef<HTMLElement>>;
}

export function RemoveHostDialog({ name, hasProjects, open, onOpenChange, onRemove, returnFocusTo }: RemoveHostDialogProps) {
  function handleConfirm() {
    onRemove();
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Remove ${name}?`}
      description={
        hasProjects
          ? `This removes ${name} from Floqix, with its projects and their sessions. Nothing on ${name} changes.`
          : `This removes ${name} from Floqix. Nothing on ${name} changes.`
      }
      confirmLabel="Remove"
      onConfirm={handleConfirm}
      returnFocusTo={returnFocusTo}
    />
  );
}
