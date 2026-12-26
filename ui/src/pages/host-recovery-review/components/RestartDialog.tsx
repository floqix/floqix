import { useRef, useState, type RefObject } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { StepLine } from '@/components/StepLine';
import type { DemoHost } from '../lib/demoHost';
import { DemoWords } from '../lib/demoWords';
import { CommandLine } from './CommandLine';
import { DemoOnlyButton } from './DemoOnlyButton';
import { StopsNote } from './StopsNote';

// Asks before restarting what runs Claude on a host, saying what that stops and what it keeps.
// While the app can't reach the host, it has the command to run there instead, and once that
// has run, the app connects by itself and the dialog says so. onRestarted follows a restart.
// Its last button has focus as it opens, as the app's ConfirmDialog has it, and what it was
// opened from (returnFocusTo) once it closes.
interface RestartDialogProps {
  host: DemoHost;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: RefObject<HTMLElement | null>;
  onRestarted: () => void;
}

export function RestartDialog({ host, open, onOpenChange, returnFocusTo, onRestarted }: RestartDialogProps) {
  const lastButtonRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      focusOnOpen={lastButtonRef}
      returnFocusTo={returnFocusTo}
      title={`Restart the ${host.words.runner}?`}
      description={
        host.words.noun === 'container'
          ? 'Everything in it stays: the projects, what Claude installed, and its sign-in and history.'
          : "Its projects, and Claude's sign-in and history, stay as they are."
      }
    >
      <RestartBody host={host} lastButtonRef={lastButtonRef} onOpenChange={onOpenChange} onRestarted={onRestarted} />
    </Dialog>
  );
}

// The dialog's body, which goes by whether the app could reach the host as it opened.
interface RestartBodyProps {
  host: DemoHost;
  lastButtonRef: RefObject<HTMLButtonElement | null>;
  onOpenChange: (open: boolean) => void;
  onRestarted: () => void;
}

function RestartBody({ host, lastButtonRef, onOpenChange, onRestarted }: RestartBodyProps) {
  const { name, startCommand, restartCommand } = host.words;
  const [byHand] = useState(host.isOffline() && startCommand !== undefined);
  const back = byHand && !host.isOffline();

  function handleRestart() {
    onOpenChange(false);
    onRestarted();
    if (host.problem() === 'stopped') host.start();
    else host.restart();
  }

  return (
    <>
      <div className="flex min-h-0 flex-col items-start gap-2 overflow-y-auto px-5 pt-0 pb-3">
        {back ? (
          <div role="status">
            <StepLine state="done" title={`${DemoWords.theRunner(host.words)} is running again`} detail="The app is connected to it" />
          </div>
        ) : byHand ? (
          <>
            <p className="text-control text-foreground">The app can't reach {name}, so run this there:</p>
            <CommandLine command={restartCommand} />
            <DemoOnlyButton host={host} />
          </>
        ) : (
          <StopsNote host={host} />
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button ref={byHand ? lastButtonRef : undefined} type="button" className={back ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
            {back ? 'Done' : byHand ? 'Close' : 'Cancel'}
          </button>
        </DialogClose>
        {!byHand && (
          <button ref={lastButtonRef} type="button" onClick={handleRestart} className={DIALOG_BUTTONS.primary}>
            Restart
          </button>
        )}
      </div>
    </>
  );
}
