import type { ComponentType } from 'react';
import { DIALOG_BUTTONS } from '@/components/common/dialog/Dialog';
import { AddressFields } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/AddressFields';
import { LocalSetupSteps } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/local-setup-steps/LocalSetupSteps';
import type { ContainerHostView } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/ContainerHostView';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import type { SignInProps } from '@/pages/sign-in-terminal-review/lib/interfaces/SignInProps';
import type { MockSignIn } from '@/pages/sign-in-terminal-review/lib/mockSignIn';
import { DemoDialog } from './DemoDialog';

// The container the demos sign Claude in in, on the local machine and running, as it is once
// Add a container gets to signing in.
const SETUP = { step: 'connected', reach: '', size: 296_000_000 } as const;
const HOST: ContainerHostView = { address: 'localhost', port: '2222', localSetup: SETUP, overdue: false };

// Add a container in a demo, as the app draws it (AddHostStep and ContainerChecklist), at its
// last step: the two before it are done, and the option's part (SignIn) takes the place of
// today's sign-in buttons. Its own buttons close it (onClose).
interface AddContainerDialogProps {
  signIn: MockSignIn;
  SignIn: ComponentType<SignInProps>;
  onClose: () => void;
}

export function AddContainerDialog({ signIn, SignIn, onClose }: AddContainerDialogProps) {
  const signedIn = signIn.view().step === 'signed-in';

  function handleClose() {
    onClose();
  }

  // The address is set once the container has been added.
  function handleNothing() {}

  return (
    <DemoDialog title="Add a container" description="For your local machine, enter localhost. On a remote host, you run one command." onClose={handleClose}>
      <div className="min-h-0 overflow-y-auto px-5 pt-1 pb-2 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <ol className="flex flex-col">
          <NumberedStep number={1} title="Enter the host's address" done>
            <AddressFields host={HOST} connected onAddressChange={handleNothing} onPortChange={handleNothing} />
          </NumberedStep>
          <NumberedStep number={2} title="Start the container on your local machine" done>
            <LocalSetupSteps setup={SETUP} onRetry={handleNothing} />
          </NumberedStep>
          <NumberedStep number={3} title="Sign Claude in" done={signedIn} last>
            <SignIn signIn={signIn} />
          </NumberedStep>
        </ol>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 p-4 pt-3">
        {!signedIn && (
          <button type="button" onClick={handleClose} className={DIALOG_BUTTONS.secondary}>
            Sign in later
          </button>
        )}
        <button type="button" disabled={!signedIn} onClick={handleClose} className={DIALOG_BUTTONS.primary}>
          New project on localhost
        </button>
      </div>
    </DemoDialog>
  );
}
