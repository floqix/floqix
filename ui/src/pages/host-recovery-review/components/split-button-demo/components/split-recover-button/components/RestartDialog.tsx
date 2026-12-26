import { useRef, type RefObject } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../../../../../lib/demo-host/demoHost';
import { StopsNote } from '../../../../StopsNote';

// Asks before restarting what runs Claude on a host, saying what that stops and what it keeps.
// Restart has the focus as it opens, as the app's ConfirmDialog has it, and what it was opened
// from (returnFocusTo) once it closes.
interface RestartDialogProps {
  host: DemoHost;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: RefObject<HTMLElement | null>;
}

export function RestartDialog({ host, open, onOpenChange, returnFocusTo }: RestartDialogProps) {
  const restartRef = useRef<HTMLButtonElement>(null);
  const { noun, runner } = host.words;

  function handleRestart() {
    onOpenChange(false);
    host.restart();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      focusOnOpen={restartRef}
      returnFocusTo={returnFocusTo}
      title={`Restart the ${runner}?`}
      description={
        noun === 'container'
          ? 'Everything in it stays: the projects, what Claude installed, and its sign-in and history.'
          : "Its projects, and Claude's sign-in and history, stay as they are."
      }
    >
      <div className="px-5 pt-0 pb-3">
        <StopsNote host={host} />
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button type="button" className={DIALOG_BUTTONS.secondary}>
            Cancel
          </button>
        </DialogClose>
        <button ref={restartRef} type="button" onClick={handleRestart} className={DIALOG_BUTTONS.primary}>
          Restart
        </button>
      </div>
    </Dialog>
  );
}
