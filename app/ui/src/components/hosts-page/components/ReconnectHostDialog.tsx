import { useEffect, useRef, useState, type RefObject } from 'react';
import { Dialog, DialogClose, DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { HostSetupSteps } from '@/components/host-setup-steps/HostSetupSteps';
import { HostSetupRun } from '@/components/host-setup-steps/lib/host-setup-run/hostSetupRun';
import type { Host } from '@/lib/bridge';
import { HostSignIns } from '@/services/hostSignIns';

// Reconnecting a container or an SSH host (host), which its Reconnect on the Hosts page opens,
// whatever is wrong with it. As the user picked in a design review, it's Add a container or
// Add a host over again, the same numbered steps (HostSetupSteps), on one the app has already:
// its address is filled in, and the app starts at once, so what still works ticks itself off
// and the dialog stops at the step that needs you, which often is none. The command shows only
// once the app couldn't connect as it did before. The address can be changed, but not to that
// of another of the app's hosts (hosts).
//
// Once the app has connected to it, onReached takes how, and the host keeps its projects.
//
// Its look: as wide as New project's dialog, with one button at the bottom right, as Update's
// has: Close, which has the focus as the dialog opens, so that the sign-in can take it as it
// comes up (see ClaudeSignInPanel), and once Claude is signed in there, a near-black Done, with
// the focus again. When it closes, the focus goes back to Reconnect, or once that has gone, to
// returnFocusTo.
interface ReconnectHostDialogProps {
  host: Host;
  hosts: Host[];
  returnFocusTo: RefObject<HTMLElement | null>;
  onReached: (host: Pick<Host, 'address' | 'reach' | 'linux'>) => void;
  onOpenChange: (open: boolean) => void;
}

export function ReconnectHostDialog({ host, hosts, returnFocusTo, onReached, onOpenChange }: ReconnectHostDialogProps) {
  const others = hosts.filter((each) => each.id !== host.id && (each.linux === undefined) === (host.linux === undefined));
  const run = HostSetupRun.useHostSetupRun(window.hosts, host.linux ? 'ssh-host' : 'container', host, others);
  const signIns = HostSignIns.useHostSignIns();
  const [reached, setReached] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const signedIn = reached && signIns.stateOf(host.id)?.step === 'signed-in';

  useEffect(() => {
    if (signedIn) closeRef.current?.focus();
  }, [signedIn]);

  function handleReached(given: Pick<Host, 'address' | 'reach' | 'linux'>) {
    setReached(true);
    onReached(given);
    return host.id;
  }

  return (
    <Dialog
      open
      onOpenChange={onOpenChange}
      title={`Reconnect ${host.name}`}
      description="The same steps as adding it. It keeps its projects and sessions."
      wide
      focusOnOpen={closeRef}
      returnFocusTo={returnFocusTo}
    >
      <HostSetupSteps run={run} hostId={reached ? host.id : undefined} onReached={handleReached} />
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        <DialogClose asChild>
          <button ref={closeRef} type="button" className={signedIn ? DIALOG_BUTTONS.primary : DIALOG_BUTTONS.secondary}>
            {signedIn ? 'Done' : 'Close'}
          </button>
        </DialogClose>
      </div>
    </Dialog>
  );
}
