import type { ReactNode } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// The foot of a dialog that a demo draws, as every dialog of the app has it: Cancel (onCancel) and
// then the near-black button that does what the dialog is for (action), which submits its form, at
// the bottom right, or Cancel alone where the dialog only asks you to pick. children go before them.
interface DialogFootProps {
  action?: string;
  children?: ReactNode;
  onCancel: () => void;
}

export function DialogFoot({ action, children, onCancel }: DialogFootProps) {
  function handleCancel() {
    onCancel();
  }

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
      {children && <div className="min-w-0 flex-1 pl-1">{children}</div>}
      <button type="button" onClick={handleCancel} className={DIALOG_BUTTONS.secondary}>
        Cancel
      </button>
      {action && (
        <button type="submit" className={DIALOG_BUTTONS.primary}>
          {action}
        </button>
      )}
    </div>
  );
}
