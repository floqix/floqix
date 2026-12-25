import type { KeyboardEvent, ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// Project settings in a demo, drawn in place rather than over the page, as the app's dialogs
// (Dialog) are: its title, the ✕, what it holds (children), and Cancel and Save, each of
// which closes it (onClose), as Escape does.
interface DemoDialogProps {
  onClose: () => void;
  children: ReactNode;
}

export function DemoDialog({ onClose, children }: DemoDialogProps) {
  function handleClose() {
    onClose();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    onClose();
  }

  return (
    <section aria-label="Project settings" onKeyDown={handleKeyDown} className="relative flex w-full max-w-[420px] flex-col rounded-[10px] border border-border-overlay bg-popover text-foreground shadow-popover">
      <button
        type="button"
        onClick={handleClose}
        aria-label="Close dialog"
        className="absolute top-3 right-3 inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground"
      >
        <X size={16} aria-hidden="true" />
      </button>
      <h4 className="p-5 pr-12 pb-4 text-body font-semibold">Project settings</h4>
      {children}
      <div className="flex items-center justify-end gap-2 p-4 pt-3">
        <button type="button" onClick={handleClose} className={DIALOG_BUTTONS.secondary}>
          Cancel
        </button>
        <button type="button" onClick={handleClose} className={DIALOG_BUTTONS.primary}>
          Save
        </button>
      </div>
    </section>
  );
}
