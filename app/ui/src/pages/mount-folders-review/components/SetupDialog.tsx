import { useEffect, useRef, type ReactNode } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddressFields } from '@/components/host-setup-steps/components/AddressFields';
import { NumberedStep } from '@/components/host-setup-steps/components/NumberedStep';
import { WaitingWords } from '@/components/host-setup-steps/lib/waitingWords';
import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import { InstallSteps } from '@/lib/installSteps';
import type { DemoContainer } from '../lib/demo-container/demoContainer';
import { CommandBlock } from './CommandBlock';
import { DemoDialog } from './DemoDialog';
import { DemoSignIn } from './DemoSignIn';

// Add a container, as the app has it (see HostSetupSteps and AddHostStep), for a demo's container,
// with what an option adds to it: something under the address (underAddress), a step of its own before
// the container starts (foldersStep), and something in the step that starts it, before the command that
// starts it on a remote host (beforeStart) or after how it's going (underStart). The
// address is entered already, as what you'd enter is the situation's. Back goes back (onBack) until
// the app has connected to the container, ✕ and Escape close it (onClose), and New project on the
// host goes on (onContinue).
interface SetupDialogProps {
  container: DemoContainer;
  underAddress?: ReactNode;
  foldersStep?: ReactNode;
  beforeStart?: ReactNode;
  underStart?: ReactNode;
  onBack?: () => void;
  onClose: () => void;
  onContinue: () => void;
}

export function SetupDialog({ container, underAddress, foldersStep, beforeStart, underStart, onBack, onClose, onContinue }: SetupDialogProps) {
  const continueRef = useRef<HTMLButtonElement>(null);
  const view = container.view();
  const name = WaitingWords.nameOf(view);
  const reached = container.wasReached();
  const connected = container.isConnected();
  const signedIn = container.isSignedIn();
  const installSteps = container.installSteps();
  const installed = reached && InstallSteps.installed(installSteps);
  const showsCommand = !container.machine.isLocal && (!connected || container.isBehind());
  const first = foldersStep ? 3 : 2;
  // The steps time themselves from when they show, so they start again once the demo moves.
  const started = container.isUsed() ? 'used' : 'unused';

  useEffect(() => {
    if (signedIn && container.isUsed()) continueRef.current?.focus({ preventScroll: true });
  }, [signedIn]);

  function handleBack() {
    onBack?.();
  }

  function handleContinue() {
    onContinue();
  }

  return (
    <DemoDialog
      title="Add a container"
      description="For your local machine, enter localhost. On a remote host, you run one command."
      step="setup"
      takesFocus={container.isUsed()}
      onBack={onBack && !reached ? onBack : undefined}
      onClose={onClose}
    >
      <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ol className="flex flex-col">
          <NumberedStep number={1} title="Enter the host's address" done>
            <AddressFields address={view.address} port={view.port} state={WaitingWords.addressState(view)} connected onAddressChange={ignore} onPortChange={ignore} />
            {underAddress && <div className="pt-2">{underAddress}</div>}
          </NumberedStep>
          {foldersStep && (
            <NumberedStep number={2} title="Pick the folders to mount" done={container.isThere() && !container.asksToStart()}>
              {foldersStep}
            </NumberedStep>
          )}
          <NumberedStep number={first} title={container.machine.isLocal ? 'Start the container on your local machine' : `Run this on ${name}`} done={connected && !container.isBehind()}>
            {beforeStart}
            {showsCommand && <CommandBlock container={container} />}
            <SetupStepSummary key={started} steps={container.steps()} label="Starting the container" onRetry={ignore} />
            {underStart}
          </NumberedStep>
          <NumberedStep number={first + 1} title="Install Claude Code" done={installed} waiting={!reached}>
            <SetupStepSummary key={started} steps={installSteps} label="Installing Claude Code" onRetry={ignore} />
          </NumberedStep>
          <NumberedStep number={first + 2} title="Sign Claude in" done={signedIn} waiting={!installed} last>
            <div className="min-h-[57px]">
              <DemoSignIn container={container} />
            </div>
          </NumberedStep>
        </ol>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        {onBack && !reached && (
          <button type="button" onClick={handleBack} className={DIALOG_BUTTONS.secondary}>
            Back
          </button>
        )}
        {reached && !signedIn && (
          <button type="button" onClick={handleContinue} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        <button ref={continueRef} type="button" disabled={!signedIn} onClick={handleContinue} className={DIALOG_BUTTONS.primary}>
          <span className="max-w-72 truncate">New project on {name}</span>
        </button>
      </div>
    </DemoDialog>
  );
}

// What can't be changed or done again in a demo.
function ignore() {}
