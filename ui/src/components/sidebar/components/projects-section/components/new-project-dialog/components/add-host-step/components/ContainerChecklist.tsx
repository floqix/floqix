import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ClaudeSignInPanel } from '@/components/claude-sign-in-panel/ClaudeSignInPanel';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import type { Host } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';

// Add a container's page, as the user picked in a design review: numbered steps, all there
// from the start, each ticking itself off as it's done, with nothing to press between them.
// First come the steps that get the container running and connected to (children, as many
// as startSteps), which are different on the local machine (LocalSetupSteps) and on a
// remote host (RemoteSetupSteps); then signing Claude in there (ClaudeSignInPanel), which
// waits, greyed out, until there's a container to sign in on.
//
// Once the app has connected to the container, reach says how it reaches it (see HostLine),
// and the container, called name, is added at once (onAdd), so it stays added however the
// dialog goes on, and claude there is asked whether it's signed in. When it is, all is
// done: New project on the container lights up and takes the focus, and goes on to the
// project there (onContinue).
//
// Its look: the steps 20px in from the dialog's sides, scrolling with a thin scrollbar when
// they're taller than the dialog has room for, and at the bottom right, New project on the
// container, near-black, disabled until then. Before it, Back goes back to where the
// container runs (onBack), until there's a container, when there's nothing to go back from;
// and then Sign in later goes on without signing Claude in, which a chat there asks for
// when it needs it.
interface ContainerChecklistProps {
  name: string;
  reach: string | undefined;
  startSteps: number;
  children: ReactNode;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
  onContinue: () => void;
}

export function ContainerChecklist({ name, reach, startSteps, children, onBack, onAdd, onContinue }: ContainerChecklistProps) {
  const signIns = HostSignIns.useHostSignIns();
  // The container's ID, once it has been added.
  const [hostId, setHostId] = useState<number | undefined>(undefined);
  const continueRef = useRef<HTMLButtonElement>(null);
  const added = hostId !== undefined;
  const signedIn = added && signIns.stateOf(hostId)?.step === 'signed-in';

  useEffect(() => {
    if (reach === undefined) return;
    const { id } = onAdd({ name, address: name, reach });
    signIns.check(id);
    setHostId(id);
  }, [reach]);

  useEffect(() => {
    if (signedIn) continueRef.current?.focus();
  }, [signedIn]);

  function handleBack() {
    onBack();
  }

  function handleContinue() {
    onContinue();
  }

  return (
    <>
      <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ol className="flex flex-col">
          {children}
          <NumberedStep number={startSteps + 1} title="Sign Claude in" done={signedIn} waiting={!added} last>
            {/* As tall as the sign-in's two rows, so the page stays where it is once it's done. */}
            <div className="min-h-[57px]">
              <ClaudeSignInPanel hostId={hostId} focusOnArrival />
            </div>
          </NumberedStep>
        </ol>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        {!added && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {added && !signedIn && (
          <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        <button ref={continueRef} type="button" disabled={!signedIn} onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
          <span className="max-w-72 truncate">New project on {name}</span>
        </button>
      </div>
    </>
  );
}
