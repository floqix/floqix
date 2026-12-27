import { useRef, type createRef, type ReactNode } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';

// A confirmation dialog, which asks before something can't be undone, such as deleting a
// session or a project, while open is set: the question (title) with what follows from it
// under it in grey (description), anything more it shows (children), such as a list of
// what changes, then Cancel and a red button (confirmLabel, such as "Delete"). The red
// button calls onConfirm; Cancel, the ✕, Escape or a click outside close it through
// onOpenChange(false), and nothing happens.
//
// While busy, as when what it asks about is under way, every button is disabled and it
// won't close, and screen readers hear busyLabel, such as "Rolling back…". The red button
// is disabled while confirmDisabled, such as until what it asks about is known. error,
// when there is one, says in red what kept it from happening, over the buttons.
//
// It's drawn for something that can't be undone: the confirm button red, and Cancel
// rather than No, 8px apart at the bottom right (see Dialog for the rest). What it shows
// besides sits 20px in from the panel's sides, 12px over the error or the buttons, and
// scrolls when it's long, with a thin scrollbar; the error is 11px. The red button has
// focus when it opens, so Enter confirms, unless it's disabled then: Cancel has it
// instead. When it closes, focus goes back as Dialog says, returnFocusTo being, say, the
// row it was opened from.
interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: ReactNode;
  onConfirm: () => void;
  returnFocusTo?: ReturnType<typeof createRef<HTMLElement>>;
  children?: ReactNode;
  busy?: boolean;
  busyLabel?: string;
  confirmDisabled?: boolean;
  error?: string;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  returnFocusTo,
  children,
  busy = false,
  busyLabel,
  confirmDisabled = false,
  error,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  function handleOpenChange(next: boolean) {
    if (busy && !next) return;
    onOpenChange(next);
  }

  function handleConfirm() {
    onConfirm();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={title}
      description={description}
      closeDisabled={busy}
      focusOnOpen={busy || confirmDisabled ? cancelRef : confirmRef}
      returnFocusTo={returnFocusTo}
    >
      {children && (
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
          {children}
        </div>
      )}
      {busy && busyLabel && (
        <span role="status" aria-live="polite" className="sr-only">
          {busyLabel}
        </span>
      )}
      {error && (
        <div className="px-5 pt-0 pb-3">
          <p role="alert" className="text-caption text-destructive">
            {error}
          </p>
        </div>
      )}
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button ref={cancelRef} type="button" disabled={busy} className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
        </DialogClose>
        <button ref={confirmRef} type="button" disabled={busy || confirmDisabled} onClick={handleConfirm} className={DIALOG_BUTTONS.destructive}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
