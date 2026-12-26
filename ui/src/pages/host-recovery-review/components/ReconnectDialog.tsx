import { useEffect, useRef, useState, type RefObject } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS, DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../lib/demoHost';
import { DemoWords } from '../lib/demoWords';
import { ReconnectCheck } from '../lib/reconnectCheck';
import { DemoOnlyButton } from './DemoOnlyButton';
import { ReconnectSteps } from './ReconnectSteps';
import { StopsNote } from './StopsNote';

// Reconnect, wherever a host shows: the check of what has to work there (ReconnectSteps), and
// once it all does, what became of the sessions, with Continue for those that were cut off, or
// when it found nothing wrong, a restart, for what a check can't see. Closing it gives focus
// back to the menu it was opened from, if it was (returnFocusTo).
interface ReconnectDialogProps {
  host: DemoHost;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnFocusTo: RefObject<HTMLElement | null>;
}

export function ReconnectDialog({ host, open, onOpenChange, returnFocusTo }: ReconnectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} title={`Reconnect ${host.words.name}`} returnFocusTo={returnFocusTo}>
      <ReconnectBody host={host} onOpenChange={onOpenChange} />
    </Dialog>
  );
}

// The dialog's body, which the check starts afresh in each time the dialog opens.
interface ReconnectBodyProps {
  host: DemoHost;
  onOpenChange: (open: boolean) => void;
}

function ReconnectBody({ host, onOpenChange }: ReconnectBodyProps) {
  const check = ReconnectCheck.useReconnectCheck(host, false);
  const continueRef = useRef<HTMLButtonElement>(null);
  // Whether something was wrong there as the dialog opened, and whether the app couldn't reach it.
  const [before] = useState({ wrong: host.problem() !== undefined, offline: host.isOffline() });
  const cutOff = host.sessions().cutOff().length;
  const works = check.allWork();

  useEffect(() => {
    if (works) continueRef.current?.focus();
  }, [works]);

  function handleContinue() {
    host.continueAll();
    onOpenChange(false);
  }

  return (
    <>
      <div className="flex min-h-0 flex-col gap-3 overflow-y-auto px-5 pt-0 pb-3 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ReconnectSteps host={host} check={check} inDialog />
        <div role="status">{works && <Outcome host={host} wasWrong={before.wrong} wasOffline={before.offline} />}</div>
        <div className="empty:hidden">
          <DemoOnlyButton host={host} />
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-1">
        <DialogClose asChild>
          <button ref={works && cutOff === 0 ? continueRef : undefined} type="button" className={works && cutOff === 0 ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
            {works ? (cutOff === 0 ? 'Done' : 'Not now') : 'Close'}
          </button>
        </DialogClose>
        {works && cutOff > 0 && (
          <button ref={continueRef} type="button" onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
            Continue {DemoWords.sessions(cutOff)}
          </button>
        )}
      </div>
    </>
  );
}

// What became of the sessions there, once Claude works again, or that nothing was wrong
// (wasWrong), with a restart for what the check can't see. A host the app couldn't reach
// (wasOffline) that cut nothing off worked on meanwhile.
interface OutcomeProps {
  host: DemoHost;
  wasWrong: boolean;
  wasOffline: boolean;
}

function Outcome({ host, wasWrong, wasOffline }: OutcomeProps) {
  const { name, runner } = host.words;
  const cutOff = host.sessions().cutOff().length;
  const wentOn = host.sessions().wentOn().length;

  function handleRestart() {
    host.restart();
  }

  return (
    <div className="flex flex-col items-start gap-2 border-t border-divider pt-3">
      <p className="text-control font-medium text-foreground">{wasWrong ? `Claude works on ${name} again.` : `Everything works on ${name}.`}</p>
      {wasWrong && !wasOffline && wentOn > 0 && <p className="text-small-relaxed text-muted-foreground">Your messages went again in {DemoWords.sessions(wentOn)}.</p>}
      {cutOff > 0 && (
        <p className="text-small-relaxed text-muted-foreground">
          Claude was cut off in the middle of {DemoWords.sessions(cutOff)}. Continue asks it to go on from where it stopped, which can repeat its last step.
        </p>
      )}
      {wasOffline && cutOff === 0 && <p className="text-small-relaxed text-muted-foreground">Claude worked on meanwhile, so nothing stopped.</p>}
      {!wasWrong && (
        <>
          <p className="text-small-relaxed text-muted-foreground">If Claude still has problems there, try restarting the {runner}.</p>
          <StopsNote host={host} />
          <button type="button" onClick={handleRestart} className={DIALOG_BUTTONS_SMALL.secondary}>
            Restart {runner}
          </button>
        </>
      )}
    </div>
  );
}
