import { useEffect, useRef, useState, type Ref } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { HostSetupSteps } from '@/components/host-setup-steps/HostSetupSteps';
import { HostSetupRun } from '@/components/host-setup-steps/lib/host-setup-run/hostSetupRun';
import { WaitingWords } from '@/components/host-setup-steps/lib/waitingWords';
import type { Host, HostAddress, NewHost } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';

// Add a container and Add a host, the step of the New project dialog that adds the app's
// container on a host, called a container, or an SSH host, where Claude runs directly, as kind
// says ('container' or 'ssh-host', see HostKind). As the user asked, the two follow one model,
// so they're one page: the numbered steps that set it up (HostSetupSteps), which stop as the
// step goes. addressRef is the address, for the dialog to focus.
//
// The host is added at once, as soon as the app has connected to it, named by its address, or
// localhost for the local machine, with what reaches it (onAdd), so it stays added however the
// dialog goes on.
//
// Its look: at the bottom right, New project on the host, near-black, disabled until Claude is
// signed in there, when it takes the focus, and goes on to the project there (onContinue).
// Before it, Back goes back to which kind of host to add (onBack), until there's a host, when
// there's nothing to go back from; and then Sign in later goes on without signing Claude in,
// which a chat there asks for when it needs it. Both wait while the app isn't connected to the
// host any more, as while its container is recreated with another folder mounted.
interface AddHostStepProps {
  kind: string;
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: NewHost) => Host;
  onContinue: () => void;
}

export function AddHostStep({ kind, addressRef, onBack, onAdd, onContinue }: AddHostStepProps) {
  const run = HostSetupRun.useHostSetupRun(window.hosts, kind);
  const signIns = HostSignIns.useHostSignIns();
  // The host's ID, once it has been added.
  const [hostId, setHostId] = useState<number>();
  const continueRef = useRef<HTMLButtonElement>(null);
  const added = hostId !== undefined;
  const connected = run.reached() !== undefined;
  const signedIn = added && connected && signIns.stateOf(hostId)?.step === 'signed-in';

  useEffect(() => {
    if (signedIn) continueRef.current?.focus();
  }, [signedIn]);

  function handleReached(reached: HostAddress) {
    const { id } = onAdd({ name: reached.address, ...reached });
    setHostId(id);
    return id;
  }

  function handleBack() {
    onBack();
  }

  function handleContinue() {
    onContinue();
  }

  return (
    <>
      <HostSetupSteps run={run} hostId={hostId} addressRef={addressRef} onReached={handleReached} />
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        {!added && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {added && !signedIn && (
          <button type="button" disabled={!connected} onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        <button ref={continueRef} type="button" disabled={!signedIn} onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
          <span className="max-w-72 truncate">New project on {WaitingWords.nameOf(run.host())}</span>
        </button>
      </div>
    </>
  );
}
